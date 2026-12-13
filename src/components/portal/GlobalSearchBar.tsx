/**
 * @license
 * Akhanei (এখানেই) — Bilingual Unified Global Search Bar & Modal
 * Searches across Smart Portal tools, calculators, products, classifieds, rentals, and business directory.
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { PORTAL_CATALOG_ENTRIES } from '../../i18n/translations';
import { INITIAL_PORTAL_DEALS } from '../../data/portalDealsSeed';
import { INITIAL_PORTAL_AI_TOOLS } from '../../data/portalAiToolsSeed';
import { INITIAL_PORTAL_BD_SERVICES } from '../../data/portalBdServicesSeed';
import { INITIAL_PORTAL_GUIDES } from '../../data/portalGuidesSeed';
import type { PortalAiTool, PortalBdService, PortalDeal, PortalGuide } from '../../types/portal';
import { ResponsiveModal } from '../common/ResponsiveModal';
import {
  Search,
  Wrench,
  Calculator,
  ShoppingBag,
  Tag,
  Building2,
  Store,
  ArrowRight,
  Sparkles,
  Bot,
  Globe,
  BookOpen,
  X
} from 'lucide-react';

interface GlobalSearchBarProps {
  variant?: 'inline' | 'modal';
  isOpen?: boolean;
  onClose?: () => void;
  onMarketplaceSearch?: (query: string) => void;
  className?: string;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  variant = 'inline',
  isOpen = false,
  onClose,
  onMarketplaceSearch,
  className = ''
}) => {
  const {
    language,
    t,
    products,
    classifiedAds,
    rentals,
    directoryListings,
    setCurrentView,
    openListing,
    setSelectedProductId,
    seekerProfile,
    recordCombinedSearch
  } = useApp();

  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [liveDeals, setLiveDeals] = useState<PortalDeal[]>([]);
  const [liveAiTools, setLiveAiTools] = useState<PortalAiTool[]>([]);
  const [liveBdServices, setLiveBdServices] = useState<PortalBdService[]>([]);
  const [liveGuides, setLiveGuides] = useState<PortalGuide[]>([]);
  const liveSyncedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const shouldLoad = (variant === 'modal' && isOpen) || focused;
    if (!shouldLoad || liveSyncedRef.current) return;
    liveSyncedRef.current = true;
    let active = true;
    Promise.allSettled([
      fetch('/api/portal/deals?limit=50').then(r => (r.ok ? r.json() : null)),
      fetch('/api/portal/ai-tools?limit=50').then(r => (r.ok ? r.json() : null)),
      fetch('/api/portal/bd-services?limit=50').then(r => (r.ok ? r.json() : null)),
      fetch('/api/portal/guides?limit=50').then(r => (r.ok ? r.json() : null))
    ]).then(([dealsRes, aiRes, svcRes, guidesRes]) => {
      if (!active) return;
      if (dealsRes.status === 'fulfilled' && Array.isArray(dealsRes.value?.deals)) {
        setLiveDeals(dealsRes.value.deals);
      }
      if (aiRes.status === 'fulfilled' && Array.isArray(aiRes.value?.tools)) {
        setLiveAiTools(aiRes.value.tools);
      }
      if (svcRes.status === 'fulfilled' && Array.isArray(svcRes.value?.services)) {
        setLiveBdServices(svcRes.value.services);
      }
      if (guidesRes.status === 'fulfilled' && Array.isArray(guidesRes.value?.guides)) {
        setLiveGuides(guidesRes.value.guides);
      }
    });
    return () => {
      active = false;
    };
  }, [variant, isOpen, focused]);

  useEffect(() => {
    if (variant === 'modal' && isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [variant, isOpen]);

  useEffect(() => {
    if (variant !== 'inline') return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [variant]);

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmed) {
      return {
        portal: PORTAL_CATALOG_ENTRIES.slice(0, 4),
        deals: [],
        aiTools: [],
        bdServices: [],
        guides: [],
        products: [],
        classifieds: [],
        rentals: [],
        directory: []
      };
    }

    const SYNONYM_GROUPS: string[][] = [
      ['mobile', 'phone', 'smartphone', 'iphone', 'android', 'মোবাইল', 'ফোন', 'স্মার্টফোন'],
      ['basha', 'basa', 'bari', 'flat', 'house', 'room', 'bhara', 'rent', 'mess', 'বাসা', 'বাড়ি', 'ফ্ল্যাট', 'ভাড়া', 'রুম'],
      ['laptop', 'computer', 'pc', 'desktop', 'ল্যাপটপ', 'কম্পিউটার'],
      ['gari', 'car', 'bike', 'motorcycle', 'scooter', 'গাড়ি', 'বাইক', 'মোটরসাইকেল'],
      ['rokto', 'blood', 'donor', 'রক্ত', 'রক্তদাতা'],
      ['chakri', 'job', 'bcs', 'circular', 'ntrca', 'চাকরি', 'বিসিএস', 'নিয়োগ'],
      ['tutor', 'tuition', 'teacher', 'porashona', 'টিউটর', 'টিউশন', 'শিক্ষক'],
      ['vat', 'tax', 'emi', 'salary', 'loan', 'dps', 'ভ্যাট', 'ট্যাক্স', 'বেতন', 'লোন'],
      ['passport', 'nid', 'tin', 'birth', 'পাসপোর্ট', 'জন্ম নিবন্ধন', 'ভোটার'],
      ['cv', 'resume', 'gpa', 'cgpa', 'image', 'pdf', 'সিভি', 'জিপিএ', 'পিডিএফ'],
      ['jomi', 'land', 'plot', 'shop', 'dokan', 'জমি', 'প্লট', 'দোকান']
    ];

    const searchTerms = new Set<string>([trimmed]);
    for (const group of SYNONYM_GROUPS) {
      if (group.some(term => term.includes(trimmed) || trimmed.includes(term))) {
        group.forEach(term => searchTerms.add(term));
      }
    }
    const matchesHaystack = (haystack: string) => {
      const lower = haystack.toLowerCase();
      for (const term of searchTerms) {
        if (lower.includes(term)) return true;
      }
      return false;
    };

    const portal = PORTAL_CATALOG_ENTRIES.filter(item =>
      matchesHaystack([item.titleBn, item.titleEn, item.descBn, item.descEn, ...item.keywords].join(' '))
    ).slice(0, 5);

    const dealSource = liveDeals.length > 0 ? liveDeals : INITIAL_PORTAL_DEALS;
    const matchedDeals = dealSource.filter(d => {
      const expired =
        ('isExpired' in d && Boolean(d.isExpired)) ||
        d.availabilityStatus === 'expired' ||
        Boolean(d.expiresAt && Date.parse(d.expiresAt) <= Date.now());
      if (expired) return false;
      return matchesHaystack(
        [d.titleBn, d.titleEn, d.descriptionBn, d.descriptionEn, d.merchantName, d.category, d.couponCode || ''].join(' ')
      );
    }).slice(0, 4);

    const aiSource = liveAiTools.length > 0 ? liveAiTools : INITIAL_PORTAL_AI_TOOLS;
    const matchedAiTools = aiSource.filter(t =>
      matchesHaystack(
        [t.nameBn, t.nameEn, t.taglineBn, t.taglineEn, t.category, t.pricingModel, ...t.useCasesBn, ...t.useCasesEn].join(' ')
      )
    ).slice(0, 4);

    const bdSource = liveBdServices.length > 0 ? liveBdServices : INITIAL_PORTAL_BD_SERVICES;
    const matchedBdServices = bdSource.filter(s =>
      matchesHaystack(
        [
          s.titleBn,
          s.titleEn,
          s.summaryBn,
          s.summaryEn,
          s.authorityNameBn,
          s.authorityNameEn,
          s.officialPortalDomain,
          s.helpline
        ].join(' ')
      )
    ).slice(0, 4);

    const guideSource = liveGuides.length > 0 ? liveGuides : INITIAL_PORTAL_GUIDES;
    const matchedGuides = guideSource.filter(g =>
      matchesHaystack([g.titleBn, g.titleEn, g.excerptBn, g.excerptEn, ...g.tagsBn, ...g.tagsEn].join(' '))
    ).slice(0, 4);

    const matchedProducts = products
      .filter(p => matchesHaystack([p.title, p.description, p.category].join(' ')))
      .slice(0, 4);

    const matchedAds = classifiedAds
      .filter(
        a =>
          a.status === 'approved' &&
          a.isPublished !== false &&
          matchesHaystack([a.title, a.district, a.upazila, a.category, a.description].join(' '))
      )
      .slice(0, 4);

    const matchedRentals = rentals
      .filter(
        r =>
          r.status === 'approved' &&
          r.isPublished &&
          matchesHaystack([r.title, r.subTypeLabel, r.district, r.upazila, r.description].join(' '))
      )
      .slice(0, 3);

    const matchedDir = directoryListings
      .filter(d => matchesHaystack([d.businessName, d.category, d.district].join(' ')))
      .slice(0, 3);

    return {
      portal,
      deals: matchedDeals,
      aiTools: matchedAiTools,
      bdServices: matchedBdServices,
      guides: matchedGuides,
      products: matchedProducts,
      classifieds: matchedAds,
      rentals: matchedRentals,
      directory: matchedDir
    };
  }, [
    trimmed,
    products,
    classifiedAds,
    rentals,
    directoryListings,
    liveDeals,
    liveAiTools,
    liveBdServices,
    liveGuides
  ]);

  const totalResults =
    results.portal.length +
    results.deals.length +
    results.aiTools.length +
    results.bdServices.length +
    results.guides.length +
    results.products.length +
    results.classifieds.length +
    results.rentals.length +
    results.directory.length;

  const commitSearchLog = (qText: string) => {
    if (!seekerProfile || !qText.trim()) return;
    recordCombinedSearch({
      section: 'marketplace',
      query: qText.trim(),
      matchedIds: [
        ...results.products.map(p => p.id),
        ...results.classifieds.map(c => c.id),
        ...results.rentals.map(r => r.id)
      ],
      matchedTitles: [
        ...results.portal.map(p => (language === 'en' ? p.titleEn : p.titleBn)),
        ...results.products.map(p => p.title),
        ...results.classifieds.map(c => c.title)
      ].slice(0, 6)
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    commitSearchLog(query);

    if (results.portal.length > 0 && results.products.length === 0 && results.classifieds.length === 0) {
      const top = results.portal[0];
      setCurrentView(top.view, top.slug && (top.view === 'tools' || top.view === 'calculators') ? { slug: top.slug } : undefined);
      setFocused(false);
      onClose?.();
      return;
    }

    if (onMarketplaceSearch) {
      onMarketplaceSearch(query.trim());
    }
    setCurrentView('marketplace', { marketCategory: 'all' });
    setFocused(false);
    onClose?.();
  };

  const renderResultsList = () => (
    <div className="space-y-3">
      {trimmed && totalResults === 0 ? (
        <div className="py-6 text-center text-xs font-medium text-slate-600 dark:text-slate-300">
          {t('search.no_results')}
        </div>
      ) : (
        <>
          {results.portal.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_portal')}
              </div>
              <div className="space-y-1">
                {results.portal.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCurrentView(
                        item.view,
                        item.slug && (item.view === 'tools' || item.view === 'calculators')
                          ? { slug: item.slug }
                          : undefined
                      );
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.category === 'calculators' ? (
                        <Calculator className="h-4 w-4 text-[#0284C7] shrink-0" />
                      ) : item.category === 'tools' ? (
                        <Wrench className="h-4 w-4 text-[#0B2545] dark:text-sky-400 shrink-0" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-[#DC2626] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {language === 'en' ? item.titleEn : item.titleBn}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          {language === 'en' ? item.descEn : item.descBn}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.deals.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_deals')}
              </div>
              <div className="space-y-1">
                {results.deals.map(deal => (
                  <button
                    key={deal.id}
                    type="button"
                    onClick={() => {
                      setCurrentView('deals', { slug: deal.slug });
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Tag className="h-4 w-4 text-[#DC2626] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {language === 'en' ? deal.titleEn : deal.titleBn}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {deal.merchantName} {deal.discountPercent > 0 ? `• -${deal.discountPercent}%` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#DC2626] dark:text-orange-400 tabular-nums shrink-0">
                      ৳{Math.round(deal.currentPricePaisa / 100).toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.aiTools.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_ai_tools')}
              </div>
              <div className="space-y-1">
                {results.aiTools.map(tool => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setCurrentView('ai_tools', { slug: tool.slug });
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Bot className="h-4 w-4 text-[#0284C7] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {language === 'en' ? tool.nameEn : tool.nameBn}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {language === 'en' ? tool.taglineEn : tool.taglineBn}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#0284C7] dark:text-sky-400 uppercase shrink-0">
                      {tool.pricingModel.replace('_', ' ')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.bdServices.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_bd_services')}
              </div>
              <div className="space-y-1">
                {results.bdServices.map(svc => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      setCurrentView('bd_services', { slug: svc.slug });
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Globe className="h-4 w-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {language === 'en' ? svc.titleEn : svc.titleBn}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {svc.officialPortalDomain} {svc.helpline ? `• Helpline ${svc.helpline}` : ''}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.guides.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_guides')}
              </div>
              <div className="space-y-1">
                {results.guides.map(guide => (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => {
                      setCurrentView('guides', { slug: guide.slug });
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BookOpen className="h-4 w-4 text-[#0B2545] dark:text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {language === 'en' ? guide.titleEn : guide.titleBn}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {guide.readMinutes} {t('search.min_read')}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.products.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_products')}
              </div>
              <div className="space-y-1">
                {results.products.map(prod => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      setSelectedProductId(prod.id);
                      setCurrentView('marketplace', { marketCategory: 'all' });
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShoppingBag className="h-4 w-4 text-sky-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {prod.title}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#DC2626] dark:text-orange-400 tabular-nums shrink-0">
                      ৳{Math.round(prod.pricePaisa / 100).toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.classifieds.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_classifieds')}
              </div>
              <div className="space-y-1">
                {results.classifieds.map(ad => (
                  <button
                    key={ad.id}
                    type="button"
                    onClick={() => {
                      openListing(
                        'classifieds',
                        ad.slug || ad.id,
                        ad.listingType || (ad.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')
                      );
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Tag className="h-4 w-4 text-amber-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{ad.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {ad.upazila}, {ad.district}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#DC2626] dark:text-orange-400 tabular-nums shrink-0">
                      ৳{Math.round(ad.pricePaisa / 100).toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.rentals.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_rentals')}
              </div>
              <div className="space-y-1">
                {results.rentals.map(rent => (
                  <button
                    key={rent.id}
                    type="button"
                    onClick={() => {
                      openListing('rentals', rent.slug || rent.id);
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Building2 className="h-4 w-4 text-blue-700 dark:text-sky-400 shrink-0" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {rent.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                      {rent.district}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.directory.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('search.group_directory')}
              </div>
              <div className="space-y-1">
                {results.directory.map(biz => (
                  <button
                    key={biz.id}
                    type="button"
                    onClick={() => {
                      setCurrentView('directory');
                      setFocused(false);
                      onClose?.();
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Store className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {biz.businessName}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      {biz.district}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (variant === 'modal') {
    return (
      <ResponsiveModal
        isOpen={isOpen}
        onClose={() => onClose?.()}
        maxWidthClass="max-w-2xl"
        title={t('search.modal_title')}
      >
        <div className="space-y-4">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-xl border-2 border-[#0EA5E9] bg-white px-3 py-1.5 dark:bg-slate-800 dark:border-sky-600"
          >
            <Search className="h-4 w-4 text-slate-500 dark:text-slate-300 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={t('common.search_placeholder')}
              className="w-full bg-transparent py-1.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              className="rounded-lg bg-[#0B2545] px-4 py-2 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors whitespace-nowrap shrink-0"
            >
              {t('header.search')}
            </button>
          </form>

          <div className="max-h-[55vh] overflow-y-auto pr-1">{renderResultsList()}</div>
        </div>
      </ResponsiveModal>
    );
  }

  return (
    <div ref={containerRef} className={`relative max-w-2xl ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="flex items-center rounded-xl border-2 border-[#0284C7] bg-white p-1.5 shadow-lg shadow-sky-900/10 dark:border-sky-500 dark:bg-slate-900"
      >
        <Search className="ml-2.5 h-5 w-5 text-slate-500 dark:text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onFocus={() => setFocused(true)}
          onChange={e => {
            setQuery(e.target.value);
            setFocused(true);
          }}
          placeholder={t('common.search_placeholder')}
          className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear"
            className="mr-1 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="rounded-lg bg-[#DC2626] px-4 sm:px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
        >
          {t('header.search')}
        </button>
      </form>

      {focused && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          {renderResultsList()}
          {query.trim() && (
            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
              >
                <span>{t('search.open_all_market')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
