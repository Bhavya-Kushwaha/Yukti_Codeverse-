'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  GitMerge,
  Maximize2,
  MapPin,
  RefreshCw,
  Ruler,
  Send,
  Sparkles,
  Trash2,
  Upload,
  VideoOff,
  X,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { compressImage } from '@/lib/image';
import { reverseGeocode, type GeocodedLocation } from '@/lib/geo';
import { CATEGORY_LABELS } from '@/lib/seedData';
import { HAZARD_TEMPLATES } from '@/lib/hazardTemplates';
import type { CivicReport, IssueCategory } from '@/types/civic';
import { ComplaintDossier, type TriageResult } from './ComplaintDossier';

interface AnalyzeApiSuccess extends TriageResult {
  ok: true;
  is_civic_issue: boolean;
  detected_object: string;
  confidence: number;
  priority: 'Critical' | 'High' | 'Moderate' | 'Low' | 'Uncertain';
  visual_evidence: string;
  recommended_department: string;
  recommended_action: string;
}

interface AnalyzeApiError {
  ok: false;
  errorCode: string;
  message: string;
}

export function CaptureView() {
  const {
    userLocation,
    userProfile,
    addReport,
    findDuplicateNearby,
    mergeDuplicateReport,
    setActiveTab,
  } = useCivic();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [enlargeOpen, setEnlargeOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [aiResult, setAiResult] = useState<AnalyzeApiSuccess | null>(null);
  const [aiError, setAiError] = useState<AnalyzeApiError | null>(null);
  const [manualCategory, setManualCategory] = useState<IssueCategory | ''>('');
  const [userConfirmedMedium, setUserConfirmedMedium] = useState(false);

  const [geocoded, setGeocoded] = useState<GeocodedLocation>({ address: '' });
  const [duplicateReport, setDuplicateReport] = useState<CivicReport | null>(null);
  const [draftRefId, setDraftRefId] = useState<string>('CS-2026-5401');
  const [showDossier, setShowDossier] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      if (videoEl?.srcObject) {
        const stream = videoEl.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera unavailable in this browser. Use Upload Photo.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      }
    } catch {
      setCameraError('Camera permission denied or unavailable. Use Upload Photo.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const captureFromVideo = async () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const raw = canvas.toDataURL('image/jpeg', 0.85);
    stopCamera();
    await runAnalysis(raw);
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const compressed = await compressImage(file);
    await runAnalysis(compressed);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const runAnalysis = async (imageDataUrl: string) => {
    setPreviewUrl(imageDataUrl);
    setAiResult(null);
    setAiError(null);
    setManualCategory('');
    setUserConfirmedMedium(false);
    setDuplicateReport(null);
    setShowDossier(false);
    setSubmittedRef(null);
    setDraftRefId(`CS-2026-${Math.floor(5000 + Math.random() * 4999)}`);
    setIsAnalyzing(true);

    try {
      const geo = await reverseGeocode(userLocation.lat, userLocation.lng);
      setGeocoded(geo);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl,
          address: geo.address,
        }),
      });
      const data = (await res.json()) as AnalyzeApiSuccess | AnalyzeApiError;

      if (!res.ok || !data.ok) {
        setAiError(
          !data.ok
            ? data
            : {
                ok: false,
                errorCode: 'AI_UNAVAILABLE',
                message: 'AI analysis failed. Please select a category manually.',
              }
        );
        return;
      }

      setAiResult(data);

      if (data.is_civic_issue && data.confidence >= 55) {
        const dup = findDuplicateNearby(
          data.category,
          userLocation.lat,
          userLocation.lng
        );
        if (dup) {
          setDuplicateReport(dup);
        }
      }
    } catch {
      setAiError({
        ok: false,
        errorCode: 'NETWORK_ERROR',
        message: 'Unable to reach AI analysis endpoint. Check your connection or select a category manually.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isUncertainOrNonCivic =
    Boolean(aiResult) && (!aiResult!.is_civic_issue || aiResult!.confidence < 55);
  const isMediumConfidence =
    Boolean(aiResult) &&
    aiResult!.is_civic_issue &&
    aiResult!.confidence >= 55 &&
    aiResult!.confidence < 80;
  const isHighConfidence =
    Boolean(aiResult) && aiResult!.is_civic_issue && aiResult!.confidence >= 80;

  const effectiveTriage: TriageResult | null = (() => {
    if (manualCategory) {
      const tpl = HAZARD_TEMPLATES[manualCategory];
      return {
        ...tpl,
        source: 'fallback',
      };
    }
    if (aiResult && aiResult.is_civic_issue && aiResult.confidence >= 55) {
      return aiResult;
    }
    return null;
  })();

  const canProceedToSubmit =
    Boolean(effectiveTriage) &&
    !isAnalyzing &&
    (!isMediumConfidence || userConfirmedMedium || Boolean(manualCategory));

  const handlePublish = (finalTriage: TriageResult) => {
    if (!previewUrl) return;
    const dup = findDuplicateNearby(
      finalTriage.category,
      userLocation.lat,
      userLocation.lng
    );
    if (dup && !duplicateReport) {
      setDuplicateReport(dup);
      return;
    }

    const created = addReport({
      authorHandle: userProfile.handle,
      authorBadge: userProfile.badge,
      category: finalTriage.category,
      title: finalTriage.title,
      description: finalTriage.description,
      imageUrl: previewUrl,
      lat: userLocation.lat,
      lng: userLocation.lng,
      address:
        geocoded.address ||
        `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`,
      state: geocoded.state,
      district: geocoded.district,
      city: geocoded.city,
      severity: finalTriage.severity,
      severityLabel: finalTriage.severityLabel,
      confidence: aiResult?.confidence,
      detectedObject: aiResult?.detected_object,
      visualEvidence: aiResult?.visual_evidence,
      estimatedDimensions: finalTriage.estimatedDimensions,
      earlyFixCostInr: finalTriage.earlyFixCostInr,
      delayRiskCostInr: finalTriage.delayRiskCostInr,
      department: finalTriage.department,
      slaHours: finalTriage.slaHours,
      complaintBodyEn: finalTriage.complaintBodyEn,
      complaintBodyHi: finalTriage.complaintBodyHi,
    });
    resetCapture();
    setSubmittedRef(created.referenceId);
  };

  const handleMergeDuplicate = () => {
    if (!duplicateReport) return;
    mergeDuplicateReport(duplicateReport.id);
    const ref = duplicateReport.referenceId;
    resetCapture();
    setSubmittedRef(ref);
  };

  const resetCapture = () => {
    setPreviewUrl(null);
    setAiResult(null);
    setAiError(null);
    setManualCategory('');
    setUserConfirmedMedium(false);
    setDuplicateReport(null);
    setIsAnalyzing(false);
    setShowDossier(false);
  };

  return (
    <div className="space-y-5">
      {/* Smart-City Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2342] civic-cityscape-banner p-5 md:p-6">
        {/* Animated chart bars background */}
        <svg
          viewBox="0 0 800 140"
          className="absolute right-0 top-0 h-full w-auto opacity-[0.07] pointer-events-none"
          fill="#8855F5"
          aria-hidden="true"
        >
          <rect x="400" y="80"  width="22" height="60"  rx="2"/>
          <rect x="428" y="55"  width="22" height="85"  rx="2"/>
          <rect x="456" y="38"  width="22" height="102" rx="2"/>
          <rect x="484" y="20"  width="22" height="120" rx="2"/>
          <rect x="512" y="45"  width="22" height="95"  rx="2"/>
          <rect x="540" y="30"  width="22" height="110" rx="2"/>
          <rect x="568" y="62"  width="22" height="78"  rx="2"/>
          <rect x="596" y="48"  width="22" height="92"  rx="2"/>
          <rect x="624" y="22"  width="22" height="118" rx="2"/>
          <rect x="652" y="58"  width="22" height="82"  rx="2"/>
          <rect x="680" y="36"  width="22" height="104" rx="2"/>
          <rect x="708" y="68"  width="22" height="72"  rx="2"/>
          <rect x="736" y="44"  width="22" height="96"  rx="2"/>
          <rect x="764" y="52"  width="22" height="88"  rx="2"/>
        </svg>
        {/* Purple ambient glow */}
        <div className="absolute top-0 right-24 w-56 h-56 bg-[#8855F5]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#8855F5] bg-[#8855F5]/10 border border-[#8855F5]/30 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Smart-City Command Center
            </div>
            <h2 className="text-3xl font-black tracking-tight text-white leading-tight">
              AI Visual Triage
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Capture a hazard, let Gemini Vision verify what is in the frame, and route it to the right authority.
            </p>
          </div>
          {/* Live GPS indicator */}
          <div className="flex items-center gap-2 bg-[#121528]/80 border border-[#1E2342] px-3 py-2 rounded-xl backdrop-blur-sm text-xs shrink-0">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-300 font-mono tabular-nums font-medium">
              {userLocation.lat.toFixed(5)}° N,&nbsp;{userLocation.lng.toFixed(5)}° E
            </span>
          </div>
        </div>
      </div>

      {/* Submission Confirmation Banner */}
      {submittedRef && (
        <div className="bg-[#121528] border border-emerald-500/50 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-sm font-bold text-white tabular-nums">
                Report Submitted — Docket {submittedRef}
              </div>
              <div className="text-xs text-slate-400">
                Your report is now tracked on the Civic Wall and Live Map.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('wall')}
            className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white text-xs font-semibold px-4 py-2 rounded-xl"
          >
            View on Civic Wall
          </button>
        </div>
      )}

      {/* Two-Column Capture Layout (matches reference) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT: Photo Capture Panel */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`bg-[#121528] border rounded-2xl p-5 flex flex-col gap-5 transition-colors ${
            isDragging
              ? 'border-[#8855F5] bg-[#8855F5]/10'
              : 'border-[#1E2342] hover:border-[#8855F5]/40'
          }`}
        >
          {cameraActive ? (
            <div className="relative rounded-xl overflow-hidden bg-[#080A14] border border-[#1E2342] aspect-[4/3] flex items-center justify-center">
              <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
              <div className="absolute bottom-2 inset-x-0 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={captureFromVideo}
                  className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white text-xs font-semibold px-4 py-2 rounded-lg"
                >
                  Snap Photo
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="bg-[#0B0D19] border border-[#1E2342] text-slate-200 text-xs font-medium px-3 py-2 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-[#1E2342] hover:border-[#8855F5]/60 rounded-2xl py-10 px-6 text-center bg-[#0B0D19]/60 transition-colors flex flex-col items-center gap-4">
              {/* Purple camera ring icon */}
              <div className="relative w-16 h-16 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-[#8855F5]/40 border-dashed" />
                <div className="w-12 h-12 rounded-full bg-[#8855F5]/10 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-[#8855F5]" />
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200">Capture or upload a hazard photo</p>
                <p className="text-xs text-slate-500 mt-1">JPG / JPEG (≤ 800px)</p>
              </div>
              {cameraError && (
                <div className="text-[11px] text-amber-300 flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                  <VideoOff className="w-3.5 h-3.5 shrink-0" />
                  {cameraError}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={startCamera}
              className="w-full bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 text-white text-sm font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-opacity shadow-[0_4px_24px_rgba(136,85,245,0.3)]"
            >
              <Camera className="w-4 h-4" />
              Open Camera
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-[#0B0D19] hover:bg-[#1E2342]/60 border border-[#1E2342] text-slate-200 text-sm font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload hazard photo"
            />
          </div>
        </div>

        {/* RIGHT: Hazard Preview + AI Analysis stacked */}
        <div className="flex flex-col gap-4">
          {/* Hazard Image Preview */}
          <div className="bg-[#121528] border border-[#1E2342] rounded-2xl overflow-hidden relative">
            <div className="relative aspect-[16/10] flex items-center justify-center bg-[#0B0D19]">
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Captured hazard preview"
                    className="w-full h-full object-cover"
                  />
                  {isAnalyzing && (
                    <>
                      <div className="absolute inset-0 bg-[#080A14]/65 flex items-center justify-center">
                        <div className="bg-[#121528] border border-[#8855F5]/60 text-white px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2">
                          <RefreshCw className="w-3.5 h-3.5 text-[#8855F5] animate-spin" />
                          Analyzing with Gemini Vision...
                        </div>
                      </div>
                      <div className="civic-laser-line absolute top-4 inset-x-4 h-0.5 bg-[#8855F5]" />
                    </>
                  )}
                  {/* Expand + Delete controls overlay */}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEnlargeOpen(true)}
                      aria-label="Enlarge hazard photo"
                      className="p-1.5 rounded-lg bg-[#080A14]/80 border border-[#1E2342] text-slate-300 hover:text-white backdrop-blur-sm"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={resetCapture}
                      aria-label="Remove hazard photo"
                      className="p-1.5 rounded-lg bg-[#080A14]/80 border border-[#1E2342] text-slate-300 hover:text-rose-400 backdrop-blur-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center px-6 py-10 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-[#1E2342] flex items-center justify-center mx-auto">
                    <Camera className="w-5 h-5 text-slate-500" />
                  </div>
                  <p className="text-xs text-slate-500">Photo preview will appear here</p>
                </div>
              )}
            </div>
            {previewUrl && (
              <div className="px-4 py-2.5 border-t border-[#1E2342]">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full text-center text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors py-0.5"
                >
                  Replace Image
                </button>
              </div>
            )}
          </div>

          {/* AI Analysis Panel */}
          <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 flex flex-col gap-3 flex-1">
            {/* Header row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#8855F5]" />
                <span className="text-xs font-semibold text-[#8855F5] tracking-wide">AI Analysis</span>
              </div>
              {aiResult && (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border tabular-nums ${
                    isHighConfidence
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : isMediumConfidence
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {aiResult.confidence}% Confidence
                </span>
              )}
            </div>

            {isAnalyzing ? (
              <div className="space-y-2.5 py-2 flex-1">
                <div className="h-5 w-3/4 rounded-lg bg-[#1E2342] animate-pulse" />
                <div className="h-3 w-full rounded bg-[#1E2342]/70 animate-pulse" />
                <div className="h-3 w-5/6 rounded bg-[#1E2342]/70 animate-pulse" />
                <div className="flex gap-2 pt-1">
                  <div className="h-6 w-24 rounded-full bg-[#1E2342] animate-pulse" />
                  <div className="h-6 w-24 rounded-full bg-[#1E2342] animate-pulse" />
                  <div className="h-6 w-20 rounded-full bg-[#1E2342] animate-pulse" />
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-32 rounded-lg bg-[#0B0D19] animate-pulse" />
                  <div className="h-6 w-28 rounded-lg bg-[#0B0D19] animate-pulse" />
                </div>
              </div>
            ) : aiError ? (
              <div className="flex-1 space-y-3">
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-rose-300">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {aiError.errorCode === 'MISSING_API_KEY'
                      ? 'API Key Required'
                      : 'AI Analysis Unavailable'}
                  </div>
                  <p className="leading-relaxed">{aiError.message}</p>
                  {previewUrl && aiError.errorCode !== 'MISSING_API_KEY' && (
                    <button
                      type="button"
                      onClick={() => runAnalysis(previewUrl)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-100 text-[11px] font-semibold transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry AI Analysis
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                    Manual Category Selection
                  </label>
                  <select
                    aria-label="Select hazard category manually"
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value as IssueCategory | '')}
                    className="w-full text-xs bg-[#0B0D19] border border-[#1E2342] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#8855F5]/60"
                  >
                    <option value="">-- Choose category manually --</option>
                    {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : aiResult ? (
              <div className="space-y-3 flex-1">
                {isUncertainOrNonCivic ? (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-1">
                      <div className="font-bold text-amber-300">
                        Detected: {aiResult.detected_object}
                      </div>
                      <p className="leading-relaxed">
                        Unable to confidently identify a civic issue. Please upload a clearer photograph or select the issue category manually.
                      </p>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1.5">
                        Manual Override (Optional)
                      </label>
                      <select
                        aria-label="Select hazard category manually"
                        value={manualCategory}
                        onChange={(e) => setManualCategory(e.target.value as IssueCategory | '')}
                        className="w-full text-xs bg-[#0B0D19] border border-[#1E2342] rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#8855F5]/60"
                      >
                        <option value="">-- Keep abstained (do not submit) --</option>
                        {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((cat) => (
                          <option key={cat} value={cat}>
                            {CATEGORY_LABELS[cat]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Title + Description */}
                    <div>
                      <h3 className="font-bold text-base text-white leading-snug">
                        {aiResult.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2">
                        {aiResult.description}
                      </p>
                    </div>

                    {/* Inline category + priority chips */}
                    <div className="flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#8855F5]/15 border border-[#8855F5]/30 text-[#c4a7fa]">
                        {CATEGORY_LABELS[aiResult.category]}
                      </span>
                      {aiResult.detected_object && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                          {aiResult.detected_object}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          aiResult.priority === 'Critical'
                            ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                            : aiResult.priority === 'High'
                            ? 'bg-orange-500/15 border-orange-500/30 text-orange-300'
                            : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                        }`}
                      >
                        {aiResult.priority === 'Critical' || aiResult.priority === 'High'
                          ? '▲'
                          : '●'}{' '}
                        {aiResult.priority} Priority
                      </span>
                    </div>

                    {/* Dimension + Location chips */}
                    {(aiResult.estimatedDimensions || geocoded.address) && (
                      <div className="flex flex-wrap gap-2 text-[11px]">
                        {aiResult.estimatedDimensions && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-300">
                            <Ruler className="w-3 h-3 text-[#8855F5]" />
                            {aiResult.estimatedDimensions}
                          </span>
                        )}
                        {geocoded.address && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-300 max-w-[180px] truncate">
                            <MapPin className="w-3 h-3 text-[#8855F5] shrink-0" />
                            <span className="truncate">{geocoded.address}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-400">
                          <Clock className="w-3 h-3" />
                          Just now
                        </span>
                      </div>
                    )}

                    {isMediumConfidence && !manualCategory && (
                      <label className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={userConfirmedMedium}
                          onChange={(e) => setUserConfirmedMedium(e.target.checked)}
                          className="mt-0.5 accent-[#8855F5]"
                        />
                        <span>
                          Possible detection ({aiResult.confidence}%). Confirm this category before submitting.
                        </span>
                      </label>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center text-xs text-slate-400 py-4 space-y-1.5">
                <p className="font-medium text-slate-300">Awaiting hazard photo</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Upload or capture a photo. Gemini Vision will classify it, score confidence, and route it to the right municipal authority.
                </p>
              </div>
            )}

            {/* Submit button always at bottom */}
            <button
              type="button"
              disabled={!canProceedToSubmit}
              onClick={() => setShowDossier(true)}
              className="w-full mt-auto bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 disabled:opacity-35 text-white text-sm font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-opacity shadow-[0_4px_24px_rgba(136,85,245,0.3)]"
            >
              <Send className="w-4 h-4" />
              Submit to Municipal Authority
            </button>
          </div>
        </div>
      </div>

      {/* Duplicate Hazard Merger Banner */}
      {duplicateReport && !isAnalyzing && (
        <div className="bg-[#121528] border border-amber-500/50 rounded-2xl p-4 space-y-3">
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-semibold text-sm text-white tabular-nums">
                Duplicate Hazard Detected Nearby ({duplicateReport.distanceMeters}m away)
              </h3>
              <p className="text-xs text-slate-300 tabular-nums">
                Existing open report <strong className="text-white">{duplicateReport.referenceId}</strong>:{' '}
                {duplicateReport.title} ({duplicateReport.boostCount} citizens backed).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleMergeDuplicate}
              className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white font-semibold px-4 py-2 rounded-xl flex items-center gap-2 text-xs"
            >
              <GitMerge className="w-4 h-4" />
              Merge &amp; Boost Priority (+1 Citizen)
            </button>
            <button
              type="button"
              onClick={() => {
                setDuplicateReport(null);
                setShowDossier(true);
              }}
              className="bg-[#0B0D19] border border-[#1E2342] text-slate-300 font-medium px-4 py-2 rounded-xl text-xs"
            >
              File Separately Anyway
            </button>
          </div>
        </div>
      )}

      {/* Full Official Civic Escalation Dossier */}
      {effectiveTriage && !isAnalyzing && showDossier && !duplicateReport && (
        <ComplaintDossier
          triage={effectiveTriage}
          referenceId={draftRefId}
          geocoded={geocoded}
          lat={userLocation.lat}
          lng={userLocation.lng}
          onPublish={handlePublish}
          onReset={resetCapture}
        />
      )}

      {/* Enlarge Image Modal */}
      {enlargeOpen && previewUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#080A14]/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEnlargeOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full bg-[#121528] border border-[#1E2342] rounded-2xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEnlargeOpen(false)}
              aria-label="Close enlarged preview"
              className="absolute top-4 right-4 p-2 rounded-xl bg-[#0B0D19] border border-[#1E2342] text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={previewUrl}
              alt="Enlarged hazard preview"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
