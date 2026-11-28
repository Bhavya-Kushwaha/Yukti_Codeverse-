'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Camera,
  Flame,
  Map as MapIcon,
  MapPin,
  ShieldAlert,
  User,
} from 'lucide-react';
import { TAB_ROUTES, useCivic } from '@/context/CivicContext';
import type { NavTab } from '@/types/civic';
import { formatCoordinates } from '@/lib/geo';
import { RightSidebar } from './RightSidebar';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'capture', label: 'Capture', href: TAB_ROUTES.capture, icon: Camera },
  { id: 'wall', label: 'Civic Wall', href: TAB_ROUTES.wall, icon: Flame },
  { id: 'map', label: 'Live Map', href: TAB_ROUTES.map, icon: MapIcon },
  { id: 'guide', label: 'How It Works', href: TAB_ROUTES.guide, icon: BookOpen },
  { id: 'profile', label: 'Profile', href: TAB_ROUTES.profile, icon: User },
  { id: 'sos', label: 'SOS', href: TAB_ROUTES.sos, icon: ShieldAlert },
];

/** Futuristic nighttime cityscape illustration for the sidebar bottom */
function CityscapeSVG() {
  return (
    <svg
      viewBox="0 0 256 170"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full block"
      aria-hidden="true"
    >
      <defs>
        {/* Night sky vertical gradient: seamless #0B0D19 top into purple/pink horizon */}
        <linearGradient id="civic-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B0D19" stopOpacity="0" />
          <stop offset="28%" stopColor="#12102B" stopOpacity="0.65" />
          <stop offset="58%" stopColor="#2A1752" stopOpacity="0.95" />
          <stop offset="80%" stopColor="#6D2889" stopOpacity="1" />
          <stop offset="92%" stopColor="#9D3C98" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#080914" stopOpacity="1" />
        </linearGradient>

        {/* Radial pink-purple horizon glow behind skyline */}
        <radialGradient id="civic-horizon-glow" cx="46%" cy="76%" r="55%">
          <stop offset="0%" stopColor="#D946EF" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#8855F5" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0B0D19" stopOpacity="0" />
        </radialGradient>

        {/* Subtle ground fade */}
        <linearGradient id="civic-ground-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#080914" stopOpacity="0" />
          <stop offset="45%" stopColor="#070812" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#070812" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Sky & Horizon Glow */}
      <rect x="0" y="0" width="256" height="170" fill="url(#civic-sky-grad)" />
      <rect x="0" y="0" width="256" height="170" fill="url(#civic-horizon-glow)" />

      {/* Subtle stars / atmospheric particles */}
      <g fill="#E9D5FF">
        <circle cx="34" cy="48" r="0.7" opacity="0.45" />
        <circle cx="72" cy="36" r="0.8" opacity="0.35" />
        <circle cx="118" cy="42" r="0.6" opacity="0.5" />
        <circle cx="154" cy="32" r="0.8" opacity="0.4" />
        <circle cx="196" cy="46" r="0.7" opacity="0.45" />
        <circle cx="228" cy="38" r="0.6" opacity="0.3" />
        <circle cx="54" cy="64" r="0.6" opacity="0.4" />
        <circle cx="136" cy="58" r="0.7" opacity="0.55" />
        <circle cx="176" cy="62" r="0.6" opacity="0.35" />
      </g>

      {/* Distant muted skyline layer */}
      <g fill="#1B123A" opacity="0.75">
        <rect x="6" y="102" width="14" height="48" rx="1" />
        <rect x="26" y="92" width="16" height="58" rx="1" />
        <rect x="48" y="108" width="12" height="42" rx="1" />
        <rect x="64" y="84" width="18" height="66" rx="1" />
        <rect x="108" y="96" width="15" height="54" rx="1" />
        <rect x="128" y="104" width="20" height="46" rx="1" />
        <rect x="156" y="88" width="16" height="62" rx="1" />
        <rect x="182" y="102" width="18" height="48" rx="1" />
      </g>

      {/* Main foreground skyscrapers & buildings */}
      <g fill="#0A0B18">
        {/* Far left buildings */}
        <rect x="0" y="114" width="14" height="56" />
        <rect x="16" y="102" width="13" height="68" rx="0.5" />
        <rect x="20" y="96" width="5" height="6" />

        {/* Left mid-rise tower */}
        <rect x="33" y="88" width="17" height="82" rx="0.5" />
        <rect x="37" y="82" width="9" height="6" />
        <line x1="41.5" y1="73" x2="41.5" y2="82" stroke="#0A0B18" strokeWidth="1.2" />

        {/* Low connector */}
        <rect x="52" y="118" width="16" height="52" />

        {/* Prominent central-left spire skyscraper */}
        <rect x="74" y="68" width="20" height="102" rx="0.5" />
        <rect x="78" y="61" width="12" height="7" />
        <rect x="81" y="56" width="6" height="5" />
        <line x1="84" y1="45" x2="84" y2="56" stroke="#0A0B18" strokeWidth="1.4" />
        <circle cx="84" cy="44" r="1.2" fill="#C084FC" opacity="0.85" />

        {/* Low central gap buildings (let pink/purple horizon glow through) */}
        <rect x="97" y="120" width="15" height="50" />
        <rect x="115" y="112" width="18" height="58" rx="0.5" />
        <rect x="136" y="124" width="12" height="46" />

        {/* Center-right modern tower */}
        <rect x="150" y="84" width="22" height="86" rx="0.5" />
        <rect x="155" y="79" width="12" height="5" />

        {/* Right lower buildings behind tree */}
        <rect x="175" y="110" width="18" height="60" />
        <rect x="196" y="118" width="20" height="52" />
        <rect x="220" y="124" width="36" height="46" />
      </g>

      {/* Glowing building windows (purple, violet, warm amber) */}
      <g>
        {/* Left mid-rise tower windows */}
        <g fill="#A78BFA" opacity="0.55">
          <rect x="36" y="93" width="2.2" height="2.2" rx="0.3" />
          <rect x="40" y="93" width="2.2" height="2.2" rx="0.3" />
          <rect x="44" y="93" width="2.2" height="2.2" rx="0.3" />
          <rect x="36" y="98" width="2.2" height="2.2" rx="0.3" />
          <rect x="44" y="98" width="2.2" height="2.2" rx="0.3" />
          <rect x="40" y="103" width="2.2" height="2.2" rx="0.3" />
          <rect x="44" y="103" width="2.2" height="2.2" rx="0.3" />
          <rect x="36" y="108" width="2.2" height="2.2" rx="0.3" />
        </g>

        {/* Main spire skyscraper windows */}
        <g fill="#E9D5FF" opacity="0.72">
          <rect x="78" y="73" width="2.5" height="2.5" rx="0.4" />
          <rect x="83" y="73" width="2.5" height="2.5" rx="0.4" />
          <rect x="88" y="73" width="2.5" height="2.5" rx="0.4" />
          <rect x="78" y="79" width="2.5" height="2.5" rx="0.4" />
          <rect x="88" y="79" width="2.5" height="2.5" rx="0.4" />
          <rect x="83" y="85" width="2.5" height="2.5" rx="0.4" />
          <rect x="88" y="85" width="2.5" height="2.5" rx="0.4" />
          <rect x="78" y="91" width="2.5" height="2.5" rx="0.4" />
          <rect x="83" y="91" width="2.5" height="2.5" rx="0.4" />
        </g>
        <g fill="#FDE68A" opacity="0.55">
          <rect x="83" y="79" width="2.5" height="2.5" rx="0.4" />
          <rect x="78" y="97" width="2.5" height="2.5" rx="0.4" />
          <rect x="88" y="97" width="2.5" height="2.5" rx="0.4" />
          <rect x="83" y="103" width="2.5" height="2.5" rx="0.4" />
        </g>

        {/* Center-right modern tower windows */}
        <g fill="#FDE68A" opacity="0.6">
          <rect x="154" y="90" width="2.4" height="2.4" rx="0.3" />
          <rect x="159" y="90" width="2.4" height="2.4" rx="0.3" />
          <rect x="164" y="90" width="2.4" height="2.4" rx="0.3" />
          <rect x="154" y="96" width="2.4" height="2.4" rx="0.3" />
          <rect x="164" y="96" width="2.4" height="2.4" rx="0.3" />
          <rect x="159" y="102" width="2.4" height="2.4" rx="0.3" />
        </g>
        <g fill="#C084FC" opacity="0.65">
          <rect x="159" y="96" width="2.4" height="2.4" rx="0.3" />
          <rect x="154" y="102" width="2.4" height="2.4" rx="0.3" />
          <rect x="164" y="102" width="2.4" height="2.4" rx="0.3" />
          <rect x="154" y="108" width="2.4" height="2.4" rx="0.3" />
          <rect x="159" y="108" width="2.4" height="2.4" rx="0.3" />
        </g>

        {/* Low buildings windows */}
        <g fill="#C084FC" opacity="0.5">
          <rect x="119" y="117" width="2" height="2" rx="0.3" />
          <rect x="124" y="117" width="2" height="2" rx="0.3" />
          <rect x="128" y="117" width="2" height="2" rx="0.3" />
          <rect x="119" y="122" width="2" height="2" rx="0.3" />
          <rect x="128" y="122" width="2" height="2" rx="0.3" />
          <rect x="19" y="108" width="2" height="2" rx="0.3" />
          <rect x="23" y="108" width="2" height="2" rx="0.3" />
          <rect x="19" y="113" width="2" height="2" rx="0.3" />
        </g>
      </g>

      {/* Left foreground tree / foliage & streetlight silhouettes */}
      <g fill="#060710">
        <path d="M0 132 Q12 122 22 130 Q30 126 36 136 L0 146 Z" />
        <ellipse cx="14" cy="127" rx="11" ry="8" />
        <ellipse cx="26" cy="132" rx="8" ry="6" />
        {/* Streetlight post */}
        <line x1="51" y1="112" x2="51" y2="138" stroke="#060710" strokeWidth="1.2" />
        <circle cx="51" cy="111.5" r="1.4" fill="#FDE68A" opacity="0.65" />
      </g>

      {/* Right foreground prominent tree silhouette */}
      <g fill="#060710">
        {/* Trunk & branches */}
        <path d="M225 142 L228 112 L232 112 L235 142 Z" />
        <path d="M229 118 L216 104 L218 102 L230 114 Z" />
        <path d="M231 116 L243 103 L245 105 L232 119 Z" />
        {/* Organic leafy canopy */}
        <ellipse cx="230" cy="90" rx="22" ry="15" />
        <ellipse cx="215" cy="96" rx="15" ry="11" />
        <ellipse cx="244" cy="95" rx="16" ry="12" />
        <ellipse cx="228" cy="80" rx="14" ry="10" />
        <ellipse cx="240" cy="83" rx="11" ry="9" />
      </g>

      {/* Rolling dark ground + seamless footer scrim */}
      <path d="M0 136 Q70 129 140 135 Q205 140 256 132 L256 170 L0 170 Z" fill="#070812" />
      <rect x="0" y="126" width="256" height="44" fill="url(#civic-ground-fade)" />
    </svg>
  );
}

