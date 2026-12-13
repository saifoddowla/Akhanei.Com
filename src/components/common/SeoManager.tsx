/**
 * @license
 * Akhanei (এখানেই) — Bilingual SEO, Canonical, Hreflang, OpenGraph & Schema.org JSON-LD Manager
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { findToolBySlug } from '../../tools/toolRegistry';
import { INITIAL_PORTAL_DEALS } from '../../data/portalDealsSeed';
import { INITIAL_PORTAL_AI_TOOLS } from '../../data/portalAiToolsSeed';
import { INITIAL_PORTAL_BD_SERVICES } from '../../data/portalBdServicesSeed';
import { INITIAL_PORTAL_GUIDES } from '../../data/portalGuidesSeed';
import {
  ensureGa4Initialized,
  resolveGa4MeasurementId,
  resolveGscVerificationToken,
  startWebVitalsCollection,
  trackGa4PageView
} from '../../utils/analytics';
import type {
  PortalAiTool,
  PortalBdService,
  PortalDeal,
  PortalGuide,
  PortalSmartToolConfig
} from '../../types/portal';

const PRIVATE_VIEWS = new Set(['admin', 'master_root', 'user_dashboard', 'vendor_portal']);

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeHreflangLinks() {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());
}

export const SeoManager: React.FC = () => {
  const {
    language,
    currentView,
    classifiedSubFilter,
    selectedListingSlug,
    selectedProductId,
    seoConfigs,
    systemSettings,
    products,
    classifiedAds,
    rentals,
    lostFoundAnnouncements,
    directoryListings
  } = useApp();

  const [fetchedDeal, setFetchedDeal] = useState<PortalDeal | null>(null);
  const [fetchedAiTool, setFetchedAiTool] = useState<PortalAiTool | null>(null);
  const [fetchedBdService, setFetchedBdService] = useState<PortalBdService | null>(null);
  const [fetchedGuide, setFetchedGuide] = useState<PortalGuide | null>(null);
  const [smartToolConfigs, setSmartToolConfigs] = useState<Record<string, PortalSmartToolConfig>>({});

  useEffect(() => {
    if (currentView !== 'tools' && currentView !== 'calculators') return;
    let active = true;
    fetch('/api/portal/smart-tools')
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!active || !Array.isArray(data?.configs)) return;
        const next: Record<string, PortalSmartToolConfig> = {};
        data.configs.forEach((c: PortalSmartToolConfig) => {
          next[c.slug] = c;
        });
        setSmartToolConfigs(next);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentView]);

  useEffect(() => {
    if (currentView !== 'deals' || !selectedListingSlug) {
      setFetchedDeal(null);
      return;
    }
    let active = true;
    fetch(`/api/portal/deals/${encodeURIComponent(selectedListingSlug)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data?.deal) setFetchedDeal(data.deal);
      })
      .catch(() => {
        // Fallback to seed metadata if offline
      });
    return () => {
      active = false;
    };
  }, [currentView, selectedListingSlug]);

  useEffect(() => {
    if (currentView !== 'ai_tools' || !selectedListingSlug) {
      setFetchedAiTool(null);
      return;
    }
    let active = true;
    fetch(`/api/portal/ai-tools/${encodeURIComponent(selectedListingSlug)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data?.tool) setFetchedAiTool(data.tool);
      })
      .catch(() => {
        // Fallback to seed metadata if offline
      });
    return () => {
      active = false;
    };
  }, [currentView, selectedListingSlug]);

  useEffect(() => {
    if (currentView !== 'bd_services' || !selectedListingSlug) {
      setFetchedBdService(null);
      return;
    }
    let active = true;
    fetch(`/api/portal/bd-services/${encodeURIComponent(selectedListingSlug)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data?.service) setFetchedBdService(data.service);
      })
      .catch(() => {
        // Fallback to seed metadata if offline
      });
    return () => {
      active = false;
    };
  }, [currentView, selectedListingSlug]);

  useEffect(() => {
    if (currentView !== 'guides' || !selectedListingSlug) {
      setFetchedGuide(null);
      return;
    }
    let active = true;
    fetch(`/api/portal/guides/${encodeURIComponent(selectedListingSlug)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data?.guide) setFetchedGuide(data.guide);
      })
      .catch(() => {
        // Fallback to seed metadata if offline
      });
    return () => {
      active = false;
    };
  }, [currentView, selectedListingSlug]);

  useEffect(() => {
    const baseDomain = (
      (typeof window !== 'undefined' && window.location.origin) ||
      systemSettings.primaryDomain ||
      'https://akhanei.com'
    ).replace(/\/+$/, '');

    const pageKey =
      currentView === 'classifieds' && classifiedSubFilter === 'USED_PRODUCT'
        ? 'classifieds'
        : currentView;

    const exactPageSeo = seoConfigs.find(s => s.pageKey === pageKey);
    const globalSeo = seoConfigs.find(s => s.pageKey === 'global');
    const matchedSeo = exactPageSeo || globalSeo;

    const titleMapBn: Record<string, string> = {
      home: 'এখানেই (Akhanei.Com) — আপনার প্রতিদিনের ডিজিটাল ঠিকানা | স্মার্ট টুলস ও মার্কেটপ্লেস',
      tools: 'ফ্রি স্মার্ট টুলস (ইমেজ, পিডিএফ, QR ও কারেন্সি) | Akhanei.Com',
      calculators: 'বাংলাদেশ ভ্যাট, ট্যাক্স, রেমিট্যান্স ও লোন EMI ক্যালকুলেটর | Akhanei.Com',
      deals: 'ডিলস, কুপন ও প্রাইস কম্পারিজন হাব | Akhanei.Com',
      ai_tools: 'সেরা এআই টুলস ডিরেক্টরি (AI Tools Directory) | Akhanei.Com',
      bd_services: 'বাংলাদেশ ডিজিটাল সেবা গাইড (NID, পাসপোর্ট, ই-টিন) | Akhanei.Com',
      guides: 'ব্যবহারিক নলেজ গাইড ও টিউটোরিয়াল | Akhanei.Com',
      education_jobs: 'সাপ্তাহিক শিক্ষা খবর ও শিক্ষা রিলেটেড চাকরির বিজ্ঞাপন (১০+১০) | Akhanei.Com',
      about: 'আমাদের সম্পর্কে | Akhanei.Com',
      contact: 'যোগাযোগ করুন | Akhanei.Com',
      privacy_policy: 'গোপনীয়তা নীতি | Akhanei.Com',
      terms_page: 'ব্যবহারের শর্তাবলী | Akhanei.Com',
      disclaimer: 'দায়মুক্তি (Disclaimer) | Akhanei.Com',
      affiliate_disclosure: 'অ্যাফিলিয়েট ডিসক্লোজার | Akhanei.Com',
      marketplace: 'ডিজিটাল মার্কেটপ্লেস ও ড্রপশিপিং স্টোর | এখানেই (Akhanei)',
      hub_new: 'নতুন পণ্য ও ডিজিটাল কালেকশন | এখানেই (Akhanei)',
      hub_used: 'পুরাতন ও ব্যবহৃত পণ্য বাজার | এখানেই (Akhanei)',
      hub_buy: 'ক্রয় কেন্দ্র — সব পণ্য ও সেবা | এখানেই (Akhanei)',
      hub_sell: 'বিক্রয় কেন্দ্র — ফ্রি বিজ্ঞাপন ও স্টোর | এখানেই (Akhanei)',
      classifieds:
        classifiedSubFilter === 'NEW_PRODUCT'
          ? 'নতুন পণ্য বিজ্ঞাপন বাজার (৬৪ জেলা) | এখানেই (Akhanei)'
          : 'ব্যবহৃত ও পুরাতন পণ্য বিক্রয় (Used Products BD) | এখানেই (Akhanei)',
      rentals: 'ভাড়া হবে — রুম, ফ্ল্যাট, জমি, গাড়ি, সামিয়ানা, ক্যামেরা ও ওয়েবসাইট ভাড়া | এখানেই',
      lost_found: 'হারানো ও প্রাপ্তি সংবাদ (Lost & Found BD) | এখানেই (Akhanei)',
      directory: 'যাচাইকৃত ব্যবসা ডিরেক্টরি (Business Directory BD) | এখানেই (Akhanei)',
      blood_donors: 'জরুরি রক্তদাতা ডিরেক্টরি (৬৪ জেলা) | এখানেই (Akhanei)',
      advertise: 'বিজ্ঞাপন দিন (সেলফ-সার্ভিস স্লট বুকিং) | এখানেই (Akhanei)',
      affiliate: 'অ্যাফিলিয়েট ও রিসেলার প্রোগ্রাম | এখানেই (Akhanei)',
      admin: 'মাস্টার কন্ট্রোল প্যানেল | এখানেই (Akhanei)',
      master_root: 'মাস্টার রুট কন্ট্রোল প্যানেল | এখানেই (Akhanei)',
      user_dashboard: 'ব্যবহারকারী ড্যাশবোর্ড | এখানেই (Akhanei)',
      vendor_portal: 'ভেন্ডর পোর্টাল | এখানেই (Akhanei)',
      tutorconnect: 'টিউটর দিচ্ছি / টিউটর নিচ্ছি | Akhanei.Com',
      not_found: 'পাতা খুঁজে পাওয়া যায়নি (404) | এখানেই (Akhanei)'
    };

    const titleMapEn: Record<string, string> = {
      home: 'Akhanei.Com — Your Everyday Digital Destination | Smart Tools & Marketplace',
      tools: 'Free Smart Tools (Image, PDF, QR & Currency) | Akhanei.Com',
      calculators: 'Bangladesh VAT, Tax, Remittance & Loan EMI Calculators | Akhanei.Com',
      deals: 'Deals, Discounts & Price Comparison Hub | Akhanei.Com',
      ai_tools: 'AI Tools & Productivity Directory | Akhanei.Com',
      bd_services: 'Bangladesh Digital Services Guide (NID, Passport, e-TIN) | Akhanei.Com',
      guides: 'Evergreen Practical Guides & Tutorials | Akhanei.Com',
      education_jobs: 'Weekly Education News & Teaching Job Circulars (10+10) | Akhanei.Com',
      about: 'About Us | Akhanei.Com',
      contact: 'Contact Us | Akhanei.Com',
      privacy_policy: 'Privacy Policy | Akhanei.Com',
      terms_page: 'Terms of Service | Akhanei.Com',
      disclaimer: 'Disclaimer | Akhanei.Com',
      affiliate_disclosure: 'Affiliate Disclosure | Akhanei.Com',
      marketplace: 'Digital Marketplace & Official Store | Akhanei.Com',
      hub_new: 'Brand New Products Collection | Akhanei.Com',
      hub_used: 'Used & Pre-Owned Classifieds | Akhanei.Com',
      hub_buy: 'Buy Hub — Verified Listings & Tools | Akhanei.Com',
      hub_sell: 'Sell Hub — Free Classifieds & Vendor Store | Akhanei.Com',
      classifieds:
        classifiedSubFilter === 'NEW_PRODUCT'
          ? 'New Product Classifieds (64 Districts BD) | Akhanei.Com'
          : 'Used Products & Classifieds Bangladesh | Akhanei.Com',
      rentals: 'Rentals Bangladesh — Homes, Vehicles, Equipment & Digital | Akhanei.Com',
      lost_found: 'Lost & Found Public Notices Bangladesh | Akhanei.Com',
      directory: 'Verified Bangladesh Business Directory | Akhanei.Com',
      blood_donors: 'Emergency Blood Donor Directory (64 Districts BD) | Akhanei.Com',
      advertise: 'Self-Service Advertising & KYC Slots | Akhanei.Com',
      affiliate: 'Affiliate & Reseller Partner Program | Akhanei.Com',
      admin: 'Admin Control Panel | Akhanei.Com',
      master_root: 'Master Root Panel | Akhanei.Com',
      user_dashboard: 'User Dashboard | Akhanei.Com',
      vendor_portal: 'Vendor Portal | Akhanei.Com',
      tutorconnect: 'TutorConnect — Find & Hire Tutors | Akhanei.Com',
      not_found: 'Page Not Found (404) | Akhanei.Com'
    };

    const pathSlugMap: Record<string, string> = {
      home: '/',
      tools: '/tools/',
      calculators: '/calculators/',
      deals: '/deals/',
      ai_tools: '/ai-tools/',
      bd_services: '/bd-services/',
      guides: '/guides/',
      education_jobs: '/education-jobs/',
      about: '/about/',
      contact: '/contact/',
      privacy_policy: '/privacy-policy/',
      terms_page: '/terms/',
      disclaimer: '/disclaimer/',
      affiliate_disclosure: '/affiliate-disclosure/',
      marketplace: '/marketplace/',
      hub_new: '/new/',
      hub_used: '/used/',
      hub_buy: '/buy/',
      hub_sell: '/sell/',
      classifieds:
        classifiedSubFilter === 'NEW_PRODUCT'
          ? '/classifieds/new-products/'
          : classifiedSubFilter === 'USED_PRODUCT'
          ? '/classifieds/used-products/'
          : '/classifieds/',
      rentals: '/classifieds/rentals/',
      lost_found: '/lost-found/',
      directory: '/directory/',
      blood_donors: '/blood-donors/',
      advertise: '/advertise/',
      affiliate: '/affiliate/',
      tutorconnect: '/tutorconnect'
    };

    const activeProduct = selectedProductId
      ? products.find(p => p.id === selectedProductId || p.slug === selectedProductId)
      : undefined;
    const activeAd =
      currentView === 'classifieds' && selectedListingSlug
        ? classifiedAds.find(a => a.slug === selectedListingSlug || a.id === selectedListingSlug)
        : undefined;
    const activeRental =
      currentView === 'rentals' && selectedListingSlug
        ? rentals.find(r => r.slug === selectedListingSlug || r.id === selectedListingSlug)
        : undefined;
    const activeLf =
      currentView === 'lost_found' && selectedListingSlug
        ? lostFoundAnnouncements.find(l => l.slug === selectedListingSlug || l.id === selectedListingSlug)
        : undefined;

    const titleMap = language === 'en' ? titleMapEn : titleMapBn;
    let title =
      (language === 'bn' ? exactPageSeo?.seoTitle : undefined) ||
      titleMap[currentView] ||
      (language === 'bn' ? globalSeo?.seoTitle : undefined) ||
      titleMap.home;

    const defaultDesc =
      language === 'en'
        ? 'Akhanei.Com — Free everyday smart tools, Bangladesh financial calculators, private PDF & image utilities, verified deals, AI directory, and 64-district marketplace.'
        : 'বাংলাদেশের স্মার্ট টুলস, আর্থিক ক্যালকুলেটর, ৬৪ জেলার নতুন ও ব্যবহৃত পণ্য, ভাড়া হবে, হারানো ও প্রাপ্তি সংবাদ এবং ডিজিটাল মার্কেটপ্লেস — Akhanei.Com।';

    let description =
      currentView === 'tutorconnect'
        ? language === 'en'
          ? 'Find verified tutors or tuition jobs anywhere in Bangladesh with Akhanei.Com TutorConnect.'
          : 'বাংলাদেশের যেকোনো স্থান থেকে আপনার প্রয়োজন অনুযায়ী অভিজ্ঞ টিউটর খুঁজুন, টিউশন পোস্ট করুন এবং সহজেই উপযুক্ত শিক্ষক নির্বাচন করুন।'
        : (language === 'bn' ? exactPageSeo?.metaDescription : undefined) || defaultDesc;

    const currentPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const routePath = pathSlugMap[currentView] || '/';
    let canonical =
      currentView === 'tutorconnect'
        ? `${baseDomain}${currentPathname.startsWith('/tutorconnect') ? currentPathname : '/tutorconnect'}`
        : `${baseDomain}${routePath}`;

    const isPrivate =
      PRIVATE_VIEWS.has(currentView) ||
      currentView === 'not_found' ||
      currentPathname.toLowerCase().startsWith('/tutorconnect/dashboard');
    const robots = isPrivate ? 'noindex, nofollow' : matchedSeo?.robotsDirective || 'index, follow';

    let rawOgImg =
      currentView === 'tutorconnect'
        ? '/assets/images/tutor_hero_study_1795713075291.jpg'
        : matchedSeo?.ogImage || '/assets/aistudio/akhanei_e0b8ec04.png';

    const activeTool =
      (currentView === 'tools' || currentView === 'calculators') && selectedListingSlug
        ? findToolBySlug(selectedListingSlug)
        : undefined;

    const matchedSeedDeal =
      currentView === 'deals' && selectedListingSlug
        ? INITIAL_PORTAL_DEALS.find(d => d.slug === selectedListingSlug || d.id === selectedListingSlug)
        : undefined;
    const activeDeal: (Omit<PortalDeal, 'isExpired' | 'createdAt'> & { isExpired?: boolean }) | undefined =
      currentView === 'deals' && selectedListingSlug
        ? fetchedDeal && (fetchedDeal.slug === selectedListingSlug || fetchedDeal.id === selectedListingSlug)
          ? fetchedDeal
          : matchedSeedDeal
        : undefined;

    const matchedSeedAiTool =
      currentView === 'ai_tools' && selectedListingSlug
        ? INITIAL_PORTAL_AI_TOOLS.find(t => t.slug === selectedListingSlug || t.id === selectedListingSlug)
        : undefined;
    const activeAiTool: (Omit<PortalAiTool, 'createdAt'> & { createdAt?: string }) | undefined =
      currentView === 'ai_tools' && selectedListingSlug
        ? fetchedAiTool && (fetchedAiTool.slug === selectedListingSlug || fetchedAiTool.id === selectedListingSlug)
          ? fetchedAiTool
          : matchedSeedAiTool
        : undefined;

    const matchedSeedBdService =
      currentView === 'bd_services' && selectedListingSlug
        ? INITIAL_PORTAL_BD_SERVICES.find(s => s.slug === selectedListingSlug || s.id === selectedListingSlug)
        : undefined;
    const activeBdService: (Omit<PortalBdService, 'createdAt'> & { createdAt?: string }) | undefined =
      currentView === 'bd_services' && selectedListingSlug
        ? fetchedBdService && (fetchedBdService.slug === selectedListingSlug || fetchedBdService.id === selectedListingSlug)
          ? fetchedBdService
          : matchedSeedBdService
        : undefined;

    const matchedSeedGuide =
      currentView === 'guides' && selectedListingSlug
        ? INITIAL_PORTAL_GUIDES.find(g => g.slug === selectedListingSlug || g.id === selectedListingSlug)
        : undefined;
    const activeGuide: (Omit<PortalGuide, 'createdAt'> & { createdAt?: string }) | undefined =
      currentView === 'guides' && selectedListingSlug
        ? fetchedGuide && (fetchedGuide.slug === selectedListingSlug || fetchedGuide.id === selectedListingSlug)
          ? fetchedGuide
          : matchedSeedGuide
        : undefined;

    if (activeProduct) {
      title = `${activeProduct.title} | Akhanei.Com`;
      description = activeProduct.description.slice(0, 155);
      canonical = `${baseDomain}/marketplace/?product=${encodeURIComponent(activeProduct.slug || activeProduct.id)}`;
      if (activeProduct.coverImage && !activeProduct.coverImage.startsWith('data:')) {
        rawOgImg = activeProduct.coverImage;
      }
    } else if (activeDeal) {
      title = `${language === 'en' ? activeDeal.titleEn : activeDeal.titleBn} | Akhanei.Com`;
      description = (language === 'en' ? activeDeal.descriptionEn : activeDeal.descriptionBn).slice(0, 155);
      canonical = `${baseDomain}/deals/${encodeURIComponent(activeDeal.slug)}/`;
      if (activeDeal.imageUrl && !activeDeal.imageUrl.startsWith('data:')) {
        rawOgImg = activeDeal.imageUrl;
      }
    } else if (activeAiTool) {
      title = `${language === 'en' ? activeAiTool.nameEn : activeAiTool.nameBn} — ${language === 'en' ? 'AI Tool Guide' : 'এআই টুল গাইড'} | Akhanei.Com`;
      description = (language === 'en' ? activeAiTool.taglineEn : activeAiTool.taglineBn).slice(0, 155);
      canonical = `${baseDomain}/ai-tools/${encodeURIComponent(activeAiTool.slug)}/`;
      if (activeAiTool.logoUrl && !activeAiTool.logoUrl.startsWith('data:')) {
        rawOgImg = activeAiTool.logoUrl;
      }
    } else if (activeBdService) {
      title = `${language === 'en' ? activeBdService.titleEn : activeBdService.titleBn} | Akhanei.Com`;
      description = (language === 'en' ? activeBdService.summaryEn : activeBdService.summaryBn).slice(0, 155);
      canonical = `${baseDomain}/bd-services/${encodeURIComponent(activeBdService.slug)}/`;
      if (activeBdService.imageUrl && !activeBdService.imageUrl.startsWith('data:')) {
        rawOgImg = activeBdService.imageUrl;
      }
    } else if (activeGuide) {
      title = `${language === 'en' ? activeGuide.titleEn : activeGuide.titleBn} | Akhanei.Com`;
      description = (language === 'en' ? activeGuide.excerptEn : activeGuide.excerptBn).slice(0, 155);
      canonical = `${baseDomain}/guides/${encodeURIComponent(activeGuide.slug)}/`;
      if (activeGuide.coverImage && !activeGuide.coverImage.startsWith('data:')) {
        rawOgImg = activeGuide.coverImage;
      }
    } else if (activeAd) {
      title = activeAd.seoTitle || `${activeAd.title} — ৳${Math.round(activeAd.pricePaisa / 100).toLocaleString()} | Akhanei.Com`;
      description = activeAd.seoDescription || activeAd.description.slice(0, 155);
      const subPrefix =
        (activeAd.listingType || (activeAd.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')) === 'NEW_PRODUCT'
          ? 'new-products'
          : 'used-products';
      canonical = `${baseDomain}/classifieds/${subPrefix}/${encodeURIComponent(activeAd.slug || activeAd.id)}/`;
      if (activeAd.images[0] && !activeAd.images[0].startsWith('data:')) rawOgImg = activeAd.images[0];
    } else if (activeRental) {
      title =
        activeRental.seoTitle ||
        `${activeRental.title} — ${language === 'en' ? 'For Rent' : 'ভাড়া হবে'} (${activeRental.district}) | Akhanei.Com`;
      description = activeRental.seoDescription || activeRental.description.slice(0, 155);
      canonical = `${baseDomain}/classifieds/rentals/${encodeURIComponent(activeRental.slug || activeRental.id)}/`;
      if (activeRental.images[0] && !activeRental.images[0].startsWith('data:')) rawOgImg = activeRental.images[0];
    } else if (activeLf) {
      title = `${activeLf.title} (${activeLf.district}) | Akhanei.Com`;
      description = activeLf.description.slice(0, 155);
      canonical = `${baseDomain}/lost-found/${encodeURIComponent(activeLf.slug || activeLf.id)}/`;
      if (activeLf.images[0] && !activeLf.blurSensitiveImages && !activeLf.images[0].startsWith('data:')) {
        rawOgImg = activeLf.images[0];
      }
    } else if (activeTool) {
      const cfg = smartToolConfigs[activeTool.slug];
      title =
        (language === 'en' ? cfg?.seoTitleEnOverride : cfg?.seoTitleBnOverride) ||
        (language === 'en' ? activeTool.seoTitleEn : activeTool.seoTitleBn);
      description =
        (language === 'en' ? cfg?.seoDescEnOverride : cfg?.seoDescBnOverride) ||
        (language === 'en' ? activeTool.seoDescEn : activeTool.seoDescBn);
      canonical = `${baseDomain}/${activeTool.view}/${activeTool.slug}/`;
    }

    const resolvedImgPath = rawOgImg.startsWith('http')
      ? rawOgImg
      : rawOgImg.startsWith('/')
      ? rawOgImg
      : `/${rawOgImg}`;
    const ogOrigin =
      typeof window !== 'undefined' && window.location.origin ? window.location.origin : baseDomain;
    const ogImage = `${ogOrigin}/api/og-thumbnail?src=${encodeURIComponent(resolvedImgPath)}`;

    // Respect explicit locale prefix in URL for canonical when browsing /bn/... or /en/...
    const lowerPath = currentPathname.toLowerCase();
    const activeLocalePrefix =
      lowerPath === '/en' || lowerPath.startsWith('/en/')
        ? 'en'
        : lowerPath === '/bn' || lowerPath.startsWith('/bn/')
        ? 'bn'
        : null;

    const normalizedPublicSegment = activeTool
      ? `/${activeTool.view}/${activeTool.slug}/`
      : activeDeal
      ? `/deals/${encodeURIComponent(activeDeal.slug)}/`
      : activeAiTool
      ? `/ai-tools/${encodeURIComponent(activeAiTool.slug)}/`
      : activeBdService
      ? `/bd-services/${encodeURIComponent(activeBdService.slug)}/`
      : activeGuide
      ? `/guides/${encodeURIComponent(activeGuide.slug)}/`
      : activeAd
      ? `/classifieds/${
          (activeAd.listingType || (activeAd.condition === 'new' ? 'NEW_PRODUCT' : 'USED_PRODUCT')) ===
          'NEW_PRODUCT'
            ? 'new-products'
            : 'used-products'
        }/${encodeURIComponent(activeAd.slug || activeAd.id)}/`
      : activeRental
      ? `/classifieds/rentals/${encodeURIComponent(activeRental.slug || activeRental.id)}/`
      : activeLf
      ? `/lost-found/${encodeURIComponent(activeLf.slug || activeLf.id)}/`
      : routePath;

    if (
      activeLocalePrefix &&
      !isPrivate &&
      currentView !== 'tutorconnect' &&
      !activeProduct &&
      normalizedPublicSegment
    ) {
      canonical = `${baseDomain}/${activeLocalePrefix}${normalizedPublicSegment === '/' ? '/' : normalizedPublicSegment}`;
    }

    document.documentElement.lang = language === 'en' ? 'en' : 'bn';
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    if (matchedSeo?.focusKeyword) {
      upsertMeta('name', 'keywords', matchedSeo.focusKeyword);
    }

    const gscToken = resolveGscVerificationToken(systemSettings.gscVerificationToken);
    if (gscToken) {
      upsertMeta('name', 'google-site-verification', gscToken);
    }

    upsertLink('canonical', canonical);

    // Bilingual hreflang alternates strictly on indexable public pages
    if (!isPrivate && currentView !== 'tutorconnect' && !activeProduct && normalizedPublicSegment) {
      const bnHref = `${baseDomain}/bn${normalizedPublicSegment === '/' ? '/' : normalizedPublicSegment}`;
      const enHref = `${baseDomain}/en${normalizedPublicSegment === '/' ? '/' : normalizedPublicSegment}`;
      const defaultHref = `${baseDomain}${normalizedPublicSegment}`;
      upsertLink('alternate', bnHref, 'bn');
      upsertLink('alternate', enHref, 'en');
      upsertLink('alternate', defaultHref, 'x-default');
    } else {
      removeHreflangLinks();
    }

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:locale', language === 'en' ? 'en_US' : 'bn_BD');
    upsertMeta('property', 'og:locale:alternate', language === 'en' ? 'bn_BD' : 'en_US');
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('property', 'og:site_name', 'Akhanei.Com');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);

    // Phase 6: Initialize Core Web Vitals & GA4 SPA page_view tracking (when configured)
    startWebVitalsCollection();
    const ga4Id = resolveGa4MeasurementId(systemSettings.ga4MeasurementId);
    if (ga4Id && ensureGa4Initialized(ga4Id)) {
      trackGa4PageView({
        path: currentPathname,
        title,
        language,
        isPrivate
      });
    }

    // Schema.org JSON-LD
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${baseDomain}/#organization`,
        name: 'Akhanei.Com (এখানেই)',
        url: `${baseDomain}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${baseDomain}/assets/aistudio/akhanei_e0b8ec04.png`,
          caption: 'Akhanei.Com Official Logo'
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: systemSettings.contactPhone,
          email: 'info.akhanei@gmail.com',
          contactType: 'customer service',
          areaServed: 'BD'
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${baseDomain}/#website`,
        url: `${baseDomain}/`,
        name: 'Akhanei.Com',
        description: language === 'en' ? 'Your Everyday Digital Destination' : systemSettings.tagline,
        inLanguage: [language === 'en' ? 'en' : 'bn'],
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseDomain}/classifieds/used-products/?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: language === 'en' ? 'Home' : 'হোম', item: `${baseDomain}/` },
          ...(currentView !== 'home' && currentView !== 'not_found'
            ? [{ '@type': 'ListItem', position: 2, name: title.split('|')[0].trim(), item: canonical }]
            : [])
        ]
      }
    ];

    if (currentView === 'classifieds') {
      const targetAds = activeAd ? [activeAd] : classifiedAds.slice(0, 5);
      targetAds.forEach(ad => {
        const imgUrl = ad.images[0]
          ? ad.images[0].startsWith('http')
            ? ad.images[0]
            : `${baseDomain}${ad.images[0]}`
          : undefined;
        graph.push({
          '@type': 'Product',
          name: ad.title,
          description: ad.description,
          image: imgUrl ? { '@type': 'ImageObject', url: imgUrl, caption: ad.title } : undefined,
          brand: ad.brand ? { '@type': 'Brand', name: ad.brand } : undefined,
          itemCondition:
            ad.condition === 'new' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition',
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: Math.round(ad.pricePaisa / 100),
            availability: ad.isSold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock'
          }
        });
      });
    } else if (currentView === 'rentals') {
      const targetRentals = activeRental ? [activeRental] : rentals.slice(0, 5);
      targetRentals.forEach(r => {
        const imgUrl = r.images[0]
          ? r.images[0].startsWith('http')
            ? r.images[0]
            : `${baseDomain}${r.images[0]}`
          : undefined;
        graph.push({
          '@type': 'Service',
          serviceType: `Rental: ${r.subTypeLabel}`,
          name: r.title,
          description: r.description,
          image: imgUrl ? { '@type': 'ImageObject', url: imgUrl, caption: r.title } : undefined,
          areaServed: `${r.upazila}, ${r.district}, Bangladesh`,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: Math.round(r.rentAmountPaisa / 100)
          }
        });
      });
    } else if (currentView === 'lost_found') {
      if (activeLf) {
        graph.push({
          '@type': 'NewsArticle',
          headline: activeLf.title,
          articleBody: activeLf.description,
          datePublished: activeLf.createdAt,
          contentLocation: `${activeLf.areaLandmark}, ${activeLf.upazila}, ${activeLf.district}, Bangladesh`
        });
      } else {
        graph.push({
          '@type': 'ItemList',
          name: 'Lost & Found Bangladesh',
          numberOfItems: lostFoundAnnouncements.length
        });
      }
    } else if (currentView === 'directory') {
      directoryListings.slice(0, 6).forEach(biz => {
        graph.push({
          '@type': 'LocalBusiness',
          name: biz.businessName,
          description: biz.description,
          telephone: biz.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: biz.address,
            addressLocality: biz.district,
            addressRegion: biz.division,
            addressCountry: 'BD'
          },
          url: biz.website || canonical
        });
      });
    } else if (currentView === 'deals') {
      if (activeDeal) {
        const dealExpired =
          Boolean(activeDeal.isExpired) ||
          activeDeal.availabilityStatus === 'expired' ||
          Boolean(activeDeal.expiresAt && Date.parse(activeDeal.expiresAt) <= Date.now());
        const dealImgUrl = activeDeal.imageUrl.startsWith('http')
          ? activeDeal.imageUrl
          : `${baseDomain}${activeDeal.imageUrl}`;
        graph.push({
          '@type': 'Product',
          name: language === 'en' ? activeDeal.titleEn : activeDeal.titleBn,
          description: language === 'en' ? activeDeal.descriptionEn : activeDeal.descriptionBn,
          image: dealImgUrl,
          brand: { '@type': 'Brand', name: activeDeal.merchantName },
          offers: {
            '@type': 'Offer',
            url: canonical,
            priceCurrency: 'BDT',
            price: Math.round(activeDeal.currentPricePaisa / 100),
            priceValidUntil: activeDeal.expiresAt ? activeDeal.expiresAt.slice(0, 10) : undefined,
            availability: dealExpired
              ? 'https://schema.org/Discontinued'
              : activeDeal.availabilityStatus === 'out_of_stock'
              ? 'https://schema.org/OutOfStock'
              : activeDeal.availabilityStatus === 'limited_stock'
              ? 'https://schema.org/LimitedAvailability'
              : 'https://schema.org/InStock',
            seller: { '@type': 'Organization', name: activeDeal.merchantName }
          }
        });
      } else {
        graph.push({
          '@type': 'OfferCatalog',
          name: language === 'en' ? 'Akhanei.Com Verified Deals & Discounts' : 'এখানেই যাচাইকৃত ডিলস ও ছাড়',
          url: canonical
        });
      }
    } else if (currentView === 'ai_tools') {
      if (activeAiTool) {
        const aiImgUrl = activeAiTool.logoUrl.startsWith('http')
          ? activeAiTool.logoUrl
          : `${baseDomain}${activeAiTool.logoUrl}`;
        graph.push({
          '@type': 'SoftwareApplication',
          name: language === 'en' ? activeAiTool.nameEn : activeAiTool.nameBn,
          description: language === 'en' ? activeAiTool.descriptionEn : activeAiTool.descriptionBn,
          image: aiImgUrl,
          url: canonical,
          applicationCategory: 'ProductivityApplication',
          operatingSystem: activeAiTool.platforms.join(', ') || 'Web',
          ...(activeAiTool.pricingModel === 'free' || activeAiTool.pricingModel === 'open_source'
            ? {
                offers: {
                  '@type': 'Offer',
                  price: '0',
                  priceCurrency: 'USD'
                }
              }
            : {})
        });
      } else {
        graph.push({
          '@type': 'CollectionPage',
          name: language === 'en' ? 'Akhanei.Com AI Tools & Productivity Directory' : 'এখানেই এআই টুলস ও প্রোডাক্টিভিটি ডিরেক্টরি',
          url: canonical
        });
      }
    } else if (currentView === 'bd_services') {
      if (activeBdService) {
        const steps = language === 'en' ? activeBdService.stepsEn : activeBdService.stepsBn;
        graph.push({
          '@type': 'HowTo',
          name: language === 'en' ? activeBdService.titleEn : activeBdService.titleBn,
          description: language === 'en' ? activeBdService.summaryEn : activeBdService.summaryBn,
          step: steps.map((txt, idx) => ({
            '@type': 'HowToStep',
            position: idx + 1,
            text: txt
          }))
        });
        const svcFaqs = language === 'en' ? activeBdService.faqsEn : activeBdService.faqsBn;
        if (svcFaqs.length > 0) {
          graph.push({
            '@type': 'FAQPage',
            mainEntity: svcFaqs.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a }
            }))
          });
        }
      } else {
        graph.push({
          '@type': 'CollectionPage',
          name: language === 'en' ? 'Bangladesh Digital Services Directory' : 'বাংলাদেশ ডিজিটাল সেবা ও নাগরিক তথ্য কেন্দ্র',
          url: canonical
        });
      }
    } else if (currentView === 'guides') {
      if (activeGuide) {
        const guideImgUrl = activeGuide.coverImage.startsWith('http')
          ? activeGuide.coverImage
          : `${baseDomain}${activeGuide.coverImage}`;
        graph.push({
          '@type': 'Article',
          headline: language === 'en' ? activeGuide.titleEn : activeGuide.titleBn,
          description: language === 'en' ? activeGuide.excerptEn : activeGuide.excerptBn,
          image: guideImgUrl,
          dateModified: activeGuide.lastUpdatedAt,
          author: {
            '@type': 'Organization',
            name: language === 'en' ? activeGuide.authorNameEn : activeGuide.authorNameBn
          },
          publisher: {
            '@type': 'Organization',
            name: 'Akhanei.Com'
          },
          mainEntityOfPage: canonical
        });
        const guideFaqs = language === 'en' ? activeGuide.faqsEn : activeGuide.faqsBn;
        if (guideFaqs.length > 0) {
          graph.push({
            '@type': 'FAQPage',
            mainEntity: guideFaqs.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a }
            }))
          });
        }
      } else {
        graph.push({
          '@type': 'CollectionPage',
          name: language === 'en' ? 'Akhanei.Com Knowledge & Evergreen Guides' : 'এখানেই ব্যবহারিক নলেজ গাইড',
          url: canonical
        });
      }
    } else if (currentView === 'education_jobs') {
      graph.push({
        '@type': 'CollectionPage',
        name: language === 'en' ? 'Weekly Education News & Teaching Job Circulars' : 'সাপ্তাহিক শিক্ষা খবর ও চাকরির বিজ্ঞাপন',
        url: canonical
      });
    } else if (activeTool) {
      graph.push({
        '@type': 'SoftwareApplication',
        name: language === 'en' ? activeTool.titleEn : activeTool.titleBn,
        description: language === 'en' ? activeTool.seoDescEn : activeTool.seoDescBn,
        applicationCategory: activeTool.view === 'calculators' ? 'FinanceApplication' : 'UtilitiesApplication',
        operatingSystem: 'Web',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'BDT'
        }
      });
      const faqs = language === 'en' ? activeTool.faqsEn : activeTool.faqsBn;
      if (faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: faqs.map(f => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a }
          }))
        });
      }
    }

    let ldScript = document.getElementById('akhanei-jsonld-schema') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'akhanei-jsonld-schema';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph
    });
  }, [
    language,
    currentView,
    classifiedSubFilter,
    selectedListingSlug,
    selectedProductId,
    seoConfigs,
    systemSettings,
    products,
    classifiedAds,
    rentals,
    lostFoundAnnouncements,
    directoryListings,
    fetchedDeal,
    fetchedAiTool,
    fetchedBdService,
    fetchedGuide,
    smartToolConfigs
  ]);

  return null;
};
