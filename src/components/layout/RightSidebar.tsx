'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import {
  Award,
  Bell,
  CheckCircle2,
  FileText,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';

const LeafletCanvas = dynamic(() => import('@/components/map/LeafletCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-36 rounded-xl bg-[#0B0D19] border border-[#1E2342] flex items-center justify-center text-xs text-slate-400">
      Loading map...
    </div>
  ),
});

export function RightSidebar() {
  const { reports, userProfile, userLocation, setActiveTab } = useCivic();

  const stats = useMemo(() => {
    const total = reports.length;
    const fixed = reports.filter((r) => r.status === 'resolved').length;
    const inProgress = total - fixed;
    return { total, fixed, inProgress };
  }, [reports]);

  const xp = userProfile.civicPoints;
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const xpInLevel = xp % 100;
  const xpToNext = 100 - xpInLevel;
  const displayName = userProfile.isAuthenticated
    ? userProfile.name.split(' ')[0]
    : 'Citizen';

  const achievements = [
    {
      label: 'First Report',
      unlocked: userProfile.reportsFiled >= 1,
      icon: FileText,
    },
    {
      label: 'Quick Reporter',
      unlocked: userProfile.reportsFiled >= 2 || xp >= 50,
      icon: Zap,
    },
    {
      label: 'Civic Helper',
      unlocked: userProfile.boostsGiven >= 1 || userProfile.fixesVerified >= 1,
      icon: ShieldCheck,
    },
    {
      label: '10 Reports',
      unlocked: userProfile.reportsFiled >= 10,
      icon: Flame,
    },
  ];

  return (
    <aside className="hidden xl:flex xl:w-[308px] xl:flex-col shrink-0 border-l border-[#1E2342] bg-[#0B0D19] p-4 space-y-4">
      {/* User Profile Card */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="flex items-center gap-3 text-left min-w-0"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8855F5] to-[#4556E8] text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(136,85,245,0.35)]">
            {displayName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-sm text-white truncate">
              Hi, {displayName}
            </div>
            <div className="text-xs text-slate-400 tabular-nums truncate">
              Civic Contributor · Lv. {level}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wall')}
          aria-label="View Civic Wall notifications"
          className="p-2 rounded-xl bg-[#0B0D19] border border-[#1E2342] text-slate-300 hover:text-white hover:border-[#8855F5]/50 transition-colors relative shrink-0"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#8855F5]" />
        </button>
      </div>

      {/* Statistics */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Ward Statistics
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-[#0B0D19] border border-[#1E2342]">
            <div className="text-lg font-bold text-white tabular-nums">{stats.total}</div>
            <div className="text-[11px] text-slate-400">Reports</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#0B0D19] border border-[#1E2342]">
            <div className="text-lg font-bold text-emerald-400 tabular-nums">{stats.fixed}</div>
            <div className="text-[11px] text-slate-400">Fixed</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#0B0D19] border border-[#1E2342]">
            <div className="text-lg font-bold text-amber-400 tabular-nums">{stats.inProgress}</div>
            <div className="text-[11px] text-slate-400">Active</div>
          </div>
        </div>
      </div>

      {/* Live Map Preview */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#8855F5]" />
            Live Map
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className="text-xs font-medium text-[#8855F5] hover:text-[#a680ff] transition-colors"
          >
            View Full Map
          </button>
        </div>

        <div className="rounded-xl overflow-hidden border border-[#1E2342] h-36">
          <LeafletCanvas
            reports={reports}
            center={userLocation}
            onSelectReport={() => setActiveTab('map')}
            compact
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Reported
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> Overdue
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Fixed
          </span>
        </div>
      </div>

      {/* Your Impact */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#8855F5]" />
            Your Impact
          </span>
          <span className="text-xs font-bold text-white tabular-nums">{xp} XP</span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium tabular-nums">Level {level}</span>
            <span className="text-slate-400 tabular-nums">{xpToNext} XP to Lv. {level + 1}</span>
          </div>
          <div className="h-2 rounded-full bg-[#0B0D19] border border-[#1E2342] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8855F5] to-[#4556E8] transition-all duration-300"
              style={{ width: `${Math.max(8, xpInLevel)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#8855F5]" />
            Achievements
          </span>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {achievements.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.label}
                className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 transition-all ${
                  badge.unlocked
                    ? 'bg-[#0B0D19] border-[#8855F5]/50 text-white shadow-[0_0_14px_rgba(136,85,245,0.16)]'
                    : 'bg-[#0B0D19]/60 border-[#1E2342] text-slate-500'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    badge.unlocked ? 'text-[#8855F5]' : 'text-slate-600'
                  }`}
                />
                <span className="font-medium truncate text-[11px]">{badge.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
