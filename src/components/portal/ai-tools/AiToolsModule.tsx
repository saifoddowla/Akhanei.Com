/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 2: AI Tools & Productivity Directory
 * Curated bilingual (bn/en) AI tools catalog with honest pricing tiers, Bangla readiness ratings,
 * platform filtering, side-by-side comparison, and detailed practical review/guide pages.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import type { AiToolBanglaSupport, AiToolPricingModel, PortalAiTool } from '../../../types/portal';
import { resolveMediaUrl, handleMediaError } from '../../../utils/media';
import { ShareContentButton } from '../../common/ShareContentButton';
import { trackPortalEvent } from '../../../utils/portalTelemetry';
import { Pagination } from '../../common/Pagination';
import { ResponsiveModal } from '../../common/ResponsiveModal';
import {
  Bot,
  Search,
  CheckCircle2,
  ExternalLink,
  Scale,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Languages,
  AlertTriangle,
  ThumbsUp,
  AlertCircle,
  Layers,
  X,
  Info
} from 'lucide-react';

type SortOption = 'featured' | 'name_asc' | 'newest';

const AI_CATEGORY_LABELS: Record<string, { bn: string; en: string }> = {
  all: { bn: 'সকল ক্যাটাগরি', en: 'All Categories' },
  writing_content: { bn: 'লেখা ও কনটেন্ট', en: 'Writing & Content' },
  coding_dev: { bn: 'কোডিং ও ডেভেলপমেন্ট', en: 'Coding & Dev' },
  image_design: { bn: 'ইমেজ ও ডিজাইন', en: 'Image & Design' },
  video_audio: { bn: 'ভিডিও ও অডিও', en: 'Video & Audio' },
  productivity_automation: { bn: 'প্রোডাক্টিভিটি ও অটোমেশন', en: 'Productivity & Automation' },
  research_learning: { bn: 'গবেষণা ও শিক্ষা', en: 'Research & Learning' }
};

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

