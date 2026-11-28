'use client';

import React, { useState } from 'react';
import {
  ArrowBigUp,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileWarning,
  ImageOff,
  Mail,
  MapPin,
  MessageCircle,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import type { CivicReport } from '@/types/civic';
import { CATEGORY_LABELS } from '@/lib/seedData';
import { formatDistance } from '@/lib/geo';
import { useCivic } from '@/context/CivicContext';
import { VerifyFixModal } from './VerifyFixModal';
import { OfficialEmailComposer } from '@/components/shared/OfficialEmailComposer';

function formatSlaCountdown(report: CivicReport): string {
  if (report.status === 'resolved') return 'Verified Fixed';
  const now = Date.now();
  const deadline = report.createdAt + report.slaHours * 3600 * 1000;
  const diffMs = deadline - now;
  if (diffMs <= 0) {
    const overdueHours = Math.max(1, Math.round(Math.abs(diffMs) / 3600000));
    return `Critical · +${overdueHours}h Overdue`;
  }
  const remHours = Math.max(1, Math.round(diffMs / 3600000));
  return `In Progress · ${remHours}h SLA`;
}

export function ReportCard({ report }: { report: CivicReport }) {
  const { userProfile, boostReport, addComment, deleteReport } = useCivic();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showEscalation, setShowEscalation] = useState(false);
  const [showAfter, setShowAfter] = useState(false);
  const [copiedRti, setCopiedRti] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isOverdue = report.status === 'overdue';
  const isResolved = report.status === 'resolved';
  const isAuthor =
    userProfile.isAuthenticated && report.authorHandle === userProfile.handle;
  const canInteract = userProfile.isAuthenticated;

  const statusLabel = formatSlaCountdown(report);
  const statusBadgeCls = isResolved
    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
    : isOverdue
    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
    : 'bg-amber-500/15 border-amber-500/40 text-amber-300';

  const shareText = `CivicSnap Alert (${report.referenceId}): ${report.title} at ${report.address}. Early fix: ${report.earlyFixCostInr} vs Delay risk: ${report.delayRiskCostInr}.`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const escalationLetter = `To: The Municipal Commissioner & Public Information Officer (RTI Cell)
Subject: Formal Escalation & RTI Inquiry — Overdue Hazard ${report.referenceId}

Respected Sir/Madam,
The civic hazard "${report.title}" at ${report.address} (Ref: ${report.referenceId}, Department: ${report.department}) has breached its ${report.slaHours}-hour SLA.
Estimated early-fix cost was ${report.earlyFixCostInr}, whereas continued delay risks ${report.delayRiskCostInr} in public damage.

Under the Right to Information Act, 2005, please provide:
1. Name and designation of the officer responsible for this ward.
2. Reasons for non-compliance within the ${report.slaHours}h SLA.
3. Scheduled date of repair completion.

Filed by ${report.boostCount} concerned citizens via CivicSnap.`;

  const handleCopyRti = async () => {
    try {
      await navigator.clipboard.writeText(escalationLetter);
      setCopiedRti(true);
      setTimeout(() => setCopiedRti(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canInteract || !commentText.trim()) return;
    addComment(report.id, commentText);
    setCommentText('');
  };

  const activeImgSrc =
    showAfter && report.afterImageUrl ? report.afterImageUrl : report.imageUrl;

  return (
    <article className="bg-[#121528] border border-[#1E2342] hover:border-[#8855F5]/40 rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-[0_8px_32px_rgba(136,85,245,0.1)] hover:-translate-y-0.5">
      {/* Top Meta Bar */}
      <div className="px-4 py-3 border-b border-[#1E2342] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8855F5]/30 to-[#4556E8]/20 border border-[#8855F5]/40 text-[#b39dff] text-xs font-black flex items-center justify-center shrink-0">
            {report.authorHandle.replace('@', '').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-white truncate">
                {report.authorHandle}
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#8855F5]/15 border border-[#8855F5]/30 text-[#b39dff]">
                {report.authorBadge}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
              <MapPin className="w-3 h-3 text-[#8855F5] shrink-0" />
              <span className="truncate">{report.address}</span>
              <span>·</span>
              <span className="tabular-nums shrink-0">{formatDistance(report.distanceMeters)}</span>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border shrink-0 tabular-nums ${statusBadgeCls}`}
        >
          {isResolved && <Check className="w-3 h-3" />}
          {statusLabel}
        </span>
      </div>

      {/* Horizontal Card Body */}
      <div className="grid grid-cols-1 sm:grid-cols-[240px_1fr]">
        {/* Incident Image Left */}
        <div className="relative bg-[#0B0D19] sm:border-r border-b sm:border-b-0 border-[#1E2342] min-h-[190px]">
          {imgError ? (
            <div className="w-full h-full min-h-[190px] flex flex-col items-center justify-center gap-2 text-slate-500 text-xs p-4">
              <ImageOff className="w-5 h-5" />
              <span className="tabular-nums">
                {CATEGORY_LABELS[report.category]} ({report.referenceId})
              </span>
            </div>
          ) : (
            <img
              src={activeImgSrc}
              alt={report.title}
              onError={() => setImgError(true)}
              className="w-full h-full max-h-60 object-cover"
            />
          )}

          <div className="absolute top-2.5 left-2.5 flex gap-1.5">
            <span className="bg-[#080A14]/85 border border-[#1E2342] text-white text-[10px] font-medium px-2 py-0.5 rounded-md">
              {CATEGORY_LABELS[report.category]}
            </span>
            <span className="bg-[#080A14]/85 border border-[#1E2342] text-slate-300 text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-md">
              {report.referenceId}
            </span>
          </div>

          {report.afterImageUrl && (
            <button
              type="button"
              onClick={() => {
                setImgError(false);
                setShowAfter((v) => !v);
              }}
              className="absolute bottom-2.5 right-2.5 bg-[#080A14]/90 border border-[#8855F5]/60 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg"
            >
              {showAfter ? 'Before Photo' : 'After Photo'}
            </button>
          )}
        </div>

        {/* Information Right */}
        <div className="p-4 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div>
              <h3 className="font-bold text-base tracking-tight text-white">
                {report.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {report.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-300 inline-flex items-center gap-1">
                <Building2 className="w-3 h-3 text-[#8855F5]" />
                {report.department}
              </span>
              <span className="px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-300 tabular-nums">
                {report.estimatedDimensions}
              </span>
              <span className="px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-emerald-400 tabular-nums">
                Early: {report.earlyFixCostInr}
              </span>
              <span className="px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-rose-400 tabular-nums">
                Delay: {report.delayRiskCostInr}
              </span>
            </div>

            {isResolved && report.verificationSummary && (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="tabular-nums">
                  <strong className="text-emerald-300">
                    AI Verified ({report.verificationConfidence}%):
                  </strong>{' '}
                  {report.verificationSummary}
                </div>
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="pt-2.5 border-t border-[#1E2342] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!canInteract}
                title={!canInteract ? 'Sign in to boost priority' : 'Boost priority'}
                onClick={() => boostReport(report.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors disabled:opacity-50 tabular-nums ${
                  report.isBoostedByMe
                    ? 'bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white'
                    : 'bg-[#0B0D19] border border-[#1E2342] text-slate-300 hover:border-[#8855F5]/50'
                }`}
              >
                <ArrowBigUp className="w-4 h-4" />
                {report.boostCount}
              </button>

              <button
                type="button"
                onClick={() => setShowComments((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0D19] border border-[#1E2342] text-slate-300 hover:border-[#8855F5]/50 flex items-center gap-1 tabular-nums"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {report.comments.length}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on WhatsApp"
                className="p-1.5 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-300 hover:text-white"
              >
                <Share2 className="w-3.5 h-3.5" />
              </a>

              {isAuthor &&
                (confirmDelete ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => deleteReport(report.id)}
                      className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-medium"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-1 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-[11px] text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    aria-label="Delete report"
                    className="p-1.5 rounded-lg bg-[#0B0D19] border border-[#1E2342] text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowEmailModal(true)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0D19] border border-[#1E2342] hover:border-[#8855F5] text-slate-200 flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 text-[#8855F5]" />
                Official Email
              </button>

              {isOverdue && (
                <button
                  type="button"
                  onClick={() => setShowEscalation((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1"
                >
                  <FileWarning className="w-3.5 h-3.5" />
                  RTI
                </button>
              )}

              {!isResolved && canInteract && (
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(true)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Verify Fix
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Escalation Letter Drawer */}
      {showEscalation && isOverdue && (
        <div className="p-4 border-t border-[#1E2342] bg-[#0B0D19] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
              Municipal Commissioner + RTI Escalation Letter
            </span>
            <button
              type="button"
              onClick={handleCopyRti}
              className="text-xs font-medium bg-[#121528] border border-[#1E2342] text-slate-200 px-2.5 py-1 rounded-lg flex items-center gap-1"
            >
              {copiedRti ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedRti ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed bg-[#121528] p-3 rounded-xl border border-[#1E2342]">
            {escalationLetter}
          </pre>
        </div>
      )}

      {/* Comment Drawer */}
      {showComments && (
        <div className="p-4 border-t border-[#1E2342] bg-[#0B0D19] space-y-2.5">
          {report.comments.length === 0 ? (
            <p className="text-xs text-slate-400">
              No comments yet. Add a neighborhood update.
            </p>
          ) : (
            <div className="space-y-2">
              {report.comments.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#121528] border border-[#1E2342] rounded-xl p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{c.author}</span>
                    <span className="text-slate-500 tabular-nums">{c.createdAt}</span>
                  </div>
                  <p className="text-slate-300 mt-0.5">{c.text}</p>
                </div>
              ))}
            </div>
          )}

          {canInteract ? (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment (+10 XP)..."
                className="flex-1 text-xs px-3 py-2 rounded-xl border border-[#1E2342] bg-[#121528] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white text-xs font-semibold px-3.5 py-2 rounded-xl"
              >
                Post
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400">
              Sign in to post ward comments or verify fixes.
            </p>
          )}
        </div>
      )}

      {/* Official Email Modal */}
      {showEmailModal && (
        <div
          className="fixed inset-0 z-50 bg-[#080A14]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#121528] rounded-2xl max-w-xl w-full p-5 space-y-3 border border-[#1E2342] shadow-[0_0_40px_rgba(136,85,245,0.18)] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base tracking-tight text-white tabular-nums">
                Official Complaint Email — {report.referenceId}
              </h3>
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                aria-label="Close email composer"
                className="p-1.5 rounded-lg hover:bg-[#1E2342] text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <OfficialEmailComposer
              referenceId={report.referenceId}
              category={report.category}
              severityLabel={report.severityLabel}
              title={report.title}
              address={report.address}
              region={{
                state: report.state,
                district: report.district,
                city: report.city,
              }}
              lat={report.lat}
              lng={report.lng}
              estimatedDimensions={report.estimatedDimensions}
              delayRiskCostInr={report.delayRiskCostInr}
              slaHours={report.slaHours}
              complaintBodyEn={report.complaintBodyEn}
              complaintBodyHi={report.complaintBodyHi}
            />
          </div>
        </div>
      )}

      {showVerifyModal && (
        <VerifyFixModal report={report} onClose={() => setShowVerifyModal(false)} />
      )}
    </article>
  );
}
