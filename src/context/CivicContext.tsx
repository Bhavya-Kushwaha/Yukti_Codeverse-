'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type {
  CivicComment,
  CivicReport,
  IssueCategory,
  NavTab,
  ReportStatus,
  UserProfile,
} from '@/types/civic';
import {
  DEFAULT_COORDS,
  haversineDistanceMeters,
  type Coordinates,
} from '@/lib/geo';
import {
  createSeedReports,
  DEFAULT_USER_PROFILE,
} from '@/lib/seedData';
import {
  loadReportsFromStorage,
  loadUserFromStorage,
  saveReportsToStorage,
  saveUserToStorage,
} from '@/lib/storage';

export const SPLASH_SESSION_KEY = 'civicsnap_splashed_v1';

export const TAB_ROUTES: Record<NavTab, string> = {
  capture: '/capture',
  wall: '/civic-wall',
  map: '/live-map',
  guide: '/how-it-works',
  profile: '/profile',
  sos: '/sos',
};

export function computeCivicScore(
  p: Pick<UserProfile, 'reportsFiled' | 'fixesVerified' | 'boostsGiven' | 'commentsPosted'>
): number {
  return (
    p.reportsFiled * 25 +
    p.fixesVerified * 50 +
    p.boostsGiven * 5 +
    p.commentsPosted * 10
  );
}

export function computeTierBadge(score: number): string {
  if (score >= 300) return 'Municipal Champion';
  if (score >= 150) return 'Civic Sentinel';
  if (score >= 50) return 'Ward Watchdog';
  return 'Neighborhood Observer';
}

interface CivicContextValue {
  reports: CivicReport[];
  userProfile: UserProfile;
  guestMode: boolean;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  userLocation: Coordinates;
  locationNotice: string | null;
  storageWarning: string | null;
  isHydrated: boolean;
  showSplash: boolean;
  dismissSplash: () => void;
  signInCustom: (data: {
    name?: string;
    handle?: string;
    email: string;
    ward?: string;
    phone?: string;
  }) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'handle' | 'email' | 'ward' | 'phone'>>) => void;
  addReport: (
    report: Omit<
      CivicReport,
      | 'id'
      | 'referenceId'
      | 'createdAt'
      | 'status'
      | 'distanceMeters'
      | 'boostCount'
      | 'isBoostedByMe'
      | 'comments'
    >
  ) => CivicReport;
  deleteReport: (reportId: string) => void;
  findDuplicateNearby: (category: IssueCategory, lat: number, lng: number) => CivicReport | undefined;
  mergeDuplicateReport: (reportId: string) => void;
  boostReport: (reportId: string) => void;
  addComment: (reportId: string, text: string) => void;
  verifyFix: (reportId: string, afterImageUrl: string, confidence: number, summary: string) => void;
}

const CivicContext = createContext<CivicContextValue | null>(null);

