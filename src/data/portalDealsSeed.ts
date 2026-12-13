/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 1 Verified Deals & Merchants Seed Data
 * Grounded strictly in verified platform & vendor catalog entries with explicit pricing,
 * exact discount calculations, verification timestamps, and transparent disclosures.
 */

import type { PortalDealMerchant, PortalDeal } from '../types/portal.ts';

function calcDiscount(originalPaisa: number, currentPaisa: number): number {
  if (originalPaisa <= 0 || currentPaisa >= originalPaisa) return 0;
  return Math.round(((originalPaisa - currentPaisa) / originalPaisa) * 100);
}

export const INITIAL_DEAL_MERCHANTS: PortalDealMerchant[] = [
  {
    id: 'merch_akhanei_official',
    slug: 'akhanei-official-store',
    nameBn: 'এখানেই অফিসিয়াল স্টোর',
    nameEn: 'Akhanei.Com Official Store',
    logoUrl: '/assets/aistudio/akhanei_e0b8ec04.png',
    websiteUrl: 'https://akhanei.com/marketplace/?category=official',
    descriptionBn:
      'এখানেই (Akhanei.Com) প্ল্যাটফর্ম ইঞ্জিনিয়ারিং ও ইন-হাউস কমার্স টিম কর্তৃক পরিচালিত সরাসরি যাচাইকৃত ডিজিটাল ও স্মার্ট গ্যাজেট স্টোর।',
    descriptionEn:
      'Direct verified flagship store operated by the Akhanei.Com platform team for tested software, dropship packs, and sealed gadgets.',
    isVerified: true,
    isAffiliatePartner: false,
    disclosureNoteBn: 'এটি প্ল্যাটফর্মের নিজস্ব অফিসিয়াল স্টোর; তৃতীয় পক্ষের অ্যাফিলিয়েট কমিশন প্রযোজ্য নয়।',
    disclosureNoteEn: 'Direct platform-operated store; no third-party affiliate commission applies.'
  },
  {
    id: 'merch_bengal_digital',
    slug: 'bengal-digital-solutions',
    nameBn: 'বেঙ্গল ডিজিটাল সলিউশনস',
    nameEn: 'Bengal Digital Solutions',
    logoUrl: '/assets/images/biz_akhanei_tech_logo_1794989949439.jpg',
    websiteUrl: 'https://akhanei.com/directory/?business=biz_1',
    descriptionBn:
      'এনবিআর ভ্যাট/ট্যাক্স এক্সেল স্যুট, হসপিটাল ERP, কনস্ট্রাকশন কস্টিং ও এআই প্রম্পট অটোমেশন নির্মাতা যাচাইকৃত বাংলাদেশি সফটওয়্যার ভেন্ডর।',
    descriptionEn:
      'Verified Bangladesh software vendor specializing in NBR VAT/Tax Excel suites, ERP solutions, costing sheets, and AI prompt libraries.',
    isVerified: true,
    isAffiliatePartner: true,
    disclosureNoteBn:
      'পার্টনার লিংকের মাধ্যমে ক্রয়ে কোনো অতিরিক্ত মূল্য ছাড়াই Akhanei.Com প্ল্যাটফর্ম কমিশন পেতে পারে।',
    disclosureNoteEn:
      'Purchases through partner links may earn Akhanei.Com a transparent partner commission at zero extra cost to buyers.'
  },
  {
    id: 'merch_dhaka_creative',
    slug: 'dhaka-creative-lab',
    nameBn: 'ঢাকা ক্রিয়েটিভ ল্যাব',
    nameEn: 'Dhaka Creative Lab',
    logoUrl: '/assets/images/biz_padma_logistics_logo_1794989949717.jpg',
    websiteUrl: 'https://akhanei.com/marketplace/',
    descriptionBn:
      'ওয়ার্ডপ্রেস থিম, Figma + Tailwind UI সিস্টেম, বাংলা টাইপোগ্রাফি ফন্ট এবং স্মার্ট হোম সিকিউরিটি গ্যাজেটের যাচাইকৃত পরিবেশক।',
    descriptionEn:
      'Verified creator & brand merchant providing Bangla WordPress themes, UI design kits, typography packs, and smart home hardware.',
    isVerified: true,
    isAffiliatePartner: true,
    disclosureNoteBn:
      'ঢাকা ক্রিয়েটিভ ল্যাবের অ্যাফিলিয়েট ও স্পনসর্ড অফারসমূহে স্পষ্ট পার্টনার ব্যাজ প্রদর্শিত হয়।',
    disclosureNoteEn:
      'Affiliate and sponsored placements from Dhaka Creative Lab are clearly labeled across listings.'
  },
  {
    id: 'merch_ctg_dropship',
    slug: 'chattogram-digital-dropship-hub',
    nameBn: 'চট্টগ্রাম ডিজিটাল ও ড্রপশিপ হাব',
    nameEn: 'Chattogram Digital & Dropship Hub',
    logoUrl: '/assets/images/biz_ctg_marine_logo_1794989950175.jpg',
    websiteUrl: 'https://akhanei.com/marketplace/?category=dropshipping',
    descriptionBn:
      'বাংলাদেশি রিসেলার ও এফ-কমার্স উদ্যোক্তাদের জন্য যাচাইকৃত ওয়্যারহাউস ড্রপশিপিং ক্যাটালগ ও ইমপোর্ট সাপ্লাই হাব।',
    descriptionEn:
      'Verified wholesale & dropship supplier hub serving Bangladeshi F-commerce sellers and resellers.',
    isVerified: true,
    isAffiliatePartner: true,
    disclosureNoteBn:
      'রিসেলার/অ্যাফিলিয়েট প্রোগ্রামের আওতাভুক্ত পণ্যগুলোতে স্বচ্ছ কমিশন ও যাচাইয়ের তারিখ উল্লেখ থাকে।',
    disclosureNoteEn:
      'Partner catalog offers disclose affiliate commission terms and last verification timestamps.'
  }
];

