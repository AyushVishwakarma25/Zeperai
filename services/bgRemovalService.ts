import { preload, removeBackground, type Config } from "@imgly/background-removal";

const MAX_CLIENT_INFERENCE_EDGE = 1800;
let preloadPromise: Promise<void> | null = null;

function detectPreferredDevice(): 'gpu' | 'cpu' {
    if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
        return 'gpu';
    }
    return 'cpu';
}

function buildImglyConfig(
    device: 'gpu' | 'cpu',
    progress?: Config['progress'],
): Config {
    return {
        model: 'isnet_quint8',
        device,
        proxyToWorker: true,
        rescale: true,
        output: {
            format: 'image/png',
            quality: 0.9,
        },
        ...(progress ? { progress } : {}),
    };
}

/**
 * Downscale oversized images before client-side WASM segmentation so 4K/multi-MP
 * uploads finish in seconds instead of stalling browser memory.
 */
async function downscaleBlobIfNeeded(blob: Blob, maxEdge = MAX_CLIENT_INFERENCE_EDGE): Promise<Blob> {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
        return blob;
    }

    const objUrl = URL.createObjectURL(blob);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Failed to decode image for background removal.'));
            el.src = objUrl;
        });

        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const longest = Math.max(w, h);
        if (!w || !h || longest <= maxEdge) {
            return blob;
        }

        const scale = maxEdge / longest;
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return blob;
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const resized = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), 'image/png')
        );
        return resized || blob;
    } catch {
        return blob;
    } finally {
        URL.revokeObjectURL(objUrl);
    }
}

/**
 * Pre-warms the quantized ONNX background removal model weights in browser cache
 * once per session so the user does not wait from 0% after dropping an image.
 */
export function preloadBackgroundRemovalModel(): Promise<void> {
    if (!preloadPromise) {
        const device = detectPreferredDevice();
        preloadPromise = preload(buildImglyConfig(device)).catch(async (err) => {
            if (device === 'gpu') {
                return preload(buildImglyConfig('cpu')).catch(() => undefined);
            }
            console.warn('Background model preload warning:', err);
        });
    }
    return preloadPromise;
}

export async function removeBackgroundWithConfig(
    source: Blob | File,
    progress?: Config['progress'],
): Promise<Blob> {
    const preparedBlob = await downscaleBlobIfNeeded(source);
    const preferredDevice = detectPreferredDevice();
    try {
        return await removeBackground(preparedBlob, buildImglyConfig(preferredDevice, progress));
    } catch (err) {
        if (preferredDevice === 'gpu') {
            return await removeBackground(preparedBlob, buildImglyConfig('cpu', progress));
        }
        throw err;
    }
}

async function loadImageAsBlob(url: string): Promise<Blob> {
    if (url.startsWith('data:')) {
        const res = await fetch(url);
        return await res.blob();
    }
    
    try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.blob();
    } catch (fetchErr) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth || img.width || 500;
                    canvas.height = img.naturalHeight || img.height || 500;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return reject(new Error('Canvas context unavailable'));
                    ctx.drawImage(img, 0, 0);
                    canvas.toBlob((b) => {
                        if (b) resolve(b);
                        else reject(new Error('Failed to create image blob'));
                    }, 'image/png');
                } catch (e) {
                    reject(e);
                }
            };
            img.onerror = () => reject(new Error('Failed to load image for background removal'));
            img.src = url;
        });
    }
}

export async function removeBackgroundClientSide(imageUrl: string): Promise<string> {
    try {
        const blob = await loadImageAsBlob(imageUrl);
        
        const resultBlob = await removeBackgroundWithConfig(blob, (key: string, current: number, total: number) => {
            console.log(`Background removal progress: ${key} ${current}/${total}`);
        });
        
        return URL.createObjectURL(resultBlob);
    } catch (error: any) {
        console.error("Error removing background on client side:", error);
        if (error?.message?.includes("Failed to fetch") || error?.toString()?.includes("Failed to fetch")) {
            throw new Error("Network error downloading AI model weights or image. Please check your connection or try the Pro engine.");
        }
        throw error;
    }
}

