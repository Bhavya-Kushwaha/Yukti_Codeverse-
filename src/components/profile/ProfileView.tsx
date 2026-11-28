'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import type { CivicReport } from '@/types/civic';
import { CATEGORY_LABELS } from '@/lib/seedData';
import { OfficialEmailComposer } from '@/components/shared/OfficialEmailComposer';
import { VerifyFixModal } from '@/components/feed/VerifyFixModal';

export function ProfileView() {
  const { userProfile, reports, updateProfile, signOut, deleteReport } = useCivic();

  const [name, setName] = useState(userProfile.name);
  const [handle, setHandle] = useState(userProfile.handle);
  const [ward, setWard] = useState(userProfile.ward);
  const [email, setEmail] = useState(userProfile.email);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [emailReport, setEmailReport] = useState<CivicReport | null>(null);
  const [verifyReport, setVerifyReport] = useState<CivicReport | null>(null);

  const myHistory = useMemo(() => {
    return reports.filter(
      (r) =>
        r.authorHandle === userProfile.handle ||
        r.verifiedByHandle === userProfile.handle
    );
  }, [reports, userProfile.handle]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = handle.trim().startsWith('@')
      ? handle.trim()
      : `@${handle.trim() || 'citizen'}`;
    updateProfile({
      name: name.trim() || 'Bhavya',
      handle: normalized,
      ward: ward.trim() || 'Kothri Kalan, Ashta Tehsil',
      email: email.trim() || 'citizen@civicsnap.in',
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const xp = userProfile.civicPoints;
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const xpInLevel = xp % 100;

  const filedPts = userProfile.reportsFiled * 25;
  const verifiedPts = userProfile.fixesVerified * 50;
  const boostPts = userProfile.boostsGiven * 5;
  const commentPts = userProfile.commentsPosted * 10;

  const achievements = [
    { label: 'First Report', unlocked: userProfile.reportsFiled >= 1, icon: FileText },
    { label: 'Quick Reporter', unlocked: userProfile.reportsFiled >= 2 || xp >= 50, icon: Zap },
    {
      label: 'Civic Helper',
      unlocked: userProfile.boostsGiven >= 1 || userProfile.fixesVerified >= 1,
      icon: ShieldCheck,
    },
    { label: '10 Reports', unlocked: userProfile.reportsFiled >= 10, icon: Flame },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8855F5]">
            Contributor Dashboard
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Profile &amp; Civic Impact
          </h2>
          <p className="text-sm text-slate-400">
            XP progression, achievement collection, and chronological escalation history.
          </p>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="px-3.5 py-2 rounded-xl border border-[#1E2342] bg-[#121528] hover:border-rose-500/50 hover:text-rose-400 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* XP & Level Progression + Ledger */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#8855F5] to-[#4556E8] flex items-center justify-center text-white">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Level {level} · {userProfile.badge}
              </div>
              <div className="text-2xl font-bold tracking-tight text-white tabular-nums">
                {xp} XP
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 tabular-nums">
            {100 - xpInLevel} XP to Level {level + 1}
          </div>
        </div>

        <div className="h-2.5 rounded-full bg-[#0B0D19] border border-[#1E2342] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8855F5] to-[#4556E8]"
            style={{ width: `${Math.max(8, xpInLevel)}%` }}
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#0B0D19] border border-[#1E2342]">
            <div className="text-[11px] text-slate-400">+25 XP · Reports</div>
            <div className="text-base font-bold text-white mt-0.5 tabular-nums">
              {userProfile.reportsFiled} × 25 = {filedPts}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0B0D19] border border-[#1E2342]">
            <div className="text-[11px] text-emerald-400">+50 XP · Verified</div>
            <div className="text-base font-bold text-white mt-0.5 tabular-nums">
              {userProfile.fixesVerified} × 50 = {verifiedPts}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0B0D19] border border-[#1E2342]">
            <div className="text-[11px] text-slate-400">+5 XP · Boosts</div>
            <div className="text-base font-bold text-white mt-0.5 tabular-nums">
              {userProfile.boostsGiven} × 5 = {boostPts}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0B0D19] border border-[#1E2342]">
            <div className="text-[11px] text-slate-400">+10 XP · Comments</div>
            <div className="text-base font-bold text-white mt-0.5 tabular-nums">
              {userProfile.commentsPosted} × 10 = {commentPts}
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-5 space-y-3">
        <h3 className="font-bold text-base tracking-tight text-white">
          Achievement Collection
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {achievements.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.label}
                className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
                  badge.unlocked
                    ? 'bg-[#0B0D19] border-[#8855F5]/60 text-white shadow-[0_0_16px_rgba(136,85,245,0.18)]'
                    : 'bg-[#0B0D19]/60 border-[#1E2342] text-slate-500'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    badge.unlocked ? 'text-[#8855F5]' : 'text-slate-600'
                  }`}
                />
                <span className="font-semibold truncate">{badge.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editable Citizen Details */}
      <form
        onSubmit={handleSave}
        className="bg-[#121528] border border-[#1E2342] rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base tracking-tight text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#8855F5]" />
            Citizen Identity
          </h3>
          <span className="text-xs text-slate-400 tabular-nums">
            Joined {userProfile.joinedAt}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
              Display Handle
            </label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
              Ward / Locality
            </label>
            <input
              type="text"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
          {savedToast && (
            <span className="text-xs font-medium text-emerald-400">Saved locally</span>
          )}
        </div>
      </form>

      {/* Report History */}
      <div className="bg-[#121528] border border-[#1E2342] rounded-2xl p-5 space-y-4">
        <div>
          <h3 className="font-bold text-base tracking-tight text-white tabular-nums">
            Report History ({myHistory.length})
          </h3>
          <p className="text-xs text-slate-400">
            Reports filed or verified under {userProfile.handle}.
          </p>
        </div>

        {myHistory.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">
            No reports filed or verified under this handle yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {myHistory.map((r) => {
              const dotCls =
                r.status === 'resolved'
                  ? 'bg-emerald-400'
                  : r.status === 'overdue'
                  ? 'bg-rose-500'
                  : 'bg-amber-400';
              const badgeText =
                r.status === 'resolved'
                  ? 'Verified Fixed'
                  : r.status === 'overdue'
                  ? 'Overdue'
                  : `Active · ${r.slaHours}h SLA`;

              const isOwner = r.authorHandle === userProfile.handle;

              return (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl border border-[#1E2342] bg-[#0B0D19] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-medium text-white tabular-nums">
                        {r.referenceId}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#121528] border border-[#1E2342] text-slate-300">
                        {CATEGORY_LABELS[r.category]}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md border border-[#1E2342] bg-[#121528] text-slate-200 tabular-nums">
                        <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
                        {badgeText}
                      </span>
                    </div>
                    <div className="font-semibold text-sm text-white truncate">
                      {r.title}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{r.address}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEmailReport(r)}
                      className="px-3 py-1.5 rounded-xl bg-[#121528] border border-[#1E2342] hover:border-[#8855F5] text-xs font-medium text-slate-200 flex items-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#8855F5]" />
                      Official Email
                    </button>

                    {r.status !== 'resolved' ? (
                      <button
                        type="button"
                        onClick={() => setVerifyReport(r)}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white text-xs font-medium flex items-center gap-1.5"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Verify Fix
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-emerald-400 flex items-center gap-1 px-2">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                      </span>
                    )}

                    {isOwner &&
                      (confirmDeleteId === r.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteReport(r.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-medium"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-xl bg-[#121528] border border-[#1E2342] text-xs font-medium text-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(r.id)}
                          aria-label="Delete report"
                          className="p-1.5 rounded-xl border border-[#1E2342] hover:border-rose-500/50 text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {emailReport && (
        <div
          className="fixed inset-0 z-50 bg-[#080A14]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#121528] rounded-2xl max-w-xl w-full p-5 space-y-3 border border-[#1E2342] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base tracking-tight text-white tabular-nums">
                Official Complaint Email — {emailReport.referenceId}
              </h3>
              <button
                type="button"
                onClick={() => setEmailReport(null)}
                aria-label="Close email composer"
                className="p-1.5 rounded-lg hover:bg-[#1E2342] text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <OfficialEmailComposer
              referenceId={emailReport.referenceId}
              category={emailReport.category}
              severityLabel={emailReport.severityLabel}
              title={emailReport.title}
              address={emailReport.address}
              region={{
                state: emailReport.state,
                district: emailReport.district,
                city: emailReport.city,
              }}
              lat={emailReport.lat}
              lng={emailReport.lng}
              estimatedDimensions={emailReport.estimatedDimensions}
              delayRiskCostInr={emailReport.delayRiskCostInr}
              slaHours={emailReport.slaHours}
              complaintBodyEn={emailReport.complaintBodyEn}
              complaintBodyHi={emailReport.complaintBodyHi}
            />
          </div>
        </div>
      )}

      {verifyReport && (
        <VerifyFixModal report={verifyReport} onClose={() => setVerifyReport(null)} />
      )}
    </div>
  );
}
