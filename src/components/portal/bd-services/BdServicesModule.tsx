/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 3: Bangladesh Digital Services Directory
 * Bilingual (bn/en) citizen & business digital service guides, official portal directory,
 * interactive document preparation checklists, fee references, helplines, and FAQs.
 * Disclaimer: Akhanei.Com is an independent reference guide and not affiliated with any government agency.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import type { PortalBdService } from '../../../types/portal';
import { resolveMediaUrl, handleMediaError } from '../../../utils/media';
import { ShareContentButton } from '../../common/ShareContentButton';
import { trackPortalEvent } from '../../../utils/portalTelemetry';
import { Pagination } from '../../common/Pagination';
import {
  Globe,
  Search,
  CheckCircle2,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Phone,
  Clock,
  Banknote,
  FileCheck2,
  ListChecks,
  HelpCircle,
  AlertTriangle,
  Info,
  Lightbulb,
  Building2,
  RotateCcw
} from 'lucide-react';

type SortOption = 'featured' | 'title_asc' | 'newest';

const BD_SERVICE_CATEGORY_LABELS: Record<string, { bn: string; en: string }> = {
  all: { bn: 'সকল সেবা', en: 'All Services' },
  citizen_identity: { bn: 'নাগরিক পরিচয় ও নিবন্ধন', en: 'Citizen ID & Birth Reg' },
  passport_travel: { bn: 'পাসপোর্ট, ভিসা ও প্রবাসী', en: 'Passport & Travel' },
  tax_land_business: { bn: 'কর, ভূমি ও ব্যবসা', en: 'Tax, Land & Business' },
  transport_license: { bn: 'ড্রাইভিং ও যানবাহন', en: 'Transport & License' },
  mfs_banking: { bn: 'মোবাইল ব্যাংকিং ও নিরাপত্তা', en: 'MFS & Banking' },
  education_jobs: { bn: 'শিক্ষা ও সরকারি চাকরি', en: 'Education & Jobs' }
};

const QUICK_HELPLINES = [
  { code: '333', bn: 'জাতীয় তথ্য সেবা', en: 'National Info' },
  { code: '999', bn: 'জাতীয় জরুরি সেবা', en: 'Emergency' },
  { code: '105', bn: 'NID হেল্পলাইন', en: 'NID Wing' },
  { code: '16445', bn: 'ই-পাসপোর্ট', en: 'e-Passport' },
  { code: '16122', bn: 'ভূমিসেবা', en: 'Land Portal' },
  { code: '16135', bn: 'প্রবাসী কল্যাণ', en: 'Probashi' },
  { code: '16236', bn: 'বাংলাদেশ ব্যাংক', en: 'BB / MFS' }
];

