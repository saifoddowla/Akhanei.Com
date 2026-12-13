/**
 * @license
 * Akhanei (এখানেই) — Initial Platform Configuration & Reference Seed Catalog
 */

import type {
  SystemSettings,
  User,
  DigitalProduct,
  ClassifiedAd,
  BusinessDirectoryListing,
  AdPlacement,
  AdBooking,
  AdvertiserKYC,
  CommissionRule,
  FinancialLedgerEntry,
  HomepageSectionConfig,
  BloodDonor,
  BuyerSellerInquiry,
  LiveActivityItem,
  CategoryFinancialStat,
  RentalListing,
  RentalInquiry,
  SearchHistoryRecord
} from '../types/index.ts';

export const INITIAL_SETTINGS: SystemSettings = {
  "platformName": "এখানেই (Akhanei)",
  "tagline": "আপনার যা প্রয়োজন সব- এখানেই !",
  "primaryDomain": "https://akhanei.com",
  "emergencyBroadcast": "জরুরি ঘোষণা: এখানেই (Akhanei)-তে স্বাগতম! ৬৪ জেলায় নতুন ও ব্যবহৃত পণ্য, সব ধরনের ভাড়া সার্ভিস, হারানো ও প্রাপ্তি সংবাদ এবং রক্তদাতা ডিরেক্টরি চলছে। ইমেইল: info.akhanei@gmail.com।",
  "facebookUrl": "https://www.facebook.com/akhaneicom",
  "youtubeUrl": "https://www.youtube.com/@akhaneicom",
  "supportPortalUrl": "https://akhanei.com",
  "contactPhone": "01711 353 363",
  "contactWhatsApp": "01711 353 363",
  "contactEmail": "info.akhanei@gmail.com",
  "merchantBkash": "01711 353 363",
  "merchantNagad": "01711 353 363",
  "merchantRocket": "01711 353 363",
  "globalCommissionPercent": 10,
  "minWithdrawalPaisa": 50000,
  "vatTaxPercent": 0,
  "isCommissionActive": true,
  "allowAutoPublishRentals": true,
  "maintenanceMode": false,
  "platformFreeMode": true
};

export const INITIAL_USERS: User[] = [
  {
    "id": "usr_ad_mgr",
    "uid": "usr_ad_mgr",
    "name": "Rafiqul Islam (Ad Manager)",
    "email": "ads@akhanei.com",
    "phone": "01711 000 005",
    "role": "advertisement_manager",
    "roles": [
      "advertisement_manager"
    ],
    "walletBalancePaisa": 350000,
    "isKycVerified": true,
    "referralCode": "AD-RAFIQ",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_admin",
    "uid": "usr_admin",
    "name": "General Administrator",
    "email": "admin@akhanei.com",
    "phone": "01711 000 001",
    "role": "admin",
    "roles": [
      "admin"
    ],
    "walletBalancePaisa": 2500000,
    "isKycVerified": true,
    "referralCode": "ADMIN-01",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_advertiser_1",
    "uid": "usr_advertiser_1",
    "name": "Apex E-Commerce Agency (Advertiser)",
    "email": "media@apexbangladesh.com",
    "phone": "01722 998 877",
    "role": "advertiser",
    "roles": [
      "advertiser"
    ],
    "walletBalancePaisa": 1500000,
    "isKycVerified": true,
    "advertiserKycStatus": "approved",
    "referralCode": "APEX-ADS",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_affiliate_1",
    "uid": "usr_affiliate_1",
    "name": "Sabbir Ahmed (Affiliate Marketer)",
    "email": "sabbir.affiliate@gmail.com",
    "phone": "01633 445 566",
    "role": "affiliate_marketer",
    "roles": [
      "affiliate_marketer"
    ],
    "walletBalancePaisa": 1820000,
    "isKycVerified": true,
    "referralCode": "SABBIR-EARN",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_content_mod",
    "uid": "usr_content_mod",
    "name": "Sadia Rahman (Content Moderator)",
    "email": "mod@akhanei.com",
    "phone": "01711 000 006",
    "role": "content_moderator",
    "roles": [
      "content_moderator"
    ],
    "walletBalancePaisa": 200000,
    "isKycVerified": true,
    "referralCode": "MOD-SADIA",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_customer_1",
    "uid": "usr_customer_1",
    "name": "Anika Tabassum (Customer)",
    "email": "anika.t@outlook.com",
    "phone": "01988 776 655",
    "role": "customer",
    "roles": [
      "customer"
    ],
    "walletBalancePaisa": 120000,
    "isKycVerified": false,
    "referralCode": "ANIKA-2026",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_finance_mgr",
    "uid": "usr_finance_mgr",
    "name": "Farhan Kabir (Finance Officer)",
    "email": "finance@akhanei.com",
    "phone": "01711 000 002",
    "role": "finance_manager",
    "roles": [
      "finance_manager"
    ],
    "walletBalancePaisa": 500000,
    "isKycVerified": true,
    "referralCode": "FIN-KABIR",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_guest",
    "uid": "usr_guest",
    "name": "Guest Visitor",
    "email": "guest@akhanei.com",
    "phone": "",
    "role": "guest_visitor",
    "roles": [
      "guest_visitor"
    ],
    "walletBalancePaisa": 0,
    "isKycVerified": false,
    "referralCode": "",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_kyc_officer",
    "uid": "usr_kyc_officer",
    "name": "Nasrin Akter (KYC Verification)",
    "email": "kyc@akhanei.com",
    "phone": "01711 000 003",
    "role": "kyc_verification_officer",
    "roles": [
      "kyc_verification_officer"
    ],
    "walletBalancePaisa": 300000,
    "isKycVerified": true,
    "referralCode": "KYC-NASRIN",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_master_admin",
    "uid": "usr_master_admin",
    "name": "Saifoddowla (Platform Owner)",
    "email": "saifoddowla@gmail.com",
    "phone": "01711 353 363",
    "role": "master_super_admin",
    "roles": [
      "master_super_admin",
      "admin"
    ],
    "walletBalancePaisa": 12500000,
    "isKycVerified": true,
    "referralCode": "AKHANEI-MASTER",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_reseller_1",
    "uid": "usr_reseller_1",
    "name": "Chittagong Digital Mart (Reseller)",
    "email": "resell@ctgmart.com",
    "phone": "01844 556 677",
    "role": "reseller",
    "roles": [
      "reseller",
      "customer"
    ],
    "walletBalancePaisa": 3400000,
    "isKycVerified": true,
    "referralCode": "CTG-RESELL",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_seller_1",
    "uid": "usr_seller_1",
    "name": "Kazi Moinuddin (Classified Seller)",
    "email": "moin.kazi@yahoo.com",
    "phone": "01755 667 788",
    "role": "classified_seller",
    "roles": [
      "classified_seller",
      "customer"
    ],
    "walletBalancePaisa": 0,
    "isKycVerified": true,
    "referralCode": "MOIN-ADS",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_support_staff",
    "uid": "usr_support_staff",
    "name": "Mahmudul Hasan (Customer Support)",
    "email": "support@akhanei.com",
    "phone": "01711 000 007",
    "role": "customer_support",
    "roles": [
      "customer_support"
    ],
    "walletBalancePaisa": 150000,
    "isKycVerified": true,
    "referralCode": "SUP-HASAN",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_vendor_1",
    "uid": "usr_vendor_1",
    "name": "Bengal Digital Solutions (Vendor)",
    "email": "bengal.code@gmail.com",
    "phone": "01812 345 678",
    "role": "approved_vendor",
    "roles": [
      "approved_vendor",
      "reseller"
    ],
    "walletBalancePaisa": 8450000,
    "isKycVerified": true,
    "vendorStatus": "approved",
    "referralCode": "BENGAL-DEV",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_vendor_2",
    "uid": "usr_vendor_2",
    "name": "Dhaka Creative Lab (Vendor)",
    "email": "creatives@dhaka.io",
    "phone": "01911 223 344",
    "role": "approved_vendor",
    "roles": [
      "approved_vendor"
    ],
    "walletBalancePaisa": 5200000,
    "isKycVerified": true,
    "vendorStatus": "approved",
    "referralCode": "DHAKA-LAB",
    "createdAt": "2026-11-13T11:46:37.524Z"
  },
  {
    "id": "usr_vendor_mgr",
    "uid": "usr_vendor_mgr",
    "name": "Tanvir Hossain (Vendor Operations)",
    "email": "vendors@akhanei.com",
    "phone": "01711 000 004",
    "role": "vendor_manager",
    "roles": [
      "vendor_manager"
    ],
    "walletBalancePaisa": 400000,
    "isKycVerified": true,
    "referralCode": "VM-TANVIR",
    "createdAt": "2026-11-13T11:46:37.524Z"
  }
];

