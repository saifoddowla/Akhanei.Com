/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 1: Deals, Coupons, Price Comparison & Merchant Directory
 * Bilingual (bn/en) verified shopping deals platform with transparent affiliate/sponsored
 * disclosures, automatic expiration handling, coupon copying, and side-by-side comparison.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import type { PortalDeal, PortalDealMerchant } from '../../../types/portal';
import { resolveMediaUrl, handleMediaError, normalizeExternalUrl } from '../../../utils/media';
import { ShareContentButton } from '../../common/ShareContentButton';
import { trackPortalEvent } from '../../../utils/portalTelemetry';
import { Pagination } from '../../common/Pagination';
import { ResponsiveModal } from '../../common/ResponsiveModal';
import {
  Tag,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  Store,
  Scale,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Percent,
  X,
  Info,
  ShoppingBag
} from 'lucide-react';

type DealsTab = 'all' | 'featured' | 'trending' | 'discounted' | 'coupons' | 'expired' | 'merchants';
type SortOption = 'featured' | 'discount_desc' | 'price_asc' | 'price_desc' | 'newest';

const CATEGORY_LABELS: Record<string, { bn: string; en: string }> = {
  all: { bn: 'সকল ক্যাটাগরি', en: 'All Categories' },
  smart_gadgets: { bn: 'স্মার্ট গ্যাজেট', en: 'Smart Gadgets' },
  scripts_software: { bn: 'সফটওয়্যার ও থিম', en: 'Software & Themes' },
  templates_design: { bn: 'টেমপ্লেট ও ডিজাইন', en: 'Templates & Design' },
  business_resell: { bn: 'ড্রপশিপ ও রিসেলিং', en: 'Dropship & Resell' },
  ebooks_learning: { bn: 'ই-বুক ও গাইড', en: 'e-Books & Learning' },
  ai_productivity_packs: { bn: 'এআই প্রোডাক্টিভিটি', en: 'AI Productivity' }
};

function formatBdt(paisa: number): string {
  return `৳${Math.round(paisa / 100).toLocaleString('en-US')}`;
}

