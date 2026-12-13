/**
 * @license
 * Akhanei (এখানেই) — Bilingual Portal & Marketplace Hero Section
 */

import React from 'react';
import { useApp } from '../../context/AppContext';
import { handleMediaError } from '../../utils/media';
import { GlobalSearchBar } from '../portal/GlobalSearchBar';
import {
  ArrowRight,
  ShieldCheck,
  Wrench,
  Users,
  Droplets,
  Building2,
  Tag,
  Calculator
} from 'lucide-react';

interface HeroSectionProps {
  onSearch: (query: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch }) => {
  const { language, setCurrentView, systemSettings, t } = useApp();
  const isFreeMode = systemSettings.platformFreeMode !== false;

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-slate-100/80 via-[#F8FAFC] to-sky-50/50 py-10 lg:py-14 border-b border-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:border-slate-800 transition-colors">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Column: Bilingual Headline, Unified Global Search & Quick Actions */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
              {t('hero.badge')}
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B2545] dark:text-white sm:text-4xl lg:text-[2.75rem] leading-[1.18] text-balance">
              {t('brand.tagline')}
              <span className="block text-[#0284C7] dark:text-sky-400 mt-1.5 text-lg sm:text-2xl font-bold">
                {t('brand.promise')}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed font-medium">
              {t('brand.description')}
            </p>

            {/* Unified Bilingual Global Search Bar */}
            <GlobalSearchBar variant="inline" onMarketplaceSearch={onSearch} />

            {/* Quick Navigation Actions */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-800 dark:text-slate-200">
              <span className="font-extrabold text-[#0B2545] dark:text-slate-100">{t('hero.quick_go')}</span>
              <button
                type="button"
                onClick={() => setCurrentView('tools')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-3 py-1.5 font-bold text-white shadow-sm hover:bg-[#0284C7] transition-colors whitespace-nowrap"
              >
                <Wrench className="h-3.5 w-3.5" /> {t('nav.tools')}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('calculators')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3 py-1.5 font-bold text-white shadow-sm hover:bg-[#0B2545] transition-colors whitespace-nowrap"
              >
                <Calculator className="h-3.5 w-3.5" /> {t('nav.calculators')}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('rentals')}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-300 px-3 py-1.5 font-bold text-slate-800 hover:border-[#0284C7] hover:text-[#0284C7] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Building2 className="h-3.5 w-3.5" /> {t('nav.rentals')}
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentView('classifieds', {
                    subFilter: 'USED_PRODUCT',
                    condition: 'used',
                    category: 'all'
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-300 px-3 py-1.5 font-bold text-slate-800 hover:border-[#0284C7] hover:text-[#0284C7] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Tag className="h-3.5 w-3.5 text-amber-600" /> {t('nav.classifieds')}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('blood_donors')}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1.5 font-bold text-[#DC2626] hover:bg-red-100 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300 transition-colors whitespace-nowrap"
              >
                <Droplets className="h-3.5 w-3.5" /> {t('nav.blood_donors')}
              </button>
            </div>

            {/* Trust Indicators Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0284C7] shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-bold">{t('hero.trust_1')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#DC2626] shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-bold">{t('hero.trust_2')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0B2545] dark:text-sky-400 shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-bold">{t('hero.trust_3')}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Highlighted Platform Showcase Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 group">
              <img
                src="/assets/images/hero_marketplace_banner_1794403414177.jpg"
                alt="Akhanei.Com Portal & Marketplace"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={handleMediaError}
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="p-5 space-y-3 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0284C7] dark:text-sky-400">
                    {t('hero.card_badge')}
                  </span>
                  <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {isFreeMode ? t('hero.card_free') : '৳6,500'}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white line-clamp-1">
                    {t('hero.card_title')}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1 mt-0.5 font-medium">
                    {t('hero.card_desc')}
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setCurrentView('marketplace', { marketCategory: 'all' })}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-[#0B2545] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors shadow-sm"
                  >
                    <span>{t('hero.cta_market')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentView('tools')}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    {t('hero.cta_tools')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
