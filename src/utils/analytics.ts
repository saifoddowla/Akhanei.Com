/**
 * @license
 * Akhanei (এখানেই) — Google Analytics 4 (GA4) & Core Web Vitals Performance Monitor
 * Non-blocking, zero PII, respects private admin/account exclusions.
 */

export interface CapturedWebVitals {
  ttfbMs: number | null;
  domInteractiveMs: number | null;
  lcpMs: number | null;
  cls: number | null;
  inpMs: number | null;
  sampledAt: string | null;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __akhaneiGa4Id?: string;
    __akhaneiWebVitals?: CapturedWebVitals;
  }
}

const GA4_ID_REGEX = /^G-[A-Z0-9]{6,16}$/;
const GSC_TOKEN_REGEX = /^[A-Za-z0-9_-]{8,120}$/;

const PRIVATE_PREFIXES = ['/admin', '/master-root', '/dashboard', '/vendor', '/tutorconnect/dashboard'];

export function isPrivatePath(pathname: string): boolean {
  const clean = pathname.toLowerCase();
  return PRIVATE_PREFIXES.some(p => clean.startsWith(p));
}

export function resolveGa4MeasurementId(settingsId?: string): string {
  const envVal =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA4_MEASUREMENT_ID
      ? String(import.meta.env.VITE_GA4_MEASUREMENT_ID).trim().toUpperCase()
      : '';
  if (GA4_ID_REGEX.test(envVal)) return envVal;
  const dbVal = String(settingsId || '').trim().toUpperCase();
  if (GA4_ID_REGEX.test(dbVal)) return dbVal;
  return '';
}

export function resolveGscVerificationToken(settingsToken?: string): string {
  const envVal =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_GSC_VERIFICATION_CODE
      ? String(import.meta.env.VITE_GSC_VERIFICATION_CODE).trim()
      : '';
  if (GSC_TOKEN_REGEX.test(envVal)) return envVal;
  const dbVal = String(settingsToken || '').trim();
  if (GSC_TOKEN_REGEX.test(dbVal)) return dbVal;
  return '';
}

export function ensureGa4Initialized(measurementId: string): boolean {
  if (typeof window === 'undefined' || !GA4_ID_REGEX.test(measurementId)) {
    return false;
  }
  if (window.__akhaneiGa4Id === measurementId && typeof window.gtag === 'function') {
    return true;
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  const scriptId = 'akhanei-ga4-script';
  if (!document.getElementById(scriptId)) {
    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
    window.gtag('js', new Date());
  }

  window.gtag('config', measurementId, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false
  });
  window.__akhaneiGa4Id = measurementId;
  return true;
}

export function trackGa4PageView(params: {
  path: string;
  title: string;
  language: 'bn' | 'en';
  isPrivate?: boolean;
}): void {
  if (typeof window === 'undefined' || params.isPrivate || isPrivatePath(params.path)) {
    return;
  }
  if (!window.__akhaneiGa4Id || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', 'page_view', {
    page_title: params.title,
    page_location: window.location.href,
    page_path: params.path,
    language: params.language
  });
}

export function trackGa4Event(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || isPrivatePath(window.location.pathname)) {
    return;
  }
  if (!window.__akhaneiGa4Id || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', eventName, params || {});
}

let webVitalsInitialized = false;

export function startWebVitalsCollection(): void {
  if (typeof window === 'undefined' || webVitalsInitialized) return;
  webVitalsInitialized = true;

  const state: CapturedWebVitals = {
    ttfbMs: null,
    domInteractiveMs: null,
    lcpMs: null,
    cls: 0,
    inpMs: null,
    sampledAt: new Date().toISOString()
  };
  window.__akhaneiWebVitals = state;

  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries.length > 0) {
      const nav = navEntries[0];
      state.ttfbMs = Math.max(0, Math.round(nav.responseStart - nav.requestStart));
      state.domInteractiveMs = Math.max(0, Math.round(nav.domInteractive - nav.startTime));
    }
  } catch {
    // Performance Navigation Timing unavailable
  }

  if (typeof PerformanceObserver === 'undefined') return;

  try {
    const lcpObs = new PerformanceObserver(list => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) {
        state.lcpMs = Math.round(last.startTime);
        state.sampledAt = new Date().toISOString();
      }
    });
    lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Unsupported metric
  }

  try {
    let clsValue = 0;
    const clsObs = new PerformanceObserver(list => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value?: number;
        hadRecentInput?: boolean;
      })[]) {
        if (!entry.hadRecentInput && typeof entry.value === 'number') {
          clsValue += entry.value;
          state.cls = Number(clsValue.toFixed(4));
          state.sampledAt = new Date().toISOString();
        }
      }
    });
    clsObs.observe({ type: 'layout-shift', buffered: true });
  } catch {
    // Unsupported metric
  }

  try {
    const inpObs = new PerformanceObserver(list => {
      for (const entry of list.getEntries() as (PerformanceEntry & { duration?: number })[]) {
        if (typeof entry.duration === 'number') {
          const ms = Math.round(entry.duration);
          if (state.inpMs === null || ms > state.inpMs) {
            state.inpMs = ms;
            state.sampledAt = new Date().toISOString();
          }
        }
      }
    });
    inpObs.observe({ type: 'event', buffered: true });
  } catch {
    // Unsupported metric
  }
}

export function getCapturedWebVitals(): CapturedWebVitals {
  if (typeof window === 'undefined') {
    return { ttfbMs: null, domInteractiveMs: null, lcpMs: null, cls: null, inpMs: null, sampledAt: null };
  }
  if (!webVitalsInitialized) {
    startWebVitalsCollection();
  }
  return (
    window.__akhaneiWebVitals || {
      ttfbMs: null,
      domInteractiveMs: null,
      lcpMs: null,
      cls: null,
      inpMs: null,
      sampledAt: null
    }
  );
}
