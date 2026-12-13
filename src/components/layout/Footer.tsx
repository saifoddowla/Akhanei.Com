/**
 * @license
 * Akhanei (এখানেই) — Bilingual Footer with Smart Portal, Marketplace, Legal & Staff Authorization Trigger
 */

import React, { useState } from 'react';
import { useApp, PolicyModalKey } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_ICON, handleMediaError } from '../../utils/media';
import { ResponsiveModal } from '../common/ResponsiveModal';
import {
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Lock,
  ShieldCheck,
  Droplets,
  ArrowUp,
  MessageSquare,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

export const Footer: React.FC = () => {
  const {
    language,
    currentView,
    setCurrentView,
    systemSettings,
    setIsStaffLoginModalOpen,
    activePolicyModal,
    setActivePolicyModal,
    currentUser,
    isStaffMember,
    idToken,
    showNotification,
    t
  } = useApp();

  const isEn = language === 'en';
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [fbCategory, setFbCategory] = useState<'general' | 'bug' | 'feature' | 'content' | 'safety'>('general');
  const [fbRating, setFbRating] = useState<'helpful' | 'needs_work'>('helpful');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSending, setFbSending] = useState(false);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fbMessage.trim().length < 3 || fbSending) return;
    setFbSending(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          category: fbCategory,
          rating: fbRating,
          message: fbMessage.trim(),
          viewName: currentView,
          pagePath: typeof window !== 'undefined' ? window.location.pathname : '/'
        })
      });
      if (res.ok) {
        setFbMessage('');
        setIsFeedbackOpen(false);
        showNotification(
          isEn
            ? 'Thank you! Your anonymized feedback has been sent to our team.'
            : 'ধন্যবাদ! আপনার মূল্যবান মতামত আমাদের টিমের কাছে পৌঁছেছে।'
        );
      } else {
        const json = await res.json().catch(() => ({}));
        showNotification(String(json?.error || (isEn ? 'Could not submit feedback.' : 'মতামত পাঠানো যায়নি।')));
      }
    } catch {
      showNotification(isEn ? 'Network error sending feedback.' : 'নেটওয়ার্ক সমস্যার কারণে মতামত পাঠানো যায়নি।');
    } finally {
      setFbSending(false);
    }
  };

  const POLICY_CONTENT: Record<Exclude<PolicyModalKey, null>, { title: string; body: string }> = {
    privacy: {
      title: isEn ? 'Privacy Policy' : 'গোপনীয়তা নীতি (Privacy Policy)',
      body: isEn
        ? 'Akhanei.Com processes all browser-based image, PDF, and utility tools locally on your device. Marketplace and account records are secured via encrypted authentication.'
        : 'এখানেই (Akhanei) আপনার ব্যক্তিগত তথ্য, মোবাইল নম্বর, ইমেইল এবং লেনদেনের বিবরণ সর্বোচ্চ এনক্রিপশনের মাধ্যমে সুরক্ষিত রাখে এবং ফাইল টুলস সম্পূর্ণ ব্রাউজারেই প্রসেস হয়।'
    },
    terms: {
      title: isEn ? 'Terms of Service' : 'ব্যবহারের শর্তাবলী (Terms of Service)',
      body: isEn
        ? 'Tools, calculators, and guides are provided for general practical reference. Marketplace sellers and buyers agree to post only lawful products and accurate listings.'
        : 'এখানেই প্ল্যাটফর্মে বৈধ নতুন পণ্য, পুরাতন পণ্য, ডিজিটাল সফটওয়্যার ও রিসেলিং পণ্য ক্রয়-বিক্রয় করা যাবে। যেকোনো অবৈধ বা প্রতারণামূলক বিজ্ঞাপন তাৎক্ষণিকভাবে বাতিল করা হবে।'
    },
    refund: {
      title: isEn ? 'Refund & Buyer Protection Policy' : 'রিফান্ড ও ক্রয় সুরক্ষা নীতিমালা',
      body: isEn
        ? 'Verified defective digital items qualify for a 7-day refund claim. For local classifieds and used goods, always inspect items directly before payment.'
        : 'ডিজিটাল পণ্যে ত্রুটি থাকলে ৭ দিনের মধ্যে প্রমাণসহ ক্লেইম করলে রিফান্ড প্রদান করা হয়। ক্লাসিফায়েড ও পুরাতন পণ্যের ক্ষেত্রে সরাসরি পণ্য দেখে যাচাই করে মূল্য পরিশোধের পরামর্শ দেওয়া হয়।'
    },
    kyc: {
      title: isEn ? 'Advertiser & Vendor KYC Compliance' : 'বিজ্ঞাপনদাতা ও ভেন্ডর KYC কমপ্লায়েন্স',
      body: isEn
        ? 'National ID (NID), Trade License, or TIN verification is required for paid ad placements and verified vendor accounts.'
        : 'পেইড বিজ্ঞাপন স্লট বুকিং ও ভেরিফায়েড ভেন্ডর হিসেবে ব্যবসা পরিচালনার জন্য জাতীয় পরিচয়পত্র (NID), ট্রেড লাইসেন্স অথবা টিআইএন (TIN) সনদপত্র যাচাইকরণ বাধ্যতামূলক।'
    }
  };

  const closePolicy = () => {
    setActivePolicyModal(null);
    if (
      typeof window !== 'undefined' &&
      ['#privacy', '#terms', '#refund', '#kyc'].includes(window.location.hash.toLowerCase())
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-6">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center">
              <img
                src={BRAND_LOGO_IMAGE}
                alt="Akhanei.Com"
                width={215}
                height={76}
                data-no-watermark="true"
                onError={e => handleMediaError(e, BRAND_LOGO_ICON)}
                className="h-14 sm:h-16 w-auto max-w-[180px] sm:max-w-[220px] rounded-xl object-contain shadow-sm"
              />
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-md leading-relaxed">
              {t('brand.tagline')} — {t('brand.description')}
            </p>

            <div className="space-y-2 text-xs text-slate-800 dark:text-slate-200 font-medium">
              <a
                href={`tel:${systemSettings.contactPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 font-mono hover:text-[#0284C7] dark:hover:text-sky-400"
              >
                <Phone className="h-4 w-4 text-[#0284C7] dark:text-sky-400 shrink-0" />
                <span>{t('footer.contact_channel')}: {systemSettings.contactPhone}</span>
              </a>
              <a
                href={`mailto:${systemSettings.contactEmail || 'info.akhanei@gmail.com'}`}
                className="flex items-center gap-2 font-mono hover:text-[#0284C7] dark:hover:text-sky-400"
              >
                <Mail className="h-4 w-4 text-[#DC2626] shrink-0" />
                <span>{systemSettings.contactEmail || 'info.akhanei@gmail.com'}</span>
              </a>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#0B2545] dark:text-sky-400 shrink-0" />
                <span>{t('footer.office_addr')}</span>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCurrentView('lost_found', { lfTab: 'all' })}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#0284C7] transition-colors"
              >
                <span>{t('footer.lf_cta')}</span>
              </button>
            </div>
          </div>

          {/* Col 1: Smart Portal & Tools */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2545] dark:text-white">
              {t('footer.col_portal')}
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('tools')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.tools')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('calculators')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.calculators')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('deals')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.deals')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('ai_tools')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.ai_tools')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('bd_services')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.bd_services')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('education_jobs')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left font-bold"
                >
                  {t('nav.education_jobs')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('guides')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.guides')}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 2: Marketplace */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2545] dark:text-white">
              {t('footer.col_market')}
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'official' })}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('footer.link_official_store')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'new_goods' })}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('footer.link_new_goods')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'scripts' })}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('footer.link_scripts')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('marketplace', { marketCategory: 'dropshipping' })}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('footer.link_dropship')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('directory')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('footer.link_directory')}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Classifieds & Social Service */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2545] dark:text-white">
              {t('footer.col_classifieds')}
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentView('classifieds', {
                      subFilter: 'all',
                      condition: 'all',
                      category: 'used_vehicles'
                    })
                  }
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('footer.link_vehicles')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentView('classifieds', {
                      subFilter: 'all',
                      condition: 'all',
                      category: 'property'
                    })
                  }
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('footer.link_property')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('rentals')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left font-bold"
                >
                  {t('nav.rentals')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('lost_found', { lfTab: 'all' })}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left font-bold"
                >
                  {t('nav.lost_found')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('blood_donors')}
                  className="inline-flex items-center gap-1 font-bold text-[#DC2626] hover:underline dark:text-red-400 text-left"
                >
                  <Droplets className="h-3.5 w-3.5" /> {t('nav.blood_donors')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.history.pushState(null, '', '/tutorconnect');
                    }
                    setCurrentView('tutorconnect');
                  }}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left font-bold"
                >
                  {t('nav.tutorconnect')}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Business & Legal */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2545] dark:text-white">
              {t('footer.col_business')}
            </p>
            <ul className="space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('advertise')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.advertise')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('affiliate')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.affiliate')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('vendor_portal')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('nav.vendor_portal')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('about')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('legal.about')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('contact')}
                  className="hover:text-[#0284C7] dark:hover:text-sky-400 transition-colors text-left"
                >
                  {t('legal.contact')}
                </button>
              </li>
              <li>
                <a
                  href={systemSettings.facebookUrl || 'https://www.facebook.com/akhaneicom'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#0284C7] dark:hover:text-sky-400"
                >
                  <span>Facebook</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Methods & Interactive Policy Links */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300 lg:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="font-bold text-slate-900 dark:text-white">{t('footer.payment_label')}</span>
            <span className="rounded bg-blue-50 px-2.5 py-1 text-blue-900 font-bold border border-blue-200 dark:bg-slate-800 dark:text-sky-300 dark:border-slate-700">SSLCOMMERZ</span>
            <span className="rounded bg-orange-50 px-2.5 py-1 text-orange-800 font-bold border border-orange-200 dark:bg-slate-800 dark:text-orange-300 dark:border-slate-700">bKash</span>
            <span className="rounded bg-orange-50 px-2.5 py-1 text-orange-800 font-bold border border-orange-200 dark:bg-slate-800 dark:text-orange-300 dark:border-slate-700">Nagad</span>
            <span className="rounded bg-blue-50 px-2.5 py-1 text-blue-800 font-bold border border-blue-200 dark:bg-slate-800 dark:text-sky-300 dark:border-slate-700">Rocket</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
            <button type="button" onClick={() => setCurrentView('privacy_policy')} className="hover:text-[#0284C7] underline-offset-2 hover:underline">
              {t('legal.privacy')}
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => setCurrentView('terms_page')} className="hover:text-[#0284C7] underline-offset-2 hover:underline">
              {t('legal.terms')}
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => setCurrentView('disclaimer')} className="hover:text-[#0284C7] underline-offset-2 hover:underline">
              {t('legal.disclaimer')}
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => setCurrentView('affiliate_disclosure')} className="hover:text-[#0284C7] underline-offset-2 hover:underline">
              {t('legal.affiliate_disclosure')}
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => setActivePolicyModal('kyc')} className="hover:text-[#0284C7] underline-offset-2 hover:underline">
              KYC
            </button>
          </div>
        </div>

        {/* Bottom Copyright & Discrete Staff Authorization Trigger */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} —{' '}
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="font-mono font-bold text-[#0284C7] hover:underline dark:text-sky-400"
            >
              akhanei.com
            </button>{' '}
            {t('footer.rights')}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-sky-200 transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>{isEn ? 'Feedback' : 'মতামত / সমস্যা'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              aria-label={t('footer.go_top')}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#0284C7] transition-colors"
            >
              <ArrowUp className="h-4 w-4" />
              <span>{t('footer.go_top')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (currentUser && currentUser.role === 'master_super_admin') {
                  setCurrentView('master_root');
                } else if (currentUser && isStaffMember) {
                  setCurrentView('admin');
                } else {
                  setIsStaffLoginModalOpen(true);
                }
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-[#0B2545] hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-sky-700 transition-colors"
            >
              <Lock className="h-3.5 w-3.5 text-[#DC2626]" />
              <span>{t('header.staff_portal')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Viewport-Safe Policy Modal */}
      <ResponsiveModal
        isOpen={Boolean(activePolicyModal)}
        onClose={closePolicy}
        maxWidthClass="max-w-lg"
        badge={
          <div className="flex items-center gap-1.5 text-[#0284C7] dark:text-sky-400">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-extrabold uppercase">Akhanei.Com</span>
          </div>
        }
        title={activePolicyModal ? POLICY_CONTENT[activePolicyModal].title : ''}
        footer={
          <button
            type="button"
            onClick={closePolicy}
            className="w-full min-h-[42px] rounded-xl bg-[#0B2545] py-2.5 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
          >
            {t('footer.policy_close')}
          </button>
        }
      >
        {activePolicyModal && (
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {POLICY_CONTENT[activePolicyModal].body}
          </p>
        )}
      </ResponsiveModal>

      {/* Privacy-Safe User Feedback Modal */}
      <ResponsiveModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        maxWidthClass="max-w-md"
        badge={
          <div className="flex items-center gap-1.5 text-[#0284C7] dark:text-sky-400">
            <MessageSquare className="h-4 w-4" />
            <span className="text-xs font-extrabold uppercase">Akhanei.Com Feedback</span>
          </div>
        }
        title={isEn ? 'Share Product Feedback or Report an Issue' : 'মতামত বা সমস্যার কথা জানান'}
      >
        <form onSubmit={handleSubmitFeedback} className="space-y-4">
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            {isEn
              ? 'No email or phone number is collected. Tell us what works well or what we should improve.'
              : 'এখানে কোনো ইমেইল বা ফোন নম্বর সংগ্রহ করা হয় না। প্ল্যাটফর্ম উন্নয়নে আপনার পরামর্শ বা কোনো ত্রুটি থাকলে লিখুন।'}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFbRating('helpful')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                fbRating === 'helpful'
                  ? 'border-[#0284C7] bg-sky-50 text-[#0B2545] dark:bg-sky-950/60 dark:text-sky-200'
                  : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              <span>{isEn ? 'Helpful / Good' : 'ভালো লেগেছে'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFbRating('needs_work')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                fbRating === 'needs_work'
                  ? 'border-[#F97316] bg-orange-50 text-orange-950 dark:bg-orange-950/50 dark:text-orange-200'
                  : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              <span>{isEn ? 'Needs Improvement' : 'উন্নতি প্রয়োজন'}</span>
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isEn ? 'Topic' : 'বিষয়'}
            </label>
            <select
              value={fbCategory}
              onChange={e => setFbCategory(e.target.value as typeof fbCategory)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="general">{isEn ? 'General Feedback' : 'সাধারণ মতামত'}</option>
              <option value="bug">{isEn ? 'Technical Issue / Bug' : 'কারিগরি ত্রুটি / বাগ'}</option>
              <option value="feature">{isEn ? 'Feature Suggestion' : 'নতুন ফিচারের অনুরোধ'}</option>
              <option value="content">{isEn ? 'Guide / Deal / Info Update' : 'তথ্য বা ডিল আপডেট'}</option>
              <option value="safety">{isEn ? 'Listing Trust & Safety' : 'বিজ্ঞাপনের নিরাপত্তা রিপোর্ট'}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isEn ? 'Details' : 'বিস্তারিত'}
            </label>
            <textarea
              rows={3}
              required
              minLength={3}
              maxLength={1000}
              value={fbMessage}
              onChange={e => setFbMessage(e.target.value)}
              placeholder={
                isEn ? 'Write your feedback or suggestion here...' : 'আপনার মতামত বা পরামর্শ সংক্ষেপে লিখুন...'
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={fbSending || fbMessage.trim().length < 3}
            className="w-full min-h-[42px] rounded-xl bg-[#0B2545] py-2.5 text-xs font-bold text-white hover:bg-[#0284C7] disabled:opacity-60 transition-colors"
          >
            {fbSending
              ? isEn ? 'Submitting...' : 'পাঠানো হচ্ছে...'
              : isEn ? 'Submit Anonymized Feedback' : 'মতামত পাঠান'}
          </button>
        </form>
      </ResponsiveModal>
    </footer>
  );
};
