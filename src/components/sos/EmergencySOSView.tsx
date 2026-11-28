'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  MessageSquare,
  PhoneCall,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import { useCivic } from '@/context/CivicContext';
import { formatCoordinates } from '@/lib/geo';

const HELPLINES = [
  { label: 'National Emergency', number: '112', desc: 'Police · Fire · Ambulance' },
  { label: 'Fire & Rescue', number: '101', desc: 'Electrical fires & structural hazards' },
  { label: 'Women Helpline', number: '1091', desc: '24/7 rapid safety response' },
];

export function EmergencySOSView() {
  const { userLocation } = useCivic();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const mapsLink = `https://maps.google.com/?q=${userLocation.lat},${userLocation.lng}`;
  const beaconMessage = `EMERGENCY SOS via CivicSnap! I need immediate assistance at ${formatCoordinates(
    userLocation.lat,
    userLocation.lng
  )}. Live location: ${mapsLink}`;

  const smsHref = `sms:112?body=${encodeURIComponent(beaconMessage)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(beaconMessage)}`;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="bg-[#121528] text-white rounded-2xl p-5 md:p-6 space-y-5 border border-rose-500/40 shadow-[0_0_40px_rgba(244,63,94,0.12)]">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-rose-600 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5 text-white" />
        </div>
        <div className="space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
            Immediate Response · Zero Login Required
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Emergency SOS
          </h2>
          <p className="text-sm text-slate-400">
            Direct emergency dialing and live GPS coordinate beacon.
          </p>
        </div>
      </div>

      {/* Direct Dial Helplines */}
      <div className="grid grid-cols-1 gap-3">
        {HELPLINES.map((h) => (
          <div
            key={h.number}
            className="bg-[#0B0D19] border border-[#1E2342] rounded-xl p-2.5 flex items-center justify-between gap-2.5"
          >
            <a
              href={`tel:${h.number}`}
              className="flex-1 min-h-[64px] bg-rose-600 hover:bg-rose-500 text-white rounded-xl px-4 py-3 flex items-center justify-between transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <div>
                <div className="font-bold text-base tracking-tight tabular-nums">
                  Call {h.number} — {h.label}
                </div>
                <div className="text-xs text-rose-100">{h.desc}</div>
              </div>
              {h.number === '101' ? (
                <Flame className="w-5 h-5 shrink-0" />
              ) : (
                <PhoneCall className="w-5 h-5 shrink-0" />
              )}
            </a>

            <button
              type="button"
              onClick={() => copyText(`num-${h.number}`, h.number)}
              aria-label={`Copy ${h.number}`}
              className="min-h-[64px] px-3.5 rounded-xl bg-[#121528] border border-[#1E2342] hover:border-rose-500/40 text-slate-200 text-xs font-medium flex flex-col items-center justify-center gap-1 shrink-0"
            >
              {copiedKey === `num-${h.number}` ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedKey === `num-${h.number}` ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Live Location Beacon */}
      <div className="bg-[#0B0D19] border border-[#1E2342] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Live Location Beacon
          </span>
          <button
            type="button"
            onClick={() => copyText('beacon', beaconMessage)}
            className="text-xs font-semibold bg-[#121528] border border-[#1E2342] text-white hover:border-[#8855F5] px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
          >
            {copiedKey === 'beacon' ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copiedKey === 'beacon' ? 'Copied Message' : 'Copy Message'}
          </button>
        </div>

        <p className="text-xs font-mono tabular-nums text-slate-300 bg-[#121528] border border-[#1E2342] p-3 rounded-xl break-words">
          {beaconMessage}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={smsHref}
            className="min-h-[64px] bg-white text-[#080A14] hover:bg-slate-200 font-bold text-sm rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-colors"
          >
            <MessageSquare className="w-5 h-5" />
            Send SMS Beacon (112)
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[64px] bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 text-white font-bold text-sm rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-opacity"
          >
            <Share2 className="w-5 h-5" />
            WhatsApp Live Location
          </a>
        </div>

        <p className="text-xs text-slate-400">
          Dial directly if you can; availability of SMS to 112 varies by state.
        </p>
      </div>
    </div>
  );
}
