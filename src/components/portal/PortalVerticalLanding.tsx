/**
 * @license
 * Akhanei (এখানেই) — Bilingual Portal Vertical Landing Hubs & Trust/Legal Views
 * Provides accessible bilingual hubs for Smart Tools, BD Calculators, Deals, AI Tools,
 * BD Digital Services, Guides, and Trust/Compliance pages during Phase 2.
 */

import React from 'react';
import { useApp } from '../../context/AppContext';
import { PORTAL_CATALOG_ENTRIES } from '../../i18n/translations';
import {
  Wrench,
  Calculator,
  Tag,
  Cpu,
  Globe,
  BookOpen,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  ArrowRight,
  Lock
} from 'lucide-react';

interface PortalVerticalLandingProps {
  view: string;
}

export const PortalVerticalLanding: React.FC<PortalVerticalLandingProps> = ({ view }) => {
  const { language, setCurrentView, systemSettings, t } = useApp();
  const isEn = language === 'en';

  const legalViews = new Set([
    'about',
    'contact',
    'privacy_policy',
    'terms_page',
    'disclaimer',
    'affiliate_disclosure'
  ]);

  if (legalViews.has(view)) {
    const legalContent: Record<
      string,
      { titleBn: string; titleEn: string; bodyBn: string[]; bodyEn: string[] }
    > = {
      about: {
        titleBn: 'আমাদের সম্পর্কে (About Akhanei.Com)',
        titleEn: 'About Akhanei.Com',
        bodyBn: [
          'এখানেই (Akhanei.Com) — আপনার প্রতিদিনের ডিজিটাল ঠিকানা। বাংলাদেশ ও বিশ্বব্যাপী ব্যবহারকারীদের জন্য বিনামূল্যের ব্রাউজার-ভিত্তিক স্মার্ট টুলস, আর্থিক ক্যালকুলেটর, নাগরিক ডিজিটাল গাইড এবং ৬৪ জেলার যাচাইকৃত মার্কেটপ্লেস একই ছাতার নিচে তৈরি করা হচ্ছে।',
          'আমাদের লক্ষ্য হলো দৈনন্দিন অনলাইন কাজ সহজ, নিরাপদ এবং সবার জন্য উন্মুক্ত রাখা—যেখানে ফাইল ও ছবি প্রক্রিয়াকরণ সরাসরি আপনার ডিভাইসে সম্পন্ন হয়।'
        ],
        bodyEn: [
          'Akhanei.Com is your everyday digital destination—combining browser-private smart tools, Bangladesh financial calculators, practical guides, and a trusted 64-district marketplace & community platform.',
          'Our mission is to provide fast, honest, bilingual digital utility without unnecessary friction or intrusive tracking.'
        ]
      },
      contact: {
        titleBn: 'যোগাযোগ করুন (Contact Akhanei.Com)',
        titleEn: 'Contact Us',
        bodyBn: [
          'ব্যবসায়িক অংশীদারিত্ব, বিজ্ঞাপন স্লট, টুলস বা মার্কেটপ্লেস সংক্রান্ত সহায়তার জন্য সরাসরি নিচের অফিসিয়াল ঠিকানায় যোগাযোগ করুন।'
        ],
        bodyEn: [
          'Reach our team directly via official phone, WhatsApp, or email for business partnerships, advertising slots, or user support.'
        ]
      },
      privacy_policy: {
        titleBn: 'গোপনীয়তা নীতি (Privacy Policy)',
        titleEn: 'Privacy Policy',
        bodyBn: [
          'এখানেই (Akhanei.Com) ব্যবহারকারীর তথ্যের গোপনীয়তাকে সর্বোচ্চ অগ্রাধিকার দেয়। আমাদের ফাইল, ছবি ও পিডিএফ টুলস সম্পূর্ণভাবে আপনার ব্রাউজারেই প্রক্রিয়াজাত হয়—কোনো ব্যক্তিগত ডকুমেন্ট সার্ভারে আপলোড করা হয় না।',
          'মার্কেটপ্লেস বা টিউটর কানেক্ট অ্যাকাউন্ট সংক্রান্ত তথ্য নিরাপদ এনক্রিপশন ও অ্যাক্সেস কন্ট্রোলের মাধ্যমে সংরক্ষিত থাকে। বিজ্ঞাপন ও বিশ্লেষণের জন্য Google AdSense বা Analytics ব্যবহারের ক্ষেত্রে কুকি নীতিমালা প্রযোজ্য হতে পারে।'
        ],
        bodyEn: [
          'Akhanei.Com respects your privacy. All client-side image, PDF, and utility tools process files directly inside your browser without uploading personal documents to external servers.',
          'Account and marketplace records are protected with role-based access control and encrypted authentication. Standard third-party cookies may apply where analytics or advertising partners are enabled.'
        ]
      },
      terms_page: {
        titleBn: 'ব্যবহারের শর্তাবলী (Terms of Service)',
        titleEn: 'Terms of Service',
        bodyBn: [
          'Akhanei.Com-এর সকল টুলস, ক্যালকুলেটর এবং গাইড সাধারণ তথ্য ও ব্যবহারিক সহায়তার উদ্দেশ্যে প্রদান করা হয়। কর, আইনগত বা বড় আর্থিক সিদ্ধান্তের আগে সংশ্লিষ্ট কর্তৃপক্ষ বা পেশাদার পরামর্শকের সাথে যাচাই করার পরামর্শ দেওয়া হলো।',
          'মার্কেটপ্লেস, ক্লাসিফায়েড ও রেন্টাল বিজ্ঞাপনে বৈধ পণ্য ও সঠিক তথ্য প্রদান করা বাধ্যতামূলক।'
        ],
        bodyEn: [
          'Tools, calculators, and guides on Akhanei.Com are provided for practical informational assistance. Please verify official tax, legal, or major financial decisions with licensed professionals or official authorities.',
          'Users posting marketplace, classified, or rental listings agree to provide accurate and lawful information.'
        ]
      },
      disclaimer: {
        titleBn: 'দায়মুক্তি (Disclaimer)',
        titleEn: 'Disclaimer',
        bodyBn: [
          'বাংলাদেশ ভ্যাট, আয়কর, রেমিট্যান্স ও অন্যান্য ক্যালকুলেটর ব্যবহারকারীর প্রদত্ত হার ও সর্বজনীন নিয়মের উপর ভিত্তি করে আনুমানিক হিসাব প্রদর্শন করে।',
          'নাগরিক ডিজিটাল সেবা গাইডগুলো সংশ্লিষ্ট সরকারি/প্রাতিষ্ঠানিক পোর্টালের তথ্যের সারসংক্ষেপ মাত্র; আমরা কোনো সরকারি সংস্থা নই।'
        ],
        bodyEn: [
          'Calculators and reference guides provide informational estimates based on user inputs and standard formulas. Akhanei.Com is an independent digital portal and is not affiliated with any government agency.',
          'Always confirm official fees, deadlines, and policy updates directly on official portals.'
        ]
      },
      affiliate_disclosure: {
        titleBn: 'অ্যাফিলিয়েট ডিসক্লোজার (Affiliate Disclosure)',
        titleEn: 'Affiliate Disclosure',
        bodyBn: [
          'ডিলস ও এআই টুলস সেকশনের কিছু বহিঃসংযোগে (External Links) অনুমোদিত অ্যাফিলিয়েট লিংক থাকতে পারে। এই লিংক ব্যবহার করে পণ্য বা সেবা কিনলে আপনার অতিরিক্ত কোনো খরচ হবে না, তবে প্ল্যাটফর্মটি পরিচালনায় সামান্য কমিশন পেতে পারে।',
          'সকল ডিলস ও টুলস স্বচ্ছ মানদণ্ডের ভিত্তিতে উপস্থাপন করা হয়।'
        ],
        bodyEn: [
          'Some outbound links in our Deals and AI Directory sections may be affiliate links (marked appropriately). If you choose to purchase through them, Akhanei.Com may earn a small commission at zero extra cost to you.',
          'Editorial recommendations remain independent and transparent.'
        ]
      }
    };

    const doc = legalContent[view];
    const paragraphs = isEn ? doc.bodyEn : doc.bodyBn;

    return (
      <div className="mx-auto max-w-4xl px-4 lg:px-8 py-10 space-y-6">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('common.back_home')}</span>
        </button>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0284C7] dark:text-sky-400">
            <ShieldCheck className="h-4 w-4" />
            <span>Akhanei.Com · {isEn ? 'Trust & Compliance' : 'বিশ্বস্ততা ও নীতিমালা'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white">
            {isEn ? doc.titleEn : doc.titleBn}
          </h1>
          <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {view === 'contact' && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                <Phone className="h-4 w-4 text-[#0284C7] mb-1.5" />
                <div className="font-bold text-slate-900 dark:text-white">{isEn ? 'Phone / WhatsApp' : 'ফোন / হোয়াটসঅ্যাপ'}</div>
                <div className="font-mono text-slate-600 dark:text-slate-300 mt-0.5">{systemSettings.contactPhone}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                <Mail className="h-4 w-4 text-[#DC2626] mb-1.5" />
                <div className="font-bold text-slate-900 dark:text-white">{isEn ? 'Email' : 'ইমেইল'}</div>
                <div className="font-mono text-slate-600 dark:text-slate-300 mt-0.5">
                  {systemSettings.contactEmail || 'info.akhanei@gmail.com'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                <MapPin className="h-4 w-4 text-[#0B2545] dark:text-sky-400 mb-1.5" />
                <div className="font-bold text-slate-900 dark:text-white">{isEn ? 'Office' : 'ঠিকানা'}</div>
                <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                  {isEn ? 'Gulshan-2, Dhaka 1212, Bangladesh' : 'গুলশান-২, ঢাকা ১২১২, বাংলাদেশ'}
                </div>
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  const metaMap: Record<
    string,
    {
      icon: React.ComponentType<{ className?: string }>;
      titleBn: string;
      titleEn: string;
      descBn: string;
      descEn: string;
      phaseLabelBn: string;
      phaseLabelEn: string;
    }
  > = {
    tools: {
      icon: Wrench,
      titleBn: 'স্মার্ট ফাইল, ইমেজ ও দৈনন্দিন টুলস হাব',
      titleEn: 'Smart File, Image & Everyday Tools Hub',
      descBn:
        'ব্রাউজারের ভেতরেই সম্পূর্ণ নিরাপদে ব্যবহার করুন ইমেজ কম্প্রেসর, WebP/PNG/JPG কনভার্টার, পিডিএফ মার্জ/স্প্লিট, QR কোড, পাসওয়ার্ড ও কারেন্সি কনভার্টার।',
      descEn:
        'Browser-private image compressor, WebP converter, PDF merge/split, QR code generator, password strength tools, and currency converters.',
      phaseLabelBn: 'ফেজ ৩-এ প্রতিটি ইন্টারঅ্যাক্টিভ টুল যুক্ত করা হবে',
      phaseLabelEn: 'Interactive client-side tool workspaces launch in Phase 3'
    },
    calculators: {
      icon: Calculator,
      titleBn: 'বাংলাদেশ ফাইন্যান্স ও দৈনন্দিন ক্যালকুলেটর হাব',
      titleEn: 'Bangladesh Finance & Everyday Calculators',
      descBn:
        'ভ্যাট ও আয়কর, ২.৫% রেমিট্যান্স প্রণোদনা, ফ্রিল্যান্সার আয়, লোন EMI, DPS ও প্রফিট মার্জিন ক্যালকুলেটর।',
      descEn:
        'Bangladesh VAT & Income Tax, 2.5% Remittance Incentive, Freelancer Income, Loan EMI, DPS & Profit Margin estimators.',
      phaseLabelBn: 'ফেজ ৩-এ পূর্ণাঙ্গ ক্যালকুলেটর ইঞ্জিন সক্রিয় হবে',
      phaseLabelEn: 'Interactive Bangladesh & financial calculators activate in Phase 3'
    },
    deals: {
      icon: Tag,
      titleBn: 'ডিলস, অফার ও প্রাইস কম্পারিজন হাব',
      titleEn: 'Deals, Offers & Price Comparison Hub',
      descBn: 'যাচাইকৃত মার্কেটপ্লেস ডিলস, ডিসকাউন্ট ও সাশ্রয়ী অফারের কেন্দ্রীয় হাব।',
      descEn: 'Curated deals, price drops, and marketplace offers across trusted categories.',
      phaseLabelBn: 'ফেজ ৪-এ ডিলস ও প্রাইস তুলনা ক্যাটালগ যুক্ত হবে',
      phaseLabelEn: 'Full Deals & Price Comparison database launches in Phase 4'
    },
    ai_tools: {
      icon: Cpu,
      titleBn: 'এআই টুলস ও প্রোডাক্টিভিটি ডিরেক্টরি',
      titleEn: 'AI Tools & Productivity Directory',
      descBn: 'লেখা, ডিজাইন, প্রোগ্রামিং ও ব্যবসার জন্য উপযুক্ত এআই টুলসের যাচাইকৃত ডিরেক্টরি।',
      descEn: 'Searchable directory of practical AI software across writing, design, coding, and business.',
      phaseLabelBn: 'ফেজ ৪-এ ফিল্টারযোগ্য এআই ডিরেক্টরি যুক্ত হবে',
      phaseLabelEn: 'Searchable AI Directory launches in Phase 4'
    },
    bd_services: {
      icon: Globe,
      titleBn: 'বাংলাদেশ ডিজিটাল সেবা ও নাগরিক তথ্য কেন্দ্র',
      titleEn: 'Bangladesh Digital Services & Citizen Guides',
      descBn: 'এনআইডি, ই-পাসপোর্ট, জন্ম নিবন্ধন, ই-টিন, ড্রাইভিং লাইসেন্স ও সরকারি চাকরির প্রস্তুতি গাইড।',
      descEn: 'Structured official checklists and portal links for NID, e-Passport, Birth Reg, e-TIN, and more.',
      phaseLabelBn: 'ফেজ ৪-এ ধাপে ধাপে ডিজিটাল সেবা গাইড যুক্ত হবে',
      phaseLabelEn: 'Complete Bangladesh e-Service guides launch in Phase 4'
    },
    guides: {
      icon: BookOpen,
      titleBn: 'এভারগ্রিন নলেজ গাইড ও প্র্যাকটিক্যাল টিউটোরিয়াল',
      titleEn: 'Evergreen Knowledge Guides & Tutorials',
      descBn: 'অনলাইন ব্যবসা, ডিজিটাল নিরাপত্তা, ফ্রিল্যান্সিং ও দৈনন্দিন প্রযুক্তির ব্যবহারিক গাইড।',
      descEn: 'Practical evergreen guides on digital productivity, online business, and tech in Bangladesh.',
      phaseLabelBn: 'ফেজ ৪-এ সম্পূর্ণ আর্টিকেল ও গাইড পোর্টাল যুক্ত হবে',
      phaseLabelEn: 'Full knowledge guides repository launches in Phase 4'
    }
  };

  const meta = metaMap[view] || metaMap.tools;
  const Icon = meta.icon;
  const entries = PORTAL_CATALOG_ENTRIES.filter(e => e.category === view);

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('common.back_home')}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <Lock className="h-3.5 w-3.5 text-[#0284C7]" />
          <span>{isEn ? meta.phaseLabelEn : meta.phaseLabelBn}</span>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B2545] text-white shrink-0 dark:bg-sky-600">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white">
                {isEn ? meta.titleEn : meta.titleBn}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">
                {isEn ? meta.descEn : meta.descBn}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('marketplace', { marketCategory: 'all' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B2545] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t('hero.cta_market')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {entries.map(item => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="space-y-2">
                {(item.badgeEn || item.badgeBn) && (
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                    {isEn ? item.badgeEn : item.badgeBn}
                  </p>
                )}
                <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white">
                  {isEn ? item.titleEn : item.titleBn}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isEn ? item.descEn : item.descBn}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t('portal.phase_note')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
