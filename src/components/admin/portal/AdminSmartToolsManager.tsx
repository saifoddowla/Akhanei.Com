/**
 * @license
 * Akhanei (এখানেই) — Admin Smart Tools & Calculators Visibility, Sort Order & SEO Override Console
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Wrench, RefreshCw, Star, ToggleLeft, ToggleRight, Save, Search } from 'lucide-react';

interface AdminSmartToolsManagerProps {
  idToken: string | null;
  language: 'bn' | 'en';
  canWrite: boolean;
}

interface SmartToolControlRow {
  slug: string;
  view: 'tools' | 'calculators';
  group: string;
  titleBn: string;
  titleEn: string;
  defaultSeoTitleBn: string;
  defaultSeoTitleEn: string;
  defaultSeoDescBn: string;
  defaultSeoDescEn: string;
  isEnabled: boolean;
  isFeatured: boolean;
  sortOrder: number;
  seoTitleBnOverride: string | null;
  seoTitleEnOverride: string | null;
  seoDescBnOverride: string | null;
  seoDescEnOverride: string | null;
  updatedAt: string | null;
}

export const AdminSmartToolsManager: React.FC<AdminSmartToolsManagerProps> = ({
  idToken,
  language,
  canWrite
}) => {
  const isEn = language === 'en';
  const [tools, setTools] = useState<SmartToolControlRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [search, setSearch] = useState('');
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [draftSeoTitleBn, setDraftSeoTitleBn] = useState('');
  const [draftSeoTitleEn, setDraftSeoTitleEn] = useState('');
  const [draftSeoDescBn, setDraftSeoDescBn] = useState('');
  const [draftSeoDescEn, setDraftSeoDescEn] = useState('');
  const [draftSortOrder, setDraftSortOrder] = useState('0');

  const loadTools = useCallback(async () => {
    if (!idToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/portal/smart-tools', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setTools(Array.isArray(json.tools) ? json.tools : []);
      } else {
        setNotice({ type: 'err', text: String(json?.error || 'Failed to load smart tools.') });
      }
    } catch {
      setNotice({ type: 'err', text: isEn ? 'Network error.' : 'নেটওয়ার্ক ত্রুটি।' });
    } finally {
      setLoading(false);
    }
  }, [idToken, isEn]);

  useEffect(() => {
    loadTools();
  }, [loadTools]);

  const persistRow = async (row: SmartToolControlRow, patch: Partial<SmartToolControlRow>) => {
    if (!idToken || !canWrite) return;
    setSavingSlug(row.slug);
    setNotice(null);
    try {
      const payload = {
        isEnabled: patch.isEnabled ?? row.isEnabled,
        isFeatured: patch.isFeatured ?? row.isFeatured,
        sortOrder: patch.sortOrder ?? row.sortOrder,
        seoTitleBnOverride: patch.seoTitleBnOverride !== undefined ? patch.seoTitleBnOverride : row.seoTitleBnOverride,
        seoTitleEnOverride: patch.seoTitleEnOverride !== undefined ? patch.seoTitleEnOverride : row.seoTitleEnOverride,
        seoDescBnOverride: patch.seoDescBnOverride !== undefined ? patch.seoDescBnOverride : row.seoDescBnOverride,
        seoDescEnOverride: patch.seoDescEnOverride !== undefined ? patch.seoDescEnOverride : row.seoDescEnOverride
      };
      const res = await fetch(`/api/admin/portal/smart-tools/${encodeURIComponent(row.slug)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: 'err', text: String(json?.error || 'Failed to save tool config.') });
      } else {
        setNotice({
          type: 'ok',
          text: isEn ? `Updated ${row.titleEn}` : `${row.titleBn} আপডেট সংরক্ষিত হয়েছে।`
        });
        await loadTools();
      }
    } finally {
      setSavingSlug(null);
    }
  };

  const openSeoEditor = (row: SmartToolControlRow) => {
    setEditingSlug(row.slug);
    setDraftSortOrder(String(row.sortOrder));
    setDraftSeoTitleBn(row.seoTitleBnOverride || '');
    setDraftSeoTitleEn(row.seoTitleEnOverride || '');
    setDraftSeoDescBn(row.seoDescBnOverride || '');
    setDraftSeoDescEn(row.seoDescEnOverride || '');
  };

  const filtered = tools.filter(t => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.titleBn.toLowerCase().includes(q) ||
      t.titleEn.toLowerCase().includes(q) ||
      t.slug.toLowerCase().includes(q) ||
      t.group.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
            <Wrench className="h-5 w-5 text-[#0284C7]" />
            <span>
              {isEn
                ? 'Smart Tools & Calculators Control (/tools/ & /calculators/)'
                : 'স্মার্ট টুলস ও ক্যালকুলেটর নিয়ন্ত্রণ (/tools/ ও /calculators/)'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {isEn
              ? 'Enable or disable individual Phase 3 tools, pin featured tools, adjust display order, and override bilingual SEO metadata.'
              : 'যেকোনো টুল বা ক্যালকুলেটর চালু/বন্ধ করুন, ফিচার্ড পিন করুন, ক্রম নির্ধারণ করুন এবং দ্বিভাষিক SEO মেটাডাটা সম্পাদনা করুন।'}
          </p>
        </div>

        <button
          type="button"
          onClick={loadTools}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{isEn ? 'Refresh' : 'রিফ্রেশ'}</span>
        </button>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-bold ${
            notice.type === 'ok'
              ? 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200'
              : 'border-red-300 bg-red-50 text-[#DC2626] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isEn ? 'Search 16 tools & calculators...' : '১৬টি টুল ও ক্যালকুলেটর খুঁজুন...'}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="space-y-3">
          {filtered.map(tool => {
            const isEditing = editingSlug === tool.slug;
            return (
              <div
                key={tool.slug}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        #{tool.sortOrder} · /{tool.view}/{tool.slug}/
                      </span>
                      <span className="rounded bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#0284C7] dark:bg-sky-950/50 dark:text-sky-300">
                        {tool.group}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">
                      {isEn ? tool.titleEn : tool.titleBn}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      SEO: {tool.seoTitleEnOverride || tool.defaultSeoTitleEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!canWrite || savingSlug === tool.slug}
                      onClick={() => persistRow(tool, { isFeatured: !tool.isFeatured })}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        tool.isFeatured
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                      <span>{tool.isFeatured ? 'Featured' : 'Standard'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!canWrite || savingSlug === tool.slug}
                      onClick={() => persistRow(tool, { isEnabled: !tool.isEnabled })}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold transition-colors ${
                        tool.isEnabled
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-red-100 text-[#DC2626] dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {tool.isEnabled ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                      <span>{tool.isEnabled ? (isEn ? 'Enabled' : 'চালু') : (isEn ? 'Disabled' : 'বন্ধ')}</span>
                    </button>

                    {canWrite && (
                      <button
                        type="button"
                        onClick={() => (isEditing ? setEditingSlug(null) : openSeoEditor(tool))}
                        className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        {isEditing ? (isEn ? 'Close' : 'বন্ধ করুন') : (isEn ? 'Order & SEO' : 'ক্রম ও SEO')}
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && canWrite && (
                  <div className="border-t border-slate-200 pt-3 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">প্রদর্শনের ক্রম (Sort Order)</span>
                      <input
                        type="number"
                        value={draftSortOrder}
                        onChange={e => setDraftSortOrder(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <div />
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">SEO Title Override (বাংলা)</span>
                      <input
                        value={draftSeoTitleBn}
                        onChange={e => setDraftSeoTitleBn(e.target.value)}
                        placeholder={tool.defaultSeoTitleBn}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">SEO Title Override (English)</span>
                      <input
                        value={draftSeoTitleEn}
                        onChange={e => setDraftSeoTitleEn(e.target.value)}
                        placeholder={tool.defaultSeoTitleEn}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Meta Description Override (বাংলা)</span>
                      <textarea
                        rows={2}
                        value={draftSeoDescBn}
                        onChange={e => setDraftSeoDescBn(e.target.value)}
                        placeholder={tool.defaultSeoDescBn}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Meta Description Override (English)</span>
                      <textarea
                        rows={2}
                        value={draftSeoDescEn}
                        onChange={e => setDraftSeoDescEn(e.target.value)}
                        placeholder={tool.defaultSeoDescEn}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                    <div className="md:col-span-2">
                      <button
                        type="button"
                        disabled={savingSlug === tool.slug}
                        onClick={async () => {
                          await persistRow(tool, {
                            sortOrder: Number(draftSortOrder || 0),
                            seoTitleBnOverride: draftSeoTitleBn.trim() || null,
                            seoTitleEnOverride: draftSeoTitleEn.trim() || null,
                            seoDescBnOverride: draftSeoDescBn.trim() || null,
                            seoDescEnOverride: draftSeoDescEn.trim() || null
                          });
                          setEditingSlug(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0284C7]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>{isEn ? 'Save Tool Overrides' : 'পরিবর্তন সংরক্ষণ করুন'}</span>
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
