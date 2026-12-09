import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// Ensure importing server.ts does not bind port 3000 or start Vite middleware
process.env.VERCEL = '1';
process.env.NODE_ENV = 'test';

const TEST_ADMIN_USER = 'smoke_admin';
const TEST_ADMIN_PASS = 'smoke_test_secret_987654';
const TEST_ADMIN_SECRET = 'smoke_hmac_signing_secret_32bytes_min';

process.env.ADMIN_USERNAME = TEST_ADMIN_USER;
process.env.ADMIN_PASSWORD = TEST_ADMIN_PASS;
process.env.ADMIN_SESSION_SECRET = TEST_ADMIN_SECRET;

import {
  InternalModelId,
  MODEL_REGISTRY,
  resolveModelForGeneration,
} from '../src/config/modelConfig.js';
import { createCampaignApi } from '../src/campaignStudio/client/api.js';

let app: any;
let adminLoginHandler: any;
let adminCheckHandler: any;
let userProfileHandler: any;
let userInvoicesHandler: any;
let server: http.Server;
let baseUrl = process.env.SMOKE_BASE_URL || '';

function createMockRes() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: undefined as any,
    setHeader(k: string, v: string) {
      this.headers[k.toLowerCase()] = v;
      return this;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.body = payload;
      return this;
    },
    end(chunk?: any) {
      if (chunk !== undefined) this.body = chunk;
      return this;
    },
  };
  return res;
}

test.before(async () => {
  // Dynamically import after env flags are set so server.ts does not auto-bind port 3000 or start Vite
  const serverMod = await import('../server.js');
  app = serverMod.app;
  adminLoginHandler = (await import('../api/admin/login.js')).default;
  adminCheckHandler = (await import('../api/admin/check.js')).default;
  userProfileHandler = (await import('../api/user/profile.js')).default;
  userInvoicesHandler = (await import('../api/user/invoices.js')).default;

  // Enforce deterministic test admin credentials after server module's .env loader runs
  process.env.ADMIN_USERNAME = TEST_ADMIN_USER;
  process.env.ADMIN_PASSWORD = TEST_ADMIN_PASS;
  process.env.ADMIN_SESSION_SECRET = TEST_ADMIN_SECRET;

  if (!baseUrl) {
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  }
});

test.after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
});

test('smoke: health and AI discovery endpoints return 200 without secrets', async () => {
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthJson: any = await healthRes.json();
  assert.equal(healthJson.status, 'ok');

  const catalogRes = await fetch(`${baseUrl}/ai-catalog.json`);
  assert.equal(catalogRes.status, 200);
  const catalogJson: any = await catalogRes.json();
  const entries = catalogJson.entries || catalogJson.resources;
  assert.ok(Array.isArray(entries) && entries.length > 0);
});

