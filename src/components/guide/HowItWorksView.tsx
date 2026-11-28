'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  GitBranch,
  GitMerge,
  Lock,
  Mail,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import type { NavTab } from '@/types/civic';

interface TimelineStage {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  input: string;
  process: string;
  output: string;
  exampleTitle: string;
  exampleMetrics: string;
  ctaLabel: string;
  targetTab: NavTab;
}

const STAGES: TimelineStage[] = [
  {
    id: 'capture',
    code: '01',
    title: 'Capture a civic issue',
    subtitle: 'Camera / Drag & Drop + GPS',
    icon: Camera,
    input: 'Compressed ~800px JPEG + live browser GPS coordinates',
    process: 'Client-side Canvas compression preserves evidence while stripping bloat.',
    output: 'Tamper-evident photo payload paired with Nominatim street address.',
    exampleTitle: 'Roadway Pothole on Bhopal–Indore Road',
    exampleMetrics: '23.0769° N, 76.8512° E · Kothri Kalan, Sehore',
    ctaLabel: 'Open Capture',
    targetTab: 'capture',
  },
  {
    id: 'analyze',
    code: '02',
    title: 'AI identifies and analyzes',
    subtitle: 'Gemini Vision + ₹ Cost Model',
    icon: Sparkles,
    input: 'Hazard image + local reverse-geocoded metadata',
    process:
      'Gemini Vision classifies category, estimates physical dimensions, and calculates early-fix vs. delayed-damage ₹ costs.',
    output: 'Structured triage card with severity, dimensions, and bilingual EN/HI notice.',
    exampleTitle: 'Waterlogging & Blocked Drain',
    exampleMetrics: '15m × 5m · Depth ~22cm · Early ₹4,800 vs Delay ₹1,20,000',
    ctaLabel: 'Try AI Triage',
    targetTab: 'capture',
  },
  {
    id: 'route',
    code: '03',
    title: 'Routed to authority',
    subtitle: '100m Deduplication + Directory',
    icon: GitMerge,
    input: 'Category + GPS (lat, lng) + state/district metadata',
    process:
      'Runs 100m Haversine deduplication and maps jurisdiction to verified municipal mailboxes & helplines.',
    output: 'Pre-filled mailto: dispatch, .txt CPGRAMS brief, and nodal officer routing.',
    exampleTitle: 'MP CM Helpline 181 / BBMP Sahaya',
    exampleMetrics: 'Distance <= 100m merges (+1 Citizen) · > 100m opens new docket',
    ctaLabel: 'View Live Map',
    targetTab: 'map',
  },
  {
    id: 'track',
    code: '04',
    title: 'Track resolution',
    subtitle: 'Live SLA Countdown + RTI',
    icon: Clock,
    input: 'Creation timestamp + statutory SLA (12h–72h)',
    process:
      'Derives live remaining hours; breached SLAs flip to Critical/Overdue and unlock RTI escalation.',
    output: 'Real-time Civic Wall status badge + Municipal Commissioner RTI letter.',
    exampleTitle: 'Link Road Waste Mound (Bhopal)',
    exampleMetrics: '24h SLA breached -> RTI Inquiry unlocked',
    ctaLabel: 'Open Civic Wall',
    targetTab: 'wall',
  },
  {
    id: 'verify',
    code: '05',
    title: 'Verify the fix',
    subtitle: 'Before/After Dual-Image AI',
    icon: CheckCircle2,
    input: 'Original Before photo + newly captured After photo',
    process:
      'Dual-image AI verifies physical restoration and clears hazard status.',
    output: 'Pin turns Emerald (Verified Fixed) and +50 XP is awarded to Profile.',
    exampleTitle: 'Dadar East Streetlight (Mumbai)',
    exampleMetrics: '96% AI confidence · Status -> Verified Fixed · +50 XP',
    ctaLabel: 'Inspect Resolved Feed',
    targetTab: 'wall',
  },
];