function formatIsoDate(iso: string | null | undefined, lang: 'bn' | 'en'): string {
  if (!iso) return lang === 'en' ? 'Ongoing' : 'চলমান';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'bn-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export const DealsModule: React.FC = () => {
  const {
    language,
    setCurrentView,
    selectedListingSlug,
    setSelectedProductId,
    showNotification
  } = useApp();
  const isEn = language === 'en';

  const [deals, setDeals] = useState<PortalDeal[]>([]);
  const [merchants, setMerchants] = useState<PortalDealMerchant[]>([]);
  const [stats, setStats] = useState({
    totalActive: 0,
    totalExpired: 0,
    featuredCount: 0,
    trendingCount: 0,
    withCouponCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & UI state
  const [activeTab, setActiveTab] = useState<DealsTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [merchantFilter, setMerchantFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;

  // Comparison & coupon copy state
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Detail view state when /deals/:slug/
  const [detailDeal, setDetailDeal] = useState<PortalDeal | null>(null);
  const [detailMerchant, setDetailMerchant] = useState<PortalDealMerchant | null>(null);
  const [relatedDeals, setRelatedDeals] = useState<PortalDeal[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Fetch main catalog
  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/portal/deals?limit=50');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!active) return;
        setDeals(Array.isArray(data.deals) ? data.deals : []);
        setMerchants(Array.isArray(data.merchants) ? data.merchants : []);
        if (data.stats) setStats(data.stats);
      } catch (err) {
        if (!active) return;
        console.error('Failed to load deals:', err);
        setError(
          isEn
            ? 'Unable to load verified deals right now. Please try again.'
            : 'যাচাইকৃত ডিলস লোড করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।'
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadCatalog();
    return () => {
      active = false;
    };
  }, [isEn]);

  // Fetch individual deal detail when slug changes
  useEffect(() => {
    if (!selectedListingSlug) {
      setDetailDeal(null);
      setDetailMerchant(null);
      setRelatedDeals([]);
      setDetailError(null);
      return;
    }

    let active = true;
    const loadDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);
      try {
        const res = await fetch(`/api/portal/deals/${encodeURIComponent(selectedListingSlug)}`);
        if (!res.ok) {
          throw new Error(res.status === 404 ? '404' : `HTTP ${res.status}`);
        }
        const data = await res.json();
        if (!active) return;
        setDetailDeal(data.deal || null);
        setDetailMerchant(data.merchant || null);
        setRelatedDeals(Array.isArray(data.relatedDeals) ? data.relatedDeals : []);
      } catch (err) {
        if (!active) return;
        const msg = err instanceof Error && err.message === '404'
          ? isEn
            ? 'The requested deal was not found or is no longer published.'
            : 'অনুরোধকৃত ডিলটি খুঁজে পাওয়া যায়নি বা আর প্রকাশিত নেই।'
          : isEn
          ? 'Could not load deal details.'
          : 'ডিলের বিস্তারিত তথ্য লোড করা যায়নি।';
        setDetailError(msg);
      } finally {
        if (active) setDetailLoading(false);
      }
    };
    void loadDetail();
    return () => {
      active = false;
    };
  }, [selectedListingSlug, isEn]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, searchQuery, categoryFilter, merchantFilter, sortBy]);

  const handleCopyCoupon = async (code: string, isExpired: boolean) => {
    if (isExpired) {
      showNotification(isEn ? 'This coupon has expired.' : 'এই কুপন কোডের মেয়াদ শেষ হয়ে গেছে।');
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showNotification(
        isEn ? `Coupon "${code}" copied!` : `কুপন কোড "${code}" কপি হয়েছে!`
      );
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      showNotification(isEn ? 'Could not copy coupon code.' : 'কুপন কোড কপি করা যায়নি।');
    }
  };

  const toggleCompare = (dealId: string) => {
    setCompareIds(prev => {
      if (prev.includes(dealId)) return prev.filter(id => id !== dealId);
      if (prev.length >= 3) {
        showNotification(
          isEn
            ? 'You can compare up to 3 deals side by side.'
            : 'একসাথে সর্বোচ্চ ৩টি ডিল তুলনা করা যাবে।'
        );
        return prev;
      }
      return [...prev, dealId];
    });
  };

  const handleOpenOffer = (deal: PortalDeal, targetUrl: string) => {
    const isAff = Boolean(deal.isAffiliate && deal.affiliateUrl && targetUrl === deal.affiliateUrl);
    trackPortalEvent({
      eventType: isAff ? 'affiliate_click' : 'deal_outbound',
      module: 'deals',
      itemId: deal.id,
      itemSlug: deal.slug,
      itemTitle: deal.titleEn || deal.titleBn,
      targetUrl
    });
    if (targetUrl.startsWith('/marketplace/') && deal.marketplaceProductId) {
      setSelectedProductId(deal.marketplaceProductId);
      setCurrentView('marketplace', { marketCategory: 'all' });
      return;
    }
    if (targetUrl.startsWith('/affiliate/')) {
      setCurrentView('affiliate');
      return;
    }
    if (targetUrl.startsWith('/')) {
      window.location.assign(targetUrl);
      return;
    }
    if (/^https?:\/\//i.test(targetUrl)) {
      const link = document.createElement('a');
      link.href = targetUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  const filteredDeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = deals.filter(d => {
      if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
      if (merchantFilter !== 'all' && d.merchantId !== merchantFilter) return false;
      if (activeTab === 'featured' && (!d.isFeatured || d.isExpired)) return false;
      if (activeTab === 'trending' && (!d.isTrending || d.isExpired)) return false;
      if (activeTab === 'discounted' && (d.discountPercent <= 0 || d.isExpired)) return false;
      if (activeTab === 'coupons' && (!d.couponCode || d.isExpired)) return false;
      if (activeTab === 'expired' && !d.isExpired) return false;
      if (q) {
        const text = [
          d.titleBn,
          d.titleEn,
          d.descriptionBn,
          d.descriptionEn,
          d.merchantName,
          d.category,
          d.couponCode || ''
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'discount_desc') {
      list = [...list].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || b.discountPercent - a.discountPercent);
    } else if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || a.currentPricePaisa - b.currentPricePaisa);
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || b.currentPricePaisa - a.currentPricePaisa);
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => Number(a.isExpired) - Number(b.isExpired) || Date.parse(b.lastVerifiedAt) - Date.parse(a.lastVerifiedAt));
    } else {
      list = [...list].sort(
        (a, b) =>
          Number(a.isExpired) - Number(b.isExpired) ||
          Number(b.isFeatured) - Number(a.isFeatured) ||
          Number(b.isTrending) - Number(a.isTrending) ||
          b.discountPercent - a.discountPercent
      );
    }
    return list;
  }, [deals, categoryFilter, merchantFilter, activeTab, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredDeals.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedDeals = filteredDeals.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const comparedDeals = useMemo(
    () => compareIds.map(id => deals.find(d => d.id === id)).filter((d): d is PortalDeal => Boolean(d)),
    [compareIds, deals]
  );

  const compareSpecKeys = useMemo(() => {
    const keys = new Set<string>();
    comparedDeals.forEach(d => {
      Object.keys(d.compareSpecs || {}).forEach(k => keys.add(k));
    });
    return Array.from(keys);
  }, [comparedDeals]);

  const getAvailabilityBadge = (deal: PortalDeal) => {
    if (deal.isExpired || deal.availabilityStatus === 'expired') {
      return {
        label: isEn ? 'Expired' : 'মেয়াদোত্তীর্ণ',
        cls: 'bg-slate-700 text-white'
      };
    }
    if (deal.availabilityStatus === 'limited_stock') {
      return {
        label: isEn ? 'Limited Stock' : 'সীমিত স্টক',
        cls: 'bg-amber-600 text-white'
      };
    }
    if (deal.availabilityStatus === 'out_of_stock') {
      return {
        label: isEn ? 'Out of Stock' : 'স্টক শেষ',
        cls: 'bg-red-700 text-white'
      };
    }
    return {
      label: isEn ? 'In Stock · Active' : 'স্টকে আছে · সক্রিয়',
      cls: 'bg-emerald-700 text-white'
    };
  };

  // ---------------------------------------------------------------------------
  // INDIVIDUAL DEAL DETAIL VIEW (/deals/:slug/)
  // ---------------------------------------------------------------------------
  if (selectedListingSlug) {
    return (
      <div className="mx-auto max-w-6xl px-4 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('deals')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? 'Back to All Deals' : 'সকল ডিলস-এ ফিরুন'}</span>
          </button>

          {detailDeal && (
            <ShareContentButton
              title={isEn ? detailDeal.titleEn : detailDeal.titleBn}
              path={`/deals/${encodeURIComponent(detailDeal.slug)}/`}
              imageUrl={detailDeal.imageUrl}
              description={isEn ? detailDeal.descriptionEn : detailDeal.descriptionBn}
            />
          )}
        </div>

        {detailLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {isEn ? 'Loading verified deal details...' : 'যাচাইকৃত ডিলের তথ্য লোড হচ্ছে...'}
          </div>
        ) : detailError || !detailDeal ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center space-y-4 dark:border-red-900/50 dark:bg-slate-900">
            <AlertTriangle className="h-8 w-8 text-red-600 mx-auto" />
            <p className="text-sm font-bold text-slate-900 dark:text-white">{detailError}</p>
            <button
              type="button"
              onClick={() => setCurrentView('deals')}
              className="rounded-xl bg-[#0B2545] px-4 py-2 text-xs font-bold text-white"
            >
              {isEn ? 'Browse Active Deals' : 'সক্রিয় ডিলস দেখুন'}
            </button>
          </div>
        ) : (
          <>
            {/* Affiliate & Sponsored Transparency Notice */}
            {(detailDeal.isAffiliate || detailDeal.isSponsored) && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <div className="flex items-center gap-2 font-medium">
                  <Info className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                  <span>
                    {detailDeal.isSponsored && (isEn ? '[Sponsored Placement] ' : '[স্পনসর্ড বিজ্ঞাপন] ')}
                    {detailDeal.isAffiliate
                      ? isEn
                        ? 'Affiliate Disclosure: Akhanei.Com may earn a transparent commission if you buy via the partner link at no extra cost to you.'
                        : 'অ্যাফিলিয়েট ডিসক্লোজার: পার্টনার লিংকের মাধ্যমে ক্রয়ে আপনার কোনো অতিরিক্ত খরচ ছাড়াই Akhanei.Com কমিশন পেতে পারে।'
                      : isEn
                      ? 'This featured listing is marked as sponsored by the verified merchant.'
                      : 'এই ডিলটি যাচাইকৃত মার্চেন্ট কর্তৃক স্পনসর্ড হিসেবে তালিকাভুক্ত।'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentView('affiliate_disclosure')}
                  className="font-bold underline hover:text-amber-800 dark:hover:text-amber-100"
                >
                  {isEn ? 'Read Disclosure' : 'নীতিমালা দেখুন'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Product Image & Verification Badge */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                  <img
                    src={resolveMediaUrl(detailDeal.imageUrl)}
                    alt={isEn ? detailDeal.titleEn : detailDeal.titleBn}
                    onError={handleMediaError}
                    className={`w-full h-full object-cover ${detailDeal.isExpired ? 'grayscale opacity-75' : ''}`}
                  />
                  {detailDeal.discountPercent > 0 && (
                    <span className="absolute top-3 left-3 rounded-lg bg-[#DC2626] px-2.5 py-1 text-xs font-extrabold text-white shadow">
                      -{detailDeal.discountPercent}% {isEn ? 'OFF' : 'ছাড়'}
                    </span>
                  )}
                  <span className={`absolute top-3 right-3 rounded-lg px-2.5 py-1 text-xs font-extrabold shadow ${getAvailabilityBadge(detailDeal).cls}`}>
                    {getAvailabilityBadge(detailDeal).label}
                  </span>
                </div>

                {/* Verification Metadata Box */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      {isEn ? 'Last Verified' : 'সর্বশেষ যাচাই'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {formatIsoDate(detailDeal.lastVerifiedAt, language)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      {isEn ? 'Offer Expiration' : 'অফার মেয়াদ'}
                    </span>
                    <span className={`font-bold inline-flex items-center gap-1 ${detailDeal.isExpired ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'}`}>
                      <Clock className="h-3.5 w-3.5" />
                      {formatIsoDate(detailDeal.expiresAt, language)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      {isEn ? 'Category' : 'ক্যাটাগরি'}
                    </span>
                    <span className="font-bold text-[#0284C7] dark:text-sky-400">
                      {isEn
                        ? CATEGORY_LABELS[detailDeal.category]?.en || detailDeal.category
                        : CATEGORY_LABELS[detailDeal.category]?.bn || detailDeal.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Price Breakdown, Coupon, Actions & Merchant Info */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    <Store className="h-3.5 w-3.5 text-[#0284C7]" />
                    {detailMerchant ? (isEn ? detailMerchant.nameEn : detailMerchant.nameBn) : detailDeal.merchantName}
                  </span>
                  {detailDeal.isFeatured && (
                    <span className="rounded-md bg-[#0B2545] px-2.5 py-1 text-xs font-bold text-white">
                      {isEn ? 'Featured Deal' : 'ফিচার্ড ডিল'}
                    </span>
                  )}
                  {detailDeal.isTrending && (
                    <span className="rounded-md bg-orange-600 px-2.5 py-1 text-xs font-bold text-white">
                      {isEn ? 'Trending' : 'ট্রেন্ডিং'}
                    </span>
                  )}
                  {detailDeal.isSponsored && (
                    <span className="rounded-md border border-amber-400 bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-900/40 dark:text-amber-300">
                      {isEn ? 'Sponsored' : 'স্পনসর্ড'}
                    </span>
                  )}
                  {detailDeal.isAffiliate && (
                    <span className="rounded-md border border-sky-300 bg-sky-50 px-2 py-0.5 text-xs font-bold text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                      {isEn ? 'Affiliate Link' : 'অ্যাফিলিয়েট'}
                    </span>
                  )}
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white leading-tight">
                    {isEn ? detailDeal.titleEn : detailDeal.titleBn}
                  </h1>
                  <p className="mt-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {isEn ? detailDeal.descriptionEn : detailDeal.descriptionBn}
                  </p>
                </div>

                {/* Price Comparison Card */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {isEn ? 'Verified Deal Price' : 'যাচাইকৃত বর্তমান মূল্য'}
                    </div>
                    <div className="flex items-baseline gap-3 mt-1">
                      <span className="text-3xl font-extrabold text-[#DC2626] dark:text-orange-400 tabular-nums">
                        {formatBdt(detailDeal.currentPricePaisa)}
                      </span>
                      {detailDeal.originalPricePaisa > detailDeal.currentPricePaisa && (
                        <span className="text-base font-bold text-slate-400 line-through tabular-nums">
                          {formatBdt(detailDeal.originalPricePaisa)}
                        </span>
                      )}
                    </div>
                    {detailDeal.originalPricePaisa > detailDeal.currentPricePaisa && (
                      <div className="mt-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {isEn
                          ? `You save ${formatBdt(detailDeal.originalPricePaisa - detailDeal.currentPricePaisa)} (${detailDeal.discountPercent}% verified discount)`
                          : `সাশ্রয় ${formatBdt(detailDeal.originalPricePaisa - detailDeal.currentPricePaisa)} (${detailDeal.discountPercent}% যাচাইকৃত ছাড়)`}
                      </div>
                    )}
                  </div>

                  {detailDeal.couponCode && (
                    <div className="rounded-xl border border-dashed border-[#0284C7] bg-white px-4 py-2.5 dark:bg-slate-900">
                      <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                        {isEn ? 'Promo / Coupon Code' : 'কুপন কোড'}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[#0B2545] dark:text-sky-300">
                          {detailDeal.couponCode}
                        </span>
                        <button
                          type="button"
                          disabled={detailDeal.isExpired}
                          onClick={() => handleCopyCoupon(detailDeal.couponCode!, detailDeal.isExpired)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0284C7] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#0B2545] disabled:opacity-50"
                        >
                          {copiedCode === detailDeal.couponCode ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{isEn ? 'Copy' : 'কপি'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action CTAs */}
                {detailDeal.isExpired ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200 space-y-2">
                    <p className="font-bold">
                      {isEn
                        ? 'This promotional offer has automatically expired based on its end date.'
                        : 'নির্ধারিত সময়সীমা শেষ হওয়ায় এই প্রমোশনাল অফারটি স্বয়ংক্রিয়ভাবে মেয়াদোত্তীর্ণ হয়েছে।'}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenOffer(detailDeal, detailDeal.officialUrl)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Check Regular Listing Price' : 'নিয়মিত বাজার মূল্য যাচাই করুন'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenOffer(detailDeal, detailDeal.officialUrl)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0B2545] px-5 py-3 text-xs font-extrabold text-white shadow hover:bg-[#0284C7] transition-colors"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>{isEn ? 'Go to Official Offer' : 'অফিসিয়াল অফারে যান'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>

                    {detailDeal.isAffiliate && detailDeal.affiliateUrl && (
                      <button
                        type="button"
                        onClick={() => handleOpenOffer(detailDeal, detailDeal.affiliateUrl!)}
                        className="inline-flex items-center gap-2 rounded-xl border border-sky-500 bg-sky-50 px-4 py-3 text-xs font-extrabold text-sky-900 hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200"
                      >
                        <span>{isEn ? 'Open Partner Affiliate Link' : 'পার্টনার অ্যাফিলিয়েট লিংক'}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        toggleCompare(detailDeal.id);
                        if (!compareIds.includes(detailDeal.id) && compareIds.length >= 1) {
                          setIsCompareOpen(true);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Scale className="h-4 w-4 text-[#0284C7]" />
                      <span>
                        {compareIds.includes(detailDeal.id)
                          ? isEn
                            ? 'Added to Compare'
                            : 'তুলনায় যুক্ত'
                          : isEn
                          ? 'Add to Compare'
                          : 'তুলনা করুন'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Structured Comparison Specifications */}
                {Object.keys(detailDeal.compareSpecs || {}).length > 0 && (
                  <div className="pt-2 space-y-2">
                    <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
                      {isEn ? 'Verified Offer Specifications' : 'যাচাইকৃত অফারের বিবরণ'}
                    </h2>
                    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                      {Object.entries(detailDeal.compareSpecs).map(([k, v]) => (
                        <div key={k} className="grid grid-cols-2 px-4 py-2.5 text-xs">
                          <span className="font-semibold text-slate-600 dark:text-slate-400 capitalize">
                            {k.replace(/_/g, ' ')}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Merchant Profile Summary */}
                {detailMerchant && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-3 dark:border-slate-800 dark:bg-slate-950">
                    <img
                      src={resolveMediaUrl(detailMerchant.logoUrl)}
                      alt={isEn ? detailMerchant.nameEn : detailMerchant.nameBn}
                      onError={handleMediaError}
                      className="h-12 w-12 rounded-lg object-cover border border-slate-200 shrink-0 dark:border-slate-700"
                    />
                    <div className="min-w-0 flex-1 space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {isEn ? detailMerchant.nameEn : detailMerchant.nameBn}
                        </span>
                        {detailMerchant.isVerified && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <ShieldCheck className="h-3 w-3" /> {isEn ? 'Verified Merchant' : 'যাচাইকৃত মার্চেন্ট'}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400">
                        {isEn ? detailMerchant.descriptionEn : detailMerchant.descriptionBn}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isEn ? detailMerchant.disclosureNoteEn : detailMerchant.disclosureNoteBn}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Related Deals */}
            {relatedDeals.length > 0 && (
              <section className="space-y-4 pt-4">
                <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
                  {isEn ? 'Related Verified Deals & Price Alternatives' : 'সম্পর্কিত যাচাইকৃত ডিলস ও বিকল্প'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {relatedDeals.map(rel => (
                    <div
                      key={rel.id}
                      onClick={() => setCurrentView('deals', { slug: rel.slug })}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                        <img
                          src={resolveMediaUrl(rel.imageUrl)}
                          alt={isEn ? rel.titleEn : rel.titleBn}
                          onError={handleMediaError}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3.5 space-y-1.5">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-2">
                          {isEn ? rel.titleEn : rel.titleBn}
                        </p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-[#DC2626] dark:text-orange-400 tabular-nums">
                            {formatBdt(rel.currentPricePaisa)}
                          </span>
                          {rel.discountPercent > 0 && (
                            <span className="rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-bold text-red-700 dark:bg-red-950 dark:text-red-300">
                              -{rel.discountPercent}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // DEALS DISCOVERY, PRICE COMPARISON & MERCHANT DIRECTORY (/deals/)
  // ---------------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-6 pb-20">
      {/* Breadcrumb & Quick Stats Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isEn ? 'Back to Home' : 'হোমে ফিরুন'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300">
            {stats.totalActive} {isEn ? 'Active Deals' : 'সক্রিয় ডিল'}
          </span>
          <span className="rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-sky-900 dark:bg-sky-950/50 dark:border-sky-800 dark:text-sky-300">
            {merchants.length} {isEn ? 'Verified Merchants' : 'যাচাইকৃত মার্চেন্ট'}
          </span>
          <span className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
            {stats.withCouponCount} {isEn ? 'Coupons' : 'কুপন কোড'}
          </span>
        </div>
      </div>

      {/* Hero Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B2545] text-white shrink-0 dark:bg-sky-600">
              <Tag className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white">
                {isEn
                  ? 'Deals, Discounts & Price Comparison Hub'
                  : 'যাচাইকৃত ডিলস, কুপন ও প্রাইস কম্পারিজন হাব'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">
                {isEn
                  ? 'Compare real verified prices, exact discount percentages, active coupons, and official merchant offers with transparent expiration dates.'
                  : 'সঠিক যাচাইকৃত মূল্য, প্রকৃত ছাড়ের হার, সক্রিয় কুপন কোড ও অফিশিয়াল মার্চেন্ট অফার তুলনা করুন—সর্বশেষ যাচাই ও মেয়াদসহ।'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              disabled={comparedDeals.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0284C7] bg-sky-50 px-4 py-2.5 text-xs font-extrabold text-[#0B2545] hover:bg-sky-100 disabled:opacity-50 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200"
            >
              <Scale className="h-4 w-4 text-[#0284C7]" />
              <span>
                {isEn
                  ? `Compare (${comparedDeals.length}/3)`
                  : `তুলনা দেখুন (${comparedDeals.length}/৩)`}
              </span>
            </button>
          </div>
        </div>

        {/* Transparent Affiliate & Sponsored Disclosure Banner */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0 dark:text-amber-400" />
            <span>
              {isEn
                ? 'Transparency First: Every affiliate & sponsored listing is clearly labeled. Prices and expirations are tracked from verified merchant catalogs.'
                : 'স্বচ্ছতার নীতিমালা: সকল অ্যাফিলিয়েট ও স্পনসর্ড অফার স্পষ্টভাবে চিহ্নিত। মূল্য ও মেয়াদ যাচাইকৃত মার্চেন্ট ক্যাটালগ থেকে প্রদর্শিত।'}
            </span>
          </div>
          <div className="flex items-center gap-3 font-bold">
            <button
              type="button"
              onClick={() => setCurrentView('affiliate_disclosure')}
              className="underline hover:text-amber-800 dark:hover:text-amber-100"
            >
              {isEn ? 'Affiliate Disclosure' : 'অ্যাফিলিয়েট ডিসক্লোজার'}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('disclaimer')}
              className="underline hover:text-amber-800 dark:hover:text-amber-100"
            >
              {isEn ? 'Disclaimer' : 'দায়মুক্তি'}
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-4 dark:border-slate-800">
          {(
            [
              { id: 'all', bn: 'সকল ডিলস', en: 'All Deals', icon: Tag },
              { id: 'featured', bn: 'ফিচার্ড ডিলস', en: 'Featured', icon: Sparkles },
              { id: 'trending', bn: 'ট্রেন্ডিং পণ্য', en: 'Trending', icon: TrendingUp },
              { id: 'discounted', bn: 'ডিসকাউন্ট অফার', en: 'Discounted', icon: Percent },
              { id: 'coupons', bn: 'কুপন কোডসহ', en: 'Coupons', icon: Copy },
              { id: 'expired', bn: 'মেয়াদোত্তীর্ণ আর্কাইভ', en: 'Expired Archive', icon: Clock },
              { id: 'merchants', bn: 'মার্চেন্ট ডিরেক্টরি', en: 'Merchant Directory', icon: Store }
            ] as const
          ).map(tab => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#0B2545] text-white shadow-sm dark:bg-sky-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <TabIcon className="h-3.5 w-3.5" />
                <span>{isEn ? tab.en : tab.bn}</span>
              </button>
            );
          })}
        </div>

        {/* Search, Category, Merchant & Sort Bar */}
        {activeTab !== 'merchants' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search deals, coupons, merchants...' : 'ডিল, কুপন কোড বা মার্চেন্ট খুঁজুন...'}
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <select
              aria-label={isEn ? 'Category Filter' : 'ক্যাটাগরি ফিল্টার'}
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {isEn ? lbl.en : lbl.bn}
                </option>
              ))}
            </select>

            <select
              aria-label={isEn ? 'Merchant Filter' : 'মার্চেন্ট ফিল্টার'}
              value={merchantFilter}
              onChange={e => setMerchantFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="all">{isEn ? 'All Verified Merchants' : 'সকল যাচাইকৃত মার্চেন্ট'}</option>
              {merchants.map(m => (
                <option key={m.id} value={m.id}>
                  {isEn ? m.nameEn : m.nameBn}
                </option>
              ))}
            </select>

            <select
              aria-label={isEn ? 'Sort Deals' : 'সাজান'}
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="featured">{isEn ? 'Sort: Featured & Active' : 'সাজান: ফিচার্ড ও সক্রিয়'}</option>
              <option value="discount_desc">{isEn ? 'Sort: Highest Discount %' : 'সাজান: সর্বোচ্চ ছাড় (%)'}</option>
              <option value="price_asc">{isEn ? 'Sort: Price Low to High' : 'সাজান: কম দাম আগে'}</option>
              <option value="price_desc">{isEn ? 'Sort: Price High to Low' : 'সাজান: বেশি দাম আগে'}</option>
              <option value="newest">{isEn ? 'Sort: Recently Verified' : 'সাজান: সর্বশেষ যাচাইকৃত'}</option>
            </select>
          </div>
        )}
      </section>

      {/* Main Content Area */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {isEn ? 'Loading verified deals & merchants...' : 'যাচাইকৃত ডিলস ও মার্চেন্ট তালিকা লোড হচ্ছে...'}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-white p-10 text-center space-y-3 dark:border-red-900/50 dark:bg-slate-900">
          <p className="text-sm font-bold text-red-700 dark:text-red-400">{error}</p>
        </div>
      ) : activeTab === 'merchants' ? (
        /* MERCHANT DIRECTORY TAB */
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {merchants.map(m => (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between gap-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-4">
                  <img
                    src={resolveMediaUrl(m.logoUrl)}
                    alt={isEn ? m.nameEn : m.nameBn}
                    onError={handleMediaError}
                    className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0 dark:border-slate-700"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
                        {isEn ? m.nameEn : m.nameBn}
                      </h2>
                      {m.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          <ShieldCheck className="h-3 w-3" /> {isEn ? 'Verified' : 'যাচাইকৃত'}
                        </span>
                      )}
                      {m.isAffiliatePartner && (
                        <span className="rounded bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-900 dark:bg-sky-950 dark:text-sky-300">
                          {isEn ? 'Affiliate Partner' : 'অ্যাফিলিয়েট পার্টনার'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#0284C7] dark:text-sky-400 mt-1">
                      {m.activeDealsCount || 0} {isEn ? 'Active Verified Deals' : 'টি সক্রিয় ডিল চলমান'}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {isEn ? m.descriptionEn : m.descriptionBn}
                </p>
                <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                  {isEn ? m.disclosureNoteEn : m.disclosureNoteBn}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <a
                  href={normalizeExternalUrl(m.websiteUrl) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#0284C7] dark:text-slate-300"
                >
                  <span>{isEn ? 'Official Storefront' : 'অফিসিয়াল স্টোরফ্রন্ট'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setMerchantFilter(m.id);
                    setActiveTab('all');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                >
                  <span>{isEn ? 'View Merchant Deals' : 'এই মার্চেন্টের ডিল দেখুন'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </section>
      ) : paginatedDeals.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {isEn
              ? 'No deals matched your current search or filters.'
              : 'আপনার নির্বাচিত ফিল্টার বা অনুসন্ধানে কোনো ডিল পাওয়া যায়নি।'}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setSearchQuery('');
              setCategoryFilter('all');
              setMerchantFilter('all');
            }}
            className="rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white"
          >
            {isEn ? 'Reset Filters' : 'ফিল্টার রিসেট করুন'}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedDeals.map(deal => {
              const badge = getAvailabilityBadge(deal);
              const isSelectedCompare = compareIds.includes(deal.id);
              return (
                <article
                  key={deal.id}
                  className={`rounded-2xl border bg-white overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between dark:bg-slate-900 ${
                    deal.isExpired
                      ? 'border-slate-300 opacity-85 dark:border-slate-800'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    {/* Thumbnail */}
                    <div
                      onClick={() => setCurrentView('deals', { slug: deal.slug })}
                      className="cursor-pointer relative aspect-[16/10] bg-slate-100 overflow-hidden dark:bg-slate-800"
                    >
                      <img
                        src={resolveMediaUrl(deal.imageUrl)}
                        alt={isEn ? deal.titleEn : deal.titleBn}
                        onError={handleMediaError}
                        className={`w-full h-full object-cover hover:scale-105 transition-transform ${
                          deal.isExpired ? 'grayscale' : ''
                        }`}
                      />
                      {deal.discountPercent > 0 && (
                        <span className="absolute top-2.5 left-2.5 rounded-lg bg-[#DC2626] px-2.5 py-1 text-xs font-extrabold text-white shadow">
                          -{deal.discountPercent}%
                        </span>
                      )}
                      <span className={`absolute top-2.5 right-2.5 rounded-lg px-2 py-0.5 text-[11px] font-extrabold shadow ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {(deal.isSponsored || deal.isAffiliate) && (
                        <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                          {deal.isSponsored && (
                            <span className="rounded bg-amber-500/95 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                              {isEn ? 'Sponsored' : 'স্পনসর্ড'}
                            </span>
                          )}
                          {deal.isAffiliate && (
                            <span className="rounded bg-slate-900/90 px-2 py-0.5 text-[10px] font-extrabold text-sky-300">
                              {isEn ? 'Affiliate' : 'অ্যাফিলিয়েট'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="text-[#0284C7] dark:text-sky-400 truncate">
                          {isEn
                            ? CATEGORY_LABELS[deal.category]?.en || deal.category
                            : CATEGORY_LABELS[deal.category]?.bn || deal.category}
                        </span>
                        <span className="text-slate-600 dark:text-slate-400 truncate">
                          {deal.merchantName}
                        </span>
                      </div>

                      <h2
                        onClick={() => setCurrentView('deals', { slug: deal.slug })}
                        className="cursor-pointer text-base font-extrabold text-[#0B2545] dark:text-white line-clamp-2 hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors"
                      >
                        {isEn ? deal.titleEn : deal.titleBn}
                      </h2>

                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {isEn ? deal.descriptionEn : deal.descriptionBn}
                      </p>

                      {/* Pricing & Coupon */}
                      <div className="pt-1 flex items-end justify-between gap-2">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-extrabold text-[#DC2626] dark:text-orange-400 tabular-nums">
                              {formatBdt(deal.currentPricePaisa)}
                            </span>
                            {deal.originalPricePaisa > deal.currentPricePaisa && (
                              <span className="text-xs font-bold text-slate-400 line-through tabular-nums">
                                {formatBdt(deal.originalPricePaisa)}
                              </span>
                            )}
                          </div>
                          {deal.originalPricePaisa > deal.currentPricePaisa && (
                            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                              {isEn
                                ? `Save ${formatBdt(deal.originalPricePaisa - deal.currentPricePaisa)}`
                                : `সাশ্রয় ${formatBdt(deal.originalPricePaisa - deal.currentPricePaisa)}`}
                            </span>
                          )}
                        </div>

                        {deal.couponCode && (
                          <button
                            type="button"
                            disabled={deal.isExpired}
                            onClick={() => handleCopyCoupon(deal.couponCode!, deal.isExpired)}
                            title={isEn ? 'Copy coupon code' : 'কুপন কোড কপি করুন'}
                            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#0284C7] bg-sky-50 px-2.5 py-1 text-[11px] font-mono font-extrabold text-[#0B2545] hover:bg-sky-100 disabled:opacity-50 dark:border-sky-600 dark:bg-sky-950/60 dark:text-sky-200"
                          >
                            {copiedCode === deal.couponCode ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{deal.couponCode}</span>
                          </button>
                        )}
                      </div>

                      {/* Verification & Expiration Row */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          {isEn ? 'Verified:' : 'যাচাই:'} {formatIsoDate(deal.lastVerifiedAt, language)}
                        </span>
                        <span className={deal.isExpired ? 'font-bold text-red-600 dark:text-red-400' : ''}>
                          {isEn ? 'Ends:' : 'শেষ:'} {formatIsoDate(deal.expiresAt, language)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Buttons */}
                  <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(deal.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        isSelectedCompare
                          ? 'bg-[#0284C7] text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <Scale className="h-3.5 w-3.5" />
                      <span>
                        {isSelectedCompare
                          ? isEn
                            ? 'Comparing'
                            : 'নির্বাচিত'
                          : isEn
                          ? 'Compare'
                          : 'তুলনা'}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <ShareContentButton
                        compact
                        title={isEn ? deal.titleEn : deal.titleBn}
                        path={`/deals/${encodeURIComponent(deal.slug)}/`}
                        imageUrl={deal.imageUrl}
                        description={isEn ? deal.descriptionEn : deal.descriptionBn}
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentView('deals', { slug: deal.slug })}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                      >
                        <span>{isEn ? 'Details' : 'বিস্তারিত'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={filteredDeals.length}
            itemsPerPage={PAGE_SIZE}
            onPageChange={setPage}
            itemLabel={isEn ? 'deals' : 'টি ডিল'}
          />
        </>
      )}

      {/* Sticky Comparison Tray */}
      {comparedDeals.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] max-w-3xl rounded-2xl border-2 border-[#0284C7] bg-white px-4 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-3 dark:bg-slate-900 dark:border-sky-500">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B2545] dark:text-white">
            <Scale className="h-4 w-4 text-[#0284C7]" />
            <span>
              {isEn
                ? `${comparedDeals.length} of 3 deals selected for price comparison`
                : `দাম ও ফিচার তুলনার জন্য ${comparedDeals.length}/৩টি ডিল নির্বাচিত`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
              <span>{isEn ? 'Clear' : 'বাতিল'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="rounded-lg bg-[#0B2545] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#0284C7]"
            >
              {isEn ? 'Compare Side-by-Side' : 'পাশাপাশি তুলনা দেখুন'}
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Price & Product Comparison Modal */}
      <ResponsiveModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        maxWidthClass="max-w-4xl"
        title={isEn ? 'Side-by-Side Deal & Price Comparison' : 'পাশাপাশি ডিল ও মূল্য তুলনা'}
        subtitle={
          isEn
            ? 'Compare verified prices, discounts, coupons, merchants, and terms'
            : 'যাচাইকৃত দাম, ছাড়ের হার, কুপন, মার্চেন্ট ও শর্তাবলী একনজরে তুলনা করুন'
        }
      >
        {comparedDeals.length === 0 ? (
          <p className="py-8 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
            {isEn ? 'Select up to 3 deals to compare.' : 'তুলনা করতে সর্বোচ্চ ৩টি ডিল নির্বাচন করুন।'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 pr-3 font-extrabold text-slate-500 dark:text-slate-400 w-36">
                    {isEn ? 'Attribute' : 'তথ্য'}
                  </th>
                  {comparedDeals.map(d => (
                    <th key={d.id} className="py-3 px-3 min-w-[180px] align-top">
                      <div className="space-y-2">
                        <img
                          src={resolveMediaUrl(d.imageUrl)}
                          alt={isEn ? d.titleEn : d.titleBn}
                          onError={handleMediaError}
                          className="h-24 w-full rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <div className="font-extrabold text-[#0B2545] dark:text-white line-clamp-2">
                          {isEn ? d.titleEn : d.titleBn}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompare(d.id)}
                          className="text-[11px] font-bold text-red-600 hover:underline"
                        >
                          {isEn ? 'Remove' : 'সরান'}
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Current Price' : 'বর্তমান মূল্য'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-2.5 px-3 font-extrabold text-sm text-[#DC2626] dark:text-orange-400 tabular-nums">
                      {formatBdt(d.currentPricePaisa)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Original Price' : 'পূর্বের মূল্য'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-2.5 px-3 text-slate-500 line-through tabular-nums">
                      {formatBdt(d.originalPricePaisa)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Verified Discount' : 'যাচাইকৃত ছাড়'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-2.5 px-3 font-extrabold text-emerald-700 dark:text-emerald-400">
                      {d.discountPercent}% ({isEn ? 'Save' : 'সাশ্রয়'} {formatBdt(d.originalPricePaisa - d.currentPricePaisa)})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Merchant' : 'মার্চেন্ট'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                      {d.merchantName}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Coupon Code' : 'কুপন কোড'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-2.5 px-3 font-mono font-bold text-[#0284C7]">
                      {d.couponCode || '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Status & Expiry' : 'অবস্থা ও মেয়াদ'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-2.5 px-3">
                      <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${getAvailabilityBadge(d).cls}`}>
                        {getAvailabilityBadge(d).label}
                      </span>
                      <div className="text-[11px] text-slate-500 mt-1">
                        {formatIsoDate(d.expiresAt, language)}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Disclosures' : 'তথ্য স্বচ্ছতা'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-2.5 px-3 text-[11px] text-slate-700 dark:text-slate-300">
                      {[
                        d.isSponsored ? (isEn ? 'Sponsored' : 'স্পনসর্ড') : null,
                        d.isAffiliate ? (isEn ? 'Affiliate' : 'অ্যাফিলিয়েট') : null
                      ]
                        .filter(Boolean)
                        .join(' · ') || (isEn ? 'Direct Official' : 'অফিসিয়াল ডাইরেক্ট')}
                    </td>
                  ))}
                </tr>
                {compareSpecKeys.map(specKey => (
                  <tr key={specKey}>
                    <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400 capitalize">
                      {specKey.replace(/_/g, ' ')}
                    </td>
                    {comparedDeals.map(d => (
                      <td key={d.id} className="py-2.5 px-3 text-slate-800 dark:text-slate-200">
                        {d.compareSpecs?.[specKey] || '—'}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="py-3 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Action' : 'অ্যাকশন'}
                  </td>
                  {comparedDeals.map(d => (
                    <td key={d.id} className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCompareOpen(false);
                          setCurrentView('deals', { slug: d.slug });
                        }}
                        className="rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7]"
                      >
                        {isEn ? 'Open Deal' : 'ডিল খুলুন'}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
};
