/**
 * @license
 * Akhanei (এখানেই) — Digital, New Goods & Dropshipping Product Card Component
 */

import React from 'react';
import { DigitalProduct } from '../../types';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { ShareContentButton } from '../common/ShareContentButton';
import { ShoppingBag, Star, Download, ShieldCheck, Check } from 'lucide-react';

interface DigitalProductCardProps {
  product: DigitalProduct;
  onSelect: (product: DigitalProduct) => void;
}

export const DigitalProductCard: React.FC<DigitalProductCardProps> = ({ product, onSelect }) => {
  const { addToCart, cart, systemSettings, claimFreeAndDownload, t } = useApp();

  const getCategoryLabel = (cat: DigitalProduct['category']) => {
    switch (cat) {
      case 'scripts':
        return t('product.cat_scripts');
      case 'templates':
        return t('product.cat_templates');
      case 'graphics':
        return t('product.cat_graphics');
      case 'ebooks':
        return t('product.cat_ebooks');
      case 'ai_prompts':
        return t('product.cat_ai_prompts');
      case 'new_goods':
        return t('product.cat_new_goods');
      case 'dropshipping':
        return t('product.cat_dropshipping');
      default:
        return t('product.cat_digital');
    }
  };

  const isPurchasedInCart = cart.some(item => item.product.id === product.id);
  const activePricePaisa = product.discountPricePaisa || product.pricePaisa;
  const isFreeMode = systemSettings.platformFreeMode !== false;

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      {/* Product Image Preview */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer"
      >
        <img
          src={resolveMediaUrl(product.coverImage)}
          alt={product.title}
          width={400}
          height={300}
          loading="eager"
          decoding="async"
          onError={handleMediaError}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Official Platform Badge or Vendor Category Tag */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {product.isPlatformOwned ? (
            <span className="flex items-center gap-1 rounded bg-blue-700 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white shadow">
              <ShieldCheck className="h-3.5 w-3.5" /> {t('product.official_badge')}
            </span>
          ) : (
            <span className="rounded bg-slate-900/85 backdrop-blur px-2.5 py-0.5 text-xs font-bold text-white">
              {getCategoryLabel(product.category)}
            </span>
          )}
        </div>

        {/* Version Badge */}
        <div className="absolute bottom-2.5 right-2.5 rounded bg-black/70 backdrop-blur px-2 py-0.5 text-xs font-mono font-bold text-white">
          v{product.version}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex flex-1 flex-col p-4">
        {/* Unboxed Metadata (NO PILLS) */}
        <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 mb-1.5">
          <span className="truncate max-w-[135px] font-bold text-slate-900 dark:text-white">
            {product.vendorName}
          </span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            <span className="font-bold text-[#0F172A] dark:text-white tabular-nums">{product.rating}</span>
            <span className="text-xs">({product.reviewsCount})</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-0.5 tabular-nums text-xs font-semibold">
            <Download className="h-3 w-3" /> {product.salesCount}
          </span>
        </div>

        {/* Title */}
        <h3
          onClick={() => onSelect(product)}
          className="text-sm font-extrabold text-[#0F172A] dark:text-white hover:text-blue-700 transition-colors line-clamp-2 cursor-pointer mb-2"
        >
          {product.title}
        </h3>

        {/* Features Preview */}
        <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 mb-4 leading-relaxed">
          {product.description}
        </p>

        {/* License & Resell Notice */}
        <div className="mt-auto pt-2 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
          <span className="font-bold text-blue-700 dark:text-blue-400">
            {product.dropshipAllowed
              ? t('product.dropship_ok')
              : product.resellAllowed
              ? t('product.resell_ok')
              : t('product.personal_use')}
          </span>
          <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{product.fileFormat}</span>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div>
            {isFreeMode ? (
              <>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {t('product.free_price_tag')}
                  </span>
                  {activePricePaisa > 0 && (
                    <span className="text-xs text-slate-500 dark:text-slate-400 line-through tabular-nums">
                      {t('common.bdt')}{(activePricePaisa / 100).toLocaleString()}
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">{t('product.free_login_note')}</span>
              </>
            ) : (
              <>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-extrabold text-[#F97316] tabular-nums">
                    {t('common.bdt')}{(activePricePaisa / 100).toLocaleString()}
                  </span>
                  {product.discountPricePaisa && (
                    <span className="text-xs text-slate-600 dark:text-slate-400 line-through tabular-nums">
                      {t('common.bdt')}{(product.pricePaisa / 100).toLocaleString()}
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">{t('product.instant_access')}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <ShareContentButton
              compact
              title={product.title}
              path={`/marketplace/?product=${encodeURIComponent(product.slug || product.id)}`}
              imageUrl={product.coverImage}
              description={product.description}
            />
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {t('product.btn_details')}
            </button>
            {isFreeMode ? (
              <button
                type="button"
                onClick={() => claimFreeAndDownload(product, 'personal')}
                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition-all"
              >
                <Download className="h-3.5 w-3.5" /> {t('product.btn_free_dl')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(product, 'personal')}
                disabled={isPurchasedInCart}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${
                  isPurchasedInCart
                    ? 'bg-orange-600 text-white cursor-default'
                    : 'bg-blue-700 text-white hover:bg-blue-700 active:scale-95'
                }`}
              >
                {isPurchasedInCart ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> {t('product.btn_added')}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" /> {t('product.btn_cart')}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
