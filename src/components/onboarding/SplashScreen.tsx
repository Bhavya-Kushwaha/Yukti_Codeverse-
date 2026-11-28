'use client';

import React, { useEffect } from 'react';
import { useCivic } from '@/context/CivicContext';

export function SplashScreen() {
  const { showSplash, dismissSplash } = useCivic();

  useEffect(() => {
    if (!showSplash) return;
    const timer = setTimeout(() => {
      dismissSplash();
    }, 2200);
    return () => clearTimeout(timer);
  }, [showSplash, dismissSplash]);

  if (!showSplash) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CivicSnap Intro"
      onClick={dismissSplash}
      className="fixed inset-0 z-[100] bg-[#080A14] text-white flex flex-col items-center justify-center p-6 cursor-pointer select-none"
    >
      <div className="max-w-md w-full space-y-6">
        <div className="civic-shutter-snap w-16 h-16 rounded-2xl bg-[#121528] border border-[#8855F5]/60 shadow-[0_0_36px_rgba(136,85,245,0.28)] flex items-center justify-center">
          <svg
            viewBox="0 0 64 64"
            className="w-9 h-9 text-[#8855F5]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M8 20V10h10M46 10h10v10M56 44v10H46M18 54H8V44" />
            <circle cx="32" cy="32" r="12" />
            <path d="M32 20l5 12M42.4 26l-10.4 6M42.4 38L32 32M32 44l-5-12M21.6 38L32 32M21.6 26L32 32" />
          </svg>
        </div>

        <div className="space-y-2 text-left">
          <h1 className="civic-kinetic-up text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Fix your civic in a{' '}
            <span className="bg-gradient-to-r from-[#8855F5] to-[#4556E8] bg-clip-text text-transparent">
              snap.
            </span>
          </h1>
          <p className="civic-kinetic-sub text-xs sm:text-sm font-medium text-slate-400">
            AI Hazard Triage · Verified Authority Routing · Hyperlocal Proof
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismissSplash();
            }}
            className="text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white px-3.5 py-1.5 rounded-lg border border-[#1E2342] hover:border-[#8855F5]/60 transition-colors"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
