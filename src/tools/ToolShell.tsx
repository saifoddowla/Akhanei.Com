/**
 * @license
 * Akhanei (এখানেই) — Unified Bilingual Tool Shell
 * Renders consistent breadcrumbs, privacy/assumption indicator, instructions, FAQ, and related tools.
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ToolDefinition, PHASE3_TOOLS } from './toolRegistry';
import {
  ArrowLeft,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  BookOpen,
  ArrowRight,
  UserPlus,
  LayoutDashboard,
  GraduationCap,
  Tag
} from 'lucide-react';

interface ToolShellProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export const ToolShell: React.FC<ToolShellProps> = ({ tool, children }) => {
  const { language, setCurrentView, t, currentUser, setAuthModalMode, setIsAuthModalOpen } = useApp();
  const isEn = language === 'en';
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const instructions = isEn ? tool.instructionsEn : tool.instructionsBn;
  const faqs = isEn ? tool.faqsEn : tool.faqsBn;
  const related = PHASE3_TOOLS.filter(item => item.slug !== tool.slug && item.view === tool.view).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="hover:text-[#0284C7] dark:hover:text-sky-400"
          >
            {t('nav.home')}
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => setCurrentView(tool.view, { slug: null })}
            className="hover:text-[#0284C7] dark:hover:text-sky-400"
          >
            {tool.view === 'calculators' ? t('nav.calculators') : t('nav.tools')}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#0B2545] dark:text-white font-bold">
            {isEn ? tool.titleEn : tool.titleBn}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => setCurrentView(tool.view, { slug: null })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isEn ? 'All Tools' : 'সব টুলস দেখুন'}</span>
        </button>
      </div>

      {/* Tool Header */}
      <header className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-sky-400">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{isEn ? tool.badgeEn : tool.badgeBn}</span>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Akhanei.Com · {isEn ? 'Bilingual Utility' : 'দ্বিভাষিক স্মার্ট টুল'}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white tracking-tight text-balance">
          {isEn ? tool.titleEn : tool.titleBn}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {isEn ? tool.shortDescEn : tool.shortDescBn}
        </p>
      </header>

      {/* Main Tool Workspace */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {children}
      </section>

      {/* Non-intrusive Contextual Next Step & Free Account Bar */}
      <section
        aria-label={isEn ? 'Next steps on Akhanei' : 'পরবর্তী প্রয়োজনীয় ধাপ'}
        className="rounded-2xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-white to-orange-50/70 p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs sm:text-sm font-extrabold text-[#0B2545] dark:text-white">
            {currentUser
              ? isEn
                ? 'Need more from Akhanei? Jump straight to deals, job updates, or your dashboard.'
                : 'কাজ শেষ? নিচের ডিল, চাকরি-শিক্ষা বা আপনার ড্যাশবোর্ডে সরাসরি যান।'
              : isEn
              ? 'Save listings, post free ads, and manage your merchant profile with a free Akhanei account.'
              : 'ফ্রি অ্যাকাউন্ট খুললে বিজ্ঞাপন পোস্ট, পছন্দের তালিকা সংরক্ষণ এবং ড্যাশবোর্ড ব্যবহার করতে পারবেন।'}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
            {tool.view === 'calculators'
              ? isEn
                ? 'Useful next steps: compare verified merchant deals, explore marketplace goods, or check vendor selling tools.'
                : 'পরবর্তী ধাপ: ভেরিফায়েড ডিল তুলনা করুন, ডিজিটাল মার্কেটপ্লেস দেখুন অথবা ভেন্ডর পোর্টালে পণ্য যুক্ত করুন।'
              : isEn
              ? 'Useful next steps: check weekly education & job circulars, verified discounts, or post a free classified ad.'
              : 'পরবর্তী ধাপ: সাপ্তাহিক শিক্ষা ও চাকরি নোটিশ, ভেরিফায়েড ডিল অথবা ফ্রি বিজ্ঞাপন পোস্ট করুন।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {tool.view === 'calculators' ? (
            <>
              <button
                type="button"
                onClick={() => setCurrentView('deals')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Tag className="h-3.5 w-3.5 text-[#F97316]" />
                <span>{isEn ? 'Verified Deals' : 'ডিলস ও কুপন'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('vendor_portal')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <span>{isEn ? 'Seller Portal' : 'বিক্রেতা পোর্টাল'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setCurrentView('education_jobs')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <GraduationCap className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>{isEn ? 'Education & Jobs' : 'শিক্ষা ও চাকরি'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('hub_sell')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <span>{isEn ? 'Post Free Ad' : 'ফ্রি বিজ্ঞাপন দিন'}</span>
              </button>
            </>
          )}

          {currentUser ? (
            <button
              type="button"
              onClick={() => setCurrentView('user_dashboard')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{isEn ? 'My Dashboard' : 'আমার ড্যাশবোর্ড'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600 transition-colors"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{isEn ? 'Create Free Account' : 'ফ্রি অ্যাকাউন্ট খুলুন'}</span>
            </button>
          )}
        </div>
      </section>

      {/* Usage Instructions & FAQ Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* How to Use */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B2545] dark:text-white">
            <BookOpen className="h-4 w-4 text-[#0284C7]" />
            <h2>{isEn ? 'How to Use' : 'ব্যবহারের নির্দেশিকা'}</h2>
          </div>
          <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {instructions.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-sky-100 text-[#0B2545] text-[11px] font-extrabold shrink-0 dark:bg-sky-900/60 dark:text-sky-200 tabular-nums">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B2545] dark:text-white">
            <HelpCircle className="h-4 w-4 text-[#DC2626]" />
            <h2>{isEn ? 'Frequently Asked Questions' : 'সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)'}</h2>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="py-3 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-bold text-[#0B2545] dark:text-white"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
            {isEn ? 'Related Tools' : 'আরও প্রয়োজনীয় টুলস'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {related.map(rel => (
              <button
                key={rel.slug}
                type="button"
                onClick={() => setCurrentView(rel.view, { slug: rel.slug })}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left hover:border-[#0284C7] dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-sky-500 transition-colors"
              >
                <div>
                  <p className="text-xs font-extrabold text-[#0B2545] dark:text-white line-clamp-1">
                    {isEn ? rel.titleEn : rel.titleBn}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-1">
                    {isEn ? rel.shortDescEn : rel.shortDescBn}
                  </p>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] dark:text-sky-400">
                  {isEn ? 'Open' : 'খুলুন'} <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
