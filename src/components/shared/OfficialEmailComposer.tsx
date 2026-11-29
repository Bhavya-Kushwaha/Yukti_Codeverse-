'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Building2, Check, Copy, Download, ExternalLink, Mail, MapPin, X } from 'lucide-react';
import type { IssueCategory } from '@/types/civic';
import { lookupAuthority, type RegionInput } from '@/lib/authorityDirectory';
import { CATEGORY_LABELS } from '@/lib/seedData';

export interface OfficialEmailComposerProps {
  referenceId: string;
  category: IssueCategory;
  severityLabel: string;
  title: string;
  address: string;
  region?: RegionInput;
  lat: number;
  lng: number;
  estimatedDimensions: string;
  delayRiskCostInr: string;
  slaHours: number;
  complaintBodyEn: string;
  complaintBodyHi: string;
}

function useOfficialEmailData(props: OfficialEmailComposerProps) {
  const {
    referenceId,
    category,
    severityLabel,
    title,
    address,
    region,
    lat,
    lng,
    estimatedDimensions,
    delayRiskCostInr,
    slaHours,
    complaintBodyEn,
    complaintBodyHi,
  } = props;

  const authority = useMemo(
    () => lookupAuthority(region ?? {}, category),
    [region, category]
  );

  const [recipient, setRecipient] = useState(authority.email);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRecipient(authority.email);
  }, [authority.email]);

  const categoryLabel = CATEGORY_LABELS[category];
  const mapsUrl = `https://maps.google.com/?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
  const subject = `[URGENT CIVIC HAZARD - ${referenceId}] ${severityLabel} ${categoryLabel} at ${address} (SLA: ${slaHours}h)`;

  const body = useMemo(() => {
    return `To: ${authority.designation}
Department: ${authority.department}
Jurisdiction: ${authority.jurisdiction}
Official Portal: ${authority.portalName} (${authority.portalUrl})
Reference ID: ${referenceId}

Respected Sir/Madam,

I am writing to formally report a ${severityLabel.toUpperCase()} civic hazard requiring urgent intervention under the statutory ${slaHours}-hour SLA:

• Issue: ${title} (${categoryLabel})
• Street Address: ${address}
• Exact GPS Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}
• Google Maps Pin: ${mapsUrl}
• Estimated Hazard Dimensions: ${estimatedDimensions}
• Public Safety & Delayed-Repair Cost Impact: ${delayRiskCostInr}

--- FORMAL NOTICE (ENGLISH) ---
${complaintBodyEn}

--- औपचारिक शिकायत (हिन्दी) ---
${complaintBodyHi}

Kindly acknowledge this grievance with a docket number and share an Action-Taken Report within ${slaHours} hours. Photo evidence is archived under Reference ID ${referenceId}.

Sincerely,
Concerned Citizen (via CivicSnap Accountability Network)`;
  }, [
    authority,
    referenceId,
    severityLabel,
    slaHours,
    title,
    categoryLabel,
    address,
    lat,
    lng,
    mapsUrl,
    estimatedDimensions,
    delayRiskCostInr,
    complaintBodyEn,
    complaintBodyHi,
  ]);

  const mailtoHref = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${recipient}\nSubject: ${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadTxt = () => {
    const content = `CIVICSNAP OFFICIAL EVIDENCE BRIEF\nTo: ${recipient}\nSubject: ${subject}\n\n${body}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CivicSnap-${referenceId}-Brief.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return {
    authority,
    recipient,
    setRecipient,
    copied,
    mapsUrl,
    subject,
    body,
    mailtoHref,
    handleCopy,
    handleDownloadTxt,
  };
}

