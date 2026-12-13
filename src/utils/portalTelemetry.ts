/**
 * @license
 * Akhanei (এখানেই) — Non-blocking First-Party Portal Click & Tool Usage Telemetry
 */

import type { PortalAnalyticsEventType } from '../types/portal';
import { trackGa4Event } from './analytics';

export interface TrackPortalEventPayload {
  eventType: PortalAnalyticsEventType;
  module: 'deals' | 'ai_tools' | 'bd_services' | 'guides' | 'tools' | 'calculators';
  itemId?: string;
  itemSlug?: string;
  itemTitle?: string;
  targetUrl?: string;
}

export function trackPortalEvent(payload: TrackPortalEventPayload): void {
  if (typeof window === 'undefined') return;
  trackGa4Event(payload.eventType, {
    portal_module: payload.module,
    item_slug: payload.itemSlug || '',
    item_title: payload.itemTitle || ''
  });
  try {
    const body = JSON.stringify({
      ...payload,
      referrerPath: window.location.pathname
    });
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      const queued = navigator.sendBeacon('/api/portal/track-event', blob);
      if (queued) return;
    }
    fetch('/api/portal/track-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    }).catch(() => {});
  } catch {
    // Non-blocking telemetry must never disrupt user navigation
  }
}
