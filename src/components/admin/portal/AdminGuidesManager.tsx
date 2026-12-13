/**
 * @license
 * Akhanei (এখানেই) — Admin Knowledge & Evergreen Guides CMS Console
 */

import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Plus, Edit3, Trash2, RefreshCw, Search, Clock } from 'lucide-react';
import type { GuideFaqItem, GuideSectionItem, PortalGuide } from '../../../types/portal';

interface AdminGuidesManagerProps {
  idToken: string | null;
  language: 'bn' | 'en';
  canWrite: boolean;
}

const GUIDE_CATEGORIES = [
  'freelancing_income',
  'digital_safety',
  'online_business',
  'tax_finance',
  'tech_tutorials',
  'bd_citizen_howtos'
];

export const AdminGuidesManager: React.FC<AdminGuidesManagerProps> = ({ idToken, language, canWrite }) => {
  const isEn = language === 'en';
  const [guides, setGuides] = useState<PortalGuide[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [excerptBn, setExcerptBn] = useState('');
  const [excerptEn, setExcerptEn] = useState('');
  const [category, setCategory] = useState('freelancing_income');
  const [authorNameBn, setAuthorNameBn] = useState('এখানেই এডিটোরিয়াল ডেস্ক');
  const [authorNameEn, setAuthorNameEn] = useState('Akhanei.Com Editorial Desk');
  const [coverImage, setCoverImage] = useState('/assets/images/freelance_upwork_guide_1794989790898.jpg');
  const [readMinutes, setReadMinutes] = useState('6');
  const [tagsText, setTagsText] = useState('');
  const [takeawaysBnText, setTakeawaysBnText] = useState('');
  const [takeawaysEnText, setTakeawaysEnText] = useState('');
  const [relatedToolSlugsText, setRelatedToolSlugsText] = useState('');
  const [sectionHeadingBn, setSectionHeadingBn] = useState('');
  const [sectionBodyBn, setSectionBodyBn] = useState('');
  const [sectionHeadingEn, setSectionHeadingEn] = useState('');
  const [sectionBodyEn, setSectionBodyEn] = useState('');
  const [faqQBn, setFaqQBn] = useState('');
  const [faqABn, setFaqABn] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isEvergreen, setIsEvergreen] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  const loadGuides = useCallback(async () => {
    if (!idToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/portal/guides', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setGuides(Array.isArray(json.guides) ? json.guides : []);
      } else {
        setNotice({ type: 'err', text: String(json?.error || 'Failed to load guides.') });
      }
    } catch {
      setNotice({ type: 'err', text: isEn ? 'Network error.' : 'নেটওয়ার্ক ত্রুটি।' });
    } finally {
      setLoading(false);
    }
  }, [idToken, isEn]);

  useEffect(() => {
    loadGuides();
  }, [loadGuides]);

  const resetForm = () => {
    setEditingId(null);
    setTitleBn('');
    setTitleEn('');
    setExcerptBn('');
    setExcerptEn('');
    setCategory('freelancing_income');
    setAuthorNameBn('এখানেই এডিটোরিয়াল ডেস্ক');
    setAuthorNameEn('Akhanei.Com Editorial Desk');
    setCoverImage('/assets/images/freelance_upwork_guide_1794989790898.jpg');
    setReadMinutes('6');
    setTagsText('');
    setTakeawaysBnText('');
    setTakeawaysEnText('');
    setRelatedToolSlugsText('');
    setSectionHeadingBn('');
    setSectionBodyBn('');
    setSectionHeadingEn('');
    setSectionBodyEn('');
    setFaqQBn('');
    setFaqABn('');
    setIsFeatured(false);
    setIsEvergreen(true);
    setIsPublished(true);
    setShowForm(false);
  };

  const openEdit = (g: PortalGuide) => {
    setEditingId(g.id);
    setTitleBn(g.titleBn);
    setTitleEn(g.titleEn);
    setExcerptBn(g.excerptBn);
    setExcerptEn(g.excerptEn);
    setCategory(g.category);
    setAuthorNameBn(g.authorNameBn || 'এখানেই এডিটোরিয়াল ডেস্ক');
    setAuthorNameEn(g.authorNameEn || 'Akhanei.Com Editorial Desk');
    setCoverImage(g.coverImage || '/assets/images/freelance_upwork_guide_1794989790898.jpg');
    setReadMinutes(String(g.readMinutes || 5));
    setTagsText((g.tagsEn || []).join(', '));
    setTakeawaysBnText((g.keyTakeawaysBn || []).join('\n'));
    setTakeawaysEnText((g.keyTakeawaysEn || []).join('\n'));
    setRelatedToolSlugsText((g.relatedToolSlugs || []).join(', '));
    setSectionHeadingBn(g.sectionsBn?.[0]?.heading || '');
    setSectionBodyBn(g.sectionsBn?.[0]?.body || '');
    setSectionHeadingEn(g.sectionsEn?.[0]?.heading || '');
    setSectionBodyEn(g.sectionsEn?.[0]?.body || '');
    setFaqQBn(g.faqsBn?.[0]?.q || '');
    setFaqABn(g.faqsBn?.[0]?.a || '');
    setIsFeatured(g.isFeatured);
    setIsEvergreen(g.isEvergreen);
    setIsPublished(g.isPublished);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !canWrite) return;
    setSaving(true);
    setNotice(null);

    const tags = tagsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const keyTakeawaysBn = takeawaysBnText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    const keyTakeawaysEn = takeawaysEnText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    const relatedToolSlugs = relatedToolSlugsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const existingGuide = editingId ? guides.find(x => x.id === editingId) : undefined;
    const sectionsBn: GuideSectionItem[] = sectionHeadingBn.trim()
      ? [
          { heading: sectionHeadingBn.trim(), body: sectionBodyBn.trim() || excerptBn.trim() },
          ...(existingGuide?.sectionsBn?.slice(1) || [])
        ]
      : existingGuide?.sectionsBn || [];
    const sectionsEn: GuideSectionItem[] = sectionHeadingEn.trim()
      ? [
          { heading: sectionHeadingEn.trim(), body: sectionBodyEn.trim() || excerptEn.trim() },
          ...(existingGuide?.sectionsEn?.slice(1) || [])
        ]
      : existingGuide?.sectionsEn || [];
    const faqsBn: GuideFaqItem[] = faqQBn.trim()
      ? [{ q: faqQBn.trim(), a: faqABn.trim() }, ...(existingGuide?.faqsBn?.slice(1) || [])]
      : existingGuide?.faqsBn || [];

    try {
      const endpoint = editingId
        ? `/api/admin/portal/guides/${encodeURIComponent(editingId)}`
        : '/api/admin/portal/guides';
      const res = await fetch(endpoint, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({
          titleBn,
          titleEn,
          excerptBn: excerptBn || titleBn,
          excerptEn: excerptEn || titleEn,
          category,
          authorNameBn,
          authorNameEn,
          coverImage,
          readMinutes: Math.max(1, Number(readMinutes || 5)),
          tagsBn: tags,
          tagsEn: tags,
          keyTakeawaysBn,
          keyTakeawaysEn,
          sectionsBn,
          sectionsEn,
          faqsBn,
          faqsEn: existingGuide?.faqsEn || [],
          relatedToolSlugs,
          isFeatured,
          isEvergreen,
          isPublished
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: 'err', text: String(json?.error || 'সংরক্ষণ ব্যর্থ হয়েছে।') });
      } else {
        setNotice({ type: 'ok', text: isEn ? 'Guide saved successfully.' : 'নলেজ গাইড সংরক্ষিত হয়েছে।' });
        resetForm();
        await loadGuides();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (guide: PortalGuide, patch: Record<string, unknown>) => {
    if (!idToken || !canWrite) return;
    const res = await fetch(`/api/admin/portal/guides/${encodeURIComponent(guide.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify(patch)
    });
    if (res.ok) await loadGuides();
  };

  const handleDelete = async (id: string) => {
    if (!idToken || !canWrite) return;
    const res = await fetch(`/api/admin/portal/guides/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` }
    });
    if (res.ok) {
      setNotice({ type: 'ok', text: isEn ? 'Guide deleted.' : 'গাইড মুছে ফেলা হয়েছে।' });
      await loadGuides();
    }
  };

  const filtered = guides.filter(g => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      g.titleBn.toLowerCase().includes(q) ||
      g.titleEn.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#0284C7]" />
            <span>{isEn ? 'Knowledge & Guides CMS (/guides/)' : 'নলেজ ও এভারগ্রিন গাইড সিএমএস (/guides/)'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {isEn
              ? 'Publish, edit, schedule and manage bilingual tutorials, FAQs, and related tool links.'
              : 'দ্বিভাষিক গাইড, সারমর্ম, FAQ এবং সম্পর্কিত স্মার্ট টুলস লিংক এখান থেকে সম্পাদনা ও প্রকাশ করুন।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadGuides}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-extrabold text-white shadow hover:bg-[#0B2545]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isEn ? 'Publish New Guide' : 'নতুন গাইড লিখুন'}</span>
            </button>
          )}
        </div>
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

      {showForm && canWrite && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-sky-200 bg-white p-5 dark:border-sky-900/60 dark:bg-slate-900 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {editingId
                ? isEn ? 'Edit Knowledge Guide' : 'নলেজ গাইড সম্পাদনা করুন'
                : isEn ? 'Create Knowledge Guide' : 'নতুন নলেজ গাইড তৈরি করুন'}
            </h3>
            <button type="button" onClick={resetForm} className="text-xs font-bold text-slate-500 hover:text-slate-900">
              {isEn ? 'Cancel' : 'বাতিল'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">গাইড শিরোনাম (বাংলা)*</span>
              <input
                required
                value={titleBn}
                onChange={e => setTitleBn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">Guide Title (English)*</span>
              <input
                required
                value={titleEn}
                onChange={e => setTitleEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">সংক্ষিপ্ত বিবরণ (বাংলা)</span>
              <textarea
                rows={2}
                value={excerptBn}
                onChange={e => setExcerptBn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">Excerpt (English)</span>
              <textarea
                rows={2}
                value={excerptEn}
                onChange={e => setExcerptEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">ক্যাটাগরি</span>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {GUIDE_CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">পড়ার সময় (মিনিট)</span>
              <input
                type="number"
                min={1}
                value={readMinutes}
                onChange={e => setReadMinutes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">কভার ইমেজ URL</span>
              <input
                value={coverImage}
                onChange={e => setCoverImage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">সম্পর্কিত টুল স্লাগ (কমা দিয়ে)</span>
              <input
                value={relatedToolSlugsText}
                onChange={e => setRelatedToolSlugsText(e.target.value)}
                placeholder="freelancer-income-calculator, tax-calculator"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">প্রথম সেকশন শিরোনাম (বাংলা)</span>
              <input
                value={sectionHeadingBn}
                onChange={e => setSectionHeadingBn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">Primary Section Heading (English)</span>
              <input
                value={sectionHeadingEn}
                onChange={e => setSectionHeadingEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">সেকশন বিস্তারিত (বাংলা)</span>
              <textarea
                rows={3}
                value={sectionBodyBn}
                onChange={e => setSectionBodyBn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">Section Body (English)</span>
              <textarea
                rows={3}
                value={sectionBodyEn}
                onChange={e => setSectionBodyEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">মূল পয়েন্ট (বাংলা - প্রতি লাইনে ১টি)</span>
              <textarea
                rows={2}
                value={takeawaysBnText}
                onChange={e => setTakeawaysBnText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">Key Takeaways (English - 1 per line)</span>
              <textarea
                rows={2}
                value={takeawaysEnText}
                onChange={e => setTakeawaysEnText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300">ট্যাগসমূহ (কমা দিয়ে)</span>
              <input
                value={tagsText}
                onChange={e => setTagsText(e.target.value)}
                placeholder="freelancing, payoneer, bangladesh"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300">FAQ প্রশ্ন (বাংলা)</span>
                <input
                  value={faqQBn}
                  onChange={e => setFaqQBn(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300">FAQ উত্তর (বাংলা)</span>
                <input
                  value={faqABn}
                  onChange={e => setFaqABn(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold pt-1">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} />
              <span>{isEn ? 'Published' : 'প্রকাশিত (Published)'}</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} />
              <span>{isEn ? 'Featured Guide' : 'ফিচার্ড গাইড'}</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={isEvergreen} onChange={e => setIsEvergreen(e.target.checked)} />
              <span>{isEn ? 'Evergreen Tutorial' : 'এভারগ্রিন টিউটোরিয়াল'}</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-60"
          >
            {saving ? (isEn ? 'Saving...' : 'সংরক্ষণ হচ্ছে...') : isEn ? 'Save Guide' : 'গাইড সংরক্ষণ করুন'}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isEn ? 'Search guides by title or category...' : 'গাইড খুঁজুন...'}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              <tr>
                <th className="py-2.5 px-3">{isEn ? 'Guide Title' : 'গাইড শিরোনাম'}</th>
                <th className="py-2.5 px-3">{isEn ? 'Category & Read' : 'ক্যাটাগরি ও সময়'}</th>
                <th className="py-2.5 px-3">{isEn ? 'Sections / FAQs' : 'সেকশন / FAQ'}</th>
                <th className="py-2.5 px-3">{isEn ? 'Status & Flags' : 'স্ট্যাটাস'}</th>
                {canWrite && <th className="py-2.5 px-3 text-right">{isEn ? 'Actions' : 'অ্যাকশন'}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map(g => (
                <tr key={g.id}>
                  <td className="py-2.5 px-3">
                    <p className="font-bold text-slate-900 dark:text-white">{isEn ? g.titleEn : g.titleBn}</p>
                    <p className="text-[11px] font-mono text-slate-500">/{g.slug}</p>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {g.category}
                    </span>
                    <div className="inline-flex items-center gap-1 ml-2 text-slate-600 dark:text-slate-400">
                      <Clock className="h-3 w-3" /> {g.readMinutes}m
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">
                    {g.sectionsBn?.length || 0} sec · {g.faqsBn?.length || 0} FAQ
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => handleQuickPatch(g, { isPublished: !g.isPublished })}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          g.isPublished ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {g.isPublished ? 'Live' : 'Draft'}
                      </button>
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => handleQuickPatch(g, { isFeatured: !g.isFeatured })}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          g.isFeatured ? 'bg-sky-100 text-[#0284C7]' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {g.isFeatured ? 'Featured' : 'Standard'}
                      </button>
                    </div>
                  </td>
                  {canWrite && (
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(g)}
                          aria-label={`Edit ${g.titleEn}`}
                          className="rounded-lg border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(g.id)}
                          aria-label={`Delete ${g.titleEn}`}
                          className="rounded-lg border border-red-200 p-1.5 text-[#DC2626] hover:bg-red-50 dark:border-red-900"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