export function HowItWorksView() {
  const { setActiveTab } = useCivic();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeStage = STAGES[selectedIndex];

  return (
    <div className="space-y-6 civic-fade-in">
      <div className="civic-cityscape-banner rounded-2xl p-5 border border-[#1E2342] relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-[0.07] pointer-events-none" aria-hidden="true">
          <svg viewBox="0 0 300 72" fill="#8855F5" xmlns="http://www.w3.org/2000/svg" className="h-24">
            <rect x="0"   y="30" width="16" height="42" rx="1"/><rect x="18"  y="12" width="8"  height="60" rx="1"/>
            <rect x="28"  y="40" width="14" height="32" rx="1"/><rect x="44"  y="20" width="10" height="52" rx="1"/>
            <rect x="56"  y="34" width="18" height="38" rx="1"/><rect x="76"  y="50" width="14" height="22" rx="1"/>
            <rect x="92"  y="22" width="8"  height="50" rx="1"/><rect x="102" y="38" width="16" height="34" rx="1"/>
            <rect x="200" y="18" width="12" height="54" rx="1"/><rect x="214" y="34" width="18" height="38" rx="1"/>
            <rect x="234" y="8"  width="6"  height="64" rx="1"/><rect x="242" y="28" width="14" height="44" rx="1"/>
            <rect x="258" y="44" width="16" height="28" rx="1"/><rect x="276" y="20" width="10" height="52" rx="1"/>
            <rect x="288" y="38" width="12" height="34" rx="1"/>
          </svg>
        </div>
        <div className="relative z-10">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#8855F5] mb-1">
            Accountability Pipeline
          </p>
          <h2 className="text-2xl font-black tracking-tight text-white">
            How CivicSnap Works
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Select any stage in the 5-step timeline to inspect system inputs, verification logic, and live outputs.
          </p>
        </div>
      </div>

      {/* 5-Step Interactive Visual Timeline */}
      <section className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 md:p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#8855F5]/20 to-[#4556E8]/20 border-[#8855F5] shadow-[0_0_20px_rgba(136,85,245,0.2)]'
                    : 'bg-[#0B0D19] border-[#1E2342] hover:border-[#8855F5]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wider tabular-nums ${
                      isSelected ? 'text-[#8855F5]' : 'text-slate-500'
                    }`}
                  >
                    Step {stage.code}
                  </span>
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected ? 'text-[#8855F5]' : 'text-slate-400'
                    }`}
                  />
                </div>
                <div className="text-xs font-bold text-white leading-snug">
                  {stage.title}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{stage.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Synchronized Live Stage Inspector */}
        <div className="border-t border-[#1E2342] pt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8855F5] tabular-nums">
                Live Stage Inspector · Step {activeStage.code}
              </span>
              <h3 className="text-base font-bold tracking-tight text-white">
                {activeStage.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab(activeStage.targetTab)}
              className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white text-xs font-semibold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5"
            >
              {activeStage.ctaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                System Input
              </div>
              <p className="text-slate-200 leading-relaxed">{activeStage.input}</p>
            </div>
            <div className="p-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Processing Step
              </div>
              <p className="text-slate-200 leading-relaxed">{activeStage.process}</p>
            </div>
            <div className="p-3 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Verifiable Output
              </div>
              <p className="text-slate-200 leading-relaxed">{activeStage.output}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-[#1E2342] bg-[#0B0D19] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Example Trace
              </span>
              <span className="font-semibold text-white">{activeStage.exampleTitle}</span>
            </div>
            <span className="font-mono text-[11px] text-[#a985ff] tabular-nums">
              {activeStage.exampleMetrics}
            </span>
          </div>
        </div>
      </section>

      {/* Decision Branches */}
      <section className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 md:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[#8855F5]" />
          <h3 className="text-base font-bold tracking-tight text-white">
            System Decision Branches
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8855F5]">
              Proximity Branch · Haversine Check
            </div>
            <p className="text-slate-300">
              <strong className="text-white">Within 100m &amp; same category:</strong> Merges into existing open dossier (+1 citizen priority boost).
            </p>
            <p className="text-slate-400">
              <strong className="text-slate-200">Beyond 100m:</strong> Opens a new tracked dossier with an independent SLA countdown.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[#1E2342] bg-[#0B0D19] space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              Resolution Branch · Before / After Proof
            </div>
            <p className="text-slate-300">
              <strong className="text-white">After photo uploaded:</strong> Dual-image AI verifies physical repair.
            </p>
            <p className="text-slate-400">
              <strong className="text-emerald-300">Verified fix:</strong> Pin turns Emerald and +50 XP is logged to your Profile.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy & Technical Specs */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Lock className="w-4 h-4 text-[#8855F5]" />
            Local-Only Persistence
          </div>
          <p className="text-slate-400 leading-relaxed">
            Reports, ward identity, and XP ledger persist locally in browser storage with zero external tracking.
          </p>
        </div>

        <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Mail className="w-4 h-4 text-[#8855F5]" />
            Direct Mailto &amp; CPGRAMS Briefs
          </div>
          <p className="text-slate-400 leading-relaxed">
            Pre-filled bilingual complaints dispatch directly from your email client or export as .txt briefs.
          </p>
        </div>

        <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <Camera className="w-4 h-4 text-[#8855F5]" />
            Client-Side Compression
          </div>
          <p className="text-slate-400 leading-relaxed">
            Images resize to max 800px JPEG client-side before AI inspection or storage.
          </p>
        </div>

        <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            Zero-Login Emergency SOS
          </div>
          <p className="text-slate-400 leading-relaxed">
            Capture and Emergency SOS (112, 101, 1091 + live GPS beacons) remain accessible without sign-in.
          </p>
        </div>
      </section>
    </div>
  );
}
