/**
 * @license
 * Akhanei (এখানেই) — Lazy-Loaded Smart Tools & Calculators Router + Hub
 */

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { PHASE3_TOOLS, findToolBySlug, ToolCategoryGroup, ToolDefinition } from './toolRegistry';
import { ToolShell } from './ToolShell';
import type { PortalSmartToolConfig } from '../types/portal';
import { trackPortalEvent } from '../utils/portalTelemetry';
import {
  Image as ImageIcon,
  FileText,
  Calculator,
  Coins,
  ArrowRight,
  Loader2,
  ShieldCheck,
  ArrowLeft,
  Star
} from 'lucide-react';

// Code-split every heavy utility (Canvas, pdf-lib, pdfjs-dist, financial calculators)
const ImageCompressorTool = React.lazy(() =>
  import('./image/ImageCompressorTool').then(m => ({ default: m.ImageCompressorTool }))
);
const ImageConverterTool = React.lazy(() =>
  import('./image/ImageConverterTool').then(m => ({ default: m.ImageConverterTool }))
);
const ImageResizerTool = React.lazy(() =>
  import('./image/ImageResizerTool').then(m => ({ default: m.ImageResizerTool }))
);

const PdfMergeTool = React.lazy(() =>
  import('./pdf/PdfMergeTool').then(m => ({ default: m.PdfMergeTool }))
);
const PdfSplitTool = React.lazy(() =>
  import('./pdf/PdfSplitTool').then(m => ({ default: m.PdfSplitTool }))
);
const ImageToPdfTool = React.lazy(() =>
  import('./pdf/ImageToPdfTool').then(m => ({ default: m.ImageToPdfTool }))
);
const PdfToImageTool = React.lazy(() =>
  import('./pdf/PdfToImageTool').then(m => ({ default: m.PdfToImageTool }))
);

const VatCalculatorTool = React.lazy(() =>
  import('./finance/VatCalculatorTool').then(m => ({ default: m.VatCalculatorTool }))
);
const TaxCalculatorTool = React.lazy(() =>
  import('./finance/TaxCalculatorTool').then(m => ({ default: m.TaxCalculatorTool }))
);
const RemittanceCalculatorTool = React.lazy(() =>
  import('./finance/RemittanceCalculatorTool').then(m => ({ default: m.RemittanceCalculatorTool }))
);
const FreelancerIncomeCalculatorTool = React.lazy(() =>
  import('./finance/FreelancerIncomeCalculatorTool').then(m => ({ default: m.FreelancerIncomeCalculatorTool }))
);
const LoanEmiCalculatorTool = React.lazy(() =>
  import('./finance/LoanEmiCalculatorTool').then(m => ({ default: m.LoanEmiCalculatorTool }))
);
const DpsCalculatorTool = React.lazy(() =>
  import('./finance/DpsCalculatorTool').then(m => ({ default: m.DpsCalculatorTool }))
);
const ProfitMarginCalculatorTool = React.lazy(() =>
  import('./finance/ProfitMarginCalculatorTool').then(m => ({ default: m.ProfitMarginCalculatorTool }))
);

const CurrencyConverterTool = React.lazy(() =>
  import('./utility/CurrencyConverterTool').then(m => ({ default: m.CurrencyConverterTool }))
);
const SmartProductivitySuite = React.lazy(() =>
  import('./utility/SmartProductivitySuite').then(m => ({ default: m.SmartProductivitySuite }))
);

function renderToolComponent(slug: string): React.ReactNode {
  switch (slug) {
    case 'image-compressor':
      return <ImageCompressorTool />;
    case 'image-converter':
      return <ImageConverterTool />;
    case 'image-resizer':
      return <ImageResizerTool />;
    case 'pdf-merge':
      return <PdfMergeTool />;
    case 'pdf-split':
      return <PdfSplitTool />;
    case 'image-to-pdf':
      return <ImageToPdfTool />;
    case 'pdf-to-image':
      return <PdfToImageTool />;
    case 'vat-calculator':
      return <VatCalculatorTool />;
    case 'tax-calculator':
      return <TaxCalculatorTool />;
    case 'remittance-calculator':
      return <RemittanceCalculatorTool />;
    case 'freelancer-income-calculator':
      return <FreelancerIncomeCalculatorTool />;
    case 'loan-emi-calculator':
      return <LoanEmiCalculatorTool />;
    case 'dps-calculator':
      return <DpsCalculatorTool />;
    case 'profit-margin-calculator':
      return <ProfitMarginCalculatorTool />;
    case 'currency-converter':
      return <CurrencyConverterTool />;
    case 'student-career-tools-suite':
      return <SmartProductivitySuite />;
    default:
      return null;
  }
}

