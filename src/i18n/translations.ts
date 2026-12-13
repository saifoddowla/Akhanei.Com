/**
 * @license
 * Akhanei (এখানেই) — Bilingual (Bengali + English) Translation Dictionary & Portal Catalog Metadata
 */

export type AppLanguage = 'bn' | 'en';

export interface PortalDirectoryEntry {
  id: string;
  view: string;
  slug: string;
  category: 'tools' | 'calculators' | 'deals' | 'ai_tools' | 'bd_services' | 'guides';
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  keywords: string[];
  badgeBn?: string;
  badgeEn?: string;
}

export const PORTAL_CATALOG_ENTRIES: PortalDirectoryEntry[] = [
  {
    id: 'tool-img-compress',
    view: 'tools',
    slug: 'image-compressor',
    category: 'tools',
    titleBn: 'ইমেজ কম্প্রেসর (Image Compressor)',
    titleEn: 'Image Compressor',
    descBn: 'ব্রাউজারেই ছবির মান ঠিক রেখে JPG, PNG ও WebP সাইজ কমান।',
    descEn: 'Reduce JPG, PNG & WebP file sizes right inside your browser.',
    keywords: ['image', 'compress', 'photo', 'kb', 'ছবি', 'কম্প্রেস', 'সাইজ'],
    badgeBn: 'ব্রাউজার প্রাইভেট',
    badgeEn: 'Client-Side'
  },
  {
    id: 'tool-img-convert',
    view: 'tools',
    slug: 'image-converter',
    category: 'tools',
    titleBn: 'ইমেজ কনভার্টার (JPG / PNG / WebP)',
    titleEn: 'Image Format Converter',
    descBn: 'JPG, PNG ও WebP ফরম্যাটে মুহূর্তেই ছবি রূপান্তর করুন।',
    descEn: 'Convert photos between JPG, PNG, and WebP formats instantly.',
    keywords: ['webp', 'png', 'jpg', 'convert', 'ইমেজ', 'কনভার্ট'],
    badgeBn: 'ইন্সট্যান্ট',
    badgeEn: 'Instant'
  },
  {
    id: 'tool-img-resize',
    view: 'tools',
    slug: 'image-resizer',
    category: 'tools',
    titleBn: 'ইমেজ রিসাইজার (Image Resizer)',
    titleEn: 'Image Resizer',
    descBn: 'পিক্সেল, শতাংশ ও ডকুমেন্ট/পাসপোর্ট প্রিসেট অনুযায়ী ছবি রিসাইজ করুন।',
    descEn: 'Resize images by pixels, percentage, or social/document presets.',
    keywords: ['resize', 'pixel', 'passport', 'nid', 'রিসাইজ', 'পিক্সেল'],
    badgeBn: 'প্রিসেট রেডি',
    badgeEn: 'Aspect-Locked'
  },
  {
    id: 'tool-pdf-merge',
    view: 'tools',
    slug: 'pdf-merge',
    category: 'tools',
    titleBn: 'পিডিএফ মার্জ (PDF Merge)',
    titleEn: 'PDF Merge (Combine PDFs)',
    descBn: 'একাধিক পিডিএফ ফাইল পছন্দমতো ক্রমে একটি ফাইলে যুক্ত করুন।',
    descEn: 'Combine multiple PDF documents locally in custom page order.',
    keywords: ['pdf', 'merge', 'combine', 'পিডিএফ', 'মার্জ'],
    badgeBn: 'সিকিউর লোকাল',
    badgeEn: 'Private'
  },
  {
    id: 'tool-pdf-split',
    view: 'tools',
    slug: 'pdf-split',
    category: 'tools',
    titleBn: 'পিডিএফ স্প্লিট (PDF Split)',
    titleEn: 'PDF Split & Extractor',
    descBn: 'পিডিএফ থেকে নির্দিষ্ট পৃষ্ঠা রেঞ্জ বা সব পৃষ্ঠা আলাদা করুন।',
    descEn: 'Extract page ranges or split every page into separate PDFs.',
    keywords: ['pdf', 'split', 'extract', 'pages', 'স্প্লিট', 'পিডিএফ'],
    badgeBn: 'রেঞ্জ ও ZIP',
    badgeEn: 'Range & ZIP'
  },
  {
    id: 'tool-img-to-pdf',
    view: 'tools',
    slug: 'image-to-pdf',
    category: 'tools',
    titleBn: 'ইমেজ টু পিডিএফ (Image to PDF)',
    titleEn: 'Image to PDF Converter',
    descBn: 'JPG, PNG ও WebP ছবি সাজিয়ে A4 বা কাস্টম সাইজের পিডিএফ বানান।',
    descEn: 'Convert multiple photos into a clean A4 or custom PDF document.',
    keywords: ['image to pdf', 'jpg to pdf', 'scan', 'ইমেজ টু পিডিএফ'],
    badgeBn: 'A4 / Letter',
    badgeEn: 'A4 / Letter'
  },
  {
    id: 'tool-pdf-to-img',
    view: 'tools',
    slug: 'pdf-to-image',
    category: 'tools',
    titleBn: 'পিডিএফ টু ইমেজ (PDF to PNG / JPG)',
    titleEn: 'PDF to Image Converter',
    descBn: 'পিডিএফ ডকুমেন্টের পৃষ্ঠাগুলোকে উচ্চমানের PNG বা JPG ছবি বানান।',
    descEn: 'Render PDF pages into high-resolution PNG or JPG images.',
    keywords: ['pdf to image', 'pdf to png', 'pdf to jpg', 'পিডিএফ টু ইমেজ'],
    badgeBn: 'HD রেন্ডার',
    badgeEn: 'HD Render'
  },
  {
    id: 'tool-currency',
    view: 'tools',
    slug: 'currency-converter',
    category: 'tools',
    titleBn: 'কারেন্সি ও টাকা কনভার্টার (BDT / USD / EUR / SAR)',
    titleEn: 'Currency Converter (BDT & Global)',
    descBn: 'BDT, USD, EUR, GBP, SAR ও AED রূপান্তর (লাইভ API বা ম্যানুয়াল রেট)।',
    descEn: 'Convert BDT, USD, EUR, GBP, SAR, AED with verified API or manual rate.',
    keywords: ['currency', 'dollar', 'bdt', 'taka', 'usd', 'sar', 'টাকা', 'ডলার', 'কারেন্সি'],
    badgeBn: 'গ্লোবাল',
    badgeEn: 'Global'
  },
  {
    id: 'calc-vat',
    view: 'calculators',
    slug: 'vat-calculator',
    category: 'calculators',
    titleBn: 'বাংলাদেশ ভ্যাট ক্যালকুলেটর (VAT Calculator BD)',
    titleEn: 'Bangladesh VAT Calculator',
    descBn: '১৫%, ১০%, ৭.৫%, ৫% ও কাস্টম হারে ভ্যাট যোগ ও আলাদা করুন।',
    descEn: 'Calculate inclusive and exclusive Bangladesh VAT amounts.',
    keywords: ['vat', '15%', 'bangladesh', 'ভ্যাট', 'ট্যাক্স'],
    badgeBn: 'বাংলাদেশ VAT',
    badgeEn: 'BD VAT'
  },
  {
    id: 'calc-tax',
    view: 'calculators',
    slug: 'tax-calculator',
    category: 'calculators',
    titleBn: 'বাংলাদেশ আয়কর ক্যালকুলেটর (Income Tax BD)',
    titleEn: 'Bangladesh Income Tax Estimator',
    descBn: 'করমুক্ত সীমা, স্ল্যাব ভিত্তিক আনুমানিক আয়কর ও বিনিয়োগ রেয়াত।',
    descEn: 'Estimate Bangladesh personal income tax slabs and investment rebate.',
    keywords: ['tax', 'nbr', 'income tax', 'আয়কর', 'ট্যাক্স'],
    badgeBn: 'স্বচ্ছ স্ল্যাব',
    badgeEn: 'Tax Estimator'
  },
  {
    id: 'calc-remittance',
    view: 'calculators',
    slug: 'remittance-calculator',
    category: 'calculators',
    titleBn: 'রেমিট্যান্স ক্যালকুলেটর (২.৫% সরকারি প্রণোদনা)',
    titleEn: 'Remittance & Cash Incentive Calculator',
    descBn: 'বৈধ চ্যানেলে পাঠানো রেমিট্যান্স ও ২.৫% সরকারি প্রণোদনা হিসাব।',
    descEn: 'Estimate net BDT remittance payout with 2.5% incentive and fees.',
    keywords: ['remittance', 'incentive', 'probashi', 'রেমিট্যান্স', 'প্রণোদনা'],
    badgeBn: '২.৫% প্রণোদনা',
    badgeEn: '2.5% Incentive'
  },
  {
    id: 'calc-freelancer',
    view: 'calculators',
    slug: 'freelancer-income-calculator',
    category: 'calculators',
    titleBn: 'ফ্রিল্যান্সার আয় ও নিট প্রফিট ক্যালকুলেটর',
    titleEn: 'Freelancer Net Income Calculator',
    descBn: 'মার্কেটপ্লেস ফি, উইথড্রয়াল চার্জ ও বিনিময় হার বাদে নিট টাকা হিসাব।',
    descEn: 'Compute freelancer net BDT take-home pay after platform & FX fees.',
    keywords: ['freelancer', 'upwork', 'fiverr', 'payoneer', 'ফ্রিল্যান্সার'],
    badgeBn: 'ফ্রিল্যান্সার',
    badgeEn: 'Freelancer'
  },
  {
    id: 'calc-loan-emi',
    view: 'calculators',
    slug: 'loan-emi-calculator',
    category: 'calculators',
    titleBn: 'লোন EMI ক্যালকুলেটর (Loan EMI BD)',
    titleEn: 'Loan EMI & Amortization Calculator',
    descBn: 'মাসিক কিস্তি (EMI), মোট সুদ এবং প্রারম্ভিক পরিশোধ তালিকা দেখুন।',
    descEn: 'Compute monthly loan installment (EMI), total interest, and schedule.',
    keywords: ['loan', 'emi', 'bank', 'interest', 'লোন', 'কিস্তি'],
    badgeBn: 'অ্যামোর্টাইজেশন',
    badgeEn: 'EMI Schedule'
  },
  {
    id: 'calc-dps',
    view: 'calculators',
    slug: 'dps-calculator',
    category: 'calculators',
    titleBn: 'ডিপিএস ক্যালকুলেটর (DPS Savings BD)',
    titleEn: 'DPS & Recurring Savings Calculator',
    descBn: 'মাসিক সঞ্চয়, ব্যাংকের মুনাফা হার ও উৎস কর বাদে ম্যাচুরিটি হিসাব।',
    descEn: 'Project DPS maturity value with compounding and source tax options.',
    keywords: ['dps', 'savings', 'bank', 'maturity', 'ডিপিএস', 'সঞ্চয়'],
    badgeBn: 'সোর্স ট্যাক্স',
    badgeEn: 'DPS Savings'
  },
  {
    id: 'calc-profit-margin',
    view: 'calculators',
    slug: 'profit-margin-calculator',
    category: 'calculators',
    titleBn: 'প্রফিট মার্জিন ও মার্কআপ ক্যালকুলেটর',
    titleEn: 'Profit Margin & Markup Calculator',
    descBn: 'ক্রয়মূল্য, অতিরিক্ত খরচ ও বিক্রয়মূল্য অনুযায়ী লাভ ও মার্জিন %।',
    descEn: 'Analyze per-unit profit, margin %, markup %, and total batch profit.',
    keywords: ['profit', 'margin', 'markup', 'ecommerce', 'লাভ', 'মার্জিন'],
    badgeBn: 'ব্যবসায়িক',
    badgeEn: 'Business'
  },
  {
    id: 'hub-deals',
    view: 'deals',
    slug: 'deals-compare',
    category: 'deals',
    titleBn: 'ডিলস, কুপন ও প্রাইস কম্পারিজন হাব',
    titleEn: 'Deals, Offers & Price Comparison Hub',
    descBn: 'জনপ্রিয় ই-কমার্স ও আমাদের মার্কেটপ্লেসের সাশ্রয়ী ডিল এবং মূল্য তুলনা।',
    descEn: 'Compare verified product offers, merchant discounts, and marketplace deals.',
    keywords: ['deals', 'discount', 'offer', 'price', 'compare', 'ডিল', 'ছাড়', 'দাম'],
    badgeBn: 'স্মার্ট শপিং',
    badgeEn: 'Deals'
  },
  {
    id: 'hub-ai-tools',
    view: 'ai_tools',
    slug: 'ai-directory',
    category: 'ai_tools',
    titleBn: 'এআই টুলস ডিরেক্টরি (AI Tools Directory)',
    titleEn: 'AI Tools & Productivity Directory',
    descBn: 'লেখা, ডিজাইন, কোডিং, ভিডিও ও ব্যবসার জন্য ফ্রি ও প্রিমিয়াম এআই টুলের গাইড।',
    descEn: 'Curated directory of free and freemium AI tools for writing, design, coding, and business.',
    keywords: ['ai', 'chatgpt', 'gemini', 'automation', 'এআই', 'টুলস'],
    badgeBn: 'ডিরেক্টরি',
    badgeEn: 'Directory'
  },
  {
    id: 'hub-bd-services',
    view: 'bd_services',
    slug: 'bd-digital-services',
    category: 'bd_services',
    titleBn: 'বাংলাদেশ ডিজিটাল সেবা গাইড (NID, পাসপোর্ট, ই-টিন)',
    titleEn: 'Bangladesh Digital Services Guide',
    descBn: 'এনআইডি, ই-পাসপোর্ট, জন্ম নিবন্ধন, ই-টিন, ড্রাইভিং লাইসেন্স ও এমএফএস তথ্য।',
    descEn: 'Step-by-step official reference guides for NID, e-Passport, Birth Reg, e-TIN, and MFS.',
    keywords: ['nid', 'passport', 'tin', 'birth', 'bkash', 'nagad', 'সেবা', 'পাসপোর্ট'],
    badgeBn: 'নাগরিক তথ্য',
    badgeEn: 'BD Services'
  },
  {
    id: 'hub-guides',
    view: 'guides',
    slug: 'knowledge-guides',
    category: 'guides',
    titleBn: 'ব্যবহারিক গাইড ও এভারগ্রিন টিউটোরিয়াল',
    titleEn: 'Evergreen Practical Guides & Tutorials',
    descBn: 'ফ্রিল্যান্সিং, ডিজিটাল নিরাপত্তা, অনলাইন ব্যবসা ও দৈনন্দিন টেক গাইড।',
    descEn: 'Practical guides on freelancing, online safety, digital tools, and e-commerce.',
    keywords: ['guide', 'tutorial', 'blog', 'article', 'গাইড', 'টিউটোরিয়াল'],
    badgeBn: 'নলেজ হাব',
    badgeEn: 'Guides'
  }
];