export function NavigationShell({ children }: { children: React.ReactNode }) {
  const {
    activeTab,
    userLocation,
    locationNotice,
    storageWarning,
  } = useCivic();

  return (
    <div className="min-h-screen bg-[#080A14] text-slate-100 flex flex-col md:flex-row">
      {/* Left Sidebar (~256px) */}
      <aside className="hidden md:flex md:w-[256px] md:flex-col md:fixed md:inset-y-0 bg-[#0B0D19] border-r border-[#1E2342] z-30 overflow-hidden">
        {/* Logo & Location */}
        <div className="p-5 border-b border-[#1E2342] space-y-3.5 relative z-20 shrink-0">
          <Link href="/capture" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#8855F5] to-[#4556E8] text-white flex items-center justify-center font-black text-sm shadow-[0_0_24px_rgba(136,85,245,0.4)] transition-shadow group-hover:shadow-[0_0_32px_rgba(136,85,245,0.6)]">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="white"/>
                <circle cx="12" cy="9" r="1.5" fill="rgba(255,255,255,0.6)"/>
              </svg>
            </div>
            <div>
              <h1 className="font-black text-base leading-tight tracking-tight text-white">
                CivicSnap
              </h1>
              <p className="text-[11px] text-slate-400 font-medium">Civic Accountability</p>
            </div>
          </Link>

          <div className="flex items-center gap-2 text-xs bg-[#121528] border border-[#1E2342] text-slate-300 px-3 py-2 rounded-xl">
            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse" />
            <span className="truncate font-mono text-[11px] tabular-nums">
              {formatCoordinates(userLocation.lat, userLocation.lng)}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3.5 space-y-1 relative z-20 overflow-y-auto" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isSos = item.id === 'sos';
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8855F5] ${
                  isActive
                    ? isSos
                      ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                      : 'bg-gradient-to-r from-[#8855F5] to-[#4556E8] text-white shadow-[0_0_20px_rgba(136,85,245,0.3)]'
                    : isSos
                    ? 'text-rose-400 hover:bg-rose-950/40 hover:text-rose-200'
                    : 'text-slate-400 hover:bg-[#121528] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {isActive && !isSos && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Decorative Bottom Cityscape Illustration (bottom ~28–30% of sidebar) */}
        <div
          className="hidden [@media(min-height:600px)]:block absolute inset-x-0 bottom-0 h-[30%] min-h-[195px] max-h-[290px] pointer-events-none select-none z-0 overflow-hidden"
          aria-hidden="true"
        >
          <CityscapeSVG />
          {/* Smooth top gradient so the night sky blends seamlessly into #0B0D19 */}
          <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-[#0B0D19] via-[#0B0D19]/75 to-transparent" />
          {/* Subtle bottom dark scrim to guarantee footer text contrast */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#070812] via-[#070812]/80 to-transparent" />
        </div>

        {/* Footer branding positioned over lower portion of cityscape */}
        <div className="mt-auto px-5 pb-5 pt-3 relative z-20 shrink-0">
          <div className="text-xs font-bold text-white tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            Report · Track · Fix
          </div>
          <div className="text-[11px] text-slate-300/80 mt-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            A smarter, safer city together.
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[#0B0D19]/95 backdrop-blur-md border-b border-[#1E2342] px-4 py-2.5 flex items-center justify-between shadow-[0_2px_16px_rgba(0,0,0,0.4)]">
        <Link href="/capture" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8855F5] to-[#4556E8] text-white flex items-center justify-center shadow-[0_0_16px_rgba(136,85,245,0.35)]">
            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" aria-hidden="true">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="white"/>
            </svg>
          </div>
          <div>
            <span className="font-black text-sm leading-none block text-white">CivicSnap</span>
            <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 font-mono tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {userLocation.lat.toFixed(3)}, {userLocation.lng.toFixed(3)}
            </span>
          </div>
        </Link>

        <Link
          href="/sos"
          className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg min-h-[36px] flex items-center gap-1.5 transition-colors shadow-[0_0_12px_rgba(244,63,94,0.35)]"
          aria-label="Open Emergency SOS"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          SOS
        </Link>
      </header>

      {/* Center + Right Columns */}
      <div className="flex-1 md:pl-[256px] flex min-w-0">
        <main className="flex-1 min-w-0 pb-24 md:pb-8">
          {(locationNotice || storageWarning) && (
            <div className="max-w-4xl mx-auto px-4 pt-3 space-y-1.5">
              {locationNotice && (
                <div className="text-xs bg-[#121528] border border-amber-500/30 text-amber-200 px-3 py-2 rounded-xl flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  {locationNotice}
                </div>
              )}
              {storageWarning && (
                <div className="text-xs bg-[#121528] border border-rose-500/30 text-rose-300 px-3 py-2 rounded-xl flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  {storageWarning}
                </div>
              )}
            </div>
          )}
          <div className="max-w-4xl mx-auto p-4 md:p-6">{children}</div>
        </main>

        <RightSidebar />
      </div>

      {/* Mobile Sticky Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B0D19]/95 backdrop-blur-md border-t border-[#1E2342] pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.4)]"
      >
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isSos = item.id === 'sos';
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`min-h-[48px] py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8855F5] transition-colors ${
                  isActive
                    ? isSos
                      ? 'text-rose-400'
                      : 'text-[#8855F5]'
                    : 'text-slate-500'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="truncate max-w-full px-0.5">{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
