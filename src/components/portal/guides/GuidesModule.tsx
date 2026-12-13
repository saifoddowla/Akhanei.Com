/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 4: Knowledge & Evergreen Guides Platform
 * Bilingual (bn/en) editorial guide archive & reading canvas with interactive bookmarks,
 * reading depth tracker, table of contents, FAQs, and direct links to Smart Tools & Calculators.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import type { PortalGuide } from '../../../types/portal';
import { PHASE3_TOOLS } from '../../../tools/toolRegistry';
import { INITIAL_PORTAL_BD_SERVICES } from '../../../data/portalBdServicesSeed';
import { resolveMediaUrl, handleMediaError } from '../../../utils/media';
import { ShareContentButton } from '../../common/ShareContentButton';
import { Pagination } from '../../common/Pagination';
import {
  BookOpen,
  Search,
  Clock,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Wrench,
  Globe,
  Calculator,
  Printer,
  List
} from 'lucide-react';

type SortOption = 'featured' | 'newest' | 'read_time_asc' | 'title_asc';

const GUIDE_CATEGORY_LABELS: Record<string, { bn: string; en: string }> = {
  all: { bn: 'সকল গাইড', en: 'All Guides' },
  freelancing_income: { bn: 'ফ্রিল্যান্সিং ও রেমিট্যান্স', en: 'Freelancing & Income' },
  digital_safety: { bn: 'ডিজিটাল নিরাপত্তা', en: 'Digital Safety' },
  online_business: { bn: 'অনলাইন ব্যবসা ও ই-কমার্স', en: 'Online Business' },
  tax_finance: { bn: 'ভ্যাট, ট্যাক্স ও ফাইন্যান্স', en: 'Tax & Finance' },
  tech_tutorials: { bn: 'টেক ও ফাইল টিউটোরিয়াল', en: 'Tech Tutorials' },
  bd_citizen_howtos: { bn: 'নাগরিক ও কেনাকাটা চেকলিস্ট', en: 'Citizen & Buyer Guides' }
};

const PROGRESS_WIDTH_CLASSES = [
  'w-0',
  'w-1/12',
  'w-1/6',
  'w-1/4',
  'w-1/3',
  'w-5/12',
  'w-1/2',
  'w-7/12',
  'w-2/3',
  'w-3/4',
  'w-5/6',
  'w-11/12',
  'w-full'
];

function formatGuideDate(iso: string | null | undefined, lang: 'bn' | 'en'): string {
  if (!iso) return lang === 'en' ? 'Updated 2026' : 'হালনাগাদ ২০২৬';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'bn-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function getCategoryLabel(cat: string, isEn: boolean): string {
  const entry = GUIDE_CATEGORY_LABELS[cat];
  if (!entry) return cat.replace(/_/g, ' ');
  return isEn ? entry.en : entry.bn;
}

