/**
 * @license
 * Akhanei.Com — Live Sponsored Ad Placement Renderer & Impression/Click Tracker
 * Transparently renders active approved campaigns from `adBookings` within their scheduled dates.
 */

import React, { useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError, normalizeExternalUrl } from '../../utils/media';
import { trackGa4Event } from '../../utils/analytics';
import { ExternalLink, Megaphone } from 'lucide-react';

export type AdSlotPlacementId =
  | 'slot_hero_banner'
  | 'slot_header_banner'
  | 'slot_classifieds_sidebar'
  | 'slot_infeed_banner'
  | 'slot_jobs_education_banner'
  | 'slot_footer_partner_banner';

interface SponsoredAdSlotProps {
  placementId: AdSlotPlacementId;
  variant?: 'banner' | 'sidebar' | 'compact';
  className?: string;
}

const PLACEMENT_ALIASES: Record<AdSlotPlacementId, string[]> = {
  slot_hero_banner: ['slot_hero_banner'],
  slot_header_banner: ['slot_header_banner', 'slot_nav_leaderboard'],
  slot_classifieds_sidebar: ['slot_classifieds_sidebar', 'slot_sidebar_sticky'],
  slot_infeed_banner: ['slot_infeed_banner', 'slot_category_infeed'],
  slot_jobs_education_banner: ['slot_jobs_education_banner'],
  slot_footer_partner_banner: ['slot_footer_partner_banner']
};

export const SponsoredAdSlot: React.FC<SponsoredAdSlotProps> = ({
  placementId,
  variant = 'banner',
  className = ''
}) => {
  const { adBookings, setCurrentView, language } = useApp();
  const isEn = language === 'en';

  const activeBooking = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const validIds = PLACEMENT_ALIASES[placementId] || [placementId];
    return adBookings.find(
      b =>
        validIds.includes(b.placementId) &&
        b.status === 'active' &&
        Boolean(b.bannerImageUrl) &&
        b.startDate <= todayIso &&
        b.endDate >= todayIso
    );
  }, [adBookings, placementId]);

  useEffect(() => {
    if (!activeBooking || typeof window === 'undefined') return;
    const sessionKey = `akhanei_ad_imp_${activeBooking.id}`;
    try {
      if (window.sessionStorage.getItem(sessionKey)) return;
      window.sessionStorage.setItem(sessionKey, '1');
    } catch {
      // ignore sessionStorage restriction
    }
    fetch(`/api/ad-bookings/${encodeURIComponent(activeBooking.id)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'impression' })
    }).catch(() => {});
  }, [activeBooking?.id]);

  if (!activeBooking) {
    return null;
  }

  const safeHref = normalizeExternalUrl(activeBooking.targetUrl) || 'https://akhanei.com';

  const handleTrackClick = () => {
    trackGa4Event('ad_slot_click', {
      placement_id: placementId,
      booking_code: activeBooking.bookingCode
    });
    fetch(`/api/ad-bookings/${encodeURIComponent(activeBooking.id)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'click' }),
      keepalive: true
    }).catch(() => {});
  };

  if (variant === 'sidebar') {
    return (
      <aside
        aria-label={isEn ? 'Sponsored Advertisement' : 'স্পনসর্ড বিজ্ঞাপন'}
        className={`rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-2.5 ${className}`}
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
          <span>{isEn ? 'Sponsored' : 'বিজ্ঞাপন'}</span>
          <button
            type="button"
            onClick={() => setCurrentView('advertise')}
            className="inline-flex items-center gap-1 text-[#0284C7] hover:underline dark:text-sky-400 font-bold"
          >
            <Megaphone className="h-3 w-3" />
            <span>{isEn ? 'Advertise here' : 'বিজ্ঞাপন দিন'}</span>
          </button>
        </div>

        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={handleTrackClick}
          className="block group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
        >
          <div className="aspect-[4/3] w-full overflow-hidden">
            <img
              src={resolveMediaUrl(activeBooking.bannerImageUrl)}
              alt={activeBooking.placementName || 'Sponsored Campaign'}
              referrerPolicy="no-referrer"
              onError={handleMediaError}
              className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
            />
          </div>
          <div className="px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <span className="truncate">{activeBooking.advertiserName}</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#0284C7] shrink-0" />
          </div>
        </a>
      </aside>
    );
  }

  return (
    <aside
      aria-label={isEn ? 'Sponsored Advertisement' : 'স্পনসর্ড বিজ্ঞাপন'}
      className={`rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-2 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
        <span>
          {isEn ? 'Sponsored Placement' : 'স্পনসর্ড বিজ্ঞাপন'} · {activeBooking.advertiserName}
        </span>
        <button
          type="button"
          onClick={() => setCurrentView('advertise')}
          className="inline-flex items-center gap-1 text-[#0284C7] hover:underline dark:text-sky-400 font-bold"
        >
          <Megaphone className="h-3 w-3" />
          <span>{isEn ? 'Book ad slot' : 'বিজ্ঞাপন দিন'}</span>
        </button>
      </div>

      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={handleTrackClick}
        className={`block group overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 ${
          variant === 'compact' ? 'max-h-36' : 'max-h-52'
        }`}
      >
        <img
          src={resolveMediaUrl(activeBooking.bannerImageUrl)}
          alt={activeBooking.placementName || 'Sponsored Campaign'}
          referrerPolicy="no-referrer"
          onError={handleMediaError}
          className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-200"
        />
      </a>
    </aside>
  );
};
