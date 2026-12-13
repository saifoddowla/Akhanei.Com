/**
 * @license
 * Akhanei (এখানেই) — Canonical Phase 3 Tool Registry (Bilingual Metadata, Instructions & FAQs)
 */

export type ToolCategoryGroup = 'image' | 'pdf' | 'finance' | 'utility';

export interface ToolFaqItem {
  q: string;
  a: string;
}

export interface ToolDefinition {
  slug: string;
  view: 'tools' | 'calculators';
  group: ToolCategoryGroup;
  titleBn: string;
  titleEn: string;
  shortDescBn: string;
  shortDescEn: string;
  seoTitleBn: string;
  seoTitleEn: string;
  seoDescBn: string;
  seoDescEn: string;
  badgeBn: string;
  badgeEn: string;
  instructionsBn: string[];
  instructionsEn: string[];
  faqsBn: ToolFaqItem[];
  faqsEn: ToolFaqItem[];
}

export const PHASE3_TOOLS: ToolDefinition[] = [
  // ================= GROUP A: IMAGE TOOLS =================
  {
    slug: 'image-compressor',
    view: 'tools',
    group: 'image',
    titleBn: 'ইমেজ কম্প্রেসর (Image Compressor)',
    titleEn: 'Image Compressor',
    shortDescBn: 'মান ঠিক রেখে JPG, PNG ও WebP ছবির সাইজ কমান — সম্পূর্ণ ব্রাউজারে।',
    shortDescEn: 'Reduce JPG, PNG & WebP image file sizes locally in your browser without server uploads.',
    seoTitleBn: 'ফ্রি ইমেজ কম্প্রেসর (Image Compressor BD) | Akhanei.Com',
    seoTitleEn: 'Free Online Image Compressor (Private Browser Tool) | Akhanei.Com',
    seoDescBn: 'কোনো সার্ভারে আপলোড ছাড়াই ব্রাউজারে JPG, PNG এবং WebP ছবির ফাইল সাইজ কমান। সরকারি ফর্ম, ওয়েবসাইট ও চাকরির আবেদনের জন্য উপযোগী।',
    seoDescEn: 'Compress JPG, PNG, and WebP photos directly inside your browser with adjustable quality and instant size savings.',
    badgeBn: '১০০% ব্রাউজার প্রাইভেসি',
    badgeEn: '100% Browser Private',
    instructionsBn: [
      'JPG, PNG অথবা WebP ফরম্যাটের এক বা একাধিক ছবি নির্বাচন করুন।',
      'পছন্দমতো কোয়ালিটি স্লাইডার (১০%–৯৫%) ও প্রয়োজনে সর্বোচ্চ প্রস্থ (Max Width) নির্ধারণ করুন।',
      '“কম্প্রেস করুন” বাটনে ক্লিক করে ফলাফল দেখুন এবং প্রতিটি ছবি বা একসাথে ZIP আকারে ডাউনলোড করুন।'
    ],
    instructionsEn: [
      'Select one or more JPG, PNG, or WebP images from your device.',
      'Choose a target quality slider (10%–95%), output format, and optional max width.',
      'Click Compress Images to view exact byte savings and download individually or as a ZIP archive.'
    ],
    faqsBn: [
      {
        q: 'আমার ছবি কি সার্ভারে আপলোড হয়?',
        a: 'না। সম্পূর্ণ প্রক্রিয়াকরণ HTML5 Canvas ব্যবহার করে আপনার ব্রাউজারেই সম্পন্ন হয়; কোনো ছবি সার্ভারে পাঠানো হয় না।'
      },
      {
        q: 'PNG ছবির সাইজ কীভাবে সবচেয়ে বেশি কমানো যায়?',
        a: 'অত্যধিক কম্প্রেশনের জন্য আউটপুট ফরম্যাট হিসেবে WebP বা JPG বেছে নিলে সাধারণত ৬০%–৮৫% পর্যন্ত সাইজ কমে।'
      }
    ],
    faqsEn: [
      {
        q: 'Are my photos uploaded to Akhanei.Com servers?',
        a: 'No. Every compression runs locally in your browser memory using HTML5 Canvas APIs.'
      },
      {
        q: 'Why does converting PNG to WebP or JPG save more space?',
        a: 'PNG is lossless; switching to WebP or JPG enables lossy perceptual compression that drastically cuts file size.'
      }
    ]
  },
  {
    slug: 'image-converter',
    view: 'tools',
    group: 'image',
    titleBn: 'ইমেজ কনভার্টার (JPG / PNG / WebP)',
    titleEn: 'Image Format Converter (JPG / PNG / WebP)',
    shortDescBn: 'যেকোনো ছবিকে মুহূর্তেই JPG, PNG অথবা WebP ফরম্যাটে রূপান্তর করুন।',
    shortDescEn: 'Convert images effortlessly between JPG, PNG, and WebP formats right in your browser.',
    seoTitleBn: 'ইমেজ কনভার্টার (JPG, PNG, WebP রূপান্তর) | Akhanei.Com',
    seoTitleEn: 'Free Image Converter (JPG, PNG, WebP) | Akhanei.Com',
    seoDescBn: 'ব্রাউজারেই ছবিকে JPG, PNG এবং WebP ফরম্যাটে রূপান্তর করুন। ট্রান্সপারেন্ট ব্যাকগ্রাউন্ড সাপোর্ট ও ব্যাচ ডাউনলোড।',
    seoDescEn: 'Convert JPG, PNG, and WebP images locally with quality settings and batch ZIP export.',
    badgeBn: 'ইন্সট্যান্ট কনভার্টার',
    badgeEn: 'Instant Local Convert',
    instructionsBn: [
      'আপনার ডিভাইস থেকে ছবি (JPG, PNG, WebP) যোগ করুন।',
      'লক্ষ্য ফরম্যাট (JPG, PNG বা WebP) এবং কোয়ালিটি নির্বাচন করুন।',
      'রুপান্তর শেষে ছবি আলাদাভাবে বা ZIP ফাইলে ডাউনলোড করুন।'
    ],
    instructionsEn: [
      'Upload one or more source images (JPG, PNG, or WebP).',
      'Pick your target output format (JPG, PNG, or WebP) and quality setting.',
      'Click Convert and download converted files individually or as a ZIP bundle.'
    ],
    faqsBn: [
      {
        q: 'স্বচ্ছ (Transparent) PNG ছবিকে JPG করলে কী হবে?',
        a: 'JPG স্বচ্ছতা সমর্থন করে না, তাই পটভূমির জন্য সাদা বা আপনার পছন্দের রঙ স্বয়ংক্রিয়ভাবে যোগ করা হয়।'
      }
    ],
    faqsEn: [
      {
        q: 'What happens to transparent backgrounds when converting to JPG?',
        a: 'Because JPG does not support alpha transparency, transparent areas are cleanly filled with your selected background color (white by default).'
      }
    ]
  },
  {
    slug: 'image-resizer',
    view: 'tools',
    group: 'image',
    titleBn: 'ইমেজ রিসাইজার (Image Resizer)',
    titleEn: 'Image Resizer & Dimension Tool',
    shortDescBn: 'পিক্সেল প্রস্থ-উচ্চতা বা শতাংশ অনুযায়ী ছবি রিসাইজ করুন (NID/পাসপোর্ট/সোশ্যাল মিডিয়া প্রিসেটসহ)।',
    shortDescEn: 'Resize photos by exact pixels, percentage, or social/document presets with aspect ratio lock.',
    seoTitleBn: 'ফ্রি ইমেজ রিসাইজার (Pixel & Preset Resizer) | Akhanei.Com',
    seoTitleEn: 'Free Online Image Resizer (Pixels, Percentage & Presets) | Akhanei.Com',
    seoDescBn: 'সঠিক প্রস্থ ও উচ্চতা অনুযায়ী ছবি রিসাইজ করুন। সরকারি আবেদন, পাসপোর্ট, ফেসবুক কভার ও ওয়েবসাইটের জন্য প্রস্তুত।',
    seoDescEn: 'Resize images to exact pixel dimensions or presets directly in your browser.',
    badgeBn: 'প্রিসেট রেডি',
    badgeEn: 'Aspect-Locked',
    instructionsBn: [
      'রিসাইজ করতে ছবি নির্বাচন করুন; মূল ডাইমেনশন সাথে সাথে দেখতে পাবেন।',
      'পিক্সেল (Width × Height), শতাংশ (%) বা প্রস্তুতকৃত প্রিসেট থেকে মাপ ঠিক করুন।',
      '“রিসাইজ করুন” ক্লিক করে নতুন ছবি ডাউনলোড করুন।'
    ],
    instructionsEn: [
      'Select an image to view its original width and height in pixels.',
      'Enter custom dimensions, toggle aspect-ratio lock, or select a preset.',
      'Generate and download your resized image in JPG, PNG, or WebP.'
    ],
    faqsBn: [
      {
        q: 'অনুপাত (Aspect Ratio) ঠিক রাখব কীভাবে?',
        a: '“অনুপাত লক রাখুন” চালু থাকলে প্রস্থ পরিবর্তন করলে উচ্চতা স্বয়ংক্রিয়ভাবে সমানুপাতিক হারে বদলে যাবে।'
      }
    ],
    faqsEn: [
      {
        q: 'How do I prevent image stretching?',
        a: 'Keep Lock Aspect Ratio enabled so height scales proportionally whenever you update width.'
      }
    ]
  },

  // ================= GROUP B: PDF TOOLS =================
  {
    slug: 'pdf-merge',
    view: 'tools',
    group: 'pdf',
    titleBn: 'পিডিএফ মার্জ (PDF Merge)',
    titleEn: 'PDF Merge (Combine PDFs)',
    shortDescBn: 'একাধিক পিডিএফ ফাইল পছন্দমতো ক্রমানুসারে একটি পিডিএফ ফাইলে যুক্ত করুন।',
    shortDescEn: 'Combine multiple PDF documents in your preferred page order directly in your browser.',
    seoTitleBn: 'পিডিএফ মার্জ (একাধিক PDF একত্রিত করুন) | Akhanei.Com',
    seoTitleEn: 'Free PDF Merger — Combine PDF Files Privately | Akhanei.Com',
    seoDescBn: 'অ্যাকাউন্ট বা আপলোড ছাড়াই একাধিক পিডিএফ ফাইল সহজেই একটি পিডিএফ ডকুমেন্টে যুক্ত করুন।',
    seoDescEn: 'Merge two or more PDF files in custom order right inside your browser with zero uploads.',
    badgeBn: 'ক্লায়েন্ট-সাইড PDF',
    badgeEn: 'Zero-Upload PDF',
    instructionsBn: [
      'কমপক্ষে ২টি পিডিএফ ফাইল নির্বাচন করুন।',
      'উপরে/নিচে তীর বাটনে ক্লিক করে ফাইলের ক্রম সাজান।',
      '“পিডিএফ যুক্ত করুন” বাটনে ক্লিক করে সম্মিলিত পিডিএফ ডাউনলোড করুন।'
    ],
    instructionsEn: [
      'Add two or more PDF files from your device.',
      'Use the Up/Down controls to reorder documents as needed.',
      'Click Merge PDFs and download the combined PDF file.'
    ],
    faqsBn: [
      {
        q: 'পাসওয়ার্ড-লক করা পিডিএফ কি মার্জ করা যাবে?',
        a: 'এনক্রিপ্টেড বা পাসওয়ার্ড-সুরক্ষিত পিডিএফ ফাইল ব্রাউজারে সরাসরি মার্জ করা যায় না; আগে পাসওয়ার্ড মুক্ত পিডিএফ ব্যবহার করুন।'
      }
    ],
    faqsEn: [
      {
        q: 'Are password-protected PDFs supported?',
        a: 'Encrypted PDFs require unlocking before local browser merging. Standard PDFs merge immediately.'
      }
    ]
  },
  {
    slug: 'pdf-split',
    view: 'tools',
    group: 'pdf',
    titleBn: 'পিডিএফ স্প্লিট (PDF Split)',
    titleEn: 'PDF Split & Page Extractor',
    shortDescBn: 'পিডিএফ থেকে নির্দিষ্ট পৃষ্ঠা আলাদা করুন অথবা প্রতিটি পৃষ্ঠাকে পৃথক পিডিএফ বানান।',
    shortDescEn: 'Extract specific page ranges (e.g. 1-3, 5) or split every page into separate PDFs.',
    seoTitleBn: 'পিডিএফ স্প্লিট (PDF থেকে পেইজ আলাদা করুন) | Akhanei.Com',
    seoTitleEn: 'Free PDF Splitter — Extract Pages Locally | Akhanei.Com',
    seoDescBn: 'পিডিএফ ফাইলের নির্দিষ্ট পৃষ্ঠা রেঞ্জ বের করুন বা সব পৃষ্ঠা আলাদা করে ZIP ডাউনলোড করুন।',
    seoDescEn: 'Split a PDF by page range or extract every page individually inside your browser.',
    badgeBn: 'রেঞ্জ ও ZIP এক্সপোর্ট',
    badgeEn: 'Range & ZIP Split',
    instructionsBn: [
      'একটি পিডিএফ ফাইল আপলোড করে মোট পৃষ্ঠা সংখ্যা দেখুন।',
      'পৃষ্ঠার রেঞ্জ লিখুন (যেমন: 1-3, 5) অথবা “প্রতিটি পেইজ আলাদা PDF” বেছে নিন।',
      'স্প্লিট সম্পন্ন হলে ফাইল বা ZIP ডাউনলোড করুন।'
    ],
    instructionsEn: [
      'Select a PDF file to inspect its total page count.',
      'Choose Range Extraction (e.g. 1-3, 5) or Split All Pages into individual PDFs.',
      'Download the extracted PDF or complete ZIP bundle.'
    ],
    faqsBn: [
      {
        q: 'রেঞ্জ কীভাবে লিখতে হবে?',
        a: 'কমা দিয়ে আলাদা করে লিখুন, যেমন 1-2, 4, 6-8 — এতে ১ থেকে ২, ৪ এবং ৬ থেকে ৮ নম্বর পৃষ্ঠা আলাদা হবে।'
      }
    ],
    faqsEn: [
      {
        q: 'How do I format page ranges?',
        a: 'Use commas and hyphens such as 1-3, 5, 8-10 to extract selected pages into a clean new PDF.'
      }
    ]
  },
  {
    slug: 'image-to-pdf',
    view: 'tools',
    group: 'pdf',
    titleBn: 'ইমেজ টু পিডিএফ (Image to PDF)',
    titleEn: 'Image to PDF Converter',
    shortDescBn: 'একাধিক ছবি (JPG, PNG, WebP) সাজিয়ে A4, Letter বা অরিজিনাল সাইজের পিডিএফ তৈরি করুন।',
    shortDescEn: 'Convert multiple JPG, PNG, or WebP photos into a clean printable PDF document.',
    seoTitleBn: 'ইমেজ টু পিডিএফ কনভার্টার (Image to PDF) | Akhanei.Com',
    seoTitleEn: 'Free Image to PDF Converter (JPG, PNG, WebP to PDF) | Akhanei.Com',
    seoDescBn: 'ছবি ও ডকুমেন্টের ছবি সাজিয়ে মুহূর্তেই A4 বা কাস্টম সাইজের পিডিএফ ফাইল বানান।',
    seoDescEn: 'Combine photos and scanned document images into a formatted PDF file locally.',
    badgeBn: 'A4 / Letter / Fit',
    badgeEn: 'A4 / Letter / Fit',
    instructionsBn: [
      'পিডিএফ বানাতে প্রয়োজনীয় ছবিগুলো যোগ করুন ও ক্রম ঠিক করুন।',
      'পৃষ্ঠার সাইজ (A4, Letter বা Fit to Image), ওরিয়েন্টেশন এবং মার্জিন নির্ধারণ করুন।',
      '“পিডিএফ তৈরি করুন” ক্লিক করে ডাউনলোড করুন।'
    ],
    instructionsEn: [
      'Add JPG, PNG, or WebP images and order them as pages.',
      'Choose page size (A4, Letter, or Fit to Image), orientation, and margin.',
      'Generate and download your PDF document.'
    ],
    faqsBn: [
      {
        q: 'ফোনের তোলা ডকুমেন্ট ছবি দিয়ে কি স্পষ্ট পিডিএফ বানানো যায়?',
        a: 'হ্যাঁ, A4 পোর্ট্রেট ও স্ট্যান্ডার্ড মার্জিন বেছে নিলে প্রিন্ট ও অনলাইন আপলোডের জন্য চমৎকার পিডিএফ তৈরি হয়।'
      }
    ],
    faqsEn: [
      {
        q: 'Which page size should I pick for scanned documents?',
        a: 'Use A4 Portrait with Small or Standard margin for clean, printable documents.'
      }
    ]
  },
  {
    slug: 'pdf-to-image',
    view: 'tools',
    group: 'pdf',
    titleBn: 'পিডিএফ টু ইমেজ (PDF to Image)',
    titleEn: 'PDF to Image Converter (PNG / JPG)',
    shortDescBn: 'পিডিএফ ডকুমেন্টের প্রতিটি পৃষ্ঠাকে উচ্চ রেজোলিউশনের PNG বা JPG ছবিতে রূপান্তর করুন।',
    shortDescEn: 'Render PDF pages into crisp PNG or JPG images directly in your browser.',
    seoTitleBn: 'পিডিএফ টু ইমেজ কনভার্টার (PDF to PNG/JPG) | Akhanei.Com',
    seoTitleEn: 'Free PDF to Image Converter (PNG & JPG) | Akhanei.Com',
    seoDescBn: 'ব্রাউজারেই PDF ফাইলের পৃষ্ঠাগুলোকে উচ্চমানের PNG বা JPG ছবি হিসেবে সংরক্ষণ ও ডাউনলোড করুন।',
    seoDescEn: 'Convert PDF document pages into high-resolution PNG or JPG images locally.',
    badgeBn: 'HD রেন্ডারিং',
    badgeEn: 'HD Render',
    instructionsBn: [
      'একটি পিডিএফ ফাইল নির্বাচন করুন।',
      'আউটপুট ফরম্যাট (PNG বা JPG) এবং রেজোলিউশন স্কেল (1x, 1.5x, 2x) বেছে নিন।',
      'রেন্ডার শেষে প্রতিটি ছবি আলাদা বা একসাথে ZIP ডাউনলোড করুন।'
    ],
    instructionsEn: [
      'Select a PDF document from your device.',
      'Choose output format (PNG or JPG), resolution scale, and optional page limit.',
      'Render pages and download individual images or a batch ZIP file.'
    ],
    faqsBn: [
      {
        q: 'টেক্সট স্পষ্ট দেখাতে কোন ফরম্যাট ভালো?',
        a: 'ডকুমেন্ট টেক্সট ও ডায়াগ্রামের জন্য 1.5x বা 2x স্কেলে PNG ফরম্যাট সবচেয়ে স্পষ্ট আউটপুট দেয়।'
      }
    ],
    faqsEn: [
      {
        q: 'Should I use PNG or JPG for PDF documents?',
        a: 'Choose PNG at 1.5x or 2x scale for crisp text and diagrams; choose JPG for smaller file sizes.'
      }
    ]
  },

  // ================= GROUP C: BANGLADESH FINANCIAL CALCULATORS =================
  {
    slug: 'vat-calculator',
    view: 'calculators',
    group: 'finance',
    titleBn: 'বাংলাদেশ ভ্যাট ক্যালকুলেটর (VAT Calculator BD)',
    titleEn: 'Bangladesh VAT Calculator',
    shortDescBn: '১৫%, ১০%, ৭.৫%, ৫% বা কাস্টম ভ্যাট হারে ভ্যাট-যুক্ত ও ভ্যাট-ছাড়া মূল্য হিসাব।',
    shortDescEn: 'Calculate VAT-exclusive and VAT-inclusive totals using standard 15%, 10%, 7.5%, 5%, or custom rates.',
    seoTitleBn: 'বাংলাদেশ ভ্যাট ক্যালকুলেটর (15% / 7.5% / 5% VAT) | Akhanei.Com',
    seoTitleEn: 'Bangladesh VAT Calculator (Inclusive & Exclusive) | Akhanei.Com',
    seoDescBn: 'দ্রুত ভ্যাট যোগ বা বিয়োগ করুন। বাংলাদেশের স্ট্যান্ডার্ড ১৫%, ১০%, ৭.৫%, ৫% ও কাস্টম ভ্যাট হার সমর্থিত।',
    seoDescEn: 'Compute Bangladesh VAT inclusive and exclusive amounts transparently.',
    badgeBn: 'বাংলাদেশ ফোকাসড',
    badgeEn: 'Bangladesh VAT',
    instructionsBn: [
      'মূল পরিমাণ (টাকায়) লিখুন এবং ভ্যাট হার (১৫%, ১০%, ৭.৫%, ৫% বা কাস্টম) বেছে নিন।',
      'ভ্যাট যোগ করতে “Exclusive (ভ্যাট যোগ)” এবং মোট বিল থেকে ভ্যাট বের করতে “Inclusive (ভ্যাট অন্তর্ভুক্ত)” নির্বাচন করুন।'
    ],
    instructionsEn: [
      'Enter your base or total invoice amount in BDT and choose a VAT rate (15%, 10%, 7.5%, 5%, or custom).',
      'Toggle Exclusive (add VAT on top) or Inclusive (extract VAT from gross total).'
    ],
    faqsBn: [
      {
        q: 'Inclusive এবং Exclusive ভ্যাটের পার্থক্য কী?',
        a: 'Exclusive মানে মূল দামের সাথে ভ্যাট যোগ হবে; Inclusive মানে দেওয়া দামের ভেতরেই ভ্যাট অন্তর্ভুক্ত আছে এবং তা আলাদা করে দেখানো হবে।'
      }
    ],
    faqsEn: [
      {
        q: 'How is inclusive VAT extracted?',
        a: 'Net Amount = Gross / (1 + Rate / 100), and VAT = Gross - Net Amount.'
      }
    ]
  },
  {
    slug: 'tax-calculator',
    view: 'calculators',
    group: 'finance',
    titleBn: 'বাংলাদেশ আয়কর ক্যালকুলেটর (Income Tax Estimator BD)',
    titleEn: 'Bangladesh Income Tax Estimator',
    shortDescBn: 'করমুক্ত সীমা, স্ল্যাব ভিত্তিক আনুমানিক আয়কর ও বিনিয়োগ রেয়াত (Rebate) হিসাব।',
    shortDescEn: 'Estimate personal income tax across Bangladesh progressive tax brackets with configurable exemption and investment rebate.',
    seoTitleBn: 'বাংলাদেশ আয়কর ক্যালকুলেটর (Income Tax BD) | Akhanei.Com',
    seoTitleEn: 'Bangladesh Personal Income Tax Estimator | Akhanei.Com',
    seoDescBn: 'বার্ষিক করযোগ্য আয় অনুযায়ী স্ল্যাবভিত্তিক আনুমানিক আয়কর ও বিনিয়োগ রেয়াত দেখুন।',
    seoDescEn: 'Transparent slab-by-slab Bangladesh income tax estimation tool for planning.',
    badgeBn: 'স্বচ্ছ স্ল্যাব হিসাব',
    badgeEn: 'Tax Planning Estimate',
    instructionsBn: [
      'আপনার বার্ষিক করযোগ্য আয় (BDT) এবং করদাতার ক্যাটাগরি বেছে নিন।',
      'বিনিয়োগ রেয়াত থাকলে আনুমানিক অনুমোদিত বিনিয়োগ লিখুন এবং ন্যূনতম কর এলাকা নির্বাচন করুন।'
    ],
    instructionsEn: [
      'Enter annual taxable income in BDT and select your taxpayer category.',
      'Optionally add eligible investment amount and city minimum tax tier to review the slab breakdown.'
    ],
    faqsBn: [
      {
        q: 'এটি কি চূড়ান্ত সরকারি ট্যাক্স রিটার্ন হিসাব?',
        a: 'না। এটি কেবল প্রগতিশীল স্ল্যাব সূত্রভিত্তিক একটি আনুমানিক পরিকল্পনা টুল; চূড়ান্ত রিটার্নের জন্য জাতীয় রাজস্ব বোর্ড (NBR) বিধি বা কর উপদেষ্টার পরামর্শ নিন।'
      }
    ],
    faqsEn: [
      {
        q: 'Is this an official NBR tax assessment?',
        a: 'No. This is an educational planning estimate based on configurable progressive brackets. Always verify official filing with NBR rules or a tax advisor.'
      }
    ]
  },
  {
    slug: 'remittance-calculator',
    view: 'calculators',
    group: 'finance',
    titleBn: 'রেমিট্যান্স ক্যালকুলেটর (২.৫% সরকারি প্রণোদনা)',
    titleEn: 'Bangladesh Remittance & Incentive Calculator',
    shortDescBn: 'বৈধ ব্যাংকিং চ্যানেলে পাঠানো রেমিট্যান্স ও ২.৫% সরকারি প্রণোদনায় মোট প্রাপ্ত টাকা হিসাব করুন।',
    shortDescEn: 'Estimate legal remittance payouts in BDT including the configurable 2.5% cash incentive and transfer fees.',
    seoTitleBn: 'রেমিট্যান্স ক্যালকুলেটর (২.৫% প্রণোদনা হিসাব) | Akhanei.Com',
    seoTitleEn: 'Bangladesh Remittance & 2.5% Cash Incentive Calculator | Akhanei.Com',
    seoDescBn: 'প্রবাসী আয় পাঠালে ২.৫% প্রণোদনা ও ব্যাংক ফি বাদে বাংলাদেশে কত টাকা পাওয়া যাবে তা হিসাব করুন।',
    seoDescEn: 'Calculate net BDT received for legal inward remittances with configurable exchange rate and incentive.',
    badgeBn: '২.৫% প্রণোদনা',
    badgeEn: '2.5% Incentive Ready',
    instructionsBn: [
      'পাঠানো বৈদেশিক মুদ্রার পরিমাণ ও আপনার ব্যাংকের/এক্সচেঞ্জের প্রযোজ্য বিনিময় হার লিখুন।',
      'সরকারি প্রণোদনা হার (ডিফল্ট ২.৫%) এবং কোনো চার্জ থাকলে তা যোগ করুন।'
    ],
    instructionsEn: [
      'Enter the foreign currency amount and your bank/MFS exchange rate (never fabricated).',
      'Verify the incentive percentage (default 2.5%) and any transfer fee to see exact net BDT received.'
    ],
    faqsBn: [
      {
        q: 'বিনিময় হার কোথা থেকে বসাব?',
        a: 'আপনার ব্যাংক বা রেমিট্যান্স হাউসের দেওয়া আজকের রেট লিখুন; সার্ভার API সক্রিয় থাকলে লাইভ রেফারেন্স রেটও দেখতে পারবেন।'
      }
    ],
    faqsEn: [
      {
        q: 'Where do I get the exchange rate to enter?',
        a: 'Enter your bank or transfer provider quote for maximum accuracy (or load from our live currency API when configured).'
      }
    ]
  },
  {
    slug: 'freelancer-income-calculator',
    view: 'calculators',
    group: 'finance',
    titleBn: 'ফ্রিল্যান্সার আয় ও নিট প্রফিট ক্যালকুলেটর',
    titleEn: 'Freelancer Net Income Calculator',
    shortDescBn: 'মার্কেটপ্লেস ফি, উইথড্রয়াল চার্জ, বিনিময় হার ও মাসিক খরচ বাদে নিট বাংলা টাকা আয় হিসাব।',
    shortDescEn: 'Compute net BDT take-home earnings after marketplace fees, withdrawal charges, FX rate, and expenses.',
    seoTitleBn: 'ফ্রিল্যান্সার আয় ক্যালকুলেটর (Net Income BD) | Akhanei.Com',
    seoTitleEn: 'Freelancer Net Take-Home Pay Calculator (BDT) | Akhanei.Com',
    seoDescBn: 'Upwork, Fiverr বা ডাইরেক্ট ক্লায়েন্টের পেমেন্ট থেকে ফি বাদে হাতে পাওয়া নিট টাকা হিসাব করুন।',
    seoDescEn: 'Estimate net freelancer income in BDT after platform fees, gateway deductions, and expenses.',
    badgeBn: 'ফ্রিল্যান্সার টুল',
    badgeEn: 'Freelancer Pay',
    instructionsBn: [
      'মোট ইনভয়েস/আয়ের পরিমাণ (USD বা বৈদেশিক মুদ্রায়) লিখুন।',
      'প্ল্যাটফর্ম ফি % (যেমন Upwork ১০%, Fiverr ২০%, Direct ০%), পেমেন্ট গেটওয়ে চার্জ ও আপনার বিনিময় হার দিন।'
    ],
    instructionsEn: [
      'Enter gross project/monthly invoice amount in foreign currency.',
      'Set platform fee %, withdrawal fee, exchange rate, and optional monthly business expenses.'
    ],
    faqsBn: [
      {
        q: 'এখানে কি ফ্ল্যাট উইথড্র ফি হিসাব হয়?',
        a: 'হ্যাঁ, শতাংশ ফি ও ফ্ল্যাট উইথড্রয়াল ফি উভয়ই বিয়োগ করে নিট প্রাপ্তি প্রদর্শন করা হয়।'
      }
    ],
    faqsEn: [
      {
        q: 'Does it account for both percentage and flat withdrawal fees?',
        a: 'Yes, both percentage platform/FX deductions and flat withdrawal fees are deducted accurately.'
      }
    ]
  },
  {
    slug: 'loan-emi-calculator',
    view: 'calculators',
    group: 'finance',
    titleBn: 'লোন EMI ক্যালকুলেটর (Loan EMI Calculator)',
    titleEn: 'Loan EMI & Amortization Calculator',
    shortDescBn: 'ব্যাংক লোন, হোম লোন বা পার্সোনাল লোনের মাসিক কিস্তি (EMI), মোট সুদ ও ১২ মাসের শিডিউল।',
    shortDescEn: 'Calculate monthly loan installment (EMI), total interest payable, and principal/interest breakdown.',
    seoTitleBn: 'লোন EMI ক্যালকুলেটর (মাসিক কিস্তি ও সুদ হিসাব) | Akhanei.Com',
    seoTitleEn: 'Loan EMI & Repayment Schedule Calculator | Akhanei.Com',
    seoDescBn: 'হোম লোন, গাড়ি লোন ও পার্সোনাল লোনের মাসিক কিস্তি (EMI) এবং সুদ-আসল তালিকা হিসাব করুন।',
    seoDescEn: 'Compute monthly loan EMI, total interest cost, and initial amortization schedule.',
    badgeBn: 'অ্যামোর্টাইজেশনসহ',
    badgeEn: 'With Schedule',
    instructionsBn: [
      'ঋণের মূল পরিমাণ (টাকায়), বার্ষিক সুদের হার (%) এবং মেয়াদ (মাস বা বছর) লিখুন।',
      'তাৎক্ষণিক মাসিক EMI, মোট সুদ এবং প্রথম ১২ মাসের কিস্তি বিবরণী দেখুন।'
    ],
    instructionsEn: [
      'Enter loan principal, annual interest rate (%), and tenure in months or years.',
      'View monthly EMI, total interest, total payable, and a 12-month repayment breakdown.'
    ],
    faqsBn: [
      {
        q: 'EMI কীভাবে হিসাব করা হয়?',
        a: 'স্ট্যান্ডার্ড ক্রমহ্রাসমান ব্যালেন্স সূত্র P × r × (1+r)^n / ((1+r)^n − 1) ব্যবহার করে।'
      }
    ],
    faqsEn: [
      {
        q: 'Which formula is used for EMI?',
        a: 'Standard reducing-balance formula: P × r × (1+r)^n / ((1+r)^n - 1), where r is monthly rate.'
      }
    ]
  },
  {
    slug: 'dps-calculator',
    view: 'calculators',
    group: 'finance',
    titleBn: 'ডিপিএস ও সঞ্চয় ক্যালকুলেটর (DPS Calculator BD)',
    titleEn: 'DPS & Recurring Savings Calculator',
    shortDescBn: 'মাসিক সঞ্চয়, ব্যাংকের মুনাফা হার, মেয়াদ ও উৎস কর (১০%/১৫%) বাদে মেয়াদপূর্তির পরিমাণ হিসাব।',
    shortDescEn: 'Project DPS maturity value with configurable interest rate, compounding cycle, and source tax estimate.',
    seoTitleBn: 'ডিপিএস ক্যালকুলেটর (DPS Maturity Calculator BD) | Akhanei.Com',
    seoTitleEn: 'Bangladesh DPS & Recurring Deposit Calculator | Akhanei.Com',
    seoDescBn: 'মাসিক কিস্তি, সুদের হার ও মেয়াদ অনুযায়ী DPS ম্যাচুরিটি মূল্য এবং উৎস কর বাদে নিট প্রাপ্য দেখুন।',
    seoDescEn: 'Estimate bank DPS maturity value, earned profit, and after-tax net return.',
    badgeBn: 'সোর্স ট্যাক্স অপশনসহ',
    badgeEn: 'After-Tax Option',
    instructionsBn: [
      'মাসিক জমার পরিমাণ, বার্ষিক সুদের হার (%) ও মেয়াদ (বছর) লিখুন।',
      'কম্পাউন্ডিং ধরন (মাসিক/ত্রৈমাসিক/বাৎসরিক) ও উৎস কর হার (টিন থাকলে ১০%, না থাকলে ১৫%) বেছে নিন।'
    ],
    instructionsEn: [
      'Enter monthly installment, expected annual interest rate (%), and duration in years.',
      'Select compounding frequency and optional tax deduction on profit (0%, 10% with e-TIN, or 15%).'
    ],
    faqsBn: [
      {
        q: 'ব্যাংকের আসল ম্যাচুরিটি সামান্য ভিন্ন হতে পারে কেন?',
        a: 'প্রতিটি ব্যাংকের সুদ গণনা ও আবগারি শুল্ক (Excise Duty) নীতি ভিন্ন হতে পারে; এটি স্বচ্ছ পরিকল্পনা হিসাব দেয়।'
      }
    ],
    faqsEn: [
      {
        q: 'Why might actual bank DPS payouts differ slightly?',
        a: 'Individual banks may apply specific day-count conventions or statutory excise duty rules at maturity.'
      }
    ]
  },
  {
    slug: 'profit-margin-calculator',
    view: 'calculators',
    group: 'finance',
    titleBn: 'প্রফিট মার্জিন ও মার্কআপ ক্যালকুলেটর',
    titleEn: 'Profit Margin & Markup Calculator',
    shortDescBn: 'ক্রয়মূল্য, ডেলিভারি/প্যাকেজিং খরচ ও বিক্রয়মূল্য অনুযায়ী লাভ, মার্জিন % ও মার্কআপ %।',
    shortDescEn: 'Analyze per-unit profit, gross margin %, markup %, and batch profit for retail and e-commerce.',
    seoTitleBn: 'প্রফিট মার্জিন ক্যালকুলেটর (Margin & Markup) | Akhanei.Com',
    seoTitleEn: 'Retail & E-Commerce Profit Margin Calculator | Akhanei.Com',
    seoDescBn: 'ই-কমার্স ও ব্যবসার পণ্যের ক্রয়মূল্য, অতিরিক্ত খরচ ও বিক্রয়মূল্য থেকে প্রকৃত প্রফিট মার্জিন হিসাব করুন।',
    seoDescEn: 'Calculate net profit per unit, margin percentage, markup percentage, and total batch earnings.',
    badgeBn: 'ই-কমার্স টুল',
    badgeEn: 'Business Profit',
    instructionsBn: [
      'পণ্যের ক্রয়মূল্য, অতিরিক্ত খরচ (প্যাকেজিং/অ্যাড/কুরিয়ার) এবং বিক্রয়মূল্য লিখুন।',
      'বিক্রয়ের পরিমাণ (Quantity) দিলে মোট লাভ, মার্জিন % ও মার্কআপ % সাথে সাথে পাবেন।'
    ],
    instructionsEn: [
      'Enter product cost, extra unit overhead (packaging/ads/shipping), and selling price.',
      'Adjust unit quantity to inspect total revenue, total cost, margin %, and markup %.'
    ],
    faqsBn: [
      {
        q: 'মার্জিন ও মার্কআপের পার্থক্য কী?',
        a: 'মার্জিন হিসাব হয় বিক্রয়মূল্যের উপর (Profit / Selling Price), আর মার্কআপ হিসাব হয় ক্রয়মূল্যের উপর (Profit / Total Cost)।'
      }
    ],
    faqsEn: [
      {
        q: 'What is the difference between Margin and Markup?',
        a: 'Gross margin is Profit divided by Selling Price; Markup is Profit divided by Total Cost.'
      }
    ]
  },

  // ================= GROUP D: CURRENCY CONVERTER =================
  {
    slug: 'currency-converter',
    view: 'tools',
    group: 'utility',
    titleBn: 'কারেন্সি কনভার্টার (BDT ও আন্তর্জাতিক মুদ্রা)',
    titleEn: 'Currency Converter (BDT & Global Currencies)',
    shortDescBn: 'BDT, USD, EUR, GBP, SAR, AED, MYR, SGD, INR ও অন্যান্য মুদ্রার স্বচ্ছ বিনিময় হিসাব।',
    shortDescEn: 'Convert BDT, USD, EUR, GBP, SAR, AED, MYR, SGD, INR with live API support or manual rate input.',
    seoTitleBn: 'কারেন্সি কনভার্টার (টাকা থেকে ডলার / ইউরো / রিয়াল) | Akhanei.Com',
    seoTitleEn: 'Currency Converter (BDT, USD, EUR, GBP, SAR) | Akhanei.Com',
    seoDescBn: 'সার্ভার API থাকলে আসল বিনিময় হার, উৎস ও সময়সহ মুদ্রা রূপান্তর করুন—অথবা ম্যানুয়াল রেটে নির্ভুল হিসাব করুন।',
    seoDescEn: 'Convert BDT and major currencies using configured exchange-rate API feeds or manual user rates.',
    badgeBn: 'স্বচ্ছ উৎস ও ম্যানুয়াল মোড',
    badgeEn: 'Verified Source / Manual',
    instructionsBn: [
      'পরিমাণ এবং উৎস ও লক্ষ্য মুদ্রা (যেমন USD → BDT) নির্বাচন করুন।',
      'লাইভ রেট API কনফিগার থাকলে স্বয়ংক্রিয়ভাবে রেট ও সময় দেখাবে; না থাকলে পরিষ্কার নোটিশসহ ম্যানুয়াল রেট বসিয়ে রূপান্তর করতে পারবেন।'
    ],
    instructionsEn: [
      'Enter the amount and select source & target currencies (e.g. USD to BDT).',
      'When a server exchange-rate API is configured, live source and timestamp appear automatically; otherwise enter your custom rate cleanly.'
    ],
    faqsBn: [
      {
        q: 'কেন কোনো অনুমানকৃত বা বানানো রেট দেখানো হয় না?',
        a: 'ভুল আর্থিক সিদ্ধান্ত এড়াতে আমরা কখনোই ভুয়া রেট বানাই না—শুধুমাত্র কনফিগার করা আসল API অথবা আপনার দেওয়া ম্যানুয়াল রেট ব্যবহার করি।'
      }
    ],
    faqsEn: [
      {
        q: 'Why does the converter never display fallback dummy rates?',
        a: 'To protect accuracy, Akhanei.Com never fabricates FX rates. It either pulls from a genuine configured API proxy or lets you enter your exact bank rate.'
      }
    ]
  },
  {
    slug: 'student-career-tools-suite',
    view: 'tools',
    group: 'utility',
    titleBn: '১০-ইন-১ শিক্ষা, বয়স, বেতন, টাইপিং ও সিভি স্মার্ট টুলস',
    titleEn: '10-in-1 Student, Salary, Typing & CV Tools Suite',
    shortDescBn: 'SSC/HSC GPA, বিশ্ববিদ্যালয় CGPA, বয়স, শতকরা, বেতন, ফ্রিল্যান্স ইনকাম, ওয়ার্ড কাউন্টার, বাংলা টাইপিং হেল্পার, CV বিল্ডার ও PDF টুলস।',
    shortDescEn: 'All-in-one interactive suite for BD GPA, University CGPA, Age, Percentage, Salary, Freelance Pay, Word Counter, Typing Helper, CV Builder & PDF tools.',
    seoTitleBn: 'GPA, CGPA, বয়স, বেতন, ওয়ার্ড কাউন্টার ও CV বিল্ডার | Akhanei.Com',
    seoTitleEn: 'GPA, CGPA, Age, Salary, Word Counter & CV Builder | Akhanei.Com',
    seoDescBn: 'শিক্ষার্থী ও চাকরিপ্রার্থীদের জন্য ১০টি প্রয়োজনীয় বাংলা ও ইংরেজি স্মার্ট টুলস একসাথে সম্পূর্ণ ফ্রি।',
    seoDescEn: 'Ten essential free student and career utilities in one interactive workspace.',
    badgeBn: '১০-ইন-১ স্মার্ট স্যুইট',
    badgeEn: '10-in-1 Suite',
    instructionsBn: [
      'বাম পাশের তালিকা থেকে আপনার প্রয়োজনীয় টুলটি (১ থেকে ১০) নির্বাচন করুন।',
      'ডান পাশের ফর্মে তথ্য বা গ্রেড সিলেক্ট করলেই তাৎক্ষণিক ফলাফল দেখতে পাবেন।',
      'CV বিল্ডার ও টাইপিং হেল্পার থেকে সরাসরি ডাউনলোড বা কপি করতে পারবেন।'
    ],
    instructionsEn: [
      'Select any of the 10 utilities from the numbered left navigation menu.',
      'Update grades, dates, numbers, or resume fields on the right to see live calculations.',
      'Download your printable CV or copy cleaned Bangla/English text with one click.'
    ],
    faqsBn: [
      {
        q: 'SSC/HSC GPA ক্যালকুলেটরে কি ৪র্থ বিষয়ের বোনাস হিসাব হয়?',
        a: 'হ্যাঁ, বাংলাদেশ শিক্ষা বোর্ডের নিয়মানুযায়ী ৪র্থ বিষয়ের ২.০০ পয়েন্টের অতিরিক্ত অংশ মূল GPA-তে যোগ হয় এবং কোনো আবশ্যিক বিষয়ে F থাকলে চূড়ান্ত ফলাফল 0.00 দেখানো হয়।'
      }
    ],
    faqsEn: [
      {
        q: 'Does the SSC/HSC GPA calculator follow Bangladesh Board 4th-subject bonus rules?',
        a: 'Yes, optional subject points above 2.00 are added toward your 7 compulsory subjects (capped at 5.00), while any compulsory F sets GPA to 0.00.'
      }
    ]
  }
];

export function findToolBySlug(slug: string | null | undefined): ToolDefinition | undefined {
  if (!slug) return undefined;
  const normalized = slug.trim().toLowerCase();
  return PHASE3_TOOLS.find(t => t.slug === normalized);
}