export function OfficialEmailComposer(props: OfficialEmailComposerProps) {
  const { referenceId } = props;
  const {
    recipient,
    setRecipient,
    copied,
    subject,
    body,
    mailtoHref,
    handleCopy,
    handleDownloadTxt,
  } = useOfficialEmailData(props);

  return (
    <div className="rounded-xl border border-[#1E2342] bg-[#0B0D19] p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Mail className="w-4 h-4 text-[#8855F5]" />
          Automated Formal Complaint Email
        </span>
        <span className="text-[11px] font-mono font-medium text-slate-400 tabular-nums">
          {referenceId}
        </span>
      </div>

      <div className="space-y-2 text-xs">
        <div>
          <label className="block font-medium text-slate-400 mb-1">
            To (Verified Authority Mailbox)
          </label>
          <input
            type="email"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-[#1E2342] bg-[#121528] text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
          />
        </div>

        <div>
          <div className="font-medium text-slate-400 mb-0.5">Subject</div>
          <div className="px-3 py-1.5 rounded-lg border border-[#1E2342] bg-[#121528] text-slate-200 font-medium tabular-nums">
            {subject}
          </div>
        </div>

        <div>
          <div className="font-medium text-slate-400 mb-0.5">Bilingual Notice Body</div>
          <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap font-sans text-[11px] leading-relaxed px-3 py-2 rounded-lg border border-[#1E2342] bg-[#121528] text-slate-300">
            {body}
          </pre>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href={mailtoHref}
          className="flex-1 min-w-[160px] bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 text-white text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-opacity"
        >
          <Mail className="w-4 h-4" />
          Open in Email App (mailto:)
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="bg-[#121528] hover:bg-[#1E2342]/60 border border-[#1E2342] text-slate-200 text-xs font-medium py-2 px-3 rounded-xl flex items-center gap-1.5 transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied' : 'Copy Full Email'}
        </button>
        <button
          type="button"
          onClick={handleDownloadTxt}
          className="bg-[#121528] hover:bg-[#1E2342]/60 border border-[#1E2342] text-slate-200 text-xs font-medium py-2 px-3 rounded-xl flex items-center gap-1.5 transition-colors"
        >
          <Download className="w-4 h-4" />
          Download Brief (.txt)
        </button>
      </div>
    </div>
  );
}

interface OfficialEmailModalProps extends OfficialEmailComposerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OfficialEmailModal({
  isOpen,
  onClose,
  ...composerProps
}: OfficialEmailModalProps) {
  const { referenceId, lat, lng, complaintBodyEn, complaintBodyHi } = composerProps;
  const {
    authority,
    recipient,
    setRecipient,
    copied,
    mapsUrl,
    subject,
    body,
    mailtoHref,
    handleCopy,
    handleDownloadTxt,
  } = useOfficialEmailData(composerProps);

  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const recipientInputId = useId();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    // Focus close button for immediate keyboard accessibility
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-[#080A14]/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[calc(100vw-32px)] max-w-[760px] max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl border border-[#1E2342] bg-[#121528] shadow-[0_0_50px_rgba(136,85,245,0.22)]">
        {/* Header */}
        <header className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-[#1E2342] bg-[#0B0D19]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#8855F5]/15 border border-[#8855F5]/40 flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-[#8855F5]" />
            </div>
            <div className="min-w-0">
              <h3
                id={titleId}
                className="font-bold text-sm sm:text-base tracking-tight text-white truncate"
              >
                Official Complaint Email
              </h3>
              <p className="text-[11px] font-mono text-slate-400 tabular-nums">
                Reference ID: {referenceId}
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close email composer"
            className="p-2 rounded-xl bg-[#121528] border border-[#1E2342] text-slate-300 hover:text-white hover:border-[#8855F5]/60 focus:outline-none focus:ring-2 focus:ring-[#8855F5] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4">
          {/* Recipient */}
          <div>
            <label
              htmlFor={recipientInputId}
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
            >
              To (Verified Authority Mailbox)
            </label>
            <input
              id={recipientInputId}
              type="email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
            />
          </div>

          {/* Subject */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Subject
            </div>
            <div className="px-3.5 py-2.5 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-slate-200 text-xs sm:text-sm font-medium tabular-nums break-words">
              {subject}
            </div>
          </div>

          {/* Jurisdiction, Department & GPS Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8855F5] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Jurisdiction &amp; Department
              </div>
              <div className="font-semibold text-white">{authority.department}</div>
              <div className="text-slate-400">{authority.jurisdiction}</div>
            </div>

            <div className="p-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8855F5] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                GPS Coordinates &amp; Map Pin
              </div>
              <div className="font-mono text-slate-200 tabular-nums">
                {lat.toFixed(5)}, {lng.toFixed(5)}
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#8855F5] hover:underline font-medium"
              >
                Open Google Maps Pin
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Bilingual Complaint Body (English + Hindi) */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Complete Bilingual Complaint Body (English &amp; हिन्दी)
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Formal Notice (English)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{complaintBodyEn}</p>
              </div>
              <div className="p-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  औपचारिक शिकायत (हिन्दी)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{complaintBodyHi}</p>
              </div>
            </div>

            <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed px-3.5 py-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-slate-300">
              {body}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <footer className="shrink-0 px-5 py-3.5 border-t border-[#1E2342] bg-[#0B0D19] flex flex-wrap items-center gap-2">
          <a
            href={mailtoHref}
            className="flex-1 min-w-[180px] bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-opacity"
          >
            <Mail className="w-4 h-4" />
            Open in Email App
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="bg-[#121528] hover:bg-[#1E2342]/60 border border-[#1E2342] text-slate-200 text-xs font-medium py-2.5 px-3.5 rounded-xl flex items-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Full Email'}
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="bg-[#121528] hover:bg-[#1E2342]/60 border border-[#1E2342] text-slate-200 text-xs font-medium py-2.5 px-3.5 rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Brief (.txt)
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
