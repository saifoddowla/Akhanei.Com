/**
 * @license
 * Akhanei (এখানেই) — Root Application & Orchestrator (V2.0)
 * Vibrant Digital Marketplace, New & Used Goods, Dropshipping, Blood Donor Network, Classifieds & Advertising Platform
 */

import React, { useState, useEffect, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { resolveMediaUrl, handleMediaError } from './utils/media';

// Authentication Modals
import { AuthModal } from './components/auth/AuthModal';
import { StaffLoginModal } from './components/auth/StaffLoginModal';

// Floating Interactive Modules
import { LiveActivityPopup } from './components/common/LiveActivityPopup';
import { DraggableLiveChat } from './components/common/DraggableLiveChat';
import { SeekerConfirmModal } from './components/common/SeekerConfirmModal';
import { CombinedSearchHistoryModal } from './components/common/CombinedSearchHistoryModal';
import { SeoManager } from './components/common/SeoManager';
import { Pagination } from './components/common/Pagination';
import { WatermarkContextMenu } from './components/common/WatermarkContextMenu';
import { ScrollToTopButton } from './components/common/ScrollToTopButton';
import { ShareContentButton } from './components/common/ShareContentButton';

// Marketplace Views
import { HeroSection } from './components/marketplace/HeroSection';
import { CategoryGrid } from './components/marketplace/CategoryGrid';
import { DigitalProductCard } from './components/marketplace/DigitalProductCard';
import { ProductModal } from './components/marketplace/ProductModal';
import { CartDrawer } from './components/marketplace/CartDrawer';
import { CheckoutModal } from './components/marketplace/CheckoutModal';
import { BuySellConditionHub, HubMode } from './components/marketplace/BuySellConditionHub';

// Classifieds, Rentals, Social & Advertising Views
import { ClassifiedsView } from './components/classifieds/ClassifiedsView';
import { PostAdModal } from './components/classifieds/PostAdModal';
import { RentalsView } from './components/rentals/RentalsView';
import { PostRentalModal } from './components/rentals/PostRentalModal';
import { LostFoundView } from './components/lostfound/LostFoundView';
import { PostLostFoundModal } from './components/lostfound/PostLostFoundModal';
import { AdvertisePortal } from './components/advertising/AdvertisePortal';
import { SponsoredAdSlot } from './components/advertising/SponsoredAdSlot';
import { PortalHomeHub } from './components/portal/PortalHomeHub';
import { PortalVerticalLanding } from './components/portal/PortalVerticalLanding';
import { GlobalSearchBar } from './components/portal/GlobalSearchBar';

const LazyBloodDonorsView = React.lazy(() =>
  import('./components/blood/BloodDonorsView').then(m => ({ default: m.BloodDonorsView }))
);

const LazyBusinessDirectoryView = React.lazy(() =>
  import('./components/directory/BusinessDirectoryView').then(m => ({ default: m.BusinessDirectoryView }))
);

const LazyAffiliatePortal = React.lazy(() =>
  import('./components/affiliate/AffiliatePortal').then(m => ({ default: m.AffiliatePortal }))
);

const LazyVendorPortal = React.lazy(() =>
  import('./components/portals/VendorPortal').then(m => ({ default: m.VendorPortal }))
);

const LazyAdminDashboard = React.lazy(() =>
  import('./components/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard }))
);

const LazyUserDashboard = React.lazy(() =>
  import('./components/user/UserDashboard').then(m => ({ default: m.UserDashboard }))
);

const LazyTutorConnectModule = React.lazy(() =>
  import('./tutor-connect/TutorConnectModule').then(m => ({ default: m.TutorConnectModule }))
);

const LazyToolsRouter = React.lazy(() =>
  import('./tools/ToolsRouter').then(m => ({ default: m.ToolsRouter }))
);

const LazyDealsModule = React.lazy(() =>
  import('./components/portal/deals/DealsModule').then(m => ({ default: m.DealsModule }))
);

const LazyAiToolsModule = React.lazy(() =>
  import('./components/portal/ai-tools/AiToolsModule').then(m => ({ default: m.AiToolsModule }))
);

const LazyBdServicesModule = React.lazy(() =>
  import('./components/portal/bd-services/BdServicesModule').then(m => ({ default: m.BdServicesModule }))
);

const LazyGuidesModule = React.lazy(() =>
  import('./components/portal/guides/GuidesModule').then(m => ({ default: m.GuidesModule }))
);

const LazyEducationJobsModule = React.lazy(() =>
  import('./components/portal/EducationJobsModule').then(m => ({ default: m.EducationJobsModule }))
);

import { DigitalProduct } from './types';
import {
  Sparkles,
  ArrowRight,
  Store,
  Repeat,
  Droplets,
  ShieldCheck,
  Building2,
  Tag,
  PlusCircle,
  MapPin,
  SearchCheck,
  Eye,
  EyeOff
} from 'lucide-react';

const MainContent: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    marketplaceCategoryFilter,
    setMarketplaceCategoryFilter,
    isPostAdModalOpen,
    setIsPostAdModalOpen,
    isPostRentalModalOpen,
    setIsPostRentalModalOpen,
    isPostLostFoundModalOpen,
    setIsPostLostFoundModalOpen,
    openListing,
    selectedProductId,
    setSelectedProductId,
    products,
    classifiedAds,
    rentals,
    lostFoundAnnouncements,
    homepageSections,
    notification,
    language,
    t
  } = useApp();
  const isEn = language === 'en';

  const isHomeSectionEnabled = (sectionKey: string) =>
    homepageSections.find(s => s.sectionKey === sectionKey)?.isEnabled !== false;

  const [homeClassifiedTab, setHomeClassifiedTab] = useState<'all' | 'NEW_PRODUCT' | 'USED_PRODUCT'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [marketPage, setMarketPage] = useState<number>(1);
  const MARKET_PAGE_SIZE = 12;

  useEffect(() => {
    setMarketPage(1);
  }, [marketplaceCategoryFilter, searchQuery]);

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [activeModalProduct, setActiveModalProduct] = useState<DigitalProduct | null>(null);
  const [unblurredHomeLfIds, setUnblurredHomeLfIds] = useState<string[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Deep-link support for shared ?product= links
  useEffect(() => {
    if (!selectedProductId) return;
    const match = products.find(p => p.slug === selectedProductId || p.id === selectedProductId);
    if (match) {
      setActiveModalProduct(match);
    }
  }, [selectedProductId, products]);

  const handleOpenProductModal = (product: DigitalProduct) => {
    setActiveModalProduct(product);
    setSelectedProductId(product.id);
  };

  const handleCloseProductModal = () => {
    setActiveModalProduct(null);
    setSelectedProductId(null);
    if (typeof window !== 'undefined' && window.location.search.includes('product=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('product');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }
  };

  const toggleHomeLfUnblur = (id: string) => {
    setUnblurredHomeLfIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  // Filter products for digital & physical marketplace
  const filteredProducts = products.filter(p => {
    if (marketplaceCategoryFilter === 'official') {
      if (!p.isPlatformOwned) return false;
    } else if (marketplaceCategoryFilter !== 'all' && p.category !== marketplaceCategoryFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.vendorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const marketTotalPages = Math.max(1, Math.ceil(filteredProducts.length / MARKET_PAGE_SIZE));
  const safeMarketPage = Math.min(marketPage, marketTotalPages);
  const paginatedProducts = filteredProducts.slice(
    (safeMarketPage - 1) * MARKET_PAGE_SIZE,
    safeMarketPage * MARKET_PAGE_SIZE
  );

  const platformOwnedProducts = products.filter(p => p.isPlatformOwned);
  const newAndDropshipProducts = products.filter(
    p => p.category === 'new_goods' || p.category === 'dropshipping'
  );
  const vendorDigitalProducts = products.filter(
    p => !p.isPlatformOwned && p.category !== 'new_goods' && p.category !== 'dropshipping'
  );
  const usedGoodsAds = classifiedAds.filter(
    a =>
      a.status === 'approved' &&
      a.isPublished !== false &&
      (a.listingType === 'USED_PRODUCT' ||
        ['used', 'like_new', 'excellent', 'good', 'fair', 'needs_repair', 'reconditioned', 'for_parts'].includes(a.condition))
  );
  const activeRentals = rentals.filter(r => r.status === 'approved' && r.isPublished);
  const activeLostFound = lostFoundAnnouncements.filter(
    l => l.status === 'published' || l.status === 'approved'
  );

  const RENT_TERM_BADGE: Record<string, string> = isEn
    ? {
        fixed: 'Fixed',
        negotiable: 'Negotiable',
        expected_price: 'Expected Rent',
        contact_for_price: 'Contact for Price',
        free: 'Free',
        advance_negotiable: 'Advance Negotiable',
        no_advance: 'No Advance'
      }
    : {
        fixed: 'ফিক্সড',
        negotiable: 'আলোচনা সাপেক্ষে',
        expected_price: 'প্রত্যাশিত ভাড়া',
        contact_for_price: 'যোগাযোগ সাপেক্ষে',
        free: 'বিনামূল্যে',
        advance_negotiable: 'সম্ভাব্য অগ্রিম যোগ্য',
        no_advance: 'অগ্রিম ছাড়া'
      };

  const RENT_BASIS_LABELS: Record<string, string> = isEn
    ? {
        hourly: 'Hourly',
        daily: 'Daily',
        weekly: 'Weekly',
        monthly: 'Monthly',
        yearly: 'Yearly',
        event: 'Event',
        seasonal: 'Seasonal',
        custom: 'Custom'
      }
    : {
        hourly: 'প্রতি ঘণ্টা',
        daily: 'দৈনিক',
        weekly: 'সাপ্তাহিক',
        monthly: 'মাসিক',
        yearly: 'বাৎসরিক',
        event: 'ইভেন্ট',
        seasonal: 'সিজনাল',
        custom: 'কাস্টম'
      };

  const homeClassifiedPreviewAds = classifiedAds.filter(a => {
    if (a.isPublished === false || a.status !== 'approved') return false;
    const type = a.listingType || (a.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT');
    if (homeClassifiedTab === 'NEW_PRODUCT') return type === 'NEW_PRODUCT' || a.condition === 'new';
    if (homeClassifiedTab === 'USED_PRODUCT') return type === 'USED_PRODUCT' && a.condition !== 'new';
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-slate-950 dark:text-slate-100 transition-colors overflow-x-clip">
      <SeoManager />
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-24px)] max-w-md rounded-2xl sm:rounded-full border border-blue-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-900 shadow-xl flex items-center gap-2 dark:bg-slate-900 dark:text-white dark:border-blue-700">
          <Sparkles className="h-4 w-4 text-blue-700 shrink-0" />
          <span className="leading-snug">{notification}</span>
        </div>
      )}

      {/* Top Navigation (Hidden on standalone /tutorconnect* and /admin /master-root pages) */}
      {currentView !== 'tutorconnect' && currentView !== 'admin' && currentView !== 'master_root' && (
        <Header
          onOpenCart={() => setIsCartOpen(true)}
          onOpenPostAd={() => setIsPostAdModalOpen(true)}
          onOpenSearch={() => setIsGlobalSearchOpen(true)}
        />
      )}

      {/* Main View Container */}
      <main className="flex-1">
        {currentView !== 'admin' && currentView !== 'master_root' && currentView !== 'tutorconnect' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8 pt-3">
            <SponsoredAdSlot placementId="slot_header_banner" variant="compact" />
          </div>
        )}

        {/* VIEW: HOME */}
        {currentView === 'home' && (
          <div>
            {isHomeSectionEnabled('hero_carousel') && (
              <HeroSection
                onSearch={q => {
                  setSearchQuery(q);
                  setCurrentView('marketplace', { marketCategory: 'all' });
                }}
              />
            )}

            <div className="mx-auto max-w-7xl px-4 lg:px-8 space-y-12 pb-16">
              {/* Smart Digital Portal Discovery Hub (Tools, Calculators, Deals, AI & Guides) */}
              <PortalHomeHub />

              {/* Category Icons */}
              {isHomeSectionEnabled('category_icons') && (
                <CategoryGrid
                  activeCategory={marketplaceCategoryFilter}
                  onSelectCategory={cat => {
                    setSearchQuery('');
                    setCurrentView('marketplace', { marketCategory: cat });
                  }}
                />
              )}

              {/* Live Active Sponsored Banner (only rendered when scheduled active campaign exists) */}
              <SponsoredAdSlot placementId="slot_hero_banner" variant="banner" />

              {/* Platform-Owned Official Store (Site Owner / Master Super Admin Products) */}
              {isHomeSectionEnabled('platform_store') && (
                <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm">
                        <ShieldCheck className="h-3.5 w-3.5" /> {t('home.owner_store_badge')}
                      </span>
                      <span className="text-xs text-blue-800 dark:text-blue-400 font-bold">
                        {t('home.owner_store_sub')}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white mt-1.5">
                      {t('home.owner_store_title')}
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 max-w-2xl mt-0.5 font-medium">
                      {t('home.owner_store_desc')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentView('marketplace', { marketCategory: 'official' });
                    }}
                    className="flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:text-blue-800 dark:text-blue-400 shrink-0"
                  >
                    {t('home.all_official_products')} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {platformOwnedProducts.map(product => (
                    <DigitalProductCard
                      key={product.id}
                      product={product}
                      onSelect={handleOpenProductModal}
                    />
                  ))}
                </div>
              </section>
              )}

              {/* New Goods & Dropshipping / Reselling Hub */}
              <section className="rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50/50 via-white to-blue-50/40 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-900">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <Repeat className="h-4 w-4 text-orange-600" />
                      <span className="text-xs font-extrabold uppercase tracking-wider text-orange-700 dark:text-orange-400">
                        {t('home.dropship_kicker')}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white mt-1">
                      {t('home.dropship_title')}
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 max-w-2xl mt-0.5 font-medium">
                      {t('home.dropship_desc')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCurrentView('marketplace', { marketCategory: 'new_goods' });
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    >
                      {t('home.only_new_goods')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCurrentView('marketplace', { marketCategory: 'dropshipping' });
                      }}
                      className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700"
                    >
                      {t('home.dropship_hub_btn')}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {newAndDropshipProducts.map(product => (
                    <DigitalProductCard
                      key={product.id}
                      product={product}
                      onSelect={handleOpenProductModal}
                    />
                  ))}
                </div>
              </section>

              {/* Verified Multi-Vendor Digital Products */}
              {isHomeSectionEnabled('featured_products') && (
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Store className="h-4 w-4 text-blue-700" />
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {t('home.vendor_market_kicker')}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                      {t('home.vendor_market_title')}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentView('marketplace', { marketCategory: 'all' });
                    }}
                    className="flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:text-blue-800 dark:text-blue-400"
                  >
                    {t('home.browse_all_products')} ({products.length}) <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {vendorDigitalProducts.slice(0, 9).map(product => (
                    <DigitalProductCard
                      key={product.id}
                      product={product}
                      onSelect={handleOpenProductModal}
                    />
                  ))}
                </div>
              </section>
              )}

              <SponsoredAdSlot placementId="slot_infeed_banner" variant="banner" />

              {/* DEDICATED HIGHLIGHTED SECTION 1: ব্যবহৃত ও পুরাতন পণ্য বিক্রয় */}
              <section className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/80 via-white to-orange-50/40 p-6 shadow-sm dark:border-amber-900/60 dark:from-slate-900 dark:to-slate-900 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-amber-600 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
                        <Tag className="h-3.5 w-3.5" /> {t('home.used_badge')}
                      </span>
                      <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                        {t('home.used_sub')}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white mt-1.5">
                      {t('home.used_title')} ({usedGoodsAds.length})
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 max-w-2xl mt-0.5 font-medium">
                      {t('home.used_desc')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsPostAdModalOpen(true)}
                      className="flex items-center gap-1.5 rounded-lg border border-orange-500 bg-white px-3.5 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50 dark:bg-slate-800 dark:text-orange-300"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> {t('home.sell_used_btn')}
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
                      className="flex items-center gap-1 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      {t('home.all_used_btn')} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {usedGoodsAds.slice(0, 8).map(ad => (
                    <div
                      key={ad.id}
                      onClick={() => openListing('classifieds', ad.slug || ad.id, 'USED_PRODUCT')}
                      className="cursor-pointer group rounded-xl border border-amber-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                        <img
                          src={resolveMediaUrl(ad.images?.[0])}
                          alt={ad.title}
                          width={400}
                          height={300}
                          loading="eager"
                          decoding="async"
                          onError={handleMediaError}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute top-2 left-2 rounded bg-amber-600 px-2 py-0.5 text-xs font-extrabold text-white shadow">
                          {ad.condition === 'reconditioned' ? t('home.tag_reconditioned') : t('home.tag_used')}
                        </span>
                        {ad.isSold && (
                          <span className="absolute bottom-2 left-2 rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                            {t('home.tag_sold')}
                          </span>
                        )}
                        {ad.isUrgent && (
                          <span className="absolute top-2 right-2 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                            {t('home.tag_urgent')}
                          </span>
                        )}
                      </div>
                      <div className="p-3.5">
                        <span className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <MapPin className="h-3 w-3 text-orange-600 shrink-0" /> {ad.upazila}, {ad.district}
                        </span>
                        <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-white line-clamp-1 my-1">
                          {ad.title}
                        </h4>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div>
                            <span className="text-sm font-extrabold text-orange-600 tabular-nums">
                              ৳{(ad.pricePaisa / 100).toLocaleString()}
                            </span>
                            {ad.isNegotiable && (
                              <span className="block text-[11px] font-bold text-blue-700 dark:text-blue-400">
                                {t('home.tag_negotiable')}
                              </span>
                            )}
                          </div>
                          <ShareContentButton
                            compact
                            title={ad.title}
                            path={`/classifieds/used-products/${encodeURIComponent(ad.slug || ad.id)}/`}
                            imageUrl={ad.images?.[0]}
                            description={ad.description}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* DEDICATED HIGHLIGHTED SECTION 2: ভাড়া হবে — সব ধরনের আইটেম */}
              <section className="rounded-2xl border-2 border-blue-500/50 bg-gradient-to-br from-blue-50/75 via-white to-orange-50/40 p-6 shadow-sm dark:border-blue-900/60 dark:from-slate-900 dark:to-slate-900 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
                        <Building2 className="h-3.5 w-3.5" /> {t('home.rentals_badge')}
                      </span>
                      <span className="text-xs font-bold text-blue-800 dark:text-blue-300">
                        {t('home.rentals_sub')}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white mt-1.5">
                      {t('home.rentals_title')}
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 max-w-3xl mt-0.5 font-medium">
                      {t('home.rentals_desc')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsPostRentalModalOpen(true)}
                      className="flex items-center gap-1.5 rounded-lg border border-blue-600 bg-white px-3.5 py-2 text-xs font-bold text-blue-800 hover:bg-blue-50 dark:bg-slate-800 dark:text-blue-300"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> {t('home.post_rental_btn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentView('rentals')}
                      className="flex items-center gap-1 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      {t('home.all_rentals_btn')} ({activeRentals.length}) <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {activeRentals.slice(0, 8).map(r => (
                    <div
                      key={r.id}
                      onClick={() => openListing('rentals', r.slug || r.id)}
                      className="cursor-pointer group rounded-xl border border-blue-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                        <img
                          src={resolveMediaUrl(r.images?.[0])}
                          alt={r.title}
                          width={400}
                          height={300}
                          loading="eager"
                          decoding="async"
                          onError={handleMediaError}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute top-2 left-2 rounded bg-blue-700 px-2 py-0.5 text-xs font-bold text-white shadow">
                          {r.subTypeLabel}
                        </span>
                        <span className="absolute bottom-2 right-2 rounded bg-slate-900/85 px-2 py-0.5 text-xs font-bold text-white">
                          {RENT_TERM_BADGE[r.pricingTerm] || t('home.tag_negotiable')}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <span className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <MapPin className="h-3 w-3 text-blue-700 shrink-0" /> {r.upazila}, {r.district}
                        </span>
                        <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-white line-clamp-1 my-1">
                          {r.title}
                        </h4>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div>
                            <span className="text-sm font-extrabold text-orange-600 tabular-nums">
                              ৳{(r.rentAmountPaisa / 100).toLocaleString()}
                            </span>
                            <span className="ml-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                              / {RENT_BASIS_LABELS[r.rentBasis] || (isEn ? 'Custom' : 'কাস্টম')}
                            </span>
                          </div>
                          <ShareContentButton
                            compact
                            title={r.title}
                            path={`/classifieds/rentals/${encodeURIComponent(r.slug || r.id)}/`}
                            imageUrl={r.images?.[0]}
                            description={r.description}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Nationwide Classifieds Preview (New & Used Tabs) */}
              {isHomeSectionEnabled('featured_classifieds') && (
              <section className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
                      {t('home.classifieds_title')}
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {t('home.classifieds_desc')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                      {[
                        { id: 'all' as const, label: t('home.tab_all_ads') },
                        { id: 'NEW_PRODUCT' as const, label: t('home.tab_new_ads') },
                        { id: 'USED_PRODUCT' as const, label: t('home.tab_used_ads') }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setHomeClassifiedTab(tab.id)}
                          className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                            homeClassifiedTab === tab.id
                              ? 'bg-blue-700 text-white'
                              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCurrentView('classifieds', {
                          subFilter: homeClassifiedTab,
                          condition: 'all',
                          category: 'all'
                        })
                      }
                      className="flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:text-blue-800 dark:text-blue-400 whitespace-nowrap"
                    >
                      {t('home.all_classifieds_btn')} ({homeClassifiedPreviewAds.length}) <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {homeClassifiedPreviewAds.slice(0, 8).map(ad => (
                    <div
                      key={ad.id}
                      onClick={() =>
                        openListing(
                          'classifieds',
                          ad.slug || ad.id,
                          ad.listingType || (ad.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')
                        )
                      }
                      className="cursor-pointer group rounded-xl border border-[#E2E8F0] bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                        <img
                          src={resolveMediaUrl(ad.images?.[0])}
                          alt={ad.title}
                          width={400}
                          height={250}
                          loading="eager"
                          decoding="async"
                          onError={handleMediaError}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        {ad.isSold && (
                          <span className="absolute bottom-2 left-2 rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                            {t('home.tag_sold')}
                          </span>
                        )}
                        {ad.isUrgent && (
                          <span className="absolute top-2 left-2 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                            {t('home.tag_urgent')}
                          </span>
                        )}
                        {ad.isFeatured && (
                          <span className="absolute top-2 right-2 rounded bg-blue-700 px-2 py-0.5 text-xs font-bold text-white">
                            {ad.condition === 'used'
                              ? isEn
                                ? 'Used'
                                : 'পুরাতন'
                              : ad.condition === 'new'
                              ? isEn
                                ? 'New'
                                : 'নতুন'
                              : isEn
                              ? 'Featured'
                              : 'ফিচার্ড'}
                          </span>
                        )}
                      </div>
                      <div className="p-3.5">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {ad.upazila}, {ad.district}
                        </span>
                        <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-white line-clamp-1 my-1">
                          {ad.title}
                        </h4>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-sm font-extrabold text-orange-600 tabular-nums">
                            ৳{(ad.pricePaisa / 100).toLocaleString()}
                          </span>
                          <ShareContentButton
                            compact
                            title={ad.title}
                            path={`/classifieds/${(ad.listingType || (ad.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')) === 'NEW_PRODUCT' ? 'new-products' : 'used-products'}/${encodeURIComponent(ad.slug || ad.id)}/`}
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

              {/* DEDICATED HIGHLIGHTED SECTION 3: হারানো ও প্রাপ্তি সংবাদ (Lost & Found News) */}
              <section className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-blue-50/40 p-6 shadow-sm dark:border-indigo-900/50 dark:from-slate-900 dark:to-slate-900 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-indigo-700 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
                        <SearchCheck className="h-3.5 w-3.5" /> {t('home.lf_badge')}
                      </span>
                      <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300">
                        {t('home.lf_sub')}
                      </span>
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white mt-1.5">
                      {t('home.lf_title')} ({activeLostFound.length})
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 max-w-3xl mt-0.5 font-medium">
                      {t('home.lf_desc')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsPostLostFoundModalOpen(true)}
                      className="flex items-center gap-1.5 rounded-lg border border-indigo-600 bg-white px-3.5 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-50 dark:bg-slate-800 dark:text-indigo-300"
                    >
                      <PlusCircle className="h-3.5 w-3.5" /> {t('home.lf_post_btn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentView('lost_found')}
                      className="flex items-center gap-1 rounded-lg bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-800"
                    >
                      {t('home.lf_all_btn')} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {activeLostFound.slice(0, 4).map(lf => {
                    const isHomeLfBlurred = lf.blurSensitiveImages && !unblurredHomeLfIds.includes(lf.id);
                    return (
                    <div
                      key={lf.id}
                      onClick={() => openListing('lost_found', lf.slug || lf.id)}
                      className="cursor-pointer group rounded-xl border border-indigo-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                        <img
                          src={resolveMediaUrl(lf.images?.[0])}
                          alt={lf.title}
                          width={400}
                          height={250}
                          loading="eager"
                          decoding="async"
                          onError={handleMediaError}
                          className={`w-full h-full object-cover group-hover:scale-105 transition-all ${
                            isHomeLfBlurred ? 'blur-md scale-105' : ''
                          }`}
                        />
                        <span
                          className={`absolute top-2 left-2 rounded px-2 py-0.5 text-xs font-extrabold text-white shadow ${
                            lf.reportType === 'lost' ? 'bg-red-600' : 'bg-blue-700'
                          }`}
                        >
                          {lf.reportType === 'lost' ? t('home.lf_lost_tag') : t('home.lf_found_tag')}
                        </span>
                        {lf.blurSensitiveImages && (
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              toggleHomeLfUnblur(lf.id);
                            }}
                            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-slate-950/85 px-2 py-1 text-[11px] font-bold text-white shadow hover:bg-slate-900"
                          >
                            {isHomeLfBlurred ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                            <span>{isHomeLfBlurred ? t('home.lf_unblur') : t('home.lf_blur')}</span>
                          </button>
                        )}
                      </div>
                      <div className="p-3.5">
                        <span className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <MapPin className="h-3 w-3 text-indigo-600 shrink-0" /> {lf.upazila}, {lf.district}
                        </span>
                        <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-white line-clamp-1 my-1">
                          {lf.title}
                        </h4>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">{lf.areaLandmark}</p>
                          <ShareContentButton
                            compact
                            title={lf.title}
                            path={`/lost-found/${encodeURIComponent(lf.slug || lf.id)}/`}
                            imageUrl={lf.images?.[0]}
                            description={lf.description}
                          />
                        </div>
                      </div>
                    </div>
                  );
                  })}
                </div>
              </section>

              {/* Emergency Blood Donor Directory Callout */}
              <section className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 via-white to-orange-50 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 dark:border-red-900/40 dark:from-slate-900 dark:to-slate-900">
                <div className="space-y-2 max-w-xl">
                  <span className="inline-flex items-center gap-1.5 rounded bg-red-600 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white">
                    <Droplets className="h-3.5 w-3.5" /> {t('home.blood_badge')}
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
                    {t('home.blood_title')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {t('home.blood_desc')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView('blood_donors')}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-red-700 transition-colors shrink-0"
                >
                  <Droplets className="h-4 w-4" />
                  <span>{t('home.blood_cta')}</span>
                </button>
              </section>

              {/* Bright, Vibrant Callout: Self-Service Advertising */}
              {isHomeSectionEnabled('ad_booking_callout') && (
              <section className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-orange-50 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900">
                <div className="space-y-2 max-w-xl">
                  <span className="rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white inline-block">
                    {t('home.ads_badge')}
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
                    {t('home.ads_title')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                    {t('home.ads_desc')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView('advertise')}
                  className="flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-orange-700 transition-colors shrink-0"
                >
                  <span>{t('home.ads_cta')}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </section>
              )}
            </div>
          </div>
        )}

        {/* VIEW: DIGITAL, NEW GOODS & DROPSHIPPING MARKETPLACE CATALOG */}
        {currentView === 'marketplace' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-6">
            <div className="border-b border-[#E2E8F0] pb-5 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
                  {t('market.page_title')}
                </h1>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 font-medium">
                  {t('market.page_desc')}
                </p>
              </div>

              {/* Category Filter Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', name: t('market.filter_all') },
                  { id: 'official', name: t('market.filter_official') },
                  { id: 'new_goods', name: t('market.filter_new_goods') },
                  { id: 'dropshipping', name: t('market.filter_dropshipping') },
                  { id: 'scripts', name: t('market.filter_scripts') },
                  { id: 'templates', name: t('market.filter_templates') },
                  { id: 'graphics', name: t('market.filter_graphics') },
                  { id: 'ebooks', name: t('market.filter_ebooks') },
                  { id: 'ai_prompts', name: t('market.filter_ai_prompts') }
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setMarketplaceCategoryFilter(cat.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      marketplaceCategoryFilter === cat.id
                        ? 'bg-blue-700 text-white shadow-sm'
                        : 'bg-white text-slate-800 hover:bg-slate-100 border border-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <SponsoredAdSlot placementId="slot_infeed_banner" variant="compact" />

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('market.empty')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMarketplaceCategoryFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white"
                >
                  {t('market.reset_btn')}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedProducts.map(product => (
                    <DigitalProductCard
                      key={product.id}
                      product={product}
                      onSelect={handleOpenProductModal}
                    />
                  ))}
                </div>
                <Pagination
                  currentPage={safeMarketPage}
                  totalItems={filteredProducts.length}
                  itemsPerPage={MARKET_PAGE_SIZE}
                  onPageChange={setMarketPage}
                  itemLabel={isEn ? 'products' : 'পণ্য'}
                />
              </>
            )}
          </div>
        )}

        {/* VIEW: HIGHLIGHTED HEADER HUBS (নতুন / পুরাতন / ক্রয় / বিক্রয়) */}
        {(currentView === 'hub_new' ||
          currentView === 'hub_used' ||
          currentView === 'hub_buy' ||
          currentView === 'hub_sell') && (
          <BuySellConditionHub
            mode={currentView as HubMode}
            onSelectProduct={handleOpenProductModal}
            onOpenPostAd={() => setIsPostAdModalOpen(true)}
            onOpenPostRental={() => setIsPostRentalModalOpen(true)}
          />
        )}

        {/* VIEW: CLASSIFIEDS */}
        {currentView === 'classifieds' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <ClassifiedsView onOpenPostAd={() => setIsPostAdModalOpen(true)} />
          </div>
        )}

        {/* VIEW: RENTALS MARKETPLACE (ভাড়া হবে) */}
        {currentView === 'rentals' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <RentalsView onOpenPostRental={() => setIsPostRentalModalOpen(true)} />
          </div>
        )}

        {/* VIEW: LOST & FOUND NEWS (হারানো ও প্রাপ্তি সংবাদ) */}
        {currentView === 'lost_found' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <LostFoundView onOpenPostLostFound={() => setIsPostLostFoundModalOpen(true)} />
          </div>
        )}

        {/* VIEW: BLOOD DONORS DIRECTORY */}
        {currentView === 'blood_donors' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{t('common.loading')}</div>}>
              <LazyBloodDonorsView />
            </Suspense>
          </div>
        )}

        {/* VIEW: ADVERTISE ON AKHANEI */}
        {currentView === 'advertise' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <AdvertisePortal />
          </div>
        )}

        {/* VIEW: BUSINESS DIRECTORY */}
        {currentView === 'directory' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{t('common.loading')}</div>}>
              <LazyBusinessDirectoryView />
            </Suspense>
          </div>
        )}

        {/* VIEW: AFFILIATE NETWORK */}
        {currentView === 'affiliate' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{t('common.loading')}</div>}>
              <LazyAffiliatePortal />
            </Suspense>
          </div>
        )}

        {/* VIEW: VENDOR PORTAL */}
        {currentView === 'vendor_portal' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{t('common.loading')}</div>}>
              <LazyVendorPortal />
            </Suspense>
          </div>
        )}

        {/* VIEW: MASTER SUPER ADMIN & STAFF DASHBOARD (Standalone SaaS Shell) */}
        {(currentView === 'admin' || currentView === 'master_root') && (
          <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{t('common.loading')}</div>}>
            <LazyAdminDashboard isMasterRoot={currentView === 'master_root'} />
          </Suspense>
        )}

        {/* VIEW: USER DASHBOARD & DOWNLOAD VAULT */}
        {currentView === 'user_dashboard' && (
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <Suspense fallback={<div className="py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{t('common.loading')}</div>}>
              <LazyUserDashboard />
            </Suspense>
          </div>
        )}

        {/* VIEW: STANDALONE TUTORCONNECT (টিউটর দিচ্ছি / টিউটর নিচ্ছি) */}
        {currentView === 'tutorconnect' && (
          <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">{t('common.loading')}</div>}>
            <LazyTutorConnectModule />
          </Suspense>
        )}

        {/* VIEWS: LAZY-LOADED PHASE 3 SMART TOOLS & BD FINANCIAL CALCULATORS */}
        {(currentView === 'tools' || currentView === 'calculators') && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('common.loading')}
              </div>
            }
          >
            <LazyToolsRouter />
          </Suspense>
        )}

        {/* VIEW: LAZY-LOADED PHASE 4 GROUP 1 — DEALS & SHOPPING DISCOVERY */}
        {currentView === 'deals' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('common.loading')}
              </div>
            }
          >
            <LazyDealsModule />
          </Suspense>
        )}

        {/* VIEW: LAZY-LOADED PHASE 4 GROUP 2 — AI TOOLS DIRECTORY */}
        {currentView === 'ai_tools' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('common.loading')}
              </div>
            }
          >
            <LazyAiToolsModule />
          </Suspense>
        )}

        {/* VIEW: LAZY-LOADED PHASE 4 GROUP 3 — BANGLADESH DIGITAL SERVICES DIRECTORY */}
        {currentView === 'bd_services' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('common.loading')}
              </div>
            }
          >
            <LazyBdServicesModule />
          </Suspense>
        )}

        {/* VIEW: LAZY-LOADED PHASE 4 GROUP 4 — KNOWLEDGE & EVERGREEN GUIDES */}
        {currentView === 'guides' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('common.loading')}
              </div>
            }
          >
            <LazyGuidesModule />
          </Suspense>
        )}

        {/* VIEW: WEEKLY EDUCATION NEWS & EDUCATION JOB CIRCULARS (10 + 10) */}
        {currentView === 'education_jobs' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {t('common.loading')}
              </div>
            }
          >
            <LazyEducationJobsModule />
          </Suspense>
        )}

        {/* VIEWS: TRUST & COMPLIANCE PAGES */}
        {[
          'about',
          'contact',
          'privacy_policy',
          'terms_page',
          'disclaimer',
          'affiliate_disclosure'
        ].includes(currentView) && <PortalVerticalLanding view={currentView} />}

        {/* VIEW: 404 NOT FOUND */}
        {currentView === 'not_found' && (
          <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-5">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-[#DC2626] font-mono text-2xl font-extrabold dark:bg-red-950 dark:text-red-400">
              404
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white">
              {t('not_found.title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {t('not_found.subtitle')}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCurrentView('home')}
                className="rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0284C7]"
              >
                {t('common.back_home')}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('tools')}
                className="rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B2545]"
              >
                {t('nav.tools')}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('tutorconnect')}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {t('nav.tutorconnect')}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('classifieds')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {t('nav.classifieds')}
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('rentals')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {t('nav.rentals')}
              </button>
            </div>
          </div>
        )}
      </main>

      {currentView !== 'tutorconnect' && currentView !== 'admin' && currentView !== 'master_root' && (
        <div className="mx-auto max-w-7xl px-4 lg:px-8 pb-6 w-full">
          <SponsoredAdSlot placementId="slot_footer_partner_banner" variant="compact" />
        </div>
      )}

      {/* Footer (Hidden on standalone /tutorconnect* and /admin /master-root pages) */}
      {currentView !== 'tutorconnect' && currentView !== 'admin' && currentView !== 'master_root' && <Footer />}

      {/* Bottom-Right Floating Scroll-to-Top Arrow Button */}
      <ScrollToTopButton />

      {/* Bottom-Left Z–A Live Activity Notification Popup & Live Chat (hidden in Admin SaaS workspace) */}
      {currentView !== 'admin' && currentView !== 'master_root' && (
        <>
          <LiveActivityPopup />
          <DraggableLiveChat />
        </>
      )}

      {/* Authentication & Staff Modals */}
      <AuthModal />
      <StaffLoginModal />

      {/* Marketplace & Classifieds Modals */}
      {activeModalProduct && (
        <ProductModal
          product={activeModalProduct}
          onClose={handleCloseProductModal}
          onOpenCheckout={() => setIsCheckoutOpen(true)}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      <PostAdModal
        isOpen={isPostAdModalOpen}
        onClose={() => setIsPostAdModalOpen(false)}
      />

      <PostRentalModal
        isOpen={isPostRentalModalOpen}
        onClose={() => setIsPostRentalModalOpen(false)}
      />

      <PostLostFoundModal
        isOpen={isPostLostFoundModalOpen}
        onClose={() => setIsPostLostFoundModalOpen(false)}
      />

      <SeekerConfirmModal />
      <CombinedSearchHistoryModal />
      <GlobalSearchBar
        variant="modal"
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
        onMarketplaceSearch={q => setSearchQuery(q)}
      />
      <WatermarkContextMenu />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
