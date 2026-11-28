import type { CivicReport, UserProfile } from '@/types/civic';

export const REPORTS_STORAGE_KEY = 'civicsnap_reports_v1';
export const USER_STORAGE_KEY = 'civicsnap_user_v1';

export function loadReportsFromStorage(): CivicReport[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CivicReport[]) : null;
  } catch {
    return null;
  }
}

export function saveReportsToStorage(reports: CivicReport[]): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      return {
        ok: false,
        error: 'Storage quota exceeded. Older photos may not persist across reloads.',
      };
    }
    return { ok: false, error: 'Unable to save reports locally.' };
  }
}

export function loadUserFromStorage(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveUserToStorage(user: UserProfile): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      return { ok: false, error: 'Storage quota exceeded.' };
    }
    return { ok: false, error: 'Unable to save profile locally.' };
  }
}