export const INITIAL_PRODUCTS: DigitalProduct[] = [
  {
    "id": "prod_1",
    "vendorId": "usr_master_admin",
    "vendorName": "এখানেই (Akhanei) অফিসিয়াল স্টোর",
    "isPlatformOwned": true,
    "title": "এখানেই কমপ্লিট মাল্টিভেন্ডর মার্কেটপ্লেস ফুল সোর্স কোড ও ডাটাবেস",
    "slug": "akhanei-complete-multivendor-marketplace-system",
    "category": "scripts",
    "description": "বাংলাদেশের প্রেক্ষাপটে প্রস্তুতকৃত পূর্ণাঙ্গ ফুল-স্ট্যাক ডিজিটাল মার্কেটপ্লেস সিস্টেম। সাথে রয়েছে বিকাশ, নগদ, রকেট ইন্টিগ্রেশন, ডাইনামিক কমিশন ইঞ্জিন, মাল্টি-রোল অ্যাডমিন ড্যাশবোর্ড এবং ক্লাসিফায়েড বিজ্ঞাপন প্ল্যাটফর্ম।",
    "features": [
      "সম্পূর্ণ TypeScript React + Express + PostgreSQL আর্কিটেকচার",
      "অডিটযোগ্য ডাবল-এন্ট্রি ফাইন্যান্সিয়াল লেজার ইঞ্জিন",
      "স্বয়ংক্রিয় নিরাপদ এক্সপায়ারিং টোকেন ডাউনলোড ভল্ট",
      "৬৪টি জেলা ও উপজেলার সমন্বিত ক্লাসিফায়েড বিজ্ঞাপন ব্যবস্থা",
      "এক ক্লিকে সম্পূর্ণ সিস্টেম ব্যাকআপ ও রিস্টোর কনসোল"
    ],
    "version": "2.4.0",
    "coverImage": "/assets/images/multivendor_code_screen_1794989787508.jpg",
    "previewImages": [
      "/assets/images/multivendor_code_screen_1794989787508.jpg"
    ],
    "livePreviewUrl": "https://akhanei.com",
    "pricePaisa": 850000,
    "discountPricePaisa": 650000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 650000,
        "description": "একক প্রজেক্ট বা ব্যক্তিগত ব্যবহারের লাইসেন্স (১টি ডোমেইন)।",
        "downloadLimit": 5
      },
      {
        "tier": "commercial",
        "pricePaisa": 1500000,
        "description": "আনলিমিটেড বাণিজ্যিক ক্লায়েন্ট ডিপ্লয়মেন্ট ও অগ্রাধিকার সাপোর্ট।",
        "downloadLimit": 20
      },
      {
        "tier": "master_resell_rights",
        "pricePaisa": 3500000,
        "description": "মাস্টার রিসেল রাইটস—তৃতীয় পক্ষের কাছে সফটওয়্যারটি পুনরায় বিক্রির অনুমোদন।",
        "downloadLimit": 999
      }
    ],
    "fileSizeMb": 142.5,
    "fileFormat": "ZIP (Node.js, React, SQL)",
    "status": "approved",
    "salesCount": 142,
    "rating": 4.9,
    "reviewsCount": 38,
    "commissionOverridePercent": 0,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_10",
    "vendorId": "usr_vendor_1",
    "vendorName": "Bengal Digital Solutions",
    "isPlatformOwned": false,
    "title": "হসপিটাল, ডায়াগনস্টিক সেন্টার ও ফার্মেসি ম্যানেজমেন্ট ফুল ERP কোড",
    "slug": "hospital-diagnostic-pharmacy-erp-source",
    "category": "scripts",
    "description": "বেসরকারি হাসপাতাল, ক্লিনিক ও ডায়াগনস্টিক সেন্টারের জন্য রোগী ভর্তি, ডাক্তার অ্যাপয়েন্টমেন্ট, ল্যাব রিপোর্ট জেনারেশন এবং ইনভেন্টরি বিলিংয়ের কমপ্লিট সোর্স কোড।",
    "features": [
      "ডাক্তার, নার্স, রিসেপশন, ল্যাব ও অ্যাকাউন্ট্যান্টের আলাদা ড্যাশবোর্ড",
      "কিউআর কোডযুক্ত স্বয়ংক্রিয় ডায়াগনস্টিক টেস্ট রিপোর্ট পিডিএফ",
      "ওষুধের মেয়াদোত্তীর্ণ ও রি-অর্ডার অ্যালার্ট সিস্টেম"
    ],
    "version": "4.0.2",
    "coverImage": "/assets/images/hospital_erp_system_1794989788639.jpg",
    "previewImages": [
      "/assets/images/hospital_erp_system_1794989788639.jpg"
    ],
    "pricePaisa": 950000,
    "discountPricePaisa": 720000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 720000,
        "description": "১টি হাসপাতাল বা ডায়াগনস্টিক সেন্টারের জন্য লাইসেন্স।",
        "downloadLimit": 8
      },
      {
        "tier": "commercial",
        "pricePaisa": 1850000,
        "description": "মাল্টি-সেন্টার SaaS ও ক্লায়েন্ট প্রজেক্ট লাইসেন্স।",
        "downloadLimit": 30
      }
    ],
    "fileSizeMb": 118,
    "fileFormat": "ZIP (TypeScript, PostgreSQL)",
    "status": "approved",
    "salesCount": 98,
    "rating": 4.85,
    "reviewsCount": 29,
    "resellAllowed": true,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_11",
    "vendorId": "usr_vendor_2",
    "vendorName": "Dhaka Creative Lab",
    "isPlatformOwned": false,
    "title": "রেস্টুরেন্ট পিওএস, কিচেন ডিসপ্লে ও অনলাইন ফুড অর্ডারিং ওয়েব অ্যাপ",
    "slug": "restaurant-pos-kds-food-ordering-app",
    "category": "scripts",
    "description": "আধুনিক রেস্টুরেন্ট ও ক্লাউড কিচেনের জন্য টেবিল ম্যানেজমেন্ট, কিউআর মেনু স্ক্যানিং, কিচেন ডিসপ্লে সিস্টেম (KDS) এবং রাইডার ট্র্যাকিংসহ পূর্ণাঙ্গ ওয়েব অ্যাপ।",
    "features": [
      "টেবিল অনুযায়ী কিউআর কোড ডিজিটাল মেনু ও তাৎক্ষণিক অর্ডার",
      "লাইভ কিচেন ডিসপ্লে স্ক্রিন ও থার্মাল রিসিট প্রিন্টিং",
      "হোম ডেলিভারি জোন সেটআপ ও ডিসকাউন্ট কুপন ইঞ্জিন"
    ],
    "version": "2.8.0",
    "coverImage": "/assets/images/restaurant_pos_terminal_1794989789204.jpg",
    "previewImages": [
      "/assets/images/restaurant_pos_terminal_1794989789204.jpg"
    ],
    "pricePaisa": 550000,
    "discountPricePaisa": 390000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 390000,
        "description": "১টি রেস্টুরেন্ট আউটলেটের জন্য ব্যবহারযোগ্য।",
        "downloadLimit": 6
      },
      {
        "tier": "commercial",
        "pricePaisa": 950000,
        "description": "এজেন্সি ও চেইন রেস্টুরেন্ট কমার্শিয়াল লাইসেন্স।",
        "downloadLimit": 25
      }
    ],
    "fileSizeMb": 74.2,
    "fileFormat": "ZIP (React, Express, API)",
    "status": "approved",
    "salesCount": 164,
    "rating": 4.8,
    "reviewsCount": 41,
    "resellAllowed": false,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_12",
    "vendorId": "usr_vendor_1",
    "vendorName": "Bengal Digital Solutions",
    "isPlatformOwned": false,
    "title": "রিয়েল এস্টেট, কনস্ট্রাকশন বাজেট ও প্রজেক্ট কস্টিং এক্সেল মাস্টার স্যুট",
    "slug": "real-estate-construction-budget-excel-suite",
    "category": "templates",
    "description": "ভবন নির্মাণ, ইট-বালু-সিমেন্ট-রড হিসাব, ফ্ল্যাট কিস্তি ও কনট্রাক্টর পেমেন্ট শিডিউল নির্ভুলভাবে পরিচালনার জন্য ২৫+ পেশাদার এক্সেল ড্যাশবোর্ড টেমপ্লেট।",
    "features": [
      "প্রতি বর্গফুটে রড, সিমেন্ট, বালি ও ইটের স্বয়ংক্রিয় এস্টিমেশন ক্যালকুলেটর",
      "ফ্ল্যাট ক্রেতাদের মাসিক কিস্তি, ডাউন পেমেন্ট ও বকেয়া ট্র্যাকার",
      "প্রজেক্টভিত্তিক আয়-ব্যয় ও প্রফিট গ্রাফ ড্যাশবোর্ড"
    ],
    "version": "3.2.0",
    "coverImage": "/assets/images/realestate_costing_sheet_1794989789401.jpg",
    "previewImages": [
      "/assets/images/realestate_costing_sheet_1794989789401.jpg"
    ],
    "pricePaisa": 160000,
    "discountPricePaisa": 99000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 99000,
        "description": "ব্যক্তিগত কনস্ট্রাকশন ও ইঞ্জিনিয়ারিং প্রজেক্ট লাইসেন্স।",
        "downloadLimit": 10
      },
      {
        "tier": "commercial",
        "pricePaisa": 280000,
        "description": "ডেভেলপার কোম্পানি ও কনসালটিং ফার্মের জন্য টিম লাইসেন্স।",
        "downloadLimit": 40
      }
    ],
    "fileSizeMb": 24.5,
    "fileFormat": "XLSX, XLSM ও বাংলা গাইড",
    "status": "approved",
    "salesCount": 287,
    "rating": 4.85,
    "reviewsCount": 68,
    "resellAllowed": true,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_13",
    "vendorId": "usr_vendor_2",
    "vendorName": "Dhaka Creative Lab",
    "isPlatformOwned": false,
    "title": "বাংলাদেশি ই-কমার্স ও কর্পোরেট Figma + Tailwind UI ডিজাইন সিস্টেম",
    "slug": "bangladesh-ecommerce-figma-tailwind-ui-kit",
    "category": "templates",
    "description": "১২০+ রেডিমেড ওয়েব ও মোবাইল UI স্ক্রিন, চেকআউট ফ্লো, বাংলা টাইপোগ্রাফি স্কেল এবং বিকাশ/নগদ পেমেন্ট কম্পোনেন্টসহ সম্পূর্ণ Figma + Tailwind কোড কিট।",
    "features": [
      "১২০+ রেসপন্সিভ ডেস্কটপ ও মোবাইল ড্যাশবোর্ড কম্পোনেন্ট",
      "অটো-লেআউট, ডার্ক মোড ও বাংলা ফন্ট সাপোর্ট রেডি",
      "কপি-পেস্ট রেডি React + Tailwind CSS স্নিপেট অন্তর্ভুক্ত"
    ],
    "version": "2.4.0",
    "coverImage": "/assets/images/figma_tailwind_ui_kit_1794989790332.jpg",
    "previewImages": [
      "/assets/images/figma_tailwind_ui_kit_1794989790332.jpg"
    ],
    "pricePaisa": 220000,
    "discountPricePaisa": 145000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 145000,
        "description": "একক UI/UX ডিজাইনার বা ডেভেলপারের জন্য।",
        "downloadLimit": 8
      },
      {
        "tier": "commercial",
        "pricePaisa": 380000,
        "description": "ডিজিটাল এজেন্সি ও আনলিমিটেড ক্লায়েন্ট ওয়েবসাইট।",
        "downloadLimit": 30
      }
    ],
    "fileSizeMb": 54,
    "fileFormat": "FIG, TSX ও HTML",
    "status": "approved",
    "salesCount": 194,
    "rating": 4.9,
    "reviewsCount": 47,
    "resellAllowed": false,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_14",
    "vendorId": "usr_vendor_2",
    "vendorName": "Dhaka Creative Lab",
    "isPlatformOwned": false,
    "title": "১৫০+ ঈদ, উৎসব ও এফ-কমার্স প্রমোশনাল সোশ্যাল মিডিয়া PSD ও Canva প্যাক",
    "slug": "150-eid-festival-fcommerce-psd-canva-pack",
    "category": "graphics",
    "description": "ফেসবুক পেজ, বুস্টিং ব্যানার, ফ্ল্যাশ সেল, কম্বো অফার এবং ঈদ-পূজা-বৈশাখের শুভেচ্ছা পোস্টার তৈরির জন্য ১৫০+ এডিটেবল PSD ও Canva টেমপ্লেট বান্ডেল।",
    "features": [
      "১০০% এডিটেবল লেয়ারড PSD এবং ১ ক্লিকে Canva লিংক এক্সেস",
      "আধুনিক বাংলা টাইপোগ্রাফি হেডলাইন ও প্রাইস ব্যাজ স্টাইল",
      "ফেসবুক, ইনস্টাগ্রাম স্টোরি ও ইউটিউব ব্যানার সাইজ অন্তর্ভুক্ত"
    ],
    "version": "5.0",
    "coverImage": "/assets/images/eid_social_canva_pack_1794989790404.jpg",
    "previewImages": [
      "/assets/images/eid_social_canva_pack_1794989790404.jpg"
    ],
    "pricePaisa": 150000,
    "discountPricePaisa": 89000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 89000,
        "description": "ব্যক্তিগত অনলাইন শপ ও সোশ্যাল মিডিয়া পেজের জন্য।",
        "downloadLimit": 10
      },
      {
        "tier": "resell_rights",
        "pricePaisa": 290000,
        "description": "গ্রাহক ও মার্কেটিং টিমের কাছে পুনরায় বিক্রির অধিকার।",
        "downloadLimit": 60
      }
    ],
    "fileSizeMb": 340,
    "fileFormat": "PSD, Canva Link ও PNG",
    "status": "approved",
    "salesCount": 418,
    "rating": 4.95,
    "reviewsCount": 109,
    "resellAllowed": true,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_15",
    "vendorId": "usr_vendor_1",
    "vendorName": "Bengal Digital Solutions",
    "isPlatformOwned": false,
    "title": "বাংলা ক্যালিগ্রাফি, ঐতিহ্যবাহী স্ট্যাম্প ও ভেক্টর ইলাস্ট্রেশন মেগা বান্ডেল",
    "slug": "bengali-calligraphy-vector-illustration-bundle",
    "category": "graphics",
    "description": "টি-শার্ট প্রিন্টিং, বইয়ের প্রচ্ছদ, ব্র্যান্ড লোগো ও ইভেন্ট ব্যানারের জন্য হাতে আঁকা ২০০+ হাই-রেজোলিউশন বাংলা ক্যালিগ্রাফি ও ভেক্টর আর্ট কালেকশন।",
    "features": [
      "সম্পূর্ণ স্কেলেবল AI, EPS, SVG এবং ৩০০ DPI স্বচ্ছ PNG ফাইল",
      "একুশে, স্বাধীনতা, পহেলা বৈশাখ ও বাংলা সাহিত্যিক উক্তি অন্তর্ভুক্ত",
      "প্রিন্ট-অন-ডিমান্ড ও বাণিজ্যিক মার্চেন্ডাইজিং লাইসেন্স"
    ],
    "version": "2.2",
    "coverImage": "/assets/images/bengali_vector_art_pack_1794989791865.jpg",
    "previewImages": [
      "/assets/images/bengali_vector_art_pack_1794989791865.jpg"
    ],
    "pricePaisa": 180000,
    "discountPricePaisa": 115000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 115000,
        "description": "ব্যক্তিগত ডিজাইন ও টি-শার্ট প্রজেক্ট।",
        "downloadLimit": 8
      },
      {
        "tier": "commercial",
        "pricePaisa": 320000,
        "description": "ক্লায়েন্ট প্রজেক্ট ও আনলিমিটেড প্রিন্টিং রাইটস।",
        "downloadLimit": 40
      }
    ],
    "fileSizeMb": 128.5,
    "fileFormat": "AI, EPS, SVG, PNG",
    "status": "approved",
    "salesCount": 234,
    "rating": 4.85,
    "reviewsCount": 58,
    "resellAllowed": false,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_16",
    "vendorId": "usr_vendor_2",
    "vendorName": "Dhaka Creative Lab",
    "isPlatformOwned": false,
    "title": "ফ্রিল্যান্সিং, আপওয়ার্ক ও গ্লোবাল ক্লায়েন্ট হান্টিং মাস্টার গাইড ২০২৬",
    "slug": "freelancing-upwork-global-client-master-guide-2026",
    "category": "ebooks",
    "description": "নতুন ও মধ্যম পর্যায়ের ফ্রিল্যান্সারদের জন্য আপওয়ার্ক, ফাইভার ও লিংকডইন থেকে সরাসরি বিদেশি ক্লায়েন্ট পাওয়ার প্রমাণিত কৌশল, প্রপোজাল টেমপ্লেট ও পেমেন্ট সমাধান ই-বুক।",
    "features": [
      "৫০+ পরীক্ষিত উইনিং কভার লেটার ও কোল্ড ইমেইল টেমপ্লেট",
      "পায়োনিয়ার, ওয়াইজ ও ব্যাংক রেমিট্যান্স ২.৫% প্রণোদনা গাইড",
      "পোর্টফোলিও সাজানো ও হাই-টিকিট প্রাইসিং নেগোসিয়েশন কৌশল"
    ],
    "version": "2026 Updated",
    "coverImage": "/assets/images/freelance_upwork_guide_1794989790898.jpg",
    "previewImages": [
      "/assets/images/freelance_upwork_guide_1794989790898.jpg"
    ],
    "pricePaisa": 85000,
    "discountPricePaisa": 45000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 45000,
        "description": "ব্যক্তিগত পাঠ ও প্র্যাকটিস টেমপ্লেট লাইসেন্স।",
        "downloadLimit": 6
      },
      {
        "tier": "resell_rights",
        "pricePaisa": 190000,
        "description": "ট্রেনিং সেন্টার ও মেন্টরদের জন্য রিসেলার অনুমোদন।",
        "downloadLimit": 50
      }
    ],
    "fileSizeMb": 32,
    "fileFormat": "PDF, DOCX টেমপ্লেট",
    "status": "approved",
    "salesCount": 642,
    "rating": 4.9,
    "reviewsCount": 158,
    "resellAllowed": true,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_17",
    "vendorId": "usr_vendor_1",
    "vendorName": "Bengal Digital Solutions",
    "isPlatformOwned": false,
    "title": "সফটওয়্যার ইঞ্জিনিয়ার ও এফ-কমার্স অটোমেশন এআই প্রম্পট মাস্টারপ্যাক",
    "slug": "software-engineer-fcommerce-ai-prompt-pack",
    "category": "ai_prompts",
    "description": "কোডিং ডিবাগিং, রিঅ্যাক্ট আর্কিটেকচার, প্রোডাক্ট ফটোগ্রাফি, বাংলা ভিডিও স্ক্রিপ্ট ও মেটা অ্যাডস এ/বি টেস্টিংয়ের জন্য ৮০০+ যাচাইকৃত প্রফেশনাল এআই প্রম্পট।",
    "features": [
      "Claude, ChatGPT, Cursor এবং Midjourney-এর জন্য অপ্টিমাইজড",
      "প্রোডাক্ট ব্যাকগ্রাউন্ড ও মডেল শ্যুট রিয়েলিস্টিক প্রম্পট ফর্মুলা",
      "অটোমেটেড কাস্টমার ইনবক্স রিপ্লাই ও অর্ডার কনফার্মেশন স্ক্রিপ্ট"
    ],
    "version": "3.0",
    "coverImage": "/assets/images/ai_coding_automation_pack_1794989791559.jpg",
    "previewImages": [
      "/assets/images/ai_coding_automation_pack_1794989791559.jpg"
    ],
    "pricePaisa": 110000,
    "discountPricePaisa": 65000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 65000,
        "description": "ব্যক্তিগত ডেভেলপার ও কনটেন্ট ক্রিয়েটর লাইসেন্স।",
        "downloadLimit": 10
      },
      {
        "tier": "commercial",
        "pricePaisa": 175000,
        "description": "সফটওয়্যার টিম ও এজেন্সি শেয়ার্ড লাইসেন্স।",
        "downloadLimit": 50
      }
    ],
    "fileSizeMb": 15.8,
    "fileFormat": "Notion, Markdown ও PDF",
    "status": "approved",
    "salesCount": 312,
    "rating": 4.85,
    "reviewsCount": 72,
    "resellAllowed": false,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_18",
    "vendorId": "usr_vendor_2",
    "vendorName": "ঢাকা ক্রিয়েটিভ ও ব্র্যান্ড স্টোর",
    "isPlatformOwned": false,
    "title": "স্মার্ট হোম ৪কে ওয়াইফাই সিকিউরিটি ক্যামেরা ও বায়োমেট্রিক ডোর-লক কিট (নতুন)",
    "slug": "smart-home-4k-wifi-camera-biometric-lock-kit",
    "category": "new_goods",
    "description": "বাসা, অফিস বা গোডাউনের নিরাপত্তায় নতুন ইনট্যাক্ট প্যাক ৪কে নাইট-ভিশন ওয়াইফাই ক্যামেরা ও ফিঙ্গারপ্রিন্ট স্মার্ট লক। মোবাইল অ্যাপে পৃথিবীর যেকোনো প্রান্ত থেকে লাইভ মনিটরিং সুবিধা।",
    "features": [
      "১০০% নতুন অফিশিয়াল প্রোডাক্ট — ১৮ মাসের সার্ভিস ওয়ারেন্টি",
      "টু-ওয়ে ভয়েস টক, মোশন অ্যালার্ট ও ১২৮ জিবি এসডি সাপোর্ট",
      "ঢাকা শহরে ফ্রি ইনস্টলেশন সাপোর্ট ও ৬৪ জেলায় ক্যাশ অন ডেলিভারি"
    ],
    "version": "2026 Security",
    "coverImage": "/assets/images/smart_wifi_doorlock_kit_1794989791137.jpg",
    "previewImages": [
      "/assets/images/smart_wifi_doorlock_kit_1794989791137.jpg"
    ],
    "pricePaisa": 890000,
    "discountPricePaisa": 740000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 740000,
        "description": "১ সেট ব্র্যান্ড নিউ সিকিউরিটি ক্যামেরা ও ওয়ারেন্টি স্লিপ।",
        "downloadLimit": 3
      },
      {
        "tier": "resell_rights",
        "pricePaisa": 630000,
        "description": "রিসেলার / হোলসেল ডিলার রেট (ড্রপশিপ ডেলিভারি সাপোর্ট)।",
        "downloadLimit": 30
      }
    ],
    "fileSizeMb": 3.8,
    "fileFormat": "অফিসিয়াল ওয়ারেন্টি + সেটআপ PDF",
    "status": "approved",
    "salesCount": 389,
    "rating": 4.9,
    "reviewsCount": 84,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_19",
    "vendorId": "usr_master_admin",
    "vendorName": "এখানেই (Akhanei) অফিসিয়াল স্টোর",
    "isPlatformOwned": true,
    "title": "এখানেই অফিসিয়াল ড্রপশিপার ও রিসেলার স্টার্টার প্যাক (জিরো ইনভেস্টমেন্ট)",
    "slug": "akhanei-official-dropshipper-reseller-starter-pack",
    "category": "dropshipping",
    "description": "সাইট ওনার (মাস্টার সুপার অ্যাডমিন) কর্তৃক পরিচালিত সরাসরি ওয়্যারহাউস থেকে বিনা পুঁজিতে ব্যবসা শুরু করার অফিসিয়াল ড্রপশিপিং প্যাক। ১,২০০+ চাহিদাসম্পন্ন নতুন পণ্যের প্রাইস লিস্ট ও অটো ডেলিভারি সুবিধা।",
    "features": [
      "কোনো আগাম স্টক কেনা ছাড়াই ক্রেতার ঠিকানায় সরাসরি ডেলিভারি",
      "ডেলিভারি সম্পন্ন হওয়ার ২৪ ঘণ্টার মধ্যে বিকাশ/নগদে প্রফিট পেমেন্ট",
      "১,২০০+ পণ্যের ব্র্যান্ডেড ভিডিও, রিভিউ ছবি ও ফেসবুক অ্যাডস কপি"
    ],
    "version": "2026 Official",
    "coverImage": "/assets/images/dropship_zero_invest_kit_1794989792040.jpg",
    "previewImages": [
      "/assets/images/dropship_zero_invest_kit_1794989792040.jpg"
    ],
    "livePreviewUrl": "https://akhanei.com",
    "pricePaisa": 200000,
    "discountPricePaisa": 95000,
    "licenseTiers": [
      {
        "tier": "resell_rights",
        "pricePaisa": 95000,
        "description": "একক রিসেলার / ড্রপশিপার অফিসিয়াল ভেরিফায়েড কার্ড।",
        "downloadLimit": 25
      },
      {
        "tier": "master_resell_rights",
        "pricePaisa": 280000,
        "description": "এজেন্সি ও টিমসহ মাস্টার ড্রপশিপিং ডিস্ট্রিবিউটর লাইসেন্স।",
        "downloadLimit": 100
      }
    ],
    "fileSizeMb": 64,
    "fileFormat": "XLSX, CSV + মিডিয়া ভল্ট",
    "status": "approved",
    "salesCount": 912,
    "rating": 4.95,
    "reviewsCount": 245,
    "commissionOverridePercent": 0,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_2",
    "vendorId": "usr_vendor_1",
    "vendorName": "Bengal Digital Solutions",
    "isPlatformOwned": false,
    "title": "বাংলাদেশ ভ্যাট, ট্যাক্স ও পেরোল অটোমেশন এক্সেল স্যুট ২০২৬",
    "slug": "bangladesh-vat-tax-payroll-automation-suite",
    "category": "templates",
    "description": "জাতীয় রাজস্ব বোর্ডের (NBR) নিয়মাবলী মেনে প্রস্তুতকৃত স্বয়ংক্রিয় মূসক-৬.৩ চালান, মাসিক টিডিএস হিসাব, প্রভিডেন্ট ফান্ড ও স্বয়ংক্রিয় বেতন স্লট তৈরি করার এক্সেল সফটওয়্যার।",
    "features": [
      "অর্থ আইন ২০২৫-২০২৬ এর সর্বশেষ ট্যাক্স স্ল্যাব অনুযায়ী আপডেটকৃত",
      "স্বয়ংক্রিয় মূসক ৬.৩, ৬.৫, ৬.৭ এবং ৯.১ রিটার্ন ফরম্যাট",
      "কোম্পানি লোগোসহ এক ক্লিকে পিডিএফ পে-স্লিপ জেনারেটর",
      "সম্পূর্ণ আনলকড ফর্মুলা ও ব্যবহারের সহজ বাংলা গাইড"
    ],
    "version": "4.1.2",
    "coverImage": "/assets/images/vat_tax_excel_suite_1794989787612.jpg",
    "previewImages": [
      "/assets/images/vat_tax_excel_suite_1794989787612.jpg"
    ],
    "pricePaisa": 180000,
    "discountPricePaisa": 120000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 120000,
        "description": "একক কোম্পানির হিসাব ও ট্যাক্স ফাইলিং লাইসেন্স।",
        "downloadLimit": 10
      },
      {
        "tier": "commercial",
        "pricePaisa": 350000,
        "description": "একাউন্টিং ফার্ম ও পরামর্শকদের জন্য ৫০টি কোম্পানি পরিচালনার লাইসেন্স।",
        "downloadLimit": 50
      },
      {
        "tier": "resell_rights",
        "pricePaisa": 750000,
        "description": "গ্রাহক ও শিক্ষার্থীদের কাছে সরাসরি বিক্রি করার রিসেল অধিকার।",
        "downloadLimit": 100
      }
    ],
    "fileSizeMb": 18.2,
    "fileFormat": "XLSX, XLSM ও PDF গাইড",
    "status": "approved",
    "salesCount": 310,
    "rating": 4.8,
    "reviewsCount": 64,
    "commissionOverridePercent": 12,
    "resellAllowed": true,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_20",
    "vendorId": "usr_reseller_1",
    "vendorName": "চট্টগ্রাম ডিজিটাল ও ড্রপশিপ হাব",
    "isPlatformOwned": false,
    "title": "লাক্সারি ঘড়ি, সানগ্লাস ও স্মার্ট কিচেন হোলসেল ড্রপশিপিং সাপ্লায়ার প্যাক",
    "slug": "luxury-watch-kitchen-wholesale-dropship-pack",
    "category": "dropshipping",
    "description": "অনলাইন মার্কেটপ্লেসে সবচেয়ে বেশি বিক্রিত ৩০০+ প্রিমিয়াম ম্যানস ওয়াচ, পোলারাইজড সানগ্লাস এবং স্মার্ট কিচেন গ্যাজেটের সরাসরি ইমপোর্টার ও ড্রপশিপিং ক্যাটালগ।",
    "features": [
      "সরাসরি চট্টগ্রাম ও ঢাকার ইমপোর্টার ওয়্যারহাউস থেকে প্রাইসিং",
      "রিটার্ন ও এক্সচেঞ্জ সুরক্ষা গ্যারান্টিসহ কুরিয়ার বুকিং সাপোর্ট",
      "ফেসবুক শপ ও ওয়েবসাইটের জন্য এক ক্লিকে CSV প্রোডাক্ট আপলোড"
    ],
    "version": "4.6 Import",
    "coverImage": "/assets/images/luxury_watch_sunglass_lot_1794989791425.jpg",
    "previewImages": [
      "/assets/images/luxury_watch_sunglass_lot_1794989791425.jpg"
    ],
    "pricePaisa": 180000,
    "discountPricePaisa": 110000,
    "licenseTiers": [
      {
        "tier": "resell_rights",
        "pricePaisa": 110000,
        "description": "৩০০+ লাইফস্টাইল ও কিচেন পণ্যের রিসেল ও ড্রপশিপ এক্সেস।",
        "downloadLimit": 20
      },
      {
        "tier": "master_resell_rights",
        "pricePaisa": 340000,
        "description": "হোলসেল সাব-ডিলার ও রিসেলার টিম ম্যানেজমেন্ট প্যাক।",
        "downloadLimit": 80
      }
    ],
    "fileSizeMb": 52.4,
    "fileFormat": "CSV, XLSX + HD Gallery",
    "status": "approved",
    "salesCount": 475,
    "rating": 4.8,
    "reviewsCount": 118,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_21",
    "vendorId": "usr_master_admin",
    "vendorName": "এখানেই (Akhanei) অফিসিয়াল স্টোর",
    "isPlatformOwned": true,
    "title": "এখানেই ক্লাসিফায়েড ও বিজনেস ডিরেক্টরি এপিআই মোবাইল অ্যাপ টেমপ্লেট",
    "slug": "akhanei-classifieds-directory-mobile-app-template",
    "category": "scripts",
    "description": "দেশীয় মার্কেটপ্লেস ও সার্ভিস ডিরেক্টরি ব্যবসার জন্য তৈরি Android ও iOS রেডি মোবাইল অ্যাপ সোর্স কোড। রয়েছে ৬৪ জেলা ফিল্টার, রক্তদাতা সার্চ, রিয়েল-টাইম চ্যাট ও পুশ নোটিফিকেশন।",
    "features": [
      "React Native / Expo দিয়ে তৈরি ক্রস-প্ল্যাটফর্ম মোবাইল সোর্স কোড",
      "রক্তদাতা ডিরেক্টরি ও ক্রেতা-বিক্রেতা তাৎক্ষণিক ইনবক্স মডিউল",
      "প্ল্যাটফর্ম মালিকের সম্পূর্ণ ডকুমেন্টেশন ও প্লে-স্টোর পাবলিশিং গাইড"
    ],
    "version": "2.1.0",
    "coverImage": "/assets/images/mobile_classified_app_ui_1794989793663.jpg",
    "previewImages": [
      "/assets/images/mobile_classified_app_ui_1794989793663.jpg"
    ],
    "livePreviewUrl": "https://akhanei.com",
    "pricePaisa": 750000,
    "discountPricePaisa": 520000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 520000,
        "description": "একক অ্যাপ পাবলিশিং ও কাস্টমাইজেশন লাইসেন্স।",
        "downloadLimit": 8
      },
      {
        "tier": "commercial",
        "pricePaisa": 1450000,
        "description": "আনলিমিটেড ক্লায়েন্ট অ্যাপ ডেভেলপমেন্ট ও রিসেল রাইটস।",
        "downloadLimit": 50
      }
    ],
    "fileSizeMb": 112,
    "fileFormat": "ZIP (React Native, TS)",
    "status": "approved",
    "salesCount": 185,
    "rating": 4.9,
    "reviewsCount": 49,
    "commissionOverridePercent": 0,
    "resellAllowed": true,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_3",
    "vendorId": "usr_vendor_2",
    "vendorName": "Dhaka Creative Lab",
    "isPlatformOwned": false,
    "title": "৫০+ আধুনিক বাংলা ডিসপ্লে ও হেডলাইন টাইপোগ্রাফি ফন্ট প্যাক",
    "slug": "50-modern-bengali-display-typography-fonts",
    "category": "graphics",
    "description": "ব্যানার, পোস্টার, ইউটিউব থাম্বনেইল, লোগো ডিজাইন ও সামাজিক মাধ্যমের বিজ্ঞাপনের জন্য বিশেষভাবে তৈরি ৫০টি ইউনিকোড প্রফেশনাল বাংলা ওপেনটাইপ ফন্টের কালেকশন।",
    "features": [
      "১০০% ইউনিকোড ও বিজয় কিবোর্ড উভয় লেআউটেই সম্পূর্ণ উপযোগী",
      "নিখুঁত যুক্তাক্ষর ও আধুনিক স্টাইলিশ টাইপোগ্রাফি ডিজাইন",
      "প্রিন্ট ও ওয়েবের জন্য OTF, TTF এবং WOFF2 ফরম্যাট অন্তর্ভুক্ত",
      "বাণিজ্যিক বিজ্ঞাপন ও ব্র্যান্ডিংয়ের লাইসেন্স অন্তর্ভুক্ত"
    ],
    "version": "3.0.0",
    "coverImage": "/assets/images/bengali_typography_poster_1794512638603.jpg",
    "previewImages": [
      "/assets/images/bengali_typography_poster_1794512638603.jpg"
    ],
    "pricePaisa": 250000,
    "discountPricePaisa": 165000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 165000,
        "description": "ব্যক্তিগত ক্রিয়েটিভ প্রজেক্ট ও সোশ্যাল মিডিয়া ব্যবহার।",
        "downloadLimit": 5
      },
      {
        "tier": "commercial",
        "pricePaisa": 400000,
        "description": "বাণিজ্যিক এজেন্সি ও ক্লায়েন্ট ব্র্যান্ডিং ক্যাম্পেইন।",
        "downloadLimit": 20
      }
    ],
    "fileSizeMb": 68.4,
    "fileFormat": "OTF, TTF, WOFF2",
    "status": "approved",
    "salesCount": 189,
    "rating": 4.9,
    "reviewsCount": 42,
    "resellAllowed": false,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_4",
    "vendorId": "usr_master_admin",
    "vendorName": "এখানেই (Akhanei) অফিসিয়াল স্টোর",
    "isPlatformOwned": true,
    "title": "বাংলাদেশ ই-কমার্স ও ড্রপশিপিং মাস্টার হ্যান্ডবুক (ই-বুক)",
    "slug": "bangladesh-ecommerce-dropshipping-handbook",
    "category": "ebooks",
    "description": "বাংলাদেশে সফল অনলাইন ব্যবসা পরিচালনার পূর্ণাঙ্গ ৩২০ পৃষ্ঠার হ্যান্ডবুক। ট্রেড লাইসেন্স, মার্চেন্ট বিকাশ ও পেমেন্ট গেটওয়ে সেটআপ, ফেসবুক অ্যাডস এবং কুরিয়ার চুক্তি ইত্যাদি সবকিছু অন্তর্ভুক্ত।",
    "features": [
      "৩২০ পৃষ্ঠার বাস্তবমুখী কেস স্টাডি ও আইনি চুক্তিপত্র টেমপ্লেট",
      "ধাপে ধাপে ট্রেড লাইসেন্স ও টিআইএন/বিআইএন রেজিস্ট্রেশন নির্দেশিকা",
      "ঢাকার শীর্ষ ১০ পাইকারি মার্কেটের সোর্সিং সিক্রেট (চকবাজার, ইসলামপুর, মিটফোর্ড)",
      "সাথে ১০ ঘণ্টার বিশেষ ভিডিও টিউটোরিয়াল ক্লাস"
    ],
    "version": "2026 Edition",
    "coverImage": "/assets/images/ecommerce_handbook_ebook_1794989788120.jpg",
    "previewImages": [
      "/assets/images/ecommerce_handbook_ebook_1794989788120.jpg"
    ],
    "pricePaisa": 100000,
    "discountPricePaisa": 55000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 55000,
        "description": "একক পাঠকের জন্য ব্যক্তিগত শেখার সংস্করণ।",
        "downloadLimit": 5
      },
      {
        "tier": "resell_rights",
        "pricePaisa": 250000,
        "description": "রিসেলার অধিকার—আপনার অডিয়েন্সের কাছে বিক্রি করার অনুমোদন।",
        "downloadLimit": 50
      }
    ],
    "fileSizeMb": 45,
    "fileFormat": "PDF ও EPUB সংস্করণ",
    "status": "approved",
    "salesCount": 520,
    "rating": 4.95,
    "reviewsCount": 112,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_5",
    "vendorId": "usr_vendor_1",
    "vendorName": "Bengal Digital Solutions",
    "isPlatformOwned": false,
    "title": "১,৫০০+ হাই-কনভার্টিং এআই প্রম্পট লাইব্রেরি (মার্কেটিং ও বিজনেস)",
    "slug": "1500-ai-prompts-bangladesh-marketers",
    "category": "ai_prompts",
    "description": "ChatGPT, Midjourney ও Claude-এর জন্য বিশেষভাবে তৈরি ১,৫০০+ এআই প্রম্পটের সংগ্রহ। ঈদ, পূজা, পহেলা বৈশাখসহ দেশীয় উৎসব ও বাংলাদেশি ক্রেতাদের মনস্তত্ত্ব মাথায় রেখে ডিজাইন করা।",
    "features": [
      "ই-কমার্স, রিয়েল এস্টেট, ফুড এবং ফ্যাশন ক্যাটাগরিতে বিভক্ত",
      "প্রাকৃতিক আকর্ষণীয় ভাষায় বাংলা কপিরাইটিং টেমপ্লেট",
      "বাস্তবধর্মী বাংলাদেশি মডেল তৈরিতে মিডজার্নি আর্ট ফর্মুলা",
      "কাস্টমার সাপোর্ট অটোমেশন চ্যাটবট আর্কিটেকচার"
    ],
    "version": "2.1",
    "coverImage": "/assets/images/digital_creative_bundle_1794403414409.jpg",
    "previewImages": [
      "/assets/images/digital_creative_bundle_1794403414409.jpg"
    ],
    "pricePaisa": 120000,
    "discountPricePaisa": 75000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 75000,
        "description": "একক মার্কেটার বা উদ্যোক্তার ব্যবহারের জন্য।",
        "downloadLimit": 10
      },
      {
        "tier": "commercial",
        "pricePaisa": 200000,
        "description": "মার্কেটিং এজেন্সির জন্য ক্লায়েন্ট প্রজেক্ট লাইসেন্স।",
        "downloadLimit": 50
      }
    ],
    "fileSizeMb": 12,
    "fileFormat": "PDF, Notion টেমপ্লেট ও JSON",
    "status": "approved",
    "salesCount": 240,
    "rating": 4.7,
    "reviewsCount": 51,
    "resellAllowed": false,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_6",
    "vendorId": "usr_master_admin",
    "vendorName": "এখানেই (Akhanei) অফিসিয়াল স্টোর",
    "isPlatformOwned": true,
    "title": "এখানেই স্মার্ট গ্যাজেট কম্বো প্যাক ২০২৬ (ব্র্যান্ড নিউ অফিশিয়াল সিল্ড)",
    "slug": "akhanei-smart-gadget-combo-2026",
    "category": "new_goods",
    "description": "১০০% অরিজিনাল সিল্ড প্যাক নতুন পণ্য: অ্যামোলেড স্মার্টওয়াচ, এএনসি ওয়্যারলেস ইয়ারবাডস এবং ফ্ল্যাগশিপ স্মার্টফোন এক্সেসরিজ বান্ডেল। ১ বছরের অফিসিয়াল ওয়ারেন্টিসহ সারাদেশে হোম ডেলিভারি।",
    "features": [
      "সাইট ওনার (মাস্টার সুপার অ্যাডমিন) কর্তৃক সরাসরি যাচাইকৃত ও গ্যারান্টিযুক্ত",
      "১০০% ইনট্যাক্ট অফিসিয়াল বক্স এবং ১২ মাসের রিপ্লেসমেন্ট ওয়ারেন্টি",
      "ঢাকায় ২৪ ঘণ্টার মধ্যে এবং ৬৪ জেলায় ৪৮ ঘণ্টার মধ্যে ক্যাশ অন ডেলিভারি",
      "রিসেলারদের জন্য বিশেষ পাইকারি কমিশন রেট প্রযোজ্য"
    ],
    "version": "2026 Retail",
    "coverImage": "/assets/images/new_smart_gadgets_1794510851912.jpg",
    "previewImages": [
      "/assets/images/new_smart_gadgets_1794510851912.jpg"
    ],
    "livePreviewUrl": "https://akhanei.com",
    "pricePaisa": 1250000,
    "discountPricePaisa": 980000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 980000,
        "description": "একক ক্রেতার জন্য ব্যক্তিগত ক্রয় ও ১ বছরের অফিসিয়াল ওয়ারেন্টি কার্ড।",
        "downloadLimit": 3
      },
      {
        "tier": "resell_rights",
        "pricePaisa": 820000,
        "description": "হোলসেল / রিসেলার মূল্য (নিজস্ব ক্রেতার ঠিকানায় ড্রপশিপ সুবিধা)।",
        "downloadLimit": 50
      }
    ],
    "fileSizeMb": 4.5,
    "fileFormat": "ওয়ারেন্টি স্লিপ + ইনভয়েস PDF",
    "status": "approved",
    "salesCount": 845,
    "rating": 4.9,
    "reviewsCount": 215,
    "commissionOverridePercent": 0,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_7",
    "vendorId": "usr_reseller_1",
    "vendorName": "চট্টগ্রাম ডিজিটাল ও ড্রপশিপ হাব",
    "isPlatformOwned": false,
    "title": "হাই-প্রফিট রিসেলিং ও ড্রপশিপিং প্রোডাক্ট ক্যাটালগ (৫০০+ রেডি স্টক)",
    "slug": "bangladesh-reselling-dropshipping-catalog-pack",
    "category": "dropshipping",
    "description": "বিনা পুঁজিতে রিসেলিং ও ড্রপশিপিং ব্যবসা শুরু করার কমপ্লিট ওয়্যারহাউস এক্সেস। ৫০০+ ট্রেন্ডিং ইলেকট্রনিক্স, ঘড়ি, স্মার্ট হোম এবং ফ্যাশন পণ্যের পাইকারি মূল্য তালিকা, এইচডি ছবি এবং সরাসরি কুরিয়ার ড্রপশিপ এপিআই।",
    "features": [
      "৫০০+ রেডি-টু-শিপ পণ্যের পাইকারি প্রাইস শিট এবং এইচডি মার্কেটিং ইমেজ",
      "আপনার শপের নামে সরাসরি ক্রেতার ঠিকানায় প্যাকেজিং ও হোম ডেলিভারি",
      "প্রতি সেলে ২০% থেকে ৩৫% পর্যন্ত নিশ্চিত রিসেলার লাভের সুযোগ",
      "স্টেডফাস্ট, পাঠাও এবং রেডেক্স কুরিয়ার অটোমেটিক সিওডি সমন্বয়"
    ],
    "version": "5.2 Warehouse",
    "coverImage": "/assets/images/dropshipping_warehouse_boxes_1794510853385.jpg",
    "previewImages": [
      "/assets/images/dropshipping_warehouse_boxes_1794510853385.jpg"
    ],
    "pricePaisa": 250000,
    "discountPricePaisa": 145000,
    "licenseTiers": [
      {
        "tier": "resell_rights",
        "pricePaisa": 145000,
        "description": "পূর্ণাঙ্গ রিসেলার মেম্বারশিপ ও ৫০০+ পণ্যের ড্রপশিপিং এক্সেস।",
        "downloadLimit": 25
      },
      {
        "tier": "master_resell_rights",
        "pricePaisa": 450000,
        "description": "টিম ও সাব-রিসেলার নেটওয়ার্ক পরিচালনার মাস্টার লাইসেন্স।",
        "downloadLimit": 100
      }
    ],
    "fileSizeMb": 85,
    "fileFormat": "CSV, XLSX + HD Image Pack",
    "status": "approved",
    "salesCount": 628,
    "rating": 4.85,
    "reviewsCount": 164,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_8",
    "vendorId": "usr_vendor_2",
    "vendorName": "ঢাকা ক্রিয়েটিভ ও ব্র্যান্ড স্টোর",
    "isPlatformOwned": false,
    "title": "অফিসিয়াল ব্র্যান্ড নিউ অফিস ওয়ার্কস্টেশন প্রো বান্ডেল (কিবোর্ড, মাউস, হাব)",
    "slug": "brand-new-office-workstation-bundle",
    "category": "new_goods",
    "description": "একদম নতুন ইনট্যাক্ট অফিসিয়াল মেকানিক্যাল কিবোর্ড, ওয়্যারলেস এরগনোমিক মাউস ও ৮-ইন-১ টাইপ-সি ডকিং স্টেশন। ফ্রিল্যান্সার ও কর্পোরেট অফিসের জন্য আদর্শ নতুন পণ্যের কমপ্লিট সেট।",
    "features": [
      "১০০% ব্র্যান্ড নিউ সিল্ড প্যাকেজ ও অফিসিয়াল ট্যাক্স ইনভয়েস",
      "২ বছরের অফিসিয়াল সার্ভিস ও রিপ্লেসমেন্ট গ্যারান্টি",
      "কর্পোরেট বাল্ক অর্ডার ও রিসেলারদের জন্য বিশেষ ডিসকাউন্ট"
    ],
    "version": "2026 Pro",
    "coverImage": "/assets/images/office_workstation_kit_1794989787850.jpg",
    "previewImages": [
      "/assets/images/office_workstation_kit_1794989787850.jpg"
    ],
    "pricePaisa": 750000,
    "discountPricePaisa": 590000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 590000,
        "description": "সিঙ্গেল ইউনিট ব্র্যান্ড নিউ প্রোডাক্ট ও ওয়ারেন্টি।",
        "downloadLimit": 3
      },
      {
        "tier": "commercial",
        "pricePaisa": 2600000,
        "description": "৫ ইউনিট কর্পোরেট ও অফিস বান্ডেল (পাইকারি ছাড়)।",
        "downloadLimit": 10
      }
    ],
    "fileSizeMb": 3.2,
    "fileFormat": "ডিজিটাল ওয়ারেন্টি ও অর্ডার স্লিপ",
    "status": "approved",
    "salesCount": 412,
    "rating": 4.8,
    "reviewsCount": 93,
    "resellAllowed": true,
    "dropshipAllowed": true,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  },
  {
    "id": "prod_9",
    "vendorId": "usr_master_admin",
    "vendorName": "এখানেই (Akhanei) অফিসিয়াল স্টোর",
    "isPlatformOwned": true,
    "title": "এখানেই এন্টারপ্রাইজ পিওএস (POS), ইনভেন্টরি ও অ্যাকাউন্টিং স্যুট",
    "slug": "akhanei-enterprise-pos-inventory-suite",
    "category": "scripts",
    "description": "সুপারশপ, ফার্মেসি, ফ্যাশন হাউস ও পাইকারি ব্যবসার জন্য অফলাইন-অনলাইন সিঙ্কযুক্ত পিওএস বিলিং, বারকোড স্ক্যানিং, স্টক অ্যালার্ট ও অটোমেটিক লাভ-ক্ষতি হিসাব সফটওয়্যার।",
    "features": [
      "মাল্টি-ব্রাঞ্চ রিয়েল-টাইম স্টক ও ভ্যাট চালান প্রিন্টিং",
      "বিকাশ, নগদ, কার্ড ও বাকি হিসাব (Due Ledger) ট্র্যাকিং",
      "কাস্টমার লয়্যালটি পয়েন্ট ও এসএমএস ইনভয়েস সিস্টেম",
      "মাস্টার সুপার অ্যাডমিন কর্তৃক আজীবন সিকিউরিটি আপডেট"
    ],
    "version": "3.5.0",
    "coverImage": "/assets/images/software_pos_dashboard_1794512639412.jpg",
    "previewImages": [
      "/assets/images/software_pos_dashboard_1794512639412.jpg"
    ],
    "livePreviewUrl": "https://akhanei.com",
    "pricePaisa": 650000,
    "discountPricePaisa": 480000,
    "licenseTiers": [
      {
        "tier": "personal",
        "pricePaisa": 480000,
        "description": "একক শপ বা শো-রুম ডিপ্লয়মেন্ট লাইসেন্স।",
        "downloadLimit": 10
      },
      {
        "tier": "commercial",
        "pricePaisa": 1200000,
        "description": "সফটওয়্যার এজেন্সির জন্য আনলিমিটেড ক্লায়েন্ট ইনস্টলেশন।",
        "downloadLimit": 50
      }
    ],
    "fileSizeMb": 96.4,
    "fileFormat": "ZIP (React, Node.js, SQL)",
    "status": "approved",
    "salesCount": 276,
    "rating": 4.9,
    "reviewsCount": 74,
    "commissionOverridePercent": 0,
    "resellAllowed": true,
    "dropshipAllowed": false,
    "isDemo": false,
    "createdAt": "2026-11-13T11:46:37.750Z",
    "updatedAt": "2026-11-13T11:46:37.750Z"
  }
];