export const INITIAL_PORTAL_DEALS: Omit<PortalDeal, 'isExpired' | 'createdAt'>[] = [
  {
    id: 'deal_01',
    slug: 'akhanei-smart-gadget-combo-2026',
    titleBn: 'এখানেই স্মার্ট গ্যাজেট কম্বো প্যাক ২০২৬ (অফিসিয়াল সিল্ড)',
    titleEn: 'Akhanei.Com Smart Gadget Combo Pack 2026 (Official Sealed)',
    descriptionBn:
      '১০০% অরিজিনাল সিল্ড প্যাক অ্যামোলেড স্মার্টওয়াচ, ANC ওয়্যারলেস ইয়ারবাডস ও স্মার্টফোন এক্সেসরিজ বান্ডেল—১২ মাসের অফিসিয়াল ওয়ারেন্টিসহ।',
    descriptionEn:
      '100% sealed retail combo featuring an AMOLED smartwatch, ANC wireless earbuds, and charging accessories with a 12-month official replacement warranty.',
    imageUrl: '/assets/images/new_smart_gadgets_1794510851912.jpg',
    category: 'smart_gadgets',
    originalPricePaisa: 1250000,
    currentPricePaisa: 980000,
    discountPercent: calcDiscount(1250000, 980000),
    couponCode: 'GADGET2026',
    merchantId: 'merch_akhanei_official',
    merchantName: 'এখানেই অফিসিয়াল স্টোর',
    officialUrl: '/marketplace/?product=akhanei-smart-gadget-combo-2026',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    isTrending: true,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    expiresAt: '2027-01-31T23:59:59Z',
    compareSpecs: {
      warranty: '12 Months Official',
      delivery: '24h Dhaka / 48h 64 Districts',
      license_or_pack: 'Retail Sealed Combo + Invoice',
      resell_ready: 'Yes (Wholesale Tier Available)'
    },
    marketplaceProductId: 'prod_6',
    isPublished: true
  },
  {
    id: 'deal_02',
    slug: 'akhanei-official-dropshipper-starter-pack',
    titleBn: 'অফিসিয়াল ড্রপশিপার ও রিসেলার স্টার্টার প্যাক (৫৩% ছাড়)',
    titleEn: 'Official Zero-Investment Dropshipper Starter Pack (53% Off)',
    descriptionBn:
      '১,২০০+ চাহিদাসম্পন্ন নতুন পণ্যের পাইকারি প্রাইস লিস্ট, HD ছবি এবং সরাসরি ক্রেতার ঠিকানায় ক্যাশ-অন-ডেলিভারি সাপোর্টসহ রিসেলার কার্ড।',
    descriptionEn:
      'Warehouse catalog access to 1,200+ ready-stock products with HD creatives and nationwide Cash-on-Delivery fulfillment in 64 districts.',
    imageUrl: '/assets/images/dropship_zero_invest_kit_1794989792040.jpg',
    category: 'business_resell',
    originalPricePaisa: 200000,
    currentPricePaisa: 95000,
    discountPercent: calcDiscount(200000, 95000),
    couponCode: 'RESELL53',
    merchantId: 'merch_akhanei_official',
    merchantName: 'এখানেই অফিসিয়াল স্টোর',
    officialUrl: '/marketplace/?product=akhanei-official-dropshipper-reseller-starter-pack',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    isTrending: true,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    expiresAt: '2027-02-15T23:59:59Z',
    compareSpecs: {
      warranty: 'Verified Platform Fulfillment',
      delivery: 'Instant Digital Vault Access',
      license_or_pack: 'Reseller Verified License (25 Downloads)',
      resell_ready: 'Yes (24h Profit Settlement)'
    },
    marketplaceProductId: 'prod_19',
    isPublished: true
  },
  {
    id: 'deal_03',
    slug: 'smart-home-4k-wifi-camera-biometric-lock-kit',
    titleBn: 'স্মার্ট হোম ৪কে ওয়াইফাই ক্যামেরা ও বায়োমেট্রিক ডোর-লক কিট',
    titleEn: 'Smart Home 4K WiFi Security Camera & Biometric Door Lock Kit',
    descriptionBn:
      'বাসা ও অফিসের নিরাপত্তায় নাইট-ভিশন ওয়াইফাই ক্যামেরা ও ফিঙ্গারপ্রিন্ট স্মার্ট ডোর লক—১৮ মাসের সার্ভিস ওয়ারেন্টি ও ফ্রি ঢাকা ইনস্টলেশনসহ।',
    descriptionEn:
      'Night-vision 4K WiFi security camera and biometric smart door lock kit with mobile app monitoring and 18-month service warranty.',
    imageUrl: '/assets/images/smart_wifi_doorlock_kit_1794989791137.jpg',
    category: 'smart_gadgets',
    originalPricePaisa: 890000,
    currentPricePaisa: 740000,
    discountPercent: calcDiscount(890000, 740000),
    couponCode: 'SECUREHOME',
    merchantId: 'merch_dhaka_creative',
    merchantName: 'ঢাকা ক্রিয়েটিভ ল্যাব',
    officialUrl: '/marketplace/?product=smart-home-4k-wifi-camera-biometric-lock-kit',
    affiliateUrl: '/affiliate/?product=prod_18&partner=akhanei',
    isAffiliate: true,
    isSponsored: true,
    isFeatured: true,
    isTrending: false,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-07T16:30:00Z',
    expiresAt: '2027-01-20T23:59:59Z',
    compareSpecs: {
      warranty: '18 Months Service Warranty',
      delivery: 'Free Dhaka Install + 64-District COD',
      license_or_pack: 'Hardware Kit + App Guide PDF',
      resell_ready: 'Yes (Dealer Rate ৳6,300)'
    },
    marketplaceProductId: 'prod_18',
    isPublished: true
  },
  {
    id: 'deal_04',
    slug: 'akhanei-multivendor-marketplace-source-code',
    titleBn: 'এখানেই কমপ্লিট মাল্টিভেন্ডর মার্কেটপ্লেস ফুল সোর্স কোড',
    titleEn: 'Complete Multivendor Marketplace Full Source Code & DB',
    descriptionBn:
      'TypeScript React + Express + PostgreSQL ভিত্তিক পূর্ণাঙ্গ মাল্টিভেন্ডর মার্কেটপ্লেস ও ক্লাসিফায়েড সোর্স কোড—বিকাশ/নগদ রেডি এবং মাস্টার রাইটস অপশনসহ।',
    descriptionEn:
      'Production TypeScript React, Express & PostgreSQL multivendor marketplace source code with audit-ready ledger and local payment hooks.',
    imageUrl: '/assets/images/multivendor_code_screen_1794989787508.jpg',
    category: 'scripts_software',
    originalPricePaisa: 850000,
    currentPricePaisa: 650000,
    discountPercent: calcDiscount(850000, 650000),
    couponCode: null,
    merchantId: 'merch_akhanei_official',
    merchantName: 'এখানেই অফিসিয়াল স্টোর',
    officialUrl: '/marketplace/?product=akhanei-complete-multivendor-marketplace-system',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    isTrending: false,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    expiresAt: '2027-03-01T23:59:59Z',
    compareSpecs: {
      warranty: 'Lifetime Security Patches',
      delivery: '142.5 MB ZIP Instant Vault',
      license_or_pack: 'Single Domain / Commercial / MRR',
      resell_ready: 'Yes (Master Resell Rights)'
    },
    marketplaceProductId: 'prod_1',
    isPublished: true
  },
  {
    id: 'deal_05',
    slug: 'bangladesh-vat-tax-payroll-excel-suite-2026',
    titleBn: 'বাংলাদেশ ভ্যাট, ট্যাক্স ও পেরোল অটোমেশন এক্সেল স্যুট ২০২৬',
    titleEn: 'Bangladesh VAT, Tax & Payroll Automation Excel Suite 2026',
    descriptionBn:
      'এনবিআর অর্থ আইন ২০২৫-২৬ অনুযায়ী স্বয়ংক্রিয় মূসক ৬.৩/৯.১ রিটার্ন, TDS এবং বেতন-ভাতা পেরোল শিট—সহজ বাংলা গাইডসহ ৩৩% ছাড়ে।',
    descriptionEn:
      'NBR-aligned automated Mushak 6.3/9.1 templates, TDS calculations, and payroll payslip generators built for Bangladesh businesses.',
    imageUrl: '/assets/images/vat_tax_excel_suite_1794989787612.jpg',
    category: 'templates_design',
    originalPricePaisa: 180000,
    currentPricePaisa: 120000,
    discountPercent: calcDiscount(180000, 120000),
    couponCode: 'BDTAX26',
    merchantId: 'merch_bengal_digital',
    merchantName: 'বেঙ্গল ডিজিটাল সলিউশনস',
    officialUrl: '/marketplace/?product=bangladesh-vat-tax-payroll-automation-suite',
    affiliateUrl: '/affiliate/?product=prod_2&partner=akhanei',
    isAffiliate: true,
    isSponsored: false,
    isFeatured: false,
    isTrending: true,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-08T06:00:00Z',
    expiresAt: '2027-02-28T23:59:59Z',
    compareSpecs: {
      warranty: 'FY 2025-26 Law Aligned',
      delivery: '18.2 MB XLSX + PDF Guide',
      license_or_pack: '1 Company / 50-Client Firm',
      resell_ready: 'Yes (Resell Rights Tier)'
    },
    marketplaceProductId: 'prod_2',
    isPublished: true
  },
  {
    id: 'deal_06',
    slug: 'real-estate-construction-budget-excel-suite',
    titleBn: 'রিয়েল এস্টেট, কনস্ট্রাকশন বাজেট ও কস্টিং এক্সেল মাস্টার স্যুট',
    titleEn: 'Real Estate & Construction Project Costing Excel Master Suite',
    descriptionBn:
      'ভবন নির্মাণে রড-সিমেন্ট-বালির স্বয়ংক্রিয় হিসাব, ফ্ল্যাট কিস্তি ট্র্যাকার ও প্রজেক্ট বাজেটিং টেমপ্লেট ২৫+ ড্যাশবোর্ড—৩৮% ছাড়ে।',
    descriptionEn:
      '25+ automated Excel estimation dashboards for rebar, cement, concrete costing, flat installment tracking, and contractor schedules.',
    imageUrl: '/assets/images/realestate_costing_sheet_1794989789401.jpg',
    category: 'templates_design',
    originalPricePaisa: 160000,
    currentPricePaisa: 99000,
    discountPercent: calcDiscount(160000, 99000),
    couponCode: null,
    merchantId: 'merch_bengal_digital',
    merchantName: 'বেঙ্গল ডিজিটাল সলিউশনস',
    officialUrl: '/marketplace/?product=real-estate-construction-budget-excel-suite',
    affiliateUrl: '/affiliate/?product=prod_12&partner=akhanei',
    isAffiliate: true,
    isSponsored: false,
    isFeatured: false,
    isTrending: false,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-07T11:00:00Z',
    expiresAt: '2027-01-25T23:59:59Z',
    compareSpecs: {
      warranty: 'Unlocked Formula Access',
      delivery: '24.5 MB XLSX / XLSM',
      license_or_pack: 'Personal / Consulting Team',
      resell_ready: 'Yes'
    },
    marketplaceProductId: 'prod_12',
    isPublished: true
  },
  {
    id: 'deal_07',
    slug: 'bangladesh-ecommerce-figma-tailwind-ui-kit',
    titleBn: 'বাংলাদেশি ই-কমার্স ও কর্পোরেট Figma + Tailwind UI ডিজাইন সিস্টেম',
    titleEn: 'Bangladesh E-Commerce Figma + Tailwind UI Design System',
    descriptionBn:
      '১২০+ রেসপন্সিভ ওয়েব ও মোবাইল UI স্ক্রিন, বাংলা টাইপোগ্রাফি স্কেল ও বিকাশ/নগদ চেকআউট ফ্লো কিট—৩৪% বিশেষ ছাড়ে।',
    descriptionEn:
      '120+ responsive web/mobile UI screens with Bangla typography tokens and local checkout flows in Figma + Tailwind TSX.',
    imageUrl: '/assets/images/figma_tailwind_ui_kit_1794989790332.jpg',
    category: 'templates_design',
    originalPricePaisa: 220000,
    currentPricePaisa: 145000,
    discountPercent: calcDiscount(220000, 145000),
    couponCode: null,
    merchantId: 'merch_dhaka_creative',
    merchantName: 'ঢাকা ক্রিয়েটিভ ল্যাব',
    officialUrl: '/marketplace/?product=bangladesh-ecommerce-figma-tailwind-ui-kit',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: true,
    isFeatured: false,
    isTrending: true,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-07T14:20:00Z',
    expiresAt: '2027-02-10T23:59:59Z',
    compareSpecs: {
      warranty: 'Free v2.4 Updates',
      delivery: '54 MB FIG, TSX & HTML',
      license_or_pack: 'Solo Designer / Agency Unlimited',
      resell_ready: 'No (Client Projects Included)'
    },
    marketplaceProductId: 'prod_13',
    isPublished: true
  },
  {
    id: 'deal_08',
    slug: '150-eid-festival-fcommerce-psd-canva-pack',
    titleBn: '১৫০+ ঈদ, উৎসব ও এফ-কমার্স সোশ্যাল মিডিয়া PSD ও Canva প্যাক',
    titleEn: '150+ Eid & F-Commerce Social Media PSD & Canva Pack',
    descriptionBn:
      'ফেসবুক বুস্টিং ব্যানার, ফ্ল্যাশ সেল, কম্বো অফার এবং উৎসবের শুভেচ্ছা পোস্টারের ১৫০+ এডিটেবল PSD ও Canva টেমপ্লেট—৪১% ছাড়।',
    descriptionEn:
      '150+ fully editable layered PSD and 1-click Canva social media banner templates tailored for F-commerce campaigns.',
    imageUrl: '/assets/images/eid_social_canva_pack_1794989790404.jpg',
    category: 'templates_design',
    originalPricePaisa: 150000,
    currentPricePaisa: 89000,
    discountPercent: calcDiscount(150000, 89000),
    couponCode: 'CANVA41',
    merchantId: 'merch_dhaka_creative',
    merchantName: 'ঢাকা ক্রিয়েটিভ ল্যাব',
    officialUrl: '/marketplace/?product=150-eid-festival-fcommerce-psd-canva-pack',
    affiliateUrl: '/affiliate/?product=prod_14&partner=akhanei',
    isAffiliate: true,
    isSponsored: false,
    isFeatured: false,
    isTrending: true,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-08T05:15:00Z',
    expiresAt: '2027-03-15T23:59:59Z',
    compareSpecs: {
      warranty: 'v5.0 Template Updates',
      delivery: '340 MB PSD + Canva Links',
      license_or_pack: 'Personal Shop / Resell Rights',
      resell_ready: 'Yes'
    },
    marketplaceProductId: 'prod_14',
    isPublished: true
  },
  {
    id: 'deal_09',
    slug: 'bangladesh-ecommerce-dropshipping-handbook',
    titleBn: 'বাংলাদেশ ই-কমার্স ও ড্রপশিপিং মাস্টার হ্যান্ডবুক (৪৫% ছাড়)',
    titleEn: 'Bangladesh E-Commerce & Dropshipping Master Handbook (45% Off)',
    descriptionBn:
      '৩২০ পৃষ্ঠার পূর্ণাঙ্গ অনলাইন ব্যবসা হ্যান্ডবুক—ট্রেড লাইসেন্স, টিআইএন/বিআইএন, বিকাশ মার্চেন্ট ও কুরিয়ার সাপ্লাই চেইন নির্দেশিকা।',
    descriptionEn:
      '320-page practical handbook covering BD trade license, BIN/TIN compliance, merchant gateways, and wholesale sourcing.',
    imageUrl: '/assets/images/ecommerce_handbook_ebook_1794989788120.jpg',
    category: 'ebooks_learning',
    originalPricePaisa: 100000,
    currentPricePaisa: 55000,
    discountPercent: calcDiscount(100000, 55000),
    couponCode: null,
    merchantId: 'merch_akhanei_official',
    merchantName: 'এখানেই অফিসিয়াল স্টোর',
    officialUrl: '/marketplace/?product=bangladesh-ecommerce-dropshipping-handbook',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: false,
    isTrending: false,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-08T07:45:00Z',
    expiresAt: '2027-02-20T23:59:59Z',
    compareSpecs: {
      warranty: '2026 Revised Edition',
      delivery: '45 MB PDF + EPUB',
      license_or_pack: 'Single Reader / Reseller Pack',
      resell_ready: 'Yes'
    },
    marketplaceProductId: 'prod_4',
    isPublished: true
  },
  {
    id: 'deal_10',
    slug: 'software-engineer-fcommerce-ai-prompt-pack',
    titleBn: 'সফটওয়্যার ইঞ্জিনিয়ার ও এফ-কমার্স অটোমেশন এআই প্রম্পট প্যাক',
    titleEn: 'Software Engineer & F-Commerce AI Prompt Automation Pack',
    descriptionBn:
      'কোডিং ডিবাগিং, রিঅ্যাক্ট আর্কিটেকচার, প্রোডাক্ট ফটোগ্রাফি এবং মেটা অ্যাডস এ/বি টেস্টিংয়ের ৮০০+ যাচাইকৃত এআই প্রম্পট।',
    descriptionEn:
      '800+ tested prompts for Claude, ChatGPT, Cursor & Midjourney covering software engineering, Bangla copywriting, and product visuals.',
    imageUrl: '/assets/images/ai_coding_automation_pack_1794989791559.jpg',
    category: 'ai_productivity_packs',
    originalPricePaisa: 110000,
    currentPricePaisa: 65000,
    discountPercent: calcDiscount(110000, 65000),
    couponCode: 'AIPROMPT41',
    merchantId: 'merch_bengal_digital',
    merchantName: 'বেঙ্গল ডিজিটাল সলিউশনস',
    officialUrl: '/marketplace/?product=software-engineer-fcommerce-ai-prompt-pack',
    affiliateUrl: '/affiliate/?product=prod_17&partner=akhanei',
    isAffiliate: true,
    isSponsored: false,
    isFeatured: true,
    isTrending: true,
    availabilityStatus: 'in_stock',
    lastVerifiedAt: '2026-12-08T04:00:00Z',
    expiresAt: '2027-01-30T23:59:59Z',
    compareSpecs: {
      warranty: 'v3.0 Multi-Model Tuned',
      delivery: '15.8 MB Notion + Markdown + PDF',
      license_or_pack: 'Personal / Agency Team (50 seats)',
      resell_ready: 'No'
    },
    marketplaceProductId: 'prod_17',
    isPublished: true
  },
  {
    id: 'deal_11',
    slug: 'bangla-newspro-v4-wordpress-theme',
    titleBn: 'Bangla NewsPro v4.2 — বাংলা অনলাইন নিউজ পোর্টাল ওয়ার্ডপ্রেস থিম',
    titleEn: 'Bangla NewsPro v4.2 — High-Speed Bangla News Portal WordPress Theme',
    descriptionBn:
      'Core Web Vitals ৯৫+ স্কোর, ইউনিকোড বাংলা ফন্ট, ই-পেপার মডিউল ও অ্যাডসেন্স রেডি লেআউটসহ ওয়ার্ডপ্রেস নিউজ থিম—সীমিত স্টক অফার।',
    descriptionEn:
      'SEO-ready Bangla online newspaper & magazine WordPress theme with e-paper support, breaking ticker, and AdSense placements.',
    imageUrl: '/assets/images/bangla_news_portal_theme_1794989793436.jpg',
    category: 'scripts_software',
    originalPricePaisa: 145000,
    currentPricePaisa: 99000,
    discountPercent: calcDiscount(145000, 99000),
    couponCode: null,
    merchantId: 'merch_dhaka_creative',
    merchantName: 'ঢাকা ক্রিয়েটিভ ল্যাব',
    officialUrl: '/marketplace/?product=bangla-newspro-v4-wordpress-theme',
    affiliateUrl: '/affiliate/?product=dp_niche_201&partner=akhanei',
    isAffiliate: true,
    isSponsored: false,
    isFeatured: false,
    isTrending: false,
    availabilityStatus: 'limited_stock',
    lastVerifiedAt: '2026-12-06T12:00:00Z',
    expiresAt: '2027-01-15T23:59:59Z',
    compareSpecs: {
      warranty: 'Lifetime Theme Updates',
      delivery: '28.4 MB ZIP + Docs',
      license_or_pack: '1 Site / Unlimited Client Sites',
      resell_ready: 'Yes'
    },
    marketplaceProductId: 'dp_niche_201',
    isPublished: true
  },
  {
    id: 'deal_12',
    slug: 'luxury-watch-kitchen-dropship-november-promo',
    titleBn: 'লাক্সারি ঘড়ি ও স্মার্ট কিচেন ড্রপশিপিং সাপ্লায়ার প্যাক (নভেম্বর ফ্ল্যাশ — মেয়াদোত্তীর্ণ)',
    titleEn: 'Luxury Watch & Smart Kitchen Dropship Pack (November Flash — Expired)',
    descriptionBn:
      '৩০০+ ম্যানস ওয়াচ ও স্মার্ট কিচেন গ্যাজেটের ইমপোর্টার ড্রপশিপিং ক্যাটালগের নভেম্বর প্রমোশনাল ডিল (মেয়াদ ৩০ নভেম্বর ২০২৬ সমাপ্ত)।',
    descriptionEn:
      'Promotional wholesale catalog deal for 300+ watches and smart kitchen gadgets (promotional campaign window closed Nov 30, 2026).',
    imageUrl: '/assets/images/luxury_watch_sunglass_lot_1794989791425.jpg',
    category: 'business_resell',
    originalPricePaisa: 180000,
    currentPricePaisa: 110000,
    discountPercent: calcDiscount(180000, 110000),
    couponCode: 'NOVFLASH39',
    merchantId: 'merch_ctg_dropship',
    merchantName: 'চট্টগ্রাম ডিজিটাল ও ড্রপশিপ হাব',
    officialUrl: '/marketplace/?product=luxury-watch-kitchen-wholesale-dropship-pack',
    affiliateUrl: '/affiliate/?product=prod_20&partner=akhanei',
    isAffiliate: true,
    isSponsored: false,
    isFeatured: false,
    isTrending: false,
    availabilityStatus: 'expired',
    lastVerifiedAt: '2026-11-28T10:00:00Z',
    expiresAt: '2026-11-30T23:59:59Z',
    compareSpecs: {
      warranty: 'Archive Reference',
      delivery: '52.4 MB CSV + Gallery',
      license_or_pack: 'Reseller / Master Distributor',
      resell_ready: 'Yes (Active via Regular Catalog)'
    },
    marketplaceProductId: 'prod_20',
    isPublished: true
  }
];
