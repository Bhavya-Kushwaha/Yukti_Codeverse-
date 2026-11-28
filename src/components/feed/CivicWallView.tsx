'use client';

import React, { useMemo, useState } from 'react';
import { Filter, LogIn, RefreshCw, Search } from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import type { IssueCategory, ReportStatus } from '@/types/civic';
import { CATEGORY_LABELS } from '@/lib/seedData';
import { ReportCard } from './ReportCard';

export function CivicWallView() {
  const { reports, userProfile, guestMode, exitGuestMode } = useCivic();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all');
  const [nearbyOnly, setNearbyOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (nearbyOnly && r.distanceMeters > 500) return false;
      if (q) {
        const hay = `${r.title} ${r.description} ${r.address} ${r.referenceId} ${r.authorHandle} ${r.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, searchQuery, categoryFilter, statusFilter, nearbyOnly]);

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setNearbyOnly(false);
  };

  return (
    <div className="space-y-5 civic-fade-in">
      {/* Page Header */}
      <div className="civic-cityscape-banner rounded-2xl p-5 relative overflow-hidden border border-[#1E2342]">
        {/* Decorative cityscape SVG */}
        <svg viewBox="0 0 400 72" fill="none" xmlns="http://www.w3.org/2000/svg"
          className="absolute right-0 bottom-0 h-full opacity-10 pointer-events-none" aria-hidden="true">
          <rect x="300" y="30" width="20" height="42" fill="#8855F5" rx="1"/>
          <rect x="308" y="16" width="4" height="56" fill="#8855F5" rx="1"/>
          <rect x="324" y="40" width="16" height="32" fill="#4556E8" rx="1"/>
          <rect x="342" y="22" width="10" height="50" fill="#8855F5" rx="1"/>
          <rect x="354" y="44" width="18" height="28" fill="#4556E8" rx="1"/>
          <rect x="374" y="34" width="12" height="38" fill="#8855F5" rx="1"/>
          <rect x="388" y="52" width="12" height="20" fill="#4556E8" rx="1"/>
        </svg>
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-[#8855F5] mb-1">
              Public Accountability Ledger
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white leading-tight">
              Civic Wall
            </h2>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              <span className="text-[#8855F5] font-semibold">{filtered.length}</span>{' '}
              tracked report{filtered.length === 1 ? '' : 's'} · AI-triaged · Hyperlocal
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-center bg-[#121528] border border-[#1E2342] rounded-xl px-3 py-2">
              <div className="text-lg font-black text-[#8855F5] tabular-nums">{reports.filter(r => r.status === 'active').length}</div>
              <div className="text-[10px] text-slate-400 font-medium">Active</div>
            </div>
            <div className="text-center bg-[#121528] border border-rose-500/30 rounded-xl px-3 py-2">
              <div className="text-lg font-black text-rose-400 tabular-nums">{reports.filter(r => r.status === 'overdue').length}</div>
              <div className="text-[10px] text-slate-400 font-medium">Overdue</div>
            </div>
            <div className="text-center bg-[#121528] border border-emerald-500/30 rounded-xl px-3 py-2">
              <div className="text-lg font-black text-emerald-400 tabular-nums">{reports.filter(r => r.status === 'resolved').length}</div>
              <div className="text-[10px] text-slate-400 font-medium">Fixed</div>
            </div>
          </div>
        </div>
      </div>

      {guestMode && !userProfile.isAuthenticated && (
        <div className="bg-[#121528] border border-[#8855F5]/40 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-300 font-medium">
            Browsing in <strong className="text-white">Read-Only Guest Mode</strong>. Sign in to boost priorities, comment, or verify fixes.
          </span>
          <button
            type="button"
            onClick={exitGuestMode}
            className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white font-semibold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-3 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8855F5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reports by title, street, reference ID, or department..."
            aria-label="Search civic wall reports"
            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#8855F5] focus:border-transparent transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              aria-label="Filter by category"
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
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'all')}
              className="text-xs font-medium bg-[#0B0D19] border border-[#1E2342] rounded-xl px-3 py-2 text-slate-200"
            >
              <option value="all">All Statuses</option>
              <option value="active">Reported / In Progress</option>
              <option value="overdue">Critical / Overdue</option>
              <option value="resolved">Verified Fixed</option>
            </select>

            <button
              type="button"
              onClick={() => setNearbyOnly((v) => !v)}
              className={`text-xs font-medium px-3 py-2 rounded-xl border transition-colors tabular-nums ${
                nearbyOnly
                  ? 'bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white border-transparent'
                  : 'bg-[#0B0D19] text-slate-300 border-[#1E2342] hover:border-[#8855F5]/50'
              }`}
            >
              Nearby (&le; 500m)
            </button>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium px-3 py-2 rounded-xl bg-[#0B0D19] border border-[#1E2342] text-slate-300 hover:text-white flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Horizontal Feed */}
      {filtered.length === 0 ? (
        <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#1E2342] flex items-center justify-center mx-auto">
            <Filter className="w-5 h-5 text-slate-500" />
          </div>
          <p className="text-slate-400 text-sm font-medium">No reports match your filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs text-[#8855F5] hover:text-[#a07af8] font-semibold transition-colors"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
}
