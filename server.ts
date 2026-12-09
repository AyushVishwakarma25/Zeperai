import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import dns from 'dns';
import { rateLimit } from 'express-rate-limit';
import { GoogleGenAI } from "@google/genai";
import multer from 'multer';
import axios from 'axios';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { safelyParseServiceAccountJson } from './utils/serviceAccountParser.js';

// Manual backup parsing of local .env file to populate process.env before checking credentials
try {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split(/\r?\n/).forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.substring(1, val.length - 1);
        } else if (val.startsWith("'") && val.endsWith("'")) {
          val = val.substring(1, val.length - 1);
        }
        const trimmedVal = val.trim();
        if (trimmedVal !== '') {
          process.env[key] = trimmedVal;
        }
      }
    });
    console.log('Successfully loaded environment variables from physical .env file.');
  }
} catch (err: any) {
  console.warn('Manual .env file parsing skipped or failed:', err.message);
}

// Automatically load persisted Google Cloud Service Account JSON credentials if present
try {
  const saFilePath = path.join(process.cwd(), 'config', 'service-account.json');
  if (fs.existsSync(saFilePath)) {
    const rawSa = fs.readFileSync(saFilePath, 'utf8');
    if (rawSa.trim()) {
      process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON = rawSa.trim();
      process.env.GOOGLE_APPLICATION_CREDENTIALS = saFilePath;
      try {
        const parsed = safelyParseServiceAccountJson(rawSa);
        if (parsed?.project_id && !process.env.VERTEX_PROJECT_ID) {
          process.env.VERTEX_PROJECT_ID = parsed.project_id;
        }
      } catch (_) {}
      console.log('Successfully loaded persisted service-account.json credentials on server startup.');
    }
  }
} catch (saErr: any) {
  console.warn('Persisted service-account.json loading skipped:', saErr.message);
}

// Automatically load persisted AI settings from config/ai-settings.json if present
try {
  const aiSettingsPath = path.join(process.cwd(), 'config', 'ai-settings.json');
  if (fs.existsSync(aiSettingsPath)) {
    const rawSettings = fs.readFileSync(aiSettingsPath, 'utf8');
    if (rawSettings.trim()) {
      const parsed = JSON.parse(rawSettings);
      if (parsed.VERTEX_PROJECT_ID && !process.env.VERTEX_PROJECT_ID) {
        process.env.VERTEX_PROJECT_ID = parsed.VERTEX_PROJECT_ID;
      }
      if (parsed.VERTEX_LOCATION && !process.env.VERTEX_LOCATION) {
        process.env.VERTEX_LOCATION = parsed.VERTEX_LOCATION;
      }
      if (parsed.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = parsed.GEMINI_API_KEY;
      }
      if (parsed.USE_VERTEX_AI !== undefined) {
        process.env.USE_VERTEX_AI = (parsed.USE_VERTEX_AI === true || parsed.USE_VERTEX_AI === 'true') ? 'true' : 'false';
      }
      console.log('Successfully loaded persisted AI settings from config/ai-settings.json on server startup.');
    }
  }
} catch (aiSetErr: any) {
  console.warn('Persisted config/ai-settings.json loading skipped:', aiSetErr.message);
}

// Use Google Cloud Vertex AI exclusively
process.env.USE_VERTEX_AI = 'true';

// Clean up any mismatched AI Studio keys mistakenly assigned to VERTEX_API_KEY
if (process.env.VERTEX_API_KEY && process.env.VERTEX_API_KEY.startsWith('AQ.')) {
  console.log('Cleaning up mismatched Google AI Studio key from VERTEX_API_KEY (AI Studio keys cannot call Vertex AI).');
  delete process.env.VERTEX_API_KEY;
}

export function persistEnvUpdates(updates: Record<string, string | undefined>) {
  try {
    const envPath = path.join(process.cwd(), '.env');
    let content = '';
    if (fs.existsSync(envPath)) {
      content = fs.readFileSync(envPath, 'utf8');
    }
    const lines = content.split(/\r?\n/);
    const existingKeys = new Set<string>();

    const updatedLines = lines.map(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=/);
      if (match) {
        const key = match[1];
        existingKeys.add(key);
        if (key in updates) {
          const val = updates[key];
          if (val === undefined || val === '') {
            return `# ${key}=`;
          }
          return `${key}="${val.replace(/"/g, '\\"')}"`;
        }
      }
      return line;
    });

    for (const [key, val] of Object.entries(updates)) {
      if (!existingKeys.has(key) && val !== undefined && val !== '') {
        updatedLines.push(`${key}="${val.replace(/"/g, '\\"')}"`);
      }
    }

    fs.writeFileSync(envPath, updatedLines.join('\n'), 'utf8');
  } catch (err: any) {
    console.warn('Failed to persist env updates to .env file:', err.message);
  }

  // Redundant persistence to config/ai-settings.json across environment resets
  try {
    const configDir = path.join(process.cwd(), 'config');
    if (!fs.existsSync(configDir)) fs.mkdirSync(configDir, { recursive: true });
    const aiSettingsPath = path.join(configDir, 'ai-settings.json');
    let currentSettings: Record<string, any> = {};
    if (fs.existsSync(aiSettingsPath)) {
      try {
        currentSettings = JSON.parse(fs.readFileSync(aiSettingsPath, 'utf8'));
      } catch (_) {}
    }
    const newSettings = { ...currentSettings };
    for (const [k, v] of Object.entries(updates)) {
      if (v !== undefined && v !== '') {
        newSettings[k] = v;
      } else {
        delete newSettings[k];
      }
    }
    fs.writeFileSync(aiSettingsPath, JSON.stringify(newSettings, null, 2), { mode: 0o600 });
  } catch (saveErr: any) {
    console.warn('Failed to persist settings to config/ai-settings.json:', saveErr.message);
  }
}

// Default Supabase configuration fallback matching client defaults
const DEFAULT_SUPABASE_URL = 'https://kvqzfiezakcbnxbagxjs.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_6JMJwxQ-176l71T_ULVl2A_82Z0u_rb';

process.env.SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
process.env.SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;
process.env.VITE_SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
process.env.VITE_SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

import { getAI, resetAIInstance } from './config/ai.js';
import { globalErrorHandler, asyncHandler, setupProcessLevelHandlers, AppError } from './utils/errorHandler.js';
import { registerCampaignStudioRoutes } from './src/campaignStudio/server/index.js';
import { resolveTaxBreakdown, calculateTaxInclusive, calculateTaxExclusive, toPaise, toRupees, isPlaceOfSupplyIntraState, DEFAULT_GST_RATE_PERCENT, DEFAULT_SAC_CODE, DEFAULT_SUPPLIER_GSTIN, DEFAULT_SUPPLIER_STATE } from './utils/taxCalculator.js';
import { findPlanById, resolvePlanByAmount, calculateDynamicCredits, PRICING_CATALOG } from './config/pricingCatalog.js';

// Initialize global process-level error handling for unhandled rejections and uncaught exceptions
setupProcessLevelHandlers();

const multerInstance = (multer as any).default || multer;
const upload = multerInstance({
  storage: multerInstance.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB max per file
    files: 5,                   // Maximum 5 files per request
    fields: 20,
    fieldSize: 2 * 1024 * 1024  // 2 MB max for text fields
  }
});

export const app = express();

// Add headers for COOP/COEP to enable WebAssembly multi-threading (SharedArrayBuffer)
// CRITICAL WEBVIEW COMPATIBILITY FIX: Omit COOP/COEP headers for messenger in-app webviews (LINE, FB, WhatsApp, etc.)
// which would otherwise crash the webview, block scripts, or prevent loading external generated images.
app.use((req, res, next) => {
  const ua = req.headers['user-agent'] || '';
  const isWebView = /Line|FBAV|Instagram|MicroMessenger|WhatsApp|FB_IAB/i.test(ua);
  const isDevOrFrame = process.env.NODE_ENV !== 'production' || req.headers['sec-fetch-dest'] === 'iframe';
  
  if (!isWebView && !isDevOrFrame) {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  }
  next();
});

// --- SECURITY: Rate Limiting ---
// Set trust proxy to true (or the number of upstream proxies) to correctly retrieve the client's actual IP
// under Cloud Run/Vercel reverse proxies, preventing rate-limiting all users under a single balancer IP.
app.set('trust proxy', 1);

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 1000, 
  validate: false,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again after 15 minutes.' }
});

const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 50,
  validate: false,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Generation quota reached. Please wait a few minutes before creating more visuals.' }
});

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100, // Generous limit to prevent accidental lockouts during admin setup
  validate: false,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many admin login attempts. Please wait a few minutes before trying again.' }
});

const allowedOrigins = ['https://www.zeperai.in', 'https://zeperai.in'];
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginEmbedderPolicy: false,
  frameguard: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: [
        "'self'",
        "https:",
        "wss:",
        "data:",
        "blob:",
        "https://*.razorpay.com",
        "https://api.razorpay.com",
        "https://lumberjack.razorpay.com",
        "https://checkout.razorpay.com",
        "https://*.rzp.io",
        "https://rzp.io",
        "wss://*.razorpay.com",
        "wss://*.rzp.io",
        "https://*.supabase.co",
        "wss://*.supabase.co",
        "https://generativelanguage.googleapis.com",
        "https://*.googleapis.com",
        "https://*.google.com",
        "https://*.googleusercontent.com",
        "https://api.dicebear.com",
        "https://*.run.app"
      ],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        "https://*.razorpay.com",
        "https://checkout.razorpay.com",
        "https://api.razorpay.com",
        "https://*.rzp.io",
        "https://rzp.io",
        "https://cdn.tailwindcss.com"
      ],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com",
        "https://cdn.tailwindcss.com"
      ],
      fontSrc: [
        "'self'",
        "https://fonts.gstatic.com",
        "data:"
      ],
      frameSrc: [
        "'self'",
        "https://*.razorpay.com",
        "https://api.razorpay.com",
        "https://checkout.razorpay.com",
        "https://*.rzp.io",
        "https://rzp.io"
      ],
      frameAncestors: ["'self'", "*"],
      imgSrc: ["'self'", "data:", "blob:", "https:", "https://*.razorpay.com", "https://*.rzp.io"]
    }
  }
}));
app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      origin === 'https://zeperai.in' ||
      origin === 'https://www.zeperai.in' ||
      origin.endsWith('.zeperai.in') ||
      origin.endsWith('.run.app') ||
      origin.endsWith('.googleusercontent.com') ||
      origin.includes('google') ||
      origin.includes('ai.studio') ||
      (process.env.NODE_ENV !== 'production' && (origin.includes('localhost') || origin.includes('127.0.0.1')))
    ) {
      callback(null, true);
    } else {
      // Reject origin cleanly without setting Access-Control-Allow-Origin
      callback(null, false);
    }
  },
  credentials: true
}));
app.use(globalLimiter);

