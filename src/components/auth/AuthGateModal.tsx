'use client';

import React, { useState } from 'react';
import { Eye, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useCivic } from '@/context/CivicContext';

export function AuthGateModal({
  featureLabel,
  allowGuest = false,
}: {
  featureLabel: string;
  allowGuest?: boolean;
}) {
  const { signInCustom, enterGuestMode } = useCivic();

  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [ward, setWard] = useState('Kothri Kalan, Ashta Tehsil');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInCustom({
      name: name || 'Bhavya',
      handle: handle || `@${email.split('@')[0] || 'citizen'}`,
      email,
      ward,
    });
  };

  return (
    <div className="max-w-md mx-auto my-6 bg-[#121528] border border-[#1E2342] rounded-2xl p-6 space-y-5 shadow-[0_0_40px_rgba(136,85,245,0.08)]">
      <div className="space-y-2">
        <div className="w-10 h-10 rounded-xl bg-[#8855F5]/15 border border-[#8855F5]/40 text-[#8855F5] flex items-center justify-center">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-white">
          Citizen Account
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Sign in locally to access <strong className="text-slate-200">{featureLabel}</strong>, boost priorities, and track escalation dockets. Capture, Live Map, and SOS never require login.
        </p>
      </div>

      <div className="grid grid-cols-2 bg-[#0B0D19] border border-[#1E2342] p-1 rounded-xl text-xs font-medium">
        <button
          type="button"
          onClick={() => setMode('signin')}
          className={`py-1.5 rounded-lg transition-colors ${
            mode === 'signin'
              ? 'bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode('signup')}
          className={`py-1.5 rounded-lg transition-colors ${
            mode === 'signup'
              ? 'bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'signup' && (
          <>
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bhavya Sharma"
                className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
                Citizen Handle
              </label>
              <input
                type="text"
                required
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@bhavya_ward12"
                className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="citizen@example.com"
            className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
          />
        </div>

        {mode === 'signup' && (
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
              Ward / Locality
            </label>
            <input
              type="text"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              placeholder="Kothri Kalan, Ashta Tehsil"
              className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
            />
          </div>
        )}

        <div>
          <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full text-sm px-3 py-2 rounded-xl border border-[#1E2342] bg-[#0B0D19] text-white focus:outline-none focus:ring-2 focus:ring-[#8855F5]"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-[#8855F5] to-[#4556E8] hover:opacity-95 text-white font-semibold py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-opacity"
        >
          {mode === 'signin' ? (
            <>
              <LogIn className="w-4 h-4" />
              Sign In Locally
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              Create Citizen Profile
            </>
          )}
        </button>
      </form>

      {allowGuest && (
        <button
          type="button"
          onClick={enterGuestMode}
          className="w-full py-2.5 px-4 rounded-xl border border-[#1E2342] text-slate-300 hover:bg-[#1E2342]/40 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Eye className="w-4 h-4 text-slate-400" />
          Browse as Guest (Read-Only)
        </button>
      )}
    </div>
  );
}
