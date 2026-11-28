'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  IndianRupee,
  Landmark,
  Mail,
  PhoneCall,
  Ruler,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import type { IssueCategory } from '@/types/civic';
import { CATEGORY_LABELS } from '@/lib/seedData';
import { HAZARD_TEMPLATES } from '@/lib/hazardTemplates';
import { lookupAuthority } from '@/lib/authorityDirectory';
import type { GeocodedLocation } from '@/lib/geo';
import { OfficialEmailComposer } from '@/components/shared/OfficialEmailComposer';

export interface TriageResult {
  category: IssueCategory;
  title: string;
  description: string;
  severity: 1 | 2 | 3 | 4 | 5;
  severityLabel: string;
  estimatedDimensions: string;
  earlyFixCostInr: string;
  delayRiskCostInr: string;
  department: string;
  slaHours: number;
  complaintBodyEn: string;
  complaintBodyHi: string;
  source?: 'gemini' | 'fallback';
}

interface ComplaintDossierProps {
  triage: TriageResult;
  referenceId: string;
  geocoded: GeocodedLocation;
  lat: number;
  lng: number;
  onPublish: (finalTriage: TriageResult) => void;
  onReset: () => void;
}

export function ComplaintDossier({
  triage,
  referenceId,
  geocoded,
  lat,
  lng,
  onPublish,
  onReset,
}: ComplaintDossierProps) {
  const [activeTriage, setActiveTriage] = useState<TriageResult>(triage);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const authority = useMemo(
    () =>
      lookupAuthority(
        {
          state: geocoded.state,
          district: geocoded.district,
          city: geocoded.city,
          suburb: geocoded.suburb,
        },
        activeTriage.category
      ),
    [geocoded, activeTriage.category]
  );

  const handleCategoryChange = (nextCategory: IssueCategory) => {
    if (nextCategory === triage.category) {
      setActiveTriage(triage);
      return;
    }
    const tpl = HAZARD_TEMPLATES[nextCategory];
    const nextAuth = lookupAuthority(
      {
        state: geocoded.state,
        district: geocoded.district,
        city: geocoded.city,
        suburb: geocoded.suburb,
      },
      nextCategory
    );
    setActiveTriage({
      ...tpl,
      department: nextAuth.department,
      slaHours: nextAuth.defaultSlaHours,
      source: activeTriage.source,
    });
  };

  const handleCopyAuthorityEmail = async () => {
    try {
      await navigator.clipboard.writeText(authority.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const severityDotColor =
    activeTriage.severity >= 5
      ? 'bg-rose-500'
      : activeTriage.severity >= 4
      ? 'bg-amber-400'
      : 'bg-slate-400';

  return (
    <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-5 space-y-5 shadow-[0_0_30px_rgba(136,85,245,0.08)]">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#1E2342] pb-3.5">
        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8855F5]">
            Official Civic Escalation Dossier
          </span>
          <h3 className="text-lg font-bold tracking-tight text-white">
            {activeTriage.title}
          </h3>
        </div>
        <span className="text-xs font-mono font-medium tabular-nums px-2.5 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-300">
          {referenceId}
        </span>
      </div>

      {/* STEP 1 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            01 · AI Triage &amp; Evidence
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg border border-[#1E2342] bg-[#0B0D19] text-slate-200 tabular-nums">
            <span className={`w-1.5 h-1.5 rounded-full ${severityDotColor}`} />
            Severity {activeTriage.severity}/5 · {activeTriage.severityLabel}
          </span>
        </div>

        <p className="text-sm text-slate-300">{activeTriage.description}</p>

        <div className="flex flex-wrap items-center gap-3 bg-[#0B0D19] border border-[#1E2342] rounded-xl p-3">
          <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-[#8855F5]" />
            Category
          </label>
          <select
            aria-label="Override hazard category"
            value={activeTriage.category}
            onChange={(e) => handleCategoryChange(e.target.value as IssueCategory)}
            className="text-xs font-medium bg-[#121528] border border-[#1E2342] rounded-lg px-2.5 py-1.5 text-white"
          >
            {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-400 font-mono tabular-nums truncate">
            {lat.toFixed(5)}, {lng.toFixed(5)} · {geocoded.address}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#0B0D19] border border-[#1E2342] flex items-start gap-2.5">
            <Ruler className="w-4 h-4 text-[#8855F5] mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Dimensions
              </div>
              <div className="font-semibold text-white tabular-nums mt-0.5">
                {activeTriage.estimatedDimensions}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0D19] border border-[#1E2342] flex items-start gap-2.5">
            <IndianRupee className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Early vs Delayed
              </div>
              <div className="font-semibold text-emerald-400 tabular-nums mt-0.5">
                {activeTriage.earlyFixCostInr} vs{' '}
                <span className="text-rose-400">{activeTriage.delayRiskCostInr}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#0B0D19] border border-[#1E2342] flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Statutory SLA
              </div>
              <div className="font-semibold text-white tabular-nums mt-0.5">
                {authority.defaultSlaHours} hours
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 2 */}
      <section className="space-y-3 pt-4 border-t border-[#1E2342]">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
          02 · Verified Authority Routing
        </span>

        <div className="rounded-xl border border-[#8855F5]/30 bg-[#0B0D19] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8855F5]">
              Jurisdiction: {authority.jurisdiction}
            </span>
            <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5 tabular-nums">
              <PhoneCall className="w-4 h-4 text-[#8855F5]" />
              Helpline: {authority.helpline}
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div className="text-xs space-y-0.5">
              <div className="font-semibold text-white">{authority.department}</div>
              <div className="text-slate-400">
                Nodal Officer: <strong className="text-slate-200">{authority.designation}</strong>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <a
              href={authority.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#8855F5] hover:underline"
            >
              <Landmark className="w-4 h-4" />
              {authority.portalName}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <div className="flex items-center gap-2">
              <a
                href={`mailto:${authority.email}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#121528] border border-[#1E2342] font-medium text-slate-200 hover:border-[#8855F5]"
              >
                <Mail className="w-3.5 h-3.5 text-[#8855F5]" />
                {authority.email}
              </a>
              <button
                type="button"
                onClick={handleCopyAuthorityEmail}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#121528] border border-[#1E2342] font-medium text-slate-300"
              >
                {copiedEmail ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedEmail ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        <OfficialEmailComposer
          referenceId={referenceId}
          category={activeTriage.category}
          severityLabel={activeTriage.severityLabel}
          title={activeTriage.title}
          address={geocoded.address}
          region={{
            state: geocoded.state,
            district: geocoded.district,
            city: geocoded.city,
            suburb: geocoded.suburb,
          }}
          lat={lat}
          lng={lng}
          estimatedDimensions={activeTriage.estimatedDimensions}
          delayRiskCostInr={activeTriage.delayRiskCostInr}
          slaHours={authority.defaultSlaHours}
          complaintBodyEn={activeTriage.complaintBodyEn}
          complaintBodyHi={activeTriage.complaintBodyHi}
        />
      </section>

      {/* STEP 3 */}
      <section className="space-y-3 pt-4 border-t border-[#1E2342]">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
          03 · Community Accountability Broadcast
        </span>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              onPublish({
                ...activeTriage,
                department: authority.department,
                slaHours: authority.defaultSlaHours,
              })
            }
            className="flex-1 min-w-[200px] bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 text-white font-semibold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-opacity tabular-nums"
          >
            <Send className="w-4 h-4" />
            File &amp; Publish to Civic Wall (+25 XP)
          </button>
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2.5 rounded-xl border border-[#1E2342] text-slate-300 text-sm font-medium hover:bg-[#1E2342]/40 transition-colors flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 text-slate-400" />
            Retake
          </button>
        </div>
      </section>
    </div>
  );
}
