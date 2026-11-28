'use client';

import React, { useRef, useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, Sparkles, Upload, X } from 'lucide-react';
import type { CivicReport } from '@/types/civic';
import { compressImage } from '@/lib/image';
import { useCivic } from '@/context/CivicContext';

interface VerifyFixModalProps {
  report: CivicReport;
  onClose: () => void;
}

export function VerifyFixModal({ report, onClose }: VerifyFixModalProps) {
  const { verifyFix } = useCivic();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setAfterImage(compressed);
    setErrorMsg(null);
  };

  const handleVerify = async () => {
    if (!afterImage) return;
    setIsVerifying(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/verify-fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beforeImageUrl: report.imageUrl,
          afterImageUrl: afterImage,
          title: report.title,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        verified?: boolean;
        confidence?: number;
        summary?: string;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || 'Before/After AI verification failed.');
        return;
      }
      if (!data.verified) {
        setErrorMsg(
          data.summary ||
            'AI could not confirm the hazard is resolved in the After photo. Please upload a clearer view.'
        );
        return;
      }
      verifyFix(
        report.id,
        afterImage,
        data.confidence ?? 85,
        data.summary ?? 'Verified resolved.'
      );
      onClose();
    } catch {
      setErrorMsg('Network error reaching verification service.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#080A14]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-modal-title"
    >
      <div className="bg-[#121528] rounded-2xl max-w-lg w-full p-5 space-y-4 border border-[#1E2342] shadow-[0_0_40px_rgba(136,85,245,0.18)]">
        <div className="flex items-center justify-between">
          <h3 id="verify-modal-title" className="text-base font-bold tracking-tight text-white tabular-nums">
            Verify Fix — {report.referenceId}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg hover:bg-[#1E2342] text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-slate-300 tabular-nums">
          Upload an &ldquo;After&rdquo; photo of <strong className="text-white">{report.title}</strong>. Dual-image AI will compare both photos and award <strong className="text-emerald-400">+50 XP</strong>.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Before
            </span>
            <img
              src={report.imageUrl}
              alt="Before fix"
              className="w-full h-36 object-cover rounded-xl border border-[#1E2342] bg-[#0B0D19]"
            />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              After
            </span>
            {afterImage ? (
              <img
                src={afterImage}
                alt="After fix"
                className="w-full h-36 object-cover rounded-xl border border-emerald-500 bg-[#0B0D19]"
              />
            ) : (
              <div className="w-full h-36 rounded-xl border border-dashed border-[#1E2342] flex flex-col items-center justify-center gap-2 bg-[#0B0D19] p-2">
                <Camera className="w-5 h-5 text-slate-500" />
                <span className="text-[11px] text-slate-400">No photo yet</span>
              </div>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-[#0B0D19] hover:bg-[#1E2342]/60 border border-[#1E2342] text-slate-200 font-medium py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4 text-[#8855F5]" />
            Capture / Upload After Photo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFile}
            className="hidden"
          />
        </div>

        <button
          type="button"
          disabled={!afterImage || isVerifying}
          onClick={handleVerify}
          className="w-full bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 disabled:opacity-40 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-opacity tabular-nums"
        >
          {isVerifying ? (
            <>
              <Sparkles className="w-4 h-4 animate-spin" />
              Comparing Before &amp; After...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Confirm &amp; Verify Fix (+50 XP)
            </>
          )}
        </button>
      </div>
    </div>
  );
}