export const TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  // Brand & Taglines
  'brand.name': {
    bn: 'এখানেই (Akhanei.Com)',
    en: 'Akhanei.Com'
  },
  'brand.tagline': {
    bn: 'আপনার প্রতিদিনের ডিজিটাল ঠিকানা — Akhanei.Com',
    en: 'Your Everyday Digital Destination — Akhanei.Com'
  },
  'brand.promise': {
    bn: 'স্মার্ট টুলস • ক্যালকুলেটর • ডিলস • এআই ডিরেক্টরি • ৬৪ জেলার মার্কেটপ্লেস',
    en: 'Smart Tools • Calculators • Deals • AI Directory • All-in-One Marketplace'
  },
  'brand.description': {
    bn: 'বাংলাদেশ ও বিশ্বব্যাপী ব্যবহারকারীদের জন্য ফ্রি স্মার্ট টুলস, আর্থিক ক্যালকুলেটর, পিডিএফ ও ইমেজ ইউটিলিটি, ডিলস, এআই ডিরেক্টরি, ডিজিটাল সেবা গাইড এবং ৬৪ জেলার বিশ্বস্ত মার্কেটপ্লেস।',
    en: 'Free everyday smart tools, Bangladesh financial calculators, private PDF & image utilities, verified deals, AI tools directory, digital service guides, and a nationwide marketplace.'
  },

  // Primary Navigation
  'nav.home': { bn: 'হোম', en: 'Home' },
  'nav.tools': { bn: 'স্মার্ট টুলস', en: 'Smart Tools' },
  'nav.calculators': { bn: 'ক্যালকুলেটর', en: 'Calculators' },
  'nav.deals': { bn: 'ডিলস', en: 'Deals' },
  'nav.ai_tools': { bn: 'এআই টুলস', en: 'AI Tools' },
  'nav.bd_services': { bn: 'ডিজিটাল সেবা', en: 'BD Services' },
  'nav.guides': { bn: 'গাইড', en: 'Guides' },
  'nav.education_jobs': { bn: 'শিক্ষা ও চাকরি', en: 'Edu & Jobs' },
  'nav.marketplace': { bn: 'মার্কেটপ্লেস', en: 'Marketplace' },
  'nav.platform_store': { bn: 'অফিসিয়াল স্টোর', en: 'Official Store' },
  'nav.classifieds': { bn: 'পুরাতন ও নতুন পণ্য', en: 'Classifieds' },
  'nav.rentals': { bn: 'ভাড়া হবে', en: 'Rentals' },
  'nav.lost_found': { bn: 'হারানো-প্রাপ্তি', en: 'Lost & Found' },
  'nav.advertise': { bn: 'বিজ্ঞাপন দিন', en: 'Advertise' },
  'nav.directory': { bn: 'ব্যবসা ডিরেক্টরি', en: 'Directory' },
  'nav.blood_donors': { bn: 'রক্তদাতা', en: 'Blood Donors' },
  'nav.affiliate': { bn: 'আয় করুন', en: 'Affiliate' },
  'nav.tutorconnect': { bn: 'টিউটর কানেক্ট', en: 'TutorConnect' },
  'nav.admin': { bn: 'অ্যাডমিন প্যানেল', en: 'Admin Panel' },
  'nav.vendor_portal': { bn: 'ভেন্ডর পোর্টাল', en: 'Vendor Portal' },
  'nav.post_free_ad': { bn: 'ফ্রি বিজ্ঞাপন দিন', en: 'Post Free Ad' },
  'nav.more_market': { bn: 'আরও সেবা', en: 'More' },
  'nav.group_portal': { bn: 'স্মার্ট পোর্টাল ও ডিলস', en: 'Smart Portal & Discovery' },
  'nav.group_market': { bn: 'বাজার, ভাড়া ও জনসেবা', en: 'Marketplace, Rentals & Civic' },
  'nav.group_business': { bn: 'ব্যবসা, বিজ্ঞাপন ও আয়', en: 'Business, Ads & Earn' },
  'nav.quick_hubs': { bn: 'কুইক ফিল্টার হাব', en: 'Quick Shopping Hubs' },

  // Header & Auth Actions
  'header.urgent': { bn: 'জরুরি', en: 'Notice' },
  'header.login': { bn: 'লগইন', en: 'Login' },
  'header.login_register': { bn: 'লগইন / রেজিস্ট্রেশন', en: 'Login / Register' },
  'header.dashboard': { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  'header.logout': { bn: 'লগআউট', en: 'Logout' },
  'header.cart': { bn: 'শপিং কার্ট', en: 'Shopping Cart' },
  'header.search': { bn: 'খুঁজুন', en: 'Search' },
  'header.quick_menu': { bn: 'দ্রুত অ্যাকশন মেনু', en: 'Quick Actions' },
  'header.staff_portal': { bn: 'অথরাইজেশন / স্টাফ লগইন', en: 'Staff Authorization' },
  'header.post_rental': { bn: 'ভাড়ার বিজ্ঞাপন দিন', en: 'Post Rental Ad' },
  'header.post_lost_found': { bn: 'হারানো ও প্রাপ্তি পোস্ট করুন', en: 'Post Lost & Found' },
  'header.privacy_terms': { bn: 'গোপনীয়তা নীতি ও শর্তাবলী', en: 'Privacy & Terms' },
  'header.theme_dark': { bn: 'ডার্ক মোড', en: 'Dark Mode' },
  'header.theme_light': { bn: 'লাইট মোড', en: 'Light Mode' },
  'header.lang_switch_label': { bn: 'Switch to English', en: 'বাংলায় দেখুন' },
  'header.primary_nav_aria': { bn: 'প্রধান নেভিগেশন', en: 'Primary navigation' },
  'header.menu_open': { bn: 'মেনু খুলুন', en: 'Open menu' },
  'header.menu_close': { bn: 'মেনু বন্ধ করুন', en: 'Close menu' },

  // Highlighted Hubs
  'hub.new': { bn: 'নতুন', en: 'New' },
  'hub.used': { bn: 'পুরাতন', en: 'Used' },
  'hub.buy': { bn: 'ক্রয়', en: 'Buy' },
  'hub.sell': { bn: 'বিক্রয়', en: 'Sell' },

  // Hero & Global Search
  'hero.badge': {
    bn: 'বাংলাদেশ ও গ্লোবাল ডিজিটাল পোর্টাল · স্মার্ট টুলস + মার্কেটপ্লেস',
    en: 'Bangladesh & Global Digital Portal · Smart Tools + Marketplace'
  },
  'hero.cta_tools': { bn: 'ফ্রি স্মার্ট টুলস দেখুন', en: 'Explore Smart Tools' },
  'hero.cta_market': { bn: 'মার্কেটপ্লেস দেখুন', en: 'Browse Marketplace' },
  'hero.cta_calculators': { bn: 'বাংলাদেশ ক্যালকুলেটর', en: 'BD Calculators' },
  'hero.quick_go': { bn: 'দ্রুত যান:', en: 'Quick Access:' },
  'hero.trust_1': { bn: '১০০% ব্রাউজার প্রাইভেসি টুলস', en: '100% Private Browser Tools' },
  'hero.trust_2': { bn: 'দ্বিভাষিক (বাংলা ও English) সেবা', en: 'Bilingual (Bengali & English)' },
  'hero.trust_3': { bn: '৬৪ জেলার মার্কেটপ্লেস ও জনসেবা', en: '64-District Marketplace & Services' },
  'hero.card_badge': { bn: 'অফিসিয়াল রিলিজ · ডিজিটাল হাব', en: 'Official Release · Platform Hub' },
  'hero.card_free': { bn: '১০০% ফ্রি (৳০)', en: '100% FREE (৳0)' },
  'hero.card_title': {
    bn: 'এখানেই (Akhanei.Com) কমপ্লিট মাল্টিভেন্ডর মার্কেটপ্লেস সিস্টেম',
    en: 'Akhanei.Com Complete Multi-Vendor Marketplace System'
  },
  'hero.card_desc': {
    bn: 'ফুল TypeScript React, Express, PostgreSQL সাথে বিকাশ, নগদ ও রকেট পেমেন্ট।',
    en: 'TypeScript React, Express & PostgreSQL with bKash, Nagad & Rocket.'
  },

  'common.search_placeholder': {
    bn: 'টুলস, ক্যালকুলেটর, পিডিএফ, কারেন্সি, এআই, পণ্য, ভাড়া বা সেবা খুঁজুন...',
    en: 'Search smart tools, calculators, PDF/image utilities, deals, AI tools, or listings...'
  },
  'search.modal_title': {
    bn: 'এখানেই গ্লোবাল সার্চ (টুলস + মার্কেটপ্লেস + গাইড)',
    en: 'Akhanei.Com Global Search (Tools, Portal & Marketplace)'
  },
  'search.empty_prompt': {
    bn: 'যেকোনো টুলস, ক্যালকুলেটর, পণ্য, ভাড়া, ব্যবসা বা সেবা লিখুন…',
    en: 'Type a tool name, calculator, product, rental, directory or guide…'
  },
  'search.no_results': {
    bn: 'এই শব্দে কোনো ফলাফল পাওয়া যায়নি। অন্য কীওয়ার্ড দিয়ে চেষ্টা করুন।',
    en: 'No matching results found. Try another keyword.'
  },
  'search.group_portal': { bn: 'স্মার্ট টুলস ও ডিজিটাল পোর্টাল', en: 'Smart Tools & Digital Portal' },
  'search.group_deals': { bn: 'যাচাইকৃত ডিলস ও কুপন', en: 'Verified Deals & Coupons' },
  'search.group_ai_tools': { bn: 'এআই টুলস ডিরেক্টরি', en: 'AI Tools Directory' },
  'search.group_bd_services': { bn: 'বাংলাদেশ ডিজিটাল সেবা', en: 'BD Digital Services' },
  'search.group_guides': { bn: 'ব্যবহারিক নলেজ গাইড', en: 'Knowledge & Guides' },
  'search.group_products': { bn: 'ডিজিটাল ও প্রিমিয়াম পণ্য', en: 'Digital & Official Products' },
  'search.group_classifieds': { bn: 'ক্লাসিফায়েড ও পুরাতন পণ্য', en: 'Classifieds & Used Goods' },
  'search.group_rentals': { bn: 'ভাড়া হবে', en: 'Rentals' },
  'search.group_directory': { bn: 'ব্যবসা ডিরেক্টরি', en: 'Business Directory' },
  'search.open_all_market': { bn: 'মার্কেটপ্লেসে সম্পূর্ণ ফলাফল দেখুন', en: 'View Full Marketplace Results' },
  'search.min_read': { bn: 'মিনিট পাঠ', en: 'min read' },

  // Portal Home Hub Section
  'portal.kicker': {
    bn: 'স্মার্ট ডিজিটাল পোর্টাল ইকোসিস্টেম',
    en: 'Smart Digital Portal Ecosystem'
  },
  'portal.title': {
    bn: 'দৈনন্দিন স্মার্ট টুলস, আর্থিক ক্যালকুলেটর ও ডিজিটাল সেবা এক জায়গায়',
    en: 'Everyday Smart Tools, Financial Calculators & Digital Resources in One Place'
  },
  'portal.subtitle': {
    bn: 'কোনো লগইন বা জটিলতা ছাড়াই ব্যবহার করুন ব্রাউজার-ভিত্তিক ফ্রি টুলস, বাংলাদেশ-কেন্দ্রিক ক্যালকুলেটর, যাচাইকৃত ডিলস এবং নাগরিক ডিজিটাল গাইড।',
    en: 'Use browser-private utilities, Bangladesh-focused financial calculators, curated deals, AI tool guides, and digital service checklists—alongside our full 64-district marketplace.'
  },
  'portal.card_tools_title': { bn: 'স্মার্ট ফাইল ও ইমেজ টুলস', en: 'Smart File & Media Tools' },
  'portal.card_tools_desc': {
    bn: 'ইমেজ কম্প্রেস, JPG/PNG/WebP কনভার্ট, পিডিএফ মার্জ/স্প্লিট, QR কোড, পাসওয়ার্ড ও কারেন্সি কনভার্টার।',
    en: 'Image compressor, WebP converter, PDF merge/split, QR generator, password & unit tools.'
  },
  'portal.card_calc_title': { bn: 'বাংলাদেশ ফাইন্যান্স ও ট্যাক্স ক্যালকুলেটর', en: 'Bangladesh Finance & Tax Calculators' },
  'portal.card_calc_desc': {
    bn: 'ভ্যাট/ট্যাক্স, ২.৫% রেমিট্যান্স প্রণোদনা, ফ্রিল্যান্সার আয়, লোন EMI, DPS ও প্রফিট মার্জিন।',
    en: 'BD VAT & Income Tax, 2.5% Remittance incentive, Freelancer income, Loan EMI & Profit Margin.'
  },
  'portal.card_deals_title': { bn: 'ডিলস, এআই ডিরেক্টরি ও নলেজ গাইড', en: 'Deals, AI Directory & Practical Guides' },
  'portal.card_deals_desc': {
    bn: 'সাশ্রয়ী প্রাইস কম্পারিজন, সেরা এআই টুলস ডিরেক্টরি এবং বাংলাদেশি নাগরিক ডিজিটাল সেবা গাইড।',
    en: 'Curated deals & price comparisons, vetted AI productivity tools, and BD e-service guides.'
  },
  'portal.hl_img_compress': { bn: 'ইমেজ কম্প্রেস ও WebP', en: 'Image Compress & WebP' },
  'portal.hl_pdf_merge': { bn: 'পিডিএফ মার্জ ও স্প্লিট', en: 'PDF Merge & Split' },
  'portal.hl_currency': { bn: 'কারেন্সি কনভার্টার', en: 'Currency Converter' },
  'portal.hl_vat_tax': { bn: 'ভ্যাট ও আয়কর হিসাব', en: 'BD VAT & Tax Estimator' },
  'portal.hl_remittance': { bn: '২.৫% রেমিট্যান্স প্রণোদনা', en: '2.5% Remittance Calculator' },
  'portal.hl_emi_margin': { bn: 'লোন EMI ও প্রফিট মার্জিন', en: 'Freelancer, EMI & Margin' },
  'portal.hl_deals': { bn: 'যাচাইকৃত ডিলস ও কুপন', en: 'Verified Deals & Coupons' },
  'portal.hl_ai': { bn: 'এআই টুলস ডিরেক্টরি', en: 'AI Tools Directory' },
  'portal.hl_bd_svc': { bn: 'বাংলাদেশ ডিজিটাল সেবা', en: 'BD Digital Services & Guides' },
  'portal.open_hub': { bn: 'পোর্টাল খুলুন', en: 'Open Hub' },
  'portal.open_guides': { bn: 'গাইড হাব খুলুন', en: 'Open Guides' },
  'portal.edujobs_badge': { bn: 'সাপ্তাহিক ১০+১০ বুলেটিন', en: 'Weekly 10 + 10 Bulletin' },
  'portal.edujobs_schedule': {
    bn: 'প্রতি শুক্রবার সকাল ৬টায় স্বয়ংক্রিয় প্রকাশ',
    en: 'Auto-published Every Friday 6:00 AM'
  },
  'portal.edujobs_title': {
    bn: 'এই সপ্তাহের উল্লেখযোগ্য ১০টি শিক্ষা খবর + ১০টি শিক্ষা রিলেটেড চাকরির বিজ্ঞাপন',
    en: "This Week's 10 Education News & 10 Education Job Circulars (20 Unique Posts)"
  },
  'portal.edujobs_desc': {
    bn: 'এনটিআরসিএ, প্রাথমিক শিক্ষক, বিসিএস শিক্ষা, বিশ্ববিদ্যালয় নিয়োগ, বোর্ড পরীক্ষা ও বৃত্তি বিজ্ঞপ্তি — সম্পূর্ণ ফ্রি।',
    en: 'NTRCA, Govt Primary, BCS Education Cadre, University Lecturer, Board Exam & Scholarship alerts — 100% Free.'
  },
  'portal.edujobs_cta': { bn: 'সব ২০টি পোস্ট দেখুন', en: 'Open 20 Posts Now' },
  'portal.spotlights_heading': {
    bn: 'ডিজিটাল পোর্টালের বাছাইকৃত হাইলাইটস',
    en: 'Featured Across Digital Portal'
  },
  'portal.spotlights_cta': { bn: 'সব নলেজ গাইড', en: 'Browse Knowledge Hub' },
  'portal.spotlight_kicker_deal': { bn: 'ডিলস ও অফার', en: 'Deals & Discounts' },
  'portal.spotlight_kicker_ai': { bn: 'এআই টুলস', en: 'AI Tools Directory' },
  'portal.spotlight_kicker_svc': { bn: 'ডিজিটাল সেবা', en: 'BD Citizen Guide' },
  'portal.spotlight_kicker_guide': { bn: 'নলেজ গাইড', en: 'Evergreen Guide' },
  'portal.phase_note': {
    bn: 'সকল ব্রাউজার-ভিত্তিক স্মার্ট টুলস ও ক্যালকুলেটর বিনামূল্যে সক্রিয় রয়েছে।',
    en: 'All interactive browser-private smart tools and calculators are active and 100% free.'
  },

  // Category Grid
  'catgrid.title': { bn: 'ক্যাটাগরি সমূহ দেখুন', en: 'Browse Categories' },
  'catgrid.subtitle': {
    bn: 'নতুন পণ্য, পুরাতন পণ্য, রিসেলিং/ড্রপশিপিং, ডিজিটাল সফটওয়্যার ও দেশব্যাপী ক্লাসিফায়েড বিজ্ঞাপন',
    en: 'New products, pre-owned classifieds, dropshipping, digital software, and 64-district listings'
  },
  'catgrid.view_all_ads': { bn: '৬৪ জেলার পুরাতন ও নতুন বিজ্ঞাপন →', en: 'All 64-District Classifieds →' },
  'catgrid.special_label': { bn: 'বিশেষ বিভাগ:', en: 'Featured Sections:' },
  'catgrid.rentals_btn': { bn: 'ভাড়া হবে (সব ধরনের আইটেম)', en: 'Rentals (All Items)' },
  'catgrid.used_btn': { bn: 'ব্যবহৃত ও পুরাতন পণ্য', en: 'Used & Pre-Owned Goods' },
  'catgrid.vehicles_btn': { bn: 'গাড়ি ও বাইক', en: 'Cars & Bikes' },
  'catgrid.property_btn': { bn: 'জমি ও ফ্ল্যাট', en: 'Land & Flats' },
  'catgrid.electronics_btn': { bn: 'ইলেকট্রনিক্স ও মোবাইল', en: 'Electronics & Mobile' },
  'catgrid.blood_btn': { bn: 'জরুরি রক্তদাতা অনুসন্ধান', en: 'Emergency Blood Donor Search' },
  'catgrid.all': { bn: 'সকল পণ্য ও সেবা', en: 'All Products & Services' },
  'catgrid.new_goods': { bn: 'নতুন ব্র্যান্ড পণ্য', en: 'Brand New Products' },
  'catgrid.dropshipping': { bn: 'রিসেলিং ও ড্রপশিপিং', en: 'Reselling & Dropshipping' },
  'catgrid.scripts': { bn: 'ওয়েব ও মোবাইল স্ক্রিপ্ট', en: 'Web & Mobile Scripts' },
  'catgrid.templates': { bn: 'বিজনেস ও ট্যাক্স এক্সেল', en: 'Business & Tax Sheets' },
  'catgrid.graphics': { bn: 'বাংলা ফন্ট ও আর্ট', en: 'Bengali Fonts & Art' },
  'catgrid.ebooks': { bn: 'ই-কমার্স ই-বুক', en: 'E-Commerce e-Books' },
  'catgrid.ai_prompts': { bn: 'মার্কেটিং এআই প্রম্পট', en: 'Marketing AI Prompts' },

  // Product Cards & Marketplace
  'product.official_badge': { bn: 'অফিসিয়াল এখানেই', en: 'Official Akhanei' },
  'product.cat_scripts': { bn: 'স্ক্রিপ্ট', en: 'Scripts' },
  'product.cat_templates': { bn: 'টেমপ্লেট', en: 'Templates' },
  'product.cat_graphics': { bn: 'বাংলা ফন্ট', en: 'Fonts & Art' },
  'product.cat_ebooks': { bn: 'ই-বুক', en: 'e-Books' },
  'product.cat_ai_prompts': { bn: 'এআই প্রম্পট', en: 'AI Prompts' },
  'product.cat_new_goods': { bn: 'নতুন পণ্য', en: 'New Goods' },
  'product.cat_dropshipping': { bn: 'রিসেলিং / ড্রপশিপিং', en: 'Dropshipping' },
  'product.cat_digital': { bn: 'ডিজিটাল', en: 'Digital' },
  'product.dropship_ok': { bn: '✓ ড্রপশিপিং ও রিসেল', en: '✓ Dropshipping & Resell' },
  'product.resell_ok': { bn: '✓ রিসেল সুবিধা', en: '✓ Resell Allowed' },
  'product.personal_use': { bn: 'ব্যক্তিগত ব্যবহার', en: 'Personal Use' },
  'product.free_price_tag': { bn: '৳০ (১০০% ফ্রি)', en: '৳0 (100% Free)' },
  'product.free_login_note': { bn: 'ফোন লগইনে ফ্রি ডাউনলোড', en: 'Free download via login' },
  'product.instant_access': { bn: 'তাৎক্ষণিক এক্সেস', en: 'Instant Access' },
  'product.btn_details': { bn: 'বিস্তারিত', en: 'Details' },
  'product.btn_free_dl': { bn: 'ফ্রি ডাউনলোড', en: 'Free Download' },
  'product.btn_added': { bn: 'যুক্ত', en: 'Added' },
  'product.btn_cart': { bn: 'কার্ট', en: 'Cart' },

  // Home Sections & Marketplace Catalog
  'home.owner_store_badge': { bn: 'সাইট ওনার স্টোর', en: 'Site Owner Store' },
  'home.owner_store_sub': {
    bn: 'মাস্টার সুপার অ্যাডমিন অনুমোদিত নিজস্ব পণ্য',
    en: 'Official Platform-Verified Products'
  },
  'home.owner_store_title': {
    bn: 'এখানেই (Akhanei.Com) অফিসিয়াল ডিজিটাল ও প্রিমিয়াম স্টোর',
    en: 'Akhanei.Com Official Digital & Premium Store'
  },
  'home.owner_store_desc': {
    bn: 'সাইট ওনার ও প্ল্যাটফর্ম ইঞ্জিনিয়ারিং টিম কর্তৃক উদ্ভাবিত, পরীক্ষিত ও শতভাগ নিরাপদ সফটওয়্যার এবং বাণিজ্যিক মাস্টার রাইটস পণ্য।',
    en: 'Vetted, secure software packages and commercial-rights digital products engineered by the Akhanei.Com platform team.'
  },
  'home.all_official_products': { bn: 'সকল অফিসিয়াল পণ্য', en: 'All Official Products' },
  'home.dropship_kicker': {
    bn: 'নতুন ব্র্যান্ড পণ্য ও রিসেলিং / ড্রপশিপিং হাব',
    en: 'Brand New Products & Reselling / Dropshipping Hub'
  },
  'home.dropship_title': {
    bn: 'নতুন পণ্য ও ড্রপশিপিং ক্যাটালগ',
    en: 'New Products & Dropshipping Catalog'
  },
  'home.dropship_desc': {
    bn: 'অফিসিয়াল ওয়ারেন্টিযুক্ত নতুন গ্যাজেট, ওয়ার্কস্টেশন এবং উদ্যোক্তাদের জন্য পাইকারি রিসেলিং ও ড্রপশিপিং স্টক।',
    en: 'Official warranty gadgets, workstations, and wholesale reselling/dropshipping inventory for entrepreneurs.'
  },
  'home.only_new_goods': { bn: 'শুধু নতুন পণ্য', en: 'New Goods Only' },
  'home.dropship_hub_btn': { bn: 'ড্রপশিপিং হাব →', en: 'Dropshipping Hub →' },
  'home.vendor_market_kicker': {
    bn: 'মাল্টি-ভেন্ডর ডিজিটাল মার্কেটপ্লেস',
    en: 'Multi-Vendor Digital Marketplace'
  },
  'home.vendor_market_title': {
    bn: 'জনপ্রিয় ডিজিটাল প্রোডাক্ট',
    en: 'Popular Digital Products'
  },
  'home.browse_all_products': { bn: 'সকল পণ্য ব্রাউজ করুন', en: 'Browse All Products' },
  'home.used_badge': { bn: 'ব্যবহৃত ও পুরাতন পণ্য বিক্রয় কেন্দ্র', en: 'Used & Pre-Owned Goods Hub' },
  'home.used_sub': {
    bn: 'হাতে-হাতে যাচাই করে সাশ্রয়ী মূল্যে কিনুন ও বিক্রি করুন',
    en: 'Inspect in person and buy or sell safely at fair prices'
  },
  'home.used_title': {
    bn: 'জনপ্রিয় ব্যবহৃত ও পুরাতন পণ্য',
    en: 'Popular Used & Pre-Owned Listings'
  },
  'home.used_desc': {
    bn: 'ব্যবহৃত ম্যাকবুক, আইফোন, ইয়ামাহা বাইক, রিকন্ডিশন্ড গাড়ি, সেগুন কাঠের ফার্নিচার, মিররলেস ক্যামেরা ও ডেল এক্সপিএস ল্যাপটপ সরাসরি মালিকের কাছ থেকে।',
    en: 'Pre-owned laptops, smartphones, bikes, reconditioned cars, furniture, and camera gear direct from owners.'
  },
  'home.sell_used_btn': { bn: 'পুরাতন পণ্য বিক্রি করুন', en: 'Sell Used Item' },
  'home.all_used_btn': { bn: 'সব পুরাতন পণ্য দেখুন', en: 'All Used Listings' },
  'home.tag_reconditioned': { bn: 'রিকন্ডিশন্ড', en: 'Reconditioned' },
  'home.tag_used': { bn: 'পুরাতন পণ্য', en: 'Used' },
  'home.tag_sold': { bn: 'বিক্রি সম্পন্ন', en: 'Sold' },
  'home.tag_urgent': { bn: 'জরুরি', en: 'Urgent' },
  'home.tag_negotiable': { bn: 'আলোচনা সাপেক্ষে', en: 'Negotiable' },
  'home.rentals_badge': { bn: 'ভাড়া হবে · হাইলাইটেড রেন্টাল হাব', en: 'For Rent · Highlighted Rental Hub' },
  'home.rentals_sub': {
    bn: 'ফিক্সড • আলোচনা সাপেক্ষে • সম্ভাব্য অগ্রিম যোগ্য',
    en: 'Fixed • Negotiable • Flexible Advance Terms'
  },
  'home.rentals_title': {
    bn: 'ভাড়া হবে — রুম, বাড়ি, ফ্ল্যাট, জমি, গুদাম, গাড়ি, ওয়েবসাইট ও গবাদিপশু',
    en: 'Rentals — Rooms, Flats, Land, Warehouses, Vehicles, Websites & Equipment'
  },
  'home.rentals_desc': {
    bn: 'রুম, সিট, বাড়ি, ফ্ল্যাট, জমি, গুদাম, স্থান, দোকান, হোটেল, ব্যবসা, গাড়ি, মোটর সাইকেল, সফটওয়্যার, ওয়েবসাইট, ল্যান্ডিং পেইজ, ডোমেইন ও পশু-পাখি-প্রাণি-গবাদিপশু ভাড়া দিন বা আলোচনা সাপেক্ষে ভাড়া নিন।',
    en: 'Rent or lease rooms, apartments, shops, warehouses, vehicles, cameras, event gear, websites, and commercial assets across Bangladesh.'
  },
  'home.post_rental_btn': { bn: 'ভাড়ার বিজ্ঞাপন দিন', en: 'Post Rental Ad' },
  'home.all_rentals_btn': { bn: 'সব ভাড়া আইটেম দেখুন', en: 'View All Rentals' },
  'home.classifieds_title': {
    bn: '৬৪ জেলার সকল ফ্রি বিজ্ঞাপন বাজার (নতুন ও পুরাতন)',
    en: 'All 64-District Free Classifieds (New & Used)'
  },
  'home.classifieds_desc': {
    bn: 'দেশব্যাপী ৬৪ জেলার যাচাইকৃত বিক্রেতাদের নতুন ও পুরাতন পণ্য, গাড়ি, ফ্ল্যাট, জমি, চাকরি ও সেবার বিজ্ঞাপন।',
    en: 'Verified new and pre-owned items, vehicles, property, and services from sellers across all 64 districts.'
  },
  'home.tab_all_ads': { bn: 'সব বিজ্ঞাপন', en: 'All Ads' },
  'home.tab_new_ads': { bn: '১. নতুন পণ্য', en: '1. New Goods' },
  'home.tab_used_ads': { bn: '২. ব্যবহৃত পণ্য', en: '2. Used Goods' },
  'home.all_classifieds_btn': { bn: 'সকল বিজ্ঞাপন দেখুন', en: 'View All Ads' },
  'home.lf_badge': {
    bn: 'মানবিক কমিউনিটি সেবা · হারানো ও প্রাপ্তি সংবাদ',
    en: 'Community Public Service · Lost & Found'
  },
  'home.lf_sub': {
    bn: 'বিনামূল্যে বিজ্ঞপ্তি · অ্যাডমিন যাচাইকৃত প্রকাশ',
    en: 'Free Notices · Admin-Verified Publishing'
  },
  'home.lf_title': { bn: 'হারানো ও প্রাপ্তি সংবাদ', en: 'Lost & Found Notices' },
  'home.lf_desc': {
    bn: 'জাতীয় পরিচয়পত্র, পাসপোর্ট, গুরুত্বপূর্ণ দলিল, মোবাইল, মানিব্যাগ, যানবাহনের চাবি বা হারানো পোষা প্রাণী প্রকৃত মালিকের কাছে ফিরিয়ে দিতে কমিউনিটি প্ল্যাটফর্ম।',
    en: 'Community network helping return lost NIDs, passports, documents, wallets, devices, and pets to their rightful owners.'
  },
  'home.lf_post_btn': { bn: 'বিজ্ঞপ্তি পোস্ট করুন', en: 'Post Notice' },
  'home.lf_all_btn': { bn: 'সব হারানো ও প্রাপ্তি দেখুন', en: 'All Lost & Found' },
  'home.lf_lost_tag': { bn: 'হারানো সংবাদ', en: 'Lost' },
  'home.lf_found_tag': { bn: 'পাওয়া গেছে', en: 'Found' },
  'home.lf_unblur': { bn: 'স্পষ্ট দেখুন', en: 'Reveal' },
  'home.lf_blur': { bn: 'ঝাপসা করুন', en: 'Blur' },
  'home.blood_badge': {
    bn: 'মানবিক সেবা · ৬৪ জেলা ব্লাড ব্যাংক',
    en: 'Humanitarian Service · 64-District Blood Network'
  },
  'home.blood_title': {
    bn: 'জরুরি রক্তদাতা খুঁজুন বা রক্তদাতা হিসেবে নিবন্ধন করুন',
    en: 'Find Emergency Blood Donors or Register as a Volunteer Donor'
  },
  'home.blood_desc': {
    bn: 'আপনার এলাকায় জরুরি রক্তের প্রয়োজনে মুহূর্তেই ব্লাড গ্রুপ ও জেলা অনুযায়ী স্বেচ্ছাসেবী রক্তদাতাদের ফোন নম্বর খুঁজে সরাসরি যোগাযোগ করুন।',
    en: 'Search voluntary blood donors instantly by blood group and district to connect directly during emergencies.'
  },
  'home.blood_cta': { bn: 'রক্তদাতা ডিরেক্টরি দেখুন', en: 'Open Blood Donor Directory' },
  'home.ads_badge': { bn: 'ডিরেক্ট স্পনসরশিপ নেটওয়ার্ক', en: 'Direct Sponsorship Network' },
  'home.ads_title': {
    bn: 'এখানেই (Akhanei.Com)-তে পেইড বিজ্ঞাপন স্লট বুকিং করুন',
    en: 'Book Paid Advertisement Slots on Akhanei.Com'
  },
  'home.ads_desc': {
    bn: 'স্বচ্ছ রেট (প্রতিদিন ৳১,০০০ থেকে শুরু)। রিয়েল-টাইম ক্যালেন্ডার বুকিং, তাৎক্ষণিক বিকাশ, নগদ ও কার্ড পেমেন্ট এবং যাচাইকৃত ব্যবসায়িক কেওয়াইসি (KYC)।',
    en: 'Transparent rates starting from ৳1,000/day with real-time slot booking, local payments, and verified business KYC.'
  },
  'home.ads_cta': { bn: 'বিজ্ঞাপন স্লটগুলো দেখুন', en: 'View Ad Slots & Rate Card' },
  'market.page_title': {
    bn: 'এখানেই (Akhanei.Com) পণ্য ও ডিজিটাল মার্কেটপ্লেস',
    en: 'Akhanei.Com Goods & Digital Marketplace'
  },
  'market.page_desc': {
    bn: 'নতুন পণ্য, রিসেলিং/ড্রপশিপিং, সাইট ওনার পণ্য, সফটওয়্যার স্ক্রিপ্ট, এক্সেল কিট, বাংলা ফন্ট ও ই-বুক ক্যাটালগ।',
    en: 'Brand new products, dropshipping catalog, official platform items, software scripts, Excel kits, fonts, and e-books.'
  },
  'market.empty': {
    bn: 'নির্বাচিত ক্যাটাগরি বা অনুসন্ধানে কোনো পণ্য পাওয়া যায়নি।',
    en: 'No products matched your selected category or search query.'
  },
  'market.reset_btn': { bn: 'সকল পণ্য দেখুন', en: 'View All Products' },
  'market.filter_all': { bn: 'সকল', en: 'All' },
  'market.filter_official': { bn: 'অফিসিয়াল স্টোর', en: 'Official Store' },
  'market.filter_new_goods': { bn: 'নতুন পণ্য', en: 'New Goods' },
  'market.filter_dropshipping': { bn: 'রিসেলিং/ড্রপশিপিং', en: 'Dropshipping' },
  'market.filter_scripts': { bn: 'স্ক্রিপ্ট', en: 'Scripts' },
  'market.filter_templates': { bn: 'টেমপ্লেট', en: 'Templates' },
  'market.filter_graphics': { bn: 'বাংলা ফন্ট', en: 'Fonts & Art' },
  'market.filter_ebooks': { bn: 'ই-বুক', en: 'e-Books' },
  'market.filter_ai_prompts': { bn: 'এআই প্রম্পট', en: 'AI Prompts' },

  // Common Buttons
  'common.bdt': { bn: '৳', en: '৳' },
  'common.add_to_cart': { bn: 'কার্টে যোগ করুন', en: 'Add to Cart' },
  'common.buy_now': { bn: 'এখনই কিনুন', en: 'Instant Buy' },
  'common.checkout': { bn: 'পেমেন্ট করুন', en: 'Proceed to Checkout' },
  'common.details': { bn: 'বিস্তারিত দেখুন', en: 'View Details' },
  'common.whatsapp': { bn: 'হোয়াটসঅ্যাপ মেসেজ', en: 'WhatsApp Inquiry' },
  'common.back_home': { bn: 'মূল পাতায় ফিরুন', en: 'Back to Home' },
  'common.close': { bn: 'বন্ধ করুন', en: 'Close' },
  'common.loading': { bn: 'লোড হচ্ছে...', en: 'Loading...' },

  // Auth & Staff Login Modals
  'auth.title_login': { bn: '১-ধাপে মোবাইল লগইন ও ফ্রি প্রবেশ', en: '1-Step Mobile Login & Free Access' },
  'auth.title_register': { bn: 'নতুন অ্যাকাউন্ট তৈরি করুন', en: 'Create New Account' },
  'auth.title_reset': { bn: 'পাসওয়ার্ড পরিবর্তন ও পুনরুদ্ধার', en: 'Change or Reset Password' },
  'auth.sub_login': {
    bn: 'মোবাইল নম্বর দিয়ে লগইন/রেজিস্ট্রেশন করেই ১০০% ফ্রি সকল সেবা ও ডাউনলোড নিন',
    en: 'Sign in or auto-register with your mobile number for 100% free services & downloads'
  },
  'auth.sub_register': {
    bn: 'এখানেই (Akhanei.Com) প্ল্যাটফর্মের সদস্য হোন',
    en: 'Join the Akhanei.Com portal and marketplace community'
  },
  'auth.sub_reset': {
    bn: 'মোবাইল নম্বর বা ইমেইলের মাধ্যমে নিশ্চিতকরণ',
    en: 'Verify using your registered phone number or email address'
  },
  'auth.tab_login': { bn: 'মোবাইল / লগইন', en: 'Mobile / Login' },
  'auth.tab_register': { bn: 'সম্পূর্ণ নিবন্ধন', en: 'Full Registration' },
  'auth.method_phone': { bn: '১-ধাপে মোবাইল লগইন', en: '1-Step Phone Login' },
  'auth.method_email': { bn: 'ইমেইল লগইন', en: 'Email Login' },
  'auth.phone_tip': {
    bn: 'নতুন হলে মোবাইল নম্বর ও একটি ৪+ ডিজিটের পিন দিলেই স্বয়ংক্রিয়ভাবে ফ্রি অ্যাকাউন্ট তৈরি হয়ে লগইন হয়ে যাবে!',
    en: 'New here? Just enter your mobile number and a 4+ digit PIN to auto-create your free account and sign in!'
  },
  'auth.phone_label': { bn: 'মোবাইল নম্বর (বাংলাদেশ) *', en: 'Mobile Number (Bangladesh) *' },
  'auth.pin_label': { bn: 'পিন / পাসওয়ার্ড (কমপক্ষে ৪ অক্ষর) *', en: 'PIN / Password (min 4 chars) *' },
  'auth.pin_placeholder': { bn: 'যেমন: 1234 বা আপনার গোপন পিন', en: 'e.g. 1234 or your private PIN' },
  'auth.name_optional': { bn: 'আপনার নাম (নতুন হলে)', en: 'Your Name (if new)' },
  'auth.name_placeholder': { bn: 'যেমন: রাশেদুল ইসলাম', en: 'e.g. Rashedul Islam' },
  'auth.district_optional': { bn: 'জেলা (ঐচ্ছিক)', en: 'District (Optional)' },
  'auth.btn_phone_submitting': { bn: 'যাচাই ও প্রবেশ করা হচ্ছে...', en: 'Verifying & Signing In...' },
  'auth.btn_phone_submit': { bn: 'মোবাইল নম্বর দিয়ে প্রবেশ করুন', en: 'Continue with Mobile Number' },
  'auth.email_label': { bn: 'নিবন্ধিত ইমেইল এড্রেস *', en: 'Registered Email Address *' },
  'auth.password_label': { bn: 'পাসওয়ার্ড *', en: 'Password *' },
  'auth.forgot_password': { bn: 'পাসওয়ার্ড ভুলে গেছেন?', en: 'Forgot Password?' },
  'auth.password_placeholder': { bn: 'আপনার গোপন পাসওয়ার্ড', en: 'Enter your password' },
  'auth.btn_email_submitting': { bn: 'প্রবেশ করা হচ্ছে...', en: 'Signing In...' },
  'auth.btn_email_submit': { bn: 'ইমেইল দিয়ে লগইন করুন', en: 'Sign In with Email' },
  'auth.full_name': { bn: 'পূর্ণ নাম *', en: 'Full Name *' },
  'auth.mobile_required': { bn: 'মোবাইল নম্বর *', en: 'Mobile Number *' },
  'auth.email_required': { bn: 'ইমেইল এড্রেস *', en: 'Email Address *' },
  'auth.role_label': { bn: 'আপনার ভূমিকা / ধরন *', en: 'Account Role / Type *' },
  'auth.role_customer': { bn: 'সাধারণ গ্রাহক ও ক্রেতা', en: 'Customer & Buyer' },
  'auth.role_guardian': { bn: 'অভিভাবক (টিউটর খুঁজছি — ১ম–১১শ শ্রেণি)', en: 'Guardian (Looking for Tutor)' },
  'auth.role_tutor': { bn: 'টিউটর (হোম / অনলাইন পাঠদান)', en: 'Tutor (Home / Online Teaching)' },
  'auth.role_student': { bn: 'শিক্ষার্থী (১ম–১১শ শ্রেণি)', en: 'Student (Class 1–11)' },
  'auth.role_vendor': { bn: 'ডিজিটাল ও নতুন পণ্য বিক্রেতা / ভেন্ডর', en: 'Digital & New Goods Vendor' },
  'auth.role_reseller': { bn: 'রিসেলার ও ড্রপশিপিং ব্যবসায়ী', en: 'Reseller & Dropshipper' },
  'auth.role_classified': { bn: 'পুরাতন পণ্য বিক্রেতা (গাড়ি, ফ্ল্যাট, গ্যাজেটস)', en: 'Classified Seller (Used Goods)' },
  'auth.role_advertiser': { bn: 'কর্পোরেট বিজ্ঞাপনদাতা (KYC স্লট)', en: 'Business Advertiser (Paid Slots)' },
  'auth.role_affiliate': { bn: 'অ্যাফিলিয়েট মার্কেটার (আয় করার জন্য)', en: 'Affiliate Partner' },
  'auth.set_password': { bn: 'পাসওয়ার্ড নির্ধারণ করুন *', en: 'Set Password *' },
  'auth.set_password_ph': { bn: 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড', en: 'Minimum 6 characters' },
  'auth.btn_register_submitting': { bn: 'নিবন্ধন সম্পন্ন হচ্ছে...', en: 'Creating Account...' },
  'auth.btn_register_submit': { bn: 'অ্যাকাউন্ট তৈরি করুন', en: 'Create Account' },
  'auth.google_or': { bn: 'অথবা ১ ক্লিকে Google অ্যাকাউন্ট দিয়ে প্রবেশ করুন', en: 'Or continue in 1 click with Google' },
  'auth.google_btn': { bn: 'Google (Gmail) দিয়ে নিরাপদ সাইন ইন', en: 'Continue with Google' },
  'auth.staff_badge': { bn: 'অথরাইজেশন ও স্টাফ প্রবেশ', en: 'Staff Authorization Gateway' },
  'auth.staff_title': { bn: 'মাস্টার সুপার অ্যাডমিন ও ম্যানেজার লগইন', en: 'Master Super Admin & Staff Login' },
  'auth.staff_subtitle': {
    bn: 'অনুমোদিত সাইট ওনার, অ্যাডমিন, ফিন্যান্স ও মডারেশন গেটওয়ে',
    en: 'Authorized platform owner, admin, finance & moderation gateway'
  },
  'auth.staff_email': { bn: 'অথরাইজড ইমেইল এড্রেস *', en: 'Authorized Email Address *' },
  'auth.staff_reset': { bn: 'পাসওয়ার্ড পরিবর্তন / রিসেট', en: 'Change / Reset Password' },
  'auth.staff_submit': { bn: 'ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন', en: 'Sign In with Email & Password' },
  'auth.staff_submitting': { bn: 'অথরাইজেশন যাচাই হচ্ছে...', en: 'Verifying Authorization...' },
  'auth.staff_google': { bn: 'Google (Owner / Admin OAuth) দিয়ে প্রবেশ করুন', en: 'Sign In via Google (Owner / Admin)' },
  'auth.staff_note': {
    bn: 'সার্ভার-সাইড টোকেন ও RBAC যাচাইয়ের পর অনুমোদিত কর্মকর্তারাই প্রশাসনিক ড্যাশবোর্ডে প্রবেশ করতে পারবেন।',
    en: 'Role-based server verification grants admin dashboard access strictly to authorized staff.'
  },

  // Listing Forms (Post Ad, Post Rental, Post Lost & Found)
  'form.post_ad_badge': { bn: 'ফ্রি বিজ্ঞাপন পোস্ট করুন', en: 'Post Free Classified Ad' },
  'form.post_ad_title': {
    bn: 'দেশব্যাপী ৬৪ জেলায় আপনার পণ্যের বিজ্ঞাপন প্রকাশ করুন',
    en: 'Publish Your Product Ad Across 64 Districts'
  },
  'form.post_ad_sub': {
    bn: 'নতুন কিংবা ব্যবহৃত পণ্য সরাসরি ক্রেতাদের কাছে বিক্রি করতে সঠিক তথ্য ও একাধিক ছবি যুক্ত করুন।',
    en: 'Add accurate details and multiple photos to sell new or used items directly to buyers.'
  },
  'form.ad_type_used': { bn: 'ব্যবহৃত ও পুরাতন পণ্য (Used)', en: 'Used & Pre-Owned Item' },
  'form.ad_type_new': { bn: 'নতুন পণ্য (Brand New)', en: 'Brand New Product' },
  'form.ad_title': { bn: 'বিজ্ঞাপনের শিরোনাম: *', en: 'Ad Title: *' },
  'form.category_main': { bn: 'মূল ক্যাটাগরি: *', en: 'Main Category: *' },
  'form.category_sub': { bn: 'সাব-ক্যাটাগরি:', en: 'Subcategory:' },
  'form.condition': { bn: 'পণ্যের অবস্থা:', en: 'Condition:' },
  'form.location': { bn: 'অবস্থান (বিভাগ → জেলা → উপজেলা/থানা): *', en: 'Location (Division → District → Upazila): *' },
  'form.price_bdt': { bn: 'মূল্য (টাকা ৳): *', en: 'Price (BDT ৳): *' },
  'form.video_optional': { bn: 'ভিডিও লিংক (ঐচ্ছিক)', en: 'Video Link (Optional)' },
  'form.negotiable': { bn: 'দাম আলোচনা সাপেক্ষ', en: 'Price Negotiable' },
  'form.description': { bn: 'বিজ্ঞাপনের বিস্তারিত বিবরণ: *', en: 'Detailed Description: *' },
  'form.phone': { bn: 'যোগাযোগের ফোন নম্বর: *', en: 'Contact Phone: *' },
  'form.whatsapp': { bn: 'হোয়াটসঅ্যাপ নম্বর: *', en: 'WhatsApp Number: *' },
  'form.submit_ad': { bn: 'যাচাইয়ের জন্য বিজ্ঞাপন জমা দিন', en: 'Submit Ad for Review' },
  'form.post_rental_badge': { bn: 'ভাড়া হবে · ২৩টি মাস্টার ক্যাটাগরি (A–W)', en: 'For Rent · 23 Master Categories (A–W)' },
  'form.post_rental_title': {
    bn: 'বাসা, দোকান, গাড়ি, ক্যামেরা, ইভেন্ট ও ডেকোরেটর বা যেকোনো বৈধ সামগ্রী ভাড়ার বিজ্ঞাপন দিন',
    en: 'Post a Rental Ad for Homes, Shops, Vehicles, Cameras, Events or Equipment'
  },
  'form.post_rental_sub': {
    bn: 'ভাড়াদাতার পূর্ণাঙ্গ তথ্য, ডিপোজিট শর্তাবলী ও একাধিক ছবি যুক্ত করে প্রকাশের অনুমতি (ON / OFF) নিয়ন্ত্রণ করুন।',
    en: 'Include owner contact details, deposit terms, photos, and live publish visibility (ON / OFF).'
  },
  'form.submit_rental': { bn: 'ভাড়ার বিজ্ঞাপন প্রকাশ / জমা দিন', en: 'Publish / Submit Rental Ad' },
  'form.lf_badge': { bn: 'হারানো ও প্রাপ্তি সংবাদ ফর্ম', en: 'Lost & Found Notice Form' },
  'form.lf_title': { bn: 'নতুন হারানো বা প্রাপ্তি বিজ্ঞপ্তি জমা দিন', en: 'Submit a Lost or Found Notice' },
  'form.lf_login_title': { bn: 'লগইন / রেজিস্ট্রেশন প্রয়োজন', en: 'Login Required to Post Notice' },
  'form.lf_sub': {
    bn: 'জমা দেওয়ার পর অ্যাডমিন যাচাই করে অনুমোদন দিলে সাইটে প্রকাশিত হবে।',
    en: 'Notices are reviewed by moderators and published once verified.'
  },
  'form.lf_login_sub': {
    bn: 'হারানো বা প্রাপ্তি বিজ্ঞপ্তি দিতে নিবন্ধিত একাউন্টে প্রবেশ করুন।',
    en: 'Please sign in with your account to submit a verified Lost & Found notice.'
  },
  'form.lf_lost_btn': { bn: 'হারিয়ে গেছে (Lost)', en: 'Lost Item / Notice' },
  'form.lf_found_btn': { bn: 'পাওয়া গেছে (Found)', en: 'Found Item / Notice' },
  'form.lf_submit': { bn: 'অনুমোদনের জন্য বিজ্ঞপ্তি জমা দিন', en: 'Submit Notice for Approval' },
  'form.lf_submitting': { bn: 'জমা হচ্ছে...', en: 'Submitting...' },

  // Trust & Legal Pages
  'legal.about': { bn: 'আমাদের সম্পর্কে', en: 'About Us' },
  'legal.contact': { bn: 'যোগাযোগ', en: 'Contact Us' },
  'legal.privacy': { bn: 'গোপনীয়তা নীতি', en: 'Privacy Policy' },
  'legal.terms': { bn: 'ব্যবহারের শর্তাবলী', en: 'Terms of Service' },
  'legal.disclaimer': { bn: 'দায়মুক্তি (Disclaimer)', en: 'Disclaimer' },
  'legal.affiliate_disclosure': { bn: 'অ্যাফিলিয়েট ডিসক্লোজার', en: 'Affiliate Disclosure' },

  // Footer Headings
  'footer.col_portal': { bn: 'স্মার্ট পোর্টাল ও টুলস', en: 'Smart Portal & Tools' },
  'footer.col_market': { bn: 'পণ্য ও মার্কেটপ্লেস', en: 'Products & Marketplace' },
  'footer.col_classifieds': { bn: 'পুরাতন পণ্য ও সেবা (৬৪ জেলা)', en: 'Classifieds & Community' },
  'footer.col_business': { bn: 'ব্যবসা, আয় ও নীতিমালা', en: 'Business, Earn & Legal' },
  'footer.payment_label': { bn: 'অনুমোদিত পেমেন্ট মাধ্যম:', en: 'Supported Payments:' },
  'footer.go_top': { bn: 'উপরে যান', en: 'Back to Top' },
  'footer.rights': { bn: 'সর্বস্বত্ব সংরক্ষিত।', en: 'All rights reserved.' },
  'footer.contact_channel': { bn: 'কল / হোয়াটসঅ্যাপ / বিকাশ', en: 'Phone / WhatsApp / bKash' },
  'footer.office_addr': { bn: 'গুলশান-২, ঢাকা ১২১২, বাংলাদেশ', en: 'Gulshan-2, Dhaka 1212, Bangladesh' },
  'footer.lf_cta': { bn: 'হারানো ও প্রাপ্তি সংবাদ (জনসেবা)', en: 'Lost & Found Public Notice' },
  'footer.link_official_store': { bn: 'সাইট ওনার ও অফিসিয়াল স্টোর', en: 'Official Platform Store' },
  'footer.link_new_goods': { bn: 'নতুন ব্র্যান্ড পণ্য ও গ্যাজেটস', en: 'Brand New Goods & Gadgets' },
  'footer.link_scripts': { bn: 'ডিজিটাল সফটওয়্যার ও ই-বুক', en: 'Software, Scripts & e-Books' },
  'footer.link_dropship': { bn: 'রিসেলিং ও ড্রপশিপিং ক্যাটালগ', en: 'Reselling & Dropshipping' },
  'footer.link_directory': { bn: 'যাচাইকৃত ব্যবসা ডিরেক্টরি', en: 'Verified Business Directory' },
  'footer.link_vehicles': { bn: 'পুরাতন ও রিকন্ডিশন্ড গাড়ি', en: 'Used & Reconditioned Vehicles' },
  'footer.link_property': { bn: 'জমি, প্লট ও ফ্ল্যাট বাজার', en: 'Land, Plots & Flats' },
  'footer.policy_close': { bn: 'বুঝেছি ও বন্ধ করুন', en: 'Close' },

  // 404
  'not_found.title': { bn: 'পাতা খুঁজে পাওয়া যায়নি (404)', en: 'Page Not Found (404)' },
  'not_found.subtitle': {
    bn: 'আপনি যে পাতাটি খুঁজছেন তা স্থানান্তরিত হয়েছে অথবা ঠিকানাটি সঠিক নয়। নিচের মূল বিভাগগুলোতে যেতে পারেন:',
    en: 'The page you requested could not be found or may have moved. Jump to a primary section below:'
  }
};

export function translate(lang: AppLanguage, key: string): string {
  const entry = TRANSLATIONS[key];
  if (!entry) return key;
  return entry[lang] || entry.bn || key;
}
