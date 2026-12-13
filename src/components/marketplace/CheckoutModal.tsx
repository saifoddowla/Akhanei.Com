/**
 * @license
 * Akhanei (এখানেই) — bKash / Nagad / Rocket & SSLCOMMERZ Sandbox Checkout Modal
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentMethod } from '../../types';
import { downloadWatermarkedDocument } from '../../utils/watermarkedDownload';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { trackGa4Event } from '../../utils/analytics';
import {
  ShieldCheck,
  CheckCircle2,
  Copy,
  Download,
  AlertCircle,
  Sparkles,
  ArrowRight,
  CreditCard,
  Clock,
  Wallet,
  LogIn
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
  const {
    cart,
    currentUser,
    processCheckout,
    systemSettings,
    gatewayStatus,
    setCurrentView,
    setAuthModalMode,
    setIsAuthModalOpen,
    showNotification,
    language,
    t
  } = useApp();

  const isEn = language === 'en';
  const isFreeMode = systemSettings.platformFreeMode !== false;

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(isFreeMode ? 'free_access' : 'bkash');
  const [transactionRef, setTransactionRef] = useState(
    isFreeMode ? 'FREE_100_PERCENT' : `BKH-${Math.floor(10000000 + Math.random() * 90000000)}`
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string | null>(null);
  const [completedPaymentStatus, setCompletedPaymentStatus] = useState<string>('pending_manual_verification');
  const [receiptSnapshot, setReceiptSnapshot] = useState<{
    orderNumber: string;
    itemsText: string;
    totalBdt: number;
    method: string;
    trxId: string;
    statusLabel: string;
  } | null>(null);
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleClose = () => {
    setCompletedOrderNumber(null);
    onClose();
  };

  const totalAmountPaisa = isFreeMode ? 0 : cart.reduce((sum, item) => sum + item.pricePaisa, 0);

  React.useEffect(() => {
    if (isOpen && isFreeMode) {
      setPaymentMethod('free_access');
      setTransactionRef('FREE_100_PERCENT');
    } else if (isOpen && !isFreeMode && paymentMethod === 'free_access') {
      setPaymentMethod('bkash');
      setTransactionRef(`BKH-${Math.floor(10000000 + Math.random() * 90000000)}`);
    }
  }, [isOpen, isFreeMode, paymentMethod]);

  React.useEffect(() => {
    if (isOpen && cart.length > 0) {
      trackGa4Event('begin_checkout', {
        currency: 'BDT',
        value_bdt: Math.round(totalAmountPaisa / 100),
        item_count: cart.length
      });
    }
  }, [isOpen, cart.length, totalAmountPaisa]);

  const getMerchantNumber = () => {
    switch (paymentMethod) {
      case 'bkash':
        return systemSettings.merchantBkash || (isEn ? 'Confirm via support desk' : 'সাপোর্ট ডেস্কের মাধ্যমে নিশ্চিত করুন');
      case 'nagad':
        return systemSettings.merchantNagad || (isEn ? 'Confirm via support desk' : 'সাপোর্ট ডেস্কের মাধ্যমে নিশ্চিত করুন');
      case 'rocket':
        return systemSettings.merchantRocket || (isEn ? 'Confirm via support desk' : 'সাপোর্ট ডেস্কের মাধ্যমে নিশ্চিত করুন');
      case 'sslcommerz':
        return gatewayStatus.sslcommerzConfigured
          ? 'SSLCOMMERZ Live Merchant'
          : isEn
          ? 'SSLCOMMERZ (Manual Verification)'
          : 'SSLCOMMERZ (ম্যানুয়াল যাচাই)';
      case 'wallet_balance':
        return `${isEn ? 'Account Wallet' : 'অ্যাকাউন্ট ওয়ালেট'} (৳${((currentUser?.walletBalancePaisa || 0) / 100).toLocaleString()})`;
      default:
        return systemSettings.contactEmail || 'info.akhanei@gmail.com';
    }
  };

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(getMerchantNumber());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (paymentMethod !== 'wallet_balance' && paymentMethod !== 'free_access' && transactionRef.trim().length < 4) {
      showNotification(
        isEn ? 'Please enter a valid transaction ID (minimum 4 characters).' : 'বৈধ ট্রানজ্যাকশন আইডি (কমপক্ষে ৪ অক্ষর) প্রদান করুন।'
      );
      return;
    }

    const purchasedSummary = cart.map(c => `${c.product.title} (${c.selectedLicense})`).join(', ');
    const paidTotalBdt = isFreeMode ? 0 : Math.round(totalAmountPaisa / 100);
    const activeMethod: PaymentMethod = isFreeMode ? 'free_access' : paymentMethod;
    const usedMethod = activeMethod === 'free_access' ? (isEn ? 'FREE_ACCESS (100% Free)' : 'FREE_ACCESS (১০০% ফ্রি)') : activeMethod.toUpperCase();
    const usedTrx =
      activeMethod === 'free_access'
        ? 'FREE_100_PERCENT'
        : activeMethod === 'wallet_balance'
        ? `WALLET-${Date.now()}`
        : transactionRef.trim();

    setIsProcessing(true);
    const result = await processCheckout(activeMethod, usedTrx);
    setIsProcessing(false);

    if (result.success && result.orderId) {
      const pStatus =
        result.paymentStatus ||
        (activeMethod === 'wallet_balance' || activeMethod === 'free_access'
          ? 'verified'
          : 'pending_manual_verification');
      setCompletedOrderNumber(result.orderId);
      setCompletedPaymentStatus(pStatus);
      setReceiptSnapshot({
        orderNumber: result.orderId,
        itemsText: purchasedSummary || (isEn ? 'Digital Marketplace Order' : 'ডিজিটাল মার্কেটপ্লেস অর্ডার'),
        totalBdt: paidTotalBdt,
        method: usedMethod,
        trxId: usedTrx,
        statusLabel:
          pStatus === 'pending_manual_verification'
            ? isEn
              ? 'Pending Payment Verification (Download Locked)'
              : 'পেমেন্ট যাচাই অপেক্ষমান (ডাউনলোড লকড)'
            : isEn
            ? 'Verified & Unlocked in Download Vault'
            : 'পরিশোধিত ও ডাউনলোড ভল্টে অনুমোদিত'
      });

      if (pStatus !== 'pending_manual_verification') {
        try {
          confetti({
            particleCount: 70,
            spread: 65,
            origin: { y: 0.6 }
          });
        } catch {
          // ignore
        }
      }
    }
  };

  const handleDownloadOrderReceipt = async () => {
    if (!completedOrderNumber) return;
    setDownloadingReceipt(true);
    const snap = receiptSnapshot;
    const res = await downloadWatermarkedDocument({
      filenameBase: `receipt_${completedOrderNumber}`,
      badgeText:
        completedPaymentStatus === 'pending_manual_verification'
          ? 'AKHANEI.COM · ORDER SUBMISSION RECEIPT'
          : 'AKHANEI.COM · VERIFIED PAYMENT RECEIPT',
      title: isEn ? 'Official Order & Payment Receipt' : 'অফিসিয়াল অর্ডার ও পেমেন্ট রসিদ',
      subtitle: `${isEn ? 'Customer' : 'গ্রাহক'}: ${currentUser?.name || (isEn ? 'Customer' : 'গ্রাহক')} (${currentUser?.email || 'verified'})`,
      rows: [
        { label: isEn ? 'Order Number' : 'অর্ডার নম্বর', value: `#${completedOrderNumber}` },
        { label: isEn ? 'Items' : 'পণ্যসমূহ', value: snap?.itemsText || (isEn ? 'Marketplace Items' : 'ডিজিটাল মার্কেটপ্লেস পণ্য') },
        { label: isEn ? 'Total Amount' : 'মোট মূল্য', value: `৳${(snap?.totalBdt || 0).toLocaleString()} BDT` },
        { label: isEn ? 'Method & TrxID' : 'পেমেন্ট মাধ্যম ও TrxID', value: `${snap?.method || paymentMethod.toUpperCase()} · ${snap?.trxId || transactionRef}` },
        { label: isEn ? 'Status' : 'অবস্থা', value: snap?.statusLabel || (isEn ? 'Pending Verification' : 'পেমেন্ট যাচাই অপেক্ষমান') }
      ],
      footerNote: isEn
        ? 'Official order receipt recorded in Akhanei.Com ledger.'
        : 'এখানেই (akhanei.com) প্ল্যাটফর্ম লেজারে সংরক্ষিত অর্ডার রসিদ।'
    });
    setDownloadingReceipt(false);
    if (res.success) {
      showNotification(isEn ? 'Order receipt downloaded.' : 'অর্ডার রসিদ ডাউনলোড সম্পন্ন হয়েছে।');
    } else {
      showNotification(res.error || (isEn ? 'Could not download receipt.' : 'রসিদ ডাউনলোড করা যায়নি।'));
    }
  };

  const isPendingVerification = completedPaymentStatus === 'pending_manual_verification';

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidthClass="max-w-lg"
      badge={
        <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
          {isFreeMode
            ? isEn
              ? '100% Free Access Checkout'
              : '১০০% ফ্রি এক্সেস চেকআউট'
            : isEn
            ? 'Secure Bangladesh Payment Gateway'
            : 'নিরাপদ বাংলাদেশ পেমেন্ট গেটওয়ে'}
        </span>
      }
      title={
        completedOrderNumber
          ? isPendingVerification
            ? isEn
              ? 'Order Submitted · Verification Pending'
              : 'অর্ডার গৃহীত · পেমেন্ট যাচাই অপেক্ষমান'
            : isEn
            ? 'Order Confirmed & Downloads Unlocked'
            : 'অর্ডার নিশ্চিত ও ডাউনলোড আনলক'
          : isFreeMode
          ? isEn
            ? `${cart.length} Item(s) · 100% Free Claim`
            : `${cart.length}টি পণ্য · ১০০% ফ্রি সংগ্রহ`
          : isEn
          ? `Checkout (${cart.length} Item${cart.length === 1 ? '' : 's'})`
          : `${cart.length}টি পণ্যের মূল্য পরিশোধ`
      }
      subtitle={
        completedOrderNumber
          ? `${isEn ? 'Order ID' : 'অর্ডার আইডি'}: #${completedOrderNumber}`
          : isFreeMode
          ? isEn
            ? 'Total Payable: ৳0 (100% Free)'
            : 'মোট প্রদেয়: ৳০ (সম্পূর্ণ ফ্রি)'
          : `${isEn ? 'Total Payable' : 'মোট প্রদেয়'}: ${t('common.bdt')}${(totalAmountPaisa / 100).toLocaleString()}`
      }
    >
      <div className="text-slate-900 dark:text-slate-100">
        {completedOrderNumber ? (
          <div className="text-center py-4 space-y-4">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                isPendingVerification ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
              }`}
            >
              {isPendingVerification ? <Clock className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {isPendingVerification
                  ? isEn
                    ? 'Order Submitted — Awaiting Verification'
                    : 'অর্ডার জমা হয়েছে — পেমেন্ট যাচাইয়ের অপেক্ষায়'
                  : isEn
                  ? 'Order Confirmed & Vault Unlocked!'
                  : 'পেমেন্ট যাচাই সম্পন্ন ও অর্ডার নিশ্চিত হয়েছে!'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-mono font-bold">
                {isEn ? 'Order ID' : 'অর্ডার আইডি'}: #{completedOrderNumber}
              </p>
            </div>

            {isPendingVerification ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-left text-xs text-amber-950 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <Clock className="h-4 w-4 text-amber-700" />
                  <span>
                    {isEn
                      ? 'Download Vault unlocks after finance verification'
                      : 'ফিন্যান্স যাচাইয়ের পর ডাউনলোড ভল্ট আনলক হবে'}
                  </span>
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {isEn ? (
                    <>
                      Your submitted TrxID (<span className="font-mono font-bold">{receiptSnapshot?.trxId}</span>) is queued for finance review. Files unlock immediately once approved.
                    </>
                  ) : (
                    <>
                      আপনার প্রদত্ত ট্রানজ্যাকশন আইডি (<span className="font-mono font-bold">{receiptSnapshot?.trxId}</span>) আমাদের ফিন্যান্স টিমের যাচাইয়ের জন্য জমা হয়েছে। যাচাই সম্পন্ন হওয়ার সাথে সাথেই ডাউনলোড ভল্ট আনলক হবে।
                    </>
                  )}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-left text-xs text-blue-950 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-blue-800">
                  <Sparkles className="h-4 w-4 text-blue-700" />
                  <span>{isEn ? 'Digital Download Vault Ready' : 'ডিজিটাল ডাউনলোড ভল্ট প্রস্তুত'}</span>
                </div>
                <p className="text-xs text-blue-900 leading-relaxed">
                  {isEn
                    ? 'Your order has been recorded in the platform ledger and download tokens are now active.'
                    : 'আপনার ক্রয়াদেশটি প্ল্যাটফর্মের ডাবল-এন্ট্রি ফাইন্যান্সিয়াল লেজারে সফলভাবে লিপিবদ্ধ হয়েছে এবং ডাউনলোড টোকেন সক্রিয় করা হয়েছে।'}
                </p>
              </div>
            )}

            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={downloadingReceipt}
                onClick={handleDownloadOrderReceipt}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-300 bg-blue-50 py-2.5 text-xs font-extrabold text-blue-900 shadow-sm hover:bg-blue-100 disabled:opacity-60 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>
                  {downloadingReceipt
                    ? isEn
                      ? 'Downloading...'
                      : 'ডাউনলোড হচ্ছে...'
                    : isEn
                    ? 'Download Order Receipt'
                    : 'অর্ডার জমা রসিদ ডাউনলোড করুন'}
                </span>
              </button>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setCurrentView('user_dashboard');
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800 transition-colors"
                >
                  <Download className="h-4 w-4" />{' '}
                  {isEn ? 'Go to Dashboard & Vault' : 'ড্যাশবোর্ড ও ভল্টে যান'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setCurrentView('marketplace');
                  }}
                  className="flex items-center justify-center rounded-xl border border-slate-300 py-2.5 px-4 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  {isEn ? 'Browse More' : 'আরও পণ্য দেখুন'}
                </button>
              </div>
            </div>
          </div>
        ) : !currentUser ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {isEn
                ? 'Please sign in first to save your order and unlock your download vault.'
                : 'অর্ডার ও ডাউনলোড ভল্ট সংরক্ষণের জন্য প্রথমে আপনার অ্যাকাউন্টে লগইন করুন।'}
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
            >
              <LogIn className="h-4 w-4" /> {isEn ? 'Login / Register' : 'লগইন / নিবন্ধন করুন'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitPayment} className="space-y-5">
            {isFreeMode ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 space-y-2 dark:border-emerald-900 dark:bg-emerald-950/40">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                    <Sparkles className="h-4 w-4 text-emerald-600" />
                    <span>
                      {isEn
                        ? '100% Free Access — No Card or Payment Needed'
                        : 'সম্পূর্ণ ১০০% ফ্রি এক্সেস — কোনো পেমেন্ট বা কার্ড লাগবে না'}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-900 dark:text-emerald-300 leading-relaxed">
                    {isEn
                      ? 'All services and digital products on Akhanei.Com are currently free. Click confirm below to unlock your files (.ZIP) directly in your download vault.'
                      : 'সকল সেবা ও ডিজিটাল পণ্য এখন Akhanei.Com-এ বিনামূল্যে পাওয়া যাচ্ছে। নিচের বাটনে ক্লিক করলেই আপনার অর্ডার নিশ্চিত হয়ে ডাউনলোড ভল্টে সরাসরি ফাইল (.ZIP) আনলক হয়ে যাবে।'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      {isEn ? 'Items Count:' : 'পণ্য সংখ্যা:'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {cart.length} {isEn ? 'item(s)' : 'টি'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      {isEn ? 'Total Payable:' : 'মোট প্রদেয় মূল্য:'}
                    </span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      {isEn ? '৳0 (100% Free)' : '৳০ (১০০% ফ্রি)'}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-all"
                >
                  {isProcessing ? (
                    <span>{isEn ? 'Unlocking downloads...' : 'ডাউনলোড আনলক হচ্ছে...'}</span>
                  ) : (
                    <>
                      <span>
                        {isEn
                          ? 'Confirm Free Order & Unlock Downloads'
                          : '১০০% ফ্রি নিশ্চিত ও ডাউনলোড আনলক করুন'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <>
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                    {isEn ? 'Secure Bangladesh Payment Gateway' : 'নিরাপদ বাংলাদেশ পেমেন্ট গেটওয়ে'}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {isEn
                      ? `Pay for ${cart.length} item${cart.length === 1 ? '' : 's'}`
                      : `${cart.length}টি পণ্যের মূল্য পরিশোধ`}
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {isEn ? 'Total Payable:' : 'মোট প্রদেয়:'}{' '}
                    <strong className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {t('common.bdt')}{(totalAmountPaisa / 100).toLocaleString()}
                    </strong>
                  </p>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-200">
                    {isEn ? 'Choose Payment Method:' : 'পেমেন্ট মাধ্যম বেছে নিন:'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('bkash');
                        setTransactionRef(`BKH-${Math.floor(10000000 + Math.random() * 90000000)}`);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                        paymentMethod === 'bkash'
                          ? 'border-pink-600 bg-pink-50 text-pink-800 font-bold shadow-sm'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-bold">bKash</span>
                      <span className="text-[11px] text-pink-700 font-mono">{systemSettings.merchantBkash || (isEn ? 'Merchant' : 'মার্চেন্ট')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('nagad');
                        setTransactionRef(`NGD-${Math.floor(10000000 + Math.random() * 90000000)}`);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                        paymentMethod === 'nagad'
                          ? 'border-orange-600 bg-orange-50 text-orange-800 font-bold shadow-sm'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-bold">Nagad</span>
                      <span className="text-[11px] text-orange-700 font-mono">{systemSettings.merchantNagad || (isEn ? 'Merchant' : 'মার্চেন্ট')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('rocket');
                        setTransactionRef(`RKT-${Math.floor(10000000 + Math.random() * 90000000)}`);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                        paymentMethod === 'rocket'
                          ? 'border-purple-600 bg-purple-50 text-purple-800 font-bold shadow-sm'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-bold">Rocket</span>
                      <span className="text-[11px] text-purple-700 font-mono">{systemSettings.merchantRocket || (isEn ? 'Merchant' : 'মার্চেন্ট')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('sslcommerz');
                        setTransactionRef(`SSLCZ-${Math.floor(10000000 + Math.random() * 90000000)}`);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                        paymentMethod === 'sslcommerz'
                          ? 'border-blue-700 bg-blue-50 text-blue-900 font-bold shadow-sm'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <CreditCard className="h-4 w-4 text-blue-700 mb-0.5" />
                      <span className="text-xs font-bold">SSLCOMMERZ</span>
                      <span className="text-[11px] text-slate-700">{isEn ? 'Cards & Banks' : 'কার্ড ও ব্যাংক'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('wallet_balance');
                        setTransactionRef('WALLET_INSTANT');
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center col-span-2 sm:col-span-2 ${
                        paymentMethod === 'wallet_balance'
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-bold shadow-sm'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <Wallet className="h-4 w-4 text-emerald-700 mb-0.5" />
                      <span className="text-xs font-bold">
                        {isEn ? 'Wallet Balance (Instant)' : 'ওয়ালেট ব্যালেন্স (তাৎক্ষণিক)'}
                      </span>
                      <span className="text-[11px] text-emerald-700 font-mono">
                        {isEn ? 'Available:' : 'উপলব্ধ:'} ৳{((currentUser.walletBalancePaisa || 0) / 100).toLocaleString()}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Merchant Payment Instructions Card */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">
                      {paymentMethod === 'wallet_balance'
                        ? isEn
                          ? 'Instant Wallet Payment:'
                          : 'তাৎক্ষণিক ওয়ালেট পেমেন্ট:'
                        : paymentMethod === 'sslcommerz'
                        ? isEn
                          ? 'SSLCOMMERZ Gateway Reference:'
                          : 'SSLCOMMERZ গেটওয়ে রেফারেন্স:'
                        : isEn
                        ? 'Official Merchant Number:'
                        : 'অফিসিয়াল মার্চেন্ট নম্বর:'}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      className="flex items-center gap-1 font-mono font-bold text-blue-700 hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{getMerchantNumber()}</span>
                      {copied && <span className="text-xs text-blue-800">{isEn ? '(Copied!)' : '(কপি হয়েছে!)'}</span>}
                    </button>
                  </div>

                  {paymentMethod === 'wallet_balance' ? (
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      {isEn ? (
                        <>
                          <strong>৳{(totalAmountPaisa / 100).toLocaleString()}</strong> will be deducted from your wallet to unlock downloads immediately.
                        </>
                      ) : (
                        <>
                          আপনার ওয়ালেট থেকে সরাসরি <strong>৳{(totalAmountPaisa / 100).toLocaleString()}</strong> কর্তন হয়ে তাৎক্ষণিকভাবে ডাউনলোড ভল্ট আনলক হবে।
                        </>
                      )}
                    </p>
                  ) : paymentMethod === 'sslcommerz' ? (
                    <div className="space-y-1 text-slate-800 text-xs leading-relaxed">
                      <p>• {isEn ? 'Enter your Visa, Mastercard, or online banking transfer reference below.' : 'ভিসা, মাস্টারকার্ড ও অনলাইন ব্যাংকিং ট্রান্সফার রেফারেন্স নিচে দিন।'}</p>
                      <p>• {isEn ? 'Your order becomes active in the Download Vault once verified.' : 'যাচাই সম্পন্ন হওয়ার পর অর্ডারটি ডাউনলোড ভল্টে সক্রিয় হবে।'}</p>
                    </div>
                  ) : (
                    <ol className="list-decimal list-inside space-y-1 text-slate-800 text-xs leading-relaxed">
                      <li>
                        {isEn
                          ? `Open your ${paymentMethod.toUpperCase()} app and choose "Send Money" / "Payment".`
                          : `আপনার ${paymentMethod.toUpperCase()} অ্যাপ থেকে "Send Money" / "Payment" করুন।`}
                      </li>
                      <li>
                        {isEn ? 'Recipient Number:' : 'প্রাপক নম্বর:'}{' '}
                        <code className="font-mono bg-white px-1 rounded border border-slate-200">{getMerchantNumber()}</code>
                      </li>
                      <li>
                        {isEn ? 'Amount:' : 'পরিমাণ:'}{' '}
                        <strong className="text-slate-900 tabular-nums">৳{(totalAmountPaisa / 100).toLocaleString()}</strong>
                      </li>
                      <li>
                        {isEn
                          ? 'Paste the received Transaction ID (TrxID) below and submit.'
                          : 'প্রাপ্ত ট্রানজ্যাকশন আইডি (TrxID) নিচে বসিয়ে জমা দিন।'}
                      </li>
                    </ol>
                  )}
                </div>

                {/* Transaction Reference Input */}
                {paymentMethod !== 'wallet_balance' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-900 dark:text-slate-200">
                      {isEn ? 'Transaction ID (TrxID / Reference) *' : 'ট্রানজ্যাকশন আইডি (TrxID / রেফারেন্স) *'}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={transactionRef}
                        onChange={e => setTransactionRef(e.target.value)}
                        placeholder={isEn ? 'e.g., BKH98421045' : 'যেমন: BKH98421045'}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-36 font-mono text-xs text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none"
                      />
                      <span className="absolute right-3 top-2.5 text-[11px] text-amber-700 font-bold">
                        {gatewayStatus.autoPaymentActive
                          ? isEn
                            ? 'Auto-Check'
                            : 'অটো-চেক'
                          : isEn
                          ? 'TrxID Review'
                          : 'TrxID রিভিউ হবে'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {isEn
                        ? 'Download Vault unlocks as soon as finance team verifies your TrxID.'
                        : 'অ্যাডমিন / ফিন্যান্স টিম TrxID যাচাই করার পর ডাউনলোড ভল্ট আনলক হবে।'}
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-800 disabled:opacity-50 transition-all"
                >
                  {isProcessing ? (
                    <span>{isEn ? 'Submitting order...' : 'অর্ডার সার্ভারে জমা হচ্ছে...'}</span>
                  ) : (
                    <>
                      <span>
                        {paymentMethod === 'wallet_balance'
                          ? isEn
                            ? `Pay from Wallet (৳${(totalAmountPaisa / 100).toLocaleString()})`
                            : `ওয়ালেট থেকে পরিশোধ করুন (৳${(totalAmountPaisa / 100).toLocaleString()})`
                          : isEn
                          ? `Submit Order & TrxID (৳${(totalAmountPaisa / 100).toLocaleString()})`
                          : `অর্ডার ও TrxID জমা দিন (৳${(totalAmountPaisa / 100).toLocaleString()})`}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </>
            )}

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-700" />
              <span>
                {isEn
                  ? 'Server-verified pricing & double-entry ledger security'
                  : 'সার্ভার-সাইড মূল্য ও লেজার সুরক্ষা • ১০০% স্বচ্ছ'}
              </span>
            </div>
          </form>
        )}
      </div>
    </ResponsiveModal>
  );
};