function formatIsoDate(iso: string | null | undefined, lang: 'bn' | 'en'): string {
  if (!iso) return lang === 'en' ? 'Recently verified' : 'সাম্প্রতিক যাচাইকৃত';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'bn-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export const BdServicesModule: React.FC = () => {
  const { language, setCurrentView, selectedListingSlug } = useApp();
  const isEn = language === 'en';

  const [services, setServices] = useState<PortalBdService[]>([]);
  const [stats, setStats] = useState({
    totalServices: 0,
    featuredCount: 0,
    categoryCount: 0,
    govPortalCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;

  // Detail state
  const [detailService, setDetailService] = useState<PortalBdService | null>(null);
  const [relatedServices, setRelatedServices] = useState<PortalBdService[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Local interactive document preparation checklist
  const [checkedDocIndexes, setCheckedDocIndexes] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/portal/bd-services?limit=50');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!active) return;
        setServices(Array.isArray(data.services) ? data.services : []);
        if (data.stats) setStats(data.stats);
      } catch (err) {
        if (!active) return;
        console.error('Failed to load BD digital services:', err);
        setError(
          isEn
            ? 'Unable to load Bangladesh Digital Services directory right now. Please try again.'
            : 'বাংলাদেশ ডিজিটাল সেবা ডিরেক্টরি লোড করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।'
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

  useEffect(() => {
    if (!selectedListingSlug) {
      setDetailService(null);
      setRelatedServices([]);
      setDetailError(null);
      setCheckedDocIndexes([]);
      return;
    }

    let active = true;
    const loadDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);
      try {
        const res = await fetch(`/api/portal/bd-services/${encodeURIComponent(selectedListingSlug)}`);
        if (!res.ok) {
          throw new Error(res.status === 404 ? '404' : `HTTP ${res.status}`);
        }
        const data = await res.json();
        if (!active) return;
        setDetailService(data.service || null);
        setRelatedServices(Array.isArray(data.relatedServices) ? data.relatedServices : []);
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error && err.message === '404'
            ? isEn
              ? 'The requested digital service guide was not found or is unpublished.'
              : 'অনুরোধকৃত ডিজিটাল সেবা গাইডটি খুঁজে পাওয়া যায়নি বা প্রকাশিত নেই।'
            : isEn
            ? 'Could not load digital service guide.'
            : 'ডিজিটাল সেবা গাইডের তথ্য লোড করা যায়নি।';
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

  // Load persisted document checklist for current detail service
  useEffect(() => {
    if (!detailService?.slug || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(`akhanei_bdsvc_docs_${detailService.slug}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCheckedDocIndexes(parsed.filter((n): n is number => typeof n === 'number'));
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    setCheckedDocIndexes([]);
  }, [detailService?.slug]);

  const toggleDocumentCheck = (idx: number) => {
    if (!detailService?.slug) return;
    setCheckedDocIndexes(prev => {
      const next = prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx];
      try {
        window.localStorage.setItem(`akhanei_bdsvc_docs_${detailService.slug}`, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetDocumentChecks = () => {
    if (!detailService?.slug) return;
    setCheckedDocIndexes([]);
    try {
      window.localStorage.removeItem(`akhanei_bdsvc_docs_${detailService.slug}`);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    setPage(1);
  }, [searchQuery, categoryFilter, featuredOnly, sortBy]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = services.filter(s => {
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (featuredOnly && !s.isFeatured) return false;
      if (q) {
        const hay = [
          s.titleBn,
          s.titleEn,
          s.summaryBn,
          s.summaryEn,
          s.authorityNameBn,
          s.authorityNameEn,
          s.officialPortalDomain,
          s.helpline,
          ...s.requiredDocsBn,
          ...s.requiredDocsEn
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'title_asc') {
      list = [...list].sort((a, b) => a.titleEn.localeCompare(b.titleEn));
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => Date.parse(b.lastVerifiedAt) - Date.parse(a.lastVerifiedAt));
    } else {
      list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return list;
  }, [services, categoryFilter, featuredOnly, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedServices = filteredServices.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // ---------------------------------------------------------------------------
  // INDIVIDUAL SERVICE GUIDE & CHECKLIST VIEW (/bd-services/:slug/)
  // ---------------------------------------------------------------------------
  if (selectedListingSlug) {
    const activeDocs = detailService
      ? isEn
        ? detailService.requiredDocsEn
        : detailService.requiredDocsBn
      : [];
    const activeSteps = detailService ? (isEn ? detailService.stepsEn : detailService.stepsBn) : [];
    const activeTips = detailService ? (isEn ? detailService.tipsEn : detailService.tipsBn) : [];
    const activeFaqs = detailService ? (isEn ? detailService.faqsEn : detailService.faqsBn) : [];

    return (
      <div className="mx-auto max-w-6xl px-4 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('bd_services')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? 'Back to BD Services Directory' : 'সকল ডিজিটাল সেবায় ফিরুন'}</span>
          </button>

          {detailService && (
            <ShareContentButton
              title={isEn ? detailService.titleEn : detailService.titleBn}
              path={`/bd-services/${encodeURIComponent(detailService.slug)}/`}
              imageUrl={detailService.imageUrl}
              description={isEn ? detailService.summaryEn : detailService.summaryBn}
            />
          )}
        </div>

        {detailLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {isEn ? 'Loading verified Bangladesh service guide...' : 'যাচাইকৃত ডিজিটাল সেবা গাইড লোড হচ্ছে...'}
          </div>
        ) : detailError || !detailService ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center space-y-4 dark:border-red-900/50 dark:bg-slate-900">
            <AlertTriangle className="h-8 w-8 text-red-600 mx-auto" />
            <p className="text-sm font-bold text-slate-900 dark:text-white">{detailError}</p>
            <button
              type="button"
              onClick={() => setCurrentView('bd_services')}
              className="rounded-xl bg-[#0B2545] px-4 py-2 text-xs font-bold text-white"
            >
              {isEn ? 'Browse BD Services' : 'সকল সেবা দেখুন'}
            </button>
          </div>
        ) : (
          <>
            {/* Independent Public Information Notice */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex items-center gap-2 font-medium">
                <Info className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <span>
                  {isEn
                    ? 'Independent Public Reference: Akhanei.Com is not a government entity. Always confirm latest fees & notices on the official authority portal before applying.'
                    : 'স্বাধীন তথ্য নির্দেশিকা: Akhanei.Com কোনো সরকারি প্রতিষ্ঠান নয়। আবেদন বা ফি পরিশোধের আগে সংশ্লিষ্ট অফিসিয়াল পোর্টালে হালনাগাদ তথ্য যাচাই করুন।'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCurrentView('disclaimer')}
                className="font-bold underline text-amber-900 dark:text-amber-300"
              >
                {isEn ? 'Read Disclaimer' : 'দায়মুক্তি নীতিমালা'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Sidebar: Image, Authority Metadata & Quick Facts */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    <img
                      src={resolveMediaUrl(detailService.imageUrl)}
                      alt={isEn ? detailService.titleEn : detailService.titleBn}
                      onError={handleMediaError}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-lg bg-[#0B2545]/95 px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
                      {detailService.officialPortalDomain}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {isEn ? 'Responsible Authority' : 'দায়িত্বপ্রাপ্ত কর্তৃপক্ষ'}
                      </div>
                      <div className="mt-0.5 font-extrabold text-[#0B2545] dark:text-white flex items-start gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-[#0284C7] shrink-0 mt-0.5" />
                        <span>{isEn ? detailService.authorityNameEn : detailService.authorityNameBn}</span>
                      </div>
                    </div>

                    {detailService.helpline && (
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {isEn ? 'Official Helpline' : 'অফিসিয়াল হেল্পলাইন'}
                        </div>
                        <div className="mt-0.5 font-mono font-extrabold text-[#DC2626] dark:text-orange-400 flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 shrink-0" />
                          <span>{detailService.helpline}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">
                        {isEn ? 'Last Verified' : 'সর্বশেষ যাচাই'}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        {formatIsoDate(detailService.lastVerifiedAt, language)}
                      </span>
                    </div>
                  </div>

                  <a
                    href={detailService.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackPortalEvent({
                        eventType: 'bd_service_outbound',
                        module: 'bd_services',
                        itemId: detailService.id,
                        itemSlug: detailService.slug,
                        itemTitle: detailService.titleEn,
                        targetUrl: detailService.officialPortalUrl
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-3 text-xs font-extrabold text-white shadow hover:bg-[#0284C7] transition-colors"
                  >
                    <Globe className="h-4 w-4" />
                    <span>{isEn ? 'Go to Official Portal' : 'অফিসিয়াল পোর্টালে যান'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Right Column: Overview, Fees, Time, Interactive Docs Checklist, Steps, Tips, FAQs */}
              <div className="lg:col-span-8 space-y-6">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-xs font-bold text-[#0284C7] dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                        {isEn
                          ? BD_SERVICE_CATEGORY_LABELS[detailService.category]?.en || detailService.category
                          : BD_SERVICE_CATEGORY_LABELS[detailService.category]?.bn || detailService.category}
                      </span>
                      {detailService.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#0B2545] px-2.5 py-0.5 text-xs font-bold text-white">
                          <Sparkles className="h-3 w-3 text-amber-300" />
                          <span>{isEn ? 'Essential Citizen Guide' : 'গুরুত্বপূর্ণ নাগরিক সেবা'}</span>
                        </span>
                      )}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white leading-tight">
                      {isEn ? detailService.titleEn : detailService.titleBn}
                    </h1>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {isEn ? detailService.descriptionEn : detailService.descriptionBn}
                    </p>
                  </div>

                  {/* Fee & Processing Time Reference Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 dark:border-slate-800 dark:bg-slate-950">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B2545] dark:text-white">
                        <Banknote className="h-4 w-4 text-emerald-600" />
                        <span>{isEn ? 'Official Fee Reference' : 'সরকারি ফি তথ্য (রেফারেন্স)'}</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {isEn ? detailService.feeSummaryEn : detailService.feeSummaryBn}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 dark:border-slate-800 dark:bg-slate-950">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B2545] dark:text-white">
                        <Clock className="h-4 w-4 text-[#0284C7]" />
                        <span>{isEn ? 'Typical Processing Time' : 'সম্ভাব্য সময়সীমা'}</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {isEn ? detailService.processingTimeEn : detailService.processingTimeBn}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Interactive Required Documents Checklist (saved in browser localStorage) */}
                {activeDocs.length > 0 && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                          <FileCheck2 className="h-5 w-5 text-emerald-600" />
                          <span>
                            {isEn ? 'Interactive Document Checklist' : 'প্রয়োজনীয় কাগজপত্রের চেকলিস্ট'}
                          </span>
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {isEn
                            ? `Tick items as you prepare (${checkedDocIndexes.length}/${activeDocs.length} ready — saved locally in your browser)`
                            : `প্রস্তুতকৃত কাগজপত্র টিক দিয়ে রাখুন (${checkedDocIndexes.length}/${activeDocs.length}টি প্রস্তুত — ব্রাউজারে সংরক্ষিত)`}
                        </p>
                      </div>

                      {checkedDocIndexes.length > 0 && (
                        <button
                          type="button"
                          onClick={resetDocumentChecks}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>{isEn ? 'Reset' : 'রিসেট'}</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {activeDocs.map((doc, idx) => {
                        const checked = checkedDocIndexes.includes(idx);
                        return (
                          <label
                            key={idx}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                                : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDocumentCheck(idx)}
                              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                            />
                            <span className={checked ? 'line-through font-semibold' : 'font-semibold'}>{doc}</span>
                          </label>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Step-by-Step Process */}
                {activeSteps.length > 0 && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                    <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                      <ListChecks className="h-5 w-5 text-[#0284C7]" />
                      <span>{isEn ? 'Step-by-Step Process' : 'ধাপে ধাপে আবেদন প্রক্রিয়া'}</span>
                    </h2>
                    <ol className="space-y-3">
                      {activeSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B2545] text-xs font-extrabold text-white shrink-0 dark:bg-sky-600">
                            {idx + 1}
                          </span>
                          <span className="pt-0.5 leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                {/* Practical Tips */}
                {activeTips.length > 0 && (
                  <section className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 space-y-2.5 dark:border-sky-900/50 dark:bg-sky-950/20">
                    <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-sky-300 flex items-center gap-1.5">
                      <Lightbulb className="h-4 w-4 text-[#0284C7]" />
                      <span>{isEn ? 'Important Tips & Common Mistakes' : 'জরুরি পরামর্শ ও সতর্কতা'}</span>
                    </h2>
                    <ul className="space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                      {activeTips.map((tip, idx) => (
                        <li key={idx}>• {tip}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* FAQs */}
                {activeFaqs.length > 0 && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                    <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                      <HelpCircle className="h-5 w-5 text-[#0284C7]" />
                      <span>{isEn ? 'Frequently Asked Questions' : 'সাধারণ জিজ্ঞাসা (FAQ)'}</span>
                    </h2>
                    <div className="space-y-3">
                      {activeFaqs.map((faq, idx) => (
                        <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                          <h3 className="text-xs sm:text-sm font-extrabold text-[#0B2545] dark:text-white">
                            {faq.q}
                          </h3>
                          <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {faq.a}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>

            {/* Related Services */}
            {relatedServices.length > 0 && (
              <section className="space-y-4 pt-4">
                <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
                  {isEn ? 'Related Bangladesh Digital Services' : 'সম্পর্কিত অন্যান্য ডিজিটাল সেবা'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {relatedServices.map(rel => (
                    <div
                      key={rel.id}
                      onClick={() => setCurrentView('bd_services', { slug: rel.slug })}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="aspect-[16/10] bg-slate-100 overflow-hidden dark:bg-slate-800">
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
                        <p className="text-[11px] font-bold text-[#0284C7] dark:text-sky-400 truncate">
                          {rel.officialPortalDomain}
                        </p>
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
  // DIRECTORY INDEX VIEW (/bd-services/)
  // ---------------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-6 pb-16">
      {/* Top Breadcrumb & Stats */}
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
            {stats.totalServices} {isEn ? 'Service Guides' : 'টি সেবা গাইড'}
          </span>
          <span className="rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-sky-900 dark:bg-sky-950/50 dark:border-sky-800 dark:text-sky-300">
            {stats.govPortalCount} {isEn ? 'Official .gov.bd Portals' : 'টি .gov.bd পোর্টাল'}
          </span>
          <span className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
            {stats.categoryCount} {isEn ? 'Categories' : 'টি বিভাগ'}
          </span>
        </div>
      </div>

      {/* Hero Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B2545] text-white shrink-0 dark:bg-sky-600">
            <Globe className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white">
              {isEn
                ? 'Bangladesh Digital Services & Citizen Guide'
                : 'বাংলাদেশ ডিজিটাল সেবা ও নাগরিক তথ্য কেন্দ্র'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">
              {isEn
                ? 'Verified official portal links, document checklists, step-by-step application guides, and national helplines for NID, e-Passport, Birth Reg, e-TIN, Land, BRTA & MFS.'
                : 'NID, ই-পাসপোর্ট, জন্ম নিবন্ধন, ই-টিন, ভূমিসেবা, BRTA এবং বিকাশ/নগদ নিরাপত্তার অফিসিয়াল পোর্টাল লিংক, প্রয়োজনীয় কাগজপত্রের চেকলিস্ট ও হেল্পলাইন গাইড।'}
            </p>
          </div>
        </div>

        {/* Independent Disclaimer Notice */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0 dark:text-amber-400" />
            <span>
              {isEn
                ? 'Public Guidance Only: Akhanei.Com is independent of any government agency. Always verify latest official fees and circulars directly on the linked authority portal.'
                : 'স্বাধীন নাগরিক তথ্য সহায়িকা: Akhanei.Com কোনো সরকারি দপ্তর নয়। চূড়ান্ত ফি ও নিয়মাবলি সংশ্লিষ্ট অফিসিয়াল পোর্টালে যাচাই করার পরামর্শ রইল।'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('disclaimer')}
            className="font-bold underline text-amber-900 dark:text-amber-300"
          >
            {isEn ? 'Disclaimer' : 'দায়মুক্তি'}
          </button>
        </div>

        {/* Quick Helplines Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
          {QUICK_HELPLINES.map(h => (
            <div
              key={h.code}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="font-mono text-sm font-extrabold text-[#DC2626] dark:text-orange-400">
                {h.code}
              </div>
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate">
                {isEn ? h.en : h.bn}
              </div>
            </div>
          ))}
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-4 dark:border-slate-800">
          {Object.entries(BD_SERVICE_CATEGORY_LABELS).map(([key, lbl]) => {
            const active = categoryFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#0B2545] text-white shadow-sm dark:bg-sky-600'
                    : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {isEn ? lbl.en : lbl.bn}
              </button>
            );
          })}
        </div>

        {/* Search, Sort & Featured Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search NID, passport, birth certificate, land, BRTA, e-TIN, helpline...'
                  : 'NID, পাসপোর্ট, জন্ম নিবন্ধন, ভূমি, BRTA, ই-টিন বা হেল্পলাইন খুঁজুন...'
              }
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label={isEn ? 'Sort BD Services' : 'সাজান'}
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="featured">{isEn ? 'Sort: Essential First' : 'সাজান: গুরুত্বপূর্ণ আগে'}</option>
              <option value="title_asc">{isEn ? 'Sort: Title (A–Z)' : 'সাজান: নাম (A–Z)'}</option>
              <option value="newest">{isEn ? 'Sort: Recently Verified' : 'সাজান: সর্বশেষ যাচাইকৃত'}</option>
            </select>

            <button
              type="button"
              onClick={() => setFeaturedOnly(prev => !prev)}
              title={isEn ? 'Essential Citizen Guides' : 'শুধু প্রধান নাগরিক সেবা'}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors shrink-0 ${
                featuredOnly
                  ? 'border-[#0284C7] bg-[#0284C7] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Sparkles className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {isEn ? 'Loading Bangladesh Digital Services...' : 'বাংলাদেশ ডিজিটাল সেবা ডিরেক্টরি লোড হচ্ছে...'}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-white p-10 text-center space-y-3 dark:border-red-900/50 dark:bg-slate-900">
          <p className="text-sm font-bold text-red-700 dark:text-red-400">{error}</p>
        </div>
      ) : paginatedServices.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {isEn
              ? 'No digital service guides matched your current search or filter.'
              : 'আপনার নির্বাচিত ফিল্টার বা অনুসন্ধানে কোনো সেবা গাইড পাওয়া যায়নি।'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setFeaturedOnly(false);
            }}
            className="rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white"
          >
            {isEn ? 'Reset Filters' : 'ফিল্টার রিসেট করুন'}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedServices.map(svc => (
              <article
                key={svc.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div
                    onClick={() => setCurrentView('bd_services', { slug: svc.slug })}
                    className="cursor-pointer relative aspect-[16/9] bg-slate-100 overflow-hidden dark:bg-slate-800"
                  >
                    <img
                      src={resolveMediaUrl(svc.imageUrl)}
                      alt={isEn ? svc.titleEn : svc.titleBn}
                      onError={handleMediaError}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-lg bg-[#0B2545]/95 px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
                      {svc.officialPortalDomain}
                    </span>
                    {svc.helpline && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
                        <Phone className="h-3 w-3" />
                        <span>{svc.helpline.split('·')[0].trim()}</span>
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="text-[#0284C7] dark:text-sky-400 truncate">
                        {isEn
                          ? BD_SERVICE_CATEGORY_LABELS[svc.category]?.en || svc.category
                          : BD_SERVICE_CATEGORY_LABELS[svc.category]?.bn || svc.category}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        {isEn ? svc.authorityNameEn : svc.authorityNameBn}
                      </span>
                    </div>

                    <h2
                      onClick={() => setCurrentView('bd_services', { slug: svc.slug })}
                      className="cursor-pointer text-base font-extrabold text-[#0B2545] dark:text-white line-clamp-2 hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors"
                    >
                      {isEn ? svc.titleEn : svc.titleBn}
                    </h2>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {isEn ? svc.summaryEn : svc.summaryBn}
                    </p>

                    <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-700 dark:bg-slate-800/70 dark:text-slate-300 line-clamp-2">
                      <span className="font-extrabold">{isEn ? 'Fee Ref: ' : 'ফি: '}</span>
                      {isEn ? svc.feeSummaryEn : svc.feeSummaryBn}
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        {isEn ? 'Verified:' : 'যাচাই:'} {formatIsoDate(svc.lastVerifiedAt, language)}
                      </span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {(isEn ? svc.requiredDocsEn : svc.requiredDocsBn).length}{' '}
                        {isEn ? 'docs' : 'টি কাগজ'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50 flex items-center justify-between gap-2">
                  <a
                    href={svc.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackPortalEvent({
                        eventType: 'bd_service_outbound',
                        module: 'bd_services',
                        itemId: svc.id,
                        itemSlug: svc.slug,
                        itemTitle: svc.titleEn,
                        targetUrl: svc.officialPortalUrl
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <span>{isEn ? 'Portal' : 'পোর্টাল'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  <div className="flex items-center gap-1.5">
                    <ShareContentButton
                      compact
                      title={isEn ? svc.titleEn : svc.titleBn}
                      path={`/bd-services/${encodeURIComponent(svc.slug)}/`}
                      imageUrl={svc.imageUrl}
                      description={isEn ? svc.summaryEn : svc.summaryBn}
                    />
                    <button
                      type="button"
                      onClick={() => setCurrentView('bd_services', { slug: svc.slug })}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                    >
                      <span>{isEn ? 'Checklist & Guide' : 'চেকলিস্ট ও গাইড'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={filteredServices.length}
            itemsPerPage={PAGE_SIZE}
            onPageChange={setPage}
            itemLabel={isEn ? 'services' : 'টি সেবা'}
          />
        </>
      )}
    </div>
  );
};
