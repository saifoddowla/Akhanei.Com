/**
 * @license
 * Akhanei (এখানেই) — Dedicated Buy / Sell / New / Used Hub View
 * মেনুবারের নতুন, পুরাতন, ক্রয়, বিক্রয় বাটনের অধীনে সাজানো কন্টেন্ট ও পণ্য হাব
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DigitalProduct } from '../../types';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { DigitalProductCard } from './DigitalProductCard';
import { ShareContentButton } from '../common/ShareContentButton';
import { Pagination } from '../common/Pagination';
import {
  Sparkles,
  Tag,
  ShoppingCart,
  Store,
  PlusCircle,
  Building2,
  Repeat,
  ArrowRight,
  MapPin,
  Search,
  ShieldCheck,
  CheckCircle2,
  Eye
} from 'lucide-react';

export type HubMode = 'hub_new' | 'hub_used' | 'hub_buy' | 'hub_sell';

interface BuySellConditionHubProps {
  mode: HubMode;
  onSelectProduct: (product: DigitalProduct) => void;
  onOpenPostAd: () => void;
  onOpenPostRental: () => void;
}

export const BuySellConditionHub: React.FC<BuySellConditionHubProps> = ({
  mode,
  onSelectProduct,
  onOpenPostAd,
  onOpenPostRental
}) => {
  const {
    language,
    setCurrentView,
    products,
    classifiedAds,
    rentals,
    openListing,
    addToCart
  } = useApp();
  const isEn = language === 'en';

  const [query, setQuery] = useState('');
  const [buyTab, setBuyTab] = useState<'all' | 'digital_new' | 'classifieds' | 'rentals'>('all');
  const [newTab, setNewTab] = useState<'all' | 'store' | 'classified_new'>('all');
  const [usedCategory, setUsedCategory] = useState<string>('all');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 9;

  const qLower = query.trim().toLowerCase();

  // Live datasets
  const newStoreProducts = useMemo(() => {
    return products.filter(p => {
      if (qLower) {
        return (
          p.title.toLowerCase().includes(qLower) ||
          p.description.toLowerCase().includes(qLower) ||
          p.vendorName.toLowerCase().includes(qLower)
        );
      }
      return true;
    });
  }, [products, qLower]);

  const approvedNewClassifieds = useMemo(() => {
    return classifiedAds.filter(a => {
      if (a.status !== 'approved' || a.isPublished === false) return false;
      const isNew = a.listingType === 'NEW_PRODUCT' || a.condition === 'new';
      if (!isNew) return false;
      if (!qLower) return true;
      return (
        a.title.toLowerCase().includes(qLower) ||
        a.description.toLowerCase().includes(qLower) ||
        a.district.toLowerCase().includes(qLower)
      );
    });
  }, [classifiedAds, qLower]);

  const approvedUsedClassifieds = useMemo(() => {
    return classifiedAds.filter(a => {
      if (a.status !== 'approved' || a.isPublished === false) return false;
      const isUsed =
        a.listingType === 'USED_PRODUCT' ||
        (a.condition !== 'new' && Boolean(a.condition));
      if (!isUsed) return false;
      if (usedCategory !== 'all' && a.category !== usedCategory) return false;
      if (!qLower) return true;
      return (
        a.title.toLowerCase().includes(qLower) ||
        a.description.toLowerCase().includes(qLower) ||
        a.district.toLowerCase().includes(qLower) ||
        (a.brand || '').toLowerCase().includes(qLower)
      );
    });
  }, [classifiedAds, usedCategory, qLower]);

  const approvedAllClassifieds = useMemo(() => {
    return classifiedAds.filter(a => {
      if (a.status !== 'approved' || a.isPublished === false) return false;
      if (!qLower) return true;
      return (
        a.title.toLowerCase().includes(qLower) ||
        a.description.toLowerCase().includes(qLower) ||
        a.district.toLowerCase().includes(qLower)
      );
    });
  }, [classifiedAds, qLower]);

  const activeRentals = useMemo(() => {
    return rentals.filter(r => {
      if (r.status !== 'approved' || !r.isPublished) return false;
      if (!qLower) return true;
      return (
        r.title.toLowerCase().includes(qLower) ||
        r.description.toLowerCase().includes(qLower) ||
        r.district.toLowerCase().includes(qLower)
      );
    });
  }, [rentals, qLower]);

  const HUB_META: Record<
    HubMode,
    { badge: string; title: string; subtitle: string; gradient: string; accentBorder: string }
  > = {
    hub_new: {
      badge: isEn ? 'New Products & Brand Collection' : 'নতুন পণ্য ও ব্র্যান্ড কালেকশন',
      title: isEn
        ? 'New Products — Brand Gadgets, Official Store & New Listings'
        : 'নতুন পণ্য — ব্র্যান্ড গ্যাজেট, অফিসিয়াল স্টোর ও নতুন বিজ্ঞাপন',
      subtitle: isEn
        ? '100% brand-new, sealed, official-warranty goods and digital downloads in one hub.'
        : '১০০% নতুন, সিলপ্যাক, অফিসিয়াল ওয়ারেন্টিযুক্ত পণ্য এবং নতুন ডিজিটাল প্রোডাক্ট এক জায়গায়।',
      gradient: 'from-blue-50 via-white to-orange-50/50 dark:from-slate-900 dark:to-slate-900',
      accentBorder: 'border-blue-300 dark:border-blue-800'
    },
    hub_used: {
      badge: isEn ? 'Pre-Owned & Used Goods Hub' : 'ব্যবহৃত ও পুরাতন পণ্য হাব',
      title: isEn
        ? 'Used & Pre-Owned Goods — Direct from Verified Owners'
        : 'পুরাতন ও ব্যবহৃত পণ্য — সরাসরি মালিকের কাছ থেকে',
      subtitle: isEn
        ? 'Buy verified reconditioned cars, bikes, laptops, smartphones, furniture & land across 64 districts.'
        : '৬৪ জেলার যাচাইকৃত রিকন্ডিশন্ড গাড়ি, বাইক, ল্যাপটপ, আইফোন, ফার্নিচার ও জমি সাশ্রয়ী দামে কিনুন।',
      gradient: 'from-amber-50 via-white to-orange-50/50 dark:from-slate-900 dark:to-slate-900',
      accentBorder: 'border-orange-300 dark:border-orange-800'
    },
    hub_buy: {
      badge: isEn ? 'Unified Buy Hub' : 'ইউনিফাইড ক্রয় কেন্দ্র (Buy Hub)',
      title: isEn
        ? 'Buy — Verified Goods, Digital Scripts & Rental Items'
        : 'ক্রয় — যাচাইকৃত পণ্য, ডিজিটাল স্ক্রিপ্ট ও ভাড়া আইটেম কিনুন',
      subtitle: isEn
        ? 'Order new items, used deals, instant digital downloads or rentals directly via cart or owner contact.'
        : 'নতুন পণ্য, পুরাতন পণ্য, তাৎক্ষণিক ডিজিটাল ডাউনলোড ও ভাড়া সার্ভিস সরাসরি কার্ট বা যোগাযোগ করে ক্রয় করুন।',
      gradient: 'from-sky-50 via-white to-blue-50/60 dark:from-slate-900 dark:to-slate-900',
      accentBorder: 'border-blue-300 dark:border-blue-800'
    },
    hub_sell: {
      badge: isEn ? 'Merchant & Seller Hub (Sell Hub)' : 'উদ্যোক্তা ও বিক্রেতা বিক্রয় কেন্দ্র (Sell Hub)',
      title: isEn
        ? 'Sell — Post Free Ads, Rent Items or Launch a Vendor Store'
        : 'বিক্রয় — ফ্রি বিজ্ঞাপন দিন, ভাড়া দিন বা ভেন্ডর স্টোর চালু করুন',
      subtitle: isEn
        ? 'Publish new/used items or rentals for free, or earn through reselling and your vendor portal.'
        : 'আপনার নতুন/পুরাতন পণ্য বা ভাড়ার আইটেম বিনামূল্যে প্রকাশ করুন অথবা রিসেলিং ও ভেন্ডর প্যানেল থেকে আয় করুন।',
      gradient: 'from-orange-50 via-white to-amber-50/50 dark:from-slate-900 dark:to-slate-900',
      accentBorder: 'border-orange-300 dark:border-orange-800'
    }
  };

  const meta = HUB_META[mode];

  const handleModeSwitch = (target: HubMode) => {
    setPage(1);
    setQuery('');
    setUsedCategory('all');
    setCurrentView(target);
  };

  const paginatedUsed = approvedUsedClassifieds.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-6">
      {/* Highlighted Mode Switcher Pills + Hero Banner */}
      <div className={`rounded-2xl border-2 ${meta.accentBorder} bg-gradient-to-br ${meta.gradient} p-5 sm:p-6 shadow-sm space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'hub_new' as const, label: isEn ? 'New' : 'নতুন', icon: Sparkles, activeCls: 'bg-blue-700 text-white shadow' },
              { id: 'hub_used' as const, label: isEn ? 'Used' : 'পুরাতন', icon: Tag, activeCls: 'bg-amber-600 text-white shadow' },
              { id: 'hub_buy' as const, label: isEn ? 'Buy' : 'ক্রয়', icon: ShoppingCart, activeCls: 'bg-sky-700 text-white shadow' },
              { id: 'hub_sell' as const, label: isEn ? 'Sell' : 'বিক্রয়', icon: Store, activeCls: 'bg-orange-600 text-white shadow' }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeSwitch(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-all ${
                    isActive
                      ? tab.activeCls
                      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={isEn ? 'Search product, model or district...' : 'পণ্য, মডেল বা জেলা খুঁজুন...'}
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-2.5 py-0.5 text-[11px] font-extrabold text-white dark:bg-blue-700">
            <ShieldCheck className="h-3.5 w-3.5" /> {meta.badge}
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {meta.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1 max-w-3xl font-medium">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* MODE 1: নতুন (NEW PRODUCTS HUB) */}
      {mode === 'hub_new' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center gap-2">
            {[
              {
                id: 'all' as const,
                label: isEn
                  ? `All New Items (${newStoreProducts.length + approvedNewClassifieds.length})`
                  : `সকল নতুন আইটেম (${newStoreProducts.length + approvedNewClassifieds.length})`
              },
              {
                id: 'store' as const,
                label: isEn
                  ? `Official & Digital Store (${newStoreProducts.length})`
                  : `অফিসিয়াল ও ডিজিটাল স্টোর (${newStoreProducts.length})`
              },
              {
                id: 'classified_new' as const,
                label: isEn
                  ? `64 Districts New Product Ads (${approvedNewClassifieds.length})`
                  : `৬৪ জেলার নতুন পণ্যের বিজ্ঞাপন (${approvedNewClassifieds.length})`
              }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setNewTab(t.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors ${
                  newTab === t.id
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {(newTab === 'all' || newTab === 'store') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'New Brand Goods & Official Digital Collection' : 'নতুন ব্র্যান্ড পণ্য ও অফিসিয়াল ডিজিটাল কালেকশন'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'new_goods' })}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:underline dark:text-blue-400"
                >
                  {isEn ? 'View Full Store' : 'সম্পূর্ণ স্টোর দেখুন'} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {newStoreProducts.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 space-y-2">
                  <p>{isEn ? 'No store products matched your search.' : 'আপনার অনুসন্ধানে কোনো স্টোর পণ্য পাওয়া যায়নি।'}</p>
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      {isEn ? 'Reset Search' : 'সার্চ রিসেট করুন'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {newStoreProducts.slice(0, newTab === 'store' ? 18 : 6).map(product => (
                    <DigitalProductCard key={product.id} product={product} onSelect={onSelectProduct} />
                  ))}
                </div>
              )}
            </section>
          )}

          {(newTab === 'all' || newTab === 'classified_new') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'New Product Listings (64 Districts)' : 'নতুন পণ্যের বিজ্ঞাপন (৬৪ জেলা)'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('classifieds', { subFilter: 'NEW_PRODUCT', condition: 'new' })}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:underline dark:text-blue-400"
                >
                  {isEn ? 'View All New Ads' : 'সব নতুন বিজ্ঞাপন দেখুন'} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {approvedNewClassifieds.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 space-y-2">
                  <p>{isEn ? 'No matching new product ads found.' : 'বর্তমানে নতুন পণ্যের কোনো অতিরিক্ত বিজ্ঞাপন ম্যাচ করেনি।'}</p>
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      {isEn ? 'Reset Search' : 'সার্চ রিসেট করুন'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {approvedNewClassifieds.map(ad => (
                    <div
                      key={ad.id}
                      onClick={() => openListing('classifieds', ad.slug || ad.id, 'NEW_PRODUCT')}
                      className="cursor-pointer group flex flex-col justify-between rounded-xl border border-blue-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                        <img
                          src={resolveMediaUrl(ad.images?.[0])}
                          alt={ad.title}
                          onError={handleMediaError}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold text-white shadow">
                          {isEn ? 'Brand New' : 'নতুন পণ্য'}
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                        <div>
                          <span className="flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" /> {ad.upazila}, {ad.district}
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 my-1">
                            {ad.title}
                          </h3>
                          <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">{ad.description}</p>
                        </div>
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                          <span className="text-base font-extrabold text-orange-600 tabular-nums">
                            ৳{(ad.pricePaisa / 100).toLocaleString()}
                          </span>
                          <ShareContentButton
                            compact
                            title={ad.title}
                            path={`/classifieds/new-products/${encodeURIComponent(ad.slug || ad.id)}/`}
                            imageUrl={ad.images?.[0]}
                            description={ad.description}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* MODE 2: পুরাতন (USED PRODUCTS HUB) */}
      {mode === 'hub_used' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: 'all',
                  label: isEn
                    ? `All Used (${classifiedAds.filter(a => a.status === 'approved' && a.isPublished !== false && a.condition !== 'new').length})`
                    : `সব পুরাতন (${classifiedAds.filter(a => a.status === 'approved' && a.isPublished !== false && a.condition !== 'new').length})`
                },
                { id: 'used_vehicles', label: isEn ? 'Cars & Bikes' : 'গাড়ি ও বাইক' },
                { id: 'property', label: isEn ? 'Land & Flats' : 'জমি ও ফ্ল্যাট' },
                { id: 'used_electronics', label: isEn ? 'Laptops & Mobiles' : 'ল্যাপটপ ও মোবাইল' },
                { id: 'used_furniture', label: isEn ? 'Furniture' : 'ফার্নিচার' },
                { id: 'used_agriculture', label: isEn ? 'Agri & Machinery' : 'কৃষি ও যন্ত্র' }
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setUsedCategory(cat.id);
                    setPage(1);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                    usedCategory === cat.id
                      ? 'bg-amber-600 text-white shadow'
                      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('classifieds', { subFilter: 'USED_PRODUCT', condition: 'used' })}
              className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              {isEn ? 'Full Filter Page' : 'সম্পূর্ণ ফিল্টার পেজ'} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {paginatedUsed.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 space-y-3">
              <p>{isEn ? 'No used products matched your current filter or search.' : 'নির্বাচিত ক্যাটাগরি বা অনুসন্ধানে কোনো পুরাতন পণ্য পাওয়া যায়নি।'}</p>
              {(query || usedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setUsedCategory('all');
                    setPage(1);
                  }}
                  className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                >
                  {isEn ? 'Reset Filters' : 'ফিল্টার রিসেট করুন'}
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedUsed.map(ad => (
                <div
                  key={ad.id}
                  onClick={() => openListing('classifieds', ad.slug || ad.id, 'USED_PRODUCT')}
                  className="cursor-pointer group flex flex-col justify-between rounded-xl border border-amber-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={resolveMediaUrl(ad.images?.[0])}
                      alt={ad.title}
                      onError={handleMediaError}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded bg-amber-600 px-2.5 py-0.5 text-xs font-extrabold text-white shadow">
                      {ad.condition === 'reconditioned'
                        ? isEn ? 'Reconditioned' : 'রিকন্ডিশন্ড'
                        : isEn ? 'Used Item' : 'পুরাতন পণ্য'}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <span className="flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <MapPin className="h-3.5 w-3.5 text-amber-600 shrink-0" /> {ad.upazila}, {ad.district}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 my-1">
                        {ad.title}
                      </h3>
                      <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">{ad.description}</p>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-base font-extrabold text-orange-600 tabular-nums">
                          ৳{(ad.pricePaisa / 100).toLocaleString()}
                        </span>
                        {ad.isNegotiable && (
                          <span className="block text-[11px] font-bold text-blue-700 dark:text-blue-400">
                            {isEn ? 'Negotiable' : 'আলোচনা সাপেক্ষে'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ShareContentButton
                          compact
                          title={ad.title}
                          path={`/classifieds/used-products/${encodeURIComponent(ad.slug || ad.id)}/`}
                          imageUrl={ad.images?.[0]}
                          description={ad.description}
                        />
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            openListing('classifieds', ad.slug || ad.id, 'USED_PRODUCT');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                        >
                          <Eye className="h-3.5 w-3.5" /> {isEn ? 'View' : 'দেখুন'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            currentPage={page}
            totalItems={approvedUsedClassifieds.length}
            itemsPerPage={PAGE_SIZE}
            onPageChange={setPage}
            itemLabel={isEn ? 'Used Items' : 'পুরাতন পণ্য'}
          />
        </div>
      )}

      {/* MODE 3: ক্রয় (UNIFIED BUY HUB) */}
      {mode === 'hub_buy' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all' as const, label: isEn ? 'All Buyable Items' : 'সকল ক্রয়যোগ্য আইটেম' },
              {
                id: 'digital_new' as const,
                label: isEn
                  ? `Cart & Instant Buy (${newStoreProducts.length})`
                  : `কার্টে যোগ ও তাৎক্ষণিক ক্রয় (${newStoreProducts.length})`
              },
              {
                id: 'classifieds' as const,
                label: isEn
                  ? `Buy from New & Used Ads (${approvedAllClassifieds.length})`
                  : `নতুন ও পুরাতন বিজ্ঞাপন থেকে ক্রয় (${approvedAllClassifieds.length})`
              },
              {
                id: 'rentals' as const,
                label: isEn ? `Rent Items (${activeRentals.length})` : `ভাড়া গ্রহণ (${activeRentals.length})`
              }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBuyTab(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors ${
                  buyTab === tab.id
                    ? 'bg-sky-700 text-white shadow'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(buyTab === 'all' || buyTab === 'digital_new') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Buy Direct via Cart & Online Checkout' : 'কার্ট ও অনলাইন পেমেন্টে সরাসরি কিনুন'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'all' })}
                  className="text-xs font-extrabold text-sky-700 hover:underline dark:text-sky-400"
                >
                  {isEn ? 'All Digital & New Products →' : 'সব ডিজিটাল ও নতুন পণ্য →'}
                </button>
              </div>
              {newStoreProducts.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 space-y-2">
                  <p>{isEn ? 'No store products matched your search.' : 'আপনার অনুসন্ধানে কোনো স্টোর পণ্য পাওয়া যায়নি।'}</p>
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="rounded-lg bg-sky-700 px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      {isEn ? 'Reset Search' : 'সার্চ রিসেট করুন'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {newStoreProducts.slice(0, buyTab === 'digital_new' ? 12 : 6).map(product => (
                    <DigitalProductCard key={product.id} product={product} onSelect={onSelectProduct} />
                  ))}
                </div>
              )}
            </section>
          )}

          {(buyTab === 'all' || buyTab === 'classifieds') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Direct Buyer-Seller Deals (New & Used)' : 'সরাসরি ক্রেতা-বিক্রেতা ডিল (পুরাতন ও নতুন পণ্য)'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('classifieds', { subFilter: 'all' })}
                  className="text-xs font-extrabold text-sky-700 hover:underline dark:text-sky-400"
                >
                  {isEn ? 'All Classifieds →' : 'সব বিজ্ঞাপন →'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {approvedAllClassifieds.slice(0, buyTab === 'classifieds' ? 12 : 6).map(ad => (
                  <div
                    key={ad.id}
                    onClick={() =>
                      openListing(
                        'classifieds',
                        ad.slug || ad.id,
                        ad.listingType || (ad.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')
                      )
                    }
                    className="cursor-pointer group rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                      <img
                        src={resolveMediaUrl(ad.images?.[0])}
                        alt={ad.title}
                        onError={handleMediaError}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded bg-slate-900/85 px-2.5 py-0.5 text-xs font-bold text-white">
                        {ad.condition === 'new' ? (isEn ? 'New' : 'নতুন') : (isEn ? 'Used' : 'পুরাতন')}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">{ad.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-sky-600" /> {ad.upazila}, {ad.district}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-base font-extrabold text-orange-600 tabular-nums">
                          ৳{(ad.pricePaisa / 100).toLocaleString()}
                        </span>
                        <ShareContentButton
                          compact
                          title={ad.title}
                          path={`/classifieds/${ad.listingType === 'NEW_PRODUCT' ? 'new-products' : 'used-products'}/${encodeURIComponent(ad.slug || ad.id)}/`}
                          imageUrl={ad.images?.[0]}
                          description={ad.description}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(buyTab === 'all' || buyTab === 'rentals') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Top Items Available for Rent' : 'ভাড়ায় নেওয়ার সেরা তালিকা'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCurrentView('rentals')}
                  className="text-xs font-extrabold text-blue-700 hover:underline dark:text-blue-400"
                >
                  {isEn ? 'View All Rentals →' : 'সব ভাড়া দেখুন →'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {activeRentals.slice(0, buyTab === 'rentals' ? 12 : 3).map(rental => (
                  <div
                    key={rental.id}
                    onClick={() => openListing('rentals', rental.slug || rental.id)}
                    className="cursor-pointer group rounded-xl border border-blue-200 bg-white overflow-hidden shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                      <img
                        src={resolveMediaUrl(rental.images?.[0])}
                        alt={rental.title}
                        onError={handleMediaError}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded bg-blue-700 px-2.5 py-0.5 text-xs font-bold text-white">
                        {rental.subTypeLabel}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                        {rental.title}
                      </h3>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-base font-extrabold text-orange-600 tabular-nums">
                          ৳{(rental.rentAmountPaisa / 100).toLocaleString()}
                        </span>
                        <ShareContentButton
                          compact
                          title={rental.title}
                          path={`/classifieds/rentals/${encodeURIComponent(rental.slug || rental.id)}/`}
                          imageUrl={rental.images?.[0]}
                          description={rental.description}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* MODE 4: বিক্রয় (UNIFIED SELL HUB) */}
      {mode === 'hub_sell' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={onOpenPostAd}
              className="text-left rounded-2xl border-2 border-orange-300 bg-gradient-to-br from-orange-50 to-white p-5 shadow-sm hover:shadow-md transition-all dark:border-orange-800 dark:from-slate-900 dark:to-slate-900 space-y-2"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white">
                <PlusCircle className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Sell with Free Classified Ad' : 'ফ্রি বিজ্ঞাপন দিয়ে বিক্রি করুন'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {isEn
                  ? 'Post new or used cars, phones, laptops, land or furniture free across 64 districts.'
                  : 'নতুন বা পুরাতন গাড়ি, ফোন, ল্যাপটপ, জমি বা ফার্নিচার ৬৪ জেলায় ফ্রি পোস্ট করুন।'}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-700 dark:text-orange-400">
                {isEn ? 'Post Now' : 'এখনই পোস্ট করুন'} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPostRental}
              className="text-left rounded-2xl border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-white p-5 shadow-sm hover:shadow-md transition-all dark:border-blue-800 dark:from-slate-900 dark:to-slate-900 space-y-2"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Earn Regularly by Renting Out' : 'ভাড়া দিয়ে নিয়মিত আয় করুন'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {isEn
                  ? 'List homes, rooms, shops, cars, cameras, websites or livestock for rent.'
                  : 'বাড়ি, রুম, দোকান, গাড়ি, ক্যামেরা, ওয়েবসাইট বা গবাদিপশু ভাড়ার বিজ্ঞাপন দিন।'}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-700 dark:text-blue-400">
                {isEn ? 'Post Rental Ad' : 'ভাড়া বিজ্ঞাপন দিন'} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('vendor_portal')}
              className="text-left rounded-2xl border-2 border-indigo-300 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm hover:shadow-md transition-all dark:border-indigo-800 dark:from-slate-900 dark:to-slate-900 space-y-2"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 text-white">
                <Store className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Vendor Store & Digital Sales' : 'ভেন্ডর স্টোর ও ডিজিটাল বিক্রি'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {isEn
                  ? 'Upload your own brand goods, software or templates for direct sales and payouts.'
                  : 'নিজস্ব ব্র্যান্ড পণ্য, সফটওয়্যার বা টেমপ্লেট আপলোড করে সরাসরি বিক্রি ও পেমেন্ট পান।'}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-700 dark:text-indigo-400">
                {isEn ? 'Open Vendor Portal' : 'ভেন্ডর পোর্টাল খুলুন'} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('affiliate')}
              className="text-left rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm hover:shadow-md transition-all dark:border-amber-800 dark:from-slate-900 dark:to-slate-900 space-y-2"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white">
                <Repeat className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Dropshipping & Reseller Sales' : 'ড্রপশিপিং ও রিসেলিং বিক্রয়'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {isEn
                  ? 'Share and resell our catalog products on social media with zero inventory to earn commissions.'
                  : 'নিজস্ব স্টক ছাড়াই আমাদের পণ্য সোস্যাল মিডিয়ায় শেয়ার ও রিসেল করে কমিশন আয় করুন।'}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 dark:text-amber-400">
                {isEn ? 'Start Reselling' : 'রিসেলিং শুরু করুন'} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>

          {/* Ready-to-Resell & Shareable Active Store Catalog */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {isEn
                    ? `Resell & Shareable Popular Products (${newStoreProducts.filter(p => p.resellAllowed || p.dropshipAllowed).length})`
                    : `রিসেল ও শেয়ারযোগ্য জনপ্রিয় পণ্য (${newStoreProducts.filter(p => p.resellAllowed || p.dropshipAllowed).length}টি)`}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {isEn
                    ? 'Share any product with its title and thumbnail across social media to drive sales.'
                    : 'যেকোনো পণ্যের শিরোনাম ও থাম্বনেইল ছবিসহ সোস্যাল মিডিয়ায় শেয়ার করে বিক্রি করুন।'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentView('classifieds')}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600 hover:underline"
              >
                {isEn ? 'Browse Active Classifieds' : 'বিক্রিত ও চলমান বিজ্ঞাপন দেখুন'} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {newStoreProducts.slice(0, 6).map(product => (
                <div
                  key={product.id}
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
                >
                  <div
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] bg-slate-100 cursor-pointer overflow-hidden"
                  >
                    <img
                      src={resolveMediaUrl(product.coverImage)}
                      alt={product.title}
                      onError={handleMediaError}
                      className="h-full w-full object-cover hover:scale-105 transition-transform"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded bg-blue-700 px-2.5 py-0.5 text-xs font-bold text-white shadow">
                      {product.dropshipAllowed
                        ? isEn ? 'Dropshipping Ready' : 'ড্রপশিপিং চালু'
                        : isEn ? 'Resellable' : 'রিসেলযোগ্য'}
                    </span>
                  </div>
                  <div className="p-4 space-y-3">
                    <h3
                      onClick={() => onSelectProduct(product)}
                      className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-2 cursor-pointer hover:text-blue-700"
                    >
                      {product.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-orange-600 text-base tabular-nums">
                        ৳{((product.discountPricePaisa || product.pricePaisa) / 100).toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-blue-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {isEn ? 'In Stock' : 'রেডি স্টক'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <ShareContentButton
                        title={product.title}
                        path={`/marketplace/?product=${encodeURIComponent(product.slug || product.id)}`}
                        imageUrl={product.coverImage}
                        description={product.description}
                      />
                      <button
                        type="button"
                        onClick={() => addToCart(product, 'personal')}
                        className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                      >
                        {isEn ? 'Add to Cart' : 'কার্টে নিন'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
