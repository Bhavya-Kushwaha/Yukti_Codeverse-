'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowRight, Filter, MapPin, X } from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import type { CivicReport, IssueCategory, ReportStatus } from '@/types/civic';
import { CATEGORY_LABELS } from '@/lib/seedData';
import { formatDistance } from '@/lib/geo';

const LeafletCanvas = dynamic(() => import('./LeafletCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[440px] md:h-[520px] rounded-xl bg-[#0B0D19] border border-[#1E2342] flex items-center justify-center text-xs text-slate-400">
      Loading interactive map...
    </div>
  ),
});

export function MapView() {
  const { reports, userLocation, setActiveTab } = useCivic();
  const [selected, setSelected] = useState<CivicReport | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all');

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      return true;
    });
  }, [reports, categoryFilter, statusFilter]);

  return (
    <div className="space-y-4 civic-fade-in">
      {/* Map Page Header */}
      <div className="civic-cityscape-banner rounded-2xl p-5 border border-[#1E2342] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" aria-hidden="true">
          <svg viewBox="0 0 400 72" fill="#8855F5" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <rect x="0"   y="40" width="18" height="32" rx="1"/><rect x="20"  y="28" width="12" height="44" rx="1"/>
            <rect x="34"  y="44" width="20" height="28" rx="1"/><rect x="56"  y="20" width="10" height="52" rx="1"/>
            <rect x="68"  y="36" width="16" height="36" rx="1"/><rect x="86"  y="52" width="22" height="20" rx="1"/>
            <rect x="110" y="30" width="12" height="42" rx="1"/><rect x="124" y="16" width="6"  height="56" rx="1"/>
            <rect x="132" y="44" width="18" height="28" rx="1"/><rect x="152" y="32" width="14" height="40" rx="1"/>
            <rect x="168" y="22" width="8"  height="50" rx="1"/><rect x="178" y="40" width="20" height="32" rx="1"/>
            <rect x="300" y="24" width="10" height="48" rx="1"/><rect x="312" y="36" width="22" height="36" rx="1"/>
            <rect x="336" y="16" width="8"  height="56" rx="1"/><rect x="346" y="44" width="16" height="28" rx="1"/>
            <rect x="364" y="30" width="12" height="42" rx="1"/><rect x="378" y="52" width="22" height="20" rx="1"/>
          </svg>
        </div>
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#8855F5] mb-1">
              Geospatial Command
            </p>
            <h2 className="text-2xl font-black tracking-tight text-white">
              Live Hazard Map
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select any pin to inspect SLA status and cost-of-delay.
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-300 bg-[#121528]/80 border border-[#1E2342] px-4 py-2.5 rounded-xl backdrop-blur-sm">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.6)]" />
              Active
            </span>
            <span className="text-[#1E2342]">|</span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]" />
              Overdue
            </span>
            <span className="text-[#1E2342]">|</span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
              Fixed
            </span>
          </div>
        </div>
      </div>

      {/* Category & Status Filters */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-3 flex flex-wrap items-center gap-2.5">
        <Filter className="w-4 h-4 text-slate-400 shrink-0" />
        <select
          aria-label="Filter map by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
          className="text-xs font-medium bg-[#0B0D19] border border-[#1E2342] rounded-xl px-3 py-2 text-slate-200"
        >
          <option value="all">All Categories</option>
          {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter map by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'all')}
          className="text-xs font-medium bg-[#0B0D19] border border-[#1E2342] rounded-xl px-3 py-2 text-slate-200"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="overdue">Overdue</option>
          <option value="resolved">Verified Fixed</option>
        </select>

        <span className="text-xs text-slate-400 ml-auto tabular-nums">
          {filtered.length} pin{filtered.length === 1 ? '' : 's'} shown
        </span>
      </div>

      <div className="relative bg-[#121528] border border-[#1E2342] rounded-2xl p-2.5">
        <LeafletCanvas
          reports={filtered}
          center={userLocation}
          onSelectReport={(r) => setSelected(r)}
        />

        {selected && (
          <div className="mt-3 p-4 rounded-xl bg-[#0B0D19] border border-[#1E2342] flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#8855F5]/15 border border-[#8855F5]/40 text-[#a985ff]">
                  {CATEGORY_LABELS[selected.category]}
                </span>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {selected.referenceId}
                </span>
              </div>
              <h3 className="font-bold text-base tracking-tight text-white truncate">
                {selected.title}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 tabular-nums">
                <MapPin className="w-3.5 h-3.5 text-[#8855F5] shrink-0" />
                <span className="truncate">{selected.address}</span>
                <span>·</span>
                <span className="shrink-0">{formatDistance(selected.distanceMeters)}</span>
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('wall')}
                className="pt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#8855F5] hover:underline"
              >
                Open on Civic Wall <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close summary"
              className="p-1.5 rounded-lg hover:bg-[#1E2342] text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