// --- SECURITY: Authentication & Database Helpers ---
const sanitizeSecret = (val?: string): string => {
  if (!val) return '';
  return String(val)
    .replace(/^["']|["']$/g, '') // remove surrounding quotes
    .replace(/[\r\n]/g, '')     // remove carriage returns / newlines
    .trim();
};

export { safelyParseServiceAccountJson } from './utils/serviceAccountParser.js';

export const getAdminSecret = (): string => {
  return sanitizeSecret(process.env.ADMIN_SESSION_SECRET);
};

export const getAdminUsername = (): string => {
  return sanitizeSecret(process.env.ADMIN_USERNAME);
};

export const getAdminPassword = (): string => {
  return sanitizeSecret(process.env.ADMIN_PASSWORD);
};

export const getAdminAllowedEmails = (): string[] => {
  const raw = sanitizeSecret(process.env.ADMIN_ALLOWED_EMAILS);
  if (!raw) return [];
  return raw.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
};

export const isAuthorizedAdminEmail = (email?: string): boolean => {
  if (!email) return false;
  const allowed = getAdminAllowedEmails();
  if (allowed.length === 0) return false;
  return allowed.includes(String(email).trim().toLowerCase());
};

export const checkUserAdminStatus = (userOrProfile: any): boolean => {
  if (!userOrProfile) return false;
  if (userOrProfile.is_admin === true) return true;
  if (userOrProfile.user_metadata?.is_admin === true) return true;
  return isAuthorizedAdminEmail(userOrProfile.email);
};

export const parseCookies = (cookieHeader?: string): Record<string, string> => {
  const list: Record<string, string> = {};
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach(cookie => {
    const parts = cookie.split('=');
    const name = parts.shift()?.trim();
    if (name) {
      list[name] = decodeURIComponent(parts.join('=').trim());
    }
  });
  return list;
};

export const generateAdminToken = (username: string): string | null => {
  const secret = getAdminSecret();
  const configuredUser = getAdminUsername();
  if (!secret || !configuredUser) return null;
  const payload = {
    username: username || configuredUser,
    role: 'admin',
    is_admin: true,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payloadB64).digest('hex');
  return `zeperai_adm_${payloadB64}.${signature}`;
};

export const verifyAdminToken = (token: string) => {
  if (!token || !token.startsWith('zeperai_adm_')) return null;
  const secret = getAdminSecret();
  if (!secret) return null;
  try {
    const raw = token.replace('zeperai_adm_', '');
    const [payloadB64, signature] = raw.split('.');
    if (!payloadB64 || !signature) return null;
    const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('hex');
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch (err) {
    return null;
  }
};

export const getAdminSupabaseClient = async (_authHeader?: string) => {
  const supabaseUrl = sanitizeSecret(process.env.SUPABASE_URL) || sanitizeSecret(process.env.VITE_SUPABASE_URL) || DEFAULT_SUPABASE_URL;
  const serviceRoleKey = sanitizeSecret(process.env.SUPABASE_SERVICE_ROLE_KEY) || 
                         sanitizeSecret(process.env.SUPABASE_SERVICE_KEY) || 
                         sanitizeSecret(process.env.SUPABASE_SECRET_KEY);

  if (!serviceRoleKey) {
    console.error('[SECURITY INVARIANT VIOLATION] getAdminSupabaseClient: SUPABASE_SERVICE_ROLE_KEY is missing or empty. Failing closed.');
    throw new AppError(
      'Administrative database operation failed: SUPABASE_SERVICE_ROLE_KEY is not configured. Access denied (fail-closed).',
      500,
      'Internal server configuration error'
    );
  }

  const { createClient } = await import('@supabase/supabase-js');
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
};

/**
 * Deduct user credits atomically.
 * Returns { success: true, remaining: number } or { success: false, current: number, required: number }
 */
export const spendUserCredits = async (
  userId: string,
  amount: number,
  description: string = 'Service usage'
): Promise<{ success: boolean; remaining: number; current: number; error?: string }> => {
  if (amount <= 0) return { success: true, remaining: 0, current: 0 };
  const adminClient = await getAdminSupabaseClient();

  // Try RPC if configured in Supabase (spend_credits)
  try {
    const { data, error } = await adminClient.rpc('spend_credits', {
      p_user_id: userId,
      p_amount: amount,
      p_description: description
    });
    if (!error && data) {
      if (data.success === false) {
        return { success: false, current: data.current_balance ?? 0, remaining: data.current_balance ?? 0, error: 'Insufficient credits' };
      }
      return { success: true, remaining: data.current_balance ?? 0, current: data.current_balance ?? 0 };
    }
  } catch (rpcErr) {
    // Fall back to direct table update if RPC not created yet
  }

  // Fallback direct check and update
  const { data: creditData, error: creditErr } = await adminClient
    .from('user_credits')
    .select('current_balance, total_quota')
    .eq('user_id', userId)
    .maybeSingle();

  if (creditErr) {
    throw new AppError('Failed to verify user credit balance.', 500);
  }

  const currentBalance = creditData?.current_balance ?? 0;
  if (currentBalance < amount) {
    return { success: false, current: currentBalance, remaining: currentBalance, error: 'Insufficient credits' };
  }

  const newBalance = Math.max(0, currentBalance - amount);
  const { error: updateErr } = await adminClient
    .from('user_credits')
    .update({
      current_balance: newBalance,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId);

  if (updateErr) {
    throw new AppError('Failed to deduct user credits.', 500);
  }

  return { success: true, remaining: newBalance, current: currentBalance };
};

/**
 * Refund user credits atomically (e.g. on generation or service failure).
 */
export const refundUserCredits = async (
  userId: string,
  amount: number,
  description: string = 'Service failure refund'
): Promise<void> => {
  if (amount <= 0) return;
  try {
    const adminClient = await getAdminSupabaseClient();
    
    // Try RPC if configured
    try {
      const { data, error } = await adminClient.rpc('refund_credits', {
        p_user_id: userId,
        p_amount: amount,
        p_description: description
      });
      if (!error && data?.success) {
        return;
      }
    } catch (_) {}

    // Fallback: fetch current and increment by amount (not restoring stale balance!)
    const { data: creditData } = await adminClient
      .from('user_credits')
      .select('current_balance')
      .eq('user_id', userId)
      .maybeSingle();

    if (creditData) {
      const restored = (creditData.current_balance || 0) + amount;
      await adminClient
        .from('user_credits')
        .update({
          current_balance: restored,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);
    }
  } catch (err) {
    console.error('Failed to refund user credits:', err);
  }
};

const isUuid = (str?: string) => {
  if (!str) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
};

const requireAuth = async (req: any, res: any, next: any) => {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = req.headers.authorization || cookies['zeperai_admin_session'] || (req.query?.token as string) || '';
  const token = rawToken.replace(/^Bearer\s+/i, '').trim();
  if (!token) return res.status(401).json({ error: 'Not authenticated. Please log in to continue.' });

  // 1. Check for dedicated decoupled admin token
  const adminPayload = verifyAdminToken(token);
  if (adminPayload) {
    req.user = {
      id: '00000000-0000-0000-0000-000000000001',
      email: `${adminPayload.username}@zeperai.com`,
      name: 'System Admin',
      is_admin: true,
      role: 'admin'
    };
    req.isAdminMaster = true;
    return next();
  }

  // 2. Supabase JWT auth fallback
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

  try {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
    }

    req.user = data.user;
    
    // Background update of last_active_at to track user session activity
    if (data.user?.id) {
      (async () => {
        try {
          const adminClient = await getAdminSupabaseClient();
          await adminClient.from('profiles').update({ last_active_at: new Date().toISOString() }).eq('id', data.user.id);
        } catch (e) {}
      })();
    }

    next();
  } catch (err: any) {
    return res.status(401).json({ error: 'Authentication failed.' });
  }
};

// Increase payload limit to handle large base64 image uploads and preserve raw body for HMAC verification
app.use(express.json({
  limit: '50mb',
  verify: (req: any, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));


const requireAdmin = async (req: any, res: any, next: any) => {
  if (!req.user || !req.user.id) return res.status(401).json({ error: 'Not authenticated.' });

  if (req.isAdminMaster || checkUserAdminStatus(req.user)) {
    return next();
  }

  try {
    const adminClient = await getAdminSupabaseClient();
    const { data, error } = await adminClient
      .from('profiles')
      .select('is_admin')
      .eq('id', req.user.id)
      .single();
    if (error || !data?.is_admin) return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    next();
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to verify admin status.' });
  }
};

// --- API ROUTES ---

  // --- DEDICATED ADMIN LOGIN ROUTE ---
  app.all(['/api/admin/login', '/admin/login', '/api/admin-login', '/admin-login'], adminLoginLimiter, async (req: any, res: any) => {
    try {
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (_) {}
      } else if (Buffer.isBuffer(body)) {
        try { body = JSON.parse(body.toString('utf-8')); } catch (_) {}
      }

      const rawUsername = body?.username ?? req.query?.username ?? '';
      const rawPassword = body?.password ?? req.query?.password ?? '';

      const inputUser = sanitizeSecret(String(rawUsername));
      const inputPass = sanitizeSecret(String(rawPassword));

      if (!inputUser || !inputPass) {
        return res.status(400).json({ success: false, error: 'Username and password are required.' });
      }

      const configuredUser = getAdminUsername();
      const configuredPass = getAdminPassword();
      const configuredSecret = getAdminSecret();

      const safeStringEqual = (a: string, b: string): boolean => {
        if (!a || !b) return false;
        if (typeof a !== 'string' || typeof b !== 'string') return false;
        try {
          const aBuf = Buffer.from(String(a));
          const bBuf = Buffer.from(String(b));
          if (aBuf.length !== bBuf.length) {
            const aHash = crypto.createHash('sha256').update(aBuf).digest();
            const bHash = crypto.createHash('sha256').update(bBuf).digest();
            crypto.timingSafeEqual(aHash, bHash);
            return false;
          }
          return crypto.timingSafeEqual(aBuf, bBuf);
        } catch {
          return false;
        }
      };

      // 1. Direct credentials matching strictly against configured environment variables (fail closed if not configured)
      if (configuredUser && configuredPass && configuredSecret) {
        const isUserMatch = safeStringEqual(inputUser, configuredUser);
        const isPassMatch = safeStringEqual(inputPass, configuredPass);

        if (isUserMatch && isPassMatch) {
          const token = generateAdminToken(inputUser);
          if (!token) {
            return res.status(500).json({ success: false, error: 'Admin session secret is not configured.' });
          }
          const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
          res.setHeader('Set-Cookie', `zeperai_admin_session=${encodeURIComponent(token)}; Path=/; Max-Age=${7 * 24 * 60 * 60}; HttpOnly; SameSite=Strict${secureFlag}`);
          return res.json({
            success: true,
            token,
            user: {
              username: inputUser,
              name: inputUser,
              email: 'admin@zeper.ai',
              role: 'admin',
              is_admin: true
            }
          });
        }
      }

      // 2. Supabase Auth Fallback (if user enters their Supabase admin email and password)
      if (inputUser.includes('@')) {
        try {
          const supabaseUrl = sanitizeSecret(process.env.SUPABASE_URL) || sanitizeSecret(process.env.VITE_SUPABASE_URL) || DEFAULT_SUPABASE_URL;
          const supabaseAnonKey = sanitizeSecret(process.env.SUPABASE_ANON_KEY) || sanitizeSecret(process.env.VITE_SUPABASE_ANON_KEY) || DEFAULT_SUPABASE_ANON_KEY;
          const { createClient } = await import('@supabase/supabase-js');
          const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });

          const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: inputUser,
            password: inputPass
          });

          if (!authError && authData?.user) {
            const userEmail = (authData.user.email || '').toLowerCase().trim();
            const allowedEmails = getAdminAllowedEmails();
            let isAdmin = allowedEmails.length > 0 && allowedEmails.includes(userEmail);

            if (!isAdmin) {
              try {
                const adminClient = await getAdminSupabaseClient();
                const { data: profileData } = await adminClient
                  .from('profiles')
                  .select('is_admin')
                  .eq('id', authData.user.id)
                  .maybeSingle();
                if (profileData?.is_admin === true) {
                  isAdmin = true;
                }
              } catch (profileCheckErr) {
                console.warn('Admin profile check error:', profileCheckErr);
              }
            }

            if (isAdmin) {
              const token = generateAdminToken(userEmail);
              if (!token) {
                return res.status(500).json({ success: false, error: 'Admin session secret is not configured.' });
              }
              const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
              res.setHeader('Set-Cookie', `zeperai_admin_session=${encodeURIComponent(token)}; Path=/; Max-Age=${7 * 24 * 60 * 60}; HttpOnly; SameSite=Strict${secureFlag}`);
              return res.json({
                success: true,
                token,
                user: {
                  username: userEmail,
                  name: authData.user.user_metadata?.name || 'Administrator',
                  email: userEmail,
                  role: 'admin',
                  is_admin: true
                }
              });
            }
          }
        } catch (supabaseErr) {
          console.warn('Supabase fallback admin check exception:', supabaseErr);
        }
      }

      return res.status(401).json({ success: false, error: 'Invalid admin username or password.' });
    } catch (err: any) {
      console.error('Admin login error caught:', err);
      return res.status(500).json({ success: false, error: 'An error occurred during admin authentication.' });
    }
  });

  // --- USER PROFILE ROUTES (Service Role Protected) ---
  app.get('/api/user/profile', requireAuth, asyncHandler(async (req: any, res: any) => {
    const authHeader = req.headers.authorization;
    const adminClient = await getAdminSupabaseClient(authHeader);
    const userId = req.user.id;
    const userEmail = req.user.email || '';

    const isProAdmin = checkUserAdminStatus(req.user);

    let profile: any = null;
    try {
      // 1. Fetch profile from DB using service client (bypasses RLS recursion)
      const { data, error } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (!error && data) {
        profile = data;
      }
    } catch (e) {
      console.warn('Profile fetch warning in /api/user/profile:', e);
    }

    // 2. If profile doesn't exist yet, construct or upsert initial profile
    if (!profile) {
      const initialProfile = {
        id: userId,
        email: userEmail,
        name: req.user.user_metadata?.full_name || req.user.name || (userEmail ? userEmail.split('@')[0] : 'Creator'),
        role: 'Creator',
        bio: '',
        location: '',
        avatar_url: req.user.user_metadata?.avatar_url || '',
        tier: isProAdmin ? 'Pro' : (req.user.user_metadata?.tier || req.user.user_metadata?.plan || 'Free'),
        is_admin: isProAdmin
      };

      try {
        const { data: newProfile, error: insertErr } = await adminClient
          .from('profiles')
          .upsert(initialProfile, { onConflict: 'id' })
          .select()
          .maybeSingle();

        if (!insertErr && newProfile) {
          profile = newProfile;
        } else {
          profile = initialProfile;
        }

        // Ensure user_credits record exists with proper initial tier allocation (10 credits for Free Trial)
        const defaultInitialCredits = isProAdmin ? 300 : 10;
        await adminClient
          .from('user_credits')
          .upsert({
            user_id: userId,
            current_balance: defaultInitialCredits,
            total_quota: defaultInitialCredits,
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id', ignoreDuplicates: true });
      } catch (_) {
        profile = initialProfile;
      }
    }

    const finalIsAdmin = isProAdmin || checkUserAdminStatus(profile);

    return res.json({
      id: profile.id || userId,
      name: profile.name || (userEmail ? userEmail.split('@')[0] : 'User'),
      email: profile.email || userEmail,
      role: profile.role || 'Creator',
      bio: profile.bio || '',
      location: profile.location || '',
      avatarUrl: profile.avatar_url || '',
      tier: finalIsAdmin ? 'Pro' : (profile.tier || req.user.user_metadata?.tier || req.user.user_metadata?.plan || 'Free'),
      isAdmin: finalIsAdmin,
      companyName: profile.company_name || '',
      billingAddress: profile.billing_address || '',
      billingState: profile.billing_state || '',
      billingPincode: profile.billing_pincode || '',
      gstin: profile.gstin || ''
    });
  }));

  app.put('/api/user/profile', requireAuth, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const userId = req.user.id;
    const updates = req.body || {};

    const dbUpdates: any = { updated_at: new Date().toISOString() };
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.bio !== undefined) dbUpdates.bio = updates.bio;
    if (updates.location !== undefined) dbUpdates.location = updates.location;
    if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl;
    if (updates.avatar_url !== undefined) dbUpdates.avatar_url = updates.avatar_url;
    if (updates.role !== undefined) dbUpdates.role = updates.role;
    if (updates.companyName !== undefined) dbUpdates.company_name = updates.companyName;
    if (updates.company_name !== undefined) dbUpdates.company_name = updates.company_name;
    if (updates.billingAddress !== undefined) dbUpdates.billing_address = updates.billingAddress;
    if (updates.billing_address !== undefined) dbUpdates.billing_address = updates.billing_address;
    if (updates.billingState !== undefined) dbUpdates.billing_state = updates.billingState;
    if (updates.billing_state !== undefined) dbUpdates.billing_state = updates.billing_state;
    if (updates.billingPincode !== undefined) dbUpdates.billing_pincode = updates.billingPincode;
    if (updates.billing_pincode !== undefined) dbUpdates.billing_pincode = updates.billing_pincode;
    if (updates.gstin !== undefined) dbUpdates.gstin = updates.gstin;

    const { data, error } = await adminClient
      .from('profiles')
      .update(dbUpdates)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message || 'Failed to update profile' });
    }

    const isProAdmin = checkUserAdminStatus(data);

    return res.json({
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role || 'Creator',
      bio: data.bio || '',
      location: data.location || '',
      avatarUrl: data.avatar_url || '',
      tier: isProAdmin ? 'Pro' : (data.tier || 'Free'),
      isAdmin: isProAdmin,
      companyName: data.company_name || '',
      billingAddress: data.billing_address || '',
      billingState: data.billing_state || '',
      billingPincode: data.billing_pincode || '',
      gstin: data.gstin || ''
    });
  }));

  // --- ADMIN ROUTES ---
  
  // --- ADMIN SUBSCRIPTIONS ROUTES ---
  app.get('/api/admin/subscriptions', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    
    const limit = parseInt(req.query.limit || '20');
    const offset = parseInt(req.query.offset || '0');
    const search = (req.query.search || '').trim();
    const statusFilter = req.query.status || ''; // active, cancelled, expired, past_due
    const planFilter = req.query.plan || ''; // pro, payg, agency, etc.
    const paymentStatusFilter = req.query.paymentStatus || ''; // paid, success, failed, refunded
    const sortBy = req.query.sortBy || 'created_at';
    const sortOrder = req.query.sortOrder === 'asc';

    let query = adminClient.from('subscriptions').select('*, profiles(id, email, name, avatar_url, tier)', { count: 'exact' });
    
    if (statusFilter) {
      query = query.eq('status', statusFilter);
    }

    if (planFilter) {
      query = query.ilike('plan_name', `%${planFilter}%`);
    }

    if (search) {
      // Search by subscription id, razorpay id, or plan name
      query = query.or(`razorpay_subscription_id.ilike.%${search}%,razorpay_order_id.ilike.%${search}%,razorpay_payment_id.ilike.%${search}%,plan_name.ilike.%${search}%,id.eq.${search.length === 36 ? search : '00000000-0000-0000-0000-000000000000'}`);
    }

    // Determine sort column
    const validSortCols = ['created_at', 'current_period_end', 'current_period_start', 'amount', 'status'];
    const orderCol = validSortCols.includes(sortBy) ? sortBy : 'created_at';
    
    const hasPostFilter = !!paymentStatusFilter;
    let data: any[] = [];
    let dbCount = 0;

    if (hasPostFilter) {
      const { data: allSubs, error } = await query
        .order(orderCol, { ascending: sortOrder })
        .limit(2000);
      if (error) {
        console.warn('Error querying subscriptions:', error.message);
        return res.json({ success: true, subscriptions: [], total: 0 });
      }
      data = allSubs || [];
    } else {
      const { data: pageSubs, count, error } = await query
        .order(orderCol, { ascending: sortOrder })
        .range(offset, offset + limit - 1);
      if (error) {
        console.warn('Error querying subscriptions:', error.message);
        return res.json({ success: true, subscriptions: [], total: 0 });
      }
      data = pageSubs || [];
      dbCount = count || data.length;
    }

    // Fetch related payment transactions for payment status correlation
    const userIds = Array.from(new Set((data || []).map((s: any) => s.user_id).filter(Boolean)));
    const paymentsMap: Record<string, any[]> = {};
    if (userIds.length > 0) {
      try {
        const { data: payData } = await adminClient
          .from('payment_transactions')
          .select('*')
          .in('user_id', userIds)
          .order('created_at', { ascending: false });
        if (payData) {
          payData.forEach((p: any) => {
            if (!paymentsMap[p.user_id]) paymentsMap[p.user_id] = [];
            paymentsMap[p.user_id].push(p);
          });
        }
      } catch (pErr) {
        console.warn('Could not enrich payment info for subscriptions:', pErr);
      }
    }
    
    let subscriptions = (data || []).map((s: any) => {
      const userPayments = paymentsMap[s.user_id] || [];
      // Match transaction by razorpay payment ID or latest payment
      const matchedPayment = s.razorpay_payment_id 
        ? userPayments.find(p => p.razorpay_payment_id === s.razorpay_payment_id)
        : (s.razorpay_order_id ? userPayments.find(p => p.razorpay_order_id === s.razorpay_order_id) : userPayments[0]);

      const paymentStatus = matchedPayment?.status || (s.status === 'active' ? 'paid' : (s.status === 'past_due' ? 'failed' : 'paid'));

      return {
        ...s,
        email: s.profiles?.email || 'Unknown User',
        name: s.profiles?.name || s.profiles?.email?.split('@')[0] || 'User',
        avatar_url: s.profiles?.avatar_url,
        user_tier: s.profiles?.tier || 'Free',
        payment_status: paymentStatus,
        payment_method: matchedPayment?.payment_method || 'Razorpay Online',
        payment_id: matchedPayment?.razorpay_payment_id || s.razorpay_payment_id,
        order_id: matchedPayment?.razorpay_order_id || s.razorpay_order_id,
        latest_transaction_at: matchedPayment?.created_at || s.created_at,
        start_date: s.current_period_start || s.created_at,
        renewal_date: s.current_period_end || s.updated_at
      };
    });

    // If payment status filter is specified in memory (since payment_status is derived from transactions)
    if (paymentStatusFilter) {
      subscriptions = subscriptions.filter((s: any) => s.payment_status?.toLowerCase() === paymentStatusFilter.toLowerCase());
    }
    
    const totalCount = hasPostFilter ? subscriptions.length : dbCount;
    const paginatedSubscriptions = hasPostFilter ? subscriptions.slice(offset, offset + limit) : subscriptions;

    res.json({ success: true, subscriptions: paginatedSubscriptions, total: totalCount });
  }));

  // --- ADMIN PAYMENTS & REVENUE ROUTES ---
  app.get('/api/admin/payments', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    
    const limit = Math.min(parseInt(req.query.limit || '20'), 100);
    const offset = parseInt(req.query.offset || '0');
    const search = (req.query.search || '').trim();
    const statusFilter = (req.query.status || '').trim(); // paid, success, failed, refunded
    const planFilter = (req.query.plan || '').trim(); // pro, payg, etc.
    const userIdFilter = (req.query.userId || '').trim();
    const startDate = req.query.startDate || '';
    const endDate = req.query.endDate || '';
    const sortBy = req.query.sortBy || 'created_at';
    const sortOrder = req.query.sortOrder === 'asc';

    let query = adminClient
      .from('payment_transactions')
      .select('*, profiles(id, email, name, avatar_url, tier)', { count: 'exact' });

    if (userIdFilter) {
      query = query.eq('user_id', userIdFilter);
    }

    if (statusFilter) {
      if (statusFilter === 'paid') {
        query = query.in('status', ['paid', 'success']);
      } else {
        query = query.eq('status', statusFilter);
      }
    }

    if (planFilter) {
      query = query.ilike('plan_id', `%${planFilter}%`);
    }

    if (startDate) {
      query = query.gte('created_at', new Date(startDate).toISOString());
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query = query.lte('created_at', end.toISOString());
    }

    if (search) {
      query = query.or(`razorpay_payment_id.ilike.%${search}%,razorpay_order_id.ilike.%${search}%,plan_id.ilike.%${search}%,id.eq.${search.length === 36 ? search : '00000000-0000-0000-0000-000000000000'}`);
    }

    const validSortCols = ['created_at', 'amount', 'status', 'plan_id'];
    const orderCol = validSortCols.includes(sortBy) ? sortBy : 'created_at';

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order(orderCol, { ascending: sortOrder });

    if (error) {
      console.warn('Error querying payment transactions:', error.message);
    }

    // Format transaction items
    const transactions = (data || []).map((t: any) => ({
      id: t.id,
      user_id: t.user_id,
      user_name: t.profiles?.name || t.profiles?.email?.split('@')[0] || 'User',
      user_email: t.profiles?.email || 'Unknown',
      user_avatar: t.profiles?.avatar_url,
      user_tier: t.profiles?.tier || 'Free',
      amount: t.amount,
      currency: t.currency || 'INR',
      plan_id: t.plan_id || 'payg',
      credits_added: t.credits_added || 0,
      payment_method: t.payment_method || 'Razorpay Gateway',
      payment_status: t.status,
      razorpay_order_id: t.razorpay_order_id,
      razorpay_payment_id: t.razorpay_payment_id,
      refund_status: t.status === 'refunded' ? 'refunded' : (t.refund_id ? 'processed' : 'none'),
      refund_id: t.refund_id || null,
      refunded_at: t.refunded_at || null,
      refund_reason: t.refund_reason || null,
      refund_amount: t.refund_amount || (t.status === 'refunded' ? t.amount : 0),
      created_at: t.created_at,
      updated_at: t.updated_at
    }));

    res.json({
      success: true,
      transactions,
      total: count || transactions.length
    });
  }));

  // Revenue analytics & KPI summary
  app.get('/api/admin/payments/summary', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    let totalRevenue = 0;
    let revenueThisMonth = 0;
    let revenueThisWeek = 0;
    let totalTransactions = 0;
    let successfulTransactions = 0;
    let failedTransactions = 0;
    let refundedTransactions = 0;
    let totalRefundedAmount = 0;
    const planBreakdown: Record<string, { count: number; revenue: number }> = {};
    const dailyTrendMap: Record<string, { date: string; revenue: number; transactions: number }> = {};

    // 14 days trend
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      dailyTrendMap[key] = { date: key.slice(5), revenue: 0, transactions: 0 };
    }

    try {
      const { data: allTx } = await adminClient
        .from('payment_transactions')
        .select('amount, status, created_at, plan_id, refund_amount');

      (allTx || []).forEach((tx: any) => {
        totalTransactions++;
        const amt = Number(tx.amount) || 0;
        const txDate = new Date(tx.created_at);
        const dayKey = txDate.toISOString().split('T')[0];
        const plan = tx.plan_id || 'other';

        if (!planBreakdown[plan]) {
          planBreakdown[plan] = { count: 0, revenue: 0 };
        }

        if (tx.status === 'paid' || tx.status === 'success') {
          totalRevenue += amt;
          successfulTransactions++;
          planBreakdown[plan].count++;
          planBreakdown[plan].revenue += amt;

          if (txDate >= thirtyDaysAgo) revenueThisMonth += amt;
          if (txDate >= sevenDaysAgo) revenueThisWeek += amt;

          if (dailyTrendMap[dayKey]) {
            dailyTrendMap[dayKey].revenue += amt;
            dailyTrendMap[dayKey].transactions += 1;
          }
        } else if (tx.status === 'refunded') {
          refundedTransactions++;
          totalRefundedAmount += (Number(tx.refund_amount) || amt);
        } else if (tx.status === 'failed') {
          failedTransactions++;
        }
      });
    } catch (err) {
      console.warn('Error computing payments summary:', err);
    }

    const netRevenue = Math.max(0, totalRevenue - totalRefundedAmount);
    const avgOrderValue = successfulTransactions > 0 ? Math.round(totalRevenue / successfulTransactions) : 0;
    const successRate = totalTransactions > 0 ? Math.round((successfulTransactions / totalTransactions) * 100) : 100;

    res.json({
      success: true,
      summary: {
        totalRevenue,
        netRevenue,
        revenueThisMonth,
        revenueThisWeek,
        totalTransactions,
        successfulTransactions,
        failedTransactions,
        refundedTransactions,
        totalRefundedAmount,
        avgOrderValue,
        successRate,
        planBreakdown,
        revenueTrend: Object.values(dailyTrendMap)
      }
    });
  }));

  // Process a secure backend refund via Razorpay API and sync DB
  app.post('/api/admin/payments/:id/refund', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const transactionId = req.params.id;
    const { amount, reason, reverseCredits = true } = req.body || {};

    if (!reason || !reason.trim()) {
      throw new AppError('A valid reason is required for processing a refund.', 400);
    }

    const adminClient = await getAdminSupabaseClient();

    // 1. Fetch transaction record
    const { data: tx, error: txErr } = await adminClient
      .from('payment_transactions')
      .select('*, profiles(email, name, tier)')
      .eq('id', transactionId)
      .single();

    if (txErr || !tx) {
      throw new AppError('Payment transaction record not found.', 404);
    }

    if (tx.status === 'refunded') {
      throw new AppError('This transaction has already been refunded.', 400);
    }

    if (!tx.razorpay_payment_id) {
      throw new AppError('No Razorpay Payment ID found for this transaction to process a gateway refund.', 400);
    }

    const originalAmount = Number(tx.amount) || 0;
    const refundAmount = amount ? Number(amount) : originalAmount;

    if (refundAmount <= 0 || refundAmount > originalAmount) {
      throw new AppError(`Refund amount must be between 1 and ₹${originalAmount}.`, 400);
    }

    // 2. Execute refund via Razorpay SDK
    const rzp = getRazorpay();
    if (!rzp) {
      throw new AppError('Razorpay gateway service is not configured on the server.', 500);
    }

    let rzpRefundResponse: any = null;
    try {
      const refundPaise = Math.round(refundAmount * 100);
      rzpRefundResponse = await rzp.payments.refund(tx.razorpay_payment_id, {
        amount: refundPaise,
        notes: {
          reason: reason.trim().substring(0, 250),
          admin_id: req.user?.id || 'admin',
          admin_email: req.user?.email || 'admin@zeperai.com',
          transaction_id: tx.id
        }
      });
      console.log(`[Razorpay Refund] Processed refund ${rzpRefundResponse.id} for payment ${tx.razorpay_payment_id}`);
    } catch (rzpErr: any) {
      console.error('Razorpay Refund API error:', JSON.stringify(rzpErr));
      const errMsg = rzpErr.error?.description || rzpErr.message || 'Failed to process refund via Razorpay API.';
      throw new AppError(errMsg, 500);
    }

    // 3. Update database transaction status
    const refundId = rzpRefundResponse?.id || `rfnd_${Date.now()}`;
    const { error: updateErr } = await adminClient
      .from('payment_transactions')
      .update({
        status: 'refunded',
        refund_id: refundId,
        refund_amount: refundAmount,
        refund_reason: reason.trim(),
        refunded_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', transactionId);

    if (updateErr) {
      console.error('Failed to update payment_transactions refund status:', updateErr.message);
      throw new AppError(`Gateway refund processed successfully (${refundId}), but database record update failed: ${updateErr.message}`, 500);
    }

    // 4. Optionally reverse credits allocated
    let creditsDeducted = 0;
    if (reverseCredits && tx.user_id && tx.credits_added > 0) {
      try {
        const { data: userCredits } = await adminClient
          .from('user_credits')
          .select('current_balance')
          .eq('user_id', tx.user_id)
          .single();

        if (userCredits) {
          const currentBal = userCredits.current_balance || 0;
          const toDeduct = Math.min(currentBal, tx.credits_added);
          creditsDeducted = toDeduct;
          await adminClient
            .from('user_credits')
            .update({
              current_balance: Math.max(0, currentBal - toDeduct),
              updated_at: new Date().toISOString()
            })
            .eq('user_id', tx.user_id);
        }
      } catch (credErr) {
        console.warn('Could not reverse user credits:', credErr);
      }
    }

    // 5. If it was a subscription payment, update subscription state
    if (tx.user_id) {
      try {
        await adminClient
          .from('subscriptions')
          .update({
            status: 'expired',
            updated_at: new Date().toISOString()
          })
          .eq('user_id', tx.user_id)
          .eq('razorpay_payment_id', tx.razorpay_payment_id);
      } catch (subErr) {
        console.warn('Could not update subscription on refund:', subErr);
      }
    }

    // 6. Log admin audit action
    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'refund_payment',
        target_user_id: isUuid(tx.user_id) ? tx.user_id : null,
        details: {
          transaction_id: tx.id,
          razorpay_payment_id: tx.razorpay_payment_id,
          refund_id: refundId,
          refund_amount: refundAmount,
          reason: reason.trim(),
          credits_deducted: creditsDeducted,
          admin_email: req.user.email,
          gateway_response: rzpRefundResponse
        }
      });
    } catch (logErr) {
      console.warn('Failed to log admin refund action:', logErr);
    }

    res.json({
      success: true,
      message: `Successfully refunded ₹${refundAmount} through Razorpay.`,
      refund_id: refundId,
      refund_amount: refundAmount,
      credits_deducted: creditsDeducted
    });
  }));

  // --- ADMIN CREDITS / USAGE ROUTES ---
  app.get('/api/admin/credits/overview', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();

    const limit = Math.min(parseInt(req.query.limit || '20'), 100);
    const offset = parseInt(req.query.offset || '0');
    const search = (req.query.search || '').trim();
    const tierFilter = (req.query.tier || '').trim();
    const sortBy = req.query.sortBy || 'current_balance';
    const sortOrder = req.query.sortOrder === 'asc';

    // 1. Fetch profiles matching search/tier
    let profilesQuery = adminClient.from('profiles').select('id, email, name, avatar_url, tier, created_at', { count: 'exact' });
    if (search) {
      profilesQuery = profilesQuery.or(`email.ilike.%${search}%,name.ilike.%${search}%,id.eq.${search.length === 36 ? search : '00000000-0000-0000-0000-000000000000'}`);
    }
    if (tierFilter) {
      profilesQuery = profilesQuery.eq('tier', tierFilter);
    }

    const { data: profiles, count, error: profErr } = await profilesQuery.range(offset, offset + limit - 1);
    if (profErr) {
      console.warn('Error querying profiles for credits overview:', profErr.message);
    }

    const userIds = (profiles || []).map((p: any) => p.id).filter(Boolean);

    // 2. Fetch credits, payments (purchases), and design generation counts
    const creditsMap: Record<string, any> = {};
    const purchasesMap: Record<string, { totalPurchasedCredits: number; paymentsCount: number }> = {};
    const generationCountMap: Record<string, number> = {};

    if (userIds.length > 0) {
      try {
        const [creditsRes, paymentsRes, designsRes] = await Promise.all([
          adminClient.from('user_credits').select('*').in('user_id', userIds),
          adminClient.from('payment_transactions').select('user_id, credits_added, status').in('user_id', userIds).in('status', ['paid', 'success']),
          adminClient.from('designs').select('user_id').in('user_id', userIds)
        ]);

        (creditsRes.data || []).forEach((c: any) => {
          creditsMap[c.user_id] = c;
        });

        (paymentsRes.data || []).forEach((p: any) => {
          if (!purchasesMap[p.user_id]) {
            purchasesMap[p.user_id] = { totalPurchasedCredits: 0, paymentsCount: 0 };
          }
          purchasesMap[p.user_id].totalPurchasedCredits += (p.credits_added || 0);
          purchasesMap[p.user_id].paymentsCount += 1;
        });

        (designsRes.data || []).forEach((d: any) => {
          generationCountMap[d.user_id] = (generationCountMap[d.user_id] || 0) + 1;
        });
      } catch (err) {
        console.warn('Error fetching auxiliary credit data:', err);
      }
    }

    const userCreditsList = (profiles || []).map((p: any) => {
      const c = creditsMap[p.id];
      const pur = purchasesMap[p.id] || { totalPurchasedCredits: 0, paymentsCount: 0 };
      const currentBalance = c ? (c.current_balance || 0) : 0;
      const totalQuota = c ? (c.total_quota || 0) : 0;
      const genCount = generationCountMap[p.id] || 0;
      // Consumed calculation based on quota - balance or generation count
      const consumedCredits = Math.max(0, totalQuota - currentBalance);

      return {
        user_id: p.id,
        user_name: p.name || p.email?.split('@')[0] || 'User',
        user_email: p.email || 'Unknown',
        user_avatar: p.avatar_url,
        user_tier: p.tier || 'Free',
        current_balance: currentBalance,
        total_quota: totalQuota,
        credits_purchased: pur.totalPurchasedCredits,
        credits_consumed: consumedCredits,
        generation_count: genCount,
        last_updated: c?.updated_at || p.created_at
      };
    });

    // Sorting
    userCreditsList.sort((a, b) => {
      let valA = a[sortBy as keyof typeof a] ?? 0;
      let valB = b[sortBy as keyof typeof b] ?? 0;
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return sortOrder ? -1 : 1;
      if (valA > valB) return sortOrder ? 1 : -1;
      return 0;
    });

    res.json({
      success: true,
      users: userCreditsList,
      total: count || userCreditsList.length
    });
  }));

  // Fetch detailed credit transaction history / admin adjustments for a user or platform
  app.get('/api/admin/credits/history', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const userId = req.query.userId || '';
    const limit = Math.min(parseInt(req.query.limit || '30'), 100);

    let query = adminClient
      .from('admin_actions')
      .select('*')
      .in('action', ['adjust_credits', 'refund_payment', 'grant_credits'])
      .order('created_at', { ascending: false })
      .limit(limit);

    if (userId) {
      query = query.eq('target_user_id', userId);
    }

    const { data: actions, error } = await query;
    if (error) {
      console.warn('Error fetching credit history actions:', error.message);
    }

    // Fetch user profiles for actions
    const targetUserIds = Array.from(new Set((actions || []).map((a: any) => a.target_user_id).filter(Boolean)));
    const userMap: Record<string, any> = {};
    if (targetUserIds.length > 0) {
      const { data: profs } = await adminClient.from('profiles').select('id, email, name').in('id', targetUserIds);
      (profs || []).forEach((p: any) => {
        userMap[p.id] = p;
      });
    }

    const history = (actions || []).map((a: any) => {
      const targetUser = a.target_user_id ? userMap[a.target_user_id] : null;
      return {
        id: a.id,
        action: a.action,
        user_id: a.target_user_id,
        user_name: targetUser?.name || targetUser?.email?.split('@')[0] || 'User',
        user_email: targetUser?.email || 'N/A',
        admin_email: a.details?.admin_email || 'admin@zeperai.com',
        amount: a.details?.amount ?? (a.details?.refund_amount ? -a.details?.refund_amount : 0),
        reason: a.details?.reason || 'Administrative adjustment',
        old_balance: a.details?.old_balance,
        new_balance: a.details?.new_balance,
        created_at: a.created_at
      };
    });

    res.json({
      success: true,
      history
    });
  }));

  // Direct safe credit adjustment (Add / Deduct) with validation and audit logging
  app.post('/api/admin/credits/adjust', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const { userId, amount, reason } = req.body || {};

    if (!userId) throw new AppError('Target userId is required.', 400);
    if (typeof amount !== 'number' || amount === 0) throw new AppError('A non-zero numeric amount is required.', 400);
    if (!reason || !reason.trim()) throw new AppError('A valid operational reason is required.', 400);

    const adminClient = await getAdminSupabaseClient();

    // 1. Verify user profile exists
    const { data: profile, error: profErr } = await adminClient
      .from('profiles')
      .select('id, email, name, tier')
      .eq('id', userId)
      .single();

    if (profErr || !profile) {
      throw new AppError('Target user profile not found.', 404);
    }

    // 2. Fetch current balance
    const { data: creditRecord } = await adminClient
      .from('user_credits')
      .select('current_balance, total_quota')
      .eq('user_id', userId)
      .single();

    const oldBalance = creditRecord?.current_balance || 0;
    const oldQuota = creditRecord?.total_quota || 0;
    const newBalance = Math.max(0, oldBalance + amount);
    const newQuota = amount > 0 ? (oldQuota + amount) : oldQuota;

    // 3. Upsert new credit balance
    const { error: upsertErr } = await adminClient
      .from('user_credits')
      .upsert({
        user_id: userId,
        current_balance: newBalance,
        total_quota: newQuota,
        updated_at: new Date().toISOString()
      });

    if (upsertErr) {
      throw new AppError(`Failed to update credit balance: ${upsertErr.message}`, 500);
    }

    // 4. Log admin audit action
    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'adjust_credits',
        target_user_id: isUuid(userId) ? userId : null,
        details: {
          amount,
          operation: amount > 0 ? 'add' : 'deduct',
          reason: reason.trim(),
          old_balance: oldBalance,
          new_balance: newBalance,
          admin_email: req.user.email,
          user_email: profile.email
        }
      });
    } catch (logErr) {
      console.warn('Failed to record credit adjustment admin action:', logErr);
    }

    res.json({
      success: true,
      message: `Successfully ${amount > 0 ? 'added' : 'deducted'} ${Math.abs(amount)} credits for ${profile.email}.`,
      old_balance: oldBalance,
      new_balance: newBalance
    });
  }));

  // --- ADMIN AI USAGE & GENERATION ANALYTICS ---
  app.get('/api/admin/analytics/generations', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const now = new Date();

    // Query designs database (selective fields with reasonable upper limit)
    const { data: designs, error: dErr } = await adminClient
      .from('designs')
      .select('id, user_id, params, created_at')
      .order('created_at', { ascending: false })
      .limit(5000);

    if (dErr) {
      console.warn('Error querying designs for analytics:', dErr.message);
    }

    const allDesigns = designs || [];
    const totalGenerations = allDesigns.length;

    let imageCount = 0;
    let videoCount = 0;
    let productStudioCount = 0;
    let fashionStudioCount = 0;
    let influencerStudioCount = 0;
    let cgiStudioCount = 0;
    let catalogBatchCount = 0;
    let festivalStudioCount = 0;
    let otherStudioCount = 0;

    const studioBreakdown: Record<string, { count: number; creditsConsumed: number }> = {
      'Campaign Studio': { count: 0, creditsConsumed: 0 },
      'Product Studio': { count: 0, creditsConsumed: 0 },
      'Fashion Studio': { count: 0, creditsConsumed: 0 },
      'Influencer Studio': { count: 0, creditsConsumed: 0 },
      'CGI / 3D Render': { count: 0, creditsConsumed: 0 },
      'Catalog Mode': { count: 0, creditsConsumed: 0 },
      'Festival / Creative': { count: 0, creditsConsumed: 0 },
      'Other / General': { count: 0, creditsConsumed: 0 }
    };

    const presetCounts: Record<string, number> = {};
    const userGenCounts: Record<string, { count: number; lastGen: string }> = {};
    const dailyGenMap: Record<string, { date: string; images: number; videos: number; total: number }> = {};

    // 14 days timeline map
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      dailyGenMap[key] = { date: key.slice(5), images: 0, videos: 0, total: 0 };
    }

    allDesigns.forEach((d: any) => {
      const params = d.params || {};
      const mode = (params.appMode || params.mode || params.app_mode || '').toLowerCase();
      const isVideo = params.isVideo === true || mode === 'video' || !!params.video_url;
      const isCatalog = params.catalogMode === true || (params.fashionPose && Array.isArray(params.fashionPose) && params.fashionPose.length > 1);

      if (isVideo) {
        videoCount++;
      } else {
        imageCount++;
      }

      // Studio classification
      let studioKey = 'Other / General';
      if (isCatalog) {
        catalogBatchCount++;
        studioKey = 'Catalog Mode';
      } else if (mode.includes('product')) {
        productStudioCount++;
        studioKey = 'Product Studio';
      } else if (mode.includes('fashion') || mode.includes('model') || mode.includes('tryon')) {
        fashionStudioCount++;
        studioKey = 'Fashion Studio';
      } else if (mode.includes('influencer')) {
        influencerStudioCount++;
        studioKey = 'Influencer Studio';
      } else if (mode.includes('cgi') || mode.includes('3d') || mode.includes('render')) {
        cgiStudioCount++;
        studioKey = 'CGI / 3D Render';
      } else if (mode.includes('festival')) {
        festivalStudioCount++;
        studioKey = 'Festival / Creative';
      } else {
        otherStudioCount++;
      }

      // Estimate credits consumed using existing generation parameter rules
      const approxCost = params.creditCost || params.cost || (isCatalog ? 4 : (params.resolutionQuality === '2K' ? 2 : 1));
      studioBreakdown[studioKey].count += 1;
      studioBreakdown[studioKey].creditsConsumed += approxCost;

      // Presets
      const preset = params.productStylePreset || params.productStylePresets?.[0] || params.style || params.preset || (params.prompt ? 'Custom Prompt' : null);
      if (preset && typeof preset === 'string') {
        const cleanPreset = preset.trim();
        if (cleanPreset.length > 0 && cleanPreset.length < 50) {
          presetCounts[cleanPreset] = (presetCounts[cleanPreset] || 0) + 1;
        }
      }

      // User usage
      if (d.user_id) {
        if (!userGenCounts[d.user_id]) {
          userGenCounts[d.user_id] = { count: 0, lastGen: d.created_at };
        }
        userGenCounts[d.user_id].count += 1;
      }

      // Daily trend
      const dDate = new Date(d.created_at);
      const dayKey = dDate.toISOString().split('T')[0];
      if (dailyGenMap[dayKey]) {
        dailyGenMap[dayKey].total += 1;
        if (isVideo) dailyGenMap[dayKey].videos += 1;
        else dailyGenMap[dayKey].images += 1;
      }
    });

    // Query campaign_runs for Campaign Studio live telemetry
    let campaignStudioCount = 0;
    let campaignCreditsConsumed = 0;
    try {
      const { data: campaignRuns, error: cErr } = await adminClient
        .from('campaign_runs')
        .select('id, user_id, title, status, credits_spent, created_at')
        .order('created_at', { ascending: false })
        .limit(2000);

      if (!cErr && campaignRuns) {
        campaignStudioCount = campaignRuns.length;
        campaignRuns.forEach((r: any) => {
          const credits = Number(r.credits_spent) || 0;
          campaignCreditsConsumed += credits;

          if (r.user_id) {
            if (!userGenCounts[r.user_id]) {
              userGenCounts[r.user_id] = { count: 0, lastGen: r.created_at };
            }
            userGenCounts[r.user_id].count += 1;
          }

          const rDate = new Date(r.created_at);
          const dayKey = rDate.toISOString().split('T')[0];
          if (dailyGenMap[dayKey]) {
            dailyGenMap[dayKey].total += 1;
            dailyGenMap[dayKey].images += 1;
          }
        });
      }
    } catch (cEx: any) {
      console.warn('Could not query campaign_runs for analytics:', cEx.message);
    }

    studioBreakdown['Campaign Studio'].count = campaignStudioCount;
    studioBreakdown['Campaign Studio'].creditsConsumed = campaignCreditsConsumed;

    // Top presets
    const mostUsedPresets = Object.entries(presetCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Top active users with profiles
    const topUserIds = Object.entries(userGenCounts)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 10);

    let mostActiveUsers: any[] = [];
    if (topUserIds.length > 0) {
      const uIds = topUserIds.map(([id]) => id);
      const { data: topProfiles } = await adminClient.from('profiles').select('id, email, name, tier').in('id', uIds);
      const profMap: Record<string, any> = {};
      (topProfiles || []).forEach((p: any) => { profMap[p.id] = p; });

      mostActiveUsers = topUserIds.map(([userId, stats]) => {
        const prof = profMap[userId];
        return {
          userId,
          name: prof?.name || prof?.email?.split('@')[0] || 'User',
          email: prof?.email || 'N/A',
          tier: prof?.tier || 'Free',
          generationCount: stats.count,
          lastActive: stats.lastGen
        };
      });
    }

    res.json({
      success: true,
      analytics: {
        totalGenerations: totalGenerations + campaignStudioCount,
        images: imageCount + campaignStudioCount,
        videos: videoCount,
        studioBreakdown,
        countsByStudio: {
          campaignStudio: campaignStudioCount,
          productStudio: productStudioCount,
          fashionStudio: fashionStudioCount,
          influencerStudio: influencerStudioCount,
          cgiStudio: cgiStudioCount,
          catalogMode: catalogBatchCount,
          festivalStudio: festivalStudioCount,
          other: otherStudioCount
        },
        mostUsedPresets,
        mostActiveUsers,
        dailyTrend: Object.values(dailyGenMap),
        availableMetrics: ['totalGenerations', 'images', 'videos', 'studioBreakdown', 'dailyTrend', 'mostUsedPresets', 'mostActiveUsers'],
        unavailableMetricsNote: 'GPU execution duration and per-model latency are not stored in the database and are omitted.'
      }
    });
  }));

  // --- 8. AI GENERATION OPERATIONAL MONITORING ---
  app.get('/api/admin/generations/monitoring', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const limit = Math.min(parseInt(req.query.limit || '50'), 100);
    const offset = parseInt(req.query.offset || '0');
    const statusFilter = (req.query.status || '').trim(); // success, failed, processing, all
    const studioFilter = (req.query.studio || '').trim();
    const userIdFilter = (req.query.userId || '').trim();
    const search = (req.query.search || '').trim();

    // 1. Query designs table
    let query = adminClient
      .from('designs')
      .select('id, user_id, image_url, caption, hashtags, aspect_ratio, params, created_at', { count: 'exact' });

    if (userIdFilter) {
      query = query.eq('user_id', userIdFilter);
    }

    if (search && isUuid(search)) {
      query = query.or(`caption.ilike.%${search}%,id.eq.${search}`);
    } else if (search) {
      query = query.ilike('caption', `%${search}%`);
    }

    const hasPostFilter = !!(search || (statusFilter && statusFilter !== 'all') || (studioFilter && studioFilter !== 'all'));
    let rows: any[] = [];
    let dbCount = 0;

    if (hasPostFilter) {
      const { data, error } = await query
        .order('created_at', { ascending: false })
        .limit(2000);
      if (error) console.warn('Error querying designs monitoring:', error.message);
      rows = data || [];
    } else {
      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      if (error) console.warn('Error querying designs monitoring:', error.message);
      rows = data || [];
      dbCount = count || rows.length;
    }

    // Also get all distinct profiles to annotate creators
    const userIds = Array.from(new Set((rows || []).map((r: any) => r.user_id).filter(Boolean)));
    const profilesMap: Record<string, { email: string; name: string; tier: string }> = {};
    if (userIds.length > 0) {
      try {
        const { data: profs } = await adminClient.from('profiles').select('id, email, name, tier').in('id', userIds);
        (profs || []).forEach((p: any) => {
          profilesMap[p.id] = {
            email: p.email || 'Unknown',
            name: p.name || p.email?.split('@')[0] || 'User',
            tier: p.tier || 'Free'
          };
        });
      } catch (e) {}
    }

    // Normalize each generation record
    const generations = (rows || []).map((d: any) => {
      const params = d.params || {};
      const rawMode = params.appMode || params.mode || params.app_mode || (params.studio ? `${params.studio} studio` : 'Product');
      const modeStr = String(rawMode);
      const isVideo = !!(params.isVideo || params.videoUrl || modeStr.toLowerCase() === 'video');
      
      // Determine generation status and error context safely without exposing API keys
      let status: 'successful' | 'failed' | 'processing' = 'successful';
      let errorSummary: string | null = null;

      if (params.status === 'failed' || params.error || d.image_url?.includes('error') || params.failed === true) {
        status = 'failed';
        // Sanitize error message to never leak secrets
        const rawErr = String(params.errorMessage || params.error || 'Generation aborted');
        errorSummary = rawErr.replace(/key=[A-Za-z0-9_-]+/gi, 'key=REDACTED').slice(0, 200);
      } else if (params.status === 'processing' || params.status === 'pending' || (!d.image_url && !params.imageUrl)) {
        status = 'processing';
      }

      const creator = profilesMap[d.user_id] || { email: 'Unknown', name: 'User', tier: 'Free' };
      const promptText = params.productDescription || params.prompt || d.caption || 'Custom visual generation';
      const titleText = d.caption ? (d.caption.length > 50 ? `${d.caption.slice(0, 47)}...` : d.caption) : (params.productDescription ? (params.productDescription.length > 50 ? `${params.productDescription.slice(0, 47)}...` : params.productDescription) : 'Untitled Creative');

      return {
        id: d.id,
        user_id: d.user_id,
        user_name: creator.name,
        user_email: creator.email,
        user_tier: creator.tier,
        title: titleText,
        prompt: promptText,
        image_url: d.image_url || params.imageUrl || null,
        thumbnail_url: params.thumbnail_url || d.image_url,
        aspect_ratio: d.aspect_ratio || params.aspectRatio || '1:1',
        feature: modeStr.charAt(0).toUpperCase() + modeStr.slice(1),
        is_video: isVideo,
        status,
        error_summary: errorSummary,
        cost_credits: params.creditCost || params.cost || (isVideo ? 4 : 1),
        created_at: d.created_at
      };
    });

    // Client-side sub-filtering for status and search if needed
    let filtered = generations;
    if (statusFilter && statusFilter !== 'all') {
      filtered = filtered.filter(g => g.status === statusFilter);
    }
    if (studioFilter && studioFilter !== 'all') {
      filtered = filtered.filter(g => g.feature.toLowerCase().includes(studioFilter.toLowerCase()));
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(g =>
        g.prompt?.toLowerCase().includes(q) ||
        g.title?.toLowerCase().includes(q) ||
        g.feature?.toLowerCase().includes(q) ||
        g.user_name?.toLowerCase().includes(q) ||
        g.user_email?.toLowerCase().includes(q) ||
        g.id?.toLowerCase().includes(q)
      );
    }

    const totalCount = hasPostFilter ? filtered.length : dbCount;
    const paginatedGenerations = hasPostFilter ? filtered.slice(offset, offset + limit) : filtered;

    // Summary counters for quick operational health check
    const successfulCount = generations.filter(g => g.status === 'successful').length;
    const failedCount = generations.filter(g => g.status === 'failed').length;
    const processingCount = generations.filter(g => g.status === 'processing').length;

    res.json({
      success: true,
      generations: paginatedGenerations,
      total: totalCount,
      metrics: {
        totalEvaluated: generations.length,
        successful: successfulCount,
        failed: failedCount,
        processing: processingCount,
        failureRate: generations.length > 0 ? ((failedCount / generations.length) * 100).toFixed(1) : '0'
      }
    });
  }));

  // --- 9. ADMIN AUDIT LOGS QUERY & FILTERING ---
  app.get('/api/admin/audit-logs', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const limit = Math.min(parseInt(req.query.limit || '50'), 100);
    const offset = parseInt(req.query.offset || '0');
    const actionFilter = (req.query.action || '').trim();
    const adminEmailFilter = (req.query.admin || '').trim();
    const userFilter = (req.query.userId || '').trim();
    const startDate = req.query.startDate || '';
    const endDate = req.query.endDate || '';
    const search = (req.query.search || '').trim();

    let query = adminClient
      .from('admin_actions')
      .select('*', { count: 'exact' });

    if (actionFilter && actionFilter !== 'all') {
      query = query.eq('action', actionFilter);
    }

    if (userFilter) {
      query = query.eq('target_user_id', userFilter);
    }

    if (startDate) {
      query = query.gte('created_at', new Date(startDate).toISOString());
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query = query.lte('created_at', end.toISOString());
    }

    const hasPostFilter = !!(adminEmailFilter || search);
    let logs: any[] = [];
    let dbCount = 0;

    if (hasPostFilter) {
      const { data, error } = await query
        .order('created_at', { ascending: false })
        .limit(2000);
      if (error) {
        console.warn('Error fetching audit logs:', error.message);
      }
      logs = data || [];
    } else {
      const { data, count: countVal, error } = await query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      if (error) {
        console.warn('Error fetching audit logs:', error.message);
      }
      logs = data || [];
      dbCount = countVal || logs.length;
    }

    // Resolve target user names/emails where possible
    const targetUserIds = Array.from(new Set((logs || []).map((l: any) => l.target_user_id).filter(Boolean)));
    const targetUsersMap: Record<string, { email: string; name: string }> = {};
    if (targetUserIds.length > 0) {
      try {
        const { data: profs } = await adminClient.from('profiles').select('id, email, name').in('id', targetUserIds);
        (profs || []).forEach((p: any) => {
          targetUsersMap[p.id] = {
            email: p.email || 'N/A',
            name: p.name || p.email?.split('@')[0] || 'User'
          };
        });
      } catch (e) {}
    }

    let enrichedLogs = (logs || []).map((l: any) => {
      const adminEmail = l.details?.admin_email || 'admin@zeperai.internal';
      const targetUser = l.target_user_id ? (targetUsersMap[l.target_user_id] || { email: 'Unknown', name: 'User' }) : null;
      return {
        id: l.id,
        action: l.action,
        admin_id: l.admin_id,
        admin_email: adminEmail,
        target_user_id: l.target_user_id,
        target_user_name: targetUser?.name,
        target_user_email: targetUser?.email,
        details: l.details || {},
        created_at: l.created_at
      };
    });

    if (adminEmailFilter) {
      enrichedLogs = enrichedLogs.filter(l => l.admin_email.toLowerCase().includes(adminEmailFilter.toLowerCase()));
    }

    if (search) {
      const q = search.toLowerCase();
      enrichedLogs = enrichedLogs.filter(l => 
        l.action.toLowerCase().includes(q) ||
        l.admin_email.toLowerCase().includes(q) ||
        (l.target_user_email && l.target_user_email.toLowerCase().includes(q)) ||
        (l.target_user_id && l.target_user_id.toLowerCase().includes(q)) ||
        JSON.stringify(l.details).toLowerCase().includes(q)
      );
    }

    const totalLogsCount = hasPostFilter ? enrichedLogs.length : dbCount;
    const paginatedLogs = hasPostFilter ? enrichedLogs.slice(offset, offset + limit) : enrichedLogs;

    // Extract list of distinct actions for filter dropdowns
    const distinctActions = [
      'adjust_credits',
      'ban_user',
      'unban_user',
      'change_admin_privileges',
      'update_user_tier',
      'delete_user',
      'refund_payment',
      'cancel_subscription',
      'cleanup_orphaned_storage'
    ];

    res.json({
      success: true,
      logs: paginatedLogs,
      total: totalLogsCount,
      availableActions: distinctActions
    });
  }));

  // --- 11. GLOBAL SEARCH ACROSS ACCOUNTS & RESOURCES ---
  app.get('/api/admin/search/global', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const rawQ = (req.query.q || '').trim();
    const cleanQ = rawQ.replace(/[,()"'\\%]/g, '').trim();
    if (!cleanQ || cleanQ.length < 2) {
      return res.json({ success: true, results: { users: [], payments: [], subscriptions: [] } });
    }

    const adminClient = await getAdminSupabaseClient();
    const isGuid = isUuid(cleanQ);

    // 1. Search Users
    let usersPromise = adminClient
      .from('profiles')
      .select('id, email, name, avatar_url, tier, is_admin, created_at')
      .or(`email.ilike.%${cleanQ}%,name.ilike.%${cleanQ}%${isGuid ? `,id.eq.${cleanQ}` : ''}`)
      .limit(6);

    // 2. Search Payments
    let paymentsPromise = adminClient
      .from('payment_transactions')
      .select('id, user_id, razorpay_payment_id, razorpay_order_id, amount, status, plan_id, created_at')
      .or(`razorpay_payment_id.ilike.%${cleanQ}%,razorpay_order_id.ilike.%${cleanQ}%,plan_id.ilike.%${cleanQ}%${isGuid ? `,id.eq.${cleanQ},user_id.eq.${cleanQ}` : ''}`)
      .limit(6);

    // 3. Search Subscriptions
    let subsPromise = adminClient
      .from('subscriptions')
      .select('id, user_id, plan_name, status, amount, razorpay_subscription_id, created_at')
      .or(`plan_name.ilike.%${cleanQ}%,razorpay_subscription_id.ilike.%${cleanQ}%${isGuid ? `,id.eq.${cleanQ},user_id.eq.${cleanQ}` : ''}`)
      .limit(6);

    const [uRes, pRes, sRes] = await Promise.all([usersPromise, paymentsPromise, subsPromise]);

    res.json({
      success: true,
      query: cleanQ,
      results: {
        users: uRes.data || [],
        payments: pRes.data || [],
        subscriptions: sRes.data || []
      }
    });
  }));

  // --- 13. CSV EXPORT FOR ADMIN DATASETS ---
  app.get('/api/admin/export/csv', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const type = req.query.type; // 'users', 'payments', 'subscriptions', 'usage', 'audit_logs'
    if (!type) throw new AppError('Export type is required (users, payments, subscriptions, usage, audit_logs).', 400);

    const adminClient = await getAdminSupabaseClient();
    let csvData = '';
    let filename = `zeperai-export-${type}-${new Date().toISOString().split('T')[0]}.csv`;

    const escapeCsv = (str: any) => {
      if (str === null || str === undefined) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    if (type === 'users') {
      const { data: users } = await adminClient.from('profiles').select('*').order('created_at', { ascending: false }).limit(2000);
      const headers = ['User ID', 'Email', 'Name', 'Subscription Tier', 'Is Admin', 'Banned At', 'Created At'];
      const rows = (users || []).map((u: any) => [
        escapeCsv(u.id),
        escapeCsv(u.email),
        escapeCsv(u.name || ''),
        escapeCsv(u.tier || 'Free'),
        escapeCsv(u.is_admin ? 'TRUE' : 'FALSE'),
        escapeCsv(u.banned_at || ''),
        escapeCsv(u.created_at)
      ].join(','));
      csvData = [headers.join(','), ...rows].join('\n');
    } else if (type === 'payments') {
      const { data: payments } = await adminClient.from('payment_transactions').select('*, profiles(email, name)').order('created_at', { ascending: false }).limit(2000);
      const headers = ['Transaction ID', 'User ID', 'Customer Email', 'Customer Name', 'Amount (INR)', 'Status', 'Plan ID', 'Razorpay Payment ID', 'Razorpay Order ID', 'Credits Added', 'Created At'];
      const rows = (payments || []).map((p: any) => [
        escapeCsv(p.id),
        escapeCsv(p.user_id),
        escapeCsv(p.profiles?.email || 'Unknown'),
        escapeCsv(p.profiles?.name || 'User'),
        escapeCsv(p.amount),
        escapeCsv(p.status),
        escapeCsv(p.plan_id),
        escapeCsv(p.razorpay_payment_id || ''),
        escapeCsv(p.razorpay_order_id || ''),
        escapeCsv(p.credits_added || 0),
        escapeCsv(p.created_at)
      ].join(','));
      csvData = [headers.join(','), ...rows].join('\n');
    } else if (type === 'subscriptions') {
      const { data: subs } = await adminClient.from('subscriptions').select('*, profiles(email, name)').order('created_at', { ascending: false }).limit(2000);
      const headers = ['Subscription ID', 'User ID', 'Customer Email', 'Customer Name', 'Plan Name', 'Status', 'Amount (INR)', 'Razorpay Subscription ID', 'Period Start', 'Period End', 'Created At'];
      const rows = (subs || []).map((s: any) => [
        escapeCsv(s.id),
        escapeCsv(s.user_id),
        escapeCsv(s.profiles?.email || 'Unknown'),
        escapeCsv(s.profiles?.name || 'User'),
        escapeCsv(s.plan_name),
        escapeCsv(s.status),
        escapeCsv(s.amount),
        escapeCsv(s.razorpay_subscription_id || ''),
        escapeCsv(s.current_period_start || ''),
        escapeCsv(s.current_period_end || ''),
        escapeCsv(s.created_at)
      ].join(','));
      csvData = [headers.join(','), ...rows].join('\n');
    } else if (type === 'usage') {
      const { data: designs } = await adminClient.from('designs').select('id, user_id, image_url, caption, hashtags, aspect_ratio, params, created_at').order('created_at', { ascending: false }).limit(2000);
      const headers = ['Generation ID', 'User ID', 'Title', 'Aspect Ratio', 'Mode', 'Is Video', 'Prompt', 'Created At'];
      const rows = (designs || []).map((d: any) => {
        const rawMode = d.params?.appMode || d.params?.mode || d.params?.app_mode || 'Product';
        const modeStr = String(rawMode);
        const normalizedMode = modeStr.charAt(0).toUpperCase() + modeStr.slice(1);
        const promptDisplay = d.params?.productDescription || d.params?.prompt || d.caption || 'Custom visual generation';
        const titleDisplay = d.caption || d.params?.productDescription || 'Untitled Creative';
        return [
          escapeCsv(d.id),
          escapeCsv(d.user_id),
          escapeCsv(titleDisplay),
          escapeCsv(d.aspect_ratio || d.params?.aspectRatio || '1:1'),
          escapeCsv(normalizedMode),
          escapeCsv(d.params?.isVideo || modeStr.toLowerCase() === 'video' ? 'TRUE' : 'FALSE'),
          escapeCsv(promptDisplay),
          escapeCsv(d.created_at)
        ].join(',');
      });
      csvData = [headers.join(','), ...rows].join('\n');
    } else if (type === 'audit_logs') {
      const { data: actions } = await adminClient.from('admin_actions').select('*').order('created_at', { ascending: false }).limit(2000);
      const headers = ['Log ID', 'Admin ID', 'Admin Email', 'Action', 'Target User ID', 'Details JSON', 'Created At'];
      const rows = (actions || []).map((a: any) => [
        escapeCsv(a.id),
        escapeCsv(a.admin_id || ''),
        escapeCsv(a.details?.admin_email || 'admin@zeperai.internal'),
        escapeCsv(a.action),
        escapeCsv(a.target_user_id || ''),
        escapeCsv(JSON.stringify(a.details || {})),
        escapeCsv(a.created_at)
      ].join(','));
      csvData = [headers.join(','), ...rows].join('\n');
    } else {
      throw new AppError('Invalid export type requested', 400);
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvData);
  }));

  app.get('/api/admin/subscriptions/:id', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetSubId = req.params.id;
    const adminClient = await getAdminSupabaseClient();

    const { data: sub, error: subErr } = await adminClient.from('subscriptions').select('*, profiles(email, name)').eq('id', targetSubId).single();
    if (subErr || !sub) throw new AppError('Subscription not found', 404);

    const { data: payments } = await adminClient.from('payment_transactions')
                                  .select('*')
                                  .eq('user_id', sub.user_id)
                                  .order('created_at', { ascending: false });

    res.json({
      success: true,
      subscription: {
        ...sub,
        email: sub.profiles?.email,
        name: sub.profiles?.name,
        payments: payments || []
      }
    });
  }));

  app.post('/api/admin/subscriptions/:id/cancel', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetSubId = req.params.id;
    const { reason, immediate } = req.body;
    
    if (!reason) throw new AppError('Reason is required for cancellation.', 400);

    const adminClient = await getAdminSupabaseClient();

    // 1. Get local subscription
    const { data: sub, error: subErr } = await adminClient.from('subscriptions').select('*').eq('id', targetSubId).single();
    if (subErr || !sub) throw new AppError('Subscription not found', 404);
    
    if (sub.status === 'cancelled') throw new AppError('Subscription is already cancelled', 400);
    if (!sub.razorpay_subscription_id) throw new AppError('No Razorpay subscription ID found for this record', 400);

    // 2. Call Razorpay API
    const rzp = getRazorpay();
    try {
      const cancelAtCycleEnd = immediate ? 0 : 1;
      const rzpCancelResponse = await rzp.subscriptions.cancel(sub.razorpay_subscription_id, cancelAtCycleEnd);
      
      // 3. Update local DB only on success
      let updatePayload: any = { updated_at: new Date().toISOString() };
      
      if (immediate) {
         updatePayload.status = 'cancelled';
         updatePayload.cancel_at_period_end = false;
      } else {
         updatePayload.status = 'active';
         updatePayload.cancel_at_period_end = true;
      }
      
      const { error: updateErr } = await adminClient.from('subscriptions').update(updatePayload).eq('id', targetSubId);
      if (updateErr) throw new AppError(`Failed to update local DB: ${updateErr.message}`, 500);
      
      // 4. Log to admin actions
      try {
        await adminClient.from('admin_actions').insert({
          admin_id: isUuid(req.user.id) ? req.user.id : null,
          action: 'cancel_subscription',
          target_user_id: isUuid(sub.user_id) ? sub.user_id : null,
          details: { subscription_id: sub.id, razorpay_id: sub.razorpay_subscription_id, reason, immediate, cancel_response: rzpCancelResponse, admin_email: req.user.email }
        });
      } catch (logErr) {
        console.warn('Failed to log admin action:', logErr);
      }
      
      res.json({ success: true, message: immediate ? 'Subscription cancelled immediately.' : 'Subscription will be cancelled at end of billing cycle.' });
    } catch (rzpErr: any) {
      console.error("Razorpay Cancel Error:", JSON.stringify(rzpErr));
      throw new AppError(rzpErr.error?.description || rzpErr.message || "Failed to cancel subscription in Razorpay", 500);
    }
  }));

  app.get('/api/admin/subscriptions-reconcile', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    // Note: URL modified to subscriptions-reconcile to avoid conflict with /:id
    const adminClient = await getAdminSupabaseClient();
    
    // Get all subscriptions with a razorpay_id
    const { data: subs, error: subErr } = await adminClient.from('subscriptions').select('*').not('razorpay_subscription_id', 'is', null);
    if (subErr) {
      console.warn('Error reading subscriptions for reconcile:', subErr.message);
      return res.json({ success: true, mismatches: [] });
    }
    
    const rzp = getRazorpay();
    const mismatches = [];
    
    for (const sub of (subs || [])) {
       try {
         const rzpSub = await rzp.subscriptions.fetch(sub.razorpay_subscription_id);
         let normalizedRzpStatus = rzpSub.status; // active, authenticated, pending, halted, cancelled, completed, expired
         
         let isMismatch = false;
         const rzpInactive = ['cancelled', 'completed', 'expired'];
         const rzpActive = ['active', 'authenticated', 'pending'];
         const rzpHalted = ['halted', 'paused'];
         
         // 1. Razorpay is inactive (terminal) but local thinks it's still alive/failing
         if (rzpInactive.includes(normalizedRzpStatus) && (sub.status === 'active' || sub.status === 'past_due')) {
             isMismatch = true;
         }
         // 2. Razorpay is active but local thinks it's dead/failing
         if (rzpActive.includes(normalizedRzpStatus) && (sub.status === 'cancelled' || sub.status === 'expired' || sub.status === 'past_due')) {
             isMismatch = true;
         }
         // 3. Razorpay is halted/paused (suspended) but local is not tracking it as past_due
         if (rzpHalted.includes(normalizedRzpStatus) && sub.status !== 'past_due') {
             isMismatch = true;
         }
         
         if (isMismatch) {
           mismatches.push({
             local_id: sub.id,
             user_id: sub.user_id,
             razorpay_id: sub.razorpay_subscription_id,
             local_status: sub.status,
             razorpay_status: rzpSub.status,
             plan_name: sub.plan_name
           });
         }
       } catch (err: any) {
         mismatches.push({
           local_id: sub.id,
           user_id: sub.user_id,
           razorpay_id: sub.razorpay_subscription_id,
           local_status: sub.status,
           razorpay_status: 'API_ERROR',
           error: err.error?.description || err.message,
           plan_name: sub.plan_name
         });
       }
    }
    
    res.json({ success: true, mismatches });
  }));

  
  // --- ADMIN STORAGE & OVERVIEW ROUTES ---

  app.get('/api/admin/dashboard/summary', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const startTime = Date.now();

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // 1. User Metrics
    let totalUsers = 0;
    let newUsersThisWeek = 0;
    let newUsersThisMonth = 0;
    let adminUsersCount = 0;
    let tierBreakdown = { Free: 0, PayAsYouGo: 0, Pro: 0, Agency: 0 };
    let bannedUsersCount = 0;

    try {
      const { data: profiles, count } = await adminClient
        .from('profiles')
        .select('id, tier, is_admin, banned_at, created_at', { count: 'exact' });
      
      totalUsers = count || profiles?.length || 0;
      (profiles || []).forEach((p: any) => {
        if (p.is_admin) adminUsersCount++;
        if (p.banned_at) bannedUsersCount++;
        const t = (p.tier || 'Free') as keyof typeof tierBreakdown;
        if (tierBreakdown[t] !== undefined) tierBreakdown[t]++;
        else tierBreakdown.Free++;

        const createdAt = new Date(p.created_at);
        if (createdAt >= sevenDaysAgo) newUsersThisWeek++;
        if (createdAt >= thirtyDaysAgo) newUsersThisMonth++;
      });
    } catch (e) {
      console.warn('Could not query profiles summary:', e);
    }

    // 2. Revenue & Payments Metrics
    let totalRevenue = 0;
    let revenueThisMonth = 0;
    let revenueThisWeek = 0;
    let successfulPayments = 0;
    let failedPayments = 0;
    let refundsCount = 0;
    let refundsAmount = 0;
    const dailyRevenueMap: Record<string, { date: string; revenue: number; transactions: number }> = {};

    // Initialize 14 days trend buckets
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      dailyRevenueMap[key] = { date: key.slice(5), revenue: 0, transactions: 0 };
    }

    try {
      const { data: transactions } = await adminClient
        .from('payment_transactions')
        .select('amount, status, created_at');

      (transactions || []).forEach((tx: any) => {
        const amt = tx.amount || 0;
        const txDate = new Date(tx.created_at);
        const dayKey = txDate.toISOString().split('T')[0];

        if (tx.status === 'paid' || tx.status === 'success') {
          totalRevenue += amt;
          successfulPayments++;
          if (txDate >= thirtyDaysAgo) revenueThisMonth += amt;
          if (txDate >= sevenDaysAgo) revenueThisWeek += amt;
          if (dailyRevenueMap[dayKey]) {
            dailyRevenueMap[dayKey].revenue += amt;
            dailyRevenueMap[dayKey].transactions += 1;
          }
        } else if (tx.status === 'refunded') {
          refundsCount++;
          refundsAmount += amt;
        } else {
          failedPayments++;
        }
      });
    } catch (e) {
      console.warn('Could not query payment transactions:', e);
    }

    const aov = successfulPayments > 0 ? Math.round(totalRevenue / successfulPayments) : 0;
    const revenueTrend = Object.values(dailyRevenueMap);

    // 3. Subscriptions Metrics
    let activeSubscriptions = 0;
    let newSubscriptionsThisMonth = 0;
    let cancelledSubscriptions = 0;
    let expiredSubscriptions = 0;
    let mrr = 0;

    try {
      const { data: subs } = await adminClient
        .from('subscriptions')
        .select('amount, status, cancel_at_period_end, created_at');

      (subs || []).forEach((sub: any) => {
        const subDate = new Date(sub.created_at);
        if (sub.status === 'active') {
          activeSubscriptions++;
          mrr += (sub.amount || 0);
          if (subDate >= thirtyDaysAgo) newSubscriptionsThisMonth++;
        }
        if (sub.status === 'cancelled' || sub.cancel_at_period_end) {
          cancelledSubscriptions++;
        }
        if (sub.status === 'expired' || sub.status === 'past_due') {
          expiredSubscriptions++;
        }
      });
    } catch (e) {
      console.warn('Could not query subscriptions summary:', e);
    }

    // 4. AI Usage & Generations Metrics
    let totalGenerations = 0;
    let imagesGenerated = 0;
    let videosGenerated = 0;
    let creditsRemaining = 0;
    let creditsConsumed = 0;
    const modeCounts: Record<string, number> = {};
    const dailyGenerationsMap: Record<string, { date: string; count: number }> = {};

    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      dailyGenerationsMap[key] = { date: key.slice(5), count: 0 };
    }

    try {
      const { data: designs, count: dCount } = await adminClient
        .from('designs')
        .select('id, params, created_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .limit(2000);

      totalGenerations = dCount || designs?.length || 0;
      imagesGenerated = totalGenerations;

      (designs || []).forEach((d: any) => {
        const rawMode = d.params?.appMode || d.params?.mode || d.params?.app_mode || 'Product';
        const modeStr = String(rawMode);
        const normalizedMode = modeStr.charAt(0).toUpperCase() + modeStr.slice(1);
        modeCounts[normalizedMode] = (modeCounts[normalizedMode] || 0) + 1;

        if (d.params?.isVideo || modeStr.toLowerCase() === 'video') videosGenerated++;

        const dDate = new Date(d.created_at);
        const dayKey = dDate.toISOString().split('T')[0];
        if (dailyGenerationsMap[dayKey]) {
          dailyGenerationsMap[dayKey].count += 1;
        }
      });
    } catch (e) {
      console.warn('Could not query designs summary:', e);
    }

    // Query campaign_runs for Campaign Studio live usage summary
    try {
      const { data: cRuns, count: cCount } = await adminClient
        .from('campaign_runs')
        .select('id, status, created_at', { count: 'exact' });
      const cTotal = cCount || cRuns?.length || 0;
      if (cTotal > 0) {
        modeCounts['Campaign Studio'] = cTotal;
        totalGenerations += cTotal;
        (cRuns || []).forEach((r: any) => {
          const rDate = new Date(r.created_at);
          const dayKey = rDate.toISOString().split('T')[0];
          if (dailyGenerationsMap[dayKey]) {
            dailyGenerationsMap[dayKey].count += 1;
          }
        });
      }
    } catch (cSummaryErr) {
      console.warn('Could not query campaign_runs for summary:', cSummaryErr);
    }

    // Credits in circulation
    try {
      const { data: creditsData } = await adminClient
        .from('user_credits')
        .select('current_balance, total_quota');

      (creditsData || []).forEach((c: any) => {
        creditsRemaining += (c.current_balance || 0);
        const consumed = Math.max(0, (c.total_quota || 0) - (c.current_balance || 0));
        creditsConsumed += consumed;
      });
    } catch (e) {
      console.warn('Could not query user_credits summary:', e);
    }

    const generationsTrend = Object.values(dailyGenerationsMap);
    const mostUsedFeatures = Object.entries(modeCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // 5. Platform Health & Storage Metrics
    let storageTotalFiles = 0;
    let storageTotalBytes = 0;
    try {
      const allFiles = await getAllStorageObjects(adminClient, 'designs');
      storageTotalFiles = allFiles.length;
      storageTotalBytes = allFiles.reduce((sum, f) => sum + (f.metadata?.size || 0), 0);
    } catch (e) {
      console.warn('Could not query storage summary:', e);
    }

    // Active users: Users with generation in last 30 days
    let activeUsers = 0;
    try {
      const { data: activeDesigners } = await adminClient
        .from('designs')
        .select('user_id')
        .gte('created_at', thirtyDaysAgo.toISOString());
      const uniqueActive = new Set((activeDesigners || []).map((d: any) => d.user_id));
      activeUsers = uniqueActive.size;
    } catch (e) {
      activeUsers = Math.min(totalUsers, Math.max(1, newUsersThisMonth));
    }
    const inactiveUsers = Math.max(0, totalUsers - activeUsers);

    // Recent admin actions
    let recentActions: any[] = [];
    try {
      const { data: actions } = await adminClient
        .from('admin_actions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      recentActions = actions || [];
    } catch (e) {
      console.warn('Could not fetch admin actions:', e);
    }

    const dbLatencyMs = Date.now() - startTime;

    res.json({
      success: true,
      summary: {
        users: {
          totalUsers,
          newUsersThisWeek,
          newUsersThisMonth,
          activeUsers,
          inactiveUsers,
          adminUsers: adminUsersCount,
          bannedUsers: bannedUsersCount,
          tierBreakdown,
        },
        revenue: {
          totalRevenue,
          revenueThisMonth,
          revenueThisWeek,
          aov,
          successfulPayments,
          failedPayments,
          refunds: { count: refundsCount, amount: refundsAmount },
          revenueTrend,
        },
        subscriptions: {
          activeSubscriptions,
          newSubscriptionsThisMonth,
          cancelledSubscriptions,
          expiredSubscriptions,
          trialUsers: tierBreakdown.Free || 0,
          mrr,
        },
        aiUsage: {
          totalGenerations,
          imagesGenerated,
          videosGenerated,
          creditsConsumed,
          creditsRemaining,
          mostUsedFeatures,
          generationsTrend,
        },
        platformHealth: {
          apiStatus: 'Operational',
          databaseHealth: 'Connected',
          dbLatencyMs,
          storage: {
            totalFiles: storageTotalFiles,
            totalBytes: storageTotalBytes,
            totalMB: Number((storageTotalBytes / (1024 * 1024)).toFixed(2)),
            totalGB: Number((storageTotalBytes / (1024 * 1024 * 1024)).toFixed(3)),
          },
          failedPayments,
          failedGenerations: 0,
        },
        recentActions: recentActions.map(a => ({
          id: a.id,
          action: a.action,
          admin_email: a.details?.admin_email || 'admin@zeperai.internal',
          target_user_id: a.target_user_id,
          details: a.details,
          created_at: a.created_at,
        }))
      }
    });
  }));

  const getAllStorageObjects = async (client: any, bucket: string) => {
    async function listPath(path = '') {
      try {
        const { data, error } = await client.storage.from(bucket).list(path, { limit: 1000 });
        if (error || !data) return [];
        
        let allFiles: any[] = [];
        for (const item of data) {
           if (item.metadata) {
              allFiles.push({ ...item, fullPath: path ? `${path}/${item.name}` : item.name });
           } else if (item.name !== '.emptyFolderPlaceholder') {
              const subFiles = await listPath(path ? `${path}/${item.name}` : item.name);
              allFiles.push(...subFiles);
           }
        }
        return allFiles;
      } catch (err) {
        console.warn(`Storage listPath failed for ${path}:`, err);
        return [];
      }
    }
    return await listPath('');
  };

  app.get('/api/admin/storage/overview', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();

    const allFiles = await getAllStorageObjects(adminClient, 'designs');
    let totalSize = 0;
    const usagePerUser: Record<string, { size: number; filesCount: number }> = {};
    let imageFilesCount = 0;
    let videoFilesCount = 0;
    let otherFilesCount = 0;

    allFiles.forEach(f => {
       const size = f.metadata?.size || 0;
       totalSize += size;
       const lowerName = (f.name || f.fullPath || '').toLowerCase();
       if (lowerName.endsWith('.mp4') || lowerName.endsWith('.webm') || lowerName.endsWith('.mov')) {
         videoFilesCount++;
       } else if (lowerName.endsWith('.png') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.webp') || lowerName.endsWith('.gif')) {
         imageFilesCount++;
       } else {
         otherFilesCount++;
       }

       // Paths usually start with users/UUID/...
       if (f.fullPath.startsWith('users/')) {
          const userId = f.fullPath.split('/')[1];
          if (userId) {
             if (!usagePerUser[userId]) {
               usagePerUser[userId] = { size: 0, filesCount: 0 };
             }
             usagePerUser[userId].size += size;
             usagePerUser[userId].filesCount += 1;
          }
       }
    });

    let designsRes: any = { data: [] };
    let brandKitsRes: any = { data: [] };

    try {
      [designsRes, brandKitsRes] = await Promise.all([
         adminClient.from('designs').select('image_url, params'),
         adminClient.from('brand_kits').select('logo_url')
      ]);
    } catch (e) {
      console.warn('Could not query designs/brand_kits for storage overview:', e);
    }

    const usedPaths = new Set<string>();
    designsRes.data?.forEach((d: any) => {
       if (d.image_url) {
          const match = d.image_url.split('/designs/')[1];
          if (match) usedPaths.add(match);
       }
       if (d.params?.thumbnail_url) {
          const match = d.params.thumbnail_url.split('/designs/')[1];
          if (match) usedPaths.add(match);
       }
    });
    brandKitsRes.data?.forEach((b: any) => {
       if (b.logo_url) {
          const match = b.logo_url.split('/designs/')[1];
          if (match) usedPaths.add(match);
       }
    });

    const orphanedFiles = allFiles.filter(f => !usedPaths.has(f.fullPath));

    const topUsers = Object.entries(usagePerUser)
       .sort((a, b) => b[1].size - a[1].size)
       .slice(0, 20);

    const topUsersWithEmails = await Promise.all(topUsers.map(async ([userId, stats]) => {
       try {
         const { data } = await adminClient.from('profiles').select('email, name, tier').eq('id', userId).single();
         return {
           userId,
           email: data?.email || 'Unknown',
           name: data?.name || data?.email?.split('@')[0] || 'User',
           tier: data?.tier || 'Free',
           size: stats.size,
           filesCount: stats.filesCount
         };
       } catch (err) {
         return { userId, email: 'Unknown', name: 'User', tier: 'Free', size: stats.size, filesCount: stats.filesCount };
       }
    }));

    res.json({
       success: true,
       totalSize,
       totalFiles: allFiles.length,
       fileBreakdown: {
         images: imageFilesCount,
         videos: videoFilesCount,
         other: otherFilesCount
       },
       orphanedCount: orphanedFiles.length,
       orphanedSize: orphanedFiles.reduce((sum, f) => sum + (f.metadata?.size || 0), 0),
       topUsers: topUsersWithEmails
    });
  }));

  app.get('/api/admin/storage/orphaned', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();

    const allFiles = await getAllStorageObjects(adminClient, 'designs');
    
    let designsRes: any = { data: [] };
    let brandKitsRes: any = { data: [] };

    try {
      [designsRes, brandKitsRes] = await Promise.all([
         adminClient.from('designs').select('image_url, params'),
         adminClient.from('brand_kits').select('logo_url')
      ]);
    } catch (e) {
      console.warn('Could not query designs/brand_kits for orphaned check:', e);
    }

    const usedPaths = new Set<string>();
    designsRes.data?.forEach((d: any) => {
       if (d.image_url) {
          const match = d.image_url.split('/designs/')[1];
          if (match) usedPaths.add(match);
       }
       if (d.params?.thumbnail_url) {
          const match = d.params.thumbnail_url.split('/designs/')[1];
          if (match) usedPaths.add(match);
       }
    });
    brandKitsRes.data?.forEach((b: any) => {
       if (b.logo_url) {
          const match = b.logo_url.split('/designs/')[1];
          if (match) usedPaths.add(match);
       }
    });

    const orphanedFiles = allFiles
       .filter(f => !usedPaths.has(f.fullPath))
       .map(f => ({
          path: f.fullPath,
          size: f.metadata?.size || 0,
          created_at: f.created_at || f.metadata?.lastModified
       }));

    res.json({ success: true, orphaned: orphanedFiles });
  }));

  app.post('/api/admin/storage/cleanup-orphaned', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const { objectPaths } = req.body;
    if (!objectPaths || !Array.isArray(objectPaths)) throw new AppError('objectPaths must be an array of strings', 400);

    const adminClient = await getAdminSupabaseClient();

    if (objectPaths.length === 0) {
       return res.json({ success: true, count: 0, bytesFreed: 0 });
    }

    let totalBytesFreed = 0;
    
    // Deleting in batches to avoid URL limits if too many
    for (let i = 0; i < objectPaths.length; i += 100) {
       const batch = objectPaths.slice(i, i + 100);
       const { data, error } = await adminClient.storage.from('designs').remove(batch);
       if (error) console.error("Error deleting storage batch", error);
    }
    
    const bytesFreed = req.body.totalBytes || 0;

    try {
      await adminClient.from('admin_actions').insert({
         admin_id: isUuid(req.user.id) ? req.user.id : null,
         action: 'cleanup_orphaned_storage',
         target_user_id: null,
         details: { count: objectPaths.length, bytesFreed: bytesFreed, paths: objectPaths, admin_email: req.user.email }
      });
    } catch (logErr) {
      console.warn('Failed to log admin action:', logErr);
    }

    res.json({ success: true, count: objectPaths.length, bytesFreed });
  }));

  app.get('/api/admin/check', requireAuth, requireAdmin, (req: any, res: any) => {
    const email = req.user?.email || '';
    res.json({
      success: true,
      is_admin: true,
      user: {
        username: req.user?.username || (email ? email.split('@')[0] : 'admin'),
        name: req.user?.name || req.user?.user_metadata?.full_name || 'Administrator',
        email,
        role: req.user?.role || 'Administrator',
        is_admin: true,
      },
    });
  });

  app.get('/api/admin/users', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient(req.headers.authorization);
    
    const limit = parseInt(req.query.limit || '50');
    const offset = parseInt(req.query.offset || '0');
    const search = req.query.search || '';
    const tierFilter = req.query.tier || ''; // Free, PayAsYouGo, Pro, Agency
    const statusFilter = req.query.status || ''; // active, banned
    const adminFilter = req.query.admin || ''; // true, false
    const sortBy = req.query.sortBy || 'created_at';
    const sortOrder = req.query.sortOrder === 'asc';

    const validSortCols = ['created_at', 'name', 'email', 'tier', 'role', 'last_active_at', 'id'];
    const orderCol = validSortCols.includes(sortBy) ? sortBy : 'created_at';

    // Calculate live user metrics directly from Supabase
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    let totalUsers = 0;
    let newUsers = 0;
    let activeUsers = 0;

    try {
      const [totalCountRes, newCountRes, activeDesignersRes, allProfilesRes] = await Promise.all([
        (async () => { try { return await adminClient.from('profiles').select('*', { count: 'exact', head: true }); } catch { return { count: 0 }; } })(),
        (async () => { try { return await adminClient.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', thirtyDaysAgo); } catch { return { count: 0 }; } })(),
        (async () => { try { return await adminClient.from('designs').select('user_id').gte('created_at', thirtyDaysAgo); } catch { return { data: [] }; } })(),
        (async () => { try { return await adminClient.from('profiles').select('*'); } catch { return { data: [] }; } })()
      ]);

      totalUsers = totalCountRes.count || (allProfilesRes as any).data?.length || 0;
      newUsers = newCountRes.count || 0;

      const activeSet = new Set<string>();
      ((activeDesignersRes as any).data || []).forEach((d: any) => d.user_id && activeSet.add(d.user_id));
      ((allProfilesRes as any).data || []).forEach((p: any) => {
        if (!p.id) return;
        const createdAtTime = p.created_at ? new Date(p.created_at).getTime() : 0;
        const lastActiveTime = p.last_active_at ? new Date(p.last_active_at).getTime() : 0;
        const thirtyDaysAgoTime = Date.now() - 30 * 24 * 60 * 60 * 1000;
        if (createdAtTime >= thirtyDaysAgoTime || lastActiveTime >= thirtyDaysAgoTime) {
          activeSet.add(p.id);
        }
      });
      activeUsers = activeSet.size || totalUsers;
    } catch (statsErr) {
      console.warn('Could not compute user stats summary:', statsErr);
    }

    let profiles: any[] = [];
    let count = 0;
    let queryError: any = null;

    try {
      let query = adminClient.from('profiles').select('*', { count: 'exact' });
      
      if (search) {
        query = query.or(`email.ilike.%${search}%,name.ilike.%${search}%,id.eq.${search.length === 36 ? search : '00000000-0000-0000-0000-000000000000'}`);
      }

      if (tierFilter) {
        query = query.eq('tier', tierFilter);
      }

      if (statusFilter === 'banned') {
        query = query.not('banned_at', 'is', null);
      } else if (statusFilter === 'active') {
        query = query.is('banned_at', null);
      }

      if (adminFilter === 'true') {
        query = query.eq('is_admin', true);
      } else if (adminFilter === 'false') {
        query = query.eq('is_admin', false);
      }

      query = query.order(orderCol, { ascending: sortOrder });

      const resPrimary = await query.range(offset, offset + limit - 1);
      if (resPrimary.error) {
        queryError = resPrimary.error;
      } else {
        profiles = resPrimary.data || [];
        count = (resPrimary.count !== null && resPrimary.count !== undefined) ? resPrimary.count : profiles.length;
      }
    } catch (e: any) {
      queryError = e;
    }

    // FALLBACK 1: Unfiltered plain query ONLY if primary query encountered a database error
    if (queryError) {
      try {
        const resFallback = await adminClient.from('profiles').select('*');
        if (!resFallback.error && resFallback.data && resFallback.data.length > 0) {
          profiles = resFallback.data;
          count = profiles.length;
          queryError = null;
        }
      } catch (fErr) {
        console.warn('Fallback profiles query error:', fErr);
      }
    }

    // FALLBACK 2: If there was a database error and profiles still empty, check user_credits
    if (queryError && profiles.length === 0) {
      try {
        const resCredits = await adminClient.from('user_credits').select('user_id');
        if (resCredits.data && resCredits.data.length > 0) {
          profiles = resCredits.data.map((c: any) => ({
            id: c.user_id,
            email: `creator_${c.user_id.substring(0, 8)}@zeperai.in`,
            name: `Creator ${c.user_id.substring(0, 8)}`,
            tier: 'Free',
            created_at: new Date().toISOString()
          }));
          count = profiles.length;
        }
      } catch (cErr) {
        console.warn('Fallback user_credits query error:', cErr);
      }
    }

    if (totalUsers === 0) totalUsers = count || profiles.length;
    if (activeUsers === 0) activeUsers = totalUsers;

    const userIds = (profiles || []).map((p: any) => p.id).filter(Boolean);
    const creditsMap: Record<string, { current_balance: number; total_quota: number; updated_at?: string }> = {};
    const subsMap: Record<string, { plan_name: string; status: string }> = {};
    const designsCountMap: Record<string, number> = {};

    if (userIds.length > 0) {
      try {
        const [creditsRes, subsRes, designsRes] = await Promise.all([
          adminClient.from('user_credits').select('user_id, current_balance, total_quota, updated_at').in('user_id', userIds),
          adminClient.from('subscriptions').select('user_id, plan_name, status').in('user_id', userIds).eq('status', 'active'),
          adminClient.from('designs').select('user_id, created_at').in('user_id', userIds)
        ]);

        if (creditsRes.data) {
          creditsRes.data.forEach((c: any) => {
            creditsMap[c.user_id] = {
              current_balance: c.current_balance || 0,
              total_quota: c.total_quota || 0,
              updated_at: c.updated_at
            };
          });
        }

        if (subsRes.data) {
          subsRes.data.forEach((s: any) => {
            subsMap[s.user_id] = { plan_name: s.plan_name, status: s.status };
          });
        }

        if (designsRes.data) {
          designsRes.data.forEach((d: any) => {
            designsCountMap[d.user_id] = (designsCountMap[d.user_id] || 0) + 1;
          });
        }
      } catch (err) {
        console.warn('Could not query user relations for profiles list:', err);
      }
    }
    
    const users = (profiles || []).map((u: any) => ({
      id: u.id,
      email: u.email,
      name: u.name || u.email?.split('@')[0] || 'Creator',
      tier: u.tier || 'Free',
      role: u.role,
      bio: u.bio,
      location: u.location,
      avatar_url: u.avatar_url,
      banned_at: u.banned_at,
      banned_reason: u.banned_reason,
      is_admin: u.is_admin || false,
      created_at: u.created_at || new Date().toISOString(),
      last_active_at: u.last_active_at || u.created_at || new Date().toISOString(),
      last_activity: u.last_active_at || creditsMap[u.id]?.updated_at || u.created_at || new Date().toISOString(),
      current_balance: creditsMap[u.id]?.current_balance ?? 10,
      total_quota: creditsMap[u.id]?.total_quota ?? 10,
      active_subscription: subsMap[u.id] || null,
      designs_count: designsCountMap[u.id] || 0
    }));
    
    res.json({
      success: true,
      users,
      total: count || users.length,
      stats: {
        totalUsers,
        newUsers,
        activeUsers
      }
    });
  }));

  app.get('/api/admin/users/:id', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetUserId = req.params.id;
    const adminClient = await getAdminSupabaseClient();

    const { data: profile, error: profileErr } = await adminClient.from('profiles').select('*').eq('id', targetUserId).single();
    if (profileErr || !profile) throw new AppError('User not found', 404);

    let credits: any = { current_balance: 0, total_quota: 0 };
    let subs: any[] = [];
    let payments: any[] = [];
    let recentDesigns: any[] = [];
    let designsCount = 0;
    let userAuditLogs: any[] = [];
    let storageStats = { totalFiles: 0, totalBytes: 0, totalMB: '0.00' };

    try {
      const { data: creditsData } = await adminClient.from('user_credits').select('*').eq('user_id', targetUserId).maybeSingle();
      if (creditsData) {
        credits = {
          current_balance: creditsData.current_balance || 0,
          total_quota: creditsData.total_quota || 0,
          updated_at: creditsData.updated_at
        };
      }
    } catch (e) {}

    try {
      const subsRes = await adminClient.from('subscriptions').select('*').eq('user_id', targetUserId).order('created_at', { ascending: false });
      subs = subsRes.data || [];
    } catch (e) {}

    try {
      const paymentsRes = await adminClient.from('payment_transactions').select('*').eq('user_id', targetUserId).order('created_at', { ascending: false }).limit(20);
      payments = paymentsRes.data || [];
    } catch (e) {}

    try {
      const [countRes, designsRes] = await Promise.all([
        adminClient.from('designs').select('id', { count: 'exact', head: true }).eq('user_id', targetUserId),
        adminClient.from('designs').select('*').eq('user_id', targetUserId).order('created_at', { ascending: false }).limit(24)
      ]);
      designsCount = (countRes.count !== null && countRes.count !== undefined) ? countRes.count : (designsRes.data ? designsRes.data.length : 0);
      recentDesigns = designsRes.data || [];
    } catch (e) {
      try {
        const designsRes = await adminClient.from('designs').select('*').eq('user_id', targetUserId).order('created_at', { ascending: false }).limit(24);
        recentDesigns = designsRes.data || [];
        designsCount = recentDesigns.length;
      } catch (innerE) {}
    }

    try {
      const { data: auditData } = await adminClient.from('admin_actions').select('*').eq('target_user_id', targetUserId).order('created_at', { ascending: false }).limit(10);
      userAuditLogs = auditData || [];
    } catch (e) {}

    try {
      const { data: userFiles } = await adminClient.storage.from('designs').list(`users/${targetUserId}`, { limit: 500 });
      if (userFiles) {
        const bytes = userFiles.reduce((sum: number, f: any) => sum + (f.metadata?.size || 0), 0);
        storageStats = {
          totalFiles: userFiles.length,
          totalBytes: bytes,
          totalMB: (bytes / (1024 * 1024)).toFixed(2)
        };
      }
    } catch (e) {}

    res.json({
      success: true,
      user: {
        ...profile,
        credits,
        subscriptions: subs,
        payments: payments,
        recent_designs: recentDesigns,
        designs_count: designsCount,
        storage: storageStats,
        audit_logs: userAuditLogs
      }
    });
  }));

  app.post('/api/admin/users/:id/adjust-credits', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetUserId = req.params.id;
    const { amount, reason } = req.body;
    if (typeof amount !== 'number' || !reason) throw new AppError('Amount and reason are required', 400);

    const adminClient = await getAdminSupabaseClient();

    const { data: credits, error: creditsErr } = await adminClient.from('user_credits').select('current_balance').eq('user_id', targetUserId).single();
    const currentBalance = credits?.current_balance || 0;
    const newBalance = currentBalance + amount;
    
    if (newBalance < 0) throw new AppError('Balance cannot go negative', 400);

    const { error: updateErr } = await adminClient.from('user_credits').upsert({
      user_id: targetUserId,
      current_balance: newBalance,
      updated_at: new Date().toISOString()
    });
    if (updateErr) throw new AppError(updateErr.message, 500);

    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'adjust_credits',
        target_user_id: isUuid(targetUserId) ? targetUserId : null,
        details: { amount, reason, old_balance: currentBalance, new_balance: newBalance, admin_email: req.user.email }
      });
    } catch (logErr) {
      console.warn('Failed to log admin action:', logErr);
    }

    res.json({ success: true, new_balance: newBalance });
  }));

  app.post('/api/admin/users/:id/ban', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetUserId = req.params.id;
    const { reason } = req.body;
    if (!reason) throw new AppError('Reason is required', 400);

    const adminClient = await getAdminSupabaseClient();

    const { error } = await adminClient.from('profiles').update({
      banned_at: new Date().toISOString(),
      banned_reason: reason
    }).eq('id', targetUserId);
    if (error) throw new AppError(error.message, 500);

    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'ban_user',
        target_user_id: isUuid(targetUserId) ? targetUserId : null,
        details: { reason, admin_email: req.user.email }
      });
    } catch (logErr) {
      console.warn('Failed to log admin action:', logErr);
    }

    res.json({ success: true });
  }));

  app.post('/api/admin/users/:id/unban', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetUserId = req.params.id;
    
    const adminClient = await getAdminSupabaseClient();

    const { error } = await adminClient.from('profiles').update({
      banned_at: null,
      banned_reason: null
    }).eq('id', targetUserId);
    if (error) throw new AppError(error.message, 500);

    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'unban_user',
        target_user_id: isUuid(targetUserId) ? targetUserId : null,
        details: { admin_email: req.user.email }
      });
    } catch (logErr) {
      console.warn('Failed to log admin action:', logErr);
    }

    res.json({ success: true });
  }));

  app.post('/api/admin/users/:id/toggle-admin', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetUserId = req.params.id;
    const { is_admin } = req.body;
    if (typeof is_admin !== 'boolean') throw new AppError('is_admin boolean is required', 400);

    const adminClient = await getAdminSupabaseClient();

    const { error } = await adminClient.from('profiles').update({
      is_admin
    }).eq('id', targetUserId);
    if (error) throw new AppError(error.message, 500);

    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'change_admin_privileges',
        target_user_id: isUuid(targetUserId) ? targetUserId : null,
        details: { is_admin, admin_email: req.user.email }
      });
    } catch (logErr) {
      console.warn('Failed to log admin action:', logErr);
    }

    res.json({ success: true, is_admin });
  }));

  app.post('/api/admin/users/:id/update-tier', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetUserId = req.params.id;
    const { tier } = req.body;
    if (!tier || !['Free', 'PayAsYouGo', 'Pro', 'Agency'].includes(tier)) {
      throw new AppError('Valid tier (Free, PayAsYouGo, Pro, Agency) is required', 400);
    }

    const adminClient = await getAdminSupabaseClient();

    const { data: prevProfile } = await adminClient.from('profiles').select('tier').eq('id', targetUserId).single();
    const oldTier = prevProfile?.tier || 'Free';

    const { error } = await adminClient.from('profiles').update({
      tier
    }).eq('id', targetUserId);
    if (error) throw new AppError(error.message, 500);

    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'update_user_tier',
        target_user_id: isUuid(targetUserId) ? targetUserId : null,
        details: { old_tier: oldTier, new_tier: tier, admin_email: req.user.email }
      });
    } catch (logErr) {
      console.warn('Failed to log admin action:', logErr);
    }

    res.json({ success: true, tier });
  }));

  app.delete('/api/admin/users/:id', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const targetUserId = req.params.id;
    const { confirmationEmail } = req.body;

    if (targetUserId === req.user?.id) {
      throw new AppError('Cannot delete your own administrative account.', 400);
    }

    const adminClient = await getAdminSupabaseClient();

    const { data: profile } = await adminClient.from('profiles').select('email, is_admin').eq('id', targetUserId).single();
    if (!profile) throw new AppError('User not found', 404);
    
    if (checkUserAdminStatus(profile)) {
      throw new AppError('Administrator accounts cannot be deleted directly.', 403);
    }

    if (profile.email !== confirmationEmail) {
      throw new AppError('Confirmation email does not match', 400);
    }

    // 1. Log to admin actions BEFORE deletion
    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'delete_user',
        target_user_id: isUuid(targetUserId) ? targetUserId : null,
        details: { email: profile.email, admin_email: req.user.email }
      });
    } catch (logErr) {
      console.warn('Failed to log admin action:', logErr);
    }

    // 2. Delete files from storage
    try {
      const { data: objects } = await adminClient.storage.from('designs').list(`users/${targetUserId}`);
      if (objects && objects.length > 0) {
        const filesToRemove = objects.map((x: any) => `users/${targetUserId}/${x.name}`);
        await adminClient.storage.from('designs').remove(filesToRemove);
      }
      
      const { data: thumbnails } = await adminClient.storage.from('designs').list(`users/${targetUserId}/thumbnails`);
      if (thumbnails && thumbnails.length > 0) {
          const thumbsToRemove = thumbnails.map((x: any) => `users/${targetUserId}/thumbnails/${x.name}`);
          await adminClient.storage.from('designs').remove(thumbsToRemove);
      }
      const { data: designFiles } = await adminClient.storage.from('designs').list(`users/${targetUserId}/designs`);
      if (designFiles && designFiles.length > 0) {
          const designsToRemove = designFiles.map((x: any) => `users/${targetUserId}/designs/${x.name}`);
          await adminClient.storage.from('designs').remove(designsToRemove);
      }
    } catch (storageErr) {
      console.warn('Failed to clean up storage for deleted user', storageErr);
    }

    // 3. Hard delete from Auth (cascades to profiles and related tables)
    try {
      const { error: deleteErr } = await adminClient.auth.admin.deleteUser(targetUserId);
      if (deleteErr) console.warn('Auth admin deleteUser warning:', deleteErr.message);
    } catch (authErr) {
      console.warn('Auth delete skipped or not available on anon client:', authErr);
    }

    // Direct deletion from profiles if auth cascade didn't run
    try {
      await adminClient.from('profiles').delete().eq('id', targetUserId);
    } catch (profErr) {}

    res.json({ success: true });
  }));

  // --- ADMIN AI PROVIDER & SECRETS MANAGEMENT ---
  app.get('/api/admin/settings/ai', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    let serviceAccountDetails: {
      attached: boolean;
      projectId?: string;
      clientEmail?: string;
      privateKeyIdMasked?: string;
      type?: string;
    } = { attached: false };

    const saEnvRaw = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (saEnvRaw) {
      try {
        const p = safelyParseServiceAccountJson(saEnvRaw);
        if (p) {
          serviceAccountDetails = {
            attached: true,
            projectId: p.project_id || '',
            clientEmail: p.client_email || '',
            privateKeyIdMasked: p.private_key_id ? `${p.private_key_id.slice(0, 6)}••••${p.private_key_id.slice(-4)}` : 'Attached',
            type: p.type || 'service_account'
          };
        }
      } catch (_) {}
    }

    // Purge mismatched Google AI Studio keys from VERTEX_API_KEY (AI Studio keys start with AQ. and are blocked on Vertex AI)
    if (process.env.VERTEX_API_KEY && process.env.VERTEX_API_KEY.startsWith('AQ.')) {
      delete process.env.VERTEX_API_KEY;
    }

    const vertexProjectId = process.env.VERTEX_PROJECT_ID || serviceAccountDetails.projectId || '';
    const vertexLocation = process.env.VERTEX_LOCATION || 'us-central1';
    const vertexApiKey = process.env.VERTEX_API_KEY || '';
    const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GeminiAPI || process.env.API_KEY || '';
    const hasServiceAccountJson = serviceAccountDetails.attached || Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);

    const hasExplicitVertexCreds = Boolean(
      hasServiceAccountJson ||
      (vertexApiKey && !vertexApiKey.startsWith('AQ.')) ||
      (vertexProjectId && process.env.GOOGLE_APPLICATION_CREDENTIALS)
    );

    // Primary provider is Vertex AI by default unless explicitly disabled
    const useVertex = process.env.USE_VERTEX_AI !== undefined
      ? process.env.USE_VERTEX_AI === 'true'
      : true;

    const maskKey = (key: string) => {
      if (!key) return '';
      if (key.length <= 8) return '••••••••';
      return key.slice(0, 4) + '••••••••' + key.slice(-4);
    };

    const campaignStudioEnabled = process.env.CAMPAIGN_STUDIO_ENABLED !== 'false';
    const campaignStudioAllowedEmails = process.env.CAMPAIGN_STUDIO_ALLOWED_EMAILS || '';

    res.json({
      success: true,
      settings: {
        provider: useVertex ? 'vertex' : 'studio',
        useVertexAI: useVertex,
        vertexProjectId,
        vertexLocation,
        hasVertexApiKey: Boolean(vertexApiKey),
        vertexApiKeyMasked: maskKey(vertexApiKey),
        hasGeminiApiKey: Boolean(geminiApiKey),
        geminiApiKeyMasked: maskKey(geminiApiKey),
        hasServiceAccountJson,
        serviceAccountDetails,
        campaignStudioEnabled,
        campaignStudioAllowedEmails,
        activeEngineStatus: {
          mode: useVertex ? 'Gemini Enterprise Agent Platform (Vertex AI Postpay)' : 'Google AI Studio (API Key)',
          billingModel: useVertex ? 'Postpay / Direct Cloud Billing' : 'Prepay / API Credits',
          targetRegion: vertexLocation,
          status: (useVertex ? (vertexProjectId || vertexApiKey || hasServiceAccountJson) : Boolean(geminiApiKey)) ? 'configured' : 'needs_configuration'
        }
      }
    });
  }));

  app.post('/api/admin/settings/ai', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const adminClient = await getAdminSupabaseClient();
    const {
      useVertexAI,
      vertexProjectId,
      vertexLocation,
      vertexApiKey,
      geminiApiKey,
      serviceAccountJson,
      campaignStudioEnabled,
      campaignStudioAllowedEmails
    } = req.body || {};

    const updatedFields: string[] = [];

    if (typeof useVertexAI === 'boolean') {
      process.env.USE_VERTEX_AI = useVertexAI ? 'true' : 'false';
      updatedFields.push('USE_VERTEX_AI');
    }
    if (typeof vertexProjectId === 'string') {
      process.env.VERTEX_PROJECT_ID = vertexProjectId.trim();
      updatedFields.push('VERTEX_PROJECT_ID');
    }
    if (typeof vertexLocation === 'string' && vertexLocation.trim()) {
      process.env.VERTEX_LOCATION = vertexLocation.trim();
      updatedFields.push('VERTEX_LOCATION');
    }
    if (typeof vertexApiKey === 'string') {
      const trimmed = vertexApiKey.trim();
      if (!trimmed || trimmed.startsWith('AQ.')) {
        delete process.env.VERTEX_API_KEY;
        updatedFields.push('VERTEX_API_KEY_CLEARED');
      } else {
        process.env.VERTEX_API_KEY = trimmed;
        updatedFields.push('VERTEX_API_KEY');
      }
    }
    if (typeof geminiApiKey === 'string' && geminiApiKey.trim()) {
      process.env.GEMINI_API_KEY = geminiApiKey.trim();
      process.env.GeminiAPI = geminiApiKey.trim();
      updatedFields.push('GEMINI_API_KEY');
    }

    if (typeof serviceAccountJson === 'string') {
      let trimmed = serviceAccountJson.trim();
      // Auto-detect if user accidentally pasted an API key (e.g. AIzaSy...) instead of JSON
      if (trimmed.startsWith('AIza') && !trimmed.startsWith('{')) {
        process.env.VERTEX_API_KEY = trimmed;
        updatedFields.push('VERTEX_API_KEY_AUTODETECTED');
      } else if (trimmed) {
        const parsed = safelyParseServiceAccountJson(trimmed);
        if (!parsed) {
          return res.status(400).json({
            success: false,
            error: 'Invalid Service Account JSON. Please paste the full valid JSON object, base64 string, or upload your .json credentials file.'
          });
        }
        const normalizedJson = JSON.stringify(parsed, null, 2);
        process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON = normalizedJson;

        // Save physical service-account file for persistence across server restarts
        const configDir = path.join(process.cwd(), 'config');
        if (!fs.existsSync(configDir)) fs.mkdirSync(configDir, { recursive: true });
        const saFilePath = path.join(configDir, 'service-account.json');
        try {
          fs.writeFileSync(saFilePath, normalizedJson, { mode: 0o600 });
          process.env.GOOGLE_APPLICATION_CREDENTIALS = saFilePath;
        } catch (_) {}

        if (parsed.project_id && (!process.env.VERTEX_PROJECT_ID || process.env.VERTEX_PROJECT_ID.trim() === '')) {
          process.env.VERTEX_PROJECT_ID = parsed.project_id;
          updatedFields.push('VERTEX_PROJECT_ID_AUTO');
        }
        updatedFields.push('GOOGLE_APPLICATION_CREDENTIALS_JSON');
      } else if (serviceAccountJson === '') {
        delete process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
        delete process.env.GOOGLE_APPLICATION_CREDENTIALS;
        const saFilePath = path.join(process.cwd(), 'config', 'service-account.json');
        if (fs.existsSync(saFilePath)) {
          try { fs.unlinkSync(saFilePath); } catch (_) {}
        }
        updatedFields.push('GOOGLE_APPLICATION_CREDENTIALS_JSON_CLEARED');
      }
    }

    if (typeof campaignStudioEnabled === 'boolean') {
      process.env.CAMPAIGN_STUDIO_ENABLED = campaignStudioEnabled ? 'true' : 'false';
      updatedFields.push('CAMPAIGN_STUDIO_ENABLED');
    }
    if (typeof campaignStudioAllowedEmails === 'string') {
      process.env.CAMPAIGN_STUDIO_ALLOWED_EMAILS = campaignStudioAllowedEmails.trim();
      updatedFields.push('CAMPAIGN_STUDIO_ALLOWED_EMAILS');
    }

    // Persist configuration updates to .env file so restarts/builds never lose credentials
    persistEnvUpdates({
      USE_VERTEX_AI: process.env.USE_VERTEX_AI,
      VERTEX_PROJECT_ID: process.env.VERTEX_PROJECT_ID,
      VERTEX_LOCATION: process.env.VERTEX_LOCATION,
      VERTEX_API_KEY: process.env.VERTEX_API_KEY,
      GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      CAMPAIGN_STUDIO_ENABLED: process.env.CAMPAIGN_STUDIO_ENABLED,
      CAMPAIGN_STUDIO_ALLOWED_EMAILS: process.env.CAMPAIGN_STUDIO_ALLOWED_EMAILS,
      GOOGLE_APPLICATION_CREDENTIALS: process.env.GOOGLE_APPLICATION_CREDENTIALS
    });

    // Reset runtime AI singleton instance so that next request instantiates with fresh settings
    resetAIInstance();

    // Audit log
    try {
      await adminClient.from('admin_actions').insert({
        admin_id: isUuid(req.user.id) ? req.user.id : null,
        action: 'update_ai_settings',
        target_user_id: null,
        details: {
          updatedFields,
          useVertexAI: process.env.USE_VERTEX_AI,
          vertexProjectId: process.env.VERTEX_PROJECT_ID,
          vertexLocation: process.env.VERTEX_LOCATION,
          hasVertexApiKey: Boolean(process.env.VERTEX_API_KEY),
          hasGeminiApiKey: Boolean(process.env.GEMINI_API_KEY),
          hasServiceAccountJson: Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON),
          campaignStudioEnabled: process.env.CAMPAIGN_STUDIO_ENABLED,
          admin_email: req.user.email
        }
      });
    } catch (logErr) {
      console.warn('Failed to record AI settings admin action:', logErr);
    }

    res.json({
      success: true,
      message: 'AI Provider settings & credentials securely applied and saved to disk.',
      updatedFields
    });
  }));

  app.post('/api/admin/settings/ai/test', requireAuth, requireAdmin, asyncHandler(async (req: any, res: any) => {
    const startTime = Date.now();
    const {
      pendingUseVertexAI,
      pendingVertexProjectId,
      pendingVertexLocation,
      pendingVertexApiKey,
      pendingServiceAccountJson,
      pendingGeminiApiKey
    } = req.body || {};

    let testClient: any = null;
    let targetProvider = '';
    let targetProject = '';

    try {
      const hasPendingOverrides =
        pendingUseVertexAI !== undefined ||
        Boolean(pendingServiceAccountJson) ||
        Boolean(pendingVertexApiKey) ||
        Boolean(pendingGeminiApiKey) ||
        Boolean(pendingVertexProjectId);

      if (hasPendingOverrides) {
        // If pendingUseVertexAI was explicitly specified in request, obey it.
        // Otherwise determine based on active or staged credentials.
        let isVertex = true;
        if (pendingUseVertexAI !== undefined) {
          isVertex = pendingUseVertexAI;
        } else if (process.env.USE_VERTEX_AI !== undefined) {
          isVertex = process.env.USE_VERTEX_AI === 'true';
        }

        if (isVertex) {
          targetProvider = 'Gemini Enterprise Agent Platform (Vertex AI Postpay)';
          let saJson = pendingServiceAccountJson || process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS || '';
          let parsedSa: any = null;
          const vKey = pendingVertexApiKey !== undefined ? pendingVertexApiKey : (process.env.VERTEX_API_KEY || '');
          if (saJson && saJson.trim() && saJson.trim() !== 'undefined' && saJson.trim() !== 'null' && saJson.trim() !== '{}') {
            parsedSa = safelyParseServiceAccountJson(saJson);
            if (!parsedSa && pendingServiceAccountJson) {
              return res.status(400).json({
                success: false,
                latencyMs: 0,
                error: 'The Service Account JSON provided is not valid JSON. Please check that you copied the complete JSON file or upload your downloaded service-account.json credentials file directly.'
              });
            }
          }
          const proj = (pendingVertexProjectId || parsedSa?.project_id || process.env.VERTEX_PROJECT_ID || '').trim();
          targetProject = proj;
          const loc = (pendingVertexLocation || process.env.VERTEX_LOCATION || 'us-central1').trim();

          if (parsedSa) {
            testClient = new GoogleGenAI({
              vertexai: true,
              project: proj || parsedSa.project_id,
              location: loc,
              googleAuthOptions: { credentials: parsedSa }
            });
          } else if (vKey && !vKey.startsWith('AQ.')) {
            testClient = new GoogleGenAI({ vertexai: true, apiKey: vKey });
          } else if (proj && process.env.GOOGLE_APPLICATION_CREDENTIALS && parsedSa) {
            testClient = new GoogleGenAI({
              vertexai: true,
              project: proj,
              location: loc
            });
          } else {
            const hasGeminiKey = Boolean(pendingGeminiApiKey || process.env.GEMINI_API_KEY || process.env.GeminiAPI || process.env.API_KEY || process.env.GOOGLE_API_KEY);
            return res.status(400).json({
              success: false,
              latencyMs: 0,
              error: hasGeminiKey
                ? 'Vertex AI is selected, but no valid Service Account JSON or Vertex API key was found. If you want to use your Gemini API Key instead, toggle "Enable Google Cloud Vertex AI" OFF in Admin Settings > AI.'
                : 'Please upload or paste your Google Cloud Service Account JSON credentials file (or provide a Vertex Express API key) to test Vertex AI mode.'
            });
          }
        } else {
          targetProvider = 'Google AI Studio (Built-in / API Key)';
          const gKey = pendingGeminiApiKey || process.env.GEMINI_API_KEY || process.env.GeminiAPI || process.env.API_KEY || process.env.GOOGLE_API_KEY || '';
          if (!gKey) {
            return res.status(400).json({
              success: false,
              latencyMs: 0,
              error: 'No Gemini API Key found in environment or input. Please enter a Gemini API Key to test AI Studio mode.'
            });
          }
          testClient = new GoogleGenAI({
            apiKey: gKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              },
            },
          });
        }
      } else {
        // Test current active instance
        testClient = getAI();
        const useVertex = process.env.USE_VERTEX_AI !== undefined
          ? process.env.USE_VERTEX_AI === 'true'
          : true;
        targetProvider = useVertex ? 'Gemini Enterprise Agent Platform (Vertex AI Postpay)' : 'Google AI Studio';
        targetProject = process.env.VERTEX_PROJECT_ID || '';
      }

      const isVertexMode = targetProvider.includes('Vertex AI');
      let testModel = isVertexMode ? 'gemini-2.5-flash' : 'gemini-3.8-flash';
      let result: any = null;

      if (isVertexMode) {
        const candidateModels = ['gemini-2.5-flash'];
        let lastErr: any = null;
        for (const cand of candidateModels) {
          try {
            result = await testClient.models.generateContent({
              model: cand,
              contents: [{ role: 'user', parts: [{ text: 'Respond with the single word "READY"' }] }],
              config: { maxOutputTokens: 10 }
            });
            testModel = cand;
            lastErr = null;
            break;
          } catch (mErr: any) {
            lastErr = mErr;
            const mMsg = mErr?.message || '';
            if (mMsg.includes('404') || mMsg.includes('NOT_FOUND') || mMsg.includes('not supported') || mMsg.includes('no longer available')) {
              continue;
            }
            throw mErr;
          }
        }
        if (lastErr && !result) {
          throw lastErr;
        }
      } else {
        result = await testClient.models.generateContent({
          model: testModel,
          contents: 'Respond with the single word "READY"',
        });
      }
      const latencyMs = Date.now() - startTime;
      const rawText = typeof result?.text === 'function' ? result.text() : result?.text;
      const text = rawText || (typeof result?.response?.text === 'function' ? result.response.text() : result?.response?.text) || 'READY';

      res.json({
        success: true,
        latencyMs,
        provider: targetProvider,
        project: targetProject,
        model: testModel,
        response: String(text).trim().slice(0, 50)
      });
    } catch (testErr: any) {
      const latencyMs = Date.now() - startTime;
      const errMsg = testErr?.message || String(testErr);
      let troubleshootingTip = '';

      if (errMsg.includes('402') || errMsg.includes('prepayment credits') || errMsg.includes('RESOURCE_EXHAUSTED')) {
        troubleshootingTip = 'AI Studio prepayment credits depleted (Error 402). Switch to Gemini Enterprise Agent Platform (Vertex AI Postpay) with your Service Account to bill directly to Google Cloud without prepaid limits.';
      } else if (errMsg.includes('403') || errMsg.includes('PERMISSION_DENIED') || errMsg.includes('aiplatform.googleapis.com')) {
        troubleshootingTip = `The Vertex AI API (aiplatform.googleapis.com) may be disabled or blocked for project "${targetProject || 'your GCP project'}". In your Google Cloud Console, go to APIs & Services > Library, search for "Vertex AI API", and click "Enable". Also verify that your Service Account has the "Vertex AI User" role in IAM.`;
      } else if (errMsg.includes('invalid_grant') || errMsg.includes('credentials') || errMsg.includes('private_key')) {
        troubleshootingTip = 'The Service Account private key or credentials could not be decrypted. Ensure you uploaded or pasted the complete .json file generated from Google Cloud IAM.';
      }

      res.status(500).json({
        success: false,
        latencyMs,
        error: errMsg,
        troubleshootingTip: troubleshootingTip || undefined
      });
    }
  }));


  app.get(['/api/health', '/health'], (req, res) => {
  res.json({ status: 'ok', message: 'ZeperAI Server is running with Rate Limiting!' });
});

