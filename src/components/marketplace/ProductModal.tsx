/**
 * @license
 * Akhanei (এখানেই) — Digital Product Detail & License Selection Modal
 */

import React, { useState } from 'react';
import { DigitalProduct, LicenseTier } from '../../types';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { downloadWatermarkedImage } from '../../utils/watermarkedDownload';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { ShareContentButton } from '../common/ShareContentButton';
import { trackGa4Event } from '../../utils/analytics';
import {
  ShieldCheck,
  Download,
  Star,
  CheckCircle2,
  FileCode,
  Eye,
  ShoppingBag,
  Layers
} from 'lucide-react';

interface ProductModalProps {
  product: DigitalProduct;
  onClose: () => void;
  onOpenCheckout: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, onOpenCheckout }) => {
  const { addToCart, showNotification, systemSettings, claimFreeAndDownload, language, t } = useApp();
  const isEn = language === 'en';
  const isFreeMode = systemSettings.platformFreeMode !== false;
  const [selectedTier, setSelectedTier] = useState<LicenseTier>('personal');
  const [downloadingPreview, setDownloadingPreview] = useState(false);
  const [claimingFree, setClaimingFree] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);

  const handleDownloadPreview = async () => {
    setDownloadingPreview(true);
    const res = await downloadWatermarkedImage(product.coverImage, product.slug || product.title);
    setDownloadingPreview(false);
    if (res.success) {
      showNotification(isEn ? 'Preview image downloaded.' : 'ডাউনলোড সম্পন্ন হয়েছে।');
    } else {
      showNotification(res.error || (isEn ? 'Could not download preview.' : 'ছবি ডাউনলোড করা যায়নি।'));
    }
  };

  React.useEffect(() => {
    trackGa4Event('view_item', {
      item_id: product.id,
      item_category: product.category,
      value_bdt: isFreeMode ? 0 : Math.round(product.pricePaisa / 100)
    });
  }, [product.id, product.category, product.pricePaisa, isFreeMode]);

  const activeTierConfig =
    product.licenseTiers.find(t => t.tier === selectedTier) || product.licenseTiers[0];

  const handleInstantBuy = async () => {
    if (isFreeMode) {
      setClaimingFree(true);
      const res = await claimFreeAndDownload(product, selectedTier);
      setClaimingFree(false);
      if (res.success) onClose();
      return;
    }
    trackGa4Event('begin_checkout', {
      item_id: product.id,
      license_tier: selectedTier,
      value_bdt: Math.round(activeTierConfig.pricePaisa / 100)
    });
    addToCart(product, selectedTier);
    onClose();
    onOpenCheckout();
  };

  const previewGallery =
    product.previewImages && product.previewImages.length > 0
      ? product.previewImages
      : [product.coverImage];

  return (
    <ResponsiveModal
      isOpen={Boolean(product)}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
      bodyClassName="p-0"
      badge={
        product.isPlatformOwned ? (
          <span className="rounded bg-blue-700 px-2 py-0.5 text-[11px] font-bold text-white">
            {isEn ? 'Official Release' : 'অফিসিয়াল রিলিজ'}
          </span>
        ) : (
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {isEn ? 'Vendor' : 'ভেন্ডর'}: {product.vendorName}
          </span>
        )
      }
      title={product.title}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 text-[#0F172A] dark:text-slate-100">
        {/* Left Media Column */}
        <div className="md:col-span-5 bg-[#F8FAFC] dark:bg-slate-950 p-4 sm:p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#E2E8F0] dark:border-slate-800">
          <div>
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-md mb-4 border border-[#E2E8F0] dark:border-slate-700">
              <img
                src={resolveMediaUrl(product.coverImage)}
                alt={product.title}
                onError={handleMediaError}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2 text-xs text-slate-800 dark:text-slate-200">
              <div className="flex justify-between py-1.5 border-b border-[#E2E8F0] dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-semibold">
                  {isEn ? 'Version' : 'ভার্সন'}
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">v{product.version}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E2E8F0] dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-semibold">
                  {isEn ? 'File Size' : 'ফাইলের আকার'}
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{product.fileSizeMb} MB</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E2E8F0] dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400 font-semibold">
                  {isEn ? 'Format' : 'ফরম্যাট'}
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{product.fileFormat}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-600 dark:text-slate-400 font-semibold">
                  {isEn ? 'Downloads' : 'মোট ডাউনলোড'}
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {product.salesCount} {isEn ? 'completed' : 'টি সম্পন্ন'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              disabled={downloadingPreview}
              onClick={handleDownloadPreview}
              className="flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 py-2 px-3 text-xs font-bold text-blue-900 shadow-sm hover:bg-blue-100 disabled:opacity-60 transition-colors dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {downloadingPreview
                  ? isEn
                    ? 'Downloading...'
                    : 'ডাউনলোড হচ্ছে...'
                  : isEn
                  ? 'Download Preview'
                  : 'ডাউনলোড করুন'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowLivePreview(prev => !prev)}
              className="flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-2 px-3 text-xs font-bold text-slate-900 shadow-sm hover:bg-slate-50 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <Eye className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              <span>
                {showLivePreview
                  ? isEn
                    ? 'Back to Details'
                    : 'বিস্তারিত বিবরণে ফিরুন'
                  : isEn
                  ? 'Live Preview & Package Specs'
                  : 'লাইভ প্রিভিউ ও ডেমো স্পেক্স দেখুন'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Product Details & License Column */}
        <div className="md:col-span-7 p-4 sm:p-6 flex flex-col justify-between">
          {showLivePreview ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 dark:text-blue-400">
                  <Layers className="h-4 w-4" />{' '}
                  {isEn ? 'Interactive Preview & Package Contents' : 'ইন্টারেক্টিভ লাইভ প্রিভিউ ও প্যাকেজ কন্টেন্ট'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowLivePreview(false)}
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  {isEn ? '← View Details' : '← বিবরণ দেখুন'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {previewGallery.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 aspect-[4/3]"
                  >
                    <img
                      src={resolveMediaUrl(imgUrl)}
                      alt={`${product.title} preview ${idx + 1}`}
                      onError={handleMediaError}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-2 dark:border-slate-800 dark:bg-slate-950">
                <p className="font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Included in Package' : 'প্যাকেজের ভেতরে যা থাকছে'} ({product.fileFormat} · {product.fileSizeMb} MB):
                </p>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                  {product.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300 mb-2 font-semibold">
                <span>
                  {isEn ? 'Vendor' : 'ভেন্ডর'}: {product.vendorName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  <span className="font-bold text-slate-900 dark:text-white">{product.rating}</span> ({product.reviewsCount}{' '}
                  {isEn ? 'reviews' : 'রিভিউ'})
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed mb-4">
                {product.description}
              </p>

              {/* Feature Highlights */}
              <div className="mb-5 space-y-1.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {isEn ? 'Key Highlights:' : 'বৈশিষ্ট্যসমূহ:'}
                </p>
                {product.features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-800 dark:text-slate-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-700 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {/* License Tier Selector */}
              <div className="mb-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {isEn ? 'Select License Tier:' : 'লাইসেন্স নির্বাচন করুন:'}
                  </p>
                  <span className="text-xs text-blue-800 dark:text-blue-400 font-bold">
                    {activeTierConfig.downloadLimit} {isEn ? 'downloads included' : 'বার ডাউনলোড সুবিধা'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {product.licenseTiers.map(tier => {
                    const isSelected = selectedTier === tier.tier;
                    const tierLabel =
                      tier.tier === 'personal'
                        ? isEn
                          ? 'Personal License'
                          : 'ব্যক্তিগত লাইসেন্স'
                        : tier.tier === 'commercial'
                        ? isEn
                          ? 'Commercial License'
                          : 'বাণিজ্যিক লাইসেন্স'
                        : isEn
                        ? 'Master Resell Rights'
                        : 'মাস্টার রিসেল রাইটস';
                    return (
                      <div
                        key={tier.tier}
                        onClick={() => setSelectedTier(tier.tier)}
                        className={`cursor-pointer rounded-xl border p-3 transition-all ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-1 ring-blue-500/30 dark:bg-blue-950/30'
                            : 'border-slate-300 hover:border-slate-400 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                            {tierLabel}
                          </span>
                          <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                            {isFreeMode ? (
                              <>
                                {isEn ? '৳0 (100% Free)' : '৳০ (১০০% ফ্রি)'}
                                {tier.pricePaisa > 0 && (
                                  <span className="ml-1.5 text-xs font-normal text-slate-400 line-through">
                                    {t('common.bdt')}{(tier.pricePaisa / 100).toLocaleString()}
                                  </span>
                                )}
                              </>
                            ) : (
                              `${t('common.bdt')}${(tier.pricePaisa / 100).toLocaleString()}`
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                          {tier.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Bottom Actions */}
          <div className="border-t border-[#E2E8F0] dark:border-slate-800 pt-4 mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isEn ? 'Total Payable:' : 'মোট প্রদেয়:'}
                </span>
                <p className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                  {isFreeMode
                    ? isEn
                      ? '৳0 (100% Free)'
                      : '৳০ (১০০% ফ্রি)'
                    : `${t('common.bdt')}${(activeTierConfig.pricePaisa / 100).toLocaleString()}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ShareContentButton
                  title={product.title}
                  path={`/marketplace/?product=${encodeURIComponent(product.slug || product.id)}`}
                  imageUrl={product.coverImage}
                  description={product.description}
                />
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product, selectedTier);
                    onClose();
                  }}
                  className="min-h-[40px] flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" /> {isEn ? 'Add to Cart' : 'কার্টে যোগ করুন'}
                </button>
                <button
                  type="button"
                  disabled={claimingFree}
                  onClick={handleInstantBuy}
                  className={`min-h-[40px] flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition-colors disabled:opacity-60 ${
                    isFreeMode ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-700 hover:bg-blue-800'
                  }`}
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {claimingFree
                      ? isEn
                        ? 'Preparing...'
                        : 'প্রস্তুত হচ্ছে...'
                      : isFreeMode
                      ? isEn
                        ? 'Claim Free & Download'
                        : '১০০% ফ্রি সংগ্রহ ও ডাউনলোড করুন'
                      : isEn
                      ? 'Buy Now'
                      : 'এখনই কিনুন'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-700 dark:text-slate-300 pt-1 font-medium">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-700" />{' '}
                {isEn ? 'Instant Secure Download Token' : 'তাৎক্ষণিক নিরাপদ ডাউনলোড টোকেন'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <FileCode className="h-3.5 w-3.5 text-blue-700" />{' '}
                {isEn ? 'Verified Source Files' : '১০০% যাচাইকৃত সোর্স ফাইল'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ResponsiveModal>
  );
};
