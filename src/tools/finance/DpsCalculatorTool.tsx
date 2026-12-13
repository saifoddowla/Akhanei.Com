/**
 * @license
 * Akhanei (এখানেই) — DPS & Recurring Savings Calculator (Bangladesh)
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateDps, DpsCompounding, formatBdt } from './formulas';
import { Info, RotateCcw } from 'lucide-react';

export const DpsCalculatorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [monthlyInput, setMonthlyInput] = useState<string>('5000');
  const [rateInput, setRateInput] = useState<string>('8.5');
  const [yearsInput, setYearsInput] = useState<string>('5');
  const [compounding, setCompounding] = useState<DpsCompounding>('yearly');
  const [taxRateInput, setTaxRateInput] = useState<string>('10');

  const monthlyDeposit = Math.max(0, Number(monthlyInput) || 0);
  const annualInterestPercent = Math.max(0, Math.min(50, Number(rateInput) || 0));
  const years = Math.max(1, Math.min(40, Number(yearsInput) || 1));
  const sourceTaxPercent = Math.max(0, Math.min(50, Number(taxRateInput) || 0));

  const result = useMemo(
    () =>
      calculateDps({
        monthlyDeposit,
        annualInterestPercent,
        years,
        compounding,
        sourceTaxPercent
      }),
    [monthlyDeposit, annualInterestPercent, years, compounding, sourceTaxPercent]
  );

  const handleReset = () => {
    setMonthlyInput('5000');
    setRateInput('8.5');
    setYearsInput('5');
    setCompounding('yearly');
    setTaxRateInput('10');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="dps-monthly" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Monthly Deposit (BDT)' : 'মাসিক কিস্তি (টাকা)'}
              </label>
              <input
                id="dps-monthly"
                type="number"
                min="0"
                step="500"
                value={monthlyInput}
                onChange={e => setMonthlyInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dps-rate" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Annual Profit / Interest Rate (%)' : 'বার্ষিক মুনাফা / সুদের হার (%)'}
              </label>
              <input
                id="dps-rate"
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={rateInput}
                onChange={e => setRateInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="dps-years" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Duration (Years)' : 'মেয়াদ (বছর)'}
              </label>
              <input
                id="dps-years"
                type="number"
                min="1"
                max="40"
                step="1"
                value={yearsInput}
                onChange={e => setYearsInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="dps-compounding" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Compounding Cycle' : 'মুনাফা চক্রবৃদ্ধি ধরন'}
              </label>
              <select
                id="dps-compounding"
                value={compounding}
                onChange={e => setCompounding(e.target.value as DpsCompounding)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="monthly">{isEn ? 'Monthly Compounding' : 'মাসিক চক্রবৃদ্ধি'}</option>
                <option value="quarterly">{isEn ? 'Quarterly Compounding' : 'ত্রৈমাসিক চক্রবৃদ্ধি'}</option>
                <option value="yearly">{isEn ? 'Annual Compounding (Standard BD)' : 'বাৎসরিক চক্রবৃদ্ধি (সাধারণ ব্যাংক)'}</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="dps-tax" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Tax Deducted at Source on Profit (%)' : 'মুনাফার উপর উৎস কর (%)'}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {[
                { val: '10', labelEn: '10% (With e-TIN)', labelBn: '১০% (ই-টিআইএনসহ)' },
                { val: '15', labelEn: '15% (Without e-TIN)', labelBn: '১৫% (ই-টিআইএন ছাড়া)' },
                { val: '0', labelEn: '0% (Before Tax)', labelBn: '০% (কর পূর্ব)' }
              ].map(opt => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setTaxRateInput(opt.val)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    taxRateInput === opt.val
                      ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {isEn ? opt.labelEn : opt.labelBn}
                </button>
              ))}
            </div>
            <input
              id="dps-tax"
              type="number"
              min="0"
              max="50"
              step="1"
              value={taxRateInput}
              onChange={e => setTaxRateInput(e.target.value)}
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

        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? `Maturity Estimate (${result.totalMonths} Months)` : `মেয়াদপূর্তির সম্ভাব্য হিসাব (${result.totalMonths} মাস)`}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Total Principal Deposited' : 'মোট জমা আসল'}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {formatBdt(result.totalDeposited, language, 0)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Gross Profit Earned' : 'মোট অর্জিত মুনাফা'}
                </p>
                <p className="mt-1 text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  +{formatBdt(result.grossProfit, language, 0)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? `Source Tax (${sourceTaxPercent}%)` : `উৎস কর কর্তন (${sourceTaxPercent}%)`}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#DC2626] dark:text-rose-400 tabular-nums">
                  −{formatBdt(result.sourceTaxAmount, language, 0)}
                </p>
              </div>
              <div className="rounded-xl border border-[#0284C7]/30 bg-sky-50/70 p-3.5 dark:border-sky-700/50 dark:bg-sky-950/40">
                <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                  {isEn ? 'Net Maturity Payout' : 'কর বাদে নিট প্রাপ্য'}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {formatBdt(result.netMaturityValue, language, 0)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 flex items-start gap-2">
              <Info className="h-3.5 w-3.5 text-[#0284C7] shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                {isEn
                  ? 'Assumes timely start-of-month installment deposits at fixed annual rate. Statutory excise duty slabs are not deducted automatically and vary by bank.'
                  : 'প্রতি মাসের শুরুতে নিয়মিত কিস্তি জমা এবং স্থির সুদের হার ধরে হিসাব করা হয়েছে। ব্যাংকের বার্ষিক আবগারি শুল্ক (Excise Duty) এখানে আলাদা করে কাটা হয়নি।'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
