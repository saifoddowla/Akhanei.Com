/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 3: Bangladesh Digital Services Directory Seed Data
 * Curated bilingual (bn/en) citizen service checklists, verified official portal URLs,
 * document lists, fee & processing references, helplines, and FAQs.
 * Note: Akhanei.Com is an independent informational portal and not affiliated with any govt body.
 */

import type { PortalBdService } from '../types/portal.ts';

export const INITIAL_PORTAL_BD_SERVICES: Omit<PortalBdService, 'createdAt'>[] = [
  {
    id: 'bd_01',
    slug: 'nid-smart-card-services',
    titleBn: 'জাতীয় পরিচয়পত্র (NID) সংশোধন, নতুন আবেদন ও স্মার্ট কার্ড তথ্য',
    titleEn: 'NID Card Correction, New Registration & Smart Card Status',
    summaryBn: 'নতুন ভোটার নিবন্ধন, এনআইডি সংশোধন, হারানো কার্ড রি-ইস্যু এবং স্মার্ট কার্ড বিতরণের অবস্থান যাচাই গাইড।',
    summaryEn: 'Step-by-step guide for new NID registration, data correction, lost card reissue, and smart card status checks.',
    descriptionBn:
      'বাংলাদেশ নির্বাচন কমিশনের অফিসিয়াল NID সার্ভিস পোর্টালের মাধ্যমে ঘরে বসেই জাতীয় পরিচয়পত্রের তথ্য সংশোধন, হারানো কার্ড পুনরায় তোলা এবং স্মার্ট এনআইডি স্ট্যাটাস যাচাইয়ের সম্পূর্ণ ব্যবহারিক নির্দেশিকা।',
    descriptionEn:
      'Practical reference guide to navigating the Election Commission NID portal for voter registration, demographic corrections, duplicate/reissue requests, and Smart NID card tracking.',
    category: 'citizen_identity',
    authorityNameBn: 'বাংলাদেশ নির্বাচন কমিশন (NID Wing)',
    authorityNameEn: 'Bangladesh Election Commission (NID Wing)',
    officialPortalUrl: 'https://services.nidw.gov.bd',
    officialPortalDomain: 'services.nidw.gov.bd',
    imageUrl: '/assets/images/nid_card_holder_notice_1794989944613.jpg',
    isFeatured: true,
    feeSummaryBn: 'সাধারণ তথ্য সংশোধন ২৩০ টাকা (প্রথমবার); জরুরি/কার্ড রি-ইস্যু ৩৪৫–৫৭৫ টাকা (+১৫% ভ্যাট প্রযোজ্য)। সর্বশেষ ফি পোর্টালে যাচাই করুন।',
    feeSummaryEn: 'Standard correction starts around BDT 230; reissue/urgent tiers BDT 345–575 (subject to 15% VAT & official tariff updates).',
    processingTimeBn: 'সাধারণত ১৫ থেকে ৪৫ কর্মদিবস (যাচাই ও ক্ষেত্রভেদে ভিন্ন)।',
    processingTimeEn: 'Typically 15 to 45 working days depending on verification complexity.',
    helpline: '105',
    requiredDocsBn: [
      'ডিজিটাল জন্ম নিবন্ধন সনদ (অনলাইন ১৭ ডিজিট)',
      'এসএসসি বা সমমান পরীক্ষার সনদ (প্রযোজ্য ক্ষেত্রে)',
      'সংশোধনের সপক্ষে প্রমাণপত্র (কাবিননামা, পাসপোর্ট বা ইউটিলিটি বিল)',
      'হারানো কার্ডের ক্ষেত্রে নিকটস্থ থানার সাধারণ ডায়েরি (GD) কপি'
    ],
    requiredDocsEn: [
      '17-digit online Birth Registration Certificate',
      'SSC/equivalent academic certificate (if applicable)',
      'Supporting proof for requested changes (Nikahnama, Passport, or Utility bill)',
      'Police General Diary (GD) copy for lost card reissue'
    ],
    stepsBn: [
      'services.nidw.gov.bd ওয়েবসাইটে গিয়ে জাতীয় পরিচয়পত্র নম্বর ও জন্ম তারিখ দিয়ে অ্যাকাউন্ট রেজিস্টার করুন।',
      'NID Wallet অ্যাপ দিয়ে ফেস ভেরিফিকেশন সম্পন্ন করে ড্যাশবোর্ডে লগইন করুন।',
      'প্রয়োজনীয় সেবা (তথ্য সংশোধন বা রি-ইস্যু) নির্বাচন করে সঠিক প্রমাণপত্রের PDF/JPG স্ক্যান আপলোড করুন।',
      'বিকাশ, রকেট বা সোনালী পেমেন্টের মাধ্যমে নির্ধারিত সরকারি ফি পরিশোধ করে ডাউনলোড স্লিপ সংরক্ষণ করুন।'
    ],
    stepsEn: [
      'Visit services.nidw.gov.bd and register an account using your NID/form number and date of birth.',
      'Complete facial biometric verification via the official NID Wallet mobile app.',
      'Select Edit/Correction or Reissue, upload clear scanned supporting documents, and verify spelling.',
      'Pay the official fee via approved MFS/Sonali eSheba channels and download the submission slip.'
    ],
    tipsBn: [
      'প্রমাণপত্রগুলোর নাম ও জন্ম তারিখ সব কাগজপত্রে একই বানানে থাকা নিশ্চিত করুন।',
      'সংশোধনের আগে ডাউনলোড কপি বা প্রিভিউ ভালোভাবে পড়ে নিন—বারবার সংশোধন আবেদন ঝামেলাপূর্ণ হতে পারে।'
    ],
    tipsEn: [
      'Verify exact English and Bengali spelling consistency across SSC certificate, birth cert, and passport.',
      'Double-check previews before final submission as repeat amendments take longer.'
    ],
    faqsBn: [
      {
        q: 'এনআইডি হেল্পলাইনে কীভাবে কথা বলা যায়?',
        a: 'যেকোনো মোবাইল থেকে অফিসিয়াল হেল্পলাইন ১০৫ নম্বরে কল করে এনআইডি স্ট্যাটাস ও সহায়তা পাওয়া যায়।'
      },
      {
        q: 'হারানো এনআইডি তুলতে কি জিডি বাধ্যতামূলক?',
        a: 'হ্যাঁ, হারানো কার্ড রি-ইস্যু আবেদনের সময় নিকটস্থ থানার জিডি (GD) নম্বর ও স্ক্যান কপি আপলোড করতে হয়।'
      }
    ],
    faqsEn: [
      {
        q: 'What is the official helpline for Bangladesh NID support?',
        a: 'Dial 105 from any mobile phone in Bangladesh for official Election Commission NID support.'
      },
      {
        q: 'Is a Police GD mandatory for lost NID reissue?',
        a: 'Yes, a General Diary (GD) entry from your local police station is required when requesting a lost card replacement.'
      }
    ],
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_02',
    slug: 'e-passport-application-bd',
    titleBn: 'বাংলাদেশ ই-পাসপোর্ট আবেদন, নবায়ন ও স্ট্যাটাস চেক গাইড',
    titleEn: 'Bangladesh e-Passport Online Application, Renewal & Status',
    summaryBn: '৪৮ ও ৬৪ পাতার ই-পাসপোর্ট ফি, অনলাইন আবেদন ফর্ম পূরণ, পুলিশ ভেরিফিকেশন ও বায়োমেট্রিক এনরোলমেন্ট চেকলিস্ট।',
    summaryEn: 'Complete checklist for 48/64-page e-Passport online form submission, fee tiers, and biometric appointment.',
    descriptionBn:
      'ই-পাসপোর্ট পোর্টালে নতুন পাসপোর্ট ও নবায়নের আবেদন করার আগে প্রয়োজনীয় কাগজপত্র, মেয়াদ অনুযায়ী ফি এবং বায়োমেট্রিক সাক্ষাতের নিয়মাবলি।',
    descriptionEn:
      'Authoritative checklist for applying or renewing an electronic passport through epassport.gov.bd including delivery tiers and required IDs.',
    category: 'passport_travel',
    authorityNameBn: 'ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (DIP)',
    authorityNameEn: 'Department of Immigration & Passports (DIP)',
    officialPortalUrl: 'https://www.epassport.gov.bd',
    officialPortalDomain: 'epassport.gov.bd',
    imageUrl: '/assets/images/bangladesh_green_passport_1794989945891.jpg',
    isFeatured: true,
    feeSummaryBn: '৪৮ পাতা (৫ বছর): ৪,০২৫ / ৬,৩২৫ / ৮,৬২৫ টাকা (১৫% ভ্যাটসহ রেগুলার/এক্সপ্রেস/সুপার এক্সপ্রেস)। পোর্টালে হালনাগাদ ফি দেখুন।',
    feeSummaryEn: '48-page (5-year) fees start at BDT 4,025 Regular / BDT 6,325 Express / BDT 8,625 Super Express (15% VAT included).',
    processingTimeBn: 'রেগুলার ১৫–২১ কর্মদিবস · এক্সপ্রেস ৭–১০ কর্মদিবস · সুপার এক্সপ্রেস ২ কর্মদিবস (পুলিশ ক্লিয়ারেন্স সাপেক্ষে)।',
    processingTimeEn: 'Regular 15–21 working days · Express 7–10 days · Super Express 2 days (subject to police verification).',
    helpline: '16445',
    requiredDocsBn: [
      'মূল জাতীয় পরিচয়পত্র (NID) অথবা ১৮ বছরের নিচে অনলাইন জন্ম নিবন্ধন (এবং পিতা-মাতার NID)',
      'অনলাইন আবেদনের প্রিন্ট করা Application Summary ও Application Form',
      'ব্যাংক চালান / A-Challan বা অনলাইন ফি পরিশোধের রসিদ',
      'নবায়নের ক্ষেত্রে পূর্বের মূল পাসপোর্ট ও ফটোকপি'
    ],
    requiredDocsEn: [
      'Original NID card (or digital Birth Certificate + parents NID for applicants under 18)',
      'Printed Application Summary and Online Form',
      'Verified fee payment receipt (A-Challan / approved online bank)',
      'Previous original passport and photocopy (for renewals)'
    ],
    stepsBn: [
      'epassport.gov.bd-এ আপনার জেলা ও আঞ্চলিক পাসপোর্ট অফিস নির্বাচন করুন।',
      'NID বা জন্ম নিবন্ধন অনুযায়ী ব্যক্তিগত তথ্য নির্ভুলভাবে পূরণ করে ৪৮/৬৪ পাতা ও ৫/১০ বছর মেয়াদ বাছাই করুন।',
      'অনলাইনে বা অনুমোদিত ব্যাংকে ফি জমা দিয়ে বায়োমেট্রিক এনরোলমেন্টের তারিখ বুক করুন।',
      'নির্ধারিত দিনে মূল কাগজপত্রসহ অফিসে গিয়ে ছবি ও আঙুলের ছাপ দিয়ে ডেলিভারি স্লিপ নিন।'
    ],
    stepsEn: [
      'Check regional office availability at epassport.gov.bd and create your account.',
      'Fill in personal details matching your NID/Birth Registration exactly and pick validity & delivery speed.',
      'Pay the official fee online or at a designated bank and schedule your biometric appointment.',
      'Attend the Regional Passport Office with original documents for photo/fingerprints and retain the delivery slip.'
    ],
    tipsBn: [
      'NID ও জন্ম নিবন্ধনে নামের বানান, পিতা-মাতার নাম বা জন্ম তারিখে সামান্য অমিল থাকলেও আগে তা সংশোধন করে আবেদন করুন।',
      'কোনো মধ্যস্বত্বভোগী বা দালাল ছাড়াই নিজে আবেদন ও ফি পরিশোধ করা নিরাপদ।'
    ],
    tipsEn: [
      'Ensure zero discrepancy between your NID and Birth Certificate before booking biometrics.',
      'Always submit forms and pay official fees directly through official portals/banks without middlemen.'
    ],
    faqsBn: [
      {
        q: 'ই-পাসপোর্টে কি ছবি সত্যায়িত করতে হয়?',
        a: 'না, ই-পাসপোর্ট অনলাইন আবেদনে আলাদা করে কাগজপত্র বা ছবি সত্যায়িত করার প্রয়োজন নেই।'
      }
    ],
    faqsEn: [
      {
        q: 'Do e-Passport forms require attestation?',
        a: 'No, electronic passport applications do not require separate document or photo attestation.'
      }
    ],
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_03',
    slug: 'birth-registration-bdris',
    titleBn: 'অনলাইন জন্ম ও মৃত্যু নিবন্ধন (BDRIS) আবেদন ও সংশোধন গাইড',
    titleEn: 'Online Birth & Death Registration (BDRIS) & Correction Guide',
    summaryBn: 'নতুন ১৭ ডিজিট জন্ম নিবন্ধন আবেদন, তথ্য সংশোধন ও অনলাইন যাচাই (Verify) পদ্ধতি।',
    summaryEn: 'How to apply for a 17-digit digital birth certificate, request corrections, and verify records on bdris.gov.bd.',
    descriptionBn:
      'শিশু ও প্রাপ্তবয়স্কদের নতুন ডিজিটাল জন্ম নিবন্ধন, স্কুলে ভর্তি বা পাসপোর্টের জন্য নাম/তারিখ সংশোধন এবং BDRIS সনদ যাচাইয়ের প্রক্রিয়া।',
    descriptionEn:
      'Step-by-step walkthrough for registering a birth, applying for amendments through Union Parishad/City Corporation, and verifying 17-digit BDRIS certificates.',
    category: 'citizen_identity',
    authorityNameBn: 'রেজিস্ট্রার জেনারেলের কার্যালয় (জন্ম ও মৃত্যু নিবন্ধন)',
    authorityNameEn: 'Office of the Registrar General (BDRIS)',
    officialPortalUrl: 'https://bdris.gov.bd',
    officialPortalDomain: 'bdris.gov.bd',
    imageUrl: '/assets/images/blue_certificate_document_file_1794989946501.jpg',
    isFeatured: true,
    feeSummaryBn: 'জন্মের ৪৫ দিন পর্যন্ত সম্পূর্ণ ফ্রি · ৪৫ দিন–৫ বছর ২৫ টাকা · ৫ বছরের বেশি ৫০ টাকা · সংশোধন ফি ৫০–১০০ টাকা (স্থানীয় কর্তৃপক্ষ ভেদে প্রযোজ্য)।',
    feeSummaryEn: 'Free within 45 days of birth; BDT 25–50 for late registration; BDT 50–100 for corrections per local government tariff.',
    processingTimeBn: 'সাধারণত ৭ থেকে ২১ কর্মদিবস (সংশ্লিষ্ট ইউনিয়ন পরিষদ/পৌরসভা/সিটি কর্পোরেশন অনুমোদন সাপেক্ষে)।',
    processingTimeEn: 'Usually 7–21 working days upon verification by the local Union Parishad / Pourashava / City Corporation.',
    helpline: '333',
    requiredDocsBn: [
      'হাসপাতালের জন্ম সনদ বা ইপিআই (EPI) টিকা কার্ড',
      'পিতা ও মাতার অনলাইন জন্ম নিবন্ধন ও জাতীয় পরিচয়পত্র (NID)',
      'স্থায়ী বা বর্তমান ঠিকানার হোল্ডিং ট্যাক্স/ইউটিলিটি বিলের কপি',
      'শিক্ষাগত সনদ (প্রাপ্তবয়স্কদের বয়স বা নাম প্রমাণের ক্ষেত্রে)'
    ],
    requiredDocsEn: [
      'Hospital birth discharge slip or EPI vaccination card',
      'Parents online Birth Certificates and NID copies',
      'Holding tax receipt or utility bill for address verification',
      'Academic certificate (if verifying adult age/name)'
    ],
    stepsBn: [
      'bdris.gov.bd পোর্টালে গিয়ে জন্মস্থান বা স্থায়ী ঠিকানা অনুযায়ী নিবন্ধন কার্যালয় নির্বাচন করুন।',
      'বাংলা ও ইংরেজি উভয় অংশে নাম, পিতা-মাতার তথ্য ও জন্ম তারিখ পূরণ করে আবেদন নম্বর সংরক্ষণ করুন।',
      'প্রিন্ট করা কপি ও মূল প্রমাণপত্রসহ সংশ্লিষ্ট ইউনিয়ন পরিষদ, পৌরসভা বা সিটি কর্পোরেশন অফিসে জমা দিন।',
      'অনুমোদনের পর everify.bdris.gov.bd থেকে ১৭ ডিজিট নম্বর দিয়ে অনলাইন ভেরিফিকেশন নিশ্চিত করুন।'
    ],
    stepsEn: [
      'Open bdris.gov.bd and select your registration office based on birthplace or permanent residence.',
      'Complete both Bengali and English fields carefully and save your application tracking ID.',
      'Submit the printed application and supporting documents to your local Union Parishad / Municipality / City Corp ward office.',
      'Once approved, verify the 17-digit certificate online via everify.bdris.gov.bd.'
    ],
    tipsBn: [
      'ইংরেজি ও বাংলা নামের বানান ভবিষ্যৎ পাসপোর্ট ও NID-র সাথে মিলিয়ে লিখুন।',
      'পিতা-মাতার অনলাইন জন্ম নিবন্ধন না থাকলে অনেক কার্যালয়ে আগে সেটি আপডেট করার প্রয়োজন হতে পারে।'
    ],
    tipsEn: [
      'Match English transliteration strictly with future academic/passport documents.',
      'Most offices require parents 17-digit birth records in the system for newborn registrations.'
    ],
    faqsBn: [
      {
        q: 'জন্ম নিবন্ধন আসল কি না কীভাবে যাচাই করব?',
        a: 'everify.bdris.gov.bd ওয়েবসাইটে ১৭ ডিজিট জন্ম নিবন্ধন নম্বর ও জন্ম তারিখ দিয়ে মুহূর্তেই অনলাইন যাচাই করা যায়।'
      }
    ],
    faqsEn: [
      {
        q: 'How can I verify if a birth certificate is registered online?',
        a: 'Enter the 17-digit Birth Registration Number and Date of Birth at everify.bdris.gov.bd.'
      }
    ],
    lastVerifiedAt: '2026-12-08T07:45:00Z',
    isPublished: true
  },
  {
    id: 'bd_04',
    slug: 'etin-and-ereturn-nbr',
    titleBn: 'অনলাইন ই-টিন (e-TIN) নিবন্ধন ও ই-রিটার্ন (e-Return) দাখিল',
    titleEn: 'e-TIN Registration & Online Income Tax e-Return (NBR)',
    summaryBn: 'বিনামূল্যে ১২ ডিজিট ই-টিন সনদ ডাউনলোড ও অনলাইনে বার্ষিক আয়কর রিটার্ন দাখিলের ধাপসমূহ।',
    summaryEn: 'Free 12-digit e-TIN registration and online annual income tax filing guide via NBR portals.',
    descriptionBn:
      'বাংলাদেশের নাগরিক, ফ্রিল্যান্সার, চাকরিজীবী ও ব্যবসায়ীদের জন্য জাতীয় রাজস্ব বোর্ডের পোর্টালে বিনা খরচে e-TIN গ্রহণ ও e-Return জমাদানের নির্ভরযোগ্য চেকলিস্ট।',
    descriptionEn:
      'Step-by-step overview of obtaining a free 12-digit TIN certificate and filing yearly returns online on the National Board of Revenue platform.',
    category: 'tax_land_business',
    authorityNameBn: 'জাতীয় রাজস্ব বোর্ড (NBR)',
    authorityNameEn: 'National Board of Revenue (NBR)',
    officialPortalUrl: 'https://secure.incometax.gov.bd/TINHome',
    officialPortalDomain: 'incometax.gov.bd',
    imageUrl: '/assets/images/vat_tax_excel_suite_1794989787612.jpg',
    isFeatured: true,
    feeSummaryBn: 'ই-টিন নিবন্ধন ও ই-রিটার্ন দাখিল সম্পূর্ণ ফ্রি (০ টাকা)। করযোগ্য আয় থাকলে নির্ধারিত কর প্রযোজ্য।',
    feeSummaryEn: 'e-TIN issuance and e-Return portal filing are completely free (BDT 0); applicable income tax depends on slab.',
    processingTimeBn: 'ই-টিন সনদ তাৎক্ষণিকভাবে (অনলাইনে) এবং ই-রিটার্ন প্রাপ্তি স্বীকারপত্র সাথে সাথেই পাওয়া যায়।',
    processingTimeEn: 'e-TIN certificate and e-Return acknowledgment slip are generated instantly online.',
    helpline: '09612-717171',
    requiredDocsBn: [
      'সক্রিয় জাতীয় পরিচয়পত্র (NID) ও বায়োমেট্রিক নিবন্ধিত মোবাইল নম্বর',
      'বার্ষিক বেতন সনদ / ব্যাংক স্টেটমেন্ট (ই-রিটার্নের জন্য)',
      'সঞ্চয়পত্র, ডিপিএস বা বিনিয়োগ রেয়াতের প্রমাণপত্র (প্রযোজ্য ক্ষেত্রে)'
    ],
    requiredDocsEn: [
      'Valid NID and biometrically registered personal mobile number',
      'Annual salary certificate or bank statements (for e-Return)',
      'Investment rebate receipts such as DPS, Sanchaypatra, or insurance (if applicable)'
    ],
    stepsBn: [
      'e-TIN করার জন্য secure.incometax.gov.bd/TINHome-এ গিয়ে NID ও মোবাইল নম্বর দিয়ে নিবন্ধন করুন।',
      'আয়ের উৎস (চাকরি/ব্যবসা/ফ্রিল্যান্সিং) ও ঠিকানা নির্বাচন করে সাথে সাথেই সনদ ডাউনলোড করুন।',
      'রিটার্ন দাখিলের জন্য etaxnbr.gov.bd পোর্টালে লগইন করে আয়, কর রেয়াত ও সম্পদের বিবরণ দিন।',
      'সাবমিট করার পর রিটার্ন প্রাপ্তি স্বীকারপত্র (PSR) PDF ডাউনলোড করে সংরক্ষণ করুন।'
    ],
    stepsEn: [
      'For a new TIN, register on secure.incometax.gov.bd/TINHome using your NID and verified mobile number.',
      'Select your income source and zone to instantly download your 12-digit TIN Certificate.',
      'To file annual taxes, sign in to etaxnbr.gov.bd and complete income, tax credit, and asset schedules.',
      'Submit the return and save the Proof of Submission of Return (PSR) PDF.'
    ],
    tipsBn: [
      'ই-রিটার্ন পোর্টালে নিবন্ধিত মোবাইল নম্বরটি অবশ্যই আপনার নিজস্ব NID দিয়ে বায়োমেট্রিক ভেরিফায়েড হতে হবে।',
      'আনুমানিক কর হিসাব বুঝতে Akhanei.Com আয়কর ক্যালকুলেটর ব্যবহার করুন, তবে চূড়ান্ত দাখিলের আগে কর আইন/NBR নির্দেশিকা দেখুন।'
    ],
    tipsEn: [
      'Your mobile SIM must be biometrically registered against your own NID to access e-Return.',
      'Verify final slab thresholds against current Finance Act / NBR circulars before submitting.'
    ],
    faqsBn: [
      {
        q: 'আয় করমুক্ত সীমার নিচে হলে কি জিরো রিটার্ন দেওয়া যায়?',
        a: 'হ্যাঁ, e-TIN থাকলে আয় করমুক্ত সীমার নিচে হলেও সহজেই অনলাইনে রিটার্ন ও প্রাপ্তি স্বীকারপত্র পাওয়া যায়।'
      }
    ],
    faqsEn: [
      {
        q: 'Can I file a return online if my income is below the taxable limit?',
        a: 'Yes, TIN holders can file a nil/zero-tax e-Return on etaxnbr.gov.bd and receive an official PSR.'
      }
    ],
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_05',
    slug: 'brta-driving-license-bsp',
    titleBn: 'বিআরটিএ (BRTA) লার্নার ও স্মার্ট ড্রাইভিং লাইসেন্স আবেদন গাইড',
    titleEn: 'BRTA Learner & Smart Driving License Guide (BSP Portal)',
    summaryBn: 'অনলাইন লার্নার পারমিট, লিখিত ও প্র্যাকটিক্যাল পরীক্ষা এবং স্মার্ট ড্রাইভিং লাইসেন্স আবেদন পদ্ধতি।',
    summaryEn: 'Complete guide for BRTA BSP account setup, learner license, driving test booking, and smart card delivery.',
    descriptionBn:
      'বাংলাদেশ রোড ট্রান্সপোর্ট অথরিটি (BRTA) সার্ভিস পোর্টালের মাধ্যমে মধ্যস্বত্বভোগী ছাড়াই লার্নার ও পূর্ণাঙ্গ ড্রাইভিং লাইসেন্স করার ধাপসমূহ।',
    descriptionEn:
      'Official workflow for obtaining an e-Learner permit, attending the BRTA skills test, and receiving a Smart Driving License via BSP.',
    category: 'transport_license',
    authorityNameBn: 'বাংলাদেশ রোড ট্রান্সপোর্ট অথরিটি (BRTA)',
    authorityNameEn: 'Bangladesh Road Transport Authority (BRTA)',
    officialPortalUrl: 'https://bsp.brta.gov.bd',
    officialPortalDomain: 'bsp.brta.gov.bd',
    imageUrl: '/assets/images/commuter_motorcycle_bd_1794512640210.jpg',
    isFeatured: false,
    feeSummaryBn: 'লার্নার (১ ক্যাটাগরি) ৫১৮ টাকা · (২ ক্যাটাগরি) ৭৪৮ টাকা · স্মার্ট কার্ড (অপেশাদার ১০ বছর) প্রায় ৪,১৫২ টাকা। পোর্টালে হালনাগাদ ফি দেখুন।',
    feeSummaryEn: 'Learner permit ~BDT 518–748; Non-professional Smart License (10 yrs) ~BDT 4,152 (check BSP portal for current rates).',
    processingTimeBn: 'লার্নার তাৎক্ষণিক অনলাইন · পরীক্ষার পর স্মার্ট কার্ড সাধারণত ২–৩ মাস।',
    processingTimeEn: 'Learner PDF is generated online after payment; smart card delivery follows test clearance.',
    helpline: '16107',
    requiredDocsBn: [
      'জাতীয় পরিচয়পত্র (NID) (ন্যূনতম বয়স: অপেশাদার ১৮ বছর, পেশাদার ২১ বছর)',
      'রেজিস্টার্ড ডাক্তারের স্বাক্ষরিত মেডিকেল ফিটনেস সনদ ও রক্তের গ্রুপ',
      'ন্যূনতম ৮ম শ্রেণি পাসের শিক্ষাগত সনদ',
      'সদ্য তোলা পাসপোর্ট সাইজ ছবি ও বর্তমান ঠিকানার ইউটিলিটি বিল'
    ],
    requiredDocsEn: [
      'NID card (minimum age 18 for non-professional, 21 for professional)',
      'Medical certificate signed by a registered physician with blood group',
      'Minimum Class 8 educational certificate',
      'Recent passport-size photo and utility bill for address proof'
    ],
    stepsBn: [
      'bsp.brta.gov.bd পোর্টালে NID নম্বর দিয়ে নিবন্ধন ও লগইন করুন।',
      'লার্নার ড্রাইভিং লাইসেন্সের আবেদন ফর্ম পূরণ করে মেডিকেল ও শিক্ষা সনদ আপলোড করুন।',
      'অনলাইন ফি পরিশোধ করে তাৎক্ষণিক ই-লার্নার কার্ড ডাউনলোড ও প্রিন্ট করুন (যা পরীক্ষার তারিখ প্রদর্শন করবে)।',
      'নির্ধারিত তারিখে লিখিত, মৌখিক ও ফিল্ড টেস্টে উত্তীর্ণ হয়ে স্মার্ট কার্ড ফি ও বায়োমেট্রিক সম্পন্ন করুন।'
    ],
    stepsEn: [
      'Register on bsp.brta.gov.bd using your NID and mobile number.',
      'Submit the Learner License form with medical and academic certificate scans.',
      'Pay online to download your e-Learner card showing your scheduled exam date and venue.',
      'Pass the written, oral, and field driving tests, then pay the smart card fee and complete biometrics.'
    ],
    tipsBn: [
      'অ্যাপ্লাই করার আগে নিকটস্থ বিআরটিএ সার্কেল অফিস ও টেস্ট গ্রাউন্ডের অবস্থান নিশ্চিত হোন।',
      'মোটরসাইকেল ও প্রাইভেট কার একসাথে চাইলে প্রথমেই Dual Category নির্বাচন করা সাশ্রয়ী।'
    ],
    tipsEn: [
      'Select combined Motorcycle + Light Vehicle if you plan to drive both to save repeat testing.',
      'Keep your e-Learner PDF printed whenever practicing driving on authorized roads.'
    ],
    faqsBn: [
      {
        q: 'লার্নার থেকে মূল পরীক্ষার আগে কতদিন অপেক্ষা করতে হয়?',
        a: 'সাধারণত লার্নার ইস্যুর ২–৩ মাস পর পরীক্ষার তারিখ নির্ধারিত হয় (আবেদন পোর্টালে তারিখ দেখা যায়)।'
      }
    ],
    faqsEn: [
      {
        q: 'How long after the Learner permit is the driving test scheduled?',
        a: 'Typically 2–3 months after learner issuance; your exact exam date appears directly on the BSP portal.'
      }
    ],
    lastVerifiedAt: '2026-12-07T16:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_06',
    slug: 'land-mutation-khatian-bd',
    titleBn: 'অনলাইন ভূমিসেবা: ই-নামজারি (Mutation), খতিয়ান ও ভূমি উন্নয়ন কর',
    titleEn: 'Bangladesh Land Services: e-Mutation, Khatian & Land Tax',
    summaryBn: 'জমির নামজারি আবেদন, মৌজা অনুযায়ী পর্চা/খতিয়ান ডাউনলোড এবং অনলাইনে খাজনা পরিশোধের নিয়ম।',
    summaryEn: 'Official guide for land e-Mutation, certified Khatian/Porcha requests, and online Land Development Tax.',
    descriptionBn:
      'ভূমি মন্ত্রণালয়ের সমন্বিত ডিজিটাল ভূমি সেবা পোর্টাল (land.gov.bd) ব্যবহার করে জমি নামজারি, খতিয়ান যাচাই ও ভূমি উন্নয়ন কর (খাজনা) পরিশোধের নির্দেশিকা।',
    descriptionEn:
      'How to use land.gov.bd portals for online property mutation, certified khatian requests, and digital Dakhila land tax receipts.',
    category: 'tax_land_business',
    authorityNameBn: 'ভূমি মন্ত্রণালয় (Ministry of Land)',
    authorityNameEn: 'Ministry of Land, Bangladesh',
    officialPortalUrl: 'https://land.gov.bd',
    officialPortalDomain: 'land.gov.bd',
    imageUrl: '/assets/images/brown_deed_envelope_file_1794989948772.jpg',
    isFeatured: true,
    feeSummaryBn: 'ই-নামজারি কোর্ট ফি ২০ টাকা + নোটিশ জারি ফি ৫০ টাকা + ডিসিআর (DCR) ফি ১,১০০ টাকা = মোট ১,১৭০ টাকা (অনলাইনে পরিশোধযোগ্য)।',
    feeSummaryEn: 'e-Mutation official fee total BDT 1,170 (BDT 70 initial court/notice fee + BDT 1,100 DCR after approval).',
    processingTimeBn: 'সাধারণ ক্ষেত্রে সর্বোচ্চ ২৮ কর্মদিবস (ভূমি মন্ত্রণালয়ের সিটিজেন চার্টার অনুযায়ী)।',
    processingTimeEn: 'Standard citizen charter target is up to 28 working days.',
    helpline: '16122',
    requiredDocsBn: [
      'জমির মূল দলিলের (সাব-রেজিস্ট্রি) স্ক্যান কপি ও পূর্ববর্তী বায়া দলিল (প্রযোজ্য ক্ষেত্রে)',
      'সর্বশেষ খতিয়ান (CS/SA/RS/BS) ও ভূমি উন্নয়ন কর পরিশোধের দাখিলা',
      'ক্রেতা ও বিক্রেতার জাতীয় পরিচয়পত্র (NID) ও ছবি',
      'ওয়ারিশ সূত্রে প্রাপ্ত জমির ক্ষেত্রে ওয়ারিশ সনদ ও বণ্টননামা'
    ],
    requiredDocsEn: [
      'Scanned registered sale deed and chain/previous deeds where applicable',
      'Latest Khatian copy and updated Land Development Tax Dakhila',
      'Buyer/seller NID cards and passport photos',
      'Succession certificate (Warish) and partition deed for inherited land'
    ],
    stepsBn: [
      'land.gov.bd পোর্টাল থেকে "ই-নামজারি" অথবা "ভূমি উন্নয়ন কর" সেবায় প্রবেশ করুন।',
      'বিভাগ, জেলা, উপজেলা ও মৌজা নির্বাচন করে খতিয়ান ও দাগ নম্বর দিন।',
      'দলিল ও প্রমাণপত্রের স্পষ্ট PDF সংযুক্ত করে ৭০ টাকা আবেদন ফি পরিশোধ করুন।',
      'শুনানি ও এসিল্যান্ড অনুমোদনের পর ১,১০০ টাকা DCR ফি দিয়ে কিউআর-কোডযুক্ত খতিয়ান ডাউনলোড করুন।'
    ],
    stepsEn: [
      'Visit land.gov.bd and select e-Mutation, e-Porcha, or Land Development Tax.',
      'Choose Division, District, Upazila, and Mouza, then enter Khatian & Dag details.',
      'Upload legible deed PDFs and pay the BDT 70 initial fee online.',
      'After AC Land review/hearing, pay the BDT 1,100 DCR fee to download your QR-verified digital Khatian.'
    ],
    tipsBn: [
      'যেকোনো ভূমি সংক্রান্ত প্রশ্ন বা অভিযোগের জন্য সরাসরি সরকারি ১৬১২২ হেল্পলাইনে কল করুন।',
      'সব ডকুমেন্ট PDF আকারে পরিষ্কার স্ক্যান করে রাখলে আপলোড ত্রুটি এড়ানো যায়।'
    ],
    tipsEn: [
      'Call the 16122 Ministry of Land helpline for official tracking or grievance help.',
      'Ensure deed scans are sharp and readable before uploading PDFs.'
    ],
    faqsBn: [
      {
        q: 'ভূমি উন্নয়ন করের (খাজনা) অনলাইন দাখিলা কি বৈধ?',
        a: 'হ্যাঁ, land.gov.bd পোর্টাল থেকে প্রাপ্ত কিউআর-কোডযুক্ত ডিজিটাল দাখিলা সমভাবে বৈধ।'
      }
    ],
    faqsEn: [
      {
        q: 'Are QR-coded online Land Tax Dakhila receipts officially valid?',
        a: 'Yes, digital Dakhila receipts issued from land.gov.bd include verifiable QR codes and are officially accepted.'
      }
    ],
    lastVerifiedAt: '2026-12-08T07:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_07',
    slug: 'police-clearance-certificate',
    titleBn: 'অনলাইন পুলিশ ক্লিয়ারেন্স সার্টিফিকেট (PCC) আবেদন গাইড',
    titleEn: 'Online Police Clearance Certificate (Bangladesh Police)',
    summaryBn: 'বিদেশ গমন, ওয়ার্ক পারমিট বা ইমিগ্রেশনের জন্য অনলাইন পুলিশ ক্লিয়ারেন্স আবেদন ও চালান নিয়ম।',
    summaryEn: 'Apply online for an official Police Clearance Certificate for foreign visas, jobs, and immigration.',
    descriptionBn:
      'বিদেশে চাকরি, উচ্চশিক্ষা বা অভিবাসনের জন্য বাংলাদেশ পুলিশের অফিসিয়াল pcc.police.gov.bd পোর্টালে পুলিশ ক্লিয়ারেন্স সার্টিফিকেট আবেদনের ধাপসমূহ।',
    descriptionEn:
      'Complete checklist for submitting an online Police Clearance request via Bangladesh Police PCC portal with treasury challan payment.',
    category: 'passport_travel',
    authorityNameBn: 'বাংলাদেশ পুলিশ (Bangladesh Police)',
    authorityNameEn: 'Bangladesh Police',
    officialPortalUrl: 'https://pcc.police.gov.bd',
    officialPortalDomain: 'pcc.police.gov.bd',
    imageUrl: '/assets/images/lf_driving_license_card_1796073023.jpg',
    isFeatured: false,
    feeSummaryBn: 'সরকারি ট্রেজারি চালান ফি ৫০০ টাকা (সোনালী ব্যাংক বা অনুমোদিত অনলাইন চালানের মাধ্যমে)।',
    feeSummaryEn: 'Official government treasury challan fee: BDT 500.',
    processingTimeBn: 'সাধারণত ৭ থেকে ১৫ কর্মদিবস (থানা ভেরিফিকেশন ও পররাষ্ট্র মন্ত্রণালয় সত্যায়ন সাপেক্ষে)।',
    processingTimeEn: 'Usually 7 to 15 working days including local station verification and MOFA attestation.',
    helpline: '999',
    requiredDocsBn: [
      'কমপক্ষে ৩ মাস মেয়াদ থাকা বৈধ পাসপোর্টের তথ্য পাতার স্ক্যান কপি (বর্তমান ও স্থায়ী ঠিকানাসহ)',
      '৫০০ টাকা সরকারি ট্রেজারি চালানের কপি (কোড: 1-2201-0001-2681 / হালনাগাদ ই-চালান)',
      'পাসপোর্টের ঠিকানা ও বর্তমান বসবাসের ঠিকানা ভিন্ন হলে বর্তমান ঠিকানার এনআইডি/ইউটিলিটি প্রমাণ'
    ],
    requiredDocsEn: [
      'Clear scan of valid passport bio page (minimum 3 months validity)',
      'BDT 500 Treasury Challan / e-Challan receipt',
      'Local address proof if residing in a different police station area than passport address'
    ],
    stepsBn: [
      'pcc.police.gov.bd-এ মোবাইল নম্বর দিয়ে অ্যাকাউন্ট তৈরি করে লগইন করুন।',
      'Apply অপশনে গিয়ে পাসপোর্ট নম্বর, ইস্যু তারিখ ও ব্যক্তিগত তথ্য পূরণ করুন।',
      'পাসপোর্ট স্ক্যান ও ৫০০ টাকার চালান/অনলাইন পেমেন্ট কপি আপলোড করে সাবমিট করুন।',
      'থানা থেকে তদন্ত সম্পন্ন হলে এসএমএস-এর মাধ্যমে জানিয়ে দেওয়া হবে ও অনলাইনে সার্টিফিকেট ট্র্যাক করা যাবে।'
    ],
    stepsEn: [
      'Sign up at pcc.police.gov.bd using your active mobile number.',
      'Fill in your passport number, issue details, and residence police station accurately.',
      'Upload your passport scan and BDT 500 challan payment receipt.',
      'Track verification status online; once approved, collect or verify your QR-signed PCC.'
    ],
    tipsBn: [
      'পাসপোর্টের বর্তমান ঠিকানা অনুযায়ী সঠিক থানার নাম নির্বাচন না করলে ফাইল ফেরত আসতে পারে।',
      'অনলাইন চালান বা এ-চালান (A-Challan) ব্যবহার করলে যাচাই দ্রুত হয়।'
    ],
    tipsEn: [
      'Select the exact police station matching your passport address to prevent rejection.',
      'Use automated A-Challan payment for faster verification.'
    ],
    faqsBn: [
      {
        q: 'বিদেশে অবস্থানরত নাগরিকরা কি অনলাইন পুলিশ ক্লিয়ারেন্স পেতে পারেন?',
        a: 'হ্যাঁ, বিদেশে থাকা নাগরিকরাও পাসপোর্ট স্ক্যান ও অনুমোদিত প্রতিনিধির মাধ্যমে আবেদন সম্পন্ন করতে পারেন।'
      }
    ],
    faqsEn: [
      {
        q: 'Can Bangladeshi citizens living abroad apply on PCC portal?',
        a: 'Yes, overseas citizens can submit applications online with valid passport scans and local address coordination.'
      }
    ],
    lastVerifiedAt: '2026-12-07T14:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_08',
    slug: 'bmet-probashi-ami-probashi',
    titleBn: 'বিএমইটি (BMET) নিবন্ধন, ইমিগ্রেশন ক্লিয়ারেন্স ও প্রবাসী সেবা',
    titleEn: 'BMET Registration, Smart Emigration Card & Probashi Services',
    summaryBn: 'বিদেশে কর্মসংস্থানের জন্য BMET ডাটাবেস নিবন্ধন, PDO প্রশিক্ষণ ও ডিজিটাল ক্লিয়ারেন্স কার্ড যাচাই।',
    summaryEn: 'Official database registration, pre-departure orientation (PDO), and BMET emigration clearance guide.',
    descriptionBn:
      'বৈধভাবে বিদেশে চাকরির উদ্দেশ্যে গমনকারীদের জন্য জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরোর (BMET) নিবন্ধন, ভিসা যাচাই এবং নিরাপত্তা গাইড।',
    descriptionEn:
      'Verified checklist for migrant workers registering on the BMET database, completing PDO training, and verifying smart clearance cards.',
    category: 'passport_travel',
    authorityNameBn: 'জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (BMET)',
    authorityNameEn: 'Bureau of Manpower, Employment & Training (BMET)',
    officialPortalUrl: 'https://www.bmet.gov.bd',
    officialPortalDomain: 'bmet.gov.bd',
    imageUrl: '/assets/images/freelance_upwork_guide_1794989790898.jpg',
    isFeatured: false,
    feeSummaryBn: 'BMET ডাটাবেস নিবন্ধন ফি ২০০–৩০০ টাকা; কল্যাণ বোর্ড ও বিমা ফি খাত/দেশভেদে নির্ধারিত (সরকারি পোর্টালে তালিকাভুক্ত)।',
    feeSummaryEn: 'BMET database registration ~BDT 200–300; welfare & insurance fees follow statutory destination schedules.',
    processingTimeBn: 'PDO ও ফিঙ্গারপ্রিন্ট সম্পন্ন হওয়ার পর স্মার্ট ক্লিয়ারেন্স সাধারণত ১–৩ কর্মদিবসে পাওয়া যায়।',
    processingTimeEn: 'Digital emigration clearance is normally issued within 1–3 working days after PDO & biometrics.',
    helpline: '16135',
    requiredDocsBn: [
      'বৈধ ই-পাসপোর্ট বা MRP (কমপক্ষে ৬ মাস মেয়াদ)',
      'বৈধ কাজের ভিসা ও চাকরির চুক্তিপত্র',
      'GAMCA / অনুমোদিত মেডিকেল ফিটনেস রিপোর্ট',
      'BMET ফিঙ্গারপ্রিন্ট ও প্রাক-বহির্গমন ওরিয়েন্টেশন (PDO) সনদ'
    ],
    requiredDocsEn: [
      'Valid passport (at least 6 months remaining validity)',
      'Verified employment visa and job contract',
      'Approved medical fitness clearance',
      'BMET biometric enrollment & Pre-Departure Orientation (PDO) certificate'
    ],
    stepsBn: [
      'নিজ জেলার জেলা কর্মসংস্থান ও জনশক্তি অফিস (DEMO) অথবা অফিসিয়াল আমি প্রবাসী (Ami Probashi) অ্যাপে BMET নিবন্ধন করুন।',
      '৩ দিনের প্রাক-বহির্গমন ওরিয়েন্টেশন (PDO) কোর্স সম্পন্ন করুন।',
      'রিক্রুটিং এজেন্সি বা একক ভিসা হলে BMET পোর্টালে ইমিগ্রেশন ক্লিয়ারেন্সের জন্য আবেদন জমা দিন।',
      'কিউআর-কোডযুক্ত BMET স্মার্ট ক্লিয়ারেন্স কার্ড ডাউনলোড করে ভিসা ও কার্ডের তথ্য মিলিয়ে নিন।'
    ],
    stepsEn: [
      'Complete BMET registration via your district DEMO office or the official Ami Probashi platform.',
      'Attend the mandatory Pre-Departure Orientation (PDO) training session.',
      'Submit visa & contract documents for BMET Emigration Clearance verification.',
      'Download your QR-coded BMET clearance card and verify details prior to travel.'
    ],
    tipsBn: [
      'টাকা লেনদেনের আগে প্রবাসী কল্যাণ হেল্পলাইন ১৬১৩৫-এ যোগাযোগ করে রিক্রুটিং এজেন্সির লাইসেন্স ও ভিসার সত্যতা যাচাই করুন।',
      'চাকরির চুক্তিপত্র ও বেতনের পরিমাণ বাংলা বা ইংরেজিতে বুঝে স্বাক্ষর করুন।'
    ],
    tipsEn: [
      'Always verify recruiting agency license numbers via Probashi Helpline 16135 before paying.',
      'Keep copies of your passport, visa, and BMET card safely stored digitally and with family.'
    ],
    faqsBn: [
      {
        q: 'প্রবাসীদের জরুরি অভিযোগ বা সহায়তার হেল্পলাইন নম্বর কত?',
        a: 'দেশের ভেতর থেকে ১৬১৩৫ এবং বিদেশ থেকে +8809610102030 নম্বরে প্রবাসী কল্যাণ হেল্পলাইনে যোগাযোগ করা যায়।'
      }
    ],
    faqsEn: [
      {
        q: 'What is the official Probashi Kallyan helpline?',
        a: 'Call 16135 inside Bangladesh (or +8809610102030 from abroad) for official migrant worker assistance.'
      }
    ],
    lastVerifiedAt: '2026-12-06T18:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_09',
    slug: 'rjsc-trade-license-business',
    titleBn: 'ব্যবসা নিবন্ধন: আরজেএসসি (RJSC) নাম ক্লিয়ারেন্স ও ডিজিটাল ট্রেড লাইসেন্স',
    titleEn: 'Business Registration: RJSC Name Clearance & Trade License',
    summaryBn: 'নতুন কোম্পানি নাম ছাড়পত্র, লিমিটেড কোম্পানি নিবন্ধন এবং সিটি কর্পোরেশন ট্রেড লাইসেন্স নবায়ন তথ্য।',
    summaryEn: 'Overview of RJSC company name clearance, incorporation checklist, and local Trade License renewals.',
    descriptionBn:
      'বাংলাদেশে নতুন স্টার্টআপ, প্রাইভেট লিমিটেড কোম্পানি, একমালিকানাধীন ব্যবসা বা ই-কমার্স উদ্যোগ শুরুর প্রাথমিক আইনি নিবন্ধন গাইড।',
    descriptionEn:
      'Essential legal startup roadmap in Bangladesh covering Sole Proprietorship Trade Licenses and RJSC Limited Company registration.',
    category: 'tax_land_business',
    authorityNameBn: 'যৌথমূলধন কোম্পানি ও ফার্মসমূহের পরিদপ্তর (RJSC) ও সিটি কর্পোরেশন',
    authorityNameEn: 'Registrar of Joint Stock Companies & Firms (RJSC) & City Corps',
    officialPortalUrl: 'https://app.roc.gov.bd',
    officialPortalDomain: 'roc.gov.bd',
    imageUrl: '/assets/images/biz_akhanei_tech_logo_1794989949439.jpg',
    isFeatured: false,
    feeSummaryBn: 'RJSC নাম ক্লিয়ারেন্স সরকারি ফি প্রায় ২৩০ টাকা; ট্রেড লাইসেন্স ও কোম্পানি নিবন্ধন ফি ব্যবসার ধরন ও মূলধন অনুযায়ী নির্ধারিত।',
    feeSummaryEn: 'RJSC Name Clearance starts at ~BDT 230; Trade License & Incorporation stamps vary by business type and authorized capital.',
    processingTimeBn: 'RJSC নাম ক্লিয়ারেন্স সাধারণত ১–৩ কর্মদিবস; ট্রেড লাইসেন্স ও কোম্পানি ইনকর্পোরেশন ৫–১৫ কর্মদিবস।',
    processingTimeEn: 'Name clearance 1–3 working days; Trade License & incorporation typically 5–15 working days.',
    helpline: '333',
    requiredDocsBn: [
      'উদ্যোক্তা/পরিচালকদের জাতীয় পরিচয়পত্র (NID) ও ই-টিন (e-TIN) সনদ',
      'অফিস বা দোকানের ভাড়ার চুক্তিপত্র এবং হোল্ডিং ট্যাক্স পরিশোধের রসিদ',
      'লিমিটেড কোম্পানির ক্ষেত্রে MoA ও AoA (মেমোরেন্ডাম ও আর্টিকেলস অফ অ্যাসোসিয়েশন)',
      'সদ্য তোলা ছবি ও বৈধ ইমেইল/মোবাইল নম্বর'
    ],
    requiredDocsEn: [
      'NID and e-TIN certificates of founders / directors',
      'Office rental agreement and holding tax receipt',
      'Memorandum & Articles of Association (MoA/AoA) for Limited Companies',
      'Passport photos and verified contact email/phone'
    ],
    stepsBn: [
      'একমালিকানাধীন ব্যবসার জন্য সংশ্লিষ্ট সিটি কর্পোরেশন, পৌরসভা বা ইউনিয়ন পরিষদে (যেমন ডিএনসিসি/ডিএসসিসি ই-ট্রেড) আবেদন করুন।',
      'লিমিটেড কোম্পানির জন্য app.roc.gov.bd-এ লগইন করে কোম্পানির নামের ছাড়পত্র (Name Clearance) নিন।',
      'MoA ও AoA প্রস্তুত করে নির্ধারিত সরকারি স্ট্যাম্প ও নিবন্ধন ফি পরিশোধ করুন।',
      'ট্রেড লাইসেন্স ও সার্টিফিকেট অফ ইনকর্পোরেশন পাওয়ার পর বিজনেস ব্যাংক অ্যাকাউন্ট ও প্রযোজ্য হলে BIN/VAT নিবন্ধন করুন।'
    ],
    stepsEn: [
      'For Sole Proprietorship, apply for a Trade License through your City Corporation / Municipality portal.',
      'For a Limited Company, apply for Name Clearance at app.roc.gov.bd.',
      'Prepare MoA & AoA, upload director details, and pay official stamp & filing fees.',
      'Use your Trade License / Incorporation Certificate to open a corporate bank account and register VAT BIN if required.'
    ],
    tipsBn: [
      'ই-কমার্স ব্যবসা পরিচালনার ক্ষেত্রে জাতীয় ডিজিটাল কমার্স নির্দেশিকা মেনে বিজনেস ওয়েবসাইটে DBID/ট্রেড লাইসেন্স তথ্য রাখা উত্তম।',
      'নাম ক্লিয়ারেন্স নেওয়ার আগে একই নামে কোনো নিবন্ধিত কোম্পানি বা ট্রেডমার্ক আছে কি না যাচাই করুন।'
    ],
    tipsEn: [
      'E-commerce ventures should verify DBID compliance alongside a valid Trade License.',
      'Run a thorough name search on ROC before paying for name clearance.'
    ],
    faqsBn: [
      {
        q: 'একমালিকানাধীন অনলাইন ব্যবসার জন্য কি RJSC নিবন্ধন লাগে?',
        a: 'না, একমালিকানাধীন (Proprietorship) ব্যবসার জন্য স্থানীয় ট্রেড লাইসেন্স ও e-TIN যথেষ্ট; প্রাইভেট লিমিটেড বা পার্টনারশিপের জন্য RJSC প্রয়োজন।'
      }
    ],
    faqsEn: [
      {
        q: 'Does a solo online shop need RJSC registration?',
        a: 'No, a Sole Proprietorship requires a local Trade License and e-TIN; RJSC is for Limited Companies and registered partnerships.'
      }
    ],
    lastVerifiedAt: '2026-12-07T11:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_10',
    slug: 'bkash-nagad-rocket-mfs-guide',
    titleBn: 'বিকাশ, নগদ ও রকেট (MFS): নিরাপত্তা, লিমিট ও জরুরি হেল্পলাইন গাইড',
    titleEn: 'bKash, Nagad & Rocket (MFS): Security, Limits & Helplines',
    summaryBn: 'মোবাইল ব্যাংকিং প্রতারণা প্রতিরোধ, অফিসিয়াল লেনদেন সীমা এবং ভুল নম্বরে টাকা গেলে করণীয় গাইড।',
    summaryEn: 'Official MFS customer care contacts, transaction security rules, and Bangladesh Bank dispute steps.',
    descriptionBn:
      'বাংলাদেশের প্রধান মোবাইল ফাইন্যান্সিয়াল সার্ভিস (bKash, Nagad, Rocket) নিরাপদ ব্যবহার, PIN/OTP সুরক্ষা, লেনদেনের সীমা ও প্রতারণা প্রতিরোধে অফিসিয়াল করণীয়।',
    descriptionEn:
      'Essential safety guidelines, verified official helpline numbers, and dispute resolution steps for bKash, Nagad, and Rocket users in Bangladesh.',
    category: 'mfs_banking',
    authorityNameBn: 'বিকাশ / নগদ / ডাচ্-বাংলা ব্যাংক (বাংলাদেশ ব্যাংক লাইসেন্সপ্রাপ্ত MFS)',
    authorityNameEn: 'Licensed Bangladesh MFS Providers (bKash / Nagad / DBBL Rocket)',
    officialPortalUrl: 'https://www.bkash.com',
    officialPortalDomain: 'bkash.com / nagad.com.bd',
    imageUrl: '/assets/images/black_wallet_bank_cards_1794989946142.jpg',
    isFeatured: true,
    feeSummaryBn: 'P2P সেন্ড মানি ও ক্যাশ-আউট চার্জ অপারেটর ও অ্যাপ অফার ভেদে ভিন্ন (অফিসিয়াল অ্যাপের প্রদর্শিত চার্জ দেখুন)।',
    feeSummaryEn: 'Send Money and Cash-Out fees vary by provider and app channel—always confirm fee preview inside the official app.',
    processingTimeBn: 'লেনদেন তাৎক্ষণিক; ভুল/অনিষ্পন্ন লেনদেন বা কমপ্লেইন নিষ্পত্তি সাধারণত ৩–১৫ কর্মদিবস।',
    processingTimeEn: 'Transfers are instant; dispute investigations typically take 3–15 working days.',
    helpline: 'bKash 16247 · Nagad 16167 · Rocket 16216',
    requiredDocsBn: [
      'অ্যাকাউন্টের মূল NID ও বায়োমেট্রিক নিবন্ধিত মোবাইল সিম',
      'লেনদেনের Transaction ID (TrxID), তারিখ ও সময়',
      'ভুল লেনদেন বা প্রতারণার ক্ষেত্রে থানার জিডি কপি (প্রয়োজনে)'
    ],
    requiredDocsEn: [
      'Account holder NID and biometrically registered SIM card',
      'Exact Transaction ID (TrxID), timestamp, and recipient number',
      'Police GD copy if filing a fraud lock or recovery report'
    ],
    stepsBn: [
      'কখনোই কাউকে ফোনে OTP কোড, ৪/৫ সংখ্যার PIN বা অ্যাকাউন্ট ভেরিফিকেশন লিংক শেয়ার করবেন না—অফিসিয়াল কাস্টমার কেয়ার কখনো PIN/OTP চায় না।',
      'ভুল নম্বরে টাকা চলে গেলে বা প্রতারণার শিকার হলে সাথে সাথে নিজ MFS-এর অফিসিয়াল হেল্পলাইনে (বিকাশ ১৬২৪৭, নগদ ১৬১৬৭, রকেট ১৬২১৬) কল দিন।',
      'নন-ভেরিফায়েড নম্বর হলে প্রেরক অ্যাপ/হেল্পলাইন থেকে পেন্ডিং টাকা ফেরত নেওয়ার অনুরোধ করুন; প্রতারণার ক্ষেত্রে দ্রুত থানায় জিডি ও বাংলাদেশ ব্যাংক অভিযোগ সেলে (১৬২৩৬) জানান।',
      'সরকারি পোর্টালে লেনদেনের আগে প্রাপকের নাম ও ডিসপ্লে চার্জ নিশ্চিত করুন।'
    ],
    stepsEn: [
      'Never share your PIN or OTP over phone or SMS links—official support staff never ask for them.',
      'If scammed or if funds go to an unregistered number, immediately call official helplines: bKash 16247, Nagad 16167, or Rocket 16216.',
      'Keep your TrxID screenshot and file a Police GD promptly for fraud cases; escalate unresolved bank/MFS complaints to Bangladesh Bank 16236.',
      'Always verify merchant name and exact charge preview inside the official app before confirming.'
    ],
    tipsBn: [
      'অচেনা কেউ টাকা পাঠিয়ে "ভুলে গেছে, ফেরত দিন" বললে তাড়াহুড়ো না করে নিজের মূল ব্যালেন্স চেক করুন—অনেক সময় ভুয়া এসএমএস পাঠানো হয়।',
      'বাংলাদেশ ব্যাংকের যেকোনো ব্যাংকিং/MFS অভিযোগের অফিসিয়াল হেল্পলাইন: ১৬২৩৬।'
    ],
    tipsEn: [
      'Always verify your actual app balance rather than trusting incoming SMS text alone.',
      'Bangladesh Bank Customer Interest Protection Center helpline is 16236.'
    ],
    faqsBn: [
      {
        q: 'কোনো MFS হেল্পলাইন থেকে কি কল করে পিন বা ওটিপি চাওয়া হয়?',
        a: 'কখনোই না। কোনো ব্যক্তি কাস্টমার কেয়ার বা অফিসের পরিচয়ে PIN বা OTP চাইলে সাথে সাথে কল কেটে দিন।'
      }
    ],
    faqsEn: [
      {
        q: 'Will bKash, Nagad, or Rocket ever ask for my PIN or OTP?',
        a: 'Never. Official support staff will never ask for your PIN, OTP, or remote screen access.'
      }
    ],
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_11',
    slug: 'govt-jobs-teletalk-bcs',
    titleBn: 'সরকারি চাকরি ও বিসিএস (Teletalk) অনলাইন আবেদন ও প্রবেশপত্র গাইড',
    titleEn: 'Govt Jobs & BCS Online Application (Teletalk Portal Guide)',
    summaryBn: 'Teletalk পোর্টালে সরকারি চাকরির আবেদন, ছবি-স্বাক্ষরের সাইজ (300×300 / 300×80), ফি এসএমএস ও অ্যাডমিট কার্ড।',
    summaryEn: 'How to prepare 300x300 photos & 300x80 signatures, submit Teletalk job fees via SMS, and download admit cards.',
    descriptionBn:
      'বাংলাদেশ সরকারি কর্ম কমিশন (BPSC) ও বিভিন্ন মন্ত্রণালয়ের চাকরির বিজ্ঞপ্তিতে Teletalk পোর্টালের মাধ্যমে নির্ভুল আবেদন এবং ফি জমাদানের ব্যবহারিক নির্দেশিকা।',
    descriptionEn:
      'Practical checklist for applying to BPSC BCS and Bangladesh government vacancies via Teletalk, including image dimension rules and SMS fee format.',
    category: 'education_jobs',
    authorityNameBn: 'বাংলাদেশ সরকারি কর্ম কমিশন (BPSC) ও টেলিটক বাংলাদেশ',
    authorityNameEn: 'Bangladesh Public Service Commission & Teletalk BD',
    officialPortalUrl: 'https://alljobs.teletalk.com.bd',
    officialPortalDomain: 'teletalk.com.bd',
    imageUrl: '/assets/images/bcs_books_stack_1794989749869.jpg',
    isFeatured: false,
    feeSummaryBn: 'আবেদন ফি পদভেদে ৫০ থেকে ৭০০ টাকা (বিজ্ঞপ্তির শর্ত অনুযায়ী টেলিটক প্রিপেইড বা অনুমোদিত মাধ্যমে প্রদেয়)।',
    feeSummaryEn: 'Application fees vary by grade (typically BDT 50–700 per official job circular via Teletalk prepaid SMS).',
    processingTimeBn: 'আবেদন সাবমিশনের ৭২ ঘণ্টার মধ্যে SMS-এ ফি পরিশোধ নিশ্চিত করতে হয়।',
    processingTimeEn: 'SMS fee payment must be completed within 72 hours of online form submission.',
    helpline: '121 (Teletalk)',
    requiredDocsBn: [
      '৩০০×৩০০ পিক্সেল রঙিন ছবি (সর্বোচ্চ ১০০ KB, JPG ফরম্যাট)',
      '৩০০×৮০ পিক্সেল স্বাক্ষর (সর্বোচ্চ ৬০ KB, সাদা কাগজে পরিষ্কার স্বাক্ষর)',
      'জাতীয় পরিচয়পত্র ও সকল একাডেমিক পরীক্ষার রোল, বোর্ড ও পাসের সন',
      'টেলিটক প্রিপেইড সিম (ফি পরিশোধের এসএমএস পাঠানোর জন্য)'
    ],
    requiredDocsEn: [
      '300×300 px color photo (max 100 KB, JPG)',
      '300×80 px signature image (max 60 KB, JPG)',
      'Academic roll numbers, boards, GPA/CGPA, and NID details',
      'Teletalk Prepaid SIM with sufficient balance for SMS fee payment'
    ],
    stepsBn: [
      'সংশ্লিষ্ট বিজ্ঞপ্তির নির্ধারিত Teletalk ওয়েবসাইট (যেমন bpsc.teletalk.com.bd বা alljobs.teletalk.com.bd) খুলুন।',
      'Akhanei.Com ইমেজ রিসাইজার দিয়ে আপনার ছবি ৩০০×৩০০ পিক্সেল ও স্বাক্ষর ৩০০×৮০ পিক্সেল সাইজে প্রস্তুত করুন।',
      'আবেদন ফর্ম সাবমিট করে User ID সংগ্রহ করুন এবং বিজ্ঞপ্তিতে উল্লেখিত ১ম ও ২য় SMS পাঠিয়ে ফি নিশ্চিত করুন।',
      'প্রাপ্ত User ID ও Password ভবিষ্যতে Admit Card ডাউনলোডের জন্য যত্নসহকারে সংরক্ষণ করুন।'
    ],
    stepsEn: [
      'Open the official circular-specific Teletalk URL (e.g., alljobs.teletalk.com.bd or bpsc.teletalk.com.bd).',
      'Use the Akhanei.Com Image Resizer tool to format your photo (300×300 px) and signature (300×80 px).',
      'Submit the form, note your User ID, and send the two confirmation SMS messages within 72 hours.',
      'Save your Applicant Copy, User ID, and Password for Admit Card downloads.'
    ],
    tipsBn: [
      'আবেদনের শেষ দিনের ভিড় এড়াতে অন্তত ৩–৪ দিন আগে ফর্ম পূরণ করুন।',
      'স্বাক্ষরের ছবি তোলার পর ক্রপ ও ব্রাইটনেস পরিষ্কার রাখুন যেন কালো ব্যাকগ্রাউন্ড না থাকে।'
    ],
    tipsEn: [
      'Submit forms at least 3–4 days before the deadline to avoid portal congestion.',
      'Keep your signature scan crisp on a clean white background.'
    ],
    faqsBn: [
      {
        q: 'টেলিটক ছবির ও স্বাক্ষরের মাপ কীভাবে সহজে ঠিক করব?',
        a: 'Akhanei.Com-এর ফ্রি "ইমেজ রিসাইজার (Image Resizer)" টুলে সরকারি চাকরির ৩০০×৩০০ ও ৩০০×৮০ প্রিসেট সরাসরি ব্যবহার করতে পারেন।'
      }
    ],
    faqsEn: [
      {
        q: 'How can I easily resize my photo to 300×300 px and signature to 300×80 px?',
        a: 'Use the free Akhanei.Com Image Resizer tool right inside your browser with zero file upload.'
      }
    ],
    lastVerifiedAt: '2026-12-08T06:00:00Z',
    isPublished: true
  },
  {
    id: 'bd_12',
    slug: 'education-board-results-attestation',
    titleBn: 'শিক্ষা বোর্ডের ফলাফল, সনদ যাচাই ও পররাষ্ট্র মন্ত্রণালয় সত্যায়ন',
    titleEn: 'Education Board Results, Transcript Verification & MOFA Attestation',
    summaryBn: 'এসএসসি/এইচএসসি ফলাফল যাচাই, সনদপত্র সংশোধন, এবং বিদেশে পড়াশোনার জন্য শিক্ষা ও পররাষ্ট্র মন্ত্রণালয়ের অ্যাপোস্টিল/সত্যায়ন।',
    summaryEn: 'Check SSC/HSC official results, request transcript corrections, and prepare Apostille/MOFA attestation.',
    descriptionBn:
      'বাংলাদেশ শিক্ষা বোর্ডের অনলাইন মার্কশিট ডাউনলোড, ভুল সংশোধন আবেদন এবং বিদেশ গমনের আগে শিক্ষা বোর্ড ও পররাষ্ট্র মন্ত্রণালয়ের (MOFA/Apostille) সত্যায়নের প্রক্রিয়া।',
    descriptionEn:
      'Step-by-step guide for downloading official SSC/HSC marksheets, correcting board certificates, and completing Ministry of Education & MOFA Apostille attestation.',
    category: 'education_jobs',
    authorityNameBn: 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড এবং পররাষ্ট্র মন্ত্রণালয়',
    authorityNameEn: 'Education Boards Bangladesh & Ministry of Foreign Affairs (MOFA)',
    officialPortalUrl: 'https://www.educationboardresults.gov.bd',
    officialPortalDomain: 'educationboardresults.gov.bd / apostille.mygov.bd',
    imageUrl: '/assets/images/edubangla_school_erp_1794989911313.jpg',
    isFeatured: false,
    feeSummaryBn: 'বোর্ডের ফলাফল দেখা ফ্রি; বোর্ড/মন্ত্রণালয় সত্যায়ন ও MyGov অ্যাপোস্টিল আবেদন ফি কাগজপত্র ও প্রকারভেদে ভিন্ন।',
    feeSummaryEn: 'Result checking is free; certificate reissuance and MyGov Apostille/attestation carry statutory per-document fees.',
    processingTimeBn: 'বোর্ড যাচাই ও সত্যায়ন সাধারণত ৫–১৫ কর্মদিবস।',
    processingTimeEn: 'Board verification & attestation typically takes 5–15 working days.',
    helpline: '333 / 16176',
    requiredDocsBn: [
      'মূল সনদ ও নম্বরপত্র (SSC / HSC / Honours)',
      'আবেদনকারীর জাতীয় পরিচয়পত্র বা পাসপোর্ট',
      'ভুল সংশোধনের ক্ষেত্রে বিদ্যালয়/কলেজ প্রধানের সুপারিশ ও জন্ম নিবন্ধন',
      'অ্যাপোস্টিল/সত্যায়নের জন্য myGov অ্যাকাউন্ট ও নির্ধারিত সোনালী/অনলাইন পেমেন্ট'
    ],
    requiredDocsEn: [
      'Original academic certificates and marksheets',
      'Applicant NID or Passport copy',
      'Head of institution forwarding letter (for board data corrections)',
      'Verified mygov.bd account for online Apostille / MOFA attestation booking'
    ],
    stepsBn: [
      'ফলাফল দেখার জন্য educationboardresults.gov.bd বা নিজ বোর্ডের (যেমন ঢাকা বোর্ড) ওয়েবসাইটে রোল ও রেজিস্ট্রেশন দিন।',
      'বিদেশে পড়াশোনা বা চাকরির জন্য কাগজ সত্যায়ন করতে mygov.bd (Apostille / Attestation) পোর্টালে অ্যাকাউন্ট খুলুন।',
      'সংশ্লিষ্ট শিক্ষা বোর্ড থেকে অনলাইন ভেরিফিকেশন সম্পন্ন হওয়ার পর শিক্ষা মন্ত্রণালয় ও পররাষ্ট্র মন্ত্রণালয়ে (MOFA) সত্যায়ন সম্পন্ন করুন।',
      'চূড়ান্ত QR-কোডযুক্ত অ্যাপোস্টিল/সত্যায়ন কপি পোর্টাল থেকে ডাউনলোড করুন।'
    ],
    stepsEn: [
      'View verified SSC/HSC/Alim transcripts via educationboardresults.gov.bd or your specific regional board portal.',
      'For overseas study or work, create an account on mygov.bd to apply for Education Board & MOFA Apostille attestation.',
      'Submit board verification requests and pay the prescribed online fee.',
      'Download the final QR-verified Apostille/attestation document directly from the portal.'
    ],
    tipsBn: [
      'বিদেশে আবেদনের কমপক্ষে ১ মাস আগে সনদ যাচাই ও অ্যাপোস্টিল প্রক্রিয়া শুরু করুন।',
      'সব সনদে পিতা-মাতার নাম ও জন্ম তারিখ NID-র সাথে মিল আছে কি না আগে পরীক্ষা করুন।'
    ],
    tipsEn: [
      'Start board verification and Apostille requests at least 3–4 weeks before visa deadlines.',
      'Verify spelling alignment between board certificates, NID, and passport beforehand.'
    ],
    faqsBn: [
      {
        q: 'এখন কি শিক্ষা বোর্ড ও পররাষ্ট্র মন্ত্রণালয়ের সত্যায়নের জন্য সরাসরি লাইনে দাঁড়াতে হয়?',
        a: 'mygov.bd-এর অনলাইন অ্যাপোস্টিল (Apostille) সেবার মাধ্যমে অধিকাংশ সনদ যাচাই ও সত্যায়ন ডিজিটালভাবে আবেদন করা যায়।'
      }
    ],
    faqsEn: [
      {
        q: 'Can MOFA academic attestation be requested online?',
        a: 'Yes, Bangladesh has digitized Apostille & MOFA attestation applications through the mygov.bd portal.'
      }
    ],
    lastVerifiedAt: '2026-12-07T09:30:00Z',
    isPublished: true
  }
];