export const INITIAL_CLASSIFIEDS: ClassifiedAd[] = [
  {
    "id": "ad_1",
    "listingType": "USED_PRODUCT",
    "userId": "usr_seller_1",
    "sellerName": "কাজী মঈনুদ্দিন",
    "sellerPhone": "01711 353 363",
    "sellerWhatsApp": "01711353363",
    "title": "টয়োটা ক্যামরি হাইব্রিড সেডান ২০২৪ (পার্ল হোয়াইট - রিকন্ডিশন্ড)",
    "slug": "ad_1",
    "category": "vehicles",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Gulshan",
    "pricePaisa": 545000000,
    "isNegotiable": true,
    "condition": "reconditioned",
    "description": "জাপান অকশন গ্রেড ৪.৫ সরাসরি ইমপোর্টকৃত। মাত্র ১২,০০০ কি.মি. চালিত, লেদার এক্সিকিউটিভ সিট, ৩৬০ ডিগ্রি ক্যামেরা, পুশ স্টার্ট এবং চট্টগ্রাম পোর্টের সব ট্যাক্স ও বিআরটিএ কাগজপত্র হালনাগাদ।",
    "images": [
      "/assets/images/verified_sedan_dhaka_1794510852874.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": true,
    "isUrgent": true,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 3420,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-22T10:00:00Z"
  },
  {
    "id": "ad_10",
    "listingType": "USED_PRODUCT",
    "userId": "usr_customer_1",
    "sellerName": "সাজ্জাদ হোসেন",
    "sellerPhone": "01911 223 344",
    "sellerWhatsApp": "01911223344",
    "title": "ধানমন্ডি ৯/এ-তে ২,২০০ বর্গফুটের রেডি ফ্ল্যাট ও ডেডিকেটেড কার পার্কিং",
    "slug": "ad_10",
    "category": "property",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Dhanmondi",
    "pricePaisa": 2450000000,
    "isNegotiable": true,
    "condition": "used",
    "description": "৪ বেডরুম, ৪ বাথরুম, খোলামেলা লিভিং-ডাইনিং এবং দক্ষিণমুখী বারান্দা। লিফট, জেনারেটর ও ২৪ ঘণ্টা সিসিটিভি সিকিউরিটি সম্পন্ন ৯ তলা ভবনের ৬ষ্ঠ তলায় অবস্থিত।",
    "images": [
      "/assets/images/classified_flat_living_dhanmondi_1794560621662.jpg"
    ],
    "status": "approved",
    "isFeatured": false,
    "isTopAd": true,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1580,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T15:20:00Z"
  },
  {
    "id": "ad_11",
    "listingType": "USED_PRODUCT",
    "userId": "usr_customer_1",
    "sellerName": "রাকিবুল ইসলাম",
    "sellerPhone": "01988 776 655",
    "sellerWhatsApp": "01988776655",
    "title": "অ্যাপল আইফোন ১৫ প্রো ম্যাক্স ২৫৬জিবি ন্যাচারাল টাইটানিয়াম (ব্যবহৃত)",
    "slug": "ad_11",
    "category": "mobiles",
    "division": "Khulna",
    "district": "Khulna",
    "upazila": "Sonadanga",
    "pricePaisa": 12400000,
    "isNegotiable": true,
    "condition": "used",
    "description": "সিঙ্গাপুর অফিশিয়াল ভ্যারিয়েন্ট, ব্যাটারি হেলথ ৯৬%, কোনো স্ক্র্যাচ বা সার্ভিস হিস্ট্রি নেই। অরিজিনাল বক্স, ক্যাবল এবং ক্যাশ মেমোসহ সরাসরি হস্তান্তর করা হবে।",
    "images": [
      "/assets/images/classified_iphone_pro_box_1794560619762.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": false,
    "isUrgent": true,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 2110,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T11:15:00Z"
  },
  {
    "id": "ad_12",
    "listingType": "USED_PRODUCT",
    "userId": "usr_vendor_2",
    "sellerName": "মাহবুব ফটোগ্রাফি",
    "sellerPhone": "01844 556 677",
    "sellerWhatsApp": "01844556677",
    "title": "সনি আলফা এ৭ IV মিররলেস ক্যামেরা ও ২৪-৭০মিমি জিএম লেন্স (পুরাতন)",
    "slug": "iv-ad_12",
    "category": "electronics",
    "division": "Rajshahi",
    "district": "Rajshahi",
    "upazila": "Boalia",
    "pricePaisa": 28500000,
    "isNegotiable": true,
    "condition": "used",
    "description": "মাত্র ৮,২০০ শাটার কাউন্ট। ওয়েডিং ও কমার্শিয়াল ভিডিওগ্রাফির জন্য ব্যবহৃত, ফাঙ্গাসমুক্ত লেন্স ও ২টি অরিজিনাল ব্যাটারিসহ ফুল বক্স বিক্রি হবে।",
    "images": [
      "/assets/images/classified_mirrorless_camera_kit_1794560619601.jpg"
    ],
    "status": "approved",
    "isFeatured": false,
    "isTopAd": true,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1120,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T14:00:00Z"
  },
  {
    "id": "ad_13",
    "listingType": "USED_PRODUCT",
    "userId": "usr_seller_1",
    "sellerName": "শামীমা নাসরিন",
    "sellerPhone": "01722 998 877",
    "sellerWhatsApp": "01722998877",
    "title": "চিটাগাং সেগুন কাঠের ৬ সিটের লাক্সারি ডাইনিং ও সোফা সেট (পুরাতন)",
    "slug": "ad_13",
    "category": "furniture",
    "division": "Chittagong",
    "district": "Chittagong",
    "upazila": "Panchlaish",
    "pricePaisa": 6800000,
    "isNegotiable": true,
    "condition": "used",
    "description": "বাসা পরিবর্তনের কারণে ২ বছর ব্যবহৃত আসল চিটাগাং সেগুন কাঠের ৩+২+১ সিটের সোফা ও ডাইনিং টেবিল বিক্রি করা হবে। ভারী কাঠ ও চমৎকার ফিনিশিং, কোনো ঘুণে ধরা নেই।",
    "images": [
      "/assets/images/teak_furniture_dhaka_1794512638614.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": true,
    "isUrgent": true,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1790,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T10:30:00Z"
  },
  {
    "id": "ad_14",
    "listingType": "NEW_PRODUCT",
    "userId": "usr_vendor_2",
    "sellerName": "বেঙ্গল ফার্নিচার মার্ট",
    "sellerPhone": "01812 345 678",
    "sellerWhatsApp": "01812345678",
    "title": "আধুনিক সেগুন কাঠ ও প্রিমিয়াম ফ্যাব্রিক ৫ সিটের ড্রয়িং রুম সোফা সেট (নতুন)",
    "slug": "ad_14",
    "category": "furniture",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Banani",
    "pricePaisa": 8400000,
    "isNegotiable": false,
    "condition": "new",
    "description": "কারখানা থেকে সরাসরি নতুন সোফা সেট ও সেন্টার টেবিল। ১০ বছরের ঘুণে না ধরার গ্যারান্টি ও উচ্চ ঘনত্বের স্প্রিং ফোম কুশন। ঢাকা ও চট্টগ্রামে হোম ডেলিভারি সুবিধা।",
    "images": [
      "/assets/images/classified_modern_sofa_set_1794560620441.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": false,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1430,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T09:00:00Z"
  },
  {
    "id": "ad_15",
    "listingType": "USED_PRODUCT",
    "userId": "usr_advertiser_1",
    "sellerName": "অ্যাপেক্স ডিজিটাল এজেন্সি",
    "sellerPhone": "01722 998 877",
    "sellerWhatsApp": "01722998877",
    "title": "সিনিয়র ডিজিটাল মার্কেটিং ও ই-কমার্স ম্যানেজার নিয়োগ (গুলশান অফিস)",
    "slug": "ad_15",
    "category": "jobs",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Gulshan",
    "pricePaisa": 5500000,
    "isNegotiable": true,
    "condition": "na",
    "description": "মেটা অ্যাডস, গুগল অ্যানালিটিক্স এবং এফ-কমার্স টিম পরিচালনায় কমপক্ষে ২ বছরের অভিজ্ঞতাসম্পন্ন দক্ষ ম্যানেজার নিয়োগ দেওয়া হবে। মাসিক বেতন ও আকর্ষণীয় সেলস বোনাস।",
    "images": [
      "/assets/images/classifieds_feature_banner_1794403415036.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": true,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 2940,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T08:45:00Z"
  },
  {
    "id": "ad_16",
    "listingType": "USED_PRODUCT",
    "userId": "usr_vendor_1",
    "sellerName": "সুরমা সফট টেকনোলজিস",
    "sellerPhone": "01633 445 566",
    "sellerWhatsApp": "01633445566",
    "title": "রিঅ্যাক্ট, টাইপস্ক্রিপ্ট ও নোড.জেএস ফুল-স্ট্যাক ডেভেলপার আবশ্যক (রিমোট/হাইব্রিড)",
    "slug": "ad_16",
    "category": "jobs",
    "division": "Sylhet",
    "district": "Sylhet",
    "upazila": "Sylhet Sadar",
    "pricePaisa": 7500000,
    "isNegotiable": true,
    "condition": "na",
    "description": "আন্তর্জাতিক ও দেশীয় SaaS মার্কেটপ্লেস প্রজেক্টে কাজ করার জন্য React, TypeScript এবং PostgreSQL-এ দক্ষ ডেভেলপার খুঁজছি। সপ্তাহে ২ দিন ছুটি ও বাৎসরিক ২টি উৎসব বোনাস।",
    "images": [
      "/assets/images/fullstack_developer_hiring_1794989913837.jpg"
    ],
    "status": "approved",
    "isFeatured": false,
    "isTopAd": true,
    "isUrgent": true,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 2210,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T11:30:00Z"
  },
  {
    "id": "ad_17",
    "listingType": "USED_PRODUCT",
    "userId": "usr_vendor_1",
    "sellerName": "সুরক্ষিত হোম শিফটিং ও প্যাকিং বিডি",
    "sellerPhone": "01711 353 363",
    "sellerWhatsApp": "01711353363",
    "title": "ঢাকা ও ৬৪ জেলায় নিরাপদ বাসা ও অফিস শিফটিং, পিকআপ ও এসি ইনস্টলেশন সেবা",
    "slug": "ad_17",
    "category": "services",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Mirpur",
    "pricePaisa": 650000,
    "isNegotiable": true,
    "condition": "na",
    "description": "দক্ষ টেকনিশিয়ান ও বাবল-র‍্যাপ সুরক্ষাসহ বাসা ও অফিস বদলের কমপ্লিট সার্ভিস। কাভার্ড ভ্যান, পিকআপ, ফার্নিচার খোলা-ফিটিং এবং এসি সার্ভিসিংয়ের জন্য সরাসরি কল করুন।",
    "images": [
      "/assets/images/classified_shifting_truck_bd_1794560621428.jpg"
    ],
    "status": "approved",
    "isFeatured": false,
    "isTopAd": true,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1340,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T09:00:00Z"
  },
  {
    "id": "ad_2",
    "listingType": "NEW_PRODUCT",
    "userId": "usr_seller_1",
    "sellerName": "কাজী মঈনুদ্দিন",
    "sellerPhone": "01711 353 363",
    "sellerWhatsApp": "01711353363",
    "title": "বনানী ব্লক ডি-তে ৪,৫০০ বর্গফুটের লাক্সারি ডুপ্লেক্স পেন্টহাউস",
    "slug": "ad_2",
    "category": "property",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Banani",
    "pricePaisa": 4800000000,
    "isNegotiable": false,
    "condition": "new",
    "description": "লেক ভিউ ডুপ্লেক্স পেন্টহাউস। ৪টি মাস্টার স্যুট, ইতালিয়ান মার্বেল ফ্লোরিং, ২টি ডেডিকেটেড গাড়ি পার্কিং, সার্বক্ষণিক জেনারেটর ও স্মার্ট হোম অটোমেশন সম্পন্ন।",
    "images": [
      "/assets/images/dhaka_modern_apartment_1794510853451.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": true,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 2890,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-24T14:30:00Z"
  },
  {
    "id": "ad_3",
    "listingType": "USED_PRODUCT",
    "userId": "usr_customer_1",
    "sellerName": "আনিকা তাবাসসুম",
    "sellerPhone": "01988 776 655",
    "sellerWhatsApp": "01988776655",
    "title": "অ্যাপল ম্যাকবুক প্রো এম৩ ম্যাক্স ১৬-ইঞ্চি (পুরাতন - নতুনের মতো অবস্থা)",
    "slug": "ad_3",
    "category": "electronics",
    "division": "Chittagong",
    "district": "Chittagong",
    "upazila": "Agrabad",
    "pricePaisa": 24500000,
    "isNegotiable": true,
    "condition": "used",
    "description": "স্পেস সিলভার কালার, ব্যাটারি হেলথ ৯৮%, মাত্র ২৪ সাইকেল কাউন্ট। ৩৬ জিবি র‍্যাম ও ১ টিবি এসএসডি। ১৪০ ওয়াটের আসল ম্যাগসেফ চার্জার ও ফুল বক্সসহ বিক্রি করা হবে।",
    "images": [
      "/assets/images/used_laptop_smartphone_1794510852197.jpg"
    ],
    "status": "approved",
    "isFeatured": false,
    "isTopAd": true,
    "isUrgent": true,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1650,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-27T09:15:00Z"
  },
  {
    "id": "ad_4",
    "listingType": "NEW_PRODUCT",
    "userId": "usr_vendor_1",
    "sellerName": "বেঙ্গল টেক ও প্রপার্টিজ",
    "sellerPhone": "01812 345 678",
    "sellerWhatsApp": "01812345678",
    "title": "গুগল পিক্সেল ৯ প্রো এবং স্মার্টওয়াচ কম্বো (নতুন ইনট্যাক্ট বক্স)",
    "slug": "ad_4",
    "category": "mobiles",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Dhanmondi",
    "pricePaisa": 11200000,
    "isNegotiable": true,
    "condition": "new",
    "description": "একদম নতুন সিল্ড বক্স, ২৫৬ জিবি অফিশিয়াল গ্লোবাল ভ্যারিয়েন্ট। সাথে অফিসিয়াল স্মার্টওয়াচ ও ক্যাশ মেমোসহ ঢাকায় সরাসরি ডেলিভারি নেওয়া যাবে।",
    "images": [
      "/assets/images/pixel_pro_smartwatch_box_1794989913919.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": false,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1920,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-28T11:00:00Z"
  },
  {
    "id": "ad_5",
    "listingType": "NEW_PRODUCT",
    "userId": "usr_reseller_1",
    "sellerName": "সাইফুল ইসলাম (হোলসেল ডিপো)",
    "sellerPhone": "01844 556 677",
    "sellerWhatsApp": "01844556677",
    "title": "ই-কমার্স রিসেলিং ও ড্রপশিপিং ব্যবসার রেডি স্টক লট (পাইকারি অফার)",
    "slug": "ad_5",
    "category": "services",
    "division": "Dhaka",
    "district": "Gazipur",
    "upazila": "Tongi",
    "pricePaisa": 4500000,
    "isNegotiable": true,
    "condition": "new",
    "description": "অনলাইন শপ ও এফ-কমার্স উদ্যোক্তাদের জন্য ১০০ পিস ট্রেন্ডিং গ্যাজেট ও হোম এক্সেসরিজ পাইকারি প্যাকেজ। বারকোড লেবেল ও কুরিয়ার প্যাকিং সাপোর্ট ফ্রি।",
    "images": [
      "/assets/images/wholesale_gadget_stock_lot_1794989913134.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": false,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1140,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T10:30:00Z"
  },
  {
    "id": "ad_6",
    "listingType": "USED_PRODUCT",
    "userId": "usr_seller_1",
    "sellerName": "তানভির হোসেন",
    "sellerPhone": "01711 000 004",
    "sellerWhatsApp": "01711000004",
    "title": "সেকেন্ড হ্যান্ড ডেল এক্সপিএস ১৫ ল্যাপটপ ও অফিস ডেস্ক সেট (ব্যবহৃত)",
    "slug": "ad_6",
    "category": "electronics",
    "division": "Sylhet",
    "district": "Sylhet",
    "upazila": "Sylhet Sadar",
    "pricePaisa": 8800000,
    "isNegotiable": true,
    "condition": "used",
    "description": "ব্যক্তিগত কাজে ১ বছর ব্যবহৃত হয়েছে। কোর আই৭ ১২তম জেনারেশন, ১৬ জিবি র‍্যাম, ৫১২ জিবি এনভিএমই এসএসডি। কোনো দাগ বা স্ক্র্যাচ নেই, সরাসরি দেখে যাচাই করে নিতে পারবেন।",
    "images": [
      "/assets/images/classified_business_laptop_desk_1794560621778.jpg"
    ],
    "status": "approved",
    "isFeatured": false,
    "isTopAd": false,
    "isUrgent": true,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 970,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T16:45:00Z"
  },
  {
    "id": "ad_7",
    "listingType": "USED_PRODUCT",
    "userId": "usr_seller_1",
    "sellerName": "মাসুদ রানা",
    "sellerPhone": "01755 667 788",
    "sellerWhatsApp": "01755667788",
    "title": "ইয়ামাহা এফজেডএস ভি৩ এফআই এবিএস ১৫০সিসি (ব্যবহৃত - ফ্রেশ কন্ডিশন)",
    "slug": "ad_7",
    "category": "vehicles",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Mirpur",
    "pricePaisa": 19800000,
    "isNegotiable": true,
    "condition": "used",
    "description": "মিরপুর বিআরটিএ ডিজিটাল নাম্বার প্লেট ও স্মার্ট কার্ডসহ। ২০২৩ মডেল, মাত্র ১৪,৫০০ কি.মি. চালানো হয়েছে। একটিও অ্যাক্সিডেন্ট হিস্ট্রি নেই, এক হাতে চালানো ব্যক্তিগত বাইক।",
    "images": [
      "/assets/images/commuter_motorcycle_bd_1794512640210.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": true,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 2340,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T12:00:00Z"
  },
  {
    "id": "ad_8",
    "listingType": "USED_PRODUCT",
    "userId": "usr_seller_1",
    "sellerName": "কাজী মঈনুদ্দিন",
    "sellerPhone": "01711 353 363",
    "sellerWhatsApp": "01711353363",
    "title": "হোন্ডা ভেজেল জেড হাইব্রিড ২০১৯ (জাপান রিকন্ডিশন্ড - অকশন গ্রেড ৪)",
    "slug": "ad_8",
    "category": "vehicles",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Uttara",
    "pricePaisa": 325000000,
    "isNegotiable": true,
    "condition": "reconditioned",
    "description": "ব্ল্যাক ইন্টেরিয়র, লেদার হিটেড সিট, অরিজিনাল অ্যালয় রিম এবং জাপানিজ নেভিগেশন সিস্টেম। উত্তরা সেক্টর-১১ শো-রুমে এসে টেস্ট ড্রাইভ ও চেক করে নিতে পারবেন।",
    "images": [
      "/assets/images/classified_suv_honda_vezel_1794560618333.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": false,
    "isUrgent": false,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 1875,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T09:30:00Z"
  },
  {
    "id": "ad_9",
    "listingType": "USED_PRODUCT",
    "userId": "usr_vendor_1",
    "sellerName": "বেঙ্গল টেক ও প্রপার্টিজ",
    "sellerPhone": "01812 345 678",
    "sellerWhatsApp": "01812345678",
    "title": "বসুন্ধরা আবাসিক এলাকা এম-ব্লকে ৫ কাঠার কর্নার রেডি প্লট বিক্রি হবে",
    "slug": "ad_9",
    "category": "property",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Badda",
    "pricePaisa": 3900000000,
    "isNegotiable": true,
    "condition": "na",
    "description": "দক্ষিণ ও পূর্বমুখী ২৫ ফুট প্রশস্ত রাস্তার কর্নার প্লট। বাউন্ডারি ওয়াল করা, নিষ্কণ্টক মালিকানা এবং সব সরকারি কাগজপত্র ও মিউটেশন ১০০% ক্লিয়ার। সরাসরি মালিকের সাথে কথা বলুন।",
    "images": [
      "/assets/images/classified_land_plot_dhaka_1794560619850.jpg"
    ],
    "status": "approved",
    "isFeatured": true,
    "isTopAd": true,
    "isUrgent": true,
    "isPublished": true,
    "isSold": false,
    "isDemo": false,
    "viewCount": 2650,
    "createdAt": "2026-11-13T11:47:33.304Z",
    "expiresAt": "2026-05-30T10:00:00Z"
  }
];

export const INITIAL_DIRECTORY: BusinessDirectoryListing[] = [
  {
    "id": "biz_1",
    "businessName": "Akhanei Technologies Ltd. (এখানেই টেকনোলজিস)",
    "category": "সফটওয়্যার ও আইটি সেবা",
    "division": "Dhaka",
    "district": "Dhaka",
    "address": "লেভেল ৮, কনকর্ড টাওয়ার, গুলশান-২, ঢাকা ১২১২",
    "phone": "01711 353 363",
    "whatsapp": "01711353363",
    "email": "akhanei.shob@gmail.com",
    "website": "https://akhanei.com",
    "description": "বাংলাদেশের ডিজিটাল কমার্স ও মার্কেটপ্লেস অবকাঠামো উন্নয়নকারী শীর্ষস্থানীয় সফটওয়্যার প্রতিষ্ঠান।",
    "logoUrl": "/assets/images/biz_akhanei_tech_logo_1794989949439.jpg",
    "isVerified": true,
    "isPremium": true,
    "establishedYear": 2021,
    "rating": 4.9,
    "reviewsCount": 154,
    "createdAt": "2026-11-13T11:47:33.648Z"
  },
  {
    "id": "biz_2",
    "businessName": "পদ্মা লজিস্টিকস ও এক্সপ্রেস কুরিয়ার",
    "category": "লজিস্টিকস ও পার্সেল শিপিং",
    "division": "Dhaka",
    "district": "Dhaka",
    "address": "তেজগাঁও শিল্প এলাকা, ঢাকা",
    "phone": "01911 887 766",
    "whatsapp": "01911887766",
    "email": "ops@padmalogistics.bd",
    "website": "https://padmalogistics.bd",
    "description": "দেশব্যাপী ৬৪ জেলায় দ্রুততম পার্সেল ডেলিভারি ও স্বয়ংক্রিয় ক্যাশ অন ডেলিভারি (COD) নিষ্পত্তি ব্যবস্থা।",
    "logoUrl": "/assets/images/biz_padma_logistics_logo_1794989949717.jpg",
    "isVerified": true,
    "isPremium": true,
    "establishedYear": 2018,
    "rating": 4.7,
    "reviewsCount": 98,
    "createdAt": "2026-11-13T11:47:33.648Z"
  },
  {
    "id": "biz_3",
    "businessName": "চট্টগ্রাম মেরিন ও এক্সপোর্ট হাব",
    "category": "আমদানি ও রফতানি বাণিজ্য",
    "division": "Chittagong",
    "district": "Chittagong",
    "address": "স্ট্র্যান্ড রোড, আগ্রাবাদ বাণিজ্যিক এলাকা, চট্টগ্রাম",
    "phone": "01819 123 456",
    "whatsapp": "01819123456",
    "email": "info@ctgexport.com",
    "description": "চট্টগ্রাম বন্দর কেন্দ্রীক আন্তর্জাতিক শিপিং, সিএন্ডএফ ক্লিয়ারিং ও কন্টেইনার লজিস্টিকস সেবা।",
    "logoUrl": "/assets/images/biz_ctg_marine_logo_1794989950175.jpg",
    "isVerified": true,
    "isPremium": false,
    "establishedYear": 2015,
    "rating": 4.6,
    "reviewsCount": 45,
    "createdAt": "2026-11-13T11:47:33.648Z"
  },
  {
    "id": "biz_4",
    "businessName": "সুরমা টি ও এগ্রো এক্সপোর্ট লি.",
    "category": "কৃষি ও চা রপ্তানি",
    "division": "Sylhet",
    "district": "Sylhet",
    "address": "জিন্দাবাজার বাণিজ্যিক ভবন, সিলেট ৩১০০",
    "phone": "01711 445 599",
    "whatsapp": "01711445599",
    "email": "trade@surmaagro.com",
    "website": "https://akhanei.com",
    "description": "সিলেটের বাগান থেকে সরাসরি অর্গানিক ব্ল্যাক টি, গ্রিন টি ও সুগন্ধি চাল দেশ-বিদেশে পাইকারি সরবরাহকারী যাচাইকৃত প্রতিষ্ঠান।",
    "logoUrl": "/assets/images/biz_surma_tea_logo_1794989951045.jpg",
    "isVerified": true,
    "isPremium": true,
    "establishedYear": 2016,
    "rating": 4.8,
    "reviewsCount": 82,
    "createdAt": "2026-11-13T11:47:33.648Z"
  },
  {
    "id": "biz_5",
    "businessName": "বরেন্দ্র এগ্রি-টেক ও কোল্ড স্টোরেজ",
    "category": "কৃষি প্রযুক্তি ও সংরক্ষণ",
    "division": "Rajshahi",
    "district": "Rajshahi",
    "address": "সপুরা বিসিক শিল্প নগরী, রাজশাহী",
    "phone": "01755 889 900",
    "whatsapp": "01755889900",
    "email": "info@barendraagri.bd",
    "website": "https://akhanei.com",
    "description": "রাজশাহী অঞ্চলের আম, আলু ও কৃষি পণ্য আধুনিক হিমাগারে সংরক্ষণ এবং দেশব্যাপী পাইকারি ক্রেতাদের সাথে সরাসরি সংযোগকারী প্রতিষ্ঠান।",
    "logoUrl": "/assets/images/biz_barendra_cold_logo_1794989950795.jpg",
    "isVerified": true,
    "isPremium": false,
    "establishedYear": 2019,
    "rating": 4.7,
    "reviewsCount": 64,
    "createdAt": "2026-11-13T11:47:33.648Z"
  },
  {
    "id": "biz_6",
    "businessName": "সুন্দরবন রিয়েল এস্টেট ও কনস্ট্রাকশন লি.",
    "category": "রিয়েল এস্টেট ও ডেভেলপার",
    "division": "Khulna",
    "district": "Khulna",
    "address": "শিববাড়ি মোড়, খুলনা সদর, খুলনা",
    "phone": "01811 667 744",
    "whatsapp": "01811667744",
    "email": "sales@sundarbanhomes.com",
    "website": "https://akhanei.com",
    "description": "খুলনা ও দক্ষিণ-পশ্চিমাঞ্চলে নিরাপদ আবাসন, রেডি ফ্ল্যাট ও বাণিজ্যিক স্পেস নির্মাণে নির্ভরযোগ্য প্রপার্টি ডেভেলপার।",
    "logoUrl": "/assets/images/biz_sundarban_realty_logo_1794989951827.jpg",
    "isVerified": true,
    "isPremium": true,
    "establishedYear": 2014,
    "rating": 4.85,
    "reviewsCount": 112,
    "createdAt": "2026-11-13T11:47:33.648Z"
  }
];

export const INITIAL_AD_PLACEMENTS: AdPlacement[] = [
  {
    "id": "slot_hero_banner",
    "slug": "homepage_hero_top",
    "name": "হোমপেজ হিরো মেইন বিলবোর্ড",
    "locationDescription": "হোমপেজের প্রধান নেভিগেশন ও হিরো সেকশনের নিচে শীর্ষস্থানীয় বিলবোর্ড",
    "widthPx": 1200,
    "heightPx": 400,
    "pricePerDayPaisa": 350000,
    "maxConcurrentAds": 4,
    "isActive": true
  },
  {
    "id": "slot_header_banner",
    "slug": "header_nav_banner",
    "name": "টপ হেডার গ্লোবাল ব্যানার",
    "locationDescription": "প্রতিটি পেজ ভিজিটে হেডারের নিচে দৃশ্যমান গ্লোবাল প্রাইম স্পট",
    "widthPx": 728,
    "heightPx": 90,
    "pricePerDayPaisa": 250000,
    "maxConcurrentAds": 3,
    "isActive": true
  },
  {
    "id": "slot_classifieds_sidebar",
    "slug": "classifieds_sidebar",
    "name": "ক্লাসিফায়েড, ভাড়া ও ডিরেক্টরি স্পট",
    "locationDescription": "বিজ্ঞাপন বাজার, ভাড়া সেবা এবং বিজনেস ডিরেক্টরি পেজের প্রাইম পজিশন",
    "widthPx": 300,
    "heightPx": 600,
    "pricePerDayPaisa": 150000,
    "maxConcurrentAds": 4,
    "isActive": true
  },
  {
    "id": "slot_infeed_banner",
    "slug": "category_infeed_banner",
    "name": "ইন-ফিড পোর্টাল স্পন্সর কার্ড",
    "locationDescription": "প্রোডাক্ট, টুলস ও হাব কার্ডের মাঝে প্রাকৃতিকভাবে অন্তর্ভুক্ত স্পন্সর ব্যানার",
    "widthPx": 728,
    "heightPx": 220,
    "pricePerDayPaisa": 120000,
    "maxConcurrentAds": 5,
    "isActive": true
  },
  {
    "id": "slot_jobs_education_banner",
    "slug": "education_jobs_banner",
    "name": "শিক্ষা ও চাকরি নিউজ বোর্ড ব্যানার",
    "locationDescription": "সাপ্তাহিক শিক্ষা খবর ও চাকরি বিজ্ঞাপন বোর্ডের শীর্ষে হাই-এনগেজমেন্ট স্লট",
    "widthPx": 970,
    "heightPx": 250,
    "pricePerDayPaisa": 180000,
    "maxConcurrentAds": 4,
    "isActive": true
  },
  {
    "id": "slot_footer_partner_banner",
    "slug": "footer_partner_banner",
    "name": "ফুটার পার্টনার ও স্পন্সর স্ট্রিপ",
    "locationDescription": "সব পেজের ফুটারের ওপরে দৃশ্যমান দীর্ঘস্থায়ী প্রতিষ্ঠান স্পন্সরশিপ ব্যানার",
    "widthPx": 1100,
    "heightPx": 180,
    "pricePerDayPaisa": 100000,
    "maxConcurrentAds": 5,
    "isActive": true
  }
];

export const INITIAL_AD_BOOKINGS: AdBooking[] = [
  {
    "id": "bk_1001",
    "bookingCode": "ADV-2026-001",
    "advertiserId": "usr_advertiser_1",
    "advertiserName": "Apex E-Commerce Agency",
    "placementId": "slot_hero_banner",
    "placementName": "হোমপেজ হিরো মেইন বিলবোর্ড",
    "startDate": "2026-02-15",
    "endDate": "2026-03-15",
    "totalDays": 28,
    "totalPricePaisa": 9800000,
    "bannerImageUrl": "/assets/images/hero_marketplace_banner_1794403414177.jpg",
    "targetUrl": "https://akhanei.com",
    "status": "active",
    "impressions": 48250,
    "clicks": 2140,
    "paymentMethod": "bkash",
    "transactionReference": "BKH-98421045",
    "createdAt": "2026-11-13T11:47:33.955Z"
  }
];

export const INITIAL_KYC_DOCS: AdvertiserKYC[] = [
  {
    "id": "kyc_1",
    "advertiserId": "usr_advertiser_1",
    "advertiserName": "Apex E-Commerce Agency",
    "companyName": "Apex Digital Communications Ltd.",
    "idType": "trade_license",
    "documentNumber": "TRAD/DSCC/019482/2025",
    "documentFileUrl": "/assets/kyc_vault/apex_trade_license_encrypted.pdf",
    "status": "approved",
    "submissionDate": "2026-11-13T11:47:34.054Z",
    "reviewedBy": "usr_kyc_officer",
    "reviewedAt": "2026-02-03T11:20:00Z"
  }
];

export const INITIAL_COMMISSION_RULES: CommissionRule[] = [
  {
    "id": "comm_global",
    "scope": "global",
    "targetName": "গ্লোবাল প্ল্যাটফর্ম কমিশন",
    "ratePercent": 10,
    "effectiveFrom": "2026-01-01",
    "notes": "সকল তৃতীয় পক্ষের ডিজিটাল পণ্যের বিক্রির জন্য ডিফল্ট বেস রেট",
    "isActive": true
  },
  {
    "id": "comm_cat_scripts",
    "scope": "category",
    "targetId": "scripts",
    "targetName": "স্ক্রিপ্ট ও সফটওয়্যার ক্যাটাগরি",
    "ratePercent": 15,
    "effectiveFrom": "2026-01-15",
    "notes": "উচ্চ মার্জিনের সফটওয়্যার স্ক্রিপ্টের ক্যাটাগরি রেট",
    "isActive": true
  },
  {
    "id": "comm_vendor_bengal",
    "scope": "vendor",
    "targetId": "usr_vendor_1",
    "targetName": "বেঙ্গল ডিজিটাল সলিউশনস (পছন্দনীয় পার্টনার)",
    "ratePercent": 8,
    "effectiveFrom": "2026-02-01",
    "notes": "ভলিউম পার্টনার বিশেষ ছাড়যুক্ত প্ল্যাটফর্ম রেট",
    "isActive": true
  }
];

export const INITIAL_LEDGER_ENTRIES: FinancialLedgerEntry[] = [
  {
    "id": "led_1",
    "entryType": "sale",
    "debitAccount": "Customer bKash Merchant Wallet",
    "creditAccount": "Platform Digital Sales Treasury",
    "amountPaisa": 650000,
    "referenceId": "ORD-9801",
    "notes": "এখানেই মাল্টিভেন্ডর সোর্স কোড বিক্রি (প্ল্যাটফর্মের নিজস্ব)",
    "timestamp": "2026-11-13T11:47:34.150Z",
    "isAudited": true
  },
  {
    "id": "led_2",
    "entryType": "commission_split",
    "debitAccount": "Customer Nagad Merchant Wallet",
    "creditAccount": "Vendor Payable (Bengal Digital)",
    "amountPaisa": 105600,
    "referenceId": "ORD-9802",
    "notes": "বাংলাদেশ ট্যাক্স স্যুটের ভেন্ডর অংশ (১২% কমিশন কর্তন পরবর্তী)",
    "timestamp": "2026-11-13T11:47:34.150Z",
    "isAudited": true
  },
  {
    "id": "led_3",
    "entryType": "commission_split",
    "debitAccount": "Customer Nagad Merchant Wallet",
    "creditAccount": "Platform Commission Revenue",
    "amountPaisa": 14400,
    "referenceId": "ORD-9802",
    "notes": "ORD-9802 এর প্ল্যাটফর্ম কমিশন রাজস্ব",
    "timestamp": "2026-11-13T11:47:34.150Z",
    "isAudited": true
  },
  {
    "id": "led_4",
    "entryType": "ad_booking_revenue",
    "debitAccount": "Advertiser bKash Merchant Wallet",
    "creditAccount": "Platform Advertising Revenue",
    "amountPaisa": 9800000,
    "referenceId": "ADV-2026-001",
    "notes": "হিরো বিলবোর্ড বিজ্ঞাপন বুকিং (২৮ দিন)",
    "timestamp": "2026-11-13T11:47:34.150Z",
    "isAudited": true
  }
];

export const INITIAL_HOMEPAGE_SECTIONS: HomepageSectionConfig[] = [
  {
    "id": "sec_1",
    "title": "শীর্ষ নোটিফিকেশন বার",
    "sectionKey": "top_announcement",
    "isEnabled": true,
    "order": 1,
    "description": "জরুরি নোটিশ এবং গ্রাহক সহায়তা ও যোগাযোগ"
  },
  {
    "id": "sec_2",
    "title": "প্রধান নেভিগেশন ও অনুসন্ধান",
    "sectionKey": "main_nav",
    "isEnabled": true,
    "order": 2,
    "description": "ব্র্যান্ড লোগো, ক্যাটাগরি, সার্চ এবং কার্ট ড্রয়ার"
  },
  {
    "id": "sec_3",
    "title": "হিরো ক্যারোজেল ব্যানার",
    "sectionKey": "hero_carousel",
    "isEnabled": true,
    "order": 3,
    "description": "ঘূর্ণায়মান ক্যাম্পেইন স্লাইড ও অ্যাকশন বাটন"
  },
  {
    "id": "sec_4",
    "title": "জনপ্রিয় ক্যাটাগরি আইকন",
    "sectionKey": "category_icons",
    "isEnabled": true,
    "order": 4,
    "description": "রঙিন ক্লিকেবল ক্যাটাগরি টাইলস"
  },
  {
    "id": "sec_5",
    "title": "প্ল্যাটফর্মের অফিসিয়াল স্টোর",
    "sectionKey": "platform_store",
    "isEnabled": true,
    "order": 5,
    "description": "এখানেই (Akhanei) নিজস্ব সফটওয়্যার ও পণ্য"
  },
  {
    "id": "sec_6",
    "title": "ফিচার্ড ডিজিটাল প্রোডাক্ট",
    "sectionKey": "featured_products",
    "isEnabled": true,
    "order": 6,
    "description": "শীর্ষ বিক্রিত যাচাইকৃত ভেন্ডর পণ্য"
  },
  {
    "id": "sec_7",
    "title": "সেরা ক্লাসিফায়েড বিজ্ঞাপন",
    "sectionKey": "featured_classifieds",
    "isEnabled": true,
    "order": 7,
    "description": "সারা দেশের প্রিমিয়াম ও জরুরি বিজ্ঞাপন"
  },
  {
    "id": "sec_8",
    "title": "বিজ্ঞাপন বুকিং ব্যানার",
    "sectionKey": "ad_booking_callout",
    "isEnabled": true,
    "order": 8,
    "description": "কর্পোরেট বিজ্ঞাপনদাতাদের জন্য সেলফ-সার্ভিস স্লট"
  },
  {
    "id": "sec_9",
    "title": "যাচাইকৃত ব্যবসা ডিরেক্টরি",
    "sectionKey": "business_directory",
    "isEnabled": true,
    "order": 9,
    "description": "নিবন্ধিত বাংলাদেশি কোম্পানি ও ব্যবসায়িক তথ্য"
  },
  {
    "id": "sec_10",
    "title": "এফিলিয়েট ও আয়ের সুযোগ",
    "sectionKey": "affiliate_earning",
    "isEnabled": true,
    "order": 10,
    "description": "পণ্য প্রচার করে সর্বোচ্চ ২৫% কমিশন আয়"
  },
  {
    "id": "sec_11",
    "title": "মার্কেটপ্লেস ফুটার",
    "sectionKey": "footer",
    "isEnabled": true,
    "order": 11,
    "description": "আইনি নীতিমালা, যোগাযোগ তথ্য ও পেমেন্ট গেটওয়ে লোগো"
  }
];

export const INITIAL_BLOOD_DONORS: BloodDonor[] = [
  {
    "id": "donor_1",
    "name": "মোস্তাফিজুর রহমান",
    "bloodGroup": "O+",
    "phone": "01711 353 363",
    "division": "Chittagong",
    "district": "Chittagong",
    "upazila": "Panchlaish",
    "lastDonationDate": "2026-01-10",
    "isAvailable": true,
    "totalDonations": 14
  },
  {
    "id": "donor_2",
    "name": "আরিফুল ইসলাম অপু",
    "bloodGroup": "A+",
    "phone": "01988 776 655",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Mirpur",
    "lastDonationDate": "2025-12-15",
    "isAvailable": true,
    "totalDonations": 8
  },
  {
    "id": "donor_3",
    "name": "মাহমুদুল হাসান",
    "bloodGroup": "B+",
    "phone": "01812 345 678",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Dhanmondi",
    "lastDonationDate": "2026-01-28",
    "isAvailable": true,
    "totalDonations": 19
  },
  {
    "id": "donor_4",
    "name": "ফারজানা ইয়াসমিন",
    "bloodGroup": "AB+",
    "phone": "01711 000 003",
    "division": "Sylhet",
    "district": "Sylhet",
    "upazila": "Sylhet Sadar",
    "lastDonationDate": "2025-11-20",
    "isAvailable": true,
    "totalDonations": 6
  },
  {
    "id": "donor_5",
    "name": "রেজওয়ান করিম",
    "bloodGroup": "O-",
    "phone": "01711 000 004",
    "division": "Dhaka",
    "district": "Gazipur",
    "upazila": "Tongi",
    "lastDonationDate": "2026-02-01",
    "isAvailable": true,
    "totalDonations": 11
  },
  {
    "id": "donor_6",
    "name": "তাহমিদ চৌধুরী",
    "bloodGroup": "A-",
    "phone": "01911 887 766",
    "division": "Rajshahi",
    "district": "Rajshahi",
    "upazila": "Boalia",
    "lastDonationDate": "2025-10-05",
    "isAvailable": true,
    "totalDonations": 5
  },
  {
    "id": "donor_7",
    "name": "সাদিয়া তাসনিম",
    "bloodGroup": "B-",
    "phone": "01711 000 001",
    "division": "Khulna",
    "district": "Khulna",
    "upazila": "Sonadanga",
    "lastDonationDate": "2025-12-30",
    "isAvailable": true,
    "totalDonations": 9
  },
  {
    "id": "donor_8",
    "name": "শাকিল আহমেদ",
    "bloodGroup": "AB-",
    "phone": "01711 353 363",
    "division": "Barisal",
    "district": "Barisal",
    "upazila": "Barisal Sadar",
    "lastDonationDate": "2026-01-05",
    "isAvailable": true,
    "totalDonations": 7
  }
];

export const INITIAL_INQUIRIES: BuyerSellerInquiry[] = [];

export const INITIAL_LIVE_ACTIVITIES: LiveActivityItem[] = [
  {
    "id": "act_1",
    "type": "new_sale",
    "title": "ডিজিটাল মার্কেটপ্লেস অর্ডার সম্পন্ন",
    "userName": "তানভীর আহমেদ",
    "userLocation": "Dhaka",
    "timestamp": "2026-12-01T07:01:03.720Z",
    "category": "templates",
    "amountPaisa": 250000
  }
];

export const INITIAL_CATEGORY_FINANCIALS: CategoryFinancialStat[] = [
  {
    "categoryKey": "digital_products",
    "categoryName": "ডিজিটাল পণ্য (মার্কেটপ্লেস)",
    "incomePaisa": 1250000,
    "expensePaisa": 125000,
    "netProfitPaisa": 1125000,
    "transactionCount": 24
  },
  {
    "categoryKey": "rentals",
    "categoryName": "ভাড়া মার্কেটপ্লেস (A-W)",
    "incomePaisa": 450000,
    "expensePaisa": 45000,
    "netProfitPaisa": 405000,
    "transactionCount": 11
  }
];

export const INITIAL_RENTALS: RentalListing[] = [
  {
    "id": "rent_1",
    "listingType": "RENTAL",
    "userId": "usr_seller_1",
    "ownerName": "কাজী মঈনুদ্দিন",
    "ownerPhone": "01711 353 363",
    "ownerWhatsApp": "01711353363",
    "ownerEmail": "moin.kazi@yahoo.com",
    "ownerAddress": "রোড ৪, সেকশন ১০, মিরপুর, ঢাকা",
    "ownerNidLast4": "4829",
    "title": "মিরপুর-১০ ও ধানমন্ডিতে অ্যাটাচ বাথ ও ওয়াইফাইসহ ফার্নিশড রুম ও হোস্টেল সিট ভাড়া",
    "slug": "rent_1",
    "category": "house_accommodation",
    "subTypeLabel": "রুম ভাড়া / সিট ভাড়া",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Mirpur",
    "rentAmountPaisa": 850000,
    "rentBasis": "monthly",
    "pricingTerm": "advance_negotiable",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 850000,
    "isDepositRefundable": true,
    "advanceNote": "১ মাসের সম্ভাব্য অগ্রিম (ছাত্র/চাকরিজীবীদের জন্য আলোচনা সাপেক্ষে)",
    "description": "মেট্রোরেল স্টেশন সংলগ্ন নিরিবিলি পরিবেশে আলো-বাতাসপূর্ণ ফার্নিশড সিঙ্গেল রুম এবং শেয়ার্ড হোস্টেল সিট ভাড়া হবে। খাট, পড়ার টেবিল, ওয়াইফাই, ফিল্টার পানি ও ২৪ ঘণ্টা নিরাপত্তা সুবিধা রয়েছে।",
    "images": [
      "/assets/images/rental_furnished_room_bd_1794560616248.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 1940,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_10",
    "listingType": "RENTAL",
    "userId": "usr_seller_1",
    "ownerName": "কাজী মঈনুদ্দিন কর্পোরেট রেন্ট-এ-কার",
    "ownerPhone": "01711 353 363",
    "ownerWhatsApp": "01711353363",
    "ownerAddress": "গুলশান অ্যাভিনিউ, ঢাকা",
    "ownerNidLast4": "4829",
    "title": "বিয়ে, কর্পোরেট ভ্রমণ ও এয়ারপোর্ট পিকআপের জন্য হাইব্রিড সেডান গাড়ি ভাড়া",
    "slug": "rent_10",
    "category": "vehicles_transport",
    "subTypeLabel": "গাড়ি ভাড়া (ড্রাইভারসহ)",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Gulshan",
    "rentAmountPaisa": 450000,
    "rentBasis": "daily",
    "pricingTerm": "advance_negotiable",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 100000,
    "isDepositRefundable": true,
    "advanceNote": "বুকিং কনফার্মেশনে সামান্য সম্ভাব্য অগ্রিম যোগ্য (আলোচনাসাপেক্ষ)",
    "description": "অভিজ্ঞ ড্রাইভার, শীতাতপ নিয়ন্ত্রিত বিলাসবহুল সেডান গাড়ি ও ফুয়েল প্যাকেজসহ দেশের যেকোনো প্রান্তে ভ্রমণ ও অফিসিয়াল চুক্তির জন্য ভাড়া পাওয়া যায়।",
    "images": [
      "/assets/images/wedding_hybrid_sedan_rental_1794989917301.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": false,
    "viewCount": 1730,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_2",
    "listingType": "RENTAL",
    "userId": "usr_customer_1",
    "ownerName": "সাজ্জাদ হোসেন",
    "ownerPhone": "01911 223 344",
    "ownerWhatsApp": "01911223344",
    "ownerAddress": "সেক্টর ১৩, উত্তরা, ঢাকা",
    "ownerNidLast4": "7190",
    "title": "উত্তরা সেক্টর-১৩-তে ১,৬৫০ বর্গফুটের ফ্যামিলি ফ্ল্যাট ও ডুপ্লেক্স বাড়ি ভাড়া",
    "slug": "rent_2",
    "category": "house_accommodation",
    "subTypeLabel": "বাড়ি ভাড়া / ফ্ল্যাট ভাড়া",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Uttara",
    "rentAmountPaisa": 3200000,
    "rentBasis": "monthly",
    "pricingTerm": "advance_negotiable",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 6400000,
    "isDepositRefundable": true,
    "advanceNote": "২ মাসের সম্ভাব্য অগ্রিম যোগ্য (আলোচনা সাপেক্ষে ১ মাস করা যাবে)",
    "description": "৩ বেডরুম, ৩ বাথরুম, বড় ড্রয়িং-ডাইনিং, ৩টি বারান্দা, লিফট ও গ্যারেজসহ সম্পূর্ণ নতুন ফ্ল্যাট। ছোট ও বড় পরিবারের জন্য আদর্শ। তিতাস গ্যাস সংযোগ ও সাবমার্সিবল পানি রয়েছে।",
    "images": [
      "/assets/images/uttara_duplex_family_flat_1794989917076.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 2420,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_3",
    "listingType": "RENTAL",
    "userId": "usr_reseller_1",
    "ownerName": "সাইফুল ইসলাম (হোলসেল ডিপো)",
    "ownerPhone": "01844 556 677",
    "ownerWhatsApp": "01844556677",
    "ownerAddress": "স্টেশন রোড, টঙ্গী, গাজীপুর",
    "ownerNidLast4": "3312",
    "title": "টঙ্গী ও গাজীপুর মহাসড়কের পাশে ৮,০০০ বর্গফুটের পাকা গুদাম ও লোডিং স্থান ভাড়া",
    "slug": "rent_3",
    "category": "land_space_structures",
    "subTypeLabel": "গুদাম ভাড়া / স্থান ভাড়া",
    "division": "Dhaka",
    "district": "Gazipur",
    "upazila": "Tongi",
    "rentAmountPaisa": 12000000,
    "rentBasis": "monthly",
    "pricingTerm": "negotiable",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 36000000,
    "isDepositRefundable": true,
    "advanceNote": "মাসিক ভাড়া ও ৩ মাসের অগ্রিম আলোচনা সাপেক্ষে নির্ধারণযোগ্য",
    "description": "গার্মেন্টস এক্সেসরিজ, ই-কমার্স স্টক, খাদ্যদ্রব্য বা কারখানা সংরক্ষণের জন্য ট্রাক প্রবেশের সুবিধাসহ উঁচু ছাদের আধুনিক গুদাম ও খোলা স্থান ভাড়া দেওয়া হবে।",
    "images": [
      "/assets/images/rental_warehouse_storage_bd_1794560616530.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 1510,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_4",
    "listingType": "RENTAL",
    "userId": "usr_vendor_1",
    "ownerName": "বেঙ্গল টেক ও প্রপার্টিজ",
    "ownerPhone": "01812 345 678",
    "ownerWhatsApp": "01812345678",
    "ownerAddress": "পূর্বাচল সংযোগ সড়ক, বাড্ডা, ঢাকা",
    "ownerNidLast4": "9051",
    "title": "পূর্বাচল ৩০০ ফিট সংলগ্ন ৬ কাঠা বাণিজ্যিক/কৃষি জমি ও ইভেন্ট স্থান দীর্ঘমেয়াদী ভাড়া",
    "slug": "rent_4",
    "category": "land_space_structures",
    "subTypeLabel": "জমি ভাড়া / স্থান ভাড়া",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Badda",
    "rentAmountPaisa": 4500000,
    "rentBasis": "monthly",
    "pricingTerm": "advance_negotiable",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 27000000,
    "isDepositRefundable": true,
    "advanceNote": "দীর্ঘমেয়াদী চুক্তিতে সম্ভাব্য অগ্রিম যোগ্য ও কিস্তি আলোচনা সাপেক্ষে",
    "description": "নার্সারি, গাড়ি পার্কিং, ইট-বালু ইয়ার্ড, ফুড কোর্ট বা প্যান্ডেল ইভেন্টের জন্য বাউন্ডারি করা উঁচু জমি ভাড়া হবে। বিদ্যুৎ ও পানির সংযোগ রয়েছে।",
    "images": [
      "/assets/images/purbachal_commercial_land_plot_1794989916699.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": false,
    "viewCount": 1180,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_5",
    "listingType": "RENTAL",
    "userId": "usr_vendor_2",
    "ownerName": "ঢাকা ক্রিয়েটিভ প্রপার্টিজ",
    "ownerPhone": "01911 223 344",
    "ownerWhatsApp": "01911223344",
    "ownerAddress": "পান্থপথ / বসুন্ধরা গেট, ঢাকা",
    "ownerNidLast4": "2284",
    "title": "শপিং মলের মূল ফ্লোরে সাজানো ডেকোরেটেড দোকান ও ব্র্যান্ড শোরুম ভাড়া",
    "slug": "rent_5",
    "category": "shop_commercial_business",
    "subTypeLabel": "দোকান ভাড়া / শোরুম ভাড়া",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Dhanmondi",
    "rentAmountPaisa": 5500000,
    "rentBasis": "monthly",
    "pricingTerm": "fixed",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 50000000,
    "isDepositRefundable": true,
    "advanceNote": "মাসিক ভাড়া ফিক্সড (সম্ভাব্য পজিশন অগ্রিম আলোচনাযোগ্য)",
    "description": "মোবাইল, ঘড়ি, কসমেটিক্স, বুটিক বা ইলেকট্রনিক্স দোকানের জন্য থাই-গ্লাস, এলইডি লাইটিং ও এসি করা ৪৫০ বর্গফুটের রেডিমেড দোকান ভাড়া হবে।",
    "images": [
      "/assets/images/rental_retail_shop_market_1794560617103.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 2040,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_6",
    "listingType": "RENTAL",
    "userId": "usr_seller_1",
    "ownerName": "আল-আমিন ট্যুরিজম ও হসপিটালিটি",
    "ownerPhone": "01722 998 877",
    "ownerWhatsApp": "01722998877",
    "ownerAddress": "কলাতলী রোড, কক্সবাজার / সিলেট",
    "ownerNidLast4": "6641",
    "title": "হোটেল রিসোর্ট স্যুট (দৈনিক) ও চলমান রেস্টুরেন্ট ব্যবসা-প্রতিষ্ঠান ভাড়া (লিজ)",
    "slug": "rent_6",
    "category": "shop_commercial_business",
    "subTypeLabel": "হোটেল ভাড়া / ব্যবসা ভাড়া",
    "division": "Chittagong",
    "district": "Chittagong",
    "upazila": "Panchlaish",
    "rentAmountPaisa": 450000,
    "rentBasis": "daily",
    "pricingTerm": "negotiable",
    "advanceType": "negotiable",
    "isDepositRefundable": true,
    "advanceNote": "হোটেল রুম অগ্রিম ছাড়া; চলমান ব্যবসা ভাড়ার ক্ষেত্রে সম্ভাব্য অগ্রিম যোগ্য",
    "description": "পর্যটক ও কর্পোরেট অতিথিদের জন্য এসি হোটেল রুম দৈনিক/সাপ্তাহিক ভাড়া এবং সম্পূর্ণ কিচেন সেটআপসহ একটি লাভজনক চলমান ফাস্টফুড ব্যবসা ভাড়া দেওয়া হবে।",
    "images": [
      "/assets/images/rental_hotel_resort_room_1794560617826.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 1670,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_7",
    "listingType": "RENTAL",
    "userId": "usr_seller_1",
    "ownerName": "মাসুদ রানা ট্রান্সপোর্ট",
    "ownerPhone": "01755 667 788",
    "ownerWhatsApp": "01755667788",
    "ownerAddress": "মিরপুর ১১ ও উত্তরা, ঢাকা",
    "ownerNidLast4": "5519",
    "title": "মোটর সাইকেল, প্রাইভেট গাড়ি ও মাইক্রোবাস ভাড়া (দৈনিক / সাপ্তাহিক / মাসিক)",
    "slug": "rent_7",
    "category": "vehicles_transport",
    "subTypeLabel": "গাড়ি ভাড়া / মোটর সাইকেল ভাড়া",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Mirpur",
    "rentAmountPaisa": 120000,
    "rentBasis": "daily",
    "pricingTerm": "fixed",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 300000,
    "isDepositRefundable": true,
    "advanceNote": "মাসিক কর্পোরেট প্যাকেজে ভাড়া আলোচনা সাপেক্ষে; দৈনিক ফিক্সড",
    "description": "রাইড শেয়ারিং, ব্যক্তিগত যাতায়াত ও অফিস যাতায়াতের জন্য ১৫০সিসি মোটর সাইকেল ও এক্স-করোলা/নোয়াহ গাড়ি ভাড়া দেওয়া হয়। এনআইডি ও বৈধ ড্রাইভিং লাইসেন্স আবশ্যক।",
    "images": [
      "/assets/images/rental_bike_microbus_fleet_1794989917093.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 2890,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_8",
    "listingType": "RENTAL",
    "userId": "usr_master_admin",
    "ownerName": "এখানেই (Akhanei) ডিজিটাল লিজ হাব",
    "ownerPhone": "01711 353 363",
    "ownerWhatsApp": "01711353363",
    "ownerEmail": "akhanei.shob@gmail.com",
    "ownerAddress": "গুলশান-২, ঢাকা ১২১২",
    "ownerNidLast4": "0001",
    "title": "ই-কমার্স ওয়েবসাইট, পিওএস সফটওয়্যার, ল্যান্ডিং পেইজ ও প্রিমিয়াম ডোমেইন ভাড়া",
    "slug": "rent_8",
    "category": "digital_assets_services",
    "subTypeLabel": "সফটওয়্যার / ওয়েবসাইট / ল্যান্ডিং পেইজ / ডোমেইন ভাড়া",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Gulshan",
    "rentAmountPaisa": 250000,
    "rentBasis": "monthly",
    "pricingTerm": "no_advance",
    "advanceType": "negotiable",
    "isDepositRefundable": true,
    "advanceNote": "অগ্রিম ছাড়া মাসিক ভাড়া (সার্ভার হোস্টিং ও মেইনটেন্যান্স ফ্রি)",
    "description": "বড় বাজেট ছাড়াই আপনার ব্যবসার জন্য রেডিমেড ই-কমার্স ওয়েবসাইট, এফ-কমার্স হাই-কনভার্টিং ল্যান্ডিং পেইজ, হিসাব-নিকাশের পিওএস সফটওয়্যার এবং ব্র্যান্ডেড .com/.com.bd ডোমেইন মাসিক ভাড়ায় ব্যবহার করুন।",
    "images": [
      "/assets/images/rental_website_domain_saas_1794560618557.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 3150,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  },
  {
    "id": "rent_9",
    "listingType": "RENTAL",
    "userId": "usr_customer_1",
    "ownerName": "সবুজ বাংলা এগ্রো ও পেট ফার্ম",
    "ownerPhone": "01819 123 456",
    "ownerWhatsApp": "01819123456",
    "ownerAddress": "সাভার ও জিন্দাবাজার খামার",
    "ownerNidLast4": "8420",
    "title": "উৎসব-শুটিংয়ের ঘোড়া ও খামার-ব্রিডিংয়ের গবাদিপশু, ছাগল, পোষা পাখি ও প্রাণি ভাড়া",
    "slug": "rent_9",
    "category": "livestock_pets_animals",
    "subTypeLabel": "পশু-পাখি-প্রাণি-গবাদিপশু ভাড়া",
    "division": "Dhaka",
    "district": "Dhaka",
    "upazila": "Savar",
    "rentAmountPaisa": 300000,
    "rentBasis": "daily",
    "pricingTerm": "negotiable",
    "advanceType": "negotiable",
    "advanceAmountPaisa": 500000,
    "isDepositRefundable": true,
    "advanceNote": "সম্ভাব্য নিরাপত্তা জামানত/অগ্রিম পশুর ধরন অনুযায়ী আলোচনা সাপেক্ষে",
    "description": "বিয়ে, নাটক-বিজ্ঞাপন শুটিং, এগ্রো ডেইরি ফার্মিং ও প্রদর্শনীর জন্য প্রশিক্ষিত ঘোড়া, সুস্থ দুগ্ধবতী গাভী, উন্নত জাতের ছাগল এবং আকর্ষণীয় শখের পাখি ও পোষা প্রাণি স্বল্প ও দীর্ঘমেয়াদী ভাড়ায় পাওয়া যায়।",
    "images": [
      "/assets/images/rental_livestock_farm_birds_1794560619165.jpg"
    ],
    "isPublished": true,
    "isDemo": false,
    "status": "approved",
    "isFeatured": true,
    "viewCount": 1410,
    "customSpecs": {},
    "createdAt": "2026-11-13T11:47:33.423Z"
  }
];

export const INITIAL_RENTAL_INQUIRIES: RentalInquiry[] = [];

export const INITIAL_SEARCH_HISTORY: SearchHistoryRecord[] = [
  {
    "id": "sh_1",
    "dateKey": "2026-11-13",
    "timestamp": "2026-11-13T11:47:34.249Z",
    "seekerName": "রাশেদুল করিম",
    "seekerPhone": "01712 889 900",
    "seekerDistrict": "Dhaka",
    "section": "rentals",
    "query": "রুম ভাড়া মিরপুর",
    "combinedQueries": [
      "রুম ভাড়া মিরপুর",
      "ফ্ল্যাট ভাড়া উত্তরা",
      "পুরাতন ল্যাপটপ"
    ],
    "matchedCount": 4,
    "combinedResultIds": [
      "rent_1",
      "rent_2",
      "ad_3",
      "ad_6"
    ],
    "combinedResultTitles": [
      "মিরপুর-১০ ফার্নিশড রুম ও সিট ভাড়া",
      "উত্তরা সেক্টর-১৩ ফ্যামিলি ফ্ল্যাট ভাড়া",
      "অ্যাপল ম্যাকবুক প্রো এম৩ (পুরাতন)",
      "ডেল এক্সপিএস ১৫ ল্যাপটপ (ব্যবহৃত)"
    ]
  },
  {
    "id": "sh_2",
    "dateKey": "2026-11-12",
    "timestamp": "2026-11-13T11:47:34.249Z",
    "seekerName": "ফারজানা ইয়াসমিন",
    "seekerPhone": "01823 445 566",
    "seekerDistrict": "Chittagong",
    "section": "used_goods",
    "query": "সেগুন কাঠের ফার্নিচার",
    "combinedQueries": [
      "সেগুন কাঠের ফার্নিচার",
      "গুদাম ভাড়া টঙ্গী"
    ],
    "matchedCount": 2,
    "combinedResultIds": [
      "ad_13",
      "rent_3"
    ],
    "combinedResultTitles": [
      "চিটাগাং সেগুন কাঠের ৬ সিটের ডাইনিং ও সোফা সেট (পুরাতন)",
      "টঙ্গী ৮,০০০ বর্গফুটের পাকা গুদাম ভাড়া"
    ]
  },
  {
    "id": "sh_3",
    "dateKey": "2026-11-11",
    "timestamp": "2026-11-13T11:47:34.249Z",
    "seekerName": "আরিফুল ইসলাম",
    "seekerPhone": "01911 554 433",
    "seekerDistrict": "Sylhet",
    "section": "rentals",
    "query": "ওয়েবসাইট ও ডোমেইন ভাড়া",
    "combinedQueries": [
      "ওয়েবসাইট ও ডোমেইন ভাড়া",
      "মোটর সাইকেল ভাড়া"
    ],
    "matchedCount": 2,
    "combinedResultIds": [
      "rent_8",
      "rent_7"
    ],
    "combinedResultTitles": [
      "ই-কমার্স ওয়েবসাইট, ল্যান্ডিং পেইজ ও ডোমেইন ভাড়া",
      "মোটর সাইকেল ও প্রাইভেট গাড়ি ভাড়া"
    ]
  }
];
