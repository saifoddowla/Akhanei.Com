/**
 * @license
 * Akhanei (এখানেই) — Admin Bangladesh Digital Services Directory Manager
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Globe, Plus, Edit3, Trash2, RefreshCw, ExternalLink, Search } from 'lucide-react';
import type { PortalBdService } from '../../../types/portal';

interface AdminBdServicesManagerProps {
  idToken: string | null;
  language: 'bn' | 'en';
  canWrite: boolean;
}

const BD_SERVICE_CATEGORIES = [
  'citizen_identity',
  'passport_travel',
  'tax_land_business',
  'transport_license',
  'mfs_banking',
  'education_jobs'
];

export const AdminBdServicesManager: React.FC<AdminBdServicesManagerProps> = ({ idToken, language, canWrite }) => {
  const isEn = language === 'en';
  const [services, setServices] = useState<PortalBdService[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [summaryBn, setSummaryBn] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [category, setCategory] = useState('citizen_identity');
  const [authorityNameBn, setAuthorityNameBn] = useState('');
  const [authorityNameEn, setAuthorityNameEn] = useState('');
  const [officialPortalUrl, setOfficialPortalUrl] = useState('');
  const [feeSummaryBn, setFeeSummaryBn] = useState('');
  const [feeSummaryEn, setFeeSummaryEn] = useState('');
  const [processingTimeBn, setProcessingTimeBn] = useState('');
  const [processingTimeEn, setProcessingTimeEn] = useState('');
  const [helpline, setHelpline] = useState('');
  const [requiredDocsText, setRequiredDocsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadServices = useCallback(async () => {
    if (!idToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/portal/bd-services', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setServices(Array.isArray(json.services) ? json.services : []);
      } else {
        setNotice({ type: 'err', text: String(json?.error || 'Failed to load BD services.') });
      }
    } catch {
      setNotice({ type: 'err', text: isEn ? 'Network error.' : 'নেটওয়ার্ক ত্রুটি।' });
    } finally {
      setLoading(false);
    }
  }, [idToken, isEn]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const resetForm = () => {
    setEditingId(null);
    setTitleBn('');
    setTitleEn('');
    setSummaryBn('');
    setSummaryEn('');
    setCategory('citizen_identity');
    setAuthorityNameBn('');
    setAuthorityNameEn('');
    setOfficialPortalUrl('');
    setFeeSummaryBn('');
    setFeeSummaryEn('');
    setProcessingTimeBn('');
    setProcessingTimeEn('');
    setHelpline('');
    setRequiredDocsText('');
    setStepsText('');
    setIsFeatured(false);
    setIsPublished(true);
    setShowForm(false);
  };

  const openEdit = (svc: PortalBdService) => {
    setEditingId(svc.id);
    setTitleBn(svc.titleBn);
    setTitleEn(svc.titleEn);
    setSummaryBn(svc.summaryBn);
    setSummaryEn(svc.summaryEn);
    setCategory(svc.category);
    setAuthorityNameBn(svc.authorityNameBn);
    setAuthorityNameEn(svc.authorityNameEn);
    setOfficialPortalUrl(svc.officialPortalUrl);
    setFeeSummaryBn(svc.feeSummaryBn);
    setFeeSummaryEn(svc.feeSummaryEn);
    setProcessingTimeBn(svc.processingTimeBn);
    setProcessingTimeEn(svc.processingTimeEn);
    setHelpline(svc.helpline);
    setRequiredDocsText((svc.requiredDocsBn || []).join('\n'));
    setStepsText((svc.stepsBn || []).join('\n'));
    setIsFeatured(svc.isFeatured);
    setIsPublished(svc.isPublished);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !canWrite) return;
    setSaving(true);
    setNotice(null);
    const docsList = requiredDocsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    const stepsList = stepsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      const endpoint = editingId
        ? `/api/admin/portal/bd-services/${encodeURIComponent(editingId)}`
        : '/api/admin/portal/bd-services';
      const res = await fetch(endpoint, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({
          titleBn,
          titleEn,
          summaryBn: summaryBn || titleBn,
          summaryEn: summaryEn || titleEn,
          descriptionBn: summaryBn || titleBn,
          descriptionEn: summaryEn || titleEn,
          category,
          authorityNameBn: authorityNameBn || 'সরকারি / অনুমোদিত পোর্টাল',
          authorityNameEn: authorityNameEn || 'Official Portal',
          officialPortalUrl,
          feeSummaryBn,
          feeSummaryEn,
          processingTimeBn,
          processingTimeEn,
          helpline,
          requiredDocsBn: docsList,
          requiredDocsEn: docsList,
          stepsBn: stepsList,
          stepsEn: stepsList,
          isFeatured,
          isPublished
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: 'err', text: String(json?.error || 'সংরক্ষণ ব্যর্থ হয়েছে।') });
      } else {
        setNotice({ type: 'ok', text: isEn ? 'BD digital service saved.' : 'বাংলাদেশ ডিজিটাল সেবা সংরক্ষিত হয়েছে।' });
        resetForm();
        await loadServices();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (svc: PortalBdService, patch: Record<string, unknown>) => {
    if (!idToken || !canWrite) return;
    const res = await fetch(`/api/admin/portal/bd-services/${encodeURIComponent(svc.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify(patch)
    });
    if (res.ok) await loadServices();
  };

  const handleDelete = async (svc: PortalBdService) => {
    if (!idToken || !canWrite) return;
    const res = await fetch(`/api/admin/portal/bd-services/${encodeURIComponent(svc.id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` }
    });
    if (res.ok) {
      setNotice({ type: 'ok', text: isEn ? 'Service deleted.' : 'সেবাটি মুছে ফেলা হয়েছে।' });
      await loadServices();
    }
  };

  const filtered = services.filter(s => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.titleBn.toLowerCase().includes(q) ||
      s.titleEn.toLowerCase().includes(q) ||
      s.officialPortalDomain.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#0284C7]" />
              <span>{isEn ? `Bangladesh Digital Services Manager (${services.length})` : `বাংলাদেশ ডিজিটাল সেবা ম্যানেজার (${services.length})`}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isEn
                ? 'Maintain verified .gov.bd and official institution links, required documents, official fee notes, and helplines.'
                : 'সরকারি ও অনুমোদিত সেবার অফিসিয়াল পোর্টাল লিংক, প্রয়োজনীয় কাগজপত্র, সরকারি ফি ও হেল্পলাইন হালনাগাদ করুন।'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadServices}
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
                <span>{isEn ? 'Add BD Service' : 'নতুন সেবা যোগ'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="relative border-t border-slate-100 pt-3 dark:border-slate-800">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-5.5" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isEn ? 'Search service title or .gov.bd domain...' : 'সেবা বা অফিসিয়াল ডোমেইন খুঁজুন...'}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        {notice && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
              notice.type === 'ok'
                ? 'border-sky-200 bg-sky-50 text-[#0B2545]'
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
              {editingId ? (isEn ? 'Edit Digital Service' : 'ডিজিটাল সেবা সম্পাদনা') : isEn ? 'Add Digital Service' : 'নতুন ডিজিটাল সেবা'}
            </h3>
            <button type="button" onClick={resetForm} className="font-bold text-[#DC2626] hover:underline">
              {isEn ? 'Cancel' : 'বাতিল'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input required value={titleBn} onChange={e => setTitleBn(e.target.value)} placeholder="সেবার শিরোনাম (বাংলা) *" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input required value={titleEn} onChange={e => setTitleEn(e.target.value)} placeholder="Service Title (English) *" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={authorityNameBn} onChange={e => setAuthorityNameBn(e.target.value)} placeholder="কর্তৃপক্ষ / সংস্থা (বাংলা)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={authorityNameEn} onChange={e => setAuthorityNameEn(e.target.value)} placeholder="Issuing Authority (English)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <select value={category} onChange={e => setCategory(e.target.value)} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
              {BD_SERVICE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required value={officialPortalUrl} onChange={e => setOfficialPortalUrl(e.target.value)} placeholder="Official Portal URL (https://...) *" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950" />
            <input value={feeSummaryBn} onChange={e => setFeeSummaryBn(e.target.value)} placeholder="সরকারি ফি তথ্য (বাংলা)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={feeSummaryEn} onChange={e => setFeeSummaryEn(e.target.value)} placeholder="Fee Summary (English)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={processingTimeBn} onChange={e => setProcessingTimeBn(e.target.value)} placeholder="সময়সীমা (বাংলা)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <input value={helpline} onChange={e => setHelpline(e.target.value)} placeholder="Helpline (e.g. 105, 16122)" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950" />
            <textarea value={summaryBn} onChange={e => setSummaryBn(e.target.value)} placeholder="সংক্ষিপ্ত সারমর্ম (বাংলা)" rows={2} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <textarea value={summaryEn} onChange={e => setSummaryEn(e.target.value)} placeholder="Summary (English)" rows={2} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <textarea value={requiredDocsText} onChange={e => setRequiredDocsText(e.target.value)} placeholder="Required Documents (one per line)" rows={3} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            <textarea value={stepsText} onChange={e => setStepsText(e.target.value)} placeholder="Step-by-step Instructions (one per line)" rows={3} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div className="flex flex-wrap gap-4 font-bold">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} /> Featured</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} /> Published Live</label>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="rounded-xl bg-[#0B2545] px-5 py-2.5 font-extrabold text-white hover:bg-[#0284C7]">
              {saving ? 'Saving...' : editingId ? 'Update Service' : 'Save Service'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <tr>
              <th className="py-3 px-4">{isEn ? 'Service Title & Authority' : 'সেবা ও কর্তৃপক্ষ'}</th>
              <th className="py-3 px-4">{isEn ? 'Official Domain' : 'অফিসিয়াল পোর্টাল'}</th>
              <th className="py-3 px-4">{isEn ? 'Status' : 'অবস্থা'}</th>
              <th className="py-3 px-4 text-right">{isEn ? 'Actions' : 'পদক্ষেপ'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map(svc => (
              <tr key={svc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/60">
                <td className="py-3 px-4">
                  <div className="font-bold text-[#0B2545] dark:text-white">{isEn ? svc.titleEn : svc.titleBn}</div>
                  <div className="text-[11px] text-slate-500">
                    {isEn ? svc.authorityNameEn : svc.authorityNameBn} · {svc.category}
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-[11px]">
                  <a href={svc.officialPortalUrl} target="_blank" rel="noopener noreferrer" className="text-[#0284C7] hover:underline inline-flex items-center gap-1">
                    <span>{svc.officialPortalDomain}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  {svc.helpline && <div className="text-[10px] text-slate-500">Helpline: {svc.helpline}</div>}
                </td>
                <td className="py-3 px-4 space-x-1">
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => handleQuickPatch(svc, { isPublished: !svc.isPublished })}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      svc.isPublished ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {svc.isPublished ? 'Live' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => handleQuickPatch(svc, { isFeatured: !svc.isFeatured })}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      svc.isFeatured ? 'bg-[#0284C7] text-white' : 'bg-slate-100 text-slate-600'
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
                        onClick={() => openEdit(svc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-[#0B2545] dark:border-slate-700 dark:text-slate-200"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>{isEn ? 'Edit' : 'এডিট'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(svc)}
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
