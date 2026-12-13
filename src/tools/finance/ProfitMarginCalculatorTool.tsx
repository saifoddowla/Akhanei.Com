/**
 * @license
 * Akhanei (এখানেই) — Profit Margin & Markup Calculator
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateProfitMargin, formatBdt, formatPlainNumber } from './formulas';
import { Info, RotateCcw } from 'lucide-react';

export const ProfitMarginCalculatorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [costInput, setCostInput] = useState<string>('650');
  const [extraCostInput, setExtraCostInput] = useState<string>('80');
  const [sellingInput, setSellingInput] = useState<string>('990');
  const [quantityInput, setQuantityInput] = useState<string>('50');

  const costPrice = Math.max(0, Number(costInput) || 0);
  const extraCostPerUnit = Math.max(0, Number(extraCostInput) || 0);
  const sellingPrice = Math.max(0, Number(sellingInput) || 0);
  const quantity = Math.max(1, Number(quantityInput) || 1);

  const result = useMemo(
    () =>
      calculateProfitMargin({
        costPrice,
        extraCostPerUnit,
        sellingPrice,
        quantity
      }),
    [costPrice, extraCostPerUnit, sellingPrice, quantity]
  );

  const handleReset = () => {
    setCostInput('650');
    setExtraCostInput('80');
    setSellingInput('990');
    setQuantityInput('50');
  };

  const isLoss = result.unitProfit < 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="pm-cost" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Product Purchase / Cost Price (BDT)' : 'পণ্যের ক্রয়মূল্য (প্রতি পিস — টাকা)'}
            </label>
            <input
              id="pm-cost"
              type="number"
              min="0"
              step="any"
              value={costInput}
              onChange={e => setCostInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="pm-extra" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Packaging / Ads / Delivery Cost per Unit (BDT)' : 'প্যাকেজিং / অ্যাড / অতিরিক্ত খরচ প্রতি পিস (টাকা)'}
            </label>
            <input
              id="pm-extra"
              type="number"
              min="0"
              step="any"
              value={extraCostInput}
              onChange={e => setExtraCostInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pm-sell" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Selling Price (BDT)' : 'বিক্রয়মূল্য (টাকা)'}
              </label>
              <input
                id="pm-sell"
                type="number"
                min="0"
                step="any"
                value={sellingInput}
                onChange={e => setSellingInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="pm-qty" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Order Quantity (Units)' : 'পরিমাণ (পিস)'}
              </label>
              <input
                id="pm-qty"
                type="number"
                min="1"
                step="1"
                value={quantityInput}
                onChange={e => setQuantityInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isEn ? 'Reset Inputs' : 'রিসেট করুন'}</span>
          </button>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'Unit & Batch Profit Summary' : 'একক ও মোট লাভের বিশ্লেষণ'}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Unit Profit' : 'প্রতি পিসে লাভ'}
                </p>
                <p className={`mt-1 text-base font-extrabold tabular-nums ${isLoss ? 'text-[#DC2626] dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {formatBdt(result.unitProfit, language)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Gross Margin' : 'প্রফিট মার্জিন (%)'}
                </p>
                <p className={`mt-1 text-base font-extrabold tabular-nums ${isLoss ? 'text-[#DC2626]' : 'text-[#0B2545] dark:text-white'}`}>
                  {formatPlainNumber(result.grossMarginPercent, language, 2)}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Markup (ROI)' : 'মার্কআপ (%)'}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#0284C7] dark:text-sky-400 tabular-nums">
                  {formatPlainNumber(result.markupPercent, language, 2)}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? `Total Cost (${quantity})` : `মোট খরচ (${quantity} পিস)`}
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {formatBdt(result.totalCost, language, 0)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? `Total Revenue (${quantity})` : `মোট বিক্রয় (${quantity} পিস)`}
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {formatBdt(result.totalRevenue, language, 0)}
                </p>
              </div>
              <div className="rounded-xl border border-[#0284C7]/30 bg-sky-50/70 p-3.5 dark:border-sky-700/50 dark:bg-sky-950/40">
                <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                  {isEn ? 'Total Net Profit' : 'মোট নিট লাভ'}
                </p>
                <p className={`mt-1 text-sm font-extrabold tabular-nums ${isLoss ? 'text-[#DC2626]' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {formatBdt(result.totalProfit, language, 0)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 flex items-start gap-2">
              <Info className="h-3.5 w-3.5 text-[#0284C7] shrink-0 mt-0.5" />
              <p className="text-[11px]">
                {isEn
                  ? 'Formulas: Gross Margin % = (Profit ÷ Selling Price) × 100 · Markup % = (Profit ÷ Total Unit Cost) × 100.'
                  : 'সূত্র: মার্জিন % = (লাভ ÷ বিক্রয়মূল্য) × ১০০ · মার্কআপ % = (লাভ ÷ মোট খরচ) × ১০০।'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
