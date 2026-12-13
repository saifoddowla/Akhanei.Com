/**
 * @license
 * Akhanei (এখানেই) — Admin AI Tools Directory Manager Console
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Cpu, Plus, Edit3, Trash2, RefreshCw, ExternalLink, Search } from 'lucide-react';
import type { PortalAiTool, AiToolPricingModel, AiToolBanglaSupport } from '../../../types/portal';

interface AdminAiToolsManagerProps {
  idToken: string | null;
  language: 'bn' | 'en';
  canWrite: boolean;
}

const AI_CATEGORIES = ['writing_bangla', 'coding_dev', 'design_image', 'video_audio', 'productivity', 'research'];

export const AdminAiToolsManager: React.FC<AdminAiToolsManagerProps> = ({ idToken, language, canWrite }) => {
  const isEn = language === 'en';
  const [tools, setTools] = useState<PortalAiTool[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [search, setSearch] = useState('');
  const [pricingFilter, setPricingFilter] = useState<'all' | AiToolPricingModel>('all');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [taglineBn, setTaglineBn] = useState('');
  const [taglineEn, setTaglineEn] = useState('');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [category, setCategory] = useState('writing_bangla');
  const [pricingModel, setPricingModel] = useState<AiToolPricingModel>('freemium');
  const [banglaSupport, setBanglaSupport] = useState<AiToolBanglaSupport>('partial');
  const [officialUrl, setOfficialUrl] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [pricingNoteEn, setPricingNoteEn] = useState('');
  const [pricingNoteBn, setPricingNoteBn] = useState('');
  const [isAffiliate, setIsAffiliate] = useState(false);
  const [isSponsored, setIsSponsored] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadTools = useCallback(async () => {
    if (!idToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/portal/ai-tools', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setTools(Array.isArray(json.tools) ? json.tools : []);
      } else {
        setNotice({ type: 'err', text: String(json?.error || 'Failed to fetch AI tools.') });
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

  const resetForm = () => {
    setEditingId(null);
    setNameBn('');
    setNameEn('');
    setTaglineBn('');
    setTaglineEn('');
    setDescriptionBn('');
    setDescriptionEn('');
    setCategory('writing_bangla');
    setPricingModel('freemium');
    setBanglaSupport('partial');
    setOfficialUrl('');
    setAffiliateUrl('');
    setPricingNoteEn('');
    setPricingNoteBn('');
    setIsAffiliate(false);
    setIsSponsored(false);
    setIsFeatured(false);
    setIsPublished(true);
    setShowForm(false);
  };

  const openEdit = (tool: PortalAiTool) => {
    setEditingId(tool.id);
    setNameBn(tool.nameBn);
    setNameEn(tool.nameEn);
    setTaglineBn(tool.taglineBn);
    setTaglineEn(tool.taglineEn);
    setDescriptionBn(tool.descriptionBn);
    setDescriptionEn(tool.descriptionEn);
    setCategory(tool.category);
    setPricingModel(tool.pricingModel);
    setBanglaSupport(tool.banglaSupport);
    setOfficialUrl(tool.officialUrl);
    setAffiliateUrl(tool.affiliateUrl || '');
    setPricingNoteEn(tool.pricingNoteEn || '');
    setPricingNoteBn(tool.pricingNoteBn || '');
    setIsAffiliate(tool.isAffiliate);
    setIsSponsored(tool.isSponsored);
    setIsFeatured(tool.isFeatured);
    setIsPublished(tool.isPublished);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !canWrite) return;
    setSaving(true);
    setNotice(null);
    try {
      const endpoint = editingId
        ? `/api/admin/portal/ai-tools/${encodeURIComponent(editingId)}`
        : '/api/admin/portal/ai-tools';
      const res = await fetch(endpoint, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({
          nameBn,
          nameEn,
          taglineBn: taglineBn || nameBn,
          taglineEn: taglineEn || nameEn,
          descriptionBn: descriptionBn || taglineBn || nameBn,
          descriptionEn: descriptionEn || taglineEn || nameEn,
          category,
          pricingModel,
          banglaSupport,
          officialUrl,
          affiliateUrl: affiliateUrl.trim() || null,
          pricingNoteBn,
          pricingNoteEn,
          isAffiliate,
          isSponsored,
          isFeatured,
          isPublished
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: 'err', text: String(json?.error || 'সংরক্ষণ ব্যর্থ হয়েছে।') });
      } else {
        setNotice({ type: 'ok', text: isEn ? 'AI tool saved successfully.' : 'এআই টুল সংরক্ষিত হয়েছে।' });
        resetForm();
        await loadTools();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (tool: PortalAiTool, patch: Record<string, unknown>) => {
    if (!idToken || !canWrite) return;
    const res = await fetch(`/api/admin/portal/ai-tools/${encodeURIComponent(tool.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify(patch)
    });
    if (res.ok) await loadTools();
  };

  const handleDelete = async (tool: PortalAiTool) => {
    if (!idToken || !canWrite) return;
    const res = await fetch(`/api/admin/portal/ai-tools/${encodeURIComponent(tool.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` }
    });
    if (res.ok) {
      setNotice({ type: 'ok', text: isEn ? 'AI tool deleted.' : 'এআই টুল মুছে ফেলা হয়েছে।' });
      await loadTools();
    }
  };

  const filtered = tools.filter(t => {
    if (pricingFilter !== 'all' && t.pricingModel !== pricingFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.nameBn.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
              <Cpu className="h-5 w-5 text-[#0284C7]" />
              <span>{isEn ? `AI Tools Directory Manager (${tools.length})` : `এআই টুলস ডিরেক্টরি ম্যানেজার (${tools.length})`}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isEn
                ? 'Manage AI tools, pricing tiers, Bangla language support badges, featured status, and affiliate disclosures.'
                : 'এআই টুলের নাম, প্রাইসিং মডেল, বাংলা সাপোর্ট ব্যাজ ও ফিচার্ড স্ট্যাটাস নিয়ন্ত্রণ করুন।'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadTools}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#0B2545] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Refresh' : 'রিফ্রেশ'}</span>
            </button>
            {canWrite && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#0B2545]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isEn ? 'Add AI Tool' : 'নতুন এআই টুল'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={isEn ? 'Search AI tool name or category...' : 'এআই টুল বা ক্যাটাগরি খুঁজুন...'}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <select
            value={pricingFilter}
            onChange={e => setPricingFilter(e.target.value as typeof pricingFilter)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="all">{isEn ? 'All Pricing Models' : 'সব প্রাইসিং'}</option>
            <option value="free">free</option>
            <option value="freemium">freemium</option>
            <option value="paid">paid</option>
            <option value="open_source">open_source</option>
          </select>
        </div>

        {notice && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
              notice.type === 'ok'
                ? 'border-sky-200 bg-sky-50 text-[#0B2545] dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-200'
                : 'border-red-200 bg-red-50 text-[#DC2626]'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {showForm && canWrite && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#0284C7] bg-white p-5 shadow-md dark:bg-slate-900 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {editingId ? (isEn ? 'Edit AI Tool' : 'এআই টুল সম্পাদনা') : isEn ? 'Add New AI Tool' : 'নতুন এআই টুল যোগ করুন'}
            </h3>
            <button type="button" onClick={resetForm} className="font-bold text-[#DC2626] hover:underline">
              {isEn ? 'Cancel' : 'বাতিল'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input required value={nameBn} onChange={e => setNameBn(e.target.value)} placeholder="নাম (বাংলা) *" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input required value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="Tool Name (English) *" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={taglineBn} onChange={e => setTaglineBn(e.target.value)} placeholder="ট্যাগলাইন (বাংলা)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={taglineEn} onChange={e => setTaglineEn(e.target.value)} placeholder="Tagline (English)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <textarea value={descriptionBn} onChange={e => setDescriptionBn(e.target.value)} placeholder="বিস্তারিত বিবরণ (বাংলা)" rows={2} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <textarea value={descriptionEn} onChange={e => setDescriptionEn(e.target.value)} placeholder="Detailed Description (English)" rows={2} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <select value={category} onChange={e => setCategory(e.target.value)} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
              {AI_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={pricingModel} onChange={e => setPricingModel(e.target.value as AiToolPricingModel)} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
                <option value="free">free</option>
                <option value="freemium">freemium</option>
                <option value="paid">paid</option>
                <option value="open_source">open_source</option>
              </select>
              <select value={banglaSupport} onChange={e => setBanglaSupport(e.target.value as AiToolBanglaSupport)} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
                <option value="full">full Bangla</option>
                <option value="partial">partial Bangla</option>
                <option value="english_only">english_only</option>
              </select>
            </div>
            <input required value={officialUrl} onChange={e => setOfficialUrl(e.target.value)} placeholder="Official URL (https://...) *" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950" />
            <input value={affiliateUrl} onChange={e => setAffiliateUrl(e.target.value)} placeholder="Affiliate URL (optional)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950" />
            <input value={pricingNoteBn} onChange={e => setPricingNoteBn(e.target.value)} placeholder="মূল্য নোট (বাংলা)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={pricingNoteEn} onChange={e => setPricingNoteEn(e.target.value)} placeholder="Pricing note (English)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div className="flex flex-wrap gap-4 font-bold">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={isAffiliate} onChange={e => setIsAffiliate(e.target.checked)} /> Affiliate</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={isSponsored} onChange={e => setIsSponsored(e.target.checked)} /> Sponsored</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} /> Featured</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} /> Published Live</label>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="rounded-xl bg-[#0B2545] px-5 py-2.5 font-extrabold text-white hover:bg-[#0284C7]">
              {saving ? 'Saving...' : editingId ? 'Update Tool' : 'Save Tool'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <tr>
              <th className="py-3 px-4">{isEn ? 'AI Tool' : 'এআই টুল'}</th>
              <th className="py-3 px-4">{isEn ? 'Category / Pricing' : 'ক্যাটাগরি / প্রাইসিং'}</th>
              <th className="py-3 px-4">{isEn ? 'Bangla Support' : 'বাংলা সাপোর্ট'}</th>
              <th className="py-3 px-4">{isEn ? 'Visibility & Flags' : 'দৃশ্যমানতা'}</th>
              <th className="py-3 px-4 text-right">{isEn ? 'Actions' : 'পদক্ষেপ'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map(tool => (
              <tr key={tool.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/60">
                <td className="py-3 px-4">
                  <div className="font-bold text-[#0B2545] dark:text-white flex items-center gap-1.5">
                    <span>{isEn ? tool.nameEn : tool.nameBn}</span>
                    <a href={tool.officialUrl} target="_blank" rel="noopener noreferrer" className="text-[#0284C7]">
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="text-[11px] text-slate-500">{isEn ? tool.taglineEn : tool.taglineBn}</div>
                </td>
                <td className="py-3 px-4 font-mono text-[11px]">
                  <div>{tool.category}</div>
                  <span className="rounded bg-sky-100 px-1.5 py-0.5 font-bold text-[#0284C7]">{tool.pricingModel}</span>
                </td>
                <td className="py-3 px-4 font-mono text-[11px]">{tool.banglaSupport}</td>
                <td className="py-3 px-4 space-x-1">
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => handleQuickPatch(tool, { isPublished: !tool.isPublished })}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      tool.isPublished ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tool.isPublished ? 'Live' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => handleQuickPatch(tool, { isFeatured: !tool.isFeatured })}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      tool.isFeatured ? 'bg-[#0284C7] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Featured
                  </button>
                </td>
                <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                  {canWrite && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(tool)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-[#0B2545] dark:border-slate-700 dark:text-slate-200"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>{isEn ? 'Edit' : 'এডিট'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tool)}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-[#DC2626]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
