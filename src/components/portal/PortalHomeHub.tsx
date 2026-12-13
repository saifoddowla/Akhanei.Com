/**
 * @license
 * Akhanei (এখানেই) — Smart Digital Portal Ecosystem Hub (Homepage Section)
 * Showcases Smart Tools, Bangladesh Calculators, Deals, AI Tools & BD Digital Services
 * cleanly alongside existing Marketplace, Classifieds, Rentals & Community services.
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { INITIAL_PORTAL_DEALS } from '../../data/portalDealsSeed';
import { INITIAL_PORTAL_AI_TOOLS } from '../../data/portalAiToolsSeed';
import { INITIAL_PORTAL_BD_SERVICES } from '../../data/portalBdServicesSeed';
import { INITIAL_PORTAL_GUIDES } from '../../data/portalGuidesSeed';
import type { PortalAiTool, PortalBdService, PortalDeal, PortalGuide } from '../../types/portal';
import {
  Wrench,
  Calculator,
  Sparkles,
  ArrowRight,
  Image as ImageIcon,
  FileText,
  DollarSign,
  Landmark,
  Cpu,
  BookOpen,
  Tag,
  Globe,
  Briefcase,
  Newspaper
} from 'lucide-react';

export const PortalHomeHub: React.FC = () => {
  const { language, setCurrentView, t } = useApp();
  const isEn = language === 'en';
  const [liveDeals, setLiveDeals] = useState<PortalDeal[]>([]);
  const [liveAiTools, setLiveAiTools] = useState<PortalAiTool[]>([]);
  const [liveBdServices, setLiveBdServices] = useState<PortalBdService[]>([]);
  const [liveGuides, setLiveGuides] = useState<PortalGuide[]>([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetch('/api/portal/deals?limit=12').then(r => (r.ok ? r.json() : null)),
      fetch('/api/portal/ai-tools?limit=12').then(r => (r.ok ? r.json() : null)),
      fetch('/api/portal/bd-services?limit=12').then(r => (r.ok ? r.json() : null)),
      fetch('/api/portal/guides?limit=12').then(r => (r.ok ? r.json() : null))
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
  }, []);

  const portalCards = [
    {
      id: 'tools',
      view: 'tools',
      icon: Wrench,
      accentBg: 'bg-[#0B2545] text-white dark:bg-sky-600',
      borderCls: 'border-slate-200 dark:border-slate-800 hover:border-[#0284C7]',
      title: t('portal.card_tools_title'),
      desc: t('portal.card_tools_desc'),
      highlights: [
        { icon: ImageIcon, label: t('portal.hl_img_compress'), slug: 'image-compressor', view: 'tools' },
        { icon: FileText, label: t('portal.hl_pdf_merge'), slug: 'pdf-merge', view: 'tools' },
        { icon: DollarSign, label: t('portal.hl_currency'), slug: 'currency-converter', view: 'tools' }
      ]
    },
    {
      id: 'calculators',
      view: 'calculators',
      icon: Calculator,
      accentBg: 'bg-[#0284C7] text-white',
      borderCls: 'border-slate-200 dark:border-slate-800 hover:border-[#0284C7]',
      title: t('portal.card_calc_title'),
      desc: t('portal.card_calc_desc'),
      highlights: [
        { icon: Landmark, label: t('portal.hl_vat_tax'), slug: 'vat-calculator', view: 'calculators' },
        { icon: DollarSign, label: t('portal.hl_remittance'), slug: 'remittance-calculator', view: 'calculators' },
        { icon: Calculator, label: t('portal.hl_emi_margin'), slug: 'loan-emi-calculator', view: 'calculators' }
      ]
    },
    {
      id: 'discovery',
      view: 'guides',
      icon: Sparkles,
      accentBg: 'bg-[#DC2626] text-white',
      borderCls: 'border-slate-200 dark:border-slate-800 hover:border-[#DC2626]',
      title: t('portal.card_deals_title'),
      desc: t('portal.card_deals_desc'),
      highlights: [
        { icon: Tag, label: t('portal.hl_deals'), slug: '', view: 'deals' },
        { icon: Cpu, label: t('portal.hl_ai'), slug: '', view: 'ai_tools' },
        { icon: Globe, label: t('portal.hl_bd_svc'), slug: '', view: 'bd_services' }
      ]
    }
  ];

  const quickShortcuts = [
    { view: 'education_jobs', label: t('nav.education_jobs') },
    { view: 'tools', label: t('nav.tools') },
    { view: 'calculators', label: t('nav.calculators') },
    { view: 'deals', label: t('nav.deals') },
    { view: 'ai_tools', label: t('nav.ai_tools') },
    { view: 'bd_services', label: t('nav.bd_services') },
    { view: 'guides', label: t('nav.guides') }
  ];

  const dealPool = liveDeals.length > 0 ? liveDeals : INITIAL_PORTAL_DEALS;
  const aiPool = liveAiTools.length > 0 ? liveAiTools : INITIAL_PORTAL_AI_TOOLS;
  const svcPool = liveBdServices.length > 0 ? liveBdServices : INITIAL_PORTAL_BD_SERVICES;
  const guidePool = liveGuides.length > 0 ? liveGuides : INITIAL_PORTAL_GUIDES;

  const featuredDeal = dealPool.find(d => d.isFeatured && !('isExpired' in d && d.isExpired)) || dealPool[0];
  const featuredAi = aiPool.find(a => a.isFeatured) || aiPool[0];
  const featuredSvc = svcPool.find(s => s.isFeatured) || svcPool[0];
  const featuredGuide = guidePool.find(g => g.isFeatured) || guidePool[0];

  const portalSpotlights = [
    featuredDeal && {
      key: 'deal',
      view: 'deals',
      slug: featuredDeal.slug,
      icon: Tag,
      kicker: t('portal.spotlight_kicker_deal'),
      title: isEn ? featuredDeal.titleEn : featuredDeal.titleBn,
      meta: `${featuredDeal.merchantName} · -${featuredDeal.discountPercent}%`
    },
    featuredAi && {
      key: 'ai',
      view: 'ai_tools',
      slug: featuredAi.slug,
      icon: Cpu,
      kicker: t('portal.spotlight_kicker_ai'),
      title: isEn ? featuredAi.nameEn : featuredAi.nameBn,
      meta: isEn ? featuredAi.taglineEn : featuredAi.taglineBn
    },
    featuredSvc && {
      key: 'svc',
      view: 'bd_services',
      slug: featuredSvc.slug,
      icon: Globe,
      kicker: t('portal.spotlight_kicker_svc'),
      title: isEn ? featuredSvc.titleEn : featuredSvc.titleBn,
      meta: featuredSvc.officialPortalDomain
    },
    featuredGuide && {
      key: 'guide',
      view: 'guides',
      slug: featuredGuide.slug,
      icon: BookOpen,
      kicker: t('portal.spotlight_kicker_guide'),
      title: isEn ? featuredGuide.titleEn : featuredGuide.titleBn,
      meta: `${featuredGuide.readMinutes} ${t('search.min_read')}`
    }
  ].filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <section className="pt-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
              {t('portal.kicker')}
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B2545] dark:text-white tracking-tight text-balance">
              {t('portal.title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('portal.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            {quickShortcuts.map(item => (
              <button
                key={item.view}
                type="button"
                onClick={() => setCurrentView(item.view, { slug: null })}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500 transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Weekly Education News & Job Circulars Highlight (10 + 10) */}
        <div className="mt-5 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-sky-50 to-white p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 dark:border-emerald-900/50 dark:from-slate-800 dark:via-slate-800/80 dark:to-slate-900">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
              <span className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-0.5 text-white">
                <Briefcase className="h-3 w-3" /> {t('portal.edujobs_badge')}
              </span>
              <span className="inline-flex items-center gap-1 text-[#0284C7] dark:text-sky-400">
                <Newspaper className="h-3.5 w-3.5" />
                {t('portal.edujobs_schedule')}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#0B2545] dark:text-white">
              {t('portal.edujobs_title')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {t('portal.edujobs_desc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('education_jobs', { slug: null })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800 transition-colors shrink-0 whitespace-nowrap"
          >
            <span>{t('portal.edujobs_cta')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {portalCards.map((card, idx) => {
            const CardIcon = card.icon;
            return (
              <div
                key={card.id}
                className={`flex flex-col justify-between rounded-xl border bg-slate-50/70 p-5 transition-colors dark:bg-slate-800/50 ${card.borderCls}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${card.accentBg}`}>
                      <CardIcon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0B2545] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.desc}
                  </p>
                  <ul className="space-y-1.5 pt-1 border-t border-slate-200/80 dark:border-slate-700/80">
                    {card.highlights.map(hl => {
                      const HlIcon = hl.icon;
                      return (
                        <li key={hl.label}>
                          <button
                            type="button"
                            onClick={() => setCurrentView(hl.view, hl.slug ? { slug: hl.slug } : undefined)}
                            className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-[#0284C7] dark:text-slate-200 dark:hover:text-sky-400 transition-colors text-left"
                          >
                            <HlIcon className="h-3.5 w-3.5 text-[#0284C7] dark:text-sky-400 shrink-0" />
                            <span>{hl.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentView(card.view, { slug: null })}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] hover:text-[#0B2545] dark:text-sky-400 dark:hover:text-white transition-colors"
                  >
                    <span>{card.id === 'discovery' ? t('portal.open_guides') : t('portal.open_hub')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {card.id === 'discovery' && (
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={() => setCurrentView('deals')}
                        className="hover:text-[#0284C7] hover:underline"
                      >
                        {t('nav.deals')}
                      </button>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => setCurrentView('bd_services')}
                        className="hover:text-[#0284C7] hover:underline"
                      >
                        {t('nav.bd_services')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Featured Business Modules Strip */}
        {portalSpotlights.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('portal.spotlights_heading')}
              </p>
              <button
                type="button"
                onClick={() => setCurrentView('guides', { slug: null })}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
              >
                <span>{t('portal.spotlights_cta')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {portalSpotlights.map(item => {
                const ItemIcon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setCurrentView(item.view, { slug: item.slug });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left hover:border-[#0284C7] hover:bg-white transition-colors dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-sky-500 dark:hover:bg-slate-800 group flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#0284C7] dark:text-sky-400">
                        <span className="inline-flex items-center gap-1">
                          <ItemIcon className="h-3.5 w-3.5" />
                          {item.kicker}
                        </span>
                        <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#0284C7]" />
                      </div>
                      <h4 className="text-xs font-extrabold text-[#0B2545] dark:text-white line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.meta}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

