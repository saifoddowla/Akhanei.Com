/**
 * @license
 * Akhanei (এখানেই) — Self-Service Paid Advertising Booking & Advertiser KYC Portal (Left Vertical Sidebar)
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MultiImageUploader } from '../common/MultiImageUploader';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { PaymentMethod } from '../../types';
import {
  Calendar,
  ShieldCheck,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Sparkles,
  BarChart3,
  Lock,
  Building2,
  Phone,
  Table,
  LogIn,
  ReceiptText,
  Monitor,
  Layers,
  CreditCard
} from 'lucide-react';

export const AdvertisePortal: React.FC = () => {
  const {
    adPlacements,
    adBookings,
    checkAdSlotAvailability,
    createAdBooking,
    currentUser,
    idToken,
    kycDocs,
    submitAdvertiserKYC,
    systemSettings,
    setAuthModalMode,
    setIsAuthModalOpen,
    showNotification,
    language,
    t
  } = useApp();

  const isEn = language === 'en';
  const todayIso = new Date().toISOString().slice(0, 10);
  const nextWeekIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [activeTab, setActiveTab] = useState<'book' | 'kyc' | 'campaigns'>('book');
  const [isRateCardOpen, setIsRateCardOpen] = useState(false);
  const [selectedPlacementId, setSelectedPlacementId] = useState<string>(adPlacements[0]?.id || '');
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState(nextWeekIso);
  const [organizationName, setOrganizationName] = useState('');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');
  const [bannerImageUrl, setBannerImageUrl] = useState('/assets/images/hero_marketplace_banner_1794403414177.jpg');
  const [targetUrl, setTargetUrl] = useState('https://akhanei.com');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
  const [txRef, setTxRef] = useState(`ADV-${Math.floor(10000000 + Math.random() * 90000000)}`);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // KYC Form State
  const [kycIdType, setKycIdType] = useState<'nid' | 'trade_license' | 'tin_certificate'>('trade_license');
  const [kycDocNumber, setKycDocNumber] = useState('');
  const [kycCompany, setKycCompany] = useState('');
  const [kycImages, setKycImages] = useState<string[]>([]);

  React.useEffect(() => {
    if (currentUser?.phone && !contactPhone) {
      setContactPhone(currentUser.phone);
    }
  }, [currentUser?.phone, contactPhone]);

  const selectedPlacement = adPlacements.find(p => p.id === selectedPlacementId) || adPlacements[0];

  // Calculate Duration & Pricing
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  const calculatedDays = Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));
  const calculatedTotalPaisa = calculatedDays * (selectedPlacement ? selectedPlacement.pricePerDayPaisa : 0);

  // Check Availability
  const isSlotAvailable = checkAdSlotAvailability(selectedPlacementId, startDate, endDate);

  // Current user's KYC status (optional badge)
  const userKyc = currentUser ? kycDocs.find(k => k.advertiserId === currentUser.id) : undefined;
  const isKycApproved = Boolean(userKyc?.status === 'approved' || currentUser?.isKycVerified);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (!organizationName.trim()) {
      showNotification(
        isEn ? 'Please enter your business or brand name.' : 'আপনার প্রতিষ্ঠান বা ব্র্যান্ডের নাম লিখুন।'
      );
      return;
    }
    if (!isSlotAvailable) return;

    setIsSubmitting(true);
    const res = await createAdBooking({
      placementId: selectedPlacementId,
      startDate,
      endDate,
      bannerImageUrl,
      targetUrl,
      paymentMethod,
      txRef,
      organizationName: organizationName.trim(),
      contactPhone: contactPhone.trim() || currentUser.phone
    });
    setIsSubmitting(false);
    if (!res.success) {
      showNotification(res.error || (isEn ? 'Could not book this ad slot.' : 'বিজ্ঞাপন স্লট বুক করা যায়নি।'));
      return;
    }
    setTxRef(`ADV-${Math.floor(10000000 + Math.random() * 90000000)}`);
    setActiveTab('campaigns');
  };

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (!kycDocNumber) return;

    await submitAdvertiserKYC(
      kycIdType,
      kycDocNumber,
      kycImages[0] || '/assets/images/hero_marketplace_banner_1794403414177.jpg',
      kycCompany || currentUser.name
    );
  };

  const SIDEBAR_ITEMS = [
    { id: 'book', label: isEn ? 'Ad Slots & Booking' : 'বিজ্ঞাপন স্লট ও বুকিং', icon: Calendar },
    { id: 'kyc', label: isEn ? 'KYC Verification' : 'KYC ভেরিফিকেশন', icon: ShieldCheck },
    {
      id: 'campaigns',
      label: isEn ? `Active Campaigns (${adBookings.length})` : `চলমান ক্যাম্পেইন (${adBookings.length})`,
      icon: BarChart3
    }
  ] as const;

  return (
    <div className="py-8 space-y-6 text-[#0F172A] dark:text-slate-100">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-orange-50 p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 border border-blue-200 px-3.5 py-1 text-xs font-bold text-blue-900 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800">
            <Sparkles className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            <span>
              {isEn
                ? 'High-Impact Direct Sponsorship Placement Network'
                : 'হাই-ইমপ্যাক্ট ডিরেক্ট স্পনসরশিপ প্লেসমেন্ট নেটওয়ার্ক'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            {isEn ? 'Advertise on Akhanei.Com' : 'এখানেই (Akhanei)-তে বিজ্ঞাপন দিন'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {isEn
              ? 'Reach active Bangladeshi digital buyers, developers, classifieds users, and businesses. Real-time slot availability, transparent rate cards, and direct campaign analytics.'
              : 'লক্ষাধিক বাংলাদেশি সক্রিয় ডিজিটাল ক্রেতা, ডেভেলপার, ক্লাসিফায়েড ব্যবহারকারী এবং ব্যবসা প্রতিষ্ঠানের কাছে পৌঁছান। রিয়েল-টাইম স্লট বুকিং, স্বচ্ছ মূল্য তালিকা এবং সরাসরি ক্যাম্পেইন অ্যানালিটিক্স।'}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-800 dark:text-slate-200 font-semibold">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-blue-700" />
              <span>{isEn ? 'Zero Double-Booking Guarantee' : 'জিরো ডাবল-বুকিং নিশ্চয়তা'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-orange-600" />
              <span>{isEn ? 'Admin-Approved Paid Slots' : 'অ্যাডমিন অনুমোদিত পেইড স্লট'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-blue-700" />
              <span>{isEn ? 'Live Impressions & Clicks' : 'লাইভ ইমপ্রেশন ও ক্লিক'}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsRateCardOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <ReceiptText className="h-4 w-4" />
              <span>{isEn ? 'View Detailed Rate Card' : 'বিস্তারিত বিজ্ঞাপন ও ব্যানার রেট কার্ড দেখুন'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Left Vertical Sidebar + Workspace */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-68 shrink-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-28">
          <nav className="flex flex-col gap-1">
            {SIDEBAR_ITEMS.map(item => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsRateCardOpen(true)}
              className="flex items-center justify-between gap-2 w-full rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2.5 text-xs font-extrabold text-blue-900 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-200 dark:hover:bg-blue-950/70 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ReceiptText className="h-4 w-4 text-blue-700 dark:text-sky-400 shrink-0" />
                <span>{isEn ? 'Detailed Rate Card' : 'বিস্তারিত রেট কার্ড'}</span>
              </span>
              {!currentUser && <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />}
            </button>
          </div>

          {!currentUser && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 p-2 space-y-2">
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                {isEn ? 'Sign in to book an ad slot or submit KYC.' : 'স্লট বুকিং বা KYC জমা দিতে লগইন করুন।'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="w-full rounded-xl bg-orange-600 py-2 text-xs font-bold text-white hover:bg-orange-700"
              >
                {isEn ? 'Advertiser Login' : 'বিজ্ঞাপনদাতা লগইন'}
              </button>
            </div>
          )}
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* KYC PANEL */}
          {activeTab === 'kyc' && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-blue-700" />
                    <h2 className="text-base font-extrabold text-[#0F172A] dark:text-white">
                      {isEn ? 'Advertiser Identity & KYC Compliance' : 'বিজ্ঞাপনদাতা পরিচয় ও KYC কমপ্লায়েন্স'}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    {isEn
                      ? 'To keep platform sponsorships transparent, advertisers must verify with a Trade License, NID, or TIN.'
                      : 'প্ল্যাটফর্মের স্বচ্ছতা বজায় রাখতে বিজ্ঞাপনদাতাদের অবশ্যই ট্রেড লাইসেন্স বা জাতীয় পরিচয়পত্র জমা দিতে হবে।'}
                  </p>
                </div>

                <div>
                  {isKycApproved ? (
                    <span className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-700" />{' '}
                      {isEn ? 'KYC Verified (Active)' : 'KYC ভেরিফায়েড (সক্রিয়)'}
                    </span>
                  ) : userKyc?.status === 'pending' ? (
                    <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                      <AlertTriangle className="h-3.5 w-3.5" /> {isEn ? 'Under Review' : 'পর্যালোচনাধীন'}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                      {isEn ? 'Verification Needed' : 'তথ্য প্রয়োজন'}
                    </span>
                  )}
                </div>
              </div>

              {!isKycApproved && (
                <form onSubmit={handleKycSubmit} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {isEn ? 'Document Type' : 'ডকুমেন্টের ধরন'}
                    </label>
                    <select
                      value={kycIdType}
                      onChange={e => setKycIdType(e.target.value as typeof kycIdType)}
                      aria-label={isEn ? 'Document Type' : 'ডকুমেন্টের ধরন'}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <option value="trade_license">
                        {isEn ? 'Trade License' : 'ট্রেড লাইসেন্স (Trade License)'}
                      </option>
                      <option value="nid">{isEn ? 'National ID (NID)' : 'জাতীয় পরিচয়পত্র (National ID)'}</option>
                      <option value="tin_certificate">
                        {isEn ? 'TIN Certificate' : 'টিআইএন সার্টিফিকেট (TIN)'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {isEn ? 'Company / Organization Name' : 'কোম্পানি বা প্রতিষ্ঠানের নাম'}
                    </label>
                    <input
                      type="text"
                      placeholder={isEn ? 'e.g. Apex Communications Ltd.' : 'যেমন: এপেক্স কমিউনিকেশনস লি.'}
                      value={kycCompany}
                      onChange={e => setKycCompany(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {isEn ? 'Document Registration Number *' : 'ডকুমেন্ট রেজিস্ট্রেশন নম্বর *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isEn ? 'e.g. TRAD/DSCC/019482/2026' : 'যেমন: TRAD/DSCC/019482/2026'}
                      value={kycDocNumber}
                      onChange={e => setKycDocNumber(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <MultiImageUploader
                      images={kycImages}
                      onChange={setKycImages}
                      maxImages={1}
                      entityType="kyc"
                      isPrivate={true}
                      idToken={idToken}
                      label={
                        isEn
                          ? 'Upload NID / Trade License / TIN Document (Private & Encrypted)'
                          : 'NID / ট্রেড লাইসেন্স / TIN ডকুমেন্টের ছবি আপলোড (সুরক্ষিত ও প্রাইভেট)'
                      }
                    />
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                      {isEn
                        ? 'Security: KYC documents stay private and are visible only to verification officers and the Master Super Admin.'
                        : 'সুরক্ষা: KYC ডকুমেন্ট সর্বদা প্রাইভেট থাকে এবং শুধুমাত্র যাচাই কর্মকর্তা ও মাস্টার সুপার অ্যাডমিন দেখতে পারেন।'}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-800 transition-colors shadow-sm"
                    >
                      <Upload className="h-3.5 w-3.5" /> {isEn ? 'Submit KYC Verification' : 'KYC জমা দিন'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* BOOKING PANEL */}
          {activeTab === 'book' && (
            <>
              {/* Login-Gated Rate Chart Section */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Table className="h-5 w-5 text-blue-700 dark:text-sky-400" />
                    <div>
                      <h2 className="text-base font-extrabold text-[#0F172A] dark:text-white">
                        {isEn ? 'Ad Rate Chart & Slot Packages' : 'বিজ্ঞাপন রেট চার্ট ও স্লট প্যাকেজ (Ad Rate Chart)'}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {isEn
                          ? 'Pricing across 6 premium site positions — campaigns go live after payment & Admin approval.'
                          : 'সাইটের ৬টি প্রিমিয়াম পজিশনের মূল্য তালিকা — পেমেন্ট ও অ্যাডমিন অনুমোদনের পর তাৎক্ষণিক লাইভ হয়।'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsRateCardOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/50 dark:text-sky-300 transition-colors cursor-pointer"
                    >
                      <ReceiptText className="h-3.5 w-3.5" />
                      <span>{isEn ? 'Open Rate Card Popup' : 'বিস্তারিত রেট কার্ড পপআপ'}</span>
                    </button>
                    {currentUser ? (
                      <span className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                        {isEn ? 'Rate Chart Unlocked ✓' : 'রেট চার্ট আনলকড ✓'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                        <Lock className="h-3.5 w-3.5" /> {isEn ? 'Login Required' : 'লগইন প্রয়োজন'}
                      </span>
                    )}
                  </div>
                </div>

                {!currentUser ? (
                  <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/70 p-6 text-center space-y-3 dark:border-blue-800 dark:bg-blue-950/30">
                    <Lock className="mx-auto h-8 w-8 text-blue-700 dark:text-sky-400" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {isEn
                          ? 'Please sign in to view the Ad Rate Chart (৳)'
                          : 'বিজ্ঞাপন রেট চার্ট (৳) দেখতে অনুগ্রহ করে লগইন করুন'}
                      </h3>
                      <p className="text-xs text-slate-700 dark:text-slate-300 max-w-md mx-auto">
                        {isEn
                          ? 'Sign in with your mobile number or Google account to unlock daily, weekly, and monthly pricing for every ad slot.'
                          : 'আমাদের প্রতিটি বিজ্ঞাপন স্লটের দৈনিক, সাপ্তাহিক ও মাসিক রেট চার্ট দেখতে আপনার মোবাইল নম্বর বা গুগল অ্যাকাউন্ট দিয়ে লগইন করুন।'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalMode('login');
                        setIsAuthModalOpen(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800 transition-colors"
                    >
                      <LogIn className="h-4 w-4" />{' '}
                      {isEn ? 'Sign In to View Rate Chart' : 'লগইন করে রেট চার্ট দেখুন'}
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">{isEn ? 'Slot & Position' : 'স্লট ও অবস্থান'}</th>
                          <th className="py-2.5 px-3">{isEn ? 'Size (px)' : 'সাইজ (px)'}</th>
                          <th className="py-2.5 px-3 text-right">{isEn ? 'Daily (1 Day)' : 'দৈনিক (১ দিন)'}</th>
                          <th className="py-2.5 px-3 text-right">{isEn ? '7 Days' : '৭ দিন'}</th>
                          <th className="py-2.5 px-3 text-right">{isEn ? '30 Days' : '৩০ দিন'}</th>
                          <th className="py-2.5 px-3 text-center">{isEn ? 'Slots' : 'স্লট'}</th>
                          <th className="py-2.5 px-3 text-right">{isEn ? 'Select' : 'পছন্দ'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {adPlacements.map(pl => {
                          const dailyBdt = Math.round(pl.pricePerDayPaisa / 100);
                          const isSel = selectedPlacementId === pl.id;
                          return (
                            <tr
                              key={pl.id}
                              className={isSel ? 'bg-blue-50/60 dark:bg-blue-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}
                            >
                              <td className="py-2.5 px-3">
                                <p className="font-bold text-slate-900 dark:text-white">{pl.name}</p>
                                <p className="text-[11px] text-slate-600 dark:text-slate-400">{pl.locationDescription}</p>
                              </td>
                              <td className="py-2.5 px-3 font-mono font-semibold text-slate-700 dark:text-slate-300">
                                {pl.widthPx}×{pl.heightPx}
                              </td>
                              <td className="py-2.5 px-3 text-right font-extrabold text-orange-600 tabular-nums">
                                ৳{dailyBdt.toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                                ৳{(dailyBdt * 7).toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                                ৳{(dailyBdt * 30).toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-center font-mono">
                                {pl.maxConcurrentAds}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPlacementId(pl.id)}
                                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                    isSel
                                      ? 'bg-blue-700 text-white'
                                      : 'border border-slate-300 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {isSel
                                    ? isEn
                                      ? 'Selected ✓'
                                      : 'নির্বাচিত ✓'
                                    : isEn
                                    ? 'Select'
                                    : 'নির্বাচন করুন'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                    {isEn ? '1. Select Your Ad Placement Slot' : '১. বিজ্ঞাপনের স্লট নির্বাচন করুন'}
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {isEn
                      ? 'Choose high-visibility ad placements tailored for both desktop and mobile screens.'
                      : 'ডেস্কটপ ও মোবাইল উভয় স্ক্রিনের জন্য সেরা ও সর্বাধিক দৃষ্টিগ্রাহ্য স্লট বেছে নিন।'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {adPlacements.map(placement => {
                    const isSelected = selectedPlacementId === placement.id;
                    return (
                      <div
                        key={placement.id}
                        onClick={() => setSelectedPlacementId(placement.id)}
                        className={`cursor-pointer rounded-xl border p-4 transition-all ${
                          isSelected
                            ? 'border-blue-700 bg-blue-50/70 shadow-md ring-2 ring-blue-500/20 dark:bg-blue-950/30'
                            : 'border-[#E2E8F0] bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-xs font-bold rounded bg-slate-100 px-2 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                            {placement.widthPx} × {placement.heightPx} px
                          </span>
                          {currentUser ? (
                            <span className="text-xs font-extrabold text-[#F97316] tabular-nums">
                              {t('common.bdt')}
                              {(placement.pricePerDayPaisa / 100).toLocaleString()}/{isEn ? 'day' : 'দিন'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                              <Lock className="h-3 w-3" /> {isEn ? 'Login for rate' : 'লগইনে রেট দেখুন'}
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-1">
                          {placement.name}
                        </h3>
                        <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
                          {placement.locationDescription}
                        </p>

                        <div className="mt-3 pt-2 border-t border-[#E2E8F0] dark:border-slate-800 flex justify-between text-xs text-slate-700 dark:text-slate-300 font-semibold">
                          <span>
                            {isEn ? 'Max Concurrent:' : 'সর্বোচ্চ সমান্তরাল:'} {placement.maxConcurrentAds}
                          </span>
                          <span className="text-blue-700 dark:text-blue-400 font-bold">
                            {isEn ? 'Active' : 'সক্রিয়'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-6 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                    {isEn ? '2. Campaign Schedule & Slot Availability' : '২. প্রচারণার সময়সূচী ও স্লট যাচাই'}
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {isEn
                      ? 'Our database engine guarantees conflict-free scheduling with zero double bookings.'
                      : 'আমাদের ডেটাবেস ইঞ্জিন স্বয়ংক্রিয়ভাবে কোনো কনফ্লিক্ট বা ডাবল-বুকিং ছাড়া স্লট নিশ্চিত করে।'}
                  </p>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-blue-700" />{' '}
                        {isEn ? 'Organization / Brand Name *' : 'প্রতিষ্ঠান / ব্র্যান্ডের নাম *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={organizationName}
                        onChange={e => setOrganizationName(e.target.value)}
                        placeholder={
                          isEn ? 'e.g. Padma Coaching Center / XYZ Ltd.' : 'যেমন: পদ্মা কোচিং সেন্টার / এক্সওয়াইজেড লি.'
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-blue-700" />{' '}
                        {isEn ? 'Contact Mobile Number *' : 'যোগাযোগ মোবাইল নম্বর *'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={e => setContactPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {isEn ? 'Campaign Start Date:' : 'বিজ্ঞাপন শুরুর তারিখ:'}
                      </label>
                      <input
                        type="date"
                        required
                        min={todayIso}
                        value={startDate}
                        onChange={e => {
                          const val = e.target.value;
                          setStartDate(val);
                          if (endDate < val) setEndDate(val);
                        }}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {isEn ? 'Campaign End Date:' : 'বিজ্ঞাপন সমাপ্তির তারিখ:'}
                      </label>
                      <input
                        type="date"
                        required
                        min={startDate || todayIso}
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-950">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {isEn ? 'Slot Availability:' : 'স্লটের বর্তমান অবস্থা:'}
                      </span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {isSlotAvailable ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-400">
                            <CheckCircle2 className="h-4 w-4" /> {isEn ? 'Available to Book' : 'বুকিংয়ের জন্য খালি আছে'}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-400">
                            <AlertTriangle className="h-4 w-4" /> {isEn ? 'Slot Fully Booked' : 'স্লট পূর্ণ হয়ে গেছে'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {isEn ? 'Target Landing URL:' : 'টার্গেট ল্যান্ডিং URL:'}
                      </label>
                      <input
                        type="url"
                        required
                        value={targetUrl}
                        onChange={e => setTargetUrl(e.target.value)}
                        placeholder="https://yourbrand.com/campaign"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <MultiImageUploader
                        images={bannerImageUrl ? [bannerImageUrl] : []}
                        onChange={imgs => setBannerImageUrl(imgs[0] || '')}
                        maxImages={1}
                        entityType="ad_banner"
                        idToken={idToken}
                        presets={[
                          {
                            label: isEn ? 'Marketplace Banner' : 'মার্কেটপ্লেস ব্যানার',
                            url: '/assets/images/hero_marketplace_banner_1794403414177.jpg'
                          },
                          {
                            label: isEn ? 'Classifieds Banner' : 'ক্লাসিফায়েড ব্যানার',
                            url: '/assets/images/classifieds_feature_banner_1794403415036.jpg'
                          }
                        ]}
                        label={isEn ? 'Upload Ad Banner Creative *' : 'বিজ্ঞাপন ব্যানার ক্রিয়েটিভ আপলোড করুন *'}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-950 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
                    {isEn ? (
                      <>
                        Once submitted with payment details, your ad goes live in the selected slot{' '}
                        <strong>upon Admin approval</strong>.
                      </>
                    ) : (
                      <>
                        পেমেন্ট ও বিজ্ঞাপন জমা দেওয়ার পর <strong>অ্যাডমিনের অনুমোদন পেলেই</strong> বিজ্ঞাপনটি সাইটের নির্ধারিত স্লটে লাইভ প্রকাশিত হবে।
                      </>
                    )}
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 dark:border-slate-800 dark:bg-slate-950">
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {isEn ? 'Duration:' : 'সময়কাল:'}{' '}
                        <strong className="text-slate-900 dark:text-white tabular-nums">
                          {calculatedDays} {isEn ? 'day(s)' : 'দিন'}
                        </strong>{' '}
                        ({selectedPlacement?.name})
                      </p>
                      <p className="text-xl font-extrabold text-[#F97316] tabular-nums">
                        {currentUser
                          ? `${isEn ? 'Total Bill:' : 'মোট বিল:'} ${t('common.bdt')}${(calculatedTotalPaisa / 100).toLocaleString()}`
                          : isEn
                          ? 'Sign in to view bill'
                          : 'বিল দেখতে লগইন করুন'}
                      </p>
                    </div>

                    <div className="w-full sm:w-auto flex flex-wrap items-center gap-2">
                      <select
                        value={paymentMethod}
                        onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                        aria-label={isEn ? 'Payment Gateway' : 'পেমেন্ট মাধ্যম'}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="bkash">
                          {isEn ? 'bKash Merchant' : 'বিকাশ মার্চেন্ট'}{' '}
                          {systemSettings.merchantBkash ? `(${systemSettings.merchantBkash})` : ''}
                        </option>
                        <option value="nagad">
                          {isEn ? 'Nagad Merchant' : 'নগদ মার্চেন্ট'}{' '}
                          {systemSettings.merchantNagad ? `(${systemSettings.merchantNagad})` : ''}
                        </option>
                        <option value="rocket">
                          {isEn ? 'Rocket Merchant' : 'রকেট মার্চেন্ট'}{' '}
                          {systemSettings.merchantRocket ? `(${systemSettings.merchantRocket})` : ''}
                        </option>
                        <option value="sslcommerz">
                          {isEn ? 'SSLCOMMERZ Gateway' : 'SSLCOMMERZ গেটওয়ে'}
                        </option>
                      </select>

                      <input
                        type="text"
                        required
                        minLength={4}
                        value={txRef}
                        onChange={e => setTxRef(e.target.value)}
                        aria-label="Transaction Reference (TrxID)"
                        placeholder={isEn ? 'Enter TrxID reference *' : 'TrxID রেফারেন্স লিখুন *'}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 w-44 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />

                      <button
                        type="submit"
                        disabled={!isSlotAvailable || isSubmitting}
                        className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800 disabled:opacity-50 transition-colors"
                      >
                        {isSubmitting
                          ? isEn
                            ? 'Booking Slot...'
                            : 'স্লট বুকিং হচ্ছে...'
                          : isEn
                          ? 'Submit Payment & Ad'
                          : 'পেমেন্ট ও বিজ্ঞাপন জমা দিন'}{' '}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* ACTIVE CAMPAIGNS TABLE */}
          {activeTab === 'campaigns' && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#0F172A] dark:text-white">
                  {isEn ? 'Your Booked Ad Campaigns' : 'আপনার বুক করা বিজ্ঞাপন ক্যাম্পেইনসমূহ'}
                </h2>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                  {adBookings.length} {isEn ? 'active / scheduled' : 'টি সক্রিয় / নির্ধারিত'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">{isEn ? 'Campaign ID' : 'ক্যাম্পেইন আইডি'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Placement' : 'প্লেসমেন্ট'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Schedule' : 'সময়সীমা'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Total Spend' : 'মোট খরচ'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Impressions' : 'ইমপ্রেশন'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Clicks' : 'ক্লিক'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Status' : 'স্ট্যাটাস'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                    {adBookings.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">{b.bookingCode}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{b.placementName}</td>
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                          {b.startDate} {isEn ? 'to' : 'থেকে'} {b.endDate} ({b.totalDays} {isEn ? 'days' : 'দিন'})
                        </td>
                        <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                          ৳{(b.totalPricePaisa / 100).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {b.impressions.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {b.clicks.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${
                              b.status === 'active'
                                ? 'bg-blue-100 text-blue-900'
                                : b.status === 'awaiting_creative_review'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {b.status === 'active'
                              ? isEn
                                ? 'Active'
                                : 'সক্রিয়'
                              : b.status === 'awaiting_payment'
                              ? isEn
                                ? 'Awaiting Payment Verification'
                                : 'পেমেন্ট যাচাই অপেক্ষমান'
                              : b.status === 'awaiting_creative_review'
                              ? isEn
                                ? 'Creative Under Review'
                                : 'ক্রিয়েটিভ রিভিউধীন'
                              : b.status === 'rejected'
                              ? isEn
                                ? 'Rejected'
                                : 'বাতিল'
                              : b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Rate Card Popup Modal for Manual Paid Business Ads & Banners */}
      <ResponsiveModal
        isOpen={isRateCardOpen}
        onClose={() => setIsRateCardOpen(false)}
        maxWidthClass="max-w-4xl"
        badge={
          <span className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-0.5 text-[11px] font-extrabold text-blue-900 dark:bg-blue-950 dark:text-sky-300">
            <ReceiptText className="h-3 w-3" />
            <span>{isEn ? 'Official Ad Rate Card' : 'অফিসিয়াল বিজ্ঞাপন রেট কার্ড'}</span>
          </span>
        }
        title={
          isEn
            ? 'Detailed Rate Card — Manual Paid Business Ads & Banners'
            : 'পেইড বিজনেস বিজ্ঞাপন ও ব্যানারের বিস্তারিত রেট কার্ড (Akhanei.Com)'
        }
        subtitle={
          isEn
            ? 'Banner dimensions, daily/weekly/15-day/monthly package pricing, payment gateways, and admin approval workflow.'
            : 'সকল ব্যানার ও বিজনেস অ্যাড স্লটের মাপ, দৈনিক/৭ দিন/১৫ দিন/মাসিক প্যাকেজ, পেমেন্ট নম্বর ও অ্যাডমিন অনুমোদন নিয়মাবলি।'
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-300">
              <Phone className="h-3.5 w-3.5 text-blue-700 dark:text-sky-400 shrink-0" />
              <span>
                {isEn ? 'Manual Ad Support Desk:' : 'ম্যানুয়াল বিজ্ঞাপন সহায়তা ডেস্ক:'}{' '}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {systemSettings.contactPhone || '01711-000000'}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsRateCardOpen(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                {isEn ? 'Close' : 'বন্ধ করুন'}
              </button>
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('book');
                    setIsRateCardOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-800 cursor-pointer"
                >
                  <span>{isEn ? 'Book an Ad Slot' : 'এখনই স্লট বুক করুন'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsRateCardOpen(false);
                    setAuthModalMode('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-orange-700 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Login to Unlock Rates' : 'রেট দেখতে লগইন করুন'}</span>
                </button>
              )}
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Quick Capabilities Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950 space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold text-[#0B2545] dark:text-white">
                <Monitor className="h-4 w-4 text-blue-700 dark:text-sky-400" />
                <span>{isEn ? 'Supported Creative Specs' : 'ব্যানার ও ফরম্যাট স্পেসিফিকেশন'}</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {isEn
                  ? 'JPG, PNG or WebP (high resolution, max 2 MB). Every slot adapts responsively on desktop & mobile.'
                  : 'JPG, PNG বা WebP (উচ্চ-রেজল্যুশন, সর্বোচ্চ 2 MB)। প্রতিটি স্লট ডেস্কটপ ও মোবাইলে রেসপনসিভ।'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950 space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold text-[#0B2545] dark:text-white">
                <CreditCard className="h-4 w-4 text-orange-600" />
                <span>{isEn ? 'Paid Payment Methods' : 'পেইড পেমেন্ট গেটওয়ে'}</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {isEn
                  ? 'bKash, Nagad, Rocket Merchant, or Bank/SSLCommerz — submit with payment TrxID.'
                  : 'বিকাশ, নগদ, রকেট মার্চেন্ট অথবা ব্যাংক ট্রান্সফার/SSLCommerz — পেমেন্ট TrxID সহ সাবমিট করুন।'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950 space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold text-[#0B2545] dark:text-white">
                <Layers className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <span>{isEn ? 'Admin Review & Go-Live' : 'অ্যাডমিন অনুমোদন ও লাইভ'}</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {isEn
                  ? 'After payment and creative verification, your banner launches automatically upon Admin approval.'
                  : 'পেমেন্ট ও ব্যানার যাচাইয়ের পর অ্যাডমিন অনুমোদন দিলে স্বয়ংক্রিয়ভাবে নির্ধারিত স্লটে চালু হবে।'}
              </p>
            </div>
          </div>

          {/* Login Gate vs Full Rate Table */}
          {!currentUser ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/70 p-6 text-center space-y-3 dark:border-blue-800 dark:bg-blue-950/30">
                <Lock className="mx-auto h-8 w-8 text-blue-700 dark:text-sky-400" />
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {isEn
                      ? 'Please log in to view exact banner & business ad rates (৳)'
                      : 'ব্যানার ও বিজনেস অ্যাডের নির্ধারিত রেট (৳) দেখতে লগইন করুন'}
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 max-w-lg mx-auto">
                    {isEn
                      ? 'Slot dimensions and placement details are listed below. Sign in with your mobile number or Google account to unlock daily, 7-day, 15-day, and 30-day pricing.'
                      : 'নিচে প্রতিটি স্লটের অবস্থান ও ব্যানারের মাপ দেওয়া হলো। দৈনিক, ৭ দিন, ১৫ দিন ও ৩০ দিনের রেট দেখতে আপনার মোবাইল নম্বর বা গুগল দিয়ে লগইন করুন।'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsRateCardOpen(false);
                    setAuthModalMode('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{isEn ? 'Login to View Full Rate Card' : 'লগইন করে সম্পূর্ণ রেট কার্ড দেখুন'}</span>
                </button>
              </div>

              {/* Placement Specs Preview (without pricing) */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">{isEn ? 'Placement & Position' : 'স্লটের নাম ও অবস্থান'}</th>
                      <th className="py-2.5 px-3">{isEn ? 'Banner Size' : 'ব্যানারের মাপ (px)'}</th>
                      <th className="py-2.5 px-3 text-center">{isEn ? 'Max Concurrent' : 'সর্বোচ্চ স্লট'}</th>
                      <th className="py-2.5 px-3 text-right">{isEn ? 'Pricing' : 'মূল্য'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {adPlacements.map(pl => (
                      <tr key={pl.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3">
                          <p className="font-bold text-slate-900 dark:text-white">{pl.name}</p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">{pl.locationDescription}</p>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {pl.widthPx} × {pl.heightPx} px
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">{pl.maxConcurrentAds}</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                            <Lock className="h-3 w-3" /> {isEn ? 'Login Required' : 'লগইনে প্রদর্শিত'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <>
              {/* Full Unlocked Detailed Rate Card Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <tr>
                      <th className="py-3 px-3">{isEn ? 'Ad Placement & Position' : 'স্লটের নাম ও অবস্থান'}</th>
                      <th className="py-3 px-3 whitespace-nowrap">{isEn ? 'Dimensions' : 'ব্যানার সাইজ'}</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">{isEn ? '1 Day' : '১ দিন'}</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">{isEn ? '7 Days' : '৭ দিন'}</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">{isEn ? '15 Days' : '১৫ দিন'}</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">{isEn ? '30 Days' : '৩০ দিন'}</th>
                      <th className="py-3 px-3 text-center whitespace-nowrap">{isEn ? 'Slots' : 'স্লট'}</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">{isEn ? 'Select' : 'বুকিং'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {adPlacements.map(pl => {
                      const dailyBdt = Math.round(pl.pricePerDayPaisa / 100);
                      const isSel = selectedPlacementId === pl.id;
                      return (
                        <tr
                          key={pl.id}
                          className={
                            isSel
                              ? 'bg-blue-50/70 dark:bg-blue-950/30'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }
                        >
                          <td className="py-3 px-3 min-w-[200px]">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-slate-900 dark:text-white">{pl.name}</span>
                              {pl.isActive && (
                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                              {pl.locationDescription}
                            </p>
                          </td>
                          <td className="py-3 px-3 font-mono font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {pl.widthPx} × {pl.heightPx} px
                          </td>
                          <td className="py-3 px-3 text-right font-extrabold text-orange-600 tabular-nums whitespace-nowrap">
                            ৳{dailyBdt.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                            ৳{(dailyBdt * 7).toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                            ৳{(dailyBdt * 15).toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-right font-extrabold text-blue-700 dark:text-sky-400 tabular-nums whitespace-nowrap">
                            ৳{(dailyBdt * 30).toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-slate-700 dark:text-slate-300">
                            {pl.maxConcurrentAds}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPlacementId(pl.id);
                                setActiveTab('book');
                                setIsRateCardOpen(false);
                              }}
                              className={`rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                                isSel
                                  ? 'bg-blue-700 text-white'
                                  : 'border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-700 hover:text-white dark:border-blue-800 dark:bg-blue-950/60 dark:text-sky-300'
                              }`}
                            >
                              {isSel
                                ? isEn
                                  ? 'Selected · Book Now'
                                  : 'নির্বাচিত · বুক করুন'
                                : isEn
                                ? 'Book Slot'
                                : 'বুক করুন'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Manual Paid Business Ad Payment & Approval Guide */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-2 text-xs dark:border-blue-900 dark:bg-blue-950/30">
                <h4 className="font-extrabold text-[#0B2545] dark:text-sky-200">
                  {isEn
                    ? 'Manual Paid Business Ad Payment & Admin Approval Rules'
                    : 'ম্যানুয়াল পেইড বিজনেস বিজ্ঞাপন পেমেন্ট ও অনুমোদন নির্দেশিকা'}
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                  <li>
                    <strong>{isEn ? 'Merchant Payment Numbers:' : 'মার্চেন্ট পেমেন্ট নম্বর:'}</strong>{' '}
                    {systemSettings.merchantBkash
                      ? `${isEn ? 'bKash' : 'বিকাশ'}: ${systemSettings.merchantBkash}`
                      : isEn
                      ? 'bKash Merchant'
                      : 'বিকাশ মার্চেন্ট'}
                    {systemSettings.merchantNagad ? ` · ${isEn ? 'Nagad' : 'নগদ'}: ${systemSettings.merchantNagad}` : ''}
                    {systemSettings.merchantRocket ? ` · ${isEn ? 'Rocket' : 'রকেট'}: ${systemSettings.merchantRocket}` : ''}
                  </li>
                  <li>
                    {isEn ? (
                      <>
                        After submitting your business name, phone number, banner creative, and TrxID in the booking form, your ad goes live in the slot <strong>once approved by an Admin</strong>.
                      </>
                    ) : (
                      <>
                        বুকিং ফর্মে প্রতিষ্ঠানের নাম, যোগাযোগ নম্বর, ব্যানারের ছবি ও TrxID জমা দেওয়ার পর{' '}
                        <strong>অ্যাডমিন অনুমোদন পেলেই</strong> বিজ্ঞাপনটি স্লটে লাইভ হয়ে যাবে।
                      </>
                    )}
                  </li>
                  <li>
                    {isEn
                      ? 'For long-term corporate sponsorships or custom banner placements, contact our Admin desk — admins can also schedule campaigns manually.'
                      : 'লং-টার্ম কর্পোরেট স্পনসরশিপ বা কাস্টম ব্যানার প্লেসমেন্টের জন্য সরাসরি অ্যাডমিন ডেস্কের সাথে যোগাযোগ করতে পারেন — অ্যাডমিন ম্যানুয়ালিও স্লটে ক্যাম্পেইন বসাতে পারবেন।'}
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </ResponsiveModal>
    </div>
  );
};