function getToolGroupIcon(group: ToolCategoryGroup) {
  switch (group) {
    case 'image':
      return ImageIcon;
    case 'pdf':
      return FileText;
    case 'finance':
      return Calculator;
    case 'utility':
      return Coins;
  }
}

const ToolSuspenseFallback: React.FC<{ isEn: boolean }> = ({ isEn }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
    <Loader2 className="h-7 w-7 animate-spin text-[#0284C7]" />
    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
      {isEn ? 'Loading tool workspace...' : 'টুল লোড হচ্ছে...'}
    </p>
  </div>
);

export const ToolsRouter: React.FC = () => {
  const { language, currentView, selectedListingSlug, setCurrentView, t } = useApp();
  const isEn = language === 'en';
  const [groupFilter, setGroupFilter] = useState<'all' | ToolCategoryGroup>('all');
  const [toolConfigs, setToolConfigs] = useState<Record<string, PortalSmartToolConfig>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/portal/smart-tools')
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        if (!active || !Array.isArray(json?.configs)) return;
        const map: Record<string, PortalSmartToolConfig> = {};
        json.configs.forEach((c: PortalSmartToolConfig) => {
          map[c.slug] = c;
        });
        setToolConfigs(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeTool = useMemo<ToolDefinition | undefined>(() => {
    const matched = findToolBySlug(selectedListingSlug);
    if (matched) return matched;
    return undefined;
  }, [selectedListingSlug]);

  useEffect(() => {
    if (!activeTool) return;
    const cfg = toolConfigs[activeTool.slug];
    if (cfg && !cfg.isEnabled) return;
    trackPortalEvent({
      eventType: 'tool_usage',
      module: activeTool.view === 'calculators' ? 'calculators' : 'tools',
      itemId: activeTool.slug,
      itemSlug: activeTool.slug,
      itemTitle: activeTool.titleEn
    });
  }, [activeTool, toolConfigs]);

  if (activeTool) {
    const cfg = toolConfigs[activeTool.slug];
    if (cfg && !cfg.isEnabled) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
          <h1 className="text-xl font-extrabold text-[#0B2545] dark:text-white">
            {isEn ? 'Tool Temporarily Unavailable' : 'এই টুলটি সাময়িকভাবে বন্ধ রাখা হয়েছে'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {isEn
              ? 'An administrator has temporarily paused this utility for maintenance.'
              : 'রক্ষণাবেক্ষণের জন্য অ্যাডমিনিস্ট্রেটর সাময়িকভাবে এই টুলটি বন্ধ রেখেছেন।'}
          </p>
          <button
            type="button"
            onClick={() => setCurrentView(activeTool.view, { slug: null })}
            className="rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7]"
          >
            {isEn ? 'View Available Tools' : 'সচল টুলস দেখুন'}
          </button>
        </div>
      );
    }

    const toolNode = renderToolComponent(activeTool.slug);
    if (toolNode) {
      return (
        <ToolShell tool={activeTool}>
          <Suspense fallback={<ToolSuspenseFallback isEn={isEn} />}>
            {toolNode}
          </Suspense>
        </ToolShell>
      );
    }
  }

  const isCalculatorsView = currentView === 'calculators';
  const baseTools = PHASE3_TOOLS.filter(tool => {
    if (tool.view !== (isCalculatorsView ? 'calculators' : 'tools')) return false;
    const cfg = toolConfigs[tool.slug];
    return cfg ? cfg.isEnabled : true;
  }).sort((a, b) => {
    const cfgA = toolConfigs[a.slug];
    const cfgB = toolConfigs[b.slug];
    if (Boolean(cfgB?.isFeatured) !== Boolean(cfgA?.isFeatured)) {
      return cfgB?.isFeatured ? 1 : -1;
    }
    const orderA = cfgA ? Number(cfgA.sortOrder) : PHASE3_TOOLS.indexOf(a);
    const orderB = cfgB ? Number(cfgB.sortOrder) : PHASE3_TOOLS.indexOf(b);
    return orderA - orderB;
  });
  const visibleTools =
    !isCalculatorsView && groupFilter !== 'all'
      ? baseTools.filter(tool => tool.group === groupFilter)
      : baseTools;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('common.back_home')}</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView(isCalculatorsView ? 'tools' : 'calculators', { slug: null })}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7] dark:bg-sky-600"
        >
          <span>
            {isCalculatorsView
              ? isEn ? 'Open Image, PDF & Currency Tools' : 'ইমেজ, পিডিএফ ও কারেন্সি টুলস দেখুন'
              : isEn ? 'Open Bangladesh Financial Calculators' : 'আর্থিক ক্যালকুলেটর দেখুন'}
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Hub Header */}
      <header className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-sky-400">
          <ShieldCheck className="h-4 w-4" />
          <span>
            {isCalculatorsView
              ? isEn ? 'Transparent Bangladesh Formulas' : 'বাংলাদেশ-উপযোগী স্বচ্ছ হিসাব'
              : isEn ? '100% Browser Privacy for Files' : 'ফাইলের সম্পূর্ণ ব্রাউজার প্রাইভেসি'}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white tracking-tight">
          {isCalculatorsView
            ? isEn ? 'Bangladesh Financial Calculators' : 'বাংলাদেশ আর্থিক ক্যালকুলেটর সমূহ'
            : isEn ? 'Free Online Smart Tools (Image, PDF & Currency)' : 'ফ্রি স্মার্ট টুলস (ইমেজ, পিডিএফ ও কারেন্সি)'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {isCalculatorsView
            ? isEn
              ? 'Calculate Bangladesh VAT, personal income tax estimates, 2.5% remittance incentive, freelancer net pay, loan EMI, DPS maturity, and retail profit margin with transparent formulas.'
              : 'ভ্যাট, আয়কর, ২.৫% রেমিট্যান্স প্রণোদনা, ফ্রিল্যান্সার আয়, লোন EMI, ডিপিএস এবং ব্যবসার প্রফিট মার্জিন দ্রুত ও স্বচ্ছভাবে হিসাব করুন।'
            : isEn
            ? 'Compress, convert, and resize images; merge, split, and convert PDFs privately in your browser without uploading files; plus genuine currency conversion.'
            : 'কোনো সার্ভারে আপলোড ছাড়াই ব্রাউজারে ছবি ও পিডিএফ প্রসেস করুন এবং নির্ভরযোগ্য কারেন্সি কনভার্টার ব্যবহার করুন।'}
        </p>
      </header>

      {/* Embedded 10-in-1 Student, Career & Productivity Smart Tools Suite */}
      {!isCalculatorsView && (
        <Suspense fallback={<ToolSuspenseFallback isEn={isEn} />}>
          <SmartProductivitySuite />
        </Suspense>
      )}

      {!isCalculatorsView && (
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {[
            { id: 'all' as const, labelEn: 'All Tools (9)', labelBn: 'সব টুলস (৯)' },
            { id: 'image' as const, labelEn: 'Image Tools (3)', labelBn: 'ইমেজ টুলস (৩)' },
            { id: 'pdf' as const, labelEn: 'PDF Tools (4)', labelBn: 'পিডিএফ টুলস (৪)' },
            { id: 'utility' as const, labelEn: 'Student, Career & FX (2)', labelBn: 'শিক্ষা, ক্যারিয়ার ও মুদ্রা (২)' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGroupFilter(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                groupFilter === tab.id
                  ? 'bg-[#0B2545] text-white dark:bg-sky-600'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {isEn ? tab.labelEn : tab.labelBn}
            </button>
          ))}
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleTools.map(tool => {
          const Icon = getToolGroupIcon(tool.group);
          const isFeatured = Boolean(toolConfigs[tool.slug]?.isFeatured);
          return (
            <button
              key={tool.slug}
              type="button"
              onClick={() => setCurrentView(tool.view, { slug: tool.slug })}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-[#0284C7] hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7] dark:bg-sky-950/60 dark:text-sky-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isFeatured && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                        <Star className="h-3 w-3" /> {isEn ? 'Featured' : 'ফিচার্ড'}
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {isEn ? tool.badgeEn : tool.badgeBn}
                    </span>
                  </div>
                </div>
                <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-sky-400 transition-colors">
                  {isEn ? tool.titleEn : tool.titleBn}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEn ? tool.shortDescEn : tool.shortDescBn}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-[#0284C7] dark:text-sky-400">
                <span>{isEn ? 'Open Tool' : 'টুলটি খুলুন'}</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