test('smoke: Express admin auth login, check, fail-closed rejections, and no hardcoded identities', async () => {
  const unauthCheck = await fetch(`${baseUrl}/api/admin/check`);
  assert.equal(unauthCheck.status, 401);

  const badLogin = await fetch(`${baseUrl}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: TEST_ADMIN_USER, password: 'wrong-password' }),
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await fetch(`${baseUrl}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS }),
  });
  assert.equal(goodLogin.status, 200);
  const loginJson: any = await goodLogin.json();
  assert.equal(loginJson.success, true);
  assert.ok(typeof loginJson.token === 'string' && loginJson.token.startsWith('zeperai_adm_'));

  const checkRes = await fetch(`${baseUrl}/api/admin/check`, {
    headers: { Authorization: `Bearer ${loginJson.token}` },
  });
  assert.equal(checkRes.status, 200);
  const checkJson: any = await checkRes.json();
  assert.equal(checkJson.success, true);
  assert.equal(checkJson.is_admin, true);
  assert.ok(checkJson.user && typeof checkJson.user.name === 'string');
  assert.notEqual(checkJson.user.name, 'MadMan');

  // Verify invalid tier rejection works with signed admin session
  const badTier = await fetch(`${baseUrl}/api/admin/users/00000000-0000-4000-8000-000000000001/update-tier`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginJson.token}`,
    },
    body: JSON.stringify({ tier: 'InvalidTier' }),
  });
  assert.equal(badTier.status, 400);
});

test('smoke: Vercel serverless admin handlers match Express auth contract', async () => {
  const badReq: any = { method: 'POST', body: { username: TEST_ADMIN_USER, password: 'wrong' }, headers: {} };
  const badRes = createMockRes();
  await adminLoginHandler(badReq, badRes);
  assert.equal(badRes.statusCode, 401);

  const goodReq: any = { method: 'POST', body: { username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS }, headers: {} };
  const goodRes = createMockRes();
  await adminLoginHandler(goodReq, goodRes);
  assert.equal(goodRes.statusCode, 200);
  assert.ok(String(goodRes.body?.token || '').startsWith('zeperai_adm_'));

  const checkReq: any = { method: 'GET', headers: { authorization: `Bearer ${goodRes.body.token}` } };
  const checkRes = createMockRes();
  await adminCheckHandler(checkReq, checkRes);
  assert.equal(checkRes.statusCode, 200);
  assert.equal(checkRes.body?.is_admin, true);
});

test('smoke: user profile, invoices, billing, and AI proxy endpoints fail closed without auth', async () => {
  const endpoints: Array<{ method: string; path: string }> = [
    { method: 'GET', path: '/api/user/profile' },
    { method: 'PUT', path: '/api/user/profile' },
    { method: 'GET', path: '/api/user/invoices' },
    { method: 'GET', path: '/api/razorpay/subscription-details' },
    { method: 'POST', path: '/api/razorpay/cancel-subscription' },
    { method: 'POST', path: '/api/gemini/generate' },
    { method: 'GET', path: '/api/admin/users' },
  ];

  for (const ep of endpoints) {
    const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
    assert.equal(res.status, 401, `${ep.method} ${ep.path} must return 401 when unauthenticated`);
  }

  // Vercel serverless handlers must also reject unauthenticated or invalid JWTs with 401 (never 200 isAdmin: true)
  const unauthProfileRes = createMockRes();
  await userProfileHandler({ method: 'GET', headers: {} } as any, unauthProfileRes);
  assert.equal(unauthProfileRes.statusCode, 401);

  const invalidJwtProfileRes = createMockRes();
  await userProfileHandler({ method: 'GET', headers: { authorization: 'Bearer invalid.jwt.token' } } as any, invalidJwtProfileRes);
  assert.notEqual(invalidJwtProfileRes.statusCode, 200);
  assert.notEqual(invalidJwtProfileRes.body?.isAdmin, true);

  const unauthInvoicesRes = createMockRes();
  await userInvoicesHandler({ method: 'GET', headers: {} } as any, unauthInvoicesRes);
  assert.equal(unauthInvoicesRes.statusCode, 401);
});

test('smoke: Campaign Studio routes and client ZIP export path are consistently aligned', async () => {
  const runId = '00000000-0000-4000-8000-000000000001';
  const apiClient = createCampaignApi({ getToken: async () => null });
  const zipPath = apiClient.getExportZipUrl(runId);
  assert.equal(zipPath, `/api/campaign-studio/runs/${runId}/export-zip`);

  const zipRes = await fetch(`${baseUrl}${zipPath}`);
  assert.equal(zipRes.status, 401, 'export-zip route must be mounted (401 auth required, not 404)');

  const fmtApproveRes = await fetch(`${baseUrl}/api/campaign-studio/runs/${runId}/creatives/1/format-approve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetRatio: '9:16' }),
  });
  assert.equal(fmtApproveRes.status, 401, 'format-approve route must be mounted (401 auth required, not 404)');
});

test('smoke: model registry routes Lite, Standard, and Pro tiers to distinct models', () => {
  const lite = MODEL_REGISTRY[InternalModelId.NanoBanana2Lite];
  const standard = MODEL_REGISTRY[InternalModelId.NanoBanana2];
  const pro = MODEL_REGISTRY[InternalModelId.NanoBananaPro];

  assert.notEqual(lite.apiModel, standard.apiModel);
  assert.notEqual(standard.apiModel, pro.apiModel);
  assert.equal(resolveModelForGeneration('Free', 'Lite').apiModel, 'gemini-3.1-flash-lite-image');
  assert.equal(resolveModelForGeneration('PayAsYouGo', 'Standard').apiModel, 'gemini-nano-banana-2.1');
  assert.equal(resolveModelForGeneration('PayAsYouGo', 'Pro').apiModel, 'gemini-3-pro-image');
});

test('smoke: built dist/index.html and dist/server.cjs exist with SEO structured data when built', () => {
  const distHtmlPath = path.join(process.cwd(), 'dist', 'index.html');
  const distServerPath = path.join(process.cwd(), 'dist', 'server.cjs');
  if (fs.existsSync(distHtmlPath)) {
    const html = fs.readFileSync(distHtmlPath, 'utf8');
    assert.ok(html.includes('<div id="root">'), 'dist/index.html must include React root mount');
    assert.ok(html.includes('application/ld+json') || html.includes('zeperai.in'), 'dist/index.html should contain site SEO metadata');
  }
  if (fs.existsSync(distServerPath)) {
    assert.ok(fs.statSync(distServerPath).size > 100_000, 'dist/server.cjs should be bundled');
  }
});