export function CivicProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [rawReports, setRawReports] = useState<CivicReport[]>(() => createSeedReports());
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [guestMode, setGuestMode] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<Coordinates>(DEFAULT_COORDS);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [showSplash, setShowSplash] = useState<boolean>(false);

  const activeTab: NavTab = useMemo(() => {
    if (pathname?.startsWith('/civic-wall')) return 'wall';
    if (pathname?.startsWith('/live-map')) return 'map';
    if (pathname?.startsWith('/how-it-works')) return 'guide';
    if (pathname?.startsWith('/profile')) return 'profile';
    if (pathname?.startsWith('/sos')) return 'sos';
    return 'capture';
  }, [pathname]);

  const setActiveTab = useCallback(
    (tab: NavTab) => {
      router.push(TAB_ROUTES[tab]);
    },
    [router]
  );

  useEffect(() => {
    const storedReports = loadReportsFromStorage();
    if (storedReports && storedReports.length > 0) {
      setRawReports(storedReports);
    }
    const storedUser = loadUserFromStorage();
    if (storedUser) {
      const merged: UserProfile = {
        ...DEFAULT_USER_PROFILE,
        ...storedUser,
        commentsPosted: storedUser.commentsPosted ?? 0,
      };
      const score = computeCivicScore(merged);
      setUserProfile({
        ...merged,
        civicPoints: score,
        badge: computeTierBadge(score),
      });
    }
    try {
      const splashed = window.sessionStorage.getItem(SPLASH_SESSION_KEY);
      if (!splashed) {
        setShowSplash(true);
      }
    } catch {
      setShowSplash(true);
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setLocationNotice('GPS unavailable — defaulting to Bhopal / Sehore corridor.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocationNotice(null);
      },
      () => {
        setUserLocation(DEFAULT_COORDS);
        setLocationNotice('Location permission denied — defaulting to Bhopal / Sehore corridor.');
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    const res = saveReportsToStorage(rawReports);
    if (!res.ok && res.error) {
      setStorageWarning(res.error);
    } else {
      setStorageWarning(null);
    }
  }, [rawReports, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    saveUserToStorage(userProfile);
  }, [userProfile, isHydrated]);

  const dismissSplash = useCallback(() => {
    setShowSplash(false);
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore sessionStorage errors
    }
  }, []);

  const enterGuestMode = useCallback(() => setGuestMode(true), []);
  const exitGuestMode = useCallback(() => setGuestMode(false), []);

  const signInCustom = useCallback(
    (data: { name?: string; handle?: string; email: string; ward?: string; phone?: string }) => {
      const rawHandle = data.handle?.trim() || data.email.split('@')[0] || 'citizen';
      const normalizedHandle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;
      setGuestMode(false);
      setUserProfile((prev) => {
        const next: UserProfile = {
          ...prev,
          isAuthenticated: true,
          name: data.name?.trim() || prev.name || 'Verified Citizen',
          handle: normalizedHandle,
          email: data.email.trim(),
          ward: data.ward?.trim() || prev.ward,
          phone: data.phone?.trim() || prev.phone,
          joinedAt: prev.joinedAt || new Date().toISOString().slice(0, 10),
        };
        const score = computeCivicScore(next);
        return { ...next, civicPoints: score, badge: computeTierBadge(score) };
      });
    },
    []
  );

  const signOut = useCallback(() => {
    setGuestMode(false);
    setUserProfile((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'handle' | 'email' | 'ward' | 'phone'>>) => {
      setUserProfile((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const reports = useMemo<CivicReport[]>(() => {
    const now = Date.now();
    return rawReports.map((r) => {
      let derivedStatus: ReportStatus = r.status;
      if (r.status !== 'resolved') {
        const deadline = r.createdAt + r.slaHours * 3600 * 1000;
        derivedStatus = now > deadline ? 'overdue' : 'active';
      }
      const distanceMeters = haversineDistanceMeters(
        userLocation.lat,
        userLocation.lng,
        r.lat,
        r.lng
      );
      return { ...r, status: derivedStatus, distanceMeters };
    });
  }, [rawReports, userLocation]);

  const findDuplicateNearby = useCallback(
    (category: IssueCategory, lat: number, lng: number) => {
      return reports.find(
        (r) =>
          r.status !== 'resolved' &&
          r.category === category &&
          haversineDistanceMeters(lat, lng, r.lat, r.lng) <= 100
      );
    },
    [reports]
  );

  const addReport = useCallback(
    (
      input: Omit<
        CivicReport,
        | 'id'
        | 'referenceId'
        | 'createdAt'
        | 'status'
        | 'distanceMeters'
        | 'boostCount'
        | 'isBoostedByMe'
        | 'comments'
      >
    ): CivicReport => {
      const now = Date.now();
      const newReport: CivicReport = {
        ...input,
        id: `rep-${now}-${Math.random().toString(36).slice(2, 6)}`,
        referenceId: `CS-2026-${Math.floor(5000 + Math.random() * 4999)}`,
        createdAt: now,
        status: 'active',
        distanceMeters: haversineDistanceMeters(
          userLocation.lat,
          userLocation.lng,
          input.lat,
          input.lng
        ),
        boostCount: 1,
        isBoostedByMe: true,
        comments: [],
      };
      setRawReports((prev) => [newReport, ...prev]);
      setUserProfile((prev) => {
        const next = { ...prev, reportsFiled: prev.reportsFiled + 1 };
        const score = computeCivicScore(next);
        return { ...next, civicPoints: score, badge: computeTierBadge(score) };
      });
      return newReport;
    },
    [userLocation]
  );

  const deleteReport = useCallback(
    (reportId: string) => {
      setRawReports((prev) =>
        prev.filter((r) => !(r.id === reportId && r.authorHandle === userProfile.handle))
      );
    },
    [userProfile.handle]
  );

  const mergeDuplicateReport = useCallback((reportId: string) => {
    setRawReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, boostCount: r.boostCount + 1, isBoostedByMe: true }
          : r
      )
    );
    setUserProfile((prev) => {
      const next = { ...prev, boostsGiven: prev.boostsGiven + 1 };
      const score = computeCivicScore(next);
      return { ...next, civicPoints: score, badge: computeTierBadge(score) };
    });
  }, []);

  const boostReport = useCallback((reportId: string) => {
    let delta = 0;
    setRawReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const nextBoosted = !r.isBoostedByMe;
        delta = nextBoosted ? 1 : -1;
        return {
          ...r,
          isBoostedByMe: nextBoosted,
          boostCount: Math.max(0, r.boostCount + delta),
        };
      })
    );
    setUserProfile((prev) => {
      const next = {
        ...prev,
        boostsGiven: Math.max(0, prev.boostsGiven + (delta >= 0 ? 1 : -1)),
      };
      const score = computeCivicScore(next);
      return { ...next, civicPoints: score, badge: computeTierBadge(score) };
    });
  }, []);

  const addComment = useCallback(
    (reportId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const comment: CivicComment = {
        id: `c-${Date.now()}`,
        author: userProfile.handle,
        badge: userProfile.badge,
        text: trimmed,
        createdAt: 'Just now',
      };
      setRawReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, comments: [...r.comments, comment] } : r
        )
      );
      setUserProfile((prev) => {
        const next = { ...prev, commentsPosted: prev.commentsPosted + 1 };
        const score = computeCivicScore(next);
        return { ...next, civicPoints: score, badge: computeTierBadge(score) };
      });
    },
    [userProfile.handle, userProfile.badge]
  );

  const verifyFix = useCallback(
    (reportId: string, afterImageUrl: string, confidence: number, summary: string) => {
      setRawReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? {
                ...r,
                status: 'resolved',
                afterImageUrl,
                verificationConfidence: confidence,
                verificationSummary: summary,
                verifiedByHandle: userProfile.handle,
              }
            : r
        )
      );
      setUserProfile((prev) => {
        const next = { ...prev, fixesVerified: prev.fixesVerified + 1 };
        const score = computeCivicScore(next);
        return { ...next, civicPoints: score, badge: computeTierBadge(score) };
      });
    },
    [userProfile.handle]
  );

  const value: CivicContextValue = {
    reports,
    userProfile,
    guestMode,
    enterGuestMode,
    exitGuestMode,
    activeTab,
    setActiveTab,
    userLocation,
    locationNotice,
    storageWarning,
    isHydrated,
    showSplash,
    dismissSplash,
    signInCustom,
    signOut,
    updateProfile,
    addReport,
    deleteReport,
    findDuplicateNearby,
    mergeDuplicateReport,
    boostReport,
    addComment,
    verifyFix,
  };

  return <CivicContext.Provider value={value}>{children}</CivicContext.Provider>;
}

export function useCivic() {
  const ctx = useContext(CivicContext);
  if (!ctx) {
    throw new Error('useCivic must be used within a CivicProvider');
  }
  return ctx;
}
