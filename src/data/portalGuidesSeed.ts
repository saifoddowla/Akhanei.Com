/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 4 Seed Data: Knowledge & Evergreen Guides
 * Authentic, practical bilingual (bn/en) guides linked with Akhanei.Com Smart Tools, Calculators & BD Services.
 */

import type { PortalGuide } from '../types/portal';

export const INITIAL_PORTAL_GUIDES: Omit<PortalGuide, 'createdAt'>[] = [
  {
    id: 'guide_01',
    slug: 'freelancing-remittance-25-percent-guide',
    titleBn: 'বাংলাদেশে ফ্রিল্যান্সিং আয়, Payoneer/Wise ও ২.৫% রেমিট্যান্স প্রণোদনা গাইড',
    titleEn: 'Bangladesh Freelancer Income, Payoneer/Wise Transfers & 2.5% Remittance Incentive Guide',
    excerptBn:
      'বৈধ ব্যাংকিং চ্যানেল বা অনুমোদিত MFS-এর মাধ্যমে ফ্রিল্যান্সিং ডলার দেশে আনলে কীভাবে ২.৫% নগদ প্রণোদনা ও আয়কর সুবিধা পাবেন তার সম্পূর্ণ গাইড।',
    excerptEn:
      'Practical guide on bringing freelance USD earnings to Bangladesh legally through banks or authorized MFS channels to receive the 2.5% remittance incentive.',
    category: 'freelancing_income',
    authorNameBn: 'এখানেই ফাইন্যান্স ও ফ্রিল্যান্সিং ডেস্ক',
    authorNameEn: 'Akhanei.Com Finance & Freelance Desk',
    coverImage: '/assets/images/freelance_upwork_guide_1794989790898.jpg',
    readMinutes: 7,
    isFeatured: true,
    isEvergreen: true,
    tagsBn: ['ফ্রিল্যান্সিং', 'রেমিট্যান্স প্রণোদনা', 'Payoneer', 'ফ্রিল্যান্সার আয়'],
    tagsEn: ['Freelancing', '2.5% Incentive', 'Payoneer', 'Remittance'],
    keyTakeawaysBn: [
      'সরাসরি বিদেশি ব্যাংক বা অনুমোদিত ওয়ার ট্রান্সফার / MFS রেমিট্যান্স রুটে ২.৫% সরকারি প্রণোদনা পাওয়া যায় (নীতিমালা অনুযায়ী)।',
      'ফ্রিল্যান্সার হিসেবে ব্যাংকে বাৎসরিক ইনওয়ার্ড রেমিট্যান্স সার্টিফিকেট (PRC / Inward Remittance Certificate) সংরক্ষণ করা জরুরি।',
      'টাকা উত্তোলনের আগে মুদ্রা বিনিময় হার ও প্ল্যাটফর্ম ফি মিলিয়ে নেট ইনকাম হিসাব করুন।'
    ],
    keyTakeawaysEn: [
      'Legal inward remittance through Bangladeshi banks or authorized MFS remittance partners qualifies for the 2.5% cash incentive as per current policy.',
      'Always collect and archive your bank Inward Remittance Certificate / PRC for tax filing and proof of income.',
      'Compare exchange rates, transfer fees, and net BDT payout before converting USD.'
    ],
    sectionsBn: [
      {
        heading: '১. বৈধ চ্যানেলে ফ্রিল্যান্সিং আয় আনার নিয়ম',
        body: 'বাংলাদেশ ব্যাংকের নির্দেশনা অনুযায়ী অনুমোদিত ব্যাংক অ্যাকাউন্ট (যেমন BRAC, City, Islami Bank, Dutch-Bangla, EBL) অথবা বৈধ রেমিট্যান্স অংশীদার (bKash Payoneer রেমিট্যান্স ইত্যাদি) ব্যবহার করলে লেনদেন সম্পূর্ণ নিরাপদ ও ট্র্যাকযোগ্য থাকে।',
        bullets: [
          'নিজের নামে NID-ভেরিফায়েড ব্যাংক অ্যাকাউন্ট ব্যবহার করুন।',
          'ফ্রিল্যান্সিং মার্কেটপ্লেস বা ক্লায়েন্ট ইনভয়েস সংরক্ষণ করুন।',
          'অনুমোদিত ERQ অ্যাকাউন্ট বা রেমিট্যান্স চ্যানেল যাচাই করে নিন।'
        ]
      },
      {
        heading: '২. ২.৫% নগদ প্রণোদনা কখন ও কীভাবে পাওয়া যায়',
        body: 'রেমিট্যান্স প্রকৃত অর্থে বৈদেশিক মুদ্রা হিসেবে বিদেশি প্রেরক ব্যাংক বা বৈধ এক্সচেঞ্জ হাউসের মাধ্যমে বাংলাদেশে এলে সংশ্লিষ্ট ব্যাংক প্রণোদনার ২.৫% অংশ আলাদাভাবে বা মোট অর্থের সাথে জমা করে। সাধারণ স্থানীয় P2P বা অনানুষ্ঠানিক চ্যানেলে কোনো প্রণোদনা পাওয়া যায় না।',
        bullets: [
          'লক্ষ্য রাখুন যেন ট্রান্সফারটি "Remittance / Export of Software & IT Services" হিসেবে চিহ্নিত হয়।',
          'বড় অংকের আয়ে ব্যাংক ইনভয়েস বা ফ্রিল্যান্সার আইডি চাইতে পারে।'
        ]
      },
      {
        heading: '৩. নেট আয় ও কর-রিটার্ন প্রস্তুতি',
        body: 'মাসিক বা বাৎসরিক মোট ডলার আয়ের পর Payoneer/Wise ফি এবং বৈদেশিক মুদ্রা রূপান্তর হার বাদ দিয়ে আসল টাকায় কত পাচ্ছেন তা নিয়মিত হিসাব রাখুন। আয়কর রিটার্নে সঠিক পরিমাণ ও ব্যাংক সার্টিফিকেট সংযুক্ত থাকলে ভবিষ্যতে গাড়ি, ফ্ল্যাট বা ভিসা প্রক্রিয়ায় সহজ প্রমাণ পাওয়া যায়।'
      }
    ],
    sectionsEn: [
      {
        heading: '1. Legal Channels for Receiving Freelance Income',
        body: 'Receiving international client payments through a verified Bangladeshi bank account or authorized remittance channels ensures compliance, auditability, and eligibility for banking benefits.',
        bullets: [
          'Keep your NID, TIN, and bank account details matched consistently.',
          'Save client contracts, Upwork/Fiverr payout statements, and bank credit advices.',
          'Check whether an Export Retention Quota (ERQ) account suits your USD expenses.'
        ]
      },
      {
        heading: '2. How the 2.5% Remittance Incentive Works',
        body: 'When funds arrive as legitimate inward foreign remittance via banking channels or licensed remittance partners, the receiving bank credits the applicable 2.5% incentive alongside or shortly after settlement. Informal channels do not qualify.',
        bullets: [
          'Verify remittance purpose code as IT / Software Services or Wage Remittance as applicable.',
          'Respond promptly if your bank requests supporting freelance invoices for higher amounts.'
        ]
      },
      {
        heading: '3. Calculating True Take-Home Pay & Tax Records',
        body: 'Track marketplace commissions, payment gateway withdrawal fees, and live USD-to-BDT exchange spreads together. Keep annual bank Inward Remittance Certificates safely for your e-Return filing.'
      }
    ],
    faqsBn: [
      {
        q: 'bKash দিয়ে Payoneer থেকে টাকা আনলে কি ২.৫% প্রণোদনা পাওয়া যায়?',
        a: 'অনুমোদিত রেমিট্যান্স রুট হিসেবে চালু থাকা অংশীদার চ্যানেলে নীতিমালা ও প্রযোজ্য ফি সাপেক্ষে প্রণোদনা প্রযোজ্য হয়; লেনদেনের আগে বর্তমান bKash ও Payoneer চার্জ যাচাই করুন।'
      },
      {
        q: 'ফ্রিল্যান্সারদের কি e-TIN থাকা বাধ্যতামূলক?',
        a: 'করযোগ্য আয় থাকলে বা নির্দিষ্ট আর্থিক সেবা, ব্যাংক ঋণ ও ভিসা সংক্রান্ত কাজে e-TIN ও আয়কর রিটার্ন থাকা অত্যন্ত উপকারী এবং আইনগতভাবে প্রয়োজনীয়।'
      }
    ],
    faqsEn: [
      {
        q: 'Do all Payoneer withdrawals qualify automatically for 2.5%?',
        a: 'Only remittances routed through eligible inward foreign remittance channels qualify under Bangladesh Bank rules. Check with your receiving bank whether your withdrawal route carries an inward remittance purpose code.'
      },
      {
        q: 'Should freelancers keep an e-TIN and file annual returns?',
        a: 'Yes, maintaining an e-TIN and filing annual e-Returns with bank remittance certificates builds clean financial documentation.'
      }
    ],
    relatedToolSlugs: ['remittance-calculator', 'freelancer-income-calculator', 'currency-converter'],
    lastUpdatedAt: '2026-12-05T10:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_02',
    slug: 'bkash-nagad-rocket-scam-protection',
    titleBn: 'bKash, Nagad ও Rocket ব্যবহারে প্রতারণা প্রতিরোধ: নিরাপত্তা চেকলিস্ট',
    titleEn: 'bKash, Nagad & Rocket Fraud Prevention: Complete Safety Checklist',
    excerptBn:
      'OTP শেয়ার, ভুয়া কাস্টমার কেয়ার কল, ভুল টাকা ফেরত এবং স্ক্রিনশট জালিয়াতি থেকে আপনার মোবাইল ওয়ালেট নিরাপদ রাখার কার্যকর উপায়।',
    excerptEn:
      'Learn how to guard your mobile wallet against fake customer support calls, OTP phishing, spoofed SMS alerts, and wrong-transfer social engineering.',
    category: 'digital_safety',
    authorNameBn: 'এখানেই সাইবার সচেতনতা ডেস্ক',
    authorNameEn: 'Akhanei.Com Digital Safety Desk',
    coverImage: '/assets/images/black_wallet_bank_cards_1794989946142.jpg',
    readMinutes: 5,
    isFeatured: true,
    isEvergreen: true,
    tagsBn: ['MFS নিরাপত্তা', 'bKash', 'Nagad', 'সাইবার সচেতনতা'],
    tagsEn: ['MFS Safety', 'OTP Protection', 'bKash', 'Scam Prevention'],
    keyTakeawaysBn: [
      'কখনোই পিন (PIN) বা ৬ সংখ্যার OTP কোড কাউকে বলবেন না—বৈধ কোনো কোম্পানি কল করে পিন চায় না।',
      'অ্যাপে লগইন করে আসল ব্যালেন্স না দেখে শুধু SMS দেখে পণ্য হস্তান্তর করবেন না।',
      'ভুল নম্বরে টাকা গেলে প্রতারকের কথায় সরাসরি Send Money না করে অফিসিয়াল হেল্পলাইনে রিপোর্ট করুন।'
    ],
    keyTakeawaysEn: [
      'Never share your PIN or one-time OTP with anyone—official support staff never ask for them.',
      'Always verify incoming payments inside the official mobile app balance, not solely by SMS text.',
      'Report accidental transfers or fraud attempts directly through official MFS helplines.'
    ],
    sectionsBn: [
      {
        heading: '১. সবচেয়ে প্রচলিত ৪টি MFS প্রতারণার কৌশল',
        body: 'বাংলাদেশে বেশিরভাগ মোবাইল ব্যাংকিং প্রতারণা প্রযুক্তিগত হ্যাকিং নয়, বরং সামাজিক কৌশল (Social Engineering) ব্যবহার করে করা হয়।',
        bullets: [
          'ভুয়া কাস্টমার কেয়ার কল: অ্যাকাউন্ট ব্লক বা পুরস্কারের ভয় দেখিয়ে OTP চাওয়া।',
          'ভুল টাকা আসার নাটক: সাধারণ টেক্সট মেসেজকে bKash/Nagad-এর আসল মেসেজ সাজিয়ে টাকা ফেরত চাওয়া।',
          'অনলাইন কেনাকাটায় অগ্রিম প্রতারণা: অচেনা পেজে যাচাই ছাড়া সম্পূর্ণ পেমেন্ট চাওয়া।',
          'সিম ক্লোনিং বা NID-সিমের অবৈধ পরিবর্তন।'
        ]
      },
      {
        heading: '২. তাৎক্ষণিক নিরাপত্তা ও সুরক্ষা পদক্ষেপ',
        body: 'প্রতিটি লেনদেনের আগে মাত্র ১০ সেকেন্ড যাচাই করলে ৯৯% প্রতারণা এড়ানো সম্ভব। আপনার সিম কার্ডটি যেন নিজের NID দিয়ে বায়োমেট্রিক নিবন্ধিত থাকে তা নিশ্চিত করুন।',
        bullets: [
          'অফিসিয়াল হেল্পলাইন: বিকাশ ১৬২৪৭, নগদ ১৬১৬৭, রকেট ১৬২১৬।',
          'সন্দেহজনক নম্বর ও মেসেজ ব্লক করে পুলিশ সাইবার সাপোর্ট বা 999-এ জানান।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Four Most Common MFS Scam Tactics',
        body: 'Nearly all mobile financial fraud relies on urgency, impersonation, or spoofed SMS messages rather than technical vulnerabilities.',
        bullets: [
          'Fake Support Calls claiming your account is suspended and requesting your PIN or OTP.',
          'Spoofed SMS Alerts mimicking official sender IDs to claim a "mistaken" transfer.',
          'Unverified Social Commerce Pre-payment traps without buyer verification.',
          'SIM swap or unauthorized SIM replacement risks.'
        ]
      },
      {
        heading: '2. Immediate Protection Habits',
        body: 'Spend ten seconds verifying every transfer inside the official app. Keep your mobile SIM registered strictly under your own NID biometric record.',
        bullets: [
          'Official helplines: bKash 16247, Nagad 16167, Rocket 16216.',
          'Report fraud attempts promptly to your MFS provider and local law enforcement (999).'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'ভুলবশত আমার অ্যাকাউন্ট থেকে অন্য নম্বরে টাকা চলে গেলে কী করব?',
        a: 'তাৎক্ষণিকভাবে লেনদেনের TrxID সহ সংশ্লিষ্ট MFS হেল্পলাইনে যোগাযোগ করুন এবং প্রয়োজনে নিকটস্থ থানায় সাধারণ ডায়েরি (GD) করুন।'
      }
    ],
    faqsEn: [
      {
        q: 'What should I do if I sent money to the wrong MFS number?',
        a: 'Contact your MFS provider helpline immediately with the Transaction ID and timestamp, and file a GD at your local police station if recovery assistance is required.'
      }
    ],
    relatedToolSlugs: ['password-strength-checker', 'bkash-nagad-rocket-mfs-guide'],
    lastUpdatedAt: '2026-12-04T09:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_03',
    slug: 'bangladesh-vat-and-etin-beginners-guide',
    titleBn: 'বাংলাদেশ ভ্যাট (VAT), ইনপুট-আউটপুট হিসাব ও e-TIN/e-Return সহজ গাইড',
    titleEn: 'Bangladesh VAT, Inclusive/Exclusive Pricing & e-TIN / e-Return Beginner Guide',
    excerptBn:
      'ব্যবসায়ী ও ব্যক্তিগত করদাতাদের জন্য ১৫% স্ট্যান্ডার্ড ভ্যাট, ভ্যাট-সহ/ছাড়া মূল্য নির্ণয় এবং অনলাইন ই-টিন ও ই-রিটার্ন দাখিলের মৌলিক ধারণা।',
    excerptEn:
      'Understand standard 15% VAT vs reduced rates, VAT-inclusive vs exclusive calculations, and key essentials of e-TIN & e-Return filing in Bangladesh.',
    category: 'tax_finance',
    authorNameBn: 'এখানেই ট্যাক্স ও ব্যবসা রিসার্চ টিম',
    authorNameEn: 'Akhanei.Com Tax & Business Desk',
    coverImage: '/assets/images/vat_tax_excel_suite_1794989787612.jpg',
    readMinutes: 6,
    isFeatured: true,
    isEvergreen: true,
    tagsBn: ['ভ্যাট হিসাব', 'আয়কর', 'e-TIN', 'NBR'],
    tagsEn: ['VAT Bangladesh', 'Income Tax', 'e-TIN', 'e-Return'],
    keyTakeawaysBn: [
      'ভ্যাট-ছাড়া (Exclusive) দামে ভ্যাট যোগ হয়: Base × (Rate / 100)। ভ্যাট-সহ (Inclusive) দামে মূল দাম বের করতে Gross / (1 + Rate/100) সূত্র লাগে।',
      'e-TIN তৈরি সম্পূর্ণ ফ্রি এবং ঘরে বসে NBR পোর্টাল থেকে ডাউনলোড করা যায়।',
      'কর-রিটার্ন ও চূড়ান্ত ভ্যাট দাখিলের আগে সর্বদা সর্বশেষ অর্থবছরের NBR গেজেট বা সার্টিফাইড ITP/CA-এর পরামর্শ নিন।'
    ],
    keyTakeawaysEn: [
      'Exclusive VAT adds Rate% on top of base price, whereas Inclusive VAT requires dividing by (1 + Rate/100) to extract the base amount.',
      'e-TIN registration is completely free via the official NBR portal.',
      'Always confirm current fiscal-year slab changes or SRO exemptions on official NBR portals or with a certified tax advisor.'
    ],
    sectionsBn: [
      {
        heading: '১. ভ্যাট-সহ (Inclusive) ও ভ্যাট-ছাড়া (Exclusive) হিসাবের পার্থক্য',
        body: 'অনেক দোকান বা ই-কমার্স ব্যবসায়ী পণ্যের মূল্যে ভ্যাট অন্তর্ভুক্ত নাকি আলাদা তা বুঝতে ভুল করেন। ১,০০০ টাকা মূল্যের পণ্যে ১৫% Exclusive ভ্যাট হলে মোট বিল ১,১৫০ টাকা। কিন্তু ১,০০০ টাকার মধ্যেই যদি ১৫% ভ্যাট অন্তর্ভুক্ত থাকে, তবে প্রকৃত পণ্যমূল্য ৮৬৯.৫৭ টাকা এবং ভ্যাট ১৩০.৪৩ টাকা।',
        bullets: [
          'Exclusive VAT: ভ্যাট = মূল দাম × (হার ÷ ১০০)।',
          'Inclusive VAT: মূল দাম = মোট দাম ÷ (১ + হার ÷ ১০০)।'
        ]
      },
      {
        heading: '২. e-TIN ও অনলাইন e-Return কেন রাখবেন',
        body: 'ব্যাংক ঋণ, ক্রেডিট কার্ড, সঞ্চয়পত্র (নির্দিষ্ট সীমার উপরে), ট্রেড লাইসেন্স ও জমি-ফ্ল্যাট নিবন্ধনসহ একাধিক নাগরিক ও ব্যবসায়িক কাজে PSR (Proof of Submission of Return) এবং e-TIN বাধ্যতামূলক হয়ে উঠছে।',
        bullets: [
          'শূন্য-আয় বা করমুক্ত সীমার নিচে থাকলেও অনলাইনে সহজেই জিরো/নন-ট্যাক্স রিটার্ন জমা দেওয়া যায়।',
          'আয়কর ক্যালকুলেটর দিয়ে আগে আনুমানিক কর ও বিনিয়োগ রেয়াত দেখে নিন।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. VAT-Exclusive vs. VAT-Inclusive Formulas',
        body: 'When pricing products or services in Bangladesh, separating base revenue from collected VAT is critical. Adding 15% onto BDT 1,000 yields BDT 1,150, while extracting 15% from an inclusive BDT 1,000 bill gives a base of BDT 869.57 and VAT of BDT 130.43.',
        bullets: [
          'Exclusive formula: VAT = Base × (Rate / 100).',
          'Inclusive formula: Base = Total / (1 + Rate / 100).'
        ]
      },
      {
        heading: '2. Why e-TIN & Annual e-Return Matter',
        body: 'Proof of Submission of Return (PSR) and e-TIN are required across bank credit facilities, business licenses, property registrations, and savings instruments above regulatory thresholds.',
        bullets: [
          'Even if taxable income falls below the exemption threshold, filing online generates your PSR acknowledgement cleanly.',
          'Use our interactive calculators to preview slabs before preparing official returns.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'এখানেই ক্যালকুলেটরের ফলাফল কি অফিসিয়াল ট্যাক্স সার্টিফিকেট?',
        a: 'না, আমাদের ভ্যাট ও আয়কর ক্যালকুলেটর শুধুমাত্র তথ্যগত ও আনুমানিক হিসাবের জন্য। চূড়ান্ত রিটার্ন দাখিলে NBR পোর্টাল বা কর পরামর্শকের যাচাই আবশ্যক।'
      }
    ],
    faqsEn: [
      {
        q: 'Does Akhanei.Com calculator output replace official NBR filing?',
        a: 'No. Our calculators provide transparent informational estimates only; always verify and file through official NBR systems or a licensed tax practitioner.'
      }
    ],
    relatedToolSlugs: ['vat-calculator', 'tax-calculator', 'etin-and-ereturn-nbr'],
    lastUpdatedAt: '2026-12-04T14:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_04',
    slug: 'fcommerce-to-ecommerce-launch-bangladesh',
    titleBn: 'এফ-কমার্স (F-Commerce) থেকে নিজস্ব ই-কমার্স ওয়েবসাইটে রূপান্তরের ধাপ',
    titleEn: 'Scaling from Facebook F-Commerce to an Independent E-Commerce Store in Bangladesh',
    excerptBn:
      'শুধু ফেসবুক পেজের ওপর নির্ভর না করে নিজস্ব ওয়েবসাইট, কুরিয়ার ইন্টিগ্রেশন, রিটার্ন ম্যানেজমেন্ট ও বিশ্বাসযোগ্য ব্র্যান্ডিং গড়ার বাস্তব রোডম্যাপ।',
    excerptEn:
      'A practical roadmap for Bangladeshi online sellers moving beyond Facebook inbox sales to automated checkout, courier tracking, and repeat customer retention.',
    category: 'online_business',
    authorNameBn: 'এখানেই ই-কমার্স স্ট্র্যাটেজি ডেস্ক',
    authorNameEn: 'Akhanei.Com E-Commerce Strategy Desk',
    coverImage: '/assets/images/fcommerce_ai_prompt_pack_1794989793171.jpg',
    readMinutes: 6,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['এফ-কমার্স', 'ই-কমার্স', 'অনলাইন ব্যবসা', 'ডেলিভারি'],
    tagsEn: ['F-Commerce', 'E-Commerce BD', 'Online Business', 'Branding'],
    keyTakeawaysBn: [
      'ক্রেতাকে বারবার মেসেঞ্জারে দাম জিজ্ঞাসা করার বদলে স্বচ্ছ প্রাইস, সাইজ চার্ট ও ওয়েবসাইট চেকআউট দিলে কনভার্সন বাড়ে।',
      'ক্যাশ অন ডেলিভারি (COD) রিটার্ন হার ১৫% কমে আনতে অর্ডার কনফার্মেশন কল ও স্পষ্ট রিটার্ন নীতি রাখুন।',
      'Google Search ও Organic ভিজিটর পেতে বাংলা ও ইংরেজিতে পণ্যের সঠিক বিবরণ লিখুন।'
    ],
    keyTakeawaysEn: [
      'Transparent pricing, clear specs, and fast web checkout eliminate manual Messenger bottlenecks.',
      'Lower Cash-on-Delivery (COD) return losses by confirming orders cleanly and stating return rules upfront.',
      'Structured bilingual product pages attract long-term Google Search traffic without constant ad spend.'
    ],
    sectionsBn: [
      {
        heading: '১. শুধু ফেসবুক অ্যালগরিদমের ওপর নির্ভরতার ঝুঁকি',
        body: 'ফেসবুক পেজের অর্গানিক রিচ কমে গেলে বা বিজ্ঞাপন অ্যাকাউন্ট সীমিত হলে পুরো বিক্রি থেমে যেতে পারে। নিজস্ব ডোমেইন, ওয়েবসাইট ও যাচাইকৃত মার্কেটপ্লেস প্রোফাইল আপনার ব্যবসায় স্থায়ী সম্পদ তৈরি করে।',
        bullets: [
          'ক্রেতার মোবাইল নম্বর ও ইমেইল সম্মতি নিয়ে CRM বা ইনভয়েস লিস্ট তৈরি করুন।',
          'Akhanei.Com ব্যবসা ডিরেক্টরি ও মার্কেটপ্লেসে পণ্য তালিকাভুক্ত করে বাড়তি ক্রেতা পান।'
        ]
      },
      {
        heading: '২. সঠিক পণ্যের মূল্য ও প্রফিট মার্জিন নির্ধারণ',
        body: 'পাইকারি ক্রয়মূল্যের সাথে প্যাকেজিং, অ্যাড কস্ট (প্রতি অর্ডারে ROAS/CPA), কুরিয়ার ও রিটার্ন ঝুঁকি যোগ না করলে লাভের বদলে লোকসান হতে পারে।',
        bullets: [
          'পণ্য প্রাইসিং সেট করার আগে আমাদের প্রফিট মার্জিন ক্যালকুলেটর ব্যবহার করুন।',
          'ডেলিভারি চার্জ ঢাকা ও ঢাকার বাইরে স্পষ্টভাবে উল্লেখ করুন।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Why Relying Solely on Social Algorithms Is Risky',
        body: 'When ad accounts pause or organic reach drops, social-only pages lose momentum overnight. Combining social marketing with your own store and verified portal listings builds durable brand equity.',
        bullets: [
          'Maintain clean order invoices and repeat-buyer lists.',
          'List verified products across multi-channel directories to diversify discovery.'
        ]
      },
      {
        heading: '2. Unit Economics: Factoring Ads, Packaging & COD Returns',
        body: 'True net margin equals selling price minus COGS, ad spend per order, packaging, payment gateway fee, and expected return losses.',
        bullets: [
          'Model margins with the Akhanei.Com Profit Margin Calculator before discounting.',
          'Publish transparent inside-Dhaka and outside-Dhaka courier rates.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'নতুন উদ্যোক্তা হিসেবে শুরুতে কত বাজেট লাগতে পারে?',
        a: 'ছোট ক্যাটালগ দিয়ে শুরু করলে প্রথমে ডোমেইন/হোস্টিং বা মার্কেটপ্লেস লিস্টিং এবং পরীক্ষামূলক মার্কেটিং বাজেট দিয়েই নিরাপদে শুরু করা যায়।'
      }
    ],
    faqsEn: [
      {
        q: 'Can small sellers start without expensive custom development?',
        a: 'Yes. Starting with verified marketplace catalogs alongside lightweight e-commerce pages keeps upfront fixed costs low.'
      }
    ],
    relatedToolSlugs: ['profit-margin-calculator', 'image-compressor', 'rjsc-trade-license-business'],
    lastUpdatedAt: '2026-12-03T11:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_05',
    slug: 'pdf-image-optimization-for-bd-gov-portals',
    titleBn: 'সরকারি চাকরি, পাসপোর্ট ও ভর্তির ফরমে ছবি ও PDF নির্দিষ্ট KB-তে কমানোর উপায়',
    titleEn: 'How to Resize Photos (300×300 / 300×80) & Compress PDFs Under Exact KB Limits',
    excerptBn:
      'Teletalk, BCS, বিশ্ববিদ্যালয় ভর্তি ও সরকারি পোর্টালে ছবি ও সিগনেচার ৩০০×৩০০ বা ৩০০×৮০ পিক্সেলে রিসাইজ এবং পিডিএফ ফাইলের সাইজ কমানোর প্রাইভেট পদ্ধতি।',
    excerptEn:
      'Step-by-step guide to resizing applicant photos (300x300px), signatures (300x80px), and merging/compressing PDFs locally inside your browser with zero file upload.',
    category: 'tech_tutorials',
    authorNameBn: 'এখানেই টেক ইউটিলিটি টিম',
    authorNameEn: 'Akhanei.Com Tech Utilities Desk',
    coverImage: '/assets/images/blue_certificate_document_file_1794989946501.jpg',
    readMinutes: 4,
    isFeatured: true,
    isEvergreen: true,
    tagsBn: ['ইমেজ রিসাইজ', 'PDF মার্জ', 'Teletalk 300x300', 'চাকরির আবেদন'],
    tagsEn: ['Image Resizer', 'PDF Merge', 'Teletalk Photo', 'File Privacy'],
    keyTakeawaysBn: [
      'টেলিটক ও বেশিরভাগ সরকারি ফরমে পাসপোর্ট ছবি ৩০০×৩০০ পিক্সেল (<= ১০০ KB) এবং স্বাক্ষর ৩০০×৮০ পিক্সেল (<= ৬০ KB) লাগে।',
      'ব্যক্তিগত সার্টিফিকেট বা NID অপরিচিত অনলাইন সার্ভারে আপলোড না করে ব্রাউজার-ভিত্তিক লোকাল টুলস ব্যবহার করুন।',
      'একাধিক কাগজপত্র এক পিডিএফ ফাইলে যুক্ত করতে PDF Merge এবং অপ্রয়োজনীয় পাতা বাদ দিতে PDF Split ব্যবহার করুন।'
    ],
    keyTakeawaysEn: [
      'Standard Teletalk and govt job portals require 300x300 px photos (<=100 KB) and 300x80 px signatures (<=60 KB).',
      'Process sensitive NID cards and academic certificates locally in your browser rather than uploading them to unknown servers.',
      'Combine scans with PDF Merge or extract specific pages with PDF Split in seconds.'
    ],
    sectionsBn: [
      {
        heading: '১. ছবি ও স্বাক্ষরের সঠিক পিক্সেল ও KB সীমা',
        body: 'ভুল মাপের ছবি বা অতিরিক্ত বড় ফাইলের কারণে অনেক সময় আবেদন ফরম সাবমিট করা যায় না। Akhanei.Com ইমেজ রিসাইজার ও কম্প্রেসর সরাসরি আপনার ডিভাইসে পিক্সেল এবং কোয়ালিটি নিয়ন্ত্রণ করে।',
        bullets: [
          'ছবি: 300 × 300 px, JPG/WebP, < 100 KB।',
          'স্বাক্ষর: 300 × 80 px, পরিষ্কার সাদা ব্যাকগ্রাউন্ড, < 60 KB।',
          'সার্টিফিকেট: Image to PDF ব্যবহার করে পরিষ্কার A4 পিডিএফ তৈরি করুন।'
        ]
      },
      {
        heading: '২. ব্রাউজার প্রাইভেসি কেন জরুরি',
        body: 'আপনার জাতীয় পরিচয়পত্র, পাসপোর্ট স্ক্যান বা একাডেমিক ট্রান্সক্রিপ্ট অত্যন্ত সংবেদনশীল দলিল। Akhanei.Com-এর সকল ইমেজ ও পিডিএফ টুল সম্পূর্ণভাবে আপনার নিজের ব্রাউজারের মেমোরিতে কাজ করে।'
      }
    ],
    sectionsEn: [
      {
        heading: '1. Common Portal Dimensions & File Size Caps',
        body: 'Application portals strictly validate pixel width, height, and kilobyte thresholds before accepting submissions.',
        bullets: [
          'Applicant photo: 300 × 300 px JPG under 100 KB.',
          'Signature scan: 300 × 80 px clean white background under 60 KB.',
          'Multi-page proof: Combine scans into a single PDF via Image to PDF.'
        ]
      },
      {
        heading: '2. Zero-Upload Browser Processing',
        body: 'Sensitive identity cards and certificates should never leave your computer unnecessarily. All Akhanei.Com file tools execute strictly in client-side browser memory.'
      }
    ],
    faqsBn: [
      {
        q: 'ইমেজ কম্প্রেস করলে কি ছবির স্পষ্টতা নষ্ট হবে?',
        a: 'মাঝারি কোয়ালিটি (৭৫%–৮৫%) রাখলে টেক্সট ও মুখাবয়ব স্পষ্ট থাকে এবং ফাইলের সাইজ উল্লেখযোগ্যভাবে কমে যায়।'
      }
    ],
    faqsEn: [
      {
        q: 'Will compressing an image blur document text?',
        a: 'Using balanced quality (75%–85%) significantly reduces kilobytes while keeping printed text and portraits crisp.'
      }
    ],
    relatedToolSlugs: ['image-resizer', 'image-compressor', 'image-to-pdf', 'pdf-merge'],
    lastUpdatedAt: '2026-12-05T08:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_06',
    slug: 'ai-prompts-for-bangla-business-writing',
    titleBn: 'বাংলা কনটেন্ট, প্রোডাক্ট ডেসক্রিপশন ও এক্সেলের কাজে AI ব্যবহারের কৌশল',
    titleEn: 'Practical AI Workflows for Bangla Copywriting, Product Descriptions & Excel Tasks',
    excerptBn:
      'ChatGPT, Claude ও Gemini ব্যবহার করে কীভাবে প্রাকৃতিক বাংলায় মার্কেটিং কপি, কাস্টমার রিপ্লাই এবং দ্রুত অফিস ডেটা তৈরি করবেন।',
    excerptEn:
      'Learn structured prompting frameworks to generate natural Bengali product copy, customer service templates, and spreadsheet formulas faster.',
    category: 'tech_tutorials',
    authorNameBn: 'এখানেই এআই ল্যাব ডেস্ক',
    authorNameEn: 'Akhanei.Com AI Lab Desk',
    coverImage: '/assets/images/ai_coding_automation_pack_1794989791559.jpg',
    readMinutes: 5,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['AI প্রম্পট', 'বাংলা লেখা', 'ChatGPT', 'অফিস কাজ'],
    tagsEn: ['AI Prompts', 'Bangla AI', 'Productivity', 'Business'],
    keyTakeawaysBn: [
      'AI-কে নির্দিষ্ট ভূমিকা, লক্ষ্য দর্শক ও পণ্যের আসল তথ্য দিলে অনুবাদ-ধর্মী যান্ত্রিক বাংলা এড়ানো যায়।',
      'প্রকাশের আগে সব তথ্য, মূল্য ও বানান মানুষের মাধ্যমে যাচাই করা উচিত।',
      'বিভিন্ন কাজের জন্য ChatGPT, Claude, Gemini ও Canva-এর আলাদা শক্তি কাজে লাগান।'
    ],
    keyTakeawaysEn: [
      'Providing product facts, target buyer context, and tone constraints prevents robotic translated Bengali.',
      'Always human-review numbers, warranties, and claims before publishing AI drafts.',
      'Match tasks to strengths across ChatGPT, Claude, Gemini, and visual tools.'
    ],
    sectionsBn: [
      {
        heading: '১. প্রাকৃতিক বাংলা প্রম্পট কাঠামো',
        body: 'AI-কে শুধু "একটি বিজ্ঞাপন লিখে দাও" না বলে প্রেক্ষাপট দিন: যেমন পণ্য কী, ক্রেতা কারা, দাম কত এবং ডেলিভারি সুবিধা কী।',
        bullets: [
          'ভূমিকা: বাংলাদেশের ই-কমার্স কপিরাইটার হিসেবে লেখো।',
          'ভাষা: সহজ, মার্জিত ও বিশ্বাসযোগ্য চলিত বাংলা ব্যবহার করো।',
          'সীমাবদ্ধতা: অবাস্তব দাবি বা অতিরঞ্জিত বিশেষণ এড়িয়ে চলো।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Clean Prompt Structure for Bilingual Teams',
        body: 'Specify exact audience, product facts, currency in BDT, and natural conversational tone so outputs feel native rather than machine-translated.',
        bullets: [
          'Role: Act as a concise Bangladeshi e-commerce copy editor.',
          'Facts: Include verified specs, BDT price, and courier details.',
          'Guardrail: Avoid exaggerated claims or fabricated discounts.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'কোন AI টুলটি বাংলায় সবচেয়ে ভালো সাহায্য করে?',
        a: 'ChatGPT, Claude এবং Gemini—তিনটিই আধুনিক বাংলা বোঝে ও লিখতে পারে; কাজের ধরন অনুযায়ী আমাদের AI Tools Directory থেকে তুলনা দেখুন।'
      }
    ],
    faqsEn: [
      {
        q: 'Which AI assistant handles Bengali best?',
        a: 'ChatGPT, Claude, and Gemini all offer strong Bengali comprehension and drafting. Compare their strengths in our AI Tools Directory.'
      }
    ],
    relatedToolSlugs: ['word-counter', 'qr-code-generator'],
    lastUpdatedAt: '2026-12-03T16:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_07',
    slug: 'nid-passport-birth-reg-document-checklist',
    titleBn: 'NID, ই-পাসপোর্ট ও জন্ম নিবন্ধন আবেদনের আগে তথ্য মিলিয়ে নেওয়ার গাইড',
    titleEn: 'Matching Names & Dates Across NID, Birth Registration & e-Passport Without Errors',
    excerptBn:
      'ইংরেজি বানানের সামান্য ভুল বা জন্মতারিখের অমিল কীভাবে পাসপোর্ট ও এনআইডি বিলম্ব ঘটায় এবং আবেদনের আগে কী কী মিলিয়ে নেবেন।',
    excerptEn:
      'Prevent costly delays in Bangladesh e-Passport and NID processing by aligning spelling, parents’ names, and dates of birth across all core records.',
    category: 'bd_citizen_howtos',
    authorNameBn: 'এখানেই নাগরিক তথ্য ডেস্ক',
    authorNameEn: 'Akhanei.Com Citizen Info Desk',
    coverImage: '/assets/images/bangladesh_green_passport_1794989945891.jpg',
    readMinutes: 6,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['NID', 'ই-পাসপোর্ট', 'জন্ম নিবন্ধন', 'ডকুমেন্ট'],
    tagsEn: ['NID BD', 'e-Passport', 'BDRIS', 'Documents'],
    keyTakeawaysBn: [
      'নিজের নাম ও বাবা-মায়ের নামের ইংরেজি বানান (Md / Mohammed / Md.) SSC সনদ, NID ও জন্ম নিবন্ধনে হুবহু এক থাকা জরুরি।',
      'ই-পাসপোর্টের তথ্য সরাসরি NID বা BDRIS সার্ভারের সাথে যাচাই হয়—তাই আগে মূল রেকর্ড সংশোধন করে তারপর আবেদন করুন।',
      'একাধিক কাগজ স্ক্যান করে PDF-এ সাজিয়ে রাখলে ভেরিফিকেশনের সময় দ্রুত জমা দেওয়া যায়।'
    ],
    keyTakeawaysEn: [
      'Ensure exact spelling consistency (such as Md vs Mohammad) across SSC certificates, NID, and BDRIS birth records.',
      'e-Passport servers automatically cross-check NID and BDRIS data—fix upstream discrepancies before applying.',
      'Keep clear digital PDF copies of all supporting certificates organized beforehand.'
    ],
    sectionsBn: [
      {
        heading: '১. আবেদন ফরমে সবচেয়ে বেশি যেসব অমিল ধরা পড়ে',
        body: 'Md বনাম Mohammed, হাইফেন বা স্পেস, এবং পিতার নামের সাথে "Late / মৃত" যোগ করার কারণে অনেক আবেদন পেন্ডিং হয়ে থাকে। পিতা-মাতার নাম তাঁদের নিজস্ব NID কার্ড অনুযায়ী হওয়া নিরাপদ।',
        bullets: [
          '১৬ সংখ্যার বা ১৭ সংখ্যার অনলাইন জন্ম নিবন্ধন (BDRIS) আগে ভেরিফাই করুন।',
          'ই-পাসপোর্ট আবেদনের আগে আমাদের বাংলাদেশ ডিজিটাল সেবা ডিরেক্টরি থেকে ডকুমেন্ট চেকলিস্ট টিক দিয়ে নিন।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Common Discrepancies That Delay Applications',
        body: 'Minor spelling differences, missing middle spaces, or parent name mismatches against their own NID records trigger manual verification holds.',
        bullets: [
          'Verify your 17-digit online birth registration status in BDRIS first.',
          'Use the interactive document checklists in our BD Digital Services Directory before visiting an office.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'NID-তে ভুল থাকলে কি আগে পাসপোর্টের আবেদন করা উচিত?',
        a: 'না, আগে NID তথ্য সংশোধন সম্পন্ন করে তারপর ই-পাসপোর্টের আবেদন করলে পুলিশ ও সার্ভার ভেরিফিকেশনে জটিলতা এড়ানো যায়।'
      }
    ],
    faqsEn: [
      {
        q: 'Should I fix NID spelling errors before applying for an e-Passport?',
        a: 'Yes. Resolving NID or BDRIS discrepancies first avoids automated verification rejections during e-Passport enrollment.'
      }
    ],
    relatedToolSlugs: ['nid-smart-card-services', 'e-passport-application-bd', 'birth-registration-bdris'],
    lastUpdatedAt: '2026-12-04T12:30:00Z',
    isPublished: true
  },
  {
    id: 'guide_08',
    slug: 'two-factor-authentication-password-hygiene',
    titleBn: 'জিমেইল, ফেসবুক ও অনলাইন অ্যাকাউন্ট সুরক্ষায় শক্তিশালী পাসওয়ার্ড ও 2FA গাইড',
    titleEn: 'Securing Gmail, Facebook & Business Accounts with Strong Passwords and 2FA',
    excerptBn:
      'একই পাসওয়ার্ড বারবার ব্যবহারের ঝুঁকি, পাসফ্রেজ তৈরি, Authenticator অ্যাপ ও রিকভারি কোড সংরক্ষণের সহজ নির্দেশিকা।',
    excerptEn:
      'Eliminate account hijack risks using unique passphrases, authenticator-based Two-Factor Authentication, and offline backup codes.',
    category: 'digital_safety',
    authorNameBn: 'এখানেই সাইবার সচেতনতা ডেস্ক',
    authorNameEn: 'Akhanei.Com Digital Safety Desk',
    coverImage: '/assets/images/smart_wifi_doorlock_kit_1794989791137.jpg',
    readMinutes: 5,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['পাসওয়ার্ড', '2FA', 'অ্যাকাউন্ট নিরাপত্তা', 'সাইবার সুরক্ষা'],
    tagsEn: ['Password Hygiene', '2FA', 'Account Security', 'Privacy'],
    keyTakeawaysBn: [
      'প্রতিটি গুরুত্বপূর্ণ অ্যাকাউন্টের (ইমেইল, ব্যাংকিং, ফেসবুক) জন্য আলাদা ও অন্তত ১২–১৬ অক্ষরের পাসওয়ার্ড রাখুন।',
      'শুধু SMS OTP-এর বদলে Authenticator App (Google/Microsoft Authenticator) বা Passkey চালু করা বেশি নিরাপদ।',
      'অ্যাকাউন্টের ব্যাকআপ রিকভারি কোডগুলো নিরাপদ অফলাইন জায়গায় লিখে রাখুন।'
    ],
    keyTakeawaysEn: [
      'Use unique 12–16+ character passphrases for primary email, banking, and social business accounts.',
      'Prefer Authenticator App codes or Passkeys over SMS-only 2FA whenever supported.',
      'Store printed or offline backup recovery codes securely in case your phone is lost.'
    ],
    sectionsBn: [
      {
        heading: '১. দুর্বল পাসওয়ার্ড বনাম নিরাপদ পাসফ্রেজ',
        body: 'ফোন নম্বর, জন্মতারিখ বা "123456" কয়েক সেকেন্ডেই অনুমান করা সম্ভব। তার বদলে এলোমেলো বড় হাতের, ছোট হাতের অক্ষর, সংখ্যা ও চিহ্ন মিলিয়ে শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।',
        bullets: [
          'Akhanei.Com পাসওয়ার্ড স্ট্রেংথ চেকার ও জেনারেটর ব্রাউজারের ভেতরেই নিরাপদে শক্তিশালী পাসওয়ার্ড তৈরি করে দেয়।',
          'কখনোই পাসওয়ার্ড স্ক্রিনশট বা চ্যাটে সেভ করে রাখবেন না।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Moving from Guessable Passwords to High-Entropy Passphrases',
        body: 'Dates of birth, phone numbers, and repeated passwords are the leading cause of credential stuffing attacks.',
        bullets: [
          'Generate and audit passwords privately in your browser with Akhanei.Com Password Generator.',
          'Review active logged-in sessions in Google & Meta security settings every few months.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'অনলাইন পাসওয়ার্ড জেনারেটর ব্যবহার করা কি নিরাপদ?',
        a: 'Akhanei.Com-এর পাসওয়ার্ড টুলস সম্পূর্ণ আপনার ব্রাউজারে (Web Crypto API) চলে এবং কোনো পাসওয়ার্ড সার্ভারে পাঠানো হয় না।'
      }
    ],
    faqsEn: [
      {
        q: 'Is Akhanei.Com password generator private?',
        a: 'Yes—it runs locally in your browser using standard Web Crypto randomness without transmitting generated strings anywhere.'
      }
    ],
    relatedToolSlugs: ['password-strength-checker'],
    lastUpdatedAt: '2026-12-02T10:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_09',
    slug: 'dropshipping-reselling-margin-pricing-bd',
    titleBn: 'বাংলাদেশে রিসেলিং ও ড্রপশিপিং ব্যবসায় সঠিক দাম ও মুনাফা নির্ণয় গাইড',
    titleEn: 'Pricing Strategy, Delivery Risk & Net Profit Calculation for Dropshipping in Bangladesh',
    excerptBn:
      'পাইকারি সোর্সিং থেকে শুরু করে কুরিয়ার চার্জ, অ্যাড বাজেট ও রিটার্ন পার্সেল সমন্বয় করে বাস্তবসম্মত লাভের হিসাব বের করার নিয়ম।',
    excerptEn:
      'Build resilient reselling pricing models in Bangladesh by accounting for supplier rates, courier fees, COD returns, and marketing costs.',
    category: 'online_business',
    authorNameBn: 'এখানেই ই-কমার্স স্ট্র্যাটেজি ডেস্ক',
    authorNameEn: 'Akhanei.Com E-Commerce Strategy Desk',
    coverImage: '/assets/images/dropshipping_warehouse_boxes_1794510853385.jpg',
    readMinutes: 5,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['ড্রপশিপিং', 'রিসেলিং', 'প্রফিট মার্জিন', 'দাম নির্ধারণ'],
    tagsEn: ['Dropshipping', 'Reselling', 'Profit Margin', 'Pricing'],
    keyTakeawaysBn: [
      'ক্রয়মূল্যের ওপর মার্কআপ (Markup) আর বিক্রয়মূল্যের ওপর মার্জিন (Margin) এক নয়—দুটোর পার্থক্য বোঝা জরুরি।',
      'প্রতি ১০০ অর্ডারে ৫–৮% ডেলিভারি রিটার্ন কস্ট হিসেবে বাফার রাখুন।',
      'নিশ্চিত ও দ্রুত সরবরাহকারী (Verified Supplier) নির্বাচন করলে ক্রেতার আস্থা ও রিপিট অর্ডার বাড়ে।'
    ],
    keyTakeawaysEn: [
      'Markup (over cost) and Margin (share of selling price) are different metrics—price products accordingly.',
      'Include a realistic buffer for COD return shipping on failed deliveries.',
      'Partner only with transparent wholesalers offering real stock visibility and warranty terms.'
    ],
    sectionsBn: [
      {
        heading: '১. মার্কআপ বনাম প্রফিট মার্জিন উদাহরণ',
        body: '১,০০০ টাকায় কেনা পণ্য ১,২৫০ টাকায় বিক্রি করলে আপনার মার্কআপ ২৫%, কিন্তু নেট প্রফিট মার্জিন (২৫০ ÷ ১২৫০) = ২০%। এর ভেতর থেকে যদি ১২০ টাকা অ্যাড ও প্যাকেজিং খরচ যায়, তবে আসল নিট লাভ ১৩০ টাকা (১০.৪%)।',
        bullets: [
          'সব অতিরিক্ত খরচ বসিয়ে আমাদের Profit Margin Calculator দিয়ে যাচাই করে নিন।',
          'শুধু সস্তা দামের প্রতিযোগিতায় না নেমে ভালো সার্ভিস ও দ্রুত ডেলিভারিকে গুরুত্ব দিন।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Markup vs. Profit Margin Example',
        body: 'Buying stock at BDT 1,000 and selling at BDT 1,250 creates a 25% markup, which is a 20% gross margin. Once BDT 120 in ads and packaging is deducted, net margin becomes 10.4% (BDT 130).',
        bullets: [
          'Always test discounting scenarios in our Profit Margin Calculator first.',
          'Compete on delivery speed, packaging, and honest descriptions rather than zero-margin price wars.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'রিসেলিংয়ে ক্রেতা কীভাবে বিশ্বাস করবেন?',
        a: 'পণ্যের আসল ছবি/ভিডিও, সঠিক ওয়ারেন্টি তথ্য ও সহজ রিটার্ন পলিসি স্পষ্টভাবে দিলে ক্রেতার আস্থা দ্রুত বাড়ে।'
      }
    ],
    faqsEn: [
      {
        q: 'How do resellers build repeat customer trust?',
        a: 'Share accurate real-world photos, state clear warranty/return rules, and dispatch within promised courier timelines.'
      }
    ],
    relatedToolSlugs: ['profit-margin-calculator', 'vat-calculator'],
    lastUpdatedAt: '2026-12-01T15:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_10',
    slug: 'home-loan-emi-and-dps-planning-bd',
    titleBn: 'ব্যাংক লোন EMI ও মাসিক DPS সঞ্চয়ের আসল হিসাব বোঝার গাইড',
    titleEn: 'Understanding Bank Loan EMI Amortization & Monthly DPS Maturity Returns',
    excerptBn:
      'হোম লোন, পার্সোনাল লোন বা বাইক কিস্তি নেওয়ার আগে সুদের হার ও মেয়াদের প্রভাব এবং মাসিক DPS-এ কম্পাউন্ডিং হিসাব করার সহজ নিয়ম।',
    excerptEn:
      'Compare loan tenure vs. total interest paid before signing financing agreements, and model monthly DPS savings growth over 3 to 10 years.',
    category: 'tax_finance',
    authorNameBn: 'এখানেই ফাইন্যান্স ও ফ্রিল্যান্সিং ডেস্ক',
    authorNameEn: 'Akhanei.Com Finance & Freelance Desk',
    coverImage: '/assets/images/ecommerce_handbook_ebook_1794989788120.jpg',
    readMinutes: 5,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['লোন EMI', 'DPS সঞ্চয়', 'ব্যাংকিং', 'পার্সোনাল ফাইন্যান্স'],
    tagsEn: ['Loan EMI', 'DPS Savings', 'Banking BD', 'Personal Finance'],
    keyTakeawaysBn: [
      'লোন নেওয়ার সময় শুধুমাত্র মাসিক কিস্তি (EMI) কম দেখেই দীর্ঘ মেয়াদ নিলে মোট প্রদেয় সুদ অনেক বেড়ে যায়।',
      'অন্যদিকে DPS-এ মেয়াদ ও চক্রবৃদ্ধি সুদের কারণে দীর্ঘ সময় নিয়মিত জমা রাখলে মুনাফা দ্রুত বাড়ে (ব্যাংকের নিয়ম ও সরকারি ট্যাক্স কাটা সাপেক্ষে)।',
      'কিস্তি যেন আপনার মাসিক নিট আয়ের ৩০–৩৫%-এর বেশি না হয়।'
    ],
    keyTakeawaysEn: [
      'Extending loan tenure lowers monthly EMI but sharply raises cumulative interest paid.',
      'Consistent monthly DPS deposits benefit from compounding over longer tenures (subject to bank rates and statutory tax/excise deductions).',
      'Keep total monthly EMIs comfortably below 30–35% of net household income.'
    ],
    sectionsBn: [
      {
        heading: '১. লোনের মেয়াদ বাড়লে কেন বেশি সুদ দিতে হয়',
        body: '৫ বছর ও ১০ বছরের দুটি লোনে মূল টাকা একই থাকলেও মেয়াদ দ্বিগুণ হওয়ায় ব্যাংক দীর্ঘ সময় ধরে অবশিষ্ট আসলের ওপর সুদ গণনা করে। তাই সক্ষমতা অনুযায়ী যত দ্রুত সম্ভব কিস্তি পরিশোধ করা আর্থিকভাবে লাভজনক।',
        bullets: [
          'লোন নেওয়ার আগে আমাদের Loan EMI Calculator-এ ৩, ৫ ও ৭ বছরের তুলনা দেখুন।',
          'প্রসেসিং ফি ও আর্লি সেটেলমেন্ট চার্জ শর্তাবলীতে পড়ুন।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. How Tenure Shapes Total Loan Cost',
        body: 'Even at identical annual interest rates, stretching a loan from 3 years to 7 years nearly doubles total interest cost. Balancing affordable monthly EMI with shorter tenure saves substantially.',
        bullets: [
          'Run 3, 5, and 7-year scenarios in our Loan EMI Calculator and DPS Calculator.',
          'Check early-settlement fees and processing charges before signing bank terms.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'DPS ভাঙালে বা মেয়াদ শেষে কত টাকা ট্যাক্স কাটা হয়?',
        a: 'বাংলাদেশে প্রচলিত ব্যাংকিং ও আয়কর আইন অনুযায়ী e-TIN থাকলে সাধারণত ১০% এবং না থাকলে ১৫% উৎস কর ও আবগারি শুল্ক প্রযোজ্য হতে পারে—ব্যাংকের সর্বশেষ নিয়ম জেনে নিন।'
      }
    ],
    faqsEn: [
      {
        q: 'Are DPS maturity returns subject to source tax?',
        a: 'Under Bangladesh tax rules, banks deduct source tax on interest (lower rate when e-TIN/PSR is submitted) plus statutory excise duties. Confirm exact deductions with your bank.'
      }
    ],
    relatedToolSlugs: ['loan-emi-calculator', 'dps-calculator', 'tax-calculator'],
    lastUpdatedAt: '2026-12-01T09:30:00Z',
    isPublished: true
  },
  {
    id: 'guide_11',
    slug: 'remote-work-upwork-fiverr-profile-setup',
    titleBn: 'নতুনদের জন্য নিরাপদ ফ্রিল্যান্সিং ও রিমোট ক্যারিয়ার শুরুর প্রস্তুতি গাইড',
    titleEn: 'Starting Freelancing & Remote Work Safely from Bangladesh: Portfolio & Client Tips',
    excerptBn:
      'ভুয়া "ফ্রিল্যান্সিং কোর্স" বা প্রতারণা এড়িয়ে বাস্তব স্কিল, পোর্টফোলিও তৈরি, প্রোফাইল অপটিমাইজেশন ও ক্লায়েন্ট কমিউনিকেশন গাইড।',
    excerptEn:
      'Avoid fake "easy income" schemes and learn how to build a real skill portfolio, write authentic client proposals, and communicate professionally.',
    category: 'freelancing_income',
    authorNameBn: 'এখানেই ফাইন্যান্স ও ফ্রিল্যান্সিং ডেস্ক',
    authorNameEn: 'Akhanei.Com Finance & Freelance Desk',
    coverImage: '/assets/images/freelancing_career_ebook_1794989912361.jpg',
    readMinutes: 6,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['ফ্রিল্যান্সিং শুরু', 'Upwork', 'Fiverr', 'পোর্টফোলিও'],
    tagsEn: ['Remote Work', 'Portfolio', 'Upwork', 'Career'],
    keyTakeawaysBn: [
      'যেকোনো একটি চাহিদাসম্পন্ন দক্ষতা (যেমন ওয়েব ডেভেলপমেন্ট, UI/UX, ডেটা এনালাইসিস, ভিডিও এডিটিং বা ডিজিটাল মার্কেটিং) গভীরভাবে শিখুন।',
      'কাজ শুরুর আগে কমপক্ষে ৩–৫টি বাস্তবসম্মত নমুনা প্রজেক্ট (Portfolio) তৈরি করে রাখুন।',
      'মার্কেটপ্লেসের বাইরে অচেনা লিংকে বা অগ্রিম রেজিস্ট্রেশন ফি দাবি করা ভুয়া ক্লায়েন্টদের এড়িয়ে চলুন।'
    ],
    keyTakeawaysEn: [
      'Focus deeply on one verifiable skill before pitching—UI/UX, web development, analytics, video editing, or digital marketing.',
      'Build 3–5 tangible sample case studies so clients see real capability immediately.',
      'Never pay "security deposits" or move off-platform with unverified recruiters.'
    ],
    sectionsBn: [
      {
        heading: '১. মার্কেটপ্লেস ও প্রতারণা থেকে সতর্কতা',
        body: 'প্রকৃত কোনো আন্তর্জাতিক ক্লায়েন্ট বা রিমোট কোম্পানি কাজের জন্য আবেদনকারীর কাছ থেকে অগ্রিম টাকা চায় না। টেলিগ্রাম বা হোয়াটসঅ্যাপে "টাস্ক কমপ্লিট করলে দ্বিগুণ টাকা" ধরনের স্কিম থেকে সর্বদা দূরে থাকুন।',
        bullets: [
          'ইংরেজিতে পরিষ্কার ও সংক্ষিপ্ত প্রোপোজাল লেখার অভ্যাস করুন।',
          'সমান্তরাল দক্ষতার জন্য Akhanei.Com-এর এআই ও প্রোডাক্টিভিটি টুলস ব্যবহার করুন।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Recognizing Legitimate Work vs. Telegram/Task Scams',
        body: 'Legitimate international clients never ask freelancers to deposit money to unlock tasks or salaries. Keep contracts and milestone payments inside trusted platforms or verified agreements.',
        bullets: [
          'Write concise, problem-focused proposals instead of generic copy-paste templates.',
          'Explore practical AI assistants in our AI Directory to sharpen documentation and workflow speed.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'কোনো কাজ না জেনে কি ফ্রিল্যান্সিং শুরু করা সম্ভব?',
        a: 'না, টেকসই আয়ের জন্য অন্তত একটি বাস্তব কাজের দক্ষতা এবং ইংরেজিতে মৌলিক যোগাযোগের সক্ষমতা অর্জন করা জরুরি।'
      }
    ],
    faqsEn: [
      {
        q: 'How long does it take to earn sustainably as a freelancer?',
        a: 'Building job-ready competence and a reliable portfolio usually takes 3–6 months of consistent deliberate practice.'
      }
    ],
    relatedToolSlugs: ['freelancer-income-calculator', 'remittance-calculator'],
    lastUpdatedAt: '2026-11-30T11:00:00Z',
    isPublished: true
  },
  {
    id: 'guide_12',
    slug: 'smart-online-buying-used-goods-inspection',
    titleBn: 'পুরাতন ল্যাপটপ, ফোন, বাইক বা বাসা ভাড়া নেওয়ার আগে ১০-দফা যাচাই গাইড',
    titleEn: '10-Point Inspection Checklist Before Buying Used Phones, Laptops, Bikes or Renting Flats',
    excerptBn:
      'হাতে-হাতে বা ক্লাসিফায়েড পোর্টাল থেকে পুরাতন পণ্য কেনা এবং ফ্ল্যাট ভাড়া নেওয়ার আগে প্রতারণা এড়ানোর বাস্তবসম্মত নিরাপত্তা চেকলিস্ট।',
    excerptEn:
      'Practical buyer verification steps before paying for used gadgets, motorcycles, or rental advances in Dhaka and across Bangladesh.',
    category: 'bd_citizen_howtos',
    authorNameBn: 'এখানেই মার্কেটপ্লেস সেফটি টিম',
    authorNameEn: 'Akhanei.Com Marketplace Safety Desk',
    coverImage: '/assets/images/used_laptop_smartphone_1794510852197.jpg',
    readMinutes: 5,
    isFeatured: false,
    isEvergreen: true,
    tagsBn: ['পুরাতন পণ্য', 'ফ্ল্যাট ভাড়া', 'নিরাপদ কেনাকাটা', 'ক্লাসিফায়েড'],
    tagsEn: ['Used Goods', 'Buyer Safety', 'Rentals BD', 'Checklist'],
    keyTakeawaysBn: [
      'পণ্য নিজের চোখে না দেখে এবং সরাসরি যাচাই না করে অচেনা বিক্রেতাকে কোনো অগ্রিম বা বুকিং টাকা পাঠাবেন না।',
      'ফোন বা ল্যাপটপ কেনার সময় অরিজিনাল বক্স, ক্যাশ মেমো, IMEI নম্বর ও ব্যাটারি হেলথ পরীক্ষা করুন।',
      'মোটরসাইকেলের ডিজিটাল নম্বর প্লেট ও মালিকানা কাগজ (BRTA) এবং বাসা ভাড়ার চুক্তিপত্র ভালোভাবে দেখে নিন।'
    ],
    keyTakeawaysEn: [
      'Never send advance booking payments to unverified sellers before inspecting the item or flat in person.',
      'Check original invoices, IMEI/serial numbers, display uniformity, and battery cycles for used electronics.',
      'Verify BRTA smart-card ownership documents on used motorcycles and review written rental terms before paying deposits.'
    ],
    sectionsBn: [
      {
        heading: '১. নিরাপদ লেনদেনের স্বর্ণসূত্র',
        body: 'ক্লাসিফায়েড ও রেন্টাল প্ল্যাটফর্মে দিনের বেলায় জনসমাগমপূর্ণ নিরাপদ স্থানে দেখা করে পণ্য যাচাই করা সবচেয়ে উত্তম।',
        bullets: [
          'ফোন: সিম নেটওয়ার্ক, ক্যামেরা, ফিঙ্গারপ্রিন্ট/ফেস আইডি ও চার্জিং পোর্ট পরীক্ষা করুন।',
          'ল্যাপটপ: স্ক্রিন ডেড-পিক্সেল, সব USB/HDMI পোর্ট, কিবোর্ড ও SSD হেলথ দেখুন।',
          'রেন্টাল: বাড়িওয়ালা/কেয়ারটেকারের পরিচয় ও ইউটিলিটি (গ্যাস/পানি/বিদ্যুৎ/সার্ভিস চার্জ) হিসাব লিখিতভাবে বুঝে নিন।'
        ]
      }
    ],
    sectionsEn: [
      {
        heading: '1. Golden Rules for In-Person Classified & Rental Deals',
        body: 'Meet in well-lit public places during daylight when inspecting electronics or vehicles, and verify property ownership before transferring rental advances.',
        bullets: [
          'Phones: Test SIM signal, mic/speaker, cameras, display touch, and original box IMEI match.',
          'Laptops: Check hinge stiffness, dead pixels, all keyboard keys, ports, and battery wear.',
          'Rentals: Clarify gas, water, electricity, and service charges in a written agreement.'
        ]
      }
    ],
    faqsBn: [
      {
        q: 'কোনো বিজ্ঞাপন সন্দেহজনক মনে হলে কীভাবে রিপোর্ট করব?',
        a: 'এখানেই-এর বিজ্ঞাপন পাতায় রিপোর্ট বা কাস্টমার সাপোর্ট চ্যানেলের মাধ্যমে তাৎক্ষণিক জানালে আমাদের মডারেশন টিম যাচাই করবে।'
      }
    ],
    faqsEn: [
      {
        q: 'What should I do if a seller demands an urgent advance deposit via phone?',
        a: 'Politely decline and refuse to transfer money before an in-person inspection—urgency pressure is a classic scam indicator.'
      }
    ],
    relatedToolSlugs: ['brta-driving-license-bsp', 'bkash-nagad-rocket-mfs-guide'],
    lastUpdatedAt: '2026-12-02T14:00:00Z',
    isPublished: true
  }
];