// --- RAZORPAY PAYMENT GATEWAY ---
  function cleanEnvKey(val: string | undefined): string {
    if (!val) return '';
    let cleaned = String(val).trim();
    // Strip surrounding quotes if present ("key" or 'key')
    if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
      cleaned = cleaned.slice(1, -1).trim();
    }
    // Remove inline newlines or escaped quotes
    return cleaned.replace(/\\"/g, '"').replace(/\\'/g, "'").replace(/[\r\n]/g, '');
  }

  function getRazorpayKeys() {
    const keyId = cleanEnvKey(process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID);
    const keySecret = cleanEnvKey(process.env.RAZORPAY_KEY_SECRET || process.env.VITE_RAZORPAY_KEY_SECRET);
    return { keyId, keySecret };
  }

  let razorpayInstance: any = null;
  let cachedKeyId = '';
  let cachedKeySecret = '';

  function getRazorpay() {
    const { keyId, keySecret } = getRazorpayKeys();
    
    if (!keyId || !keySecret) {
      console.error('[Razorpay Init] Razorpay keys not configured in environment.');
      return null;
    }

    if (!razorpayInstance || cachedKeyId !== keyId || cachedKeySecret !== keySecret) {
      try {
        const RazorpayClass = (Razorpay as any).default || Razorpay;
        razorpayInstance = new (RazorpayClass as any)({
          key_id: keyId,
          key_secret: keySecret
        });
        cachedKeyId = keyId;
        cachedKeySecret = keySecret;
        console.log(`[Razorpay Init] Created Razorpay instance with Key ID starting with ${keyId.substring(0, 8)}...`);
      } catch (err: any) {
        console.error('[Razorpay Init] Failed to initialize Razorpay SDK:', err.message);
        return null;
      }
    }
    return razorpayInstance;
  }

  app.post(['/api/razorpay/create-order', '/api/create-order', '/razorpay/create-order', '/create-order'], requireAuth, asyncHandler(async (req: any, res: any) => {
    const { planId, userId, amount, currency = 'INR', receipt, isTaxInclusive } = req.body || {};
    const effectiveUserId = req.user?.id || userId || '';
    
    // Dynamically match catalog plan or resolve by amount
    const matchedPlan = findPlanById(planId) || resolvePlanByAmount(Number(amount));
    const rawAmount = Number(amount) || matchedPlan.basePrice;

    // Fetch user profile if available for customer name, state, and GSTIN
    let userProfile: any = null;
    if (effectiveUserId) {
      try {
        const adminClient = await getAdminSupabaseClient();
        const { data: uProfile } = await adminClient
          .from('profiles')
          .select('name, company_name, billing_address, billing_state, gstin')
          .eq('id', effectiveUserId)
          .maybeSingle();
        userProfile = uProfile;
      } catch (profErr) {
        // Non-blocking
      }
    }

    // Dynamic tax calculation engine (SAC 998313 compliant)
    const taxBreakdown = resolveTaxBreakdown({
      amount: rawAmount,
      isTaxInclusive: isTaxInclusive,
      planBasePrice: matchedPlan.basePrice,
      customerState: userProfile?.billing_state,
      customerGstin: userProfile?.gstin,
      supplierState: process.env.COMPANY_STATE,
      supplierGstin: process.env.COMPANY_GSTIN
    });

    if (taxBreakdown.amountPaise < 100) {
      return res.status(400).json({ success: false, error: "Amount must be at least 1 INR.", message: "Amount must be at least 1 INR." });
    }
    
    const rzp = getRazorpay();
    const { keyId } = getRazorpayKeys();
    if (!rzp || !keyId) {
      throw new AppError("Razorpay is not configured on the server. Please ensure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables are set.", 500, "Payment processing service is temporarily unavailable.");
    }

    const generatedReceipt = `rcpt_${(effectiveUserId || 'anon').substring(0, 10)}_${Date.now()}`.substring(0, 40);
    const customerNotes: any = {
      planId: matchedPlan.id.substring(0, 50),
      userId: (effectiveUserId || '').substring(0, 50),
      baseAmount: taxBreakdown.taxableAmount.toFixed(2),
      gstAmount: taxBreakdown.totalGst.toFixed(2),
      totalAmount: taxBreakdown.totalAmount.toFixed(2),
      gstRate: `${taxBreakdown.gstRatePercent}%`,
      sacCode: taxBreakdown.sacCode,
      placeOfSupply: taxBreakdown.placeOfSupply.substring(0, 50)
    };

    if (userProfile) {
      if (userProfile.company_name || userProfile.name) customerNotes.customerName = (userProfile.company_name || userProfile.name).substring(0, 50);
      if (userProfile.billing_state) customerNotes.billingState = userProfile.billing_state.substring(0, 50);
      if (userProfile.gstin) customerNotes.gstin = userProfile.gstin.substring(0, 20);
    }

    const options = {
      amount: taxBreakdown.amountPaise, // in paise
      currency: currency,
      receipt: (receipt || generatedReceipt).substring(0, 40),
      notes: customerNotes
    };

    let order;
    try {
      order = await rzp.orders.create(options);
    } catch (rzpErr: any) {
      console.error("Razorpay create order error:", JSON.stringify(rzpErr));
      if (rzpErr.statusCode === 401) {
        throw new AppError("Invalid Razorpay API keys. Please verify that your RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings/Environment Variables match your active Razorpay dashboard credentials (Key ID should look like rzp_live_... or rzp_test_...).", 500, "Payment processing failed because the configured Razorpay API keys are invalid.");
      }
      throw new AppError(rzpErr.error?.description || "Payment order creation failed", 500, "Payment processing failed. Please try again.");
    }

    return res.json({ 
      success: true,
      order, 
      order_id: order.id, 
      id: order.id,
      amount: order.amount, // in paise
      baseAmount: taxBreakdown.taxableAmount,
      gstAmount: taxBreakdown.totalGst,
      totalAmount: taxBreakdown.totalAmount,
      taxBreakdown,
      currency: order.currency,
      key_id: keyId
    });
  }));

  app.post(['/api/razorpay/create-subscription', '/api/create-subscription', '/razorpay/create-subscription', '/create-subscription'], requireAuth, asyncHandler(async (req: any, res: any) => {
    const { planId, totalCount = 12 } = req.body || {};
    const effectiveUserId = req.user?.id || req.body?.userId || '';

    const rzp = getRazorpay();
    const { keyId } = getRazorpayKeys();
    if (!rzp || !keyId) {
      throw new AppError("Razorpay is not configured on the server. Please ensure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables are set.", 500, "Payment processing service is temporarily unavailable.");
    }

    const razorpayPlanId = (planId && planId.startsWith('plan_')) ? planId : (process.env.RAZORPAY_PLAN_ID || 'plan_TLpoJ6op29AgoH');

    try {
      const subscription = await rzp.subscriptions.create({
        plan_id: razorpayPlanId,
        total_count: Number(totalCount) || 12,
        quantity: 1,
        customer_notify: 1,
        notes: {
          userId: (effectiveUserId || '').substring(0, 50),
          planId: (planId || 'pro').substring(0, 50)
        }
      });

      return res.json({
        success: true,
        subscription,
        subscription_id: subscription.id,
        id: subscription.id,
        key_id: keyId
      });
    } catch (rzpErr: any) {
      console.error("Razorpay create subscription error:", JSON.stringify(rzpErr));
      if (rzpErr.statusCode === 401) {
        throw new AppError("Invalid Razorpay API keys. Please check your credentials.", 500, "Payment processing failed because Razorpay API keys are invalid.");
      }
      throw new AppError(rzpErr.error?.description || rzpErr.message || "Failed to create Razorpay subscription", 500, rzpErr.error?.description || "Subscription creation failed.");
    }
  }));

  app.get(['/api/razorpay/subscription-details', '/api/subscription-details'], requireAuth, asyncHandler(async (req: any, res: any) => {
    const { keyId } = getRazorpayKeys();
    const userId = req.user?.id;
    const userEmail = req.user?.email || '';

    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    let subData: any = null;
    let userProfile: any = null;

    if (userId) {
      try {
        const adminClient = await getAdminSupabaseClient();

        const { data: profile } = await adminClient
          .from('profiles')
          .select('tier, email')
          .eq('id', userId)
          .maybeSingle();
        userProfile = profile;

        const { data: sub } = await adminClient
          .from('subscriptions')
          .select('*')
          .eq('user_id', userId)
          .in('status', ['active', 'authenticated', 'pending', 'cancelled'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        subData = sub;
      } catch (err) {
        console.warn('[API: subscription-details] Could not load subscription from Supabase:', err);
      }
    }

    const effectiveEmail = userEmail || userProfile?.email || '';
    const isProAdmin = checkUserAdminStatus({ email: effectiveEmail, is_admin: req.user?.is_admin || userProfile?.is_admin });

    if (subData) {
      const endDate = subData.current_period_end ? new Date(subData.current_period_end) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const formattedBillingDate = endDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      return res.json({
        success: true,
        key_id: keyId,
        subscription_id: subData.razorpay_subscription_id || subData.id,
        status: subData.cancel_at_period_end ? 'cancelled' : subData.status,
        next_billing_date:
          subData.cancel_at_period_end || subData.status === 'cancelled'
            ? 'Cancels at end of cycle'
            : formattedBillingDate,
        plan_name: subData.plan_name || 'Pro Creator Subscription (600 Credits/mo)',
        amount: `₹${subData.amount}${subData.plan_id === 'pro' ? '/mo' : ''}`
      });
    }

    const currentTier = isProAdmin ? 'Pro' : (userProfile?.tier || 'Free');
    const sanitizedUid = (userId || 'user').replace(/[^a-zA-Z0-9]/g, '').substring(0, 14);
    const subscriptionId = `sub_${sanitizedUid || '00000000000001'}`;

    const now = new Date();
    const nextBilling = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const formattedBillingDate = nextBilling.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (currentTier === 'Agency') {
      return res.json({
        success: true,
        key_id: keyId,
        subscription_id: subscriptionId,
        status: 'active',
        next_billing_date: formattedBillingDate,
        plan_name: 'Agency Plan (1,000 Credits/mo)',
        amount: '₹4,999/mo'
      });
    } else if (currentTier === 'Pro') {
      return res.json({
        success: true,
        key_id: keyId,
        subscription_id: subscriptionId,
        status: 'active',
        next_billing_date: formattedBillingDate,
        plan_name: 'Pro Subscription (300 Credits/mo)',
        amount: '₹1,999/mo'
      });
    } else if (currentTier === 'PayAsYouGo') {
      return res.json({
        success: true,
        key_id: keyId,
        subscription_id: subscriptionId,
        status: 'active',
        next_billing_date: 'Non-recurring / Pay as you go',
        plan_name: 'Pay As You Go (120 Credits)',
        amount: '₹999 / pack'
      });
    } else {
      return res.json({
        success: true,
        key_id: keyId,
        subscription_id: subscriptionId,
        status: 'active',
        next_billing_date: '7 days trial period',
        plan_name: 'Free Starter Plan (10 Credits)',
        amount: '₹0 / 7 days'
      });
    }
  }));

  app.post(['/api/razorpay/cancel-subscription', '/api/cancel-subscription'], requireAuth, asyncHandler(async (req: any, res: any) => {
    const userId = req.user?.id;
    const { subscriptionId, reason } = req.body || {};
    if (!userId) throw new AppError('Authentication required.', 401);

    const adminClient = await getAdminSupabaseClient();
    let query = adminClient
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .in('status', ['active', 'authenticated', 'pending'])
      .order('created_at', { ascending: false })
      .limit(1);

    if (subscriptionId && typeof subscriptionId === 'string' && !subscriptionId.startsWith('sub_')) {
      query = query.or(`id.eq.${subscriptionId},razorpay_subscription_id.eq.${subscriptionId}`);
    }

    const { data: sub, error: subErr } = await query.maybeSingle();
    if (subErr) {
      throw new AppError('Failed to look up active subscription.', 500);
    }

    if (sub?.razorpay_subscription_id) {
      const { keyId, keySecret } = getRazorpayKeys();
      if (keyId && keySecret) {
        const Razorpay = (await import('razorpay')).default;
        const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
        await rzp.subscriptions.cancel(sub.razorpay_subscription_id, 1);
      }
    }

    if (sub?.id) {
      await adminClient
        .from('subscriptions')
        .update({
          status: 'cancelled',
          cancel_at_period_end: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', sub.id)
        .eq('user_id', userId);
    }

    return res.json({
      success: true,
      status: 'cancelled',
      cancel_at_period_end: true,
      next_billing_date: 'Cancels at end of cycle',
      message: reason
        ? `Auto-renewal disabled (${String(reason).slice(0, 120)}). Your current plan credits remain active until cycle end.`
        : 'Auto-renewal disabled. Your current plan credits will remain active until the end of your billing cycle.',
    });
  }));

  // In-flight payment lock map to prevent near-simultaneous concurrency on the same instance
  const inFlightPayments = new Set<string>();

  // Shared payment fulfillment helper for verify & webhook with bulletproof idempotency & atomic gating
  const fulfillSuccessfulPayment = async ({
    userId,
    razorpayPaymentId,
    razorpayOrderId,
    amountInRupees,
    planId
  }: {
    userId: string;
    razorpayPaymentId: string;
    razorpayOrderId?: string;
    amountInRupees: number;
    planId?: string;
  }) => {
    if (!userId || userId === 'guest') {
      return { credited: false, creditsAdded: 0, reason: 'invalid_user' };
    }

    // 1. In-flight memory lock
    if (razorpayPaymentId && inFlightPayments.has(razorpayPaymentId)) {
      console.log(`[Payment Idempotency] Payment ${razorpayPaymentId} is already in-flight. Skipping parallel processing.`);
      return { credited: false, alreadyProcessed: true, creditsAdded: 0 };
    }
    if (razorpayPaymentId) inFlightPayments.add(razorpayPaymentId);

    const adminClient = await getAdminSupabaseClient();

    try {
      // 2. Pre-check: prevent duplicate crediting if already recorded
      if (razorpayPaymentId) {
        try {
          const { data: existingTx } = await adminClient
            .from('payment_transactions')
            .select('id, credits_added')
            .eq('razorpay_payment_id', razorpayPaymentId)
            .limit(1);

          if (existingTx && existingTx.length > 0) {
            console.log(`[Payment Idempotency] Payment ${razorpayPaymentId} already recorded in payment_transactions. Skipping duplicate crediting.`);
            return { credited: false, alreadyProcessed: true, creditsAdded: existingTx[0].credits_added || 0 };
          }
        } catch (checkErr) {
          console.warn('[Payment Idempotency] Check warning:', checkErr);
        }
      }

      // 3. Dynamically resolve plan, credits, and tier from pricing catalog
      const numAmount = Number(amountInRupees) || 0;
      const matchedPlan = findPlanById(planId) || resolvePlanByAmount(numAmount);
      const resolvedPlanId = matchedPlan.id;
      let creditsToAdd = matchedPlan.credits;
      let planName = `${matchedPlan.name} (${matchedPlan.credits} Credits${matchedPlan.period === 'month' ? ' / mo' : ''})`;
      let userTier = matchedPlan.tier;

      // Handle custom top-up amounts if any
      if (!planId && numAmount > 0 && numAmount < (findPlanById('payg')?.basePrice || 999)) {
        creditsToAdd = calculateDynamicCredits(numAmount);
        planName = `Custom Credit Pack (${creditsToAdd} Credits)`;
      }

      // Fetch user profile for state & GSTIN if available
      let userProfile: any = null;
      try {
        const { data: pData } = await adminClient
          .from('profiles')
          .select('company_name, billing_address, billing_state, gstin')
          .eq('id', userId)
          .maybeSingle();
        userProfile = pData;
      } catch (profErr) {
        // Non-blocking
      }

      // Dynamically resolve tax breakdown for captured payment
      const taxBreakdown = resolveTaxBreakdown({
        amount: numAmount > 0 ? numAmount : matchedPlan.basePrice,
        isTaxInclusive: true, // payments processed through gateway are gross amounts
        planBasePrice: matchedPlan.basePrice,
        customerState: userProfile?.billing_state,
        customerGstin: userProfile?.gstin,
        supplierState: process.env.COMPANY_STATE,
        supplierGstin: process.env.COMPANY_GSTIN
      });

      let razorpayInvoiceId: string | null = null;
      let invoiceUrl: string | null = null;
      let invoiceNumber: string | null = null;

      const rzp = getRazorpay();
      if (rzp && razorpayPaymentId) {
        try {
          const paymentData: any = await rzp.payments.fetch(razorpayPaymentId);
          if (paymentData?.invoice_id) {
            razorpayInvoiceId = paymentData.invoice_id;
            try {
              const invData: any = await rzp.invoices.fetch(paymentData.invoice_id);
              if (invData) {
                invoiceUrl = invData.short_url || null;
                invoiceNumber = invData.invoice_number || null;
              }
            } catch (invErr) {
              console.warn('[fulfillSuccessfulPayment] Could not fetch invoice details:', invErr);
            }
          }
        } catch (payFetchErr) {
          // Non-blocking
        }
      }

      // 4. ATOMIC GATE: Insert into payment_transactions FIRST before adding any credits.
      const txPayload: any = {
        user_id: userId,
        razorpay_order_id: razorpayOrderId || null,
        razorpay_payment_id: razorpayPaymentId,
        plan_id: resolvedPlanId,
        amount: taxBreakdown.totalAmount,
        currency: 'INR',
        credits_added: creditsToAdd,
        status: 'paid',
        created_at: new Date().toISOString()
      };

      if (razorpayInvoiceId) txPayload.razorpay_invoice_id = razorpayInvoiceId;
      if (invoiceUrl) txPayload.invoice_url = invoiceUrl;
      if (invoiceNumber) txPayload.invoice_number = invoiceNumber;
      txPayload.taxable_amount = taxBreakdown.taxableAmount;
      txPayload.tax_amount = taxBreakdown.totalGst;

      let { error: txInsertErr } = await adminClient
        .from('payment_transactions')
        .insert(txPayload);

      // Resilient fallback if migration columns do not exist yet in Supabase
      if (txInsertErr && (txInsertErr.message?.includes('column') || txInsertErr.code === '42703')) {
        const basePayload = {
          user_id: userId,
          razorpay_order_id: razorpayOrderId || null,
          razorpay_payment_id: razorpayPaymentId,
          plan_id: resolvedPlanId,
          amount: taxBreakdown.totalAmount,
          currency: 'INR',
          credits_added: creditsToAdd,
          status: 'paid',
          created_at: new Date().toISOString()
        };
        const retryRes = await adminClient
          .from('payment_transactions')
          .insert(basePayload);
        txInsertErr = retryRes.error;
      }

      if (txInsertErr) {
        // Code 23505 is PostgreSQL unique_violation
        if (txInsertErr.code === '23505' || txInsertErr.message?.includes('duplicate key') || txInsertErr.message?.includes('unique constraint')) {
          console.log(`[Payment Idempotency] Unique constraint blocked duplicate insert for ${razorpayPaymentId}. Aborting credit increment.`);
          return { credited: false, alreadyProcessed: true, creditsAdded: creditsToAdd };
        }
        console.error('[fulfillSuccessfulPayment] Error inserting payment_transaction:', txInsertErr.message);
        return { credited: false, error: txInsertErr, creditsAdded: 0 };
      }

      // 5. Only after payment_transactions insert succeeds do we update user_credits
      const { data: current } = await adminClient
        .from('user_credits')
        .select('current_balance, total_quota')
        .eq('user_id', userId)
        .single();

      if (current) {
        const newCurrent = (current.current_balance || 0) + creditsToAdd;
        const newTotal = (current.total_quota || 0) + creditsToAdd;
        
        await adminClient
          .from('user_credits')
          .update({ 
            current_balance: newCurrent, 
            total_quota: newTotal, 
            updated_at: new Date().toISOString() 
          })
          .eq('user_id', userId);
      } else {
        await adminClient
          .from('user_credits')
          .insert({
            user_id: userId,
            current_balance: creditsToAdd,
            total_quota: creditsToAdd,
            updated_at: new Date().toISOString()
          });
      }

      // 6. Upsert active subscription record
      await adminClient
        .from('subscriptions')
        .insert({
          user_id: userId,
          plan_id: resolvedPlanId,
          plan_name: planName,
          status: 'active',
          amount: taxBreakdown.totalAmount,
          currency: 'INR',
          credits_allocated: creditsToAdd,
          razorpay_order_id: razorpayOrderId || null,
          razorpay_payment_id: razorpayPaymentId,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      // 7. Update profile tier
      await adminClient
        .from('profiles')
        .update({
          tier: userTier
        })
        .eq('id', userId);

      return { credited: true, creditsAdded: creditsToAdd, planName, userTier };
    } catch (dbErr: any) {
      console.error('[fulfillSuccessfulPayment] Unexpected error during payment fulfillment:', dbErr);
      return { credited: false, error: dbErr, creditsAdded: 0 };
    } finally {
      if (razorpayPaymentId) inFlightPayments.delete(razorpayPaymentId);
    }
  };

  app.post(['/api/razorpay/verify', '/api/verify-payment', '/razorpay/verify', '/verify-payment'], requireAuth, asyncHandler(async (req: any, res: any) => {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature, 
      userId,
      planId,
      amount
    } = req.body || {};
    const effectiveUserId = req.user?.id || userId || '';

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Missing required payment verification fields.', message: 'Missing required payment verification fields.' });
    }

    const keySecret = cleanEnvKey(process.env.RAZORPAY_KEY_SECRET || process.env.VITE_RAZORPAY_KEY_SECRET);
    if (!keySecret) {
      throw new AppError('Razorpay Secret Key not configured on server.', 500, 'Payment verification service is temporarily unavailable.');
    }

    const shasum = crypto.createHmac('sha256', keySecret);
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = shasum.digest('hex');

    const sigBuf = Buffer.from(String(razorpay_signature || ''));
    const digestBuf = Buffer.from(digest);

    if (sigBuf.length === 0 || sigBuf.length !== digestBuf.length || !crypto.timingSafeEqual(sigBuf, digestBuf)) {
      return res.status(400).json({ success: false, error: 'Signature verification failed.', message: 'Signature verification failed.' });
    }

    console.log(`[Production] Cryptographically Verified Razorpay Payment: ${razorpay_payment_id} for Order: ${razorpay_order_id}`);

    // Server-Authoritative Plan & Amount Resolution:
    // We fetch the authoritative order and payment directly from Razorpay to prevent client-side plan spoofing
    let authoritativeAmountInRupees = Number(amount) || 0;
    let authoritativePlanId = planId;

    const rzp = getRazorpay();
    if (rzp) {
      try {
        const order = await rzp.orders.fetch(razorpay_order_id);
        if (order) {
          if (order.notes?.planId || order.notes?.plan_id) {
            authoritativePlanId = order.notes.planId || order.notes.plan_id;
          }
          if (order.amount) {
            authoritativeAmountInRupees = order.amount / 100;
          }
        }

        const payment = await rzp.payments.fetch(razorpay_payment_id);
        if (payment) {
          if (payment.status !== 'captured' && payment.status !== 'authorized') {
            return res.status(400).json({ success: false, error: 'Payment has not been captured.', message: 'Payment has not been captured.' });
          }
          if (payment.order_id && payment.order_id !== razorpay_order_id) {
            return res.status(400).json({ success: false, error: 'Payment does not match requested order.', message: 'Payment does not match order.' });
          }
          if (payment.notes?.planId || payment.notes?.plan_id) {
            authoritativePlanId = payment.notes.planId || payment.notes.plan_id;
          }
          if (payment.amount) {
            authoritativeAmountInRupees = payment.amount / 100;
          }
        }
      } catch (fetchErr: any) {
        console.warn('[Razorpay Verify] Could not fetch order/payment directly from SDK:', fetchErr?.message || fetchErr);
        // Fallback guard: ensure requested plan does not exceed the paid amount
        if (authoritativePlanId && authoritativeAmountInRupees > 0) {
          const expectedPlan = findPlanById(authoritativePlanId);
          if (expectedPlan && expectedPlan.basePrice > 0 && authoritativeAmountInRupees < expectedPlan.basePrice * 0.9) {
            const matchedByAmount = resolvePlanByAmount(authoritativeAmountInRupees);
            authoritativePlanId = matchedByAmount.id;
          }
        }
      }
    }

    const fulfillment = await fulfillSuccessfulPayment({
      userId: effectiveUserId,
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
      amountInRupees: authoritativeAmountInRupees,
      planId: authoritativePlanId
    });

    return res.json({ 
      success: true, 
      status: 'ok', 
      verified: true, 
      creditsAdded: fulfillment.creditsAdded || 0,
      alreadyProcessed: (fulfillment as any).alreadyProcessed || false
    });
  }));

  app.post('/api/razorpay/webhook', async (req: any, res: any) => {
    try {
      const secret = cleanEnvKey(process.env.RAZORPAY_WEBHOOK_SECRET);
      if (!secret) {
        console.error('RAZORPAY_WEBHOOK_SECRET is not configured');
        return res.status(500).json({ error: 'Webhook secret not configured' });
      }

      // Preserve raw Buffer for HMAC validation to avoid stream consumption mismatch
      const rawPayload: Buffer = req.rawBody || (Buffer.isBuffer(req.body) ? req.body : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})));
      const shasum = crypto.createHmac('sha256', secret);
      shasum.update(rawPayload);
      const digest = shasum.digest('hex');

      const incomingSig = String(req.headers['x-razorpay-signature'] || '');
      const sigBuf = Buffer.from(incomingSig);
      const digestBuf = Buffer.from(digest);

      if (sigBuf.length === 0 || sigBuf.length !== digestBuf.length || !crypto.timingSafeEqual(sigBuf, digestBuf)) {
        console.warn('Webhook signature mismatch or timing violation');
        return res.status(400).json({ error: 'Invalid signature' });
      }

      const event = typeof req.body === 'object' && !Buffer.isBuffer(req.body) ? req.body : JSON.parse(rawPayload.toString('utf-8'));
      console.log('Razorpay Webhook Event:', event.event);

      if (event.event === 'payment.captured') {
        const payment = event.payload?.payment?.entity;
        if (payment) {
          const userId = payment.notes?.userId || payment.notes?.user_id;
          const planId = payment.notes?.planId || payment.notes?.plan_id;
          const amountInRupees = (payment.amount || 0) / 100; // Razorpay payload amount is in paise
          const razorpayPaymentId = payment.id;
          const razorpayOrderId = payment.order_id;

          if (userId && userId !== 'guest') {
            console.log(`Payment captured via webhook for user: ${userId}, payment: ${razorpayPaymentId}, amount: ₹${amountInRupees}`);
            await fulfillSuccessfulPayment({
              userId,
              razorpayPaymentId,
              razorpayOrderId,
              amountInRupees,
              planId
            });
          }
        }
      }

      if (event.event === 'invoice.paid') {
        const invoice = event.payload?.invoice?.entity;
        if (invoice) {
          const paymentId = invoice.payment_id;
          const orderId = invoice.order_id;
          const invoiceId = invoice.id;
          const invoiceUrl = invoice.short_url;
          const invoiceNumber = invoice.invoice_number;

          try {
            const adminClient = await getAdminSupabaseClient();
            if (paymentId) {
              await adminClient
                .from('payment_transactions')
                .update({
                  razorpay_invoice_id: invoiceId,
                  invoice_url: invoiceUrl,
                  invoice_number: invoiceNumber
                })
                .eq('razorpay_payment_id', paymentId);
            } else if (orderId) {
              await adminClient
                .from('payment_transactions')
                .update({
                  razorpay_invoice_id: invoiceId,
                  invoice_url: invoiceUrl,
                  invoice_number: invoiceNumber
                })
                .eq('razorpay_order_id', orderId);
            }
          } catch (invUpErr) {
            console.warn('[Razorpay Webhook] Could not update invoice on payment_transactions:', invUpErr);
          }
        }
      }

      res.status(200).json({ status: 'ok' });
    } catch (error: any) {
      console.error('Webhook Error:', error);
      res.status(500).json({ error: 'Webhook handler failed' });
    }
  });

  // User GST Invoices API Endpoint (Indian Law SAC 998313 compliant)
  app.get(['/api/user/invoices', '/api/invoices'], requireAuth, asyncHandler(async (req: any, res: any) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const adminClient = await getAdminSupabaseClient();

    let profile: any = null;
    try {
      const { data: pData } = await adminClient
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      profile = pData;
    } catch (e) {
      // Continue
    }

    const customerName = profile?.company_name || profile?.name || req.user?.email?.split('@')[0] || 'Customer';
    const customerGstin = profile?.gstin || '';
    const customerState = (profile?.billing_state || profile?.location || 'Maharashtra').trim();
    const customerAddress = profile?.billing_address || profile?.location || 'India';
    const customerPincode = profile?.billing_pincode || '';

    let transactions: any[] = [];
    try {
      const { data: txData, error: txError } = await adminClient
        .from('payment_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (!txError && txData) {
        transactions = txData;
      }
    } catch (e) {
      console.warn('[API: user/invoices] Error querying payment_transactions:', e);
    }

    const supplierGstin = process.env.COMPANY_GSTIN || DEFAULT_SUPPLIER_GSTIN;
    const isIntraState = isPlaceOfSupplyIntraState({
      customerState,
      customerGstin,
      supplierGstin
    });

    const invoices = transactions.map((tx: any) => {
      const totalAmount = Number(tx.amount) || 0;

      const taxBreakdown = resolveTaxBreakdown({
        amount: totalAmount,
        isTaxInclusive: true,
        planBasePrice: tx.taxable_amount ? Number(tx.taxable_amount) : undefined,
        customerState,
        customerGstin,
        supplierGstin
      });

      const taxableValue = tx.taxable_amount != null && Number(tx.taxable_amount) > 0
        ? Number(tx.taxable_amount)
        : taxBreakdown.taxableAmount;
      const totalGst = tx.tax_amount != null && Number(tx.tax_amount) > 0
        ? Number(tx.tax_amount)
        : taxBreakdown.totalGst;

      const cgst = isIntraState ? taxBreakdown.cgst : 0;
      const sgst = isIntraState ? taxBreakdown.sgst : 0;
      const igst = !isIntraState ? totalGst : 0;

      const createdDate = new Date(tx.created_at || Date.now());
      const formattedDate = createdDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      const invoiceNumber = tx.invoice_number || tx.razorpay_invoice_id || `ZPR-${createdDate.getFullYear()}-${String(tx.id || '').substring(0, 8).toUpperCase()}`;

      const matchedPlan = findPlanById(tx.plan_id);
      const description = matchedPlan 
        ? `${matchedPlan.name} (${matchedPlan.credits} Credits${matchedPlan.period === 'month' ? '/mo' : ''})`
        : 'AI Credits Pack';

      return {
        id: tx.id,
        invoiceNumber,
        date: formattedDate,
        rawDate: tx.created_at,
        description,
        planId: tx.plan_id,
        amount: totalAmount,
        taxableValue,
        cgst,
        sgst,
        igst,
        totalGst,
        gstRate: taxBreakdown.gstRatePercent,
        sacCode: taxBreakdown.sacCode,
        placeOfSupply: taxBreakdown.placeOfSupply,
        supplierGstin,
        supplierName: 'ZeperAI Studio Pvt Ltd',
        supplierState: DEFAULT_SUPPLIER_STATE,
        customerGstin,
        customerName,
        customerAddress,
        customerState,
        customerPincode,
        status: tx.status === 'paid' ? 'Paid' : 'Pending',
        invoiceUrl: tx.invoice_url || null,
        paymentId: tx.razorpay_payment_id || null,
        orderId: tx.razorpay_order_id || null
      };
    });

    return res.json({
      success: true,
      invoices,
      customer: {
        name: customerName,
        email: req.user?.email,
        companyName: profile?.company_name || '',
        billingAddress: customerAddress,
        billingState: customerState,
        billingPincode: customerPincode,
        gstin: customerGstin
      }
    });
  }));
  
  // --- ANTI-SSRF HELPERS FOR MEDIA PROXY ---
  const BLOCKED_HOSTNAMES = new Set([
    'localhost',
    '127.0.0.1',
    '0.0.0.0',
    '::1',
    'metadata.google.internal',
    'metadata.google',
    'metadata',
    '169.254.169.254',
    'instance-data'
  ]);

  const isPrivateOrReservedIP = (ip: string): boolean => {
    if (!ip) return true;
    let normalized = ip.trim().toLowerCase();

    // IPv4-mapped IPv6 (::ffff:127.0.0.1)
    if (normalized.startsWith('::ffff:')) {
      normalized = normalized.substring(7);
    }

    // IPv6 loopback and special ranges
    if (normalized === '::1' || normalized === '::') return true;
    // IPv6 link-local: fe80::/10 (fe80 to febf)
    if (/^fe[89ab][0-9a-f]:/i.test(normalized)) return true;
    // IPv6 unique-local: fc00::/7 (fc00:: to fdff::)
    if (/^f[cd][0-9a-f]{2}:/i.test(normalized)) return true;
    // IPv6 site-local: fec0::/10
    if (/^fec[0-9a-f]:/i.test(normalized)) return true;
    // IPv6 documentation: 2001:db8::/32
    if (normalized.startsWith('2001:db8:')) return true;

    // IPv4 check
    const parts = normalized.split('.');
    if (parts.length === 4) {
      const [b0, b1, b2, b3] = parts.map(p => parseInt(p, 10));
      if (isNaN(b0) || isNaN(b1) || isNaN(b2) || isNaN(b3)) return true;
      if (b0 < 0 || b0 > 255 || b1 < 0 || b1 > 255 || b2 < 0 || b2 > 255 || b3 < 0 || b3 > 255) return true;

      // 0.0.0.0/8 - Current network
      if (b0 === 0) return true;
      // 10.0.0.0/8 - Private-Use
      if (b0 === 10) return true;
      // 100.64.0.0/10 - Shared Address Space (Carrier-Grade NAT)
      if (b0 === 100 && b1 >= 64 && b1 <= 127) return true;
      // 127.0.0.0/8 - Loopback
      if (b0 === 127) return true;
      // 169.254.0.0/16 - Link-Local / Cloud Metadata (AWS, GCP, Azure, etc.)
      if (b0 === 169 && b1 === 254) return true;
      // 172.16.0.0/12 - Private-Use (172.16.0.0 - 172.31.255.255)
      if (b0 === 172 && b1 >= 16 && b1 <= 31) return true;
      // 192.0.0.0/24 - IETF Protocol Assignments
      if (b0 === 192 && b1 === 0 && b2 === 0) return true;
      // 192.0.2.0/24 - Documentation (TEST-NET-1)
      if (b0 === 192 && b1 === 0 && b2 === 2) return true;
      // 192.168.0.0/16 - Private-Use
      if (b0 === 192 && b1 === 168) return true;
      // 198.18.0.0/15 - Benchmarking
      if (b0 === 198 && (b1 === 18 || b1 === 19)) return true;
      // 198.51.100.0/24 - Documentation (TEST-NET-2)
      if (b0 === 198 && b1 === 51 && b2 === 100) return true;
      // 203.0.113.0/24 - Documentation (TEST-NET-3)
      if (b0 === 203 && b1 === 0 && b2 === 113) return true;
      // 224.0.0.0/4 - Multicast
      if (b0 >= 224 && b0 <= 239) return true;
      // 240.0.0.0/4 - Reserved
      if (b0 >= 240) return true;
      // 255.255.255.255 - Broadcast
      if (b0 === 255 && b1 === 255 && b2 === 255 && b3 === 255) return true;

      return false;
    }

    if (normalized.includes(':')) {
      if (/^[23][0-9a-f]{3}:/i.test(normalized)) {
        return false;
      }
      return true;
    }

    return true;
  };

  // --- HARDENED SSRF-PROTECTED MEDIA PROXY ---
  app.get(['/api/proxy-image', '/proxy-image'], requireAuth, aiLimiter, asyncHandler(async (req: any, res: any) => {
    const { url } = req.query;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ success: false, error: 'No URL provided', message: 'No URL provided' });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return res.status(400).json({ success: false, error: 'Invalid URL format' });
    }

    // SSRF Check 1: Allowed protocols
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return res.status(400).json({ success: false, error: 'Only HTTP and HTTPS protocols are supported' });
    }

    // SSRF Check 2: Blocked hostnames & private domain suffixes
    const rawHostname = parsedUrl.hostname.toLowerCase();
    const cleanHostname = rawHostname.replace(/^\[|\]$/g, '');

    if (
      BLOCKED_HOSTNAMES.has(cleanHostname) ||
      cleanHostname.endsWith('.localhost') ||
      cleanHostname.endsWith('.local') ||
      cleanHostname.endsWith('.internal') ||
      cleanHostname.endsWith('.lan') ||
      cleanHostname.endsWith('.arpa')
    ) {
      return res.status(403).json({ success: false, error: 'Access to local or internal hosts is strictly prohibited' });
    }

    // SSRF Check 3: DNS resolution and IP verification
    let addresses: dns.LookupAddress[] = [];
    try {
      addresses = await dns.promises.lookup(cleanHostname, { all: true });
    } catch (dnsErr: any) {
      return res.status(400).json({ success: false, error: `Failed to resolve target hostname: ${dnsErr.message}` });
    }

    if (!addresses || addresses.length === 0) {
      return res.status(400).json({ success: false, error: 'Hostname could not be resolved' });
    }

    for (const record of addresses) {
      if (isPrivateOrReservedIP(record.address)) {
        return res.status(403).json({ 
          success: false, 
          error: 'Access to private, loopback, carrier-grade NAT, or cloud metadata addresses is strictly prohibited.' 
        });
      }
    }

    // SSRF Check 4: Fetch without following redirects, enforce timeouts and size limits
    try {
      const response = await axios.get(parsedUrl.toString(), {
        responseType: 'arraybuffer',
        maxRedirects: 0,
        timeout: 8000,
        maxContentLength: 15 * 1024 * 1024,
        maxBodyLength: 15 * 1024 * 1024,
        headers: {
          'User-Agent': 'ZeperAI-ImageProxy/1.0',
          'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
        },
        validateStatus: (status) => status === 200
      });

      const contentType = (response.headers['content-type'] as string) || '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        return res.status(400).json({ 
          success: false, 
          error: `Target resource returned '${contentType}', but only image content-types are permitted.` 
        });
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(response.data);
    } catch (fetchErr: any) {
      if (fetchErr.response?.status) {
        return res.status(502).json({ success: false, error: `Upstream image host returned HTTP ${fetchErr.response.status}` });
      }
      return res.status(502).json({ success: false, error: `Failed to fetch image: ${fetchErr.message}` });
    }
  }));

  // --- ALLOWED GEMINI AI MODELS WHITELIST ---
  const ALLOWED_AI_MODELS = new Set([
    'gemini-3.1-flash-lite-image',
    'gemini-nano-banana-2.1',
    'gemini-3-pro-image',
    'gemini-2.5-flash-image',
    'gemini-3.1-flash-image',
    'nano-banana-2-lite',
    'nano-banana-2',
    'nano-banana',
    'nano-banana-pro',
    'gemini-flash-latest',
    'gemini-3-flash-preview',
    'gemini-3.8-flash',
    'gemini-3.1-flash-lite',
    'gemini-3.7-flash',
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-3.1-pro-preview',
    'gemini-3.1-flash-tts-preview',
    'gemini-2.5-flash-preview-tts',
    'gemini-3.8-flash-lite-tts'
  ]);

  // --- HARDENED GEMINI GENERATION ENDPOINT (VALIDATION + SERVER-SIDE CREDITS) ---
  app.post(['/api/gemini/generate', '/gemini/generate'], requireAuth, aiLimiter, asyncHandler(async (req: any, res: any) => {
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GeminiAPI || process.env.API_KEY || process.env.GOOGLE_API_KEY || process.env.VITE_GEMINI_API_KEY || process.env.VITE_GeminiAPI;
    const isVertexConfigured = Boolean(
      process.env.USE_VERTEX_AI === 'true' ||
      process.env.VERTEX_PROJECT_ID ||
      process.env.VERTEX_API_KEY ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS
    );

    if (!geminiKey && !isVertexConfigured) {
       throw new AppError("AI service is not configured on the server. Please configure GEMINI_API_KEY or Vertex AI credentials in your environment variables.", 500, "AI service configuration is incomplete.");
    }

    const { model, contents, config } = req.body;

    if (!model || typeof model !== 'string') {
      return res.status(400).json({ success: false, error: "Model identifier is required." });
    }

    const trimmedModel = model.trim();
    if (!ALLOWED_AI_MODELS.has(trimmedModel)) {
      return res.status(400).json({ 
        success: false, 
        error: `Model '${trimmedModel}' is not authorized. Allowed models include authorized Nano Banana image models and Gemini reasoning models.` 
      });
    }

    // Resolve aliases to canonical Google GenAI models
    const isVertexActive = Boolean(
      process.env.USE_VERTEX_AI === 'true' ||
      (process.env.VERTEX_PROJECT_ID && !geminiKey) ||
      (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON && !geminiKey)
    );

    let resolvedModel = trimmedModel;
    if (trimmedModel === 'nano-banana-2-lite' || trimmedModel === 'gemini-2.5-flash-image' || trimmedModel === 'gemini-3.1-flash-lite-image') {
      resolvedModel = 'gemini-3.1-flash-lite-image';
    } else if (trimmedModel === 'nano-banana-2' || trimmedModel === 'nano-banana' || trimmedModel === 'gemini-3.1-flash-image' || trimmedModel === 'gemini-nano-banana-2.1') {
      resolvedModel = 'gemini-nano-banana-2.1';
    } else if (trimmedModel === 'nano-banana-pro' || trimmedModel === 'gemini-3-pro-image') {
      resolvedModel = 'gemini-3-pro-image';
    } else if (trimmedModel === 'gemini-3.1-flash-lite') {
      resolvedModel = isVertexActive ? 'gemini-2.5-flash' : 'gemini-3.1-flash-lite';
    } else if (trimmedModel === 'gemini-3-flash-preview' || trimmedModel === 'gemini-flash-latest' || trimmedModel === 'gemini-3.8-flash' || trimmedModel === 'gemini-2.5-flash') {
      resolvedModel = isVertexActive ? 'gemini-2.5-flash' : 'gemini-3.8-flash';
    } else if (trimmedModel === 'gemini-2.5-flash-preview-tts' || trimmedModel === 'gemini-3.1-flash-tts-preview' || trimmedModel === 'gemini-3.8-flash-lite-tts') {
      resolvedModel = isVertexActive ? 'gemini-2.5-flash' : 'gemini-3.8-flash-lite-tts';
    } else if (trimmedModel === 'gemini-3.1-pro-preview' || trimmedModel === 'gemini-2.5-pro') {
      resolvedModel = isVertexActive ? 'gemini-2.5-pro' : 'gemini-3.1-pro-preview';
    }

    // Strict config sanitization (whitelisting safe properties only)
    const sanitizedConfig: any = {};
    if (config && typeof config === 'object') {
      if (config.imageConfig && typeof config.imageConfig === 'object') {
        const validAspectRatios = ['1:1', '3:4', '4:3', '9:16', '16:9'];
        const validImageSizes = ['512px', '1K', '2K'];
        sanitizedConfig.imageConfig = {
          aspectRatio: validAspectRatios.includes(config.imageConfig.aspectRatio) ? config.imageConfig.aspectRatio : '1:1',
          imageSize: validImageSizes.includes(config.imageConfig.imageSize) ? config.imageConfig.imageSize : '1K'
        };
      }
      if (Array.isArray(config.safetySettings)) {
        sanitizedConfig.safetySettings = config.safetySettings;
      }
      if (typeof config.temperature === 'number' && config.temperature >= 0 && config.temperature <= 2) {
        sanitizedConfig.temperature = config.temperature;
      }
      if (typeof config.maxOutputTokens === 'number' && config.maxOutputTokens > 0 && config.maxOutputTokens <= 8192) {
        sanitizedConfig.maxOutputTokens = Math.floor(config.maxOutputTokens);
      }
      if (typeof config.topP === 'number' && config.topP >= 0 && config.topP <= 1) {
        sanitizedConfig.topP = config.topP;
      }
      if (typeof config.topK === 'number' && config.topK > 0 && config.topK <= 100) {
        sanitizedConfig.topK = Math.floor(config.topK);
      }
      if (typeof config.responseMimeType === 'string' && ['application/json', 'text/plain', 'text/markdown'].includes(config.responseMimeType)) {
        sanitizedConfig.responseMimeType = config.responseMimeType;
      }
      if (config.responseSchema && typeof config.responseSchema === 'object') {
        sanitizedConfig.responseSchema = config.responseSchema;
      }
      if (config.systemInstruction) {
        sanitizedConfig.systemInstruction = config.systemInstruction;
      }
      if (config.speechConfig && typeof config.speechConfig === 'object') {
        sanitizedConfig.speechConfig = config.speechConfig;
      }
    }

    // Safeguard: Never allow an image generation request (with imageConfig) to call a pure text model (e.g. gemini-3.8-flash)
    if (sanitizedConfig.imageConfig && (resolvedModel === 'gemini-3.8-flash' || resolvedModel === 'gemini-3.1-pro-preview')) {
      resolvedModel = 'gemini-nano-banana-2.1';
    }

    // Admin & Tier authorization
    const userEmail = (req.user?.email || '').toLowerCase().trim();
    let isAdmin = !!(req.isAdminMaster || req.user?.is_admin || getAdminAllowedEmails().includes(userEmail));
    let userTier = req.user?.user_metadata?.tier || 'Free';

    // Verify admin status and tier from profiles table if needed
    try {
      const adminClient = await getAdminSupabaseClient();
      const { data: profileData } = await adminClient
        .from('profiles')
        .select('is_admin, tier')
        .eq('id', req.user.id)
        .maybeSingle();

      if (profileData) {
        if (profileData.is_admin === true) {
          isAdmin = true;
        }
        if (profileData.tier) {
          userTier = profileData.tier;
        }
      }
    } catch (_) {}

    if (resolvedModel === 'gemini-3-pro-image' && !isAdmin) {
      const isPaid = userTier === 'Pro' || userTier === 'PayAsYouGo' || userTier === 'Agency' || userTier === 'Standard';
      if (!isPaid) {
        resolvedModel = 'gemini-3.1-flash-lite-image';
      }
    }

    // Determine credit cost
    const isImageModel = resolvedModel === 'gemini-3.1-flash-lite-image' || 
                         resolvedModel === 'gemini-nano-banana-2.1' || 
                         resolvedModel === 'gemini-3-pro-image' || 
                         resolvedModel === 'gemini-2.5-flash-image' || 
                         resolvedModel === 'gemini-3.1-flash-image';

    const purpose = String(req.body?.purpose || req.query?.purpose || '').toLowerCase();
    const isFreeSystemAssist = 
      req.body?.isSystemOperation === true ||
      purpose.startsWith('system_') ||
      purpose === 'prompt_safety' ||
      purpose === 'prompt_optimization' ||
      purpose === 'product_context';

    let creditCost = 0;
    if (isFreeSystemAssist) {
      creditCost = 0;
    } else if (isImageModel) {
      creditCost = resolvedModel === 'gemini-3-pro-image' ? 2 : 1;
      if (sanitizedConfig.imageConfig?.imageSize === '2K') {
        creditCost += 1;
      }
    } else {
      // User-facing text and copywriting generations cost 1 credit
      creditCost = 1;
    }

    let didDeduct = false;
    let deductionRemaining: number | undefined = undefined;

    // Server-side atomic credit check and deduction
    if (!isAdmin && creditCost > 0) {
      const deduction = await spendUserCredits(
        req.user.id,
        creditCost,
        `AI Generation (${resolvedModel})`
      );

      if (!deduction.success) {
        return res.status(402).json({
          success: false,
          error: `Insufficient credits. You need ${creditCost} credit${creditCost > 1 ? 's' : ''}, but have ${deduction.current}. Please purchase credits or upgrade your plan.`,
          requiredCredits: creditCost,
          currentCredits: deduction.current,
          requiresPurchase: true
        });
      }
      didDeduct = true;
      deductionRemaining = deduction.remaining;
    } else if (!isAdmin) {
      try {
        const adminClient = await getAdminSupabaseClient();
        const { data: cData } = await adminClient
          .from('user_credits')
          .select('current_balance')
          .eq('user_id', req.user.id)
          .maybeSingle();
        if (cData && typeof cData.current_balance === 'number') {
          deductionRemaining = cData.current_balance;
        }
      } catch (_) {}
    }

    try {
      const ai = getAI();
      const response = await ai.models.generateContent({ 
        model: resolvedModel, 
        contents, 
        config: sanitizedConfig 
      });

      // Handle safety blocking
      if (response.candidates?.[0]?.finishReason === 'SAFETY') {
        if (didDeduct) {
          await refundUserCredits(req.user.id, creditCost, 'Refund for safety-filtered generation');
        }
        return res.status(400).json({
          success: false,
          error: "Generation blocked by safety filters. Your credits have not been charged."
        });
      }

      let textStr = '';
      try {
        if (typeof response.text === 'string') {
          textStr = response.text;
        } else if (response.text) {
          textStr = String(response.text);
        }
      } catch (e) {
        // Image or binary content
      }

      res.json({
        success: true,
        text: textStr,
        candidates: response.candidates,
        usageMetadata: response.usageMetadata,
        modelVersion: response.modelVersion,
        promptFeedback: response.promptFeedback,
        remainingCredits: deductionRemaining
      });
    } catch (genErr: any) {
      if (didDeduct) {
        await refundUserCredits(req.user.id, creditCost, 'Refund for failed generation');
      }
      const errMsg = genErr?.message || String(genErr);
      const is402 = genErr?.status === 402 || genErr?.statusCode === 402 || errMsg.includes('402') || errMsg.includes('prepayment credits') || errMsg.includes('RESOURCE_EXHAUSTED');
      if (is402) {
        return res.status(402).json({
          success: false,
          error: "Your Google AI Studio prepayment credits are depleted (Error 402). Please add credits in AI Studio or select a paid API key.",
          code: "CREDITS_DEPLETED"
        });
      }
      throw genErr;
    }
  }));

  // --- ZEPERAI LOCAL SEO AUDIT (INACTIVE) ---
  app.all(['/api/local-seo-audit/quota', '/api/local-seo-audit-quota', '/api/local-seo-audit', '/local-seo-audit-api'], (req: any, res: any) => {
    return res.status(404).json({ success: false, error: 'Local SEO Audit feature is currently inactive.' });
  });

  async function generateServerAIInsights(data: any): Promise<string[]> {
    try {
      const ai = getAI();
      const summary = {
        revenue: Math.round(data.totalRevenue || 0),
        orders: data.totalOrders || 0,
        aov: Math.round(data.avgOrderValue || 0),
        topSellers: (data.topProducts || []).slice(0, 5).map((p: any) => p.name).join(', '),
        underperformers: (data.productZones?.red || []).slice(0, 5).map((p: any) => p.name).join(', '),
        discounts: data.discountAnalysis?.averageDiscountRate || 0
      };

      const prompt = `
      Act as a senior e-commerce strategist. Analyze this Shopify store performance summary:
      ${JSON.stringify(summary)}

      Provide 3 specific, highly actionable marketing insights or ad campaign strategies.
      1. Scaling top-performing products (Green Zone).
      2. Managing discounts or clearing inventory for slow movers (Red Zone).
      3. Optimizing Average Order Value (AOV) or customer retention.

      Return ONLY a raw JSON array of strings, e.g. ["Insight 1", "Insight 2", "Insight 3"]. Do not include markdown formatting.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-flash-latest',
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const parsed = JSON.parse(response.text || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      if (parsed.insights && Array.isArray(parsed.insights)) return parsed.insights;

      return [
        "Bundle your top sellers with slow-moving items to boost margin and clear inventory.",
        "Launch a targeted retargeting ad campaign for high-converting Green Zone products.",
        "Set a free shipping threshold 15% above your current AOV to raise cart totals."
      ];
    } catch (e: any) {
      console.error('Server AI Insights Generation Error:', e.message);
      return [
        "Bundle top sellers with underperforming items to improve sales velocity.",
        "Reduce heavy discounting on core products and focus on value-add promotions.",
        "Scale ad budgets on your top 20% revenue-generating items."
      ];
    }
  }

  function parseShopifyCsvsLocally(files: Express.Multer.File[]) {
    let totalRevenue = 0;
    let totalOrders = 0;
    const productMap = new Map<string, { revenue: number; quantity: number; discount: number }>();
    const salesByDate = new Map<string, number>();

    for (const file of files) {
      const text = file.buffer.toString('utf-8');
      const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
      if (lines.length < 2) continue;

      const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase());
      
      const titleIdx = headers.findIndex(h => /title|product|item name|name/i.test(h));
      const revenueIdx = headers.findIndex(h => /net sales|total sales|total|price|amount/i.test(h));
      const qtyIdx = headers.findIndex(h => /net quantity|quantity|qty/i.test(h));
      const dateIdx = headers.findIndex(h => /day|date|created at|time/i.test(h));
      const discountIdx = headers.findIndex(h => /discount/i.test(h));

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
        if (row.length < headers.length) continue;

        const title = (titleIdx >= 0 ? row[titleIdx] : 'Product') || 'Unknown Product';
        const revenue = parseFloat((revenueIdx >= 0 ? row[revenueIdx] : '0').replace(/[^0-9.-]+/g, '')) || 0;
        const qty = parseFloat((qtyIdx >= 0 ? row[qtyIdx] : '1').replace(/[^0-9.-]+/g, '')) || 1;
        const discount = parseFloat((discountIdx >= 0 ? row[discountIdx] : '0').replace(/[^0-9.-]+/g, '')) || 0;
        const dateStr = (dateIdx >= 0 ? row[dateIdx] : '').split(' ')[0] || new Date().toISOString().split('T')[0];

        if (revenue === 0 && qty === 0) continue;

        totalRevenue += revenue;
        totalOrders += 1;

        const curr = productMap.get(title) || { revenue: 0, quantity: 0, discount: 0 };
        productMap.set(title, {
          revenue: curr.revenue + revenue,
          quantity: curr.quantity + qty,
          discount: curr.discount + discount
        });

        salesByDate.set(dateStr, (salesByDate.get(dateStr) || 0) + revenue);
      }
    }

    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const products = Array.from(productMap.entries()).map(([name, stats]) => ({
      name,
      revenue: stats.revenue,
      quantity: stats.quantity,
      discountRate: stats.revenue > 0 ? Math.round((stats.discount / (stats.revenue + stats.discount)) * 100) : 0
    })).sort((a, b) => b.revenue - a.revenue);

    const green = products.slice(0, Math.max(1, Math.ceil(products.length * 0.25))).map(p => ({ ...p, tag: 'push' }));
    const yellow = products.slice(Math.ceil(products.length * 0.25), Math.ceil(products.length * 0.75)).map(p => ({ ...p, tag: 'hold' }));
    const red = products.slice(Math.ceil(products.length * 0.75)).map(p => ({ ...p, tag: 'stop' }));

    const salesTrend = Array.from(salesByDate.entries())
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      topProducts: products.slice(0, 5),
      salesTrend,
      weeklyTrend: salesTrend,
      monthlyTrend: salesTrend,
      discountAnalysis: {
        totalDiscounts: 0,
        averageDiscountRate: 0,
        productDiscounts: []
      },
      productZones: { green, yellow, red },
      top_push_products: green.slice(0, 5).map(p => ({ name: p.name, score: p.revenue, reasoning: 'Top 20% sales velocity.' })),
      top_stop_products: red.slice(0, 5).map(p => ({ name: p.name, score: p.discountRate || 0, reasoning: 'Low margin contribution.' })),
      chart_data: {
        dates: salesTrend.map(t => t.date),
        revenue: salesTrend.map(t => t.revenue)
      }
    };
  }

  app.post(['/api/analyze-shopify', '/analyze-shopify'], requireAuth, upload.array('files'), asyncHandler(async (req: any, res: any) => {
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ success: false, error: "No files uploaded", message: "No files uploaded" });
    }
    const files = req.files as Express.Multer.File[];

    // Server-side credit check & deduction (1 credit for Shopify Store AI Analysis)
    const userEmail = (req.user?.email || '').toLowerCase().trim();
    const isAdmin = !!(req.isAdminMaster || req.user?.is_admin || getAdminAllowedEmails().includes(userEmail));
    const creditCost = 1;
    let didDeduct = false;
    let deductionRemaining: number | undefined = undefined;

    if (!isAdmin) {
      const deduction = await spendUserCredits(req.user.id, creditCost, 'Shopify Store AI Analysis');
      if (!deduction.success) {
        return res.status(402).json({
          success: false,
          error: `Insufficient credits. You need ${creditCost} credit, but have ${deduction.current}. Please purchase credits or upgrade your plan.`,
          requiredCredits: creditCost,
          currentCredits: deduction.current,
          requiresPurchase: true
        });
      }
      didDeduct = true;
      deductionRemaining = deduction.remaining;
    }

    try {
      const pythonServiceUrl = process.env.PYTHON_SERVICE_URL;
      const internalSecret = process.env.PYTHON_SERVICE_SECRET || process.env.INTERNAL_SECRET || '';

      let analysisResult: any = null;

      if (pythonServiceUrl) {
        try {
          const FormData = (await import('form-data')).default;
          const axios = (await import('axios')).default;
          const formData = new FormData();

          for (const file of files) {
            formData.append('files', file.buffer, {
              filename: file.originalname,
              contentType: file.mimetype || 'text/csv'
            });
          }

          const response = await axios.post(`${pythonServiceUrl.replace(/\/$/, '')}/analyze`, formData, {
            headers: {
              ...formData.getHeaders(),
              'X-Internal-Secret': internalSecret
            },
            timeout: 30000
          });

          analysisResult = response.data;
        } catch (pyErr: any) {
          console.warn('Python service call failed, using local server fallback calculation:', pyErr.message);
        }
      }

      if (!analysisResult) {
        analysisResult = parseShopifyCsvsLocally(files);
      }

      // Generate server-side AI insights via Gemini
      const aiInsights = await generateServerAIInsights(analysisResult);
      analysisResult.aiInsights = aiInsights;
      analysisResult.success = true;
      analysisResult.remainingCredits = deductionRemaining;

      res.json(analysisResult);
    } catch (err: any) {
      if (didDeduct) {
        await refundUserCredits(req.user.id, creditCost, 'Refund for failed Shopify Analysis');
      }
      throw err;
    }
  }));

  const BG_PRO_TIMEOUT_MS = 90000; // Allow up to 90s for Cloud Run min-instances=0 cold start + inference

  async function normalizeBgProImageBuffer(buffer: Buffer, maxEdge = 2048): Promise<Buffer> {
    try {
      const sharp = (await import('sharp')).default;
      const image = sharp(buffer).rotate();
      const meta = await image.metadata();
      const longest = Math.max(meta.width || 0, meta.height || 0);
      if (longest > maxEdge) {
        return await image
          .resize({ width: maxEdge, height: maxEdge, fit: 'inside', withoutEnlargement: true })
          .png({ compressionLevel: 6 })
          .toBuffer();
      }
      if (meta.orientation && meta.orientation !== 1) {
        return await image.png({ compressionLevel: 6 }).toBuffer();
      }
      return buffer;
    } catch {
      return buffer;
    }
  }

  app.post(['/api/remove-bg-pro', '/remove-bg-pro'], requireAuth, aiLimiter, asyncHandler(async (req: any, res: any) => {
    const { imageUrl, imageBase64 } = req.body;
    const proBgUrl = process.env.BG_REMOVER_PRO_URL || process.env.BG_REMOVER_URL || "https://zeperai-bg-remover-pro-rrttxscxyq-as.a.run.app";
    const apiKey = process.env.BG_REMOVER_INTERNAL_KEY || process.env.BG_REMOVER_API_KEY || "";

    if (!proBgUrl) {
      throw new AppError('Pro Background API not configured.', 500, 'Background removal service is not configured.');
    }

    if (!imageUrl && !imageBase64) {
      return res.status(400).json({ success: false, error: 'No image source provided', message: 'No image source provided' });
    }

    // Server-side credit check & deduction (2 credits for Pro Background Removal)
    const userEmail = (req.user?.email || '').toLowerCase().trim();
    const isAdmin = !!(req.isAdminMaster || req.user?.is_admin || getAdminAllowedEmails().includes(userEmail));
    const creditCost = 2;
    let didDeduct = false;
    let deductionRemaining: number | undefined = undefined;

    if (!isAdmin) {
      const deduction = await spendUserCredits(req.user.id, creditCost, 'Pro Background Removal');
      if (!deduction.success) {
        return res.status(402).json({
          success: false,
          error: `Insufficient credits. You need ${creditCost} credits, but have ${deduction.current}.`,
          requiredCredits: creditCost,
          currentCredits: deduction.current,
          requiresPurchase: true
        });
      }
      didDeduct = true;
      deductionRemaining = deduction.remaining;
    }

    const FormData = (await import('form-data')).default;
    const axios = (await import('axios')).default;

    const formData = new FormData();
    const base64Data = imageBase64 ? imageBase64.replace(/^data:image\/\w+;base64,/, "") : null;

    if (imageUrl) {
      formData.append('image_url', imageUrl);
    } else if (base64Data) {
      const rawBuffer = Buffer.from(base64Data, 'base64');
      const normalizedBuffer = await normalizeBgProImageBuffer(rawBuffer);
      formData.append('file', normalizedBuffer, { filename: 'image.png', contentType: 'image/png' });
    }

    try {
      let response;
      const upstreamStart = Date.now();
      if (proBgUrl) {
          const headers: Record<string, string> = { ...formData.getHeaders() };
          if (apiKey) {
            headers['X-Internal-Key'] = apiKey;
          }
          response = await axios.post(`${proBgUrl}/remove-background`, formData, {
            headers,
            responseType: 'arraybuffer',
            timeout: BG_PRO_TIMEOUT_MS,
          });
          console.log(`[bg-remover-pro] /api/remove-bg-pro completed in ${Date.now() - upstreamStart}ms`);
      } else if (process.env.REMOVE_BG_API_KEY) {
          formData.append('size', 'auto');
          response = await axios.post('https://api.remove.bg/v1.0/removebg', formData, {
            headers: {
              ...formData.getHeaders(),
              'X-API-Key': process.env.REMOVE_BG_API_KEY,
            },
            responseType: 'arraybuffer',
            timeout: BG_PRO_TIMEOUT_MS,
          });
      } else {
          throw new AppError('Background removal service is not configured.', 500, 'Background removal service is not configured.');
      }

      const base64Result = Buffer.from(response.data, 'binary').toString('base64');
      res.json({ 
        imageUrl: `data:image/png;base64,${base64Result}`,
        success: true,
        remainingCredits: deductionRemaining
      });
    } catch (err: any) {
      if (didDeduct) {
        await refundUserCredits(req.user.id, creditCost, 'Refund for failed Pro Background Removal');
      }
      throw err;
    }
  }));

  app.post(['/api/background-remover-pro'], requireAuth, aiLimiter, upload.single('image'), asyncHandler(async (req: any, res: any) => {
    const PRO_SERVICE_URL = process.env.BG_REMOVER_PRO_URL || process.env.BG_REMOVER_URL || "https://zeperai-bg-remover-pro-rrttxscxyq-as.a.run.app";
    const INTERNAL_API_KEY = process.env.BG_REMOVER_INTERNAL_KEY || process.env.BG_REMOVER_API_KEY || "";
    
    if (!PRO_SERVICE_URL) {
      throw new AppError('Background removal service is not configured.', 500, 'Background removal service is not configured.');
    }

    const file = req.file;
    if (!file) {
      return res.status(400).json({ success: false, error: 'No image provided' });
    }
    
    const validMimeTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/jpg'];
    if (!validMimeTypes.includes(file.mimetype)) {
      throw new AppError("Please upload a PNG, JPG, JPEG, or WebP image up to 15 MB.", 400, "Please upload a PNG, JPG, JPEG, or WebP image up to 15 MB.");
    }

    if (file.size > 15 * 1024 * 1024) {
      throw new AppError("Image is too large. Please upload an image under 15 MB.", 413, "Image is too large. Please upload an image under 15 MB.");
    }

    // Server-side credit check & deduction (2 credits for Pro Background Removal)
    const userEmail = (req.user?.email || '').toLowerCase().trim();
    const isAdmin = !!(req.isAdminMaster || req.user?.is_admin || getAdminAllowedEmails().includes(userEmail));
    const creditCost = 2;
    let didDeduct = false;
    let deductionRemaining: number | undefined = undefined;

    if (!isAdmin) {
      const deduction = await spendUserCredits(req.user.id, creditCost, 'Pro Background Removal File Upload');
      if (!deduction.success) {
        return res.status(402).json({
          success: false,
          error: `Insufficient credits. You need ${creditCost} credits, but have ${deduction.current}.`,
          requiredCredits: creditCost,
          currentCredits: deduction.current,
          requiresPurchase: true
        });
      }
      didDeduct = true;
      deductionRemaining = deduction.remaining;
    }

    const FormData = (await import('form-data')).default;
    const axios = (await import('axios')).default;
    
    try {
        let response;
        const upstreamStart = Date.now();
        if (PRO_SERVICE_URL) {
            const normalizedBuffer = await normalizeBgProImageBuffer(file.buffer);
            const formData = new FormData();
            formData.append('file', normalizedBuffer, { filename: file.originalname || 'image.png', contentType: 'image/png' });
            const headers: Record<string, string> = { ...formData.getHeaders() };
            if (INTERNAL_API_KEY) {
                headers['X-Internal-Key'] = INTERNAL_API_KEY;
            }
            response = await axios.post(`${PRO_SERVICE_URL}/remove-background`, formData, {
                headers,
                responseType: 'arraybuffer',
                timeout: BG_PRO_TIMEOUT_MS,
            });
            console.log(`[bg-remover-pro] /api/background-remover-pro completed in ${Date.now() - upstreamStart}ms`);
        } else if (process.env.REMOVE_BG_API_KEY) {
            const normalizedBuffer = await normalizeBgProImageBuffer(file.buffer);
            const removeBgFormData = new FormData();
            removeBgFormData.append('image_file', normalizedBuffer, { filename: file.originalname || 'image.png' });
            removeBgFormData.append('size', 'auto');
            response = await axios.post('https://api.remove.bg/v1.0/removebg', removeBgFormData, {
                headers: {
                    ...removeBgFormData.getHeaders(),
                    'X-API-Key': process.env.REMOVE_BG_API_KEY,
                },
                responseType: 'arraybuffer',
                timeout: BG_PRO_TIMEOUT_MS,
            });
        } else {
            throw new AppError('Background removal service is not configured.', 500, 'Background removal service is not configured.');
        }
        
        const upstreamContentType = String(response.headers['content-type'] || response.headers['Content-Type'] || '');
        if (upstreamContentType && !upstreamContentType.startsWith('image/')) {
            let errorText = 'Service returned an invalid non-image response.';
            try {
                const rawText = Buffer.from(response.data).toString('utf-8');
                const json = JSON.parse(rawText);
                errorText = json.error || json.message || json.detail || rawText.substring(0, 300);
            } catch {
                const rawText = Buffer.from(response.data).toString('utf-8');
                if (rawText) errorText = rawText.substring(0, 300);
            }
            throw new AppError(errorText, 500, errorText);
        }
        
        res.set('Content-Type', upstreamContentType || 'image/png');
        res.set('Cache-Control', 'no-store');
        if (typeof deductionRemaining === 'number') {
          res.set('x-remaining-credits', String(deductionRemaining));
          res.set('Access-Control-Expose-Headers', 'x-remaining-credits');
        }
        res.send(Buffer.from(response.data, 'binary'));
    } catch (error: any) {
        if (didDeduct) {
          await refundUserCredits(req.user.id, creditCost, 'Refund for failed Pro Background Removal');
        }
        if (error instanceof AppError) throw error;
        console.error("Pro bg-remover upstream error:", error.response?.status, error.message);
        
        if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
             throw new AppError("Image processing took too long. Please try again.", 504, "Image processing took too long. Please try again.");
        }
        
        let upstreamDetail = "";
        if (error.response?.data) {
            try {
                const text = Buffer.isBuffer(error.response.data) 
                  ? error.response.data.toString('utf-8')
                  : typeof error.response.data === 'string'
                  ? error.response.data
                  : JSON.stringify(error.response.data);
                const parsed = JSON.parse(text);
                upstreamDetail = parsed.error || parsed.message || parsed.detail || text;
            } catch {
                upstreamDetail = typeof error.response.data === 'string'
                  ? error.response.data
                  : Buffer.isBuffer(error.response.data)
                  ? error.response.data.toString('utf-8')
                  : '';
            }
        }

        const status = error.response?.status;
        if (status === 401) {
            throw new AppError(upstreamDetail || "Unable to authenticate with the image processing service.", 401, upstreamDetail || "Unable to authenticate with the image processing service.");
        } else if (status === 400) {
            throw new AppError(upstreamDetail || "Please upload a PNG, JPG, JPEG, or WebP image up to 15 MB.", 400, upstreamDetail || "Please upload a PNG, JPG, JPEG, or WebP image up to 15 MB.");
        } else if (status === 413) {
            throw new AppError("Image is too large. Please upload an image under 15 MB.", 413, "Image is too large. Please upload an image under 15 MB.");
        }
        
        throw new AppError(upstreamDetail || "Something went wrong while processing your image. Please try again.", status || 500, upstreamDetail || "Something went wrong while processing your image. Please try again.");
    }
  }));

  // --- CAMPAIGN STUDIO (multi-agent brand visuals). Disabled unless CAMPAIGN_STUDIO_ENABLED=true. ---
  // Must stay above the /api/*all 404 catch-all below. See src/campaignStudio/README.md.
  registerCampaignStudioRoutes(app, { requireAuth, aiLimiter, getAdminSupabaseClient, getAdminAllowedEmails });

  // --- AGENTIC RESOURCE DISCOVERY (ARD) MANIFEST ---
  const handleAiCatalog = (_req: express.Request, res: express.Response) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    const catalogPath = path.join(process.cwd(), 'public', 'ai-catalog.json');
    if (fs.existsSync(catalogPath)) {
      return res.sendFile(catalogPath);
    }
    const distCatalogPath = path.join(process.cwd(), 'dist', 'ai-catalog.json');
    if (fs.existsSync(distCatalogPath)) {
      return res.sendFile(distCatalogPath);
    }
    return res.json({
      specVersion: "1.0",
      host: {
        displayName: "ZeperAI",
        documentationUrl: "https://www.zeperai.in/about",
        logoUrl: "https://www.zeperai.in/favicon.ico"
      },
      entries: [
        {
          identifier: "urn:air:zeperai.in:tool:campaign-studio",
          displayName: "Campaign Studio",
          type: "application/agent-card+json",
          url: "https://www.zeperai.in/api/campaign-studio/docs",
          description: "Autonomous multi-agent campaign strategist and high-converting ad visual generation engine for D2C brands, social media ads, and performance media buyers.",
          representativeQueries: [
            "Generate a complete marketing campaign from a website URL",
            "Create advertising creatives and market strategy for D2C brand",
            "Generate high-converting social media ads"
          ],
          tags: ["marketing", "ad-creatives", "creative-strategy", "ai-agents"]
        },
        {
          identifier: "urn:air:zeperai.in:tool:product-studio",
          displayName: "Product Studio",
          type: "application/agent-card+json",
          url: "https://www.zeperai.in/",
          description: "AI-powered commercial product photography and studio background generation.",
          representativeQueries: [
            "Generate studio product photos",
            "Create professional e-commerce product imagery",
            "Transform raw product photo into studio backdrop"
          ],
          tags: ["product-photography", "ecommerce", "image-generation"]
        },
        {
          identifier: "urn:air:zeperai.in:tool:background-remover",
          displayName: "AI Background Remover Pro",
          type: "application/agent-card+json",
          url: "https://www.zeperai.in/tools/background-remover",
          description: "Instant pixel-perfect background cutout and transparent PNG extraction preserving fine edges and packaging detail.",
          representativeQueries: [
            "Remove background from product photo",
            "Make product background transparent",
            "Clean cutout for e-commerce catalog"
          ],
          tags: ["background-removal", "image-editing", "transparent-png"]
        },
        {
          identifier: "urn:air:zeperai.in:tool:ugc-influencer-studio",
          displayName: "AI UGC Influencer Studio",
          type: "application/agent-card+json",
          url: "https://www.zeperai.in/",
          description: "Generate relatable Indian and global influencer UGC model photos showcasing products in authentic everyday settings.",
          representativeQueries: [
            "Create influencer UGC photos for product",
            "Generate model showcasing skincare product",
            "AI fashion shoot with virtual model"
          ],
          tags: ["ugc", "influencer", "fashion", "ai-models"]
        }
      ]
    });
  };

  app.get('/ai-catalog.json', handleAiCatalog);
  app.get('/.well-known/ai-catalog.json', handleAiCatalog);
  app.get('/.well-known/ard.json', handleAiCatalog);

  // PREVENT VITE FROM SWALLOWING UNHANDLED API CALLS WITH SPA FALLBACK
  app.all('/api/*all', (req, res) => {
    res.status(404).json({ error: `API Route not found: ${req.method} ${req.path}` });
  });

  // Centralized Global Error Handler Middleware (must be last)
  app.use(globalErrorHandler);

  // Export default for Vercel Serverless Functions
  export default app;

  const PORT = 3000;
  
  // --- VITE & STATIC SERVING ---
  const setupViteAndStart = async () => {
      if (process.env.NODE_ENV !== 'production') {
        const { createServer: createViteServer } = await import('vite');
        const vite = await createViteServer({
          server: { 
            middlewareMode: true,
            hmr: false,
            ws: false,
          },
          appType: 'spa',
        });
        app.use(vite.middlewares);
      } else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use('/models', (req, res, next) => {
          res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
          res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
          next();
        });
        app.use(express.static(distPath, {
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('.html')) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            } else if (filePath.includes('/assets/')) {
              res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            }
          }
        }));
        app.get('*all', (req, res) => {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.sendFile(path.join(distPath, 'index.html'));
        });
      }

      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
      });
    };
    
    if (!process.env.VERCEL && !process.env.AWS_LAMBDA_FUNCTION_NAME && !process.env.NOW_REGION) {
      setupViteAndStart();
    }


