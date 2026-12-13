/**
 * @license
 * Akhanei (এখানেই) — Bangladesh VAT Calculator
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateVat, formatBdt, formatPlainNumber, VatMode } from './formulas';
import { RotateCcw, Info } from 'lucide-react';

const PRESET_VAT_RATES = [15, 10, 7.5, 5, 2];

export const VatCalculatorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [amountInput, setAmountInput] = useState<string>('1000');
  const [vatRateInput, setVatRateInput] = useState<string>('15');
  const [mode, setMode] = useState<VatMode>('exclusive');

  const amount = Math.max(0, Number(amountInput) || 0);
  const vatRate = Math.max(0, Math.min(200, Number(vatRateInput) || 0));

  const result = useMemo(
    () => calculateVat({ amount, vatRatePercent: vatRate, mode }),
    [amount, vatRate, mode]
  );

  const handleReset = () => {
    setAmountInput('1000');
    setVatRateInput('15');
    setMode('exclusive');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Column */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-2">
              {isEn ? 'Calculation Mode' : 'হিসাবের ধরন'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('exclusive')}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                  mode === 'exclusive'
                    ? 'border-[#0284C7] bg-[#0B2545] text-white dark:bg-sky-600'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {isEn ? 'Add VAT (Exclusive)' : 'ভ্যাট যোগ করুন (Exclusive)'}
              </button>
              <button
                type="button"
                onClick={() => setMode('inclusive')}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                  mode === 'inclusive'
                    ? 'border-[#0284C7] bg-[#0B2545] text-white dark:bg-sky-600'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {isEn ? 'Extract VAT (Inclusive)' : 'ভ্যাট আলাদা করুন (Inclusive)'}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="vat-amount" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {mode === 'exclusive'
                ? isEn ? 'Net Amount Before VAT (BDT)' : 'ভ্যাট ছাড়া মূল দাম (টাকা)'
                : isEn ? 'Total Amount Including VAT (BDT)' : 'ভ্যাটসহ মোট বিল (টাকা)'}
            </label>
            <input
              id="vat-amount"
              type="number"
              min="0"
              step="any"
              value={amountInput}
              onChange={e => setAmountInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              placeholder="0"
            />
          </div>

          <div>
            <label htmlFor="vat-rate" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'VAT Rate (%)' : 'ভ্যাটের হার (%)'}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PRESET_VAT_RATES.map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setVatRateInput(String(preset))}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                    Number(vatRateInput) === preset
                      ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
            <input
              id="vat-rate"
              type="number"
              min="0"
              max="200"
              step="0.1"
              value={vatRateInput}
              onChange={e => setVatRateInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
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

        {/* Result Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'VAT Breakdown' : 'ভ্যাট বিশ্লেষণ'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Net Amount' : 'মূল মূল্য (ভ্যাট ছাড়া)'}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {formatBdt(result.netAmount, language)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? `VAT (${formatPlainNumber(vatRate, language, 1)}%)` : `ভ্যাট (${formatPlainNumber(vatRate, language, 1)}%)`}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#DC2626] dark:text-rose-400 tabular-nums">
                  {formatBdt(result.vatAmount, language)}
                </p>
              </div>
              <div className="rounded-xl border border-[#0284C7]/30 bg-sky-50/70 p-3.5 dark:border-sky-700/50 dark:bg-sky-950/40">
                <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                  {isEn ? 'Total Gross' : 'সর্বমোট বিল'}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {formatBdt(result.grossAmount, language)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#0B2545] dark:text-white">
                <Info className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>{isEn ? 'Formula Used' : 'ব্যবহৃত সূত্র'}</span>
              </div>
              <p className="tabular-nums">
                {mode === 'exclusive'
                  ? isEn
                    ? `VAT = Net × (${vatRate}% / 100); Gross = Net + VAT`
                    : `ভ্যাট = মূল দাম × (${vatRate}% / ১০০); মোট বিল = মূল দাম + ভ্যাট`
                  : isEn
                  ? `Net = Gross ÷ (1 + ${vatRate}% / 100); VAT = Gross − Net`
                  : `মূল দাম = মোট বিল ÷ (১ + ${vatRate}% / ১০০); ভ্যাট = মোট বিল − মূল দাম`}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn
                  ? 'Note: Standard Bangladesh VAT rates (15%, 10%, 7.5%, 5%, 2%) depend on product/service category under NBR rules. Verify applicable SD/VAT schedules before filing.'
                  : 'দ্রষ্টব্য: বাংলাদেশে পণ্যের ধরন অনুযায়ী ১৫%, ১০%, ৭.৫%, ৫% বা ২% ভ্যাট প্রযোজ্য হতে পারে। সরকারি রিটার্নের আগে প্রযোজ্য তফসিল যাচাই করুন।'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