export const AiToolsModule: React.FC = () => {
  const { language, setCurrentView, selectedListingSlug, showNotification } = useApp();
  const isEn = language === 'en';

  const [tools, setTools] = useState<PortalAiTool[]>([]);
  const [stats, setStats] = useState({
    totalTools: 0,
    freeOrOpenCount: 0,
    freemiumCount: 0,
    fullBanglaCount: 0,
    featuredCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [pricingFilter, setPricingFilter] = useState<'all' | AiToolPricingModel>('all');
  const [banglaFilter, setBanglaFilter] = useState<'all' | AiToolBanglaSupport>('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;

  // Comparison tray & modal
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Detail state
  const [detailTool, setDetailTool] = useState<PortalAiTool | null>(null);
  const [relatedTools, setRelatedTools] = useState<PortalAiTool[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadTools = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/portal/ai-tools?limit=50');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!active) return;
        setTools(Array.isArray(data.tools) ? data.tools : []);
        if (data.stats) setStats(data.stats);
      } catch (err) {
        if (!active) return;
        console.error('Failed to load AI tools:', err);
        setError(
          isEn
            ? 'Unable to load the AI Tools Directory right now. Please try again.'
            : 'এআই টুলস ডিরেক্টরি লোড করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।'
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadTools();
    return () => {
      active = false;
    };
  }, [isEn]);

  useEffect(() => {
    if (!selectedListingSlug) {
      setDetailTool(null);
      setRelatedTools([]);
      setDetailError(null);
      return;
    }

    let active = true;
    const loadDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);
      try {
        const res = await fetch(`/api/portal/ai-tools/${encodeURIComponent(selectedListingSlug)}`);
        if (!res.ok) {
          throw new Error(res.status === 404 ? '404' : `HTTP ${res.status}`);
        }
        const data = await res.json();
        if (!active) return;
        setDetailTool(data.tool || null);
        setRelatedTools(Array.isArray(data.relatedTools) ? data.relatedTools : []);
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error && err.message === '404'
            ? isEn
              ? 'The requested AI tool guide was not found or is unpublished.'
              : 'অনুরোধকৃত এআই টুলের গাইডটি খুঁজে পাওয়া যায়নি বা প্রকাশিত নেই।'
            : isEn
            ? 'Could not load AI tool details.'
            : 'এআই টুলের বিস্তারিত তথ্য লোড করা যায়নি।';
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
  }, [searchQuery, categoryFilter, pricingFilter, banglaFilter, featuredOnly, sortBy]);

  const toggleCompare = (toolId: string) => {
    setCompareIds(prev => {
      if (prev.includes(toolId)) return prev.filter(id => id !== toolId);
      if (prev.length >= 3) {
        showNotification(
          isEn
            ? 'You can compare up to 3 AI tools side by side.'
            : 'একসাথে সর্বোচ্চ ৩টি এআই টুল তুলনা করা যাবে।'
        );
        return prev;
      }
      return [...prev, toolId];
    });
  };

  const getPricingBadge = (pricing: AiToolPricingModel) => {
    switch (pricing) {
      case 'free':
        return {
          label: isEn ? 'Free' : 'সম্পূর্ণ ফ্রি',
          cls: 'bg-emerald-700 text-white'
        };
      case 'open_source':
        return {
          label: isEn ? 'Open Source' : 'ওপেন সোর্স',
          cls: 'bg-indigo-700 text-white'
        };
      case 'paid':
        return {
          label: isEn ? 'Paid Plan' : 'পেইড প্ল্যান',
          cls: 'bg-amber-700 text-white'
        };
      case 'freemium':
      default:
        return {
          label: isEn ? 'Freemium' : 'ফ্রিমিয়াম',
          cls: 'bg-[#0284C7] text-white'
        };
    }
  };

  const getBanglaBadge = (support: AiToolBanglaSupport) => {
    switch (support) {
      case 'full':
        return {
          label: isEn ? 'Full Bangla Ready' : 'পূর্ণ বাংলা সাপোর্ট',
          cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
        };
      case 'partial':
        return {
          label: isEn ? 'Partial Bangla' : 'আংশিক বাংলা সাপোর্ট',
          cls: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
        };
      case 'english_only':
      default:
        return {
          label: isEn ? 'English Focused' : 'মূলত ইংরেজি',
          cls: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
        };
    }
  };

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = tools.filter(t => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (pricingFilter !== 'all' && t.pricingModel !== pricingFilter) return false;
      if (banglaFilter !== 'all' && t.banglaSupport !== banglaFilter) return false;
      if (featuredOnly && !t.isFeatured) return false;
      if (q) {
        const hay = [
          t.nameBn,
          t.nameEn,
          t.taglineBn,
          t.taglineEn,
          t.descriptionBn,
          t.descriptionEn,
          t.category,
          ...t.useCasesBn,
          ...t.useCasesEn,
          ...t.platforms
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'name_asc') {
      list = [...list].sort((a, b) => a.nameEn.localeCompare(b.nameEn));
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => Date.parse(b.lastVerifiedAt) - Date.parse(a.lastVerifiedAt));
    } else {
      list = [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return list;
  }, [tools, categoryFilter, pricingFilter, banglaFilter, featuredOnly, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTools.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedTools = filteredTools.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const comparedTools = useMemo(
    () => compareIds.map(id => tools.find(t => t.id === id)).filter((t): t is PortalAiTool => Boolean(t)),
    [compareIds, tools]
  );

  // ---------------------------------------------------------------------------
  // INDIVIDUAL AI TOOL GUIDE VIEW (/ai-tools/:slug/)
  // ---------------------------------------------------------------------------
  if (selectedListingSlug) {
    return (
      <div className="mx-auto max-w-6xl px-4 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('ai_tools')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? 'Back to AI Directory' : 'সকল এআই টুলস-এ ফিরুন'}</span>
          </button>

          {detailTool && (
            <ShareContentButton
              title={isEn ? detailTool.nameEn : detailTool.nameBn}
              path={`/ai-tools/${encodeURIComponent(detailTool.slug)}/`}
              imageUrl={detailTool.logoUrl}
              description={isEn ? detailTool.taglineEn : detailTool.taglineBn}
            />
          )}
        </div>

        {detailLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {isEn ? 'Loading verified AI tool guide...' : 'যাচাইকৃত এআই টুলের তথ্য লোড হচ্ছে...'}
          </div>
        ) : detailError || !detailTool ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center space-y-4 dark:border-red-900/50 dark:bg-slate-900">
            <AlertTriangle className="h-8 w-8 text-red-600 mx-auto" />
            <p className="text-sm font-bold text-slate-900 dark:text-white">{detailError}</p>
            <button
              type="button"
              onClick={() => setCurrentView('ai_tools')}
              className="rounded-xl bg-[#0B2545] px-4 py-2 text-xs font-bold text-white"
            >
              {isEn ? 'Browse AI Directory' : 'এআই ডিরেক্টরি দেখুন'}
            </button>
          </div>
        ) : (
          <>
            {/* Editorial Disclosure Banner */}
            <div className="rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs text-slate-800 flex flex-wrap items-center justify-between gap-2 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-slate-200">
              <div className="flex items-center gap-2 font-medium">
                <Info className="h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>
                  {detailTool.isSponsored && (isEn ? '[Sponsored] ' : '[স্পনসর্ড] ')}
                  {detailTool.isAffiliate
                    ? isEn
                      ? 'Affiliate Link Notice: Using our partner link may support Akhanei.Com at no extra cost to you.'
                      : 'অ্যাফিলিয়েট নোটিশ: পার্টনার লিংক ব্যবহারে আপনার অতিরিক্ত খরচ ছাড়াই Akhanei.Com সহায়তা পেতে পারে।'
                    : isEn
                    ? 'Independent Editorial Listing: Official link provided directly. Verify current pricing on the provider website before subscribing.'
                    : 'নিরপেক্ষ এডিটোরিয়াল তালিকা: সরাসরি অফিসিয়াল ওয়েবসাইট লিংক দেওয়া হয়েছে। সাবস্ক্রিপশনের আগে নির্মাতার সাইটে বর্তমান মূল্য যাচাই করুন।'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCurrentView('affiliate_disclosure')}
                className="font-bold underline text-[#0284C7] dark:text-sky-400"
              >
                {isEn ? 'Editorial & Disclosure Policy' : 'স্বচ্ছতা নীতিমালা'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Visual & Quick Verification Card */}
              <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                  <img
                    src={resolveMediaUrl(detailTool.logoUrl)}
                    alt={isEn ? detailTool.nameEn : detailTool.nameBn}
                    onError={handleMediaError}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-xs font-extrabold shadow ${getPricingBadge(detailTool.pricingModel).cls}`}
                  >
                    {getPricingBadge(detailTool.pricingModel).label}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      {isEn ? 'Category' : 'ক্যাটাগরি'}
                    </span>
                    <span className="font-bold text-[#0284C7] dark:text-sky-400">
                      {isEn
                        ? AI_CATEGORY_LABELS[detailTool.category]?.en || detailTool.category
                        : AI_CATEGORY_LABELS[detailTool.category]?.bn || detailTool.category}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      {isEn ? 'Bangla Readiness' : 'বাংলা সাপোর্ট'}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-bold ${getBanglaBadge(detailTool.banglaSupport).cls}`}
                    >
                      {getBanglaBadge(detailTool.banglaSupport).label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      {isEn ? 'Last Verified' : 'সর্বশেষ যাচাই'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {formatIsoDate(detailTool.lastVerifiedAt, language)}
                    </span>
                  </div>
                </div>

                {/* Supported Platforms */}
                <div className="space-y-2">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isEn ? 'Supported Platforms' : 'সমর্থিত প্ল্যাটফর্ম'}
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {detailTool.platforms.map(p => (
                      <span
                        key={p}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Overview, Pricing Notes, Key Features, Use Cases, Pros/Limitations */}
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {detailTool.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#0B2545] px-2.5 py-1 text-xs font-bold text-white">
                        <Sparkles className="h-3 w-3" /> {isEn ? 'Editor Pick' : 'নির্বাচিত টুল'}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-bold ${getBanglaBadge(detailTool.banglaSupport).cls}`}
                    >
                      <Languages className="h-3.5 w-3.5" />
                      {getBanglaBadge(detailTool.banglaSupport).label}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white">
                    {isEn ? detailTool.nameEn : detailTool.nameBn}
                  </h1>
                  <p className="text-sm font-bold text-[#0284C7] dark:text-sky-400">
                    {isEn ? detailTool.taglineEn : detailTool.taglineBn}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                    {isEn ? detailTool.descriptionEn : detailTool.descriptionBn}
                  </p>
                </div>

                {/* Pricing Notes Box */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B2545] dark:text-white">
                    <Layers className="h-4 w-4 text-[#0284C7]" />
                    <span>
                      {isEn ? 'Pricing Model & Access Notes' : 'প্রাইসিং মডেল ও ব্যবহার তথ্য'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {isEn ? detailTool.pricingNoteEn : detailTool.pricingNoteBn}
                  </p>
                </div>

                {/* Action CTAs */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={detailTool.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackPortalEvent({
                        eventType: 'ai_tool_outbound',
                        module: 'ai_tools',
                        itemId: detailTool.id,
                        itemSlug: detailTool.slug,
                        itemTitle: detailTool.nameEn,
                        targetUrl: detailTool.officialUrl
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B2545] px-5 py-3 text-xs font-extrabold text-white shadow hover:bg-[#0284C7] transition-colors"
                  >
                    <Bot className="h-4 w-4" />
                    <span>{isEn ? 'Visit Official Website' : 'অফিসিয়াল ওয়েবসাইটে যান'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  {detailTool.isAffiliate && detailTool.affiliateUrl && (
                    <a
                      href={detailTool.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackPortalEvent({
                          eventType: 'affiliate_click',
                          module: 'ai_tools',
                          itemId: detailTool.id,
                          itemSlug: detailTool.slug,
                          itemTitle: detailTool.nameEn,
                          targetUrl: detailTool.affiliateUrl || ''
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-sky-500 bg-sky-50 px-4 py-3 text-xs font-extrabold text-sky-900 hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200"
                    >
                      <span>{isEn ? 'Partner Link' : 'পার্টনার লিংক'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      toggleCompare(detailTool.id);
                      if (!compareIds.includes(detailTool.id) && compareIds.length >= 1) {
                        setIsCompareOpen(true);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Scale className="h-4 w-4 text-[#0284C7]" />
                    <span>
                      {compareIds.includes(detailTool.id)
                        ? isEn
                          ? 'Added to Compare'
                          : 'তুলনায় যুক্ত'
                        : isEn
                        ? 'Add to Compare'
                        : 'তুলনা করুন'}
                    </span>
                  </button>
                </div>

                {/* Key Features & Practical Use Cases */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 dark:border-slate-800">
                    <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
                      {isEn ? 'Key Capabilities' : 'প্রধান সুবিধাসমূহ'}
                    </h2>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                      {(isEn ? detailTool.keyFeaturesEn : detailTool.keyFeaturesBn).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4 space-y-2.5 dark:border-slate-800">
                    <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
                      {isEn ? 'Best Use Cases (Bangladesh & Global)' : 'কার্যকর ব্যবহারক্ষেত্র'}
                    </h2>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                      {(isEn ? detailTool.useCasesEn : detailTool.useCasesBn).map((uc, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Sparkles className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                          <span>{uc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Honest Pros & Limitations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                    <h3 className="text-xs font-extrabold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                      <ThumbsUp className="h-4 w-4" />
                      <span>{isEn ? 'Strengths' : 'শক্তিশালী দিক'}</span>
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                      {(isEn ? detailTool.prosEn : detailTool.prosBn).map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2 dark:border-amber-900/50 dark:bg-amber-950/20">
                    <h3 className="text-xs font-extrabold text-amber-950 dark:text-amber-300 flex items-center gap-1.5">
                      <AlertCircle className="h-4 w-4" />
                      <span>{isEn ? 'Limitations & Things to Watch' : 'সীমাবদ্ধতা ও সতর্কতা'}</span>
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                      {(isEn ? detailTool.limitationsEn : detailTool.limitationsBn).map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Related AI Tools */}
            {relatedTools.length > 0 && (
              <section className="space-y-4 pt-4">
                <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
                  {isEn ? 'Related AI Tools in This Category' : 'একই ক্যাটাগরির আরও এআই টুলস'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {relatedTools.map(rel => (
                    <div
                      key={rel.id}
                      onClick={() => setCurrentView('ai_tools', { slug: rel.slug })}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="aspect-[16/10] bg-slate-100 overflow-hidden dark:bg-slate-800">
                        <img
                          src={resolveMediaUrl(rel.logoUrl)}
                          alt={isEn ? rel.nameEn : rel.nameBn}
                          onError={handleMediaError}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3.5 space-y-1.5">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">
                          {isEn ? rel.nameEn : rel.nameBn}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                          {isEn ? rel.taglineEn : rel.taglineBn}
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
  // AI TOOLS DIRECTORY INDEX VIEW (/ai-tools/)
  // ---------------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-6 pb-20">
      {/* Breadcrumb & Quick Stats Strip */}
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
          <span className="rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-sky-900 dark:bg-sky-950/50 dark:border-sky-800 dark:text-sky-300">
            {stats.totalTools} {isEn ? 'Curated Tools' : 'টি এআই টুল'}
          </span>
          <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300">
            {stats.fullBanglaCount} {isEn ? 'Full Bangla Ready' : 'পূর্ণ বাংলা সাপোর্ট'}
          </span>
          <span className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-indigo-800 dark:bg-indigo-950/50 dark:border-indigo-800 dark:text-indigo-300">
            {stats.freeOrOpenCount} {isEn ? 'Free / Open Source' : 'ফ্রি ও ওপেন-সোর্স'}
          </span>
        </div>
      </div>

      {/* Hero Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B2545] text-white shrink-0 dark:bg-sky-600">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white">
                {isEn
                  ? 'AI Tools & Productivity Directory'
                  : 'এআই টুলস ও প্রোডাক্টিভিটি ডিরেক্টরি'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">
                {isEn
                  ? 'Discover verified AI tools for writing, coding, design, automation, voice, and study—with honest pricing models, Bangla support ratings, and limitations.'
                  : 'লেখালেখি, প্রোগ্রামিং, ডিজাইন, অটোমেশন ও পড়াশোনার যাচাইকৃত এআই টুলস—সঠিক প্রাইসিং তথ্য, বাংলা সাপোর্ট রেটিং ও সীমাবদ্ধতাসহ।'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCompareOpen(true)}
            disabled={comparedTools.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#0284C7] bg-sky-50 px-4 py-2.5 text-xs font-extrabold text-[#0B2545] hover:bg-sky-100 disabled:opacity-50 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200 shrink-0"
          >
            <Scale className="h-4 w-4 text-[#0284C7]" />
            <span>
              {isEn
                ? `Compare (${comparedTools.length}/3)`
                : `তুলনা দেখুন (${comparedTools.length}/৩)`}
            </span>
          </button>
        </div>

        {/* Independence & Honesty Banner */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0284C7] shrink-0" />
            <span>
              {isEn
                ? 'Editorial Independence: Every tool links directly to its official website. Pricing tiers and Bangla capabilities are reviewed honestly without hype.'
                : 'নিরপেক্ষ পর্যালোচনা: প্রতিটি টুলে সরাসরি অফিসিয়াল ওয়েবসাইট লিংক দেওয়া হয়েছে। প্রাইসিং প্ল্যান ও বাংলা সক্ষমতা বাস্তবসম্মতভাবে উল্লেখ করা হয়।'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('affiliate_disclosure')}
            className="font-bold underline text-[#0284C7] dark:text-sky-400"
          >
            {isEn ? 'Disclosure Policy' : 'তথ্য স্বচ্ছতা নীতি'}
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-4 dark:border-slate-800">
          {Object.entries(AI_CATEGORY_LABELS).map(([key, lbl]) => {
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

        {/* Search, Pricing, Bangla Readiness, Featured & Sort Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search ChatGPT, Gemini, coding, design, voice...'
                  : 'ChatGPT, Gemini, কোডিং, ডিজাইন বা ভয়েস টুল খুঁজুন...'
              }
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <select
            aria-label={isEn ? 'Pricing Filter' : 'প্রাইসিং ফিল্টার'}
            value={pricingFilter}
            onChange={e => setPricingFilter(e.target.value as 'all' | AiToolPricingModel)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">{isEn ? 'Pricing: All Models' : 'প্রাইসিং: সব ধরন'}</option>
            <option value="free">{isEn ? 'Free' : 'সম্পূর্ণ ফ্রি'}</option>
            <option value="freemium">{isEn ? 'Freemium (Free + Paid)' : 'ফ্রিমিয়াম'}</option>
            <option value="open_source">{isEn ? 'Open Source / Self-Host' : 'ওপেন সোর্স'}</option>
            <option value="paid">{isEn ? 'Paid Subscription' : 'পেইড প্ল্যান'}</option>
          </select>

          <select
            aria-label={isEn ? 'Bangla Support Filter' : 'বাংলা সাপোর্ট ফিল্টার'}
            value={banglaFilter}
            onChange={e => setBanglaFilter(e.target.value as 'all' | AiToolBanglaSupport)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">{isEn ? 'Language: All Tools' : 'ভাষা: সব টুল'}</option>
            <option value="full">{isEn ? 'Full Bangla Ready' : 'পূর্ণ বাংলা সাপোর্ট'}</option>
            <option value="partial">{isEn ? 'Partial Bangla' : 'আংশিক বাংলা সাপোর্ট'}</option>
            <option value="english_only">{isEn ? 'English Focused' : 'মূলত ইংরেজি'}</option>
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label={isEn ? 'Sort Tools' : 'সাজান'}
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="featured">{isEn ? 'Sort: Featured' : 'সাজান: নির্বাচিত'}</option>
              <option value="name_asc">{isEn ? 'Sort: Name (A–Z)' : 'সাজান: নাম (A–Z)'}</option>
              <option value="newest">{isEn ? 'Sort: Recently Verified' : 'সাজান: সর্বশেষ যাচাইকৃত'}</option>
            </select>

            <button
              type="button"
              onClick={() => setFeaturedOnly(prev => !prev)}
              title={isEn ? 'Toggle Editor Picks' : 'শুধু নির্বাচিত টুল'}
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

      {/* Main Grid */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {isEn ? 'Loading verified AI tools directory...' : 'যাচাইকৃত এআই টুলস ডিরেক্টরি লোড হচ্ছে...'}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-white p-10 text-center space-y-3 dark:border-red-900/50 dark:bg-slate-900">
          <p className="text-sm font-bold text-red-700 dark:text-red-400">{error}</p>
        </div>
      ) : paginatedTools.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {isEn
              ? 'No AI tools matched your current search or filters.'
              : 'আপনার নির্বাচিত ফিল্টার বা অনুসন্ধানে কোনো এআই টুল পাওয়া যায়নি।'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setPricingFilter('all');
              setBanglaFilter('all');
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
            {paginatedTools.map(tool => {
              const pricingBadge = getPricingBadge(tool.pricingModel);
              const banglaBadge = getBanglaBadge(tool.banglaSupport);
              const isCompared = compareIds.includes(tool.id);

              return (
                <article
                  key={tool.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    {/* Visual Banner */}
                    <div
                      onClick={() => setCurrentView('ai_tools', { slug: tool.slug })}
                      className="cursor-pointer relative aspect-[16/9] bg-slate-100 overflow-hidden dark:bg-slate-800"
                    >
                      <img
                        src={resolveMediaUrl(tool.logoUrl)}
                        alt={isEn ? tool.nameEn : tool.nameBn}
                        onError={handleMediaError}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                      <span
                        className={`absolute top-2.5 left-2.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold shadow ${pricingBadge.cls}`}
                      >
                        {pricingBadge.label}
                      </span>
                      {tool.isFeatured && (
                        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-[#0B2545]/95 px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
                          <Sparkles className="h-3 w-3 text-amber-300" />
                          <span>{isEn ? 'Featured' : 'নির্বাচিত'}</span>
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="text-[#0284C7] dark:text-sky-400 truncate">
                          {isEn
                            ? AI_CATEGORY_LABELS[tool.category]?.en || tool.category
                            : AI_CATEGORY_LABELS[tool.category]?.bn || tool.category}
                        </span>
                        <span className={`rounded border px-2 py-0.5 text-[10px] font-bold ${banglaBadge.cls}`}>
                          {banglaBadge.label}
                        </span>
                      </div>

                      <h2
                        onClick={() => setCurrentView('ai_tools', { slug: tool.slug })}
                        className="cursor-pointer text-base font-extrabold text-[#0B2545] dark:text-white hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors"
                      >
                        {isEn ? tool.nameEn : tool.nameBn}
                      </h2>

                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-2">
                        {isEn ? tool.taglineEn : tool.taglineBn}
                      </p>

                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {isEn ? tool.pricingNoteEn : tool.pricingNoteBn}
                      </p>

                      {/* Platforms */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {tool.platforms.slice(0, 4).map(plat => (
                          <span
                            key={plat}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {plat}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          {isEn ? 'Verified:' : 'যাচাই:'} {formatIsoDate(tool.lastVerifiedAt, language)}
                        </span>
                        <a
                          href={tool.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackPortalEvent({
                              eventType: 'ai_tool_outbound',
                              module: 'ai_tools',
                              itemId: tool.id,
                              itemSlug: tool.slug,
                              itemTitle: tool.nameEn,
                              targetUrl: tool.officialUrl
                            })
                          }
                          className="inline-flex items-center gap-1 font-bold text-[#0284C7] hover:underline dark:text-sky-400"
                        >
                          <span>{isEn ? 'Official' : 'অফিসিয়াল'}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(tool.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        isCompared
                          ? 'bg-[#0284C7] text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <Scale className="h-3.5 w-3.5" />
                      <span>
                        {isCompared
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
                        title={isEn ? tool.nameEn : tool.nameBn}
                        path={`/ai-tools/${encodeURIComponent(tool.slug)}/`}
                        imageUrl={tool.logoUrl}
                        description={isEn ? tool.taglineEn : tool.taglineBn}
                      />
                      <button
                        type="button"
                        onClick={() => setCurrentView('ai_tools', { slug: tool.slug })}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
                      >
                        <span>{isEn ? 'View Guide' : 'গাইড দেখুন'}</span>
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
            totalItems={filteredTools.length}
            itemsPerPage={PAGE_SIZE}
            onPageChange={setPage}
            itemLabel={isEn ? 'AI tools' : 'টি এআই টুল'}
          />
        </>
      )}

      {/* Sticky Comparison Tray */}
      {comparedTools.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-24px)] max-w-3xl rounded-2xl border-2 border-[#0284C7] bg-white px-4 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-3 dark:bg-slate-900 dark:border-sky-500">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B2545] dark:text-white">
            <Scale className="h-4 w-4 text-[#0284C7]" />
            <span>
              {isEn
                ? `${comparedTools.length} of 3 AI tools selected for comparison`
                : `তুলনা করার জন্য ${comparedTools.length}/৩টি এআই টুল নির্বাচিত`}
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

      {/* Side-by-Side AI Tools Comparison Modal */}
      <ResponsiveModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        maxWidthClass="max-w-4xl"
        title={isEn ? 'Side-by-Side AI Tool Comparison' : 'পাশাপাশি এআই টুল তুলনা'}
        subtitle={
          isEn
            ? 'Compare pricing models, Bangla support, platforms, features, and limitations'
            : 'প্রাইসিং মডেল, বাংলা সাপোর্ট, প্ল্যাটফর্ম, ফিচার ও সীমাবদ্ধতা পাশাপাশি তুলনা করুন'
        }
      >
        {comparedTools.length === 0 ? (
          <p className="py-8 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
            {isEn ? 'Select up to 3 AI tools to compare.' : 'তুলনা করতে সর্বোচ্চ ৩টি এআই টুল নির্বাচন করুন।'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 pr-3 font-extrabold text-slate-500 dark:text-slate-400 w-36">
                    {isEn ? 'Attribute' : 'বৈশিষ্ট্য'}
                  </th>
                  {comparedTools.map(t => (
                    <th key={t.id} className="py-3 px-3 min-w-[190px] align-top">
                      <div className="space-y-2">
                        <img
                          src={resolveMediaUrl(t.logoUrl)}
                          alt={isEn ? t.nameEn : t.nameBn}
                          onError={handleMediaError}
                          className="h-24 w-full rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <div className="font-extrabold text-[#0B2545] dark:text-white line-clamp-2">
                          {isEn ? t.nameEn : t.nameBn}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompare(t.id)}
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
                    {isEn ? 'Pricing Model' : 'প্রাইসিং মডেল'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-2.5 px-3">
                      <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${getPricingBadge(t.pricingModel).cls}`}>
                        {getPricingBadge(t.pricingModel).label}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Pricing Notes' : 'খরচের বিবরণ'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-2.5 px-3 text-slate-700 dark:text-slate-300 align-top">
                      {isEn ? t.pricingNoteEn : t.pricingNoteBn}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Bangla Support' : 'বাংলা সাপোর্ট'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-2.5 px-3">
                      <span className={`inline-block rounded border px-2 py-0.5 text-[11px] font-bold ${getBanglaBadge(t.banglaSupport).cls}`}>
                        {getBanglaBadge(t.banglaSupport).label}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Platforms' : 'প্ল্যাটফর্ম'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                      {t.platforms.join(', ')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400 align-top">
                    {isEn ? 'Key Features' : 'প্রধান ফিচার'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-2.5 px-3 align-top text-slate-700 dark:text-slate-300">
                      <ul className="space-y-1">
                        {(isEn ? t.keyFeaturesEn : t.keyFeaturesBn).slice(0, 3).map((f, i) => (
                          <li key={i}>• {f}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400 align-top">
                    {isEn ? 'Best Use Cases' : 'সেরা ব্যবহারক্ষেত্র'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-2.5 px-3 align-top text-slate-700 dark:text-slate-300">
                      <ul className="space-y-1">
                        {(isEn ? t.useCasesEn : t.useCasesBn).slice(0, 3).map((u, i) => (
                          <li key={i}>• {u}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-bold text-slate-600 dark:text-slate-400 align-top">
                    {isEn ? 'Limitations' : 'সীমাবদ্ধতা'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-2.5 px-3 align-top text-amber-900 dark:text-amber-300">
                      <ul className="space-y-1">
                        {(isEn ? t.limitationsEn : t.limitationsBn).slice(0, 2).map((lim, i) => (
                          <li key={i}>• {lim}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-bold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Action' : 'অ্যাকশন'}
                  </td>
                  {comparedTools.map(t => (
                    <td key={t.id} className="py-3 px-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsCompareOpen(false);
                            setCurrentView('ai_tools', { slug: t.slug });
                          }}
                          className="rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7]"
                        >
                          {isEn ? 'Open Guide' : 'গাইড খুলুন'}
                        </button>
                        <a
                          href={t.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                        >
                          <span>{isEn ? 'Site' : 'সাইট'}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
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
