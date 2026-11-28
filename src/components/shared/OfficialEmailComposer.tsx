'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Mail } from 'lucide-react';
import type { IssueCategory } from '@/types/civic';
import { lookupAuthority, type RegionInput } from '@/lib/authorityDirectory';
import { CATEGORY_LABELS } from '@/lib/seedData';

interface OfficialEmailComposerProps {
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

export function OfficialEmailComposer({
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
}: OfficialEmailComposerProps) {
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
