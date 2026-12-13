/**
 * @license
 * Akhanei.Com — 30-Day Referral & Affiliate Attribution Helper
 */

const STORAGE_KEY = 'akhanei_ref_attribution_v1';
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const REF_CODE_REGEX = /^[A-Za-z0-9_-]{3,32}$/;

interface StoredAttribution {
  code: string;
  capturedAt: number;
}

export function captureReferralFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get('ref') || '').trim();
    if (!raw || !REF_CODE_REGEX.test(raw)) {
      return getActiveReferralCode();
    }
    const payload: StoredAttribution = {
      code: raw,
      capturedAt: Date.now()
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return raw;
  } catch {
    return null;
  }
}

export function getActiveReferralCode(excludeSelfCode?: string | null): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAttribution>;
    if (!parsed?.code || typeof parsed.capturedAt !== 'number') {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (Date.now() - parsed.capturedAt > TTL_MS || !REF_CODE_REGEX.test(parsed.code)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (excludeSelfCode && parsed.code.toUpperCase() === excludeSelfCode.toUpperCase()) {
      return null;
    }
    return parsed.code;
  } catch {
    return null;
  }
}
