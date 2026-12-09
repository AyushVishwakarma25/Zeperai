import React, { useRef, useState, useEffect } from "react";
import { removeBackgroundWithConfig } from "../../services/bgRemovalService.js";
import { supabase } from "../../services/supabaseClient.js";
import { FeaturePricingTable } from "../FeaturePricingTable.js";
import { compressForUpload } from "../../utils/images.js";

interface BackgroundRemoverProProps {
  onDeductCredits: (cost: number) => boolean;
  onRefundCredits: (cost: number) => void;
  onOpenPricingModal?: () => void;
}

async function readErrorMessage(res: Response): Promise<string> {
  let raw = '';
  try {
    raw = await res.text();
  } catch {
    return 'Processing failed';
  }
  if (!raw) return 'Processing failed';
  try {
    const data = JSON.parse(raw);
    return data.error || data.message || data.detail || raw;
  } catch {
    return raw;
  }
}

export default function BackgroundRemoverPro({ onDeductCredits, onRefundCredits, onOpenPricingModal }: BackgroundRemoverProProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "done" | "error">("idle");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPricingTable, setShowPricingTable] = useState(false);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(() => setIsAuthLoaded(true));
  }, []);

  const handleFile = async (file: File) => {
    if (!isAuthLoaded) return; // Guard against race conditions

    // Fetch the freshest session which automatically handles refresh if expired
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    const token = session?.access_token;

    if (!token) {
      window.location.href = "/login?returnTo=%2Ftools%2Fbackground-remover";
      return;
    }

    // Check credits before uploading
    if (!onDeductCredits(2)) return;

    setStatus("processing");
    setErrorMsg("");
    const objUrl = URL.createObjectURL(file);
    setOriginalUrl(objUrl);

    try {
      // Vercel serverless functions have a hard ~4.5MB request body limit that
      // can't be raised via config. Shrink large photos client-side first so
      // the upload doesn't fail with "Request Entity Too Large".
      let uploadBlob: Blob = file;
      try {
        uploadBlob = await compressForUpload(file, { maxBytes: 3.8 * 1024 * 1024 });
      } catch (compressErr) {
        console.warn('Client-side image compression failed, uploading original file:', compressErr);
      }

      const formData = new FormData();
      formData.append("image", uploadBlob, file.name || 'image.jpg');

      // Using the Express backend route
      const res = await fetch("/api/background-remover-pro", {
        method: "POST",
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.status === 401) {
          window.location.href = "/login?returnTo=%2Ftools%2Fbackground-remover";
          throw new Error("Session expired. Redirecting to login...");
      }

      if (!res.ok) {
        const msg = await readErrorMessage(res);
        const err: any = new Error(msg);
        if (res.status === 400 || res.status === 402 || res.status === 413 || res.status === 429) {
          err.noFallback = true;
        }
        throw err;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) {
        throw new Error(await readErrorMessage(res));
      }

      const blob = await res.blob();
      const remainingHeader = res.headers.get('x-remaining-credits');
      if (remainingHeader !== null && !isNaN(Number(remainingHeader))) {
        window.dispatchEvent(new CustomEvent('credits-updated', {
          detail: { remainingCredits: Number(remainingHeader) }
        }));
      }
      setResultUrl(URL.createObjectURL(blob));
      setStatus("done");
    } catch (err: any) {
      if (err?.noFallback) {
        setErrorMsg(err.message || "Request could not be completed.");
        setStatus("error");
        return;
      }
      onRefundCredits(2);
      console.warn("Pro server endpoint unavailable, executing in-browser WebAssembly fallback:", err);
      try {
        setErrorMsg("Server process unavailable (credits refunded). Running local browser AI engine...");
        const fallbackBlob = await removeBackgroundWithConfig(file);
        setResultUrl(URL.createObjectURL(fallbackBlob));
        setStatus("done");
        setErrorMsg("Server was offline (2 credits refunded). Image processed locally via browser WebAssembly.");
      } catch (fallbackErr: any) {
        setErrorMsg(err instanceof Error ? err.message : "Something went wrong processing image");
        setStatus("error");
      }
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Pro Background Remover</h2>
          <p className="text-sm text-slate-500">High precision edge detection for clean cutouts, hair, and fine details.</p>
        </div>
        <div className="flex flex-col items-end">
            <span className="text-xs font-medium bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
            Pro Engine
            </span>
            <span className="text-xs font-semibold text-slate-400 mt-1">2 Credits</span>
        </div>
      </div>

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        className="border-2 border-dashed border-slate-300 hover:border-primary/50 hover:bg-primary/5 rounded-2xl min-h-[300px] flex flex-col items-center justify-center cursor-pointer p-6 transition-colors overflow-hidden relative"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onFileChange}
          className="hidden"
        />
        {!originalUrl && (
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-700">Click or drag an image for Pro removal</p>
            <p className="text-xs text-slate-500 mt-1">Supports PNG, JPG, WEBP (Max 15MB)</p>
          </div>
        )}
        {originalUrl && status !== "done" && (
          <img src={originalUrl} alt="preview" className={`max-w-full max-h-[400px] rounded-lg object-contain transition-opacity ${status === 'processing' ? 'opacity-50 blur-sm' : ''}`} />
        )}
        {status === "done" && resultUrl && (
          <div className="w-full flex justify-center items-center h-full">
            <CheckerboardImage src={resultUrl} />
          </div>
        )}
      </div>

      {status === "processing" && (
        <div className="space-y-2">
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-full animate-pulse" />
          </div>
          <p className="text-xs text-slate-500 text-center font-medium">
            Processing image with Pro model...
          </p>
        </div>
      )}

      {status === "error" && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {status === "done" && resultUrl && (
        <div className="flex justify-center">
          <a
            href={resultUrl}
            download="bg-removed-pro.png"
            className="w-full sm:w-auto px-8 py-3 bg-primary hover:bg-primary/90 text-white font-medium rounded-xl transition-colors shadow-sm text-center"
            onClick={(e) => e.stopPropagation()}
          >
            Download HD Result
          </a>
        </div>
      )}
    </div>
  );
}

function CheckerboardImage({ src }: { src: string }) {
  return (
    <div
      className="rounded-xl overflow-hidden shadow-sm ring-1 ring-slate-200"
      style={{
        backgroundImage:
          "linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)",
        backgroundSize: "20px 20px",
        backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
        backgroundColor: "white",
      }}
    >
      <img src={src} alt="result" className="max-w-full max-h-[400px] object-contain block" />
    </div>
  );
}