export const GuidesModule: React.FC = () => {
  const { language, setCurrentView, selectedListingSlug } = useApp();
  const isEn = language === 'en';

  const [guides, setGuides] = useState<PortalGuide[]>([]);
  const [stats, setStats] = useState({
    totalGuides: 0,
    featuredCount: 0,
    evergreenCount: 0,
    categoryCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;

  // Detail state
  const [detailGuide, setDetailGuide] = useState<PortalGuide | null>(null);
  const [relatedGuides, setRelatedGuides] = useState<PortalGuide[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [scrollBucket, setScrollBucket] = useState(0);

  // Saved bookmarks in localStorage
  const [savedSlugs, setSavedSlugs] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem('akhanei_saved_guides');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const toggleSaveGuide = (slug: string) => {
    setSavedSlugs(prev => {
      const next = prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug];
      try {
        window.localStorage.setItem('akhanei_saved_guides', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/portal/guides?limit=50');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!active) return;
        setGuides(Array.isArray(data.guides) ? data.guides : []);
        if (data.stats) setStats(data.stats);
      } catch (err) {
        if (!active) return;
        console.error('Failed to load guides catalog:', err);
        setError(
          isEn
            ? 'Unable to load knowledge guides right now. Please try again.'
            : 'নলেজ গাইড তালিকা লোড করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।'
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
      setDetailGuide(null);
      setRelatedGuides([]);
      setDetailError(null);
      setScrollBucket(0);
      return;
    }

    let active = true;
    const loadDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);
      try {
        const res = await fetch(`/api/portal/guides/${encodeURIComponent(selectedListingSlug)}`);
        if (!res.ok) {
          throw new Error(res.status === 404 ? '404' : `HTTP ${res.status}`);
        }
        const data = await res.json();
        if (!active) return;
        setDetailGuide(data.guide || null);
        setRelatedGuides(Array.isArray(data.relatedGuides) ? data.relatedGuides : []);
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error && err.message === '404'
            ? isEn
              ? 'The requested guide article was not found or is unpublished.'
              : 'অনুরোধকৃত গাইডটি খুঁজে পাওয়া যায়নি বা প্রকাশিত নেই।'
            : isEn
            ? 'Failed to load guide content. Please retry.'
            : 'গাইড বিস্তারিত লোড করা যাচ্ছে না। আবার চেষ্টা করুন।';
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
    if (!detailGuide || typeof window === 'undefined') return;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollBucket(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
      const idx = Math.min(PROGRESS_WIDTH_CLASSES.length - 1, Math.round(ratio * (PROGRESS_WIDTH_CLASSES.length - 1)));
      setScrollBucket(idx);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [detailGuide]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = guides.filter(g => {
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (featuredOnly && !g.isFeatured) return false;
      if (bookmarkedOnly && !savedSlugs.includes(g.slug)) return false;
      if (q) {
        const hay = [
          g.titleBn,
          g.titleEn,
          g.excerptBn,
          g.excerptEn,
          g.authorNameBn,
          g.authorNameEn,
          ...g.tagsBn,
          ...g.tagsEn,
          ...g.keyTakeawaysBn,
          ...g.keyTakeawaysEn
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'title_asc') {
      return [...list].sort((a, b) => (isEn ? a.titleEn.localeCompare(b.titleEn) : a.titleBn.localeCompare(b.titleBn)));
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt));
    }
    if (sortBy === 'read_time_asc') {
      return [...list].sort((a, b) => a.readMinutes - b.readMinutes);
    }
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [guides, searchQuery, categoryFilter, featuredOnly, bookmarkedOnly, savedSlugs, sortBy, isEn]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, categoryFilter, featuredOnly, bookmarkedOnly, sortBy]);

  const showLeadFeature =
    !searchQuery.trim() &&
    categoryFilter === 'all' &&
    !featuredOnly &&
    !bookmarkedOnly &&
    sortBy === 'featured' &&
    page === 1 &&
    filteredGuides.length > 0;

  const leadGuide = showLeadFeature ? filteredGuides[0] : null;
  const archiveCandidates = showLeadFeature ? filteredGuides.slice(1) : filteredGuides;
  const totalPages = Math.max(1, Math.ceil(archiveCandidates.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedGuides = archiveCandidates.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Resolve linked tools / calculators / BD services for a guide detail
  const resolveLinkedResources = (slugs: string[]) => {
    return slugs
      .map(slug => {
        const tool = PHASE3_TOOLS.find(t => t.slug === slug);
        if (tool) {
          return {
            slug: tool.slug,
            view: tool.view,
            kind: tool.view === 'calculators' ? 'calculator' : 'tool',
            title: isEn ? tool.titleEn : tool.titleBn,
            desc: isEn ? tool.shortDescEn : tool.shortDescBn
          };
        }
        const svc = INITIAL_PORTAL_BD_SERVICES.find(s => s.slug === slug);
        if (svc) {
          return {
            slug: svc.slug,
            view: 'bd_services' as const,
            kind: 'bd_service',
            title: isEn ? svc.titleEn : svc.titleBn,
            desc: isEn ? svc.summaryEn : svc.summaryBn
          };
        }
        return null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  };

  // ==================== ARTICLE DETAIL READING VIEW (/guides/:slug/) ====================
  if (selectedListingSlug) {
    if (detailLoading) {
      return (
        <div className="mx-auto max-w-5xl px-4 lg:px-8 py-14 text-center text-sm font-bold text-slate-600 dark:text-slate-300">
          {isEn ? 'Loading editorial guide...' : 'নলেজ গাইড লোড হচ্ছে...'}
        </div>
      );
    }

    if (detailError || !detailGuide) {
      return (
        <div className="mx-auto max-w-3xl px-4 lg:px-8 py-12 space-y-5">
          <button
            type="button"
            onClick={() => setCurrentView('guides', { slug: null })}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? 'Back to All Knowledge Guides' : 'সকল গাইড তালিকা দেখুন'}</span>
          </button>
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {detailError || (isEn ? 'Guide not found' : 'গাইডটি পাওয়া যায়নি')}
            </h1>
            <button
              type="button"
              onClick={() => setCurrentView('guides', { slug: null })}
              className="rounded-xl bg-[#0B2545] px-4 py-2 text-xs font-bold text-white hover:bg-[#0284C7]"
            >
              {isEn ? 'Browse Guides' : 'গাইড হাব দেখুন'}
            </button>
          </div>
        </div>
      );
    }

    const title = isEn ? detailGuide.titleEn : detailGuide.titleBn;
    const excerpt = isEn ? detailGuide.excerptEn : detailGuide.excerptBn;
    const author = isEn ? detailGuide.authorNameEn : detailGuide.authorNameBn;
    const tags = isEn ? detailGuide.tagsEn : detailGuide.tagsBn;
    const takeaways = isEn ? detailGuide.keyTakeawaysEn : detailGuide.keyTakeawaysBn;
    const sections = isEn ? detailGuide.sectionsEn : detailGuide.sectionsBn;
    const faqs = isEn ? detailGuide.faqsEn : detailGuide.faqsBn;
    const linkedResources = resolveLinkedResources(detailGuide.relatedToolSlugs || []);
    const isSaved = savedSlugs.includes(detailGuide.slug);

    return (
      <div className="bg-[#FAF9F6] dark:bg-slate-950 transition-colors">
        {/* Reading Depth Progress Line */}
        <div className="sticky top-0 z-20 h-1 w-full bg-slate-200 dark:bg-slate-800 print:hidden">
          <div
            className={`h-full bg-[#0284C7] dark:bg-sky-400 transition-all duration-150 ${PROGRESS_WIDTH_CLASSES[scrollBucket]}`}
          />
        </div>

        <article className="mx-auto max-w-6xl px-4 lg:px-8 py-8 space-y-8">
          {/* Top Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <button
              type="button"
              onClick={() => setCurrentView('guides', { slug: null })}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isEn ? 'All Knowledge Guides' : 'সকল নলেজ গাইড'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleSaveGuide(detailGuide.slug)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] dark:bg-sky-950/40 dark:border-sky-500 dark:text-sky-300'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                <span>{isSaved ? (isEn ? 'Saved' : 'সংরক্ষিত') : isEn ? 'Save Guide' : 'সংরক্ষণ করুন'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{isEn ? 'Print' : 'প্রিন্ট'}</span>
              </button>

              <ShareContentButton
                title={title}
                path={`/guides/${encodeURIComponent(detailGuide.slug)}/`}
                imageUrl={detailGuide.coverImage}
                description={excerpt}
              />
            </div>
          </div>

          {/* Editorial Masthead */}
          <header className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-bold text-[#0284C7] dark:text-sky-400">
                {getCategoryLabel(detailGuide.category, isEn)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {detailGuide.readMinutes} {isEn ? 'min read' : 'মিনিট পাঠ'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isEn ? 'Updated' : 'হালনাগাদ'}: {formatGuideDate(detailGuide.lastUpdatedAt, language)}
              </span>
              {detailGuide.isEvergreen && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{isEn ? 'Evergreen Reference' : 'এভারগ্রিন গাইড'}</span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B2545] dark:text-white leading-tight text-balance max-w-4xl">
              {title}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {excerpt}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-stone-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <span className="text-slate-500 dark:text-slate-400">{isEn ? 'Curated by ' : 'প্রস্তুতকারক: '}</span>
                <span className="font-bold text-slate-900 dark:text-white">{author}</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {tags.join(' · ')}
              </div>
            </div>
          </header>

          {/* Two-Column Asymmetric Reading Layout (Main Prose + Margin Tools/TOC) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Reading Column */}
            <div className="lg:col-span-8 space-y-8">
              {/* Cover Image Figure */}
              <figure className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={resolveMediaUrl(detailGuide.coverImage)}
                    alt={title}
                    referrerPolicy="no-referrer"
                    onError={handleMediaError}
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400 border-t border-stone-100 dark:border-slate-800">
                  {title} — Akhanei.Com {isEn ? 'Editorial Archive' : 'নলেজ আর্কাইভ'}
                </figcaption>
              </figure>

              {/* Key Takeaways Box */}
              {takeaways.length > 0 && (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{isEn ? 'Key Takeaways at a Glance' : 'এক নজরে মূল সারসংক্ষেপ'}</span>
                  </h2>
                  <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-2xl">
                    {takeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-sky-400 mt-1 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Article Sections */}
              <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-8 dark:border-slate-800 dark:bg-slate-900">
                {sections.map((sec, idx) => (
                  <section
                    key={idx}
                    id={`guide-sec-${idx + 1}`}
                    className={idx > 0 ? 'pt-7 border-t border-stone-200 dark:border-slate-800 space-y-3' : 'space-y-3'}
                  >
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2545] dark:text-white">
                      {sec.heading}
                    </h2>
                    <p className="text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed max-w-2xl">
                      {sec.body}
                    </p>
                    {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                      <ul className="space-y-2 pt-2 text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5">
                            <span className="text-[#0284C7] dark:text-sky-400 font-bold mt-0.5" aria-hidden="true">
                              •
                            </span>
                            <span className="leading-relaxed">{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              {/* FAQs */}
              {faqs.length > 0 && (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-4 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-[#0284C7] dark:text-sky-400" />
                    <span>{isEn ? 'Frequently Asked Questions' : 'সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)'}</span>
                  </h2>
                  <div className="divide-y divide-stone-200 dark:divide-slate-800">
                    {faqs.map((faq, idx) => (
                      <div key={idx} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{faq.q}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                          {faq.a}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Margin Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-6 print:hidden">
              {/* Table of Contents */}
              {sections.length > 0 && (
                <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <List className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>{isEn ? 'In This Guide' : 'এই গাইডের সূচিপত্র'}</span>
                  </h3>
                  <nav className="space-y-1.5">
                    {sections.map((sec, idx) => (
                      <a
                        key={idx}
                        href={`#guide-sec-${idx + 1}`}
                        className="block rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#0284C7] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-sky-400 transition-colors"
                      >
                        {sec.heading}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* Linked Akhanei.Com Tools, Calculators & BD Services */}
              {linkedResources.length > 0 && (
                <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#DC2626]" />
                    <span>{isEn ? 'Related Free Tools & Services' : 'সম্পর্কিত ফ্রি টুলস ও সেবা'}</span>
                  </h3>
                  <div className="space-y-2.5">
                    {linkedResources.map(res => {
                      const ResIcon =
                        res.kind === 'calculator'
                          ? Calculator
                          : res.kind === 'bd_service'
                          ? Globe
                          : Wrench;
                      return (
                        <button
                          key={res.slug}
                          type="button"
                          onClick={() => setCurrentView(res.view, { slug: res.slug })}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-[#0284C7] hover:bg-sky-50/60 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-sky-500 transition-colors group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <ResIcon className="h-4 w-4 text-[#0284C7] dark:text-sky-400 shrink-0" />
                              <span className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-sky-400 truncate">
                                {res.title}
                              </span>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                          </div>
                          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                            {res.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Informational Notice */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <p className="font-bold text-slate-900 dark:text-white">
                  {isEn ? 'Editorial Standards' : 'তথ্য যাচাইকরণ নীতি'}
                </p>
                <p className="leading-relaxed">
                  {isEn
                    ? 'Akhanei.Com guides are written for everyday clarity. Verify official government rules, bank rates, or tax obligations directly with respective authorities.'
                    : 'এখানেই গাইডগুলো সাধারণ ব্যবহারিক সচেতনতার জন্য লেখা। যেকোনো সরকারি নীতিমালা, ব্যাংক চার্জ বা কর সংক্রান্ত চূড়ান্ত তথ্যের জন্য সংশ্লিষ্ট কর্তৃপক্ষের সাথে যাচাই করুন।'}
                </p>
              </div>
            </aside>
          </div>

          {/* Related Guides Strip */}
          {relatedGuides.length > 0 && (
            <section className="pt-4 border-t border-stone-200 dark:border-slate-800 space-y-4 print:hidden">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
                  {isEn ? 'Continue Reading' : 'আরও পড়ুন'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('guides', { slug: null })}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
                >
                  <span>{isEn ? 'All Guides' : 'সব গাইড'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {relatedGuides.map(rel => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => {
                      setCurrentView('guides', { slug: rel.slug });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="rounded-xl border border-stone-200 bg-white overflow-hidden text-left hover:border-[#0284C7] transition-colors dark:border-slate-800 dark:bg-slate-900 group flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <img
                        src={resolveMediaUrl(rel.coverImage)}
                        alt={isEn ? rel.titleEn : rel.titleBn}
                        referrerPolicy="no-referrer"
                        onError={handleMediaError}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {getCategoryLabel(rel.category, isEn)} · {rel.readMinutes} {isEn ? 'min' : 'মিনিট'}
                        </p>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 group-hover:text-[#0284C7] dark:group-hover:text-sky-400">
                          {isEn ? rel.titleEn : rel.titleBn}
                        </h3>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    );
  }

  // ==================== GUIDES INDEX / ARCHIVE VIEW (/guides/) ====================
  return (
    <div className="bg-[#FAF9F6] dark:bg-slate-950 transition-colors">
      <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-7">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isEn ? 'Back to Home' : 'হোমে ফিরুন'}</span>
          </button>

          <ShareContentButton
            title={isEn ? 'Akhanei.Com Knowledge & Evergreen Guides' : 'এখানেই নলেজ গাইড ও টিউটোরিয়াল'}
            path="/guides/"
            description={
              isEn
                ? 'Practical bilingual guides on freelancing, BD tax/VAT, online safety, business, and digital tools.'
                : 'ফ্রিল্যান্সিং, ভ্যাট-ট্যাক্স, ডিজিটাল নিরাপত্তা, অনলাইন ব্যবসা এবং সরকারি ডকুমেন্ট প্রস্তুতির ব্যবহারিক গাইড।'
            }
          />
        </div>

        {/* Editorial Masthead Banner */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                {isEn ? 'Akhanei.Com Knowledge Desk · Bilingual Editorial' : 'এখানেই নলেজ হাব · দ্বিভাষিক ব্যবহারিক গাইড'}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B2545] dark:text-white tracking-tight text-balance">
                {isEn
                  ? 'Evergreen Practical Guides & How-Tos'
                  : 'ব্যবহারিক নলেজ গাইড ও এভারগ্রিন টিউটোরিয়াল'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {isEn
                  ? 'Actionable, verified step-by-step articles on Bangladesh freelancing, remittance incentives, tax & VAT basics, MFS security, online commerce, and everyday tech tools.'
                  : 'ফ্রিল্যান্সিং, ২.৫% রেমিট্যান্স, ভ্যাট-ট্যাক্স, MFS নিরাপত্তা, ই-কমার্স ও দৈনন্দিন ফাইল-ইমেজ টুলস ব্যবহারের সহজ ও নির্ভরযোগ্য বাংলা-ইংরেজি গাইড।'}
              </p>
            </div>

            {/* Clean Typographic Metrics Strip */}
            <div className="grid grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-stone-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6 shrink-0">
              <div>
                <div className="text-xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {stats.totalGuides || guides.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn ? 'Guides' : 'মোট গাইড'}
                </div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#0284C7] dark:text-sky-400 tabular-nums">
                  {stats.evergreenCount || guides.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn ? 'Evergreen' : 'এভারগ্রিন'}
                </div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {savedSlugs.length}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isEn ? 'Saved' : 'সংরক্ষিত'}
                </div>
              </div>
            </div>
          </div>

          {/* Search, Category Filter Tabs & Controls */}
          <div className="mt-6 pt-6 border-t border-stone-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Search guides by topic (e.g., remittance, VAT, bKash safety, 300x300 photo)...'
                      : 'গাইড খুঁজুন (যেমন: রেমিট্যান্স, ভ্যাট, বিকাশ নিরাপত্তা, 300x300 ছবি)...'
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0284C7] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setFeaturedOnly(prev => !prev)}
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    featuredOnly
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {isEn ? 'Featured Picks' : 'বাছাইকৃত গাইড'}
                </button>

                <button
                  type="button"
                  onClick={() => setBookmarkedOnly(prev => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    bookmarkedOnly
                      ? 'border-[#0B2545] bg-[#0B2545] text-white dark:border-sky-500 dark:bg-sky-600'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{isEn ? `Saved (${savedSlugs.length})` : `সংরক্ষিত (${savedSlugs.length})`}</span>
                </button>

                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as SortOption)}
                  aria-label={isEn ? 'Sort guides' : 'গাইড সাজান'}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="featured">{isEn ? 'Sort: Featured' : 'সাজান: জনপ্রিয় ও ফিচার্ড'}</option>
                  <option value="newest">{isEn ? 'Sort: Recently Updated' : 'সাজান: সাম্প্রতিক হালনাগাদ'}</option>
                  <option value="read_time_asc">{isEn ? 'Sort: Quickest Read' : 'সাজান: দ্রুত পাঠযোগ্য'}</option>
                  <option value="title_asc">{isEn ? 'Sort: Title A–Z' : 'সাজান: শিরোনাম অনুযায়ী'}</option>
                </select>
              </div>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(GUIDE_CATEGORY_LABELS).map(catKey => (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setCategoryFilter(catKey)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === catKey
                      ? 'bg-[#0B2545] text-white dark:bg-sky-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {getCategoryLabel(catKey, isEn)}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Loading / Error States */}
        {loading ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {isEn ? 'Loading knowledge guides...' : 'নলেজ গাইড লোড হচ্ছে...'}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center space-y-3 dark:border-red-900/50 dark:bg-slate-900">
            <p className="text-sm font-bold text-red-700 dark:text-red-400">{error}</p>
          </div>
        ) : filteredGuides.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {isEn ? 'No guides matched your filters.' : 'আপনার ফিল্টার অনুযায়ী কোনো গাইড পাওয়া যায়নি।'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setFeaturedOnly(false);
                setBookmarkedOnly(false);
              }}
              className="rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B2545]"
            >
              {isEn ? 'Reset Filters' : 'সব ফিল্টার রিসেট করুন'}
            </button>
          </div>
        ) : (
          <div className="space-y-7">
            {/* Lead Editorial Spotlight Card (>=1.3x visual salience) */}
            {leadGuide && (
              <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900 grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-6 relative bg-slate-100 dark:bg-slate-800 min-h-[240px]">
                  <img
                    src={resolveMediaUrl(leadGuide.coverImage)}
                    alt={isEn ? leadGuide.titleEn : leadGuide.titleBn}
                    referrerPolicy="no-referrer"
                    onError={handleMediaError}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-[#0284C7] dark:text-sky-400">
                        {isEn ? 'Lead Guide' : 'প্রধান গাইড'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryLabel(leadGuide.category, isEn)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {leadGuide.readMinutes} {isEn ? 'min read' : 'মিনিট পাঠ'}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B2545] dark:text-white leading-snug text-balance">
                      {isEn ? leadGuide.titleEn : leadGuide.titleBn}
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isEn ? leadGuide.excerptEn : leadGuide.excerptBn}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('guides', { slug: leadGuide.slug });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{isEn ? 'Read Full Guide' : 'সম্পূর্ণ গাইড পড়ুন'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaveGuide(leadGuide.slug)}
                        aria-label={isEn ? 'Bookmark guide' : 'সংরক্ষণ করুন'}
                        className="rounded-lg border border-stone-200 p-2 text-slate-600 hover:border-[#0284C7] hover:text-[#0284C7] dark:border-slate-700 dark:text-slate-300"
                      >
                        {savedSlugs.includes(leadGuide.slug) ? (
                          <BookmarkCheck className="h-4 w-4 text-[#0284C7]" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </button>
                      <ShareContentButton
                        compact
                        title={isEn ? leadGuide.titleEn : leadGuide.titleBn}
                        path={`/guides/${encodeURIComponent(leadGuide.slug)}/`}
                        imageUrl={leadGuide.coverImage}
                        description={isEn ? leadGuide.excerptEn : leadGuide.excerptBn}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Serial Top-to-Bottom Archive List */}
            <div className="flex flex-col gap-4">
              {paginatedGuides.map((guide, idx) => {
                const gTitle = isEn ? guide.titleEn : guide.titleBn;
                const gExcerpt = isEn ? guide.excerptEn : guide.excerptBn;
                const gSaved = savedSlugs.includes(guide.slug);
                const serialNo = String((safePage - 1) * PAGE_SIZE + idx + 1).padStart(2, '0');

                return (
                  <article
                    key={guide.id}
                    className="rounded-2xl border border-stone-200 bg-white overflow-hidden flex flex-col sm:flex-row hover:border-[#0284C7] transition-colors dark:border-slate-800 dark:bg-slate-900 group"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('guides', { slug: guide.slug });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="relative block w-full sm:w-64 sm:shrink-0 aspect-[16/10] sm:aspect-auto bg-slate-100 dark:bg-slate-800 overflow-hidden text-left"
                    >
                      <img
                        src={resolveMediaUrl(guide.coverImage)}
                        alt={gTitle}
                        referrerPolicy="no-referrer"
                        onError={handleMediaError}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded-lg bg-[#0B2545]/90 px-2.5 py-0.5 font-mono text-xs font-extrabold text-amber-300 shadow">
                        #{serialNo}
                      </span>
                    </button>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="p-5 space-y-2">
                        {/* Unboxed Clean Typographic Metadata */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-bold text-[#0284C7] dark:text-sky-400">
                            {getCategoryLabel(guide.category, isEn)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3" />
                            {guide.readMinutes} {isEn ? 'min' : 'মিনিট'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatGuideDate(guide.lastUpdatedAt, language)}</span>
                        </div>

                        <h2
                          onClick={() => {
                            setCurrentView('guides', { slug: guide.slug });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="cursor-pointer text-base sm:text-lg font-extrabold text-[#0B2545] dark:text-white leading-snug group-hover:text-[#0284C7] dark:group-hover:text-sky-400"
                        >
                          {gTitle}
                        </h2>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                          {gExcerpt}
                        </p>
                      </div>

                      <div className="px-5 py-3.5 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentView('guides', { slug: guide.slug });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0284C7] hover:text-[#0B2545] dark:text-sky-400 dark:hover:text-white transition-colors"
                        >
                          <span>{isEn ? 'Read Guide' : 'গাইড পড়ুন'}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleSaveGuide(guide.slug)}
                          aria-label={isEn ? 'Bookmark guide' : 'সংরক্ষণ করুন'}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0284C7] dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          {gSaved ? (
                            <BookmarkCheck className="h-4 w-4 text-[#0284C7]" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                        <ShareContentButton
                          compact
                          title={gTitle}
                          path={`/guides/${encodeURIComponent(guide.slug)}/`}
                          imageUrl={guide.coverImage}
                          description={gExcerpt}
                        />
                      </div>
                    </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <Pagination
                currentPage={safePage}
                totalItems={archiveCandidates.length}
                itemsPerPage={PAGE_SIZE}
                onPageChange={setPage}
                itemLabel={isEn ? 'guides' : 'টি গাইড'}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
