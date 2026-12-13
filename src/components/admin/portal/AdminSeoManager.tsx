/**
 * @license
 * Akhanei (এখানেই) — Admin Bilingual SEO & Robots/Sitemap Metadata Manager Console
 */

import React, { useState, useEffect } from 'react';
import { Globe, Plus, Save, ExternalLink, Search, Activity, CheckCircle2, AlertCircle } from 'lucide-react';
import type { SeoConfigItem } from '../../../types';
import {
  resolveGa4MeasurementId,
  resolveGscVerificationToken,
  getCapturedWebVitals
} from '../../../utils/analytics';

interface AdminSeoManagerProps {
  seoConfigs: SeoConfigItem[];
  onSaveSeoConfig: (pageKey: string, updates: Partial<SeoConfigItem>) => Promise<void>;
  language: 'bn' | 'en';
  canWrite: boolean;
  ga4MeasurementId?: string;
  gscVerificationToken?: string;
  onSaveSeoTelemetry?: (payload: {
    ga4MeasurementId: string;
    gscVerificationToken: string;
  }) => Promise<{ success: boolean; error?: string }>;
}

const DEFAULT_ROBOTS = ['index, follow', 'noindex, follow', 'noindex, nofollow'];

export const AdminSeoManager: React.FC<AdminSeoManagerProps> = ({
  seoConfigs,
  onSaveSeoConfig,
  language,
  canWrite,
  ga4MeasurementId = '',
  gscVerificationToken = '',
  onSaveSeoTelemetry
}) => {
  const isEn = language === 'en';
  const [search, setSearch] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [newPageKey, setNewPageKey] = useState('');
  const [draft, setDraft] = useState<Partial<SeoConfigItem>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const [ga4Input, setGa4Input] = useState(ga4MeasurementId);
  const [gscInput, setGscInput] = useState(gscVerificationToken);
  const [savingTelemetry, setSavingTelemetry] = useState(false);

  useEffect(() => {
    setGa4Input(ga4MeasurementId);
  }, [ga4MeasurementId]);

  useEffect(() => {
    setGscInput(gscVerificationToken);
  }, [gscVerificationToken]);

  const activeGa4 = resolveGa4MeasurementId(ga4MeasurementId);
  const activeGsc = resolveGscVerificationToken(gscVerificationToken);
  const vitals = getCapturedWebVitals();

  const headSnapshot =
    typeof document !== 'undefined'
      ? {
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || 'Not set',
          robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || 'Not set',
          hreflangCount: document.querySelectorAll('link[rel="alternate"][hreflang]').length,
          jsonLdCount: document.querySelectorAll('script[type="application/ld+json"]').length,
          gscMetaPresent: Boolean(document.querySelector('meta[name="google-site-verification"]'))
        }
      : {
          canonical: 'N/A',
          robots: 'N/A',
          hreflangCount: 0,
          jsonLdCount: 0,
          gscMetaPresent: false
        };

  const handleSaveTelemetry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite || !onSaveSeoTelemetry) return;
    setErrorNotice(null);
    setNotice(null);
    setSavingTelemetry(true);
    const res = await onSaveSeoTelemetry({
      ga4MeasurementId: ga4Input.trim().toUpperCase(),
      gscVerificationToken: gscInput.trim()
    });
    setSavingTelemetry(false);
    if (!res.success) {
      setErrorNotice(res.error || (isEn ? 'Failed to save analytics configuration.' : 'সেটিংস সেভ করা যায়নি।'));
      return;
    }
    setNotice(
      isEn
        ? 'GA4 Measurement ID & Search Console token updated successfully.'
        : 'GA4 মেজারমেন্ট আইডি ও Google Search Console টোকেন সফলভাবে সংরক্ষিত হয়েছে।'
    );
  };

  const openEdit = (item: SeoConfigItem) => {
    setEditingKey(item.pageKey);
    setDraft({
      seoTitle: item.seoTitle,
      metaDescription: item.metaDescription,
      focusKeyword: item.focusKeyword,
      canonicalUrl: item.canonicalUrl,
      ogImage: item.ogImage,
      robotsDirective: item.robotsDirective || 'index, follow'
    });
  };

  const handleSave = async (pageKey: string) => {
    if (!canWrite) return;
    setSavingKey(pageKey);
    await onSaveSeoConfig(pageKey, draft);
    setSavingKey(null);
    setEditingKey(null);
    setNotice(isEn ? `Saved SEO configuration for "${pageKey}".` : `"${pageKey}" এর SEO সেটিংস সংরক্ষিত হয়েছে।`);
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite || !newPageKey.trim()) return;
    const key = newPageKey.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!key) return;
    setSavingKey(key);
    await onSaveSeoConfig(key, {
      seoTitle: `Akhanei.Com — ${key}`,
      metaDescription: 'Akhanei.Com — Bangladesh Smart Tools, Verified Deals, Digital Services & Marketplace.',
      focusKeyword: key,
      canonicalUrl: `https://akhanei.com/${key === 'home' ? '' : `${key}/`}`,
      ogImage: '/assets/aistudio/akhanei_e0b8ec04.png',
      robotsDirective: 'index, follow'
    });
    setSavingKey(null);
    setNewPageKey('');
    setNotice(isEn ? `Created SEO rule for "${key}".` : `"${key}" এর জন্য নতুন SEO প্রোফাইল তৈরি হয়েছে।`);
  };

  const filtered = seoConfigs.filter(s => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.pageKey.toLowerCase().includes(q) ||
      s.seoTitle.toLowerCase().includes(q) ||
      s.focusKeyword.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#0284C7]" />
            <span>{isEn ? 'SEO Metadata, Canonical & Robots Manager' : 'এসইও মেটাডাটা, ক্যানোনিক্যাল ও রোবটস ম্যানেজার'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {isEn
              ? 'Manage route titles, meta descriptions, canonical URLs, OG thumbnails, GA4 & Search Console readiness.'
              : 'বিভিন্ন পেজের শিরোনাম, মেটা বিবরণ, ক্যানোনিক্যাল লিংক, GA4 ও সার্চ কনসোল প্রস্তুতি নিয়ন্ত্রণ করুন।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <span>robots.txt</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <span>sitemap.xml</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-xs font-bold text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
          {notice}
        </div>
      )}

      {errorNotice && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-bold text-[#DC2626] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {errorNotice}
        </div>
      )}

      {/* GA4 & Google Search Console Readiness + Live Crawl Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveTelemetry}
          className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#0284C7]" />
              <span>{isEn ? 'GA4 & Search Console Integration' : 'GA4 ও Google Search Console সংযোগ'}</span>
            </h3>
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                  activeGa4
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                }`}
              >
                {activeGa4 ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                GA4 {activeGa4 ? 'Active' : 'Unset'}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                  activeGsc
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                }`}
              >
                {activeGsc ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                GSC {activeGsc ? 'Verified Meta' : 'Unset'}
              </span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">
                {isEn ? 'GA4 Measurement ID (G-XXXXXXXXXX)' : 'GA4 মেজারমেন্ট আইডি (G-XXXXXXXXXX)'}
              </span>
              <input
                value={ga4Input}
                onChange={e => setGa4Input(e.target.value)}
                disabled={!canWrite}
                placeholder="G-XXXXXXXXXX"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">
                {isEn ? 'Google Search Console Verification Code' : 'Google Search Console ভেরিফিকেশন টোকেন'}
              </span>
              <input
                value={gscInput}
                onChange={e => setGscInput(e.target.value)}
                disabled={!canWrite}
                placeholder="google-site-verification content token"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white disabled:opacity-60"
              />
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn
                  ? 'Emitted server-side in raw HTML <meta name="google-site-verification"> so crawlers verify without JS.'
                  : 'সার্ভারের মূল HTML-এ সরাসরি যুক্ত হয়, তাই সার্চ কনসোল সহজেই ভেরিফাই করতে পারে।'}
              </span>
            </label>
          </div>

          {canWrite && onSaveSeoTelemetry && (
            <button
              type="submit"
              disabled={savingTelemetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>
                {savingTelemetry
                  ? isEn
                    ? 'Saving...'
                    : 'সংরক্ষণ হচ্ছে...'
                  : isEn
                  ? 'Save GA4 & GSC Config'
                  : 'GA4 ও GSC সেভ করুন'}
              </span>
            </button>
          )}
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
            {isEn ? 'Live Technical Crawl & Vitals Diagnostics' : 'লাইভ ক্রল ও পারফরম্যান্স ডায়াগনস্টিকস'}
          </h3>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <span className="text-[11px] font-bold text-slate-500">Session Robots</span>
              <p className="font-mono font-bold text-[#0B2545] dark:text-white mt-0.5 truncate">{headSnapshot.robots}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <span className="text-[11px] font-bold text-slate-500">JSON-LD & hreflang</span>
              <p className="font-mono font-bold text-[#0B2545] dark:text-white mt-0.5">
                {headSnapshot.jsonLdCount} schemas · {headSnapshot.hreflangCount} alternates
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <span className="text-[11px] font-bold text-slate-500">TTFB / DOM Interactive</span>
              <p className="font-mono font-bold text-[#0284C7] mt-0.5">
                {vitals.ttfbMs !== null ? `${vitals.ttfbMs} ms` : '—'} /{' '}
                {vitals.domInteractiveMs !== null ? `${vitals.domInteractiveMs} ms` : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
              <span className="text-[11px] font-bold text-slate-500">LCP / CLS</span>
              <p className="font-mono font-bold text-[#0284C7] mt-0.5">
                {vitals.lcpMs !== null ? `${vitals.lcpMs} ms` : 'Sampling'} · {vitals.cls !== null ? vitals.cls : '0'}
              </p>
            </div>
          </div>
          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
            Canonical: {headSnapshot.canonical}
          </p>
        </div>
      </div>

      {canWrite && (
        <form
          onSubmit={handleCreateKey}
          className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex flex-wrap items-center gap-3"
        >
          <input
            value={newPageKey}
            onChange={e => setNewPageKey(e.target.value)}
            placeholder={isEn ? 'Add page key (e.g., deals, ai_tools, guides)' : 'নতুন পেজ কী যোগ করুন (যেমন: deals, ai_tools)'}
            className="flex-1 min-w-[220px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            disabled={savingKey !== null}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0B2545]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isEn ? 'Add Page SEO Rule' : 'নতুন SEO রুল যোগ করুন'}</span>
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isEn ? 'Filter SEO keys...' : 'পেজ কী বা শিরোনাম খুঁজুন...'}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="space-y-3">
          {filtered.map(item => {
            const isEditing = editingKey === item.pageKey;
            return (
              <div
                key={item.pageKey}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#0B2545] px-2 py-0.5 font-mono text-[11px] font-extrabold text-white dark:bg-sky-700">
                        {item.pageKey}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                          item.robotsDirective.includes('noindex')
                            ? 'bg-red-100 text-[#DC2626]'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {item.robotsDirective || 'index, follow'}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">
                      {item.seoTitle}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{item.metaDescription}</p>
                    <p className="text-[11px] font-mono text-slate-500 mt-1">{item.canonicalUrl}</p>
                  </div>

                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingKey(null) : openEdit(item))}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 shrink-0"
                    >
                      {isEditing ? (isEn ? 'Cancel' : 'বাতিল') : (isEn ? 'Edit Metadata' : 'এডিট করুন')}
                    </button>
                  )}
                </div>

                {isEditing && canWrite && (
                  <div className="border-t border-slate-200 pt-3 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1 md:col-span-2">
                      <span className="font-bold text-slate-700 dark:text-slate-300">SEO Title</span>
                      <input
                        value={draft.seoTitle || ''}
                        onChange={e => setDraft(prev => ({ ...prev, seoTitle: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <label className="space-y-1 md:col-span-2">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Meta Description</span>
                      <textarea
                        rows={2}
                        value={draft.metaDescription || ''}
                        onChange={e => setDraft(prev => ({ ...prev, metaDescription: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Focus Keyword</span>
                      <input
                        value={draft.focusKeyword || ''}
                        onChange={e => setDraft(prev => ({ ...prev, focusKeyword: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Robots Directive</span>
                      <select
                        value={draft.robotsDirective || 'index, follow'}
                        onChange={e => setDraft(prev => ({ ...prev, robotsDirective: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      >
                        {DEFAULT_ROBOTS.map(r => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Canonical URL</span>
                      <input
                        value={draft.canonicalUrl || ''}
                        onChange={e => setDraft(prev => ({ ...prev, canonicalUrl: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">OG Image Path / URL</span>
                      <input
                        value={draft.ogImage || ''}
                        onChange={e => setDraft(prev => ({ ...prev, ogImage: e.target.value }))}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <div className="md:col-span-2">
                      <button
                        type="button"
                        disabled={savingKey === item.pageKey}
                        onClick={() => handleSave(item.pageKey)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0284C7]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>{savingKey === item.pageKey ? (isEn ? 'Saving...' : 'সেভ হচ্ছে...') : (isEn ? 'Save SEO Metadata' : 'SEO সেভ করুন')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
