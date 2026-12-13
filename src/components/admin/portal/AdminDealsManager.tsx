/**
 * @license
 * Akhanei (এখানেই) — Admin Deals, Affiliate Disclosure & Merchant Manager Console
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Tag,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Search,
  Store,
  RefreshCw,
  Download
} from 'lucide-react';
import type { PortalDeal, PortalDealMerchant, DealAvailabilityStatus } from '../../../types/portal';
import { normalizeExternalUrl } from '../../../utils/media';

interface AdminDealsManagerProps {
  idToken: string | null;
  language: 'bn' | 'en';
  canWrite: boolean;
}

const DEAL_CATEGORIES = ['electronics', 'software', 'fashion', 'courses', 'gadgets', 'home_living'];

export const AdminDealsManager: React.FC<AdminDealsManagerProps> = ({ idToken, language, canWrite }) => {
  const isEn = language === 'en';
  const [deals, setDeals] = useState<PortalDeal[]>([]);
  const [merchants, setMerchants] = useState<PortalDealMerchant[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'sponsored' | 'expired'>('all');
  const [activeSubTab, setActiveSubTab] = useState<'deals' | 'merchants'>('deals');

  // Deal form state
  const [showDealForm, setShowDealForm] = useState(false);
  const [editingDealId, setEditingDealId] = useState<string | null>(null);
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [category, setCategory] = useState('electronics');
  const [originalPriceBdt, setOriginalPriceBdt] = useState('');
  const [currentPriceBdt, setCurrentPriceBdt] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [merchantId, setMerchantId] = useState('merch_akhanei_official');
  const [officialUrl, setOfficialUrl] = useState('');
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('/assets/images/new_smart_gadgets_1794510851912.jpg');
  const [expiresAt, setExpiresAt] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<DealAvailabilityStatus>('in_stock');
  const [isAffiliate, setIsAffiliate] = useState(false);
  const [isSponsored, setIsSponsored] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  // Merchant form state
  const [showMerchantForm, setShowMerchantForm] = useState(false);
  const [mNameBn, setMNameBn] = useState('');
  const [mNameEn, setMNameEn] = useState('');
  const [mWebsiteUrl, setMWebsiteUrl] = useState('');
  const [mDescBn, setMDescBn] = useState('');
  const [mDescEn, setMDescEn] = useState('');
  const [mIsAffiliate, setMIsAffiliate] = useState(false);
  const [mDisclosureBn, setMDisclosureBn] = useState('');
  const [mDisclosureEn, setMDisclosureEn] = useState('');

  const loadDeals = useCallback(async () => {
    if (!idToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/portal/deals', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setDeals(Array.isArray(json.deals) ? json.deals : []);
        setMerchants(Array.isArray(json.merchants) ? json.merchants : []);
      } else {
        setNotice({ type: 'err', text: String(json?.error || 'Failed to load deals.') });
      }
    } catch {
      setNotice({ type: 'err', text: isEn ? 'Network error loading deals.' : 'নেটওয়ার্ক ত্রুটি।' });
    } finally {
      setLoading(false);
    }
  }, [idToken, isEn]);

  useEffect(() => {
    loadDeals();
  }, [loadDeals]);

  const resetDealForm = () => {
    setEditingDealId(null);
    setTitleBn('');
    setTitleEn('');
    setDescriptionBn('');
    setDescriptionEn('');
    setCategory('electronics');
    setOriginalPriceBdt('');
    setCurrentPriceBdt('');
    setCouponCode('');
    setMerchantId(merchants[0]?.id || 'merch_akhanei_official');
    setOfficialUrl('');
    setAffiliateUrl('');
    setImageUrl('/assets/images/new_smart_gadgets_1794510851912.jpg');
    setExpiresAt('');
    setAvailabilityStatus('in_stock');
    setIsAffiliate(false);
    setIsSponsored(false);
    setIsFeatured(false);
    setIsTrending(false);
    setIsPublished(true);
    setShowDealForm(false);
  };

  const openEditDeal = (d: PortalDeal) => {
    setEditingDealId(d.id);
    setTitleBn(d.titleBn);
    setTitleEn(d.titleEn);
    setDescriptionBn(d.descriptionBn);
    setDescriptionEn(d.descriptionEn);
    setCategory(d.category);
    setOriginalPriceBdt(String(Math.round(d.originalPricePaisa / 100)));
    setCurrentPriceBdt(String(Math.round(d.currentPricePaisa / 100)));
    setCouponCode(d.couponCode || '');
    setMerchantId(d.merchantId);
    setOfficialUrl(d.officialUrl);
    setAffiliateUrl(d.affiliateUrl || '');
    setImageUrl(d.imageUrl);
    setExpiresAt(d.expiresAt ? d.expiresAt.slice(0, 10) : '');
    setAvailabilityStatus(d.availabilityStatus);
    setIsAffiliate(d.isAffiliate);
    setIsSponsored(d.isSponsored);
    setIsFeatured(d.isFeatured);
    setIsTrending(d.isTrending);
    setIsPublished(d.isPublished);
    setShowDealForm(true);
  };

  const handleSaveDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !canWrite) return;
    setSaving(true);
    setNotice(null);
    const chosenMerchant = merchants.find(m => m.id === merchantId);
    const payload = {
      titleBn,
      titleEn,
      descriptionBn: descriptionBn || titleBn,
      descriptionEn: descriptionEn || titleEn,
      category,
      originalPricePaisa: Math.round(Number(originalPriceBdt) * 100),
      currentPricePaisa: Math.round(Number(currentPriceBdt) * 100),
      couponCode: couponCode.trim() || null,
      merchantId,
      merchantName: chosenMerchant ? (isEn ? chosenMerchant.nameEn : chosenMerchant.nameBn) : 'এখানেই অফিসিয়াল স্টোর',
      officialUrl,
      affiliateUrl: affiliateUrl.trim() || null,
      imageUrl,
      expiresAt: expiresAt.trim() ? `${expiresAt.trim()}T23:59:59Z` : null,
      availabilityStatus,
      isAffiliate,
      isSponsored,
      isFeatured,
      isTrending,
      isPublished
    };

    try {
      const endpoint = editingDealId
        ? `/api/admin/portal/deals/${encodeURIComponent(editingDealId)}`
        : '/api/admin/portal/deals';
      const res = await fetch(endpoint, {
        method: editingDealId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: 'err', text: String(json?.error || 'সংরক্ষণ ব্যর্থ হয়েছে।') });
      } else {
        setNotice({
          type: 'ok',
          text: editingDealId
            ? isEn ? 'Deal updated successfully.' : 'ডিলটি সফলভাবে হালনাগাদ হয়েছে।'
            : isEn ? 'New deal published.' : 'নতুন ডিল সংরক্ষিত হয়েছে।'
        });
        resetDealForm();
        await loadDeals();
      }
    } catch {
      setNotice({ type: 'err', text: isEn ? 'Server connection failed.' : 'সার্ভারের সাথে সংযোগ ব্যর্থ।' });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatchDeal = async (deal: PortalDeal, patch: Record<string, unknown>) => {
    if (!idToken || !canWrite) return;
    try {
      const res = await fetch(`/api/admin/portal/deals/${encodeURIComponent(deal.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(patch)
      });
      if (res.ok) {
        await loadDeals();
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteDeal = async (deal: PortalDeal) => {
    if (!idToken || !canWrite) return;
    try {
      const res = await fetch(`/api/admin/portal/deals/${encodeURIComponent(deal.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` }
      });
      if (res.ok) {
        setNotice({ type: 'ok', text: isEn ? 'Deal removed.' : 'ডিল মুছে ফেলা হয়েছে।' });
        await loadDeals();
      }
    } catch {
      // ignore
    }
  };

  const handleCreateMerchant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !canWrite) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/portal/merchants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({
          nameBn: mNameBn,
          nameEn: mNameEn,
          websiteUrl: mWebsiteUrl,
          descriptionBn: mDescBn || mNameBn,
          descriptionEn: mDescEn || mNameEn,
          isVerified: true,
          isAffiliatePartner: mIsAffiliate,
          disclosureNoteBn: mDisclosureBn,
          disclosureNoteEn: mDisclosureEn
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: 'err', text: String(json?.error || 'মার্চেন্ট যোগ ব্যর্থ হয়েছে।') });
      } else {
        setNotice({ type: 'ok', text: isEn ? 'Merchant created.' : 'নতুন মার্চেন্ট যোগ হয়েছে।' });
        setMNameBn('');
        setMNameEn('');
        setMWebsiteUrl('');
        setMDescBn('');
        setMDescEn('');
        setMDisclosureBn('');
        setMDisclosureEn('');
        setShowMerchantForm(false);
        await loadDeals();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportDealsCsv = () => {
    const bom = '\uFEFF';
    const lines = [
      ['ID', 'Title (EN)', 'Merchant', 'Original BDT', 'Current BDT', 'Discount %', 'Coupon', 'Affiliate', 'Sponsored', 'Status', 'Published'].join(','),
      ...deals.map(d =>
        [
          d.id,
          `"${d.titleEn.replace(/"/g, '""')}"`,
          `"${d.merchantName.replace(/"/g, '""')}"`,
          Math.round(d.originalPricePaisa / 100),
          Math.round(d.currentPricePaisa / 100),
          d.discountPercent,
          d.couponCode || '',
          d.isAffiliate ? 'Yes' : 'No',
          d.isSponsored ? 'Yes' : 'No',
          d.availabilityStatus,
          d.isPublished ? 'Live' : 'Hidden'
        ].join(',')
      )
    ];
    const blob = new Blob([bom + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akhanei-deals-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredDeals = deals.filter(d => {
    if (statusFilter === 'published' && !d.isPublished) return false;
    if (statusFilter === 'sponsored' && !d.isSponsored) return false;
    if (statusFilter === 'expired' && !d.isExpired) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        d.titleBn.toLowerCase().includes(q) ||
        d.titleEn.toLowerCase().includes(q) ||
        d.merchantName.toLowerCase().includes(q) ||
        (d.couponCode || '').toLowerCase().includes(q)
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
              <Tag className="h-5 w-5 text-[#0284C7]" />
              <span>{isEn ? 'Deals, Affiliate & Merchant Directory Manager' : 'ডিলস, কুপন, অ্যাফিলিয়েট ও মার্চেন্ট ম্যানেজার'}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {isEn
                ? 'Verify prices strictly from original/current amounts, enforce affiliate disclosures, and manage expiry dates.'
                : 'আসল ও বর্তমান মূল্যের সঠিক ছাড় যাচাই, অ্যাফিলিয়েট ডিসক্লোজার ও মেয়াদ নিয়ন্ত্রণ করুন।'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadDeals}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#0B2545] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Refresh' : 'রিফ্রেশ'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportDealsCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <Download className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>CSV</span>
            </button>
            {canWrite && activeSubTab === 'deals' && (
              <button
                type="button"
                onClick={() => {
                  resetDealForm();
                  setShowDealForm(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#0B2545]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isEn ? 'Add Verified Deal' : 'নতুন ডিল যোগ'}</span>
              </button>
            )}
            {canWrite && activeSubTab === 'merchants' && (
              <button
                type="button"
                onClick={() => setShowMerchantForm(prev => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#0B2545]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isEn ? 'Add Merchant' : 'নতুন মার্চেন্ট'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab('deals')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeSubTab === 'deals'
                  ? 'bg-[#0B2545] text-white dark:bg-[#0284C7]'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {isEn ? `Deals (${deals.length})` : `সকল ডিলস (${deals.length})`}
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('merchants')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'merchants'
                  ? 'bg-[#0B2545] text-white dark:bg-[#0284C7]'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>{isEn ? `Merchants (${merchants.length})` : `মার্চেন্ট (${merchants.length})`}</span>
            </button>
          </div>

          {activeSubTab === 'deals' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={isEn ? 'Search title, merchant, coupon...' : 'শিরোনাম, মার্চেন্ট বা কুপন খুঁজুন...'}
                  className="rounded-xl border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="all">{isEn ? 'All Deals' : 'সব ডিল'}</option>
                <option value="published">{isEn ? 'Published' : 'প্রকাশিত'}</option>
                <option value="sponsored">{isEn ? 'Sponsored / Affiliate' : 'স্পনসরড'}</option>
                <option value="expired">{isEn ? 'Expired' : 'মেয়াদোত্তীর্ণ'}</option>
              </select>
            </div>
          )}
        </div>

        {notice && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
              notice.type === 'ok'
                ? 'border-sky-200 bg-sky-50 text-[#0B2545] dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-200'
                : 'border-red-200 bg-red-50 text-[#DC2626] dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {/* Deal Create / Edit Drawer Form */}
      {showDealForm && canWrite && activeSubTab === 'deals' && (
        <form
          onSubmit={handleSaveDeal}
          className="rounded-2xl border border-[#0284C7] bg-white p-5 shadow-md dark:bg-slate-900 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {editingDealId ? (isEn ? 'Edit Deal' : 'ডিল সম্পাদনা') : isEn ? 'Publish Verified Deal' : 'নতুন ডিল প্রকাশ করুন'}
            </h3>
            <button type="button" onClick={resetDealForm} className="text-xs font-bold text-[#DC2626] hover:underline">
              {isEn ? 'Cancel' : 'বাতিল'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <input
              required
              value={titleBn}
              onChange={e => setTitleBn(e.target.value)}
              placeholder="ডিল শিরোনাম (বাংলা) *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              value={titleEn}
              onChange={e => setTitleEn(e.target.value)}
              placeholder="Deal Title (English) *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              value={descriptionBn}
              onChange={e => setDescriptionBn(e.target.value)}
              placeholder="সংক্ষিপ্ত বিবরণ (বাংলা)"
              rows={2}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              value={descriptionEn}
              onChange={e => setDescriptionEn(e.target.value)}
              placeholder="Summary description (English)"
              rows={2}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            >
              {DEAL_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={merchantId}
              onChange={e => setMerchantId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            >
              {merchants.map(m => (
                <option key={m.id} value={m.id}>
                  {m.nameEn} ({m.nameBn})
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              min="1"
              value={originalPriceBdt}
              onChange={e => setOriginalPriceBdt(e.target.value)}
              placeholder="Original Price (BDT) *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              type="number"
              min="0"
              value={currentPriceBdt}
              onChange={e => setCurrentPriceBdt(e.target.value)}
              placeholder="Current Verified Price (BDT) *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              value={officialUrl}
              onChange={e => setOfficialUrl(e.target.value)}
              placeholder="Official Product URL (https:// or /...) *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={affiliateUrl}
              onChange={e => setAffiliateUrl(e.target.value)}
              placeholder="Verified Affiliate URL (optional)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={couponCode}
              onChange={e => setCouponCode(e.target.value)}
              placeholder="Coupon Code (optional)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono uppercase dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="date"
              value={expiresAt}
              onChange={e => setExpiresAt(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="Product Image Path (/assets/images/...)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            <select
              value={availabilityStatus}
              onChange={e => setAvailabilityStatus(e.target.value as DealAvailabilityStatus)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="in_stock">in_stock</option>
              <option value="limited_stock">limited_stock</option>
              <option value="out_of_stock">out_of_stock</option>
              <option value="expired">expired</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-bold">
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isAffiliate} onChange={e => setIsAffiliate(e.target.checked)} />
              <span>Affiliate Disclosed</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isSponsored} onChange={e => setIsSponsored(e.target.checked)} />
              <span>Sponsored Placement</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} />
              <span>Featured</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isTrending} onChange={e => setIsTrending(e.target.checked)} />
              <span>Trending</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} />
              <span>Published Live</span>
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingDealId ? 'Update Deal' : 'Save Deal'}
            </button>
          </div>
        </form>
      )}

      {/* Merchant Create Form */}
      {showMerchantForm && canWrite && activeSubTab === 'merchants' && (
        <form
          onSubmit={handleCreateMerchant}
          className="rounded-2xl border border-[#0284C7] bg-white p-5 shadow-md dark:bg-slate-900 space-y-3 text-xs"
        >
          <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
            {isEn ? 'Register Verified Merchant' : 'নতুন যাচাইকৃত মার্চেন্ট যোগ করুন'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              required
              value={mNameBn}
              onChange={e => setMNameBn(e.target.value)}
              placeholder="মার্চেন্ট নাম (বাংলা) *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              value={mNameEn}
              onChange={e => setMNameEn(e.target.value)}
              placeholder="Merchant Name (English) *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              value={mWebsiteUrl}
              onChange={e => setMWebsiteUrl(e.target.value)}
              placeholder="Official Website URL *"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={mDisclosureBn}
              onChange={e => setMDisclosureBn(e.target.value)}
              placeholder="অ্যাফিলিয়েট ডিসক্লোজার নোট (বাংলা)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={mDisclosureEn}
              onChange={e => setMDisclosureEn(e.target.value)}
              placeholder="Affiliate disclosure note (English)"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <label className="inline-flex items-center gap-2 font-bold">
              <input type="checkbox" checked={mIsAffiliate} onChange={e => setMIsAffiliate(e.target.checked)} />
              <span>Affiliate Partner Program</span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowMerchantForm(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0B2545] px-4 py-2 font-extrabold text-white hover:bg-[#0284C7]"
            >
              Create Merchant
            </button>
          </div>
        </form>
      )}

      {/* Deals Table */}
      {activeSubTab === 'deals' && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="py-3 px-4">{isEn ? 'Deal & Merchant' : 'ডিল ও মার্চেন্ট'}</th>
                <th className="py-3 px-4">{isEn ? 'Price / Discount' : 'মূল্য / ছাড়'}</th>
                <th className="py-3 px-4">{isEn ? 'Tags & Status' : 'ট্যাগ ও অবস্থা'}</th>
                <th className="py-3 px-4">{isEn ? 'Flags' : 'ফ্ল্যাগ'}</th>
                <th className="py-3 px-4 text-right">{isEn ? 'Actions' : 'পদক্ষেপ'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDeals.map(deal => (
                <tr key={deal.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/60">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0B2545] dark:text-white">{isEn ? deal.titleEn : deal.titleBn}</div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{deal.merchantName}</span>
                      <span>·</span>
                      <span className="font-mono">{deal.category}</span>
                      <a
                        href={deal.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[#0284C7] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums">
                    <div className="font-extrabold text-[#0B2545] dark:text-white">
                      ৳{Math.round(deal.currentPricePaisa / 100).toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      <span className="line-through">৳{Math.round(deal.originalPricePaisa / 100).toLocaleString()}</span>{' '}
                      <span className="font-bold text-[#0284C7]">-{deal.discountPercent}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 space-y-1">
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          deal.isExpired
                            ? 'bg-red-100 text-[#DC2626]'
                            : 'bg-sky-100 text-[#0284C7] dark:bg-sky-950 dark:text-sky-300'
                        }`}
                      >
                        {deal.availabilityStatus}
                      </span>
                      {deal.couponCode && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                          {deal.couponCode}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {deal.expiresAt ? `Exp: ${deal.expiresAt.slice(0, 10)}` : 'No expiry'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => handleQuickPatchDeal(deal, { isPublished: !deal.isPublished })}
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          deal.isPublished ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {deal.isPublished ? 'Live' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => handleQuickPatchDeal(deal, { isFeatured: !deal.isFeatured })}
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          deal.isFeatured ? 'bg-[#0284C7] text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Featured
                      </button>
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => handleQuickPatchDeal(deal, { isSponsored: !deal.isSponsored })}
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          deal.isSponsored ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Sponsored
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    {canWrite && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditDeal(deal)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:text-slate-200"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>{isEn ? 'Edit' : 'এডিট'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDeal(deal)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-[#DC2626] hover:bg-red-100"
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
      )}

      {/* Merchants Table */}
      {activeSubTab === 'merchants' && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="py-3 px-4">{isEn ? 'Merchant' : 'মার্চেন্ট'}</th>
                <th className="py-3 px-4">{isEn ? 'Verified / Affiliate' : 'ভেরিফায়েড / অ্যাফিলিয়েট'}</th>
                <th className="py-3 px-4">{isEn ? 'Active Deals' : 'সক্রিয় ডিল'}</th>
                <th className="py-3 px-4">{isEn ? 'Website' : 'ওয়েবসাইট'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {merchants.map(m => (
                <tr key={m.id}>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0B2545] dark:text-white">{isEn ? m.nameEn : m.nameBn}</div>
                    <div className="text-[11px] text-slate-500">{isEn ? m.disclosureNoteEn : m.disclosureNoteBn}</div>
                  </td>
                  <td className="py-3 px-4 space-x-1.5">
                    <span className="inline-flex items-center gap-1 rounded bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-[#0284C7]">
                      {m.isVerified ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {m.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                    {m.isAffiliatePartner && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        Affiliate Partner
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">{m.activeDealsCount || 0}</td>
                  <td className="py-3 px-4 font-mono text-[11px]">
                    <a
                      href={normalizeExternalUrl(m.websiteUrl) || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0284C7] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{m.websiteUrl}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
