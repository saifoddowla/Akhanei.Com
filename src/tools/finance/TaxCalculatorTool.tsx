/**
 * @license
 * Akhanei (এখানেই) — Bangladesh Personal Income Tax Estimator
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  calculateBdTax,
  formatBdt,
  formatPlainNumber,
  MinimumTaxTier,
  TAX_EXEMPTION_MAP,
  TaxCategory
} from './formulas';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export const TaxCalculatorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [incomeInput, setIncomeInput] = useState<string>('750000');
  const [category, setCategory] = useState<TaxCategory>('general');
  const [investmentInput, setInvestmentInput] = useState<string>('120000');
  const [minimumTaxTier, setMinimumTaxTier] = useState<MinimumTaxTier>('dhaka_ctg');

  const annualTaxableIncome = Math.max(0, Number(incomeInput) || 0);
  const eligibleInvestment = Math.max(0, Number(investmentInput) || 0);

  const result = useMemo(
    () =>
      calculateBdTax({
        annualTaxableIncome,
        category,
        eligibleInvestment,
        minimumTaxTier
      }),
    [annualTaxableIncome, category, eligibleInvestment, minimumTaxTier]
  );

  const handleReset = () => {
    setIncomeInput('750000');
    setCategory('general');
    setInvestmentInput('120000');
    setMinimumTaxTier('dhaka_ctg');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-300/70 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200 flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        <p className="leading-relaxed">
          {isEn
            ? 'Transparent Planning Estimate Only: Uses progressive Bangladesh personal slabs (0%, 5%, 10%, 15%, 20%, 25%) and standard rebate caps (min of 15% investment, 3% taxable income, or ৳10,00,000). This is NOT official tax or legal advice—consult NBR guidelines or an Income Tax Practitioner (ITP) before filing.'
            : 'এটি কেবল একটি স্বচ্ছ পরিকল্পনা হিসাব (অফিশিয়াল কর পরামর্শ নয়): এখানে প্রগতিশীল কর স্ল্যাব (০%, ৫%, ১০%, ১৫%, ২০%, ২৫%) ও বিনিয়োগ রেয়াত সীমা ব্যবহার করা হয়েছে। চূড়ান্ত রিটার্ন দাখিলের আগে জাতীয় রাজস্ব বোর্ড (NBR) বা কর উপদেষ্টার পরামর্শ নিন।'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="tax-income" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Annual Taxable Income (BDT)' : 'বার্ষিক করযোগ্য আয় (টাকা)'}
            </label>
            <input
              id="tax-income"
              type="number"
              min="0"
              step="1000"
              value={incomeInput}
              onChange={e => setIncomeInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="tax-category" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Taxpayer Category (Exemption Threshold)' : 'করদাতার ধরন (করমুক্ত সীমা)'}
            </label>
            <select
              id="tax-category"
              value={category}
              onChange={e => setCategory(e.target.value as TaxCategory)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="general">
                {isEn
                  ? `General Individual — ৳${TAX_EXEMPTION_MAP.general.toLocaleString('en-US')}`
                  : 'সাধারণ করদাতা — ৳৩,৫০,০০০'}
              </option>
              <option value="female_senior">
                {isEn
                  ? `Female / Age 65+ — ৳${TAX_EXEMPTION_MAP.female_senior.toLocaleString('en-US')}`
                  : 'মহিলা ও ৬৫+ প্রবীণ — ৳৪,০০,০০০'}
              </option>
              <option value="disabled">
                {isEn
                  ? `Person with Disability — ৳${TAX_EXEMPTION_MAP.disabled.toLocaleString('en-US')}`
                  : 'প্রতিবন্ধী করদাতা — ৳৪,৭৫,০০০'}
              </option>
              <option value="freedom_fighter">
                {isEn
                  ? `Gazetted Freedom Fighter — ৳${TAX_EXEMPTION_MAP.freedom_fighter.toLocaleString('en-US')}`
                  : 'গেজেটভুক্ত মুক্তিযোদ্ধা — ৳৫,০০,০০০'}
              </option>
            </select>
          </div>

          <div>
            <label htmlFor="tax-investment" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Eligible Investment (DPS/Sanchaypatra/PF) in BDT' : 'অনুমোদিত বিনিয়োগ (DPS/সঞ্চয়পত্র/PF) — টাকা'}
            </label>
            <input
              id="tax-investment"
              type="number"
              min="0"
              step="1000"
              value={investmentInput}
              onChange={e => setInvestmentInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="tax-min-tier" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Minimum Tax Area Rule' : 'ন্যূনতম কর এলাকা'}
            </label>
            <select
              id="tax-min-tier"
              value={minimumTaxTier}
              onChange={e => setMinimumTaxTier(e.target.value as MinimumTaxTier)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="dhaka_ctg">{isEn ? 'Dhaka / Chattogram City Corp (৳5,000)' : 'ঢাকা ও চট্টগ্রাম সিটি কর্পোরেশন (৳৫,০০০)'}</option>
              <option value="other_city">{isEn ? 'Other City Corporations (৳4,000)' : 'অন্যান্য সিটি কর্পোরেশন (৳৪,০০০)'}</option>
              <option value="outside_city">{isEn ? 'Outside City Corporations (৳3,000)' : 'সিটি কর্পোরেশনের বাইরে (৳৩,০০০)'}</option>
              <option value="none">{isEn ? 'Do Not Apply Minimum Floor (৳0)' : 'ন্যূনতম কর সীমা প্রয়োগ নয় (৳০)'}</option>
            </select>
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

        {/* Summary & Slab Table */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? 'Gross Tax' : 'মোট কর (রেয়াত পূর্বে)'}
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {formatBdt(result.grossTax, language, 0)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? 'Tax Rebate' : 'বিনিয়োগ রেয়াত'}
              </p>
              <p className="mt-1 text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                −{formatBdt(result.investmentRebate, language, 0)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0284C7]/30 bg-sky-50/70 p-3 dark:border-sky-700/50 dark:bg-sky-950/40">
              <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                {isEn ? 'Net Payable' : 'নিট প্রদেয় কর'}
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {formatBdt(result.netTaxPayable, language, 0)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? 'Effective Rate' : 'কার্যকর কর হার'}
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#DC2626] dark:text-rose-400 tabular-nums">
                {formatPlainNumber(result.effectiveRatePercent, language, 2)}%
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                <tr>
                  <th className="px-3.5 py-2.5 font-extrabold">{isEn ? 'Income Slab' : 'আয়ের স্ল্যাব'}</th>
                  <th className="px-3.5 py-2.5 font-extrabold text-right">{isEn ? 'Slice' : 'অংশ (টাকা)'}</th>
                  <th className="px-3.5 py-2.5 font-extrabold text-right">{isEn ? 'Rate' : 'হার'}</th>
                  <th className="px-3.5 py-2.5 font-extrabold text-right">{isEn ? 'Tax' : 'কর'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 tabular-nums">
                {result.slabs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3.5 py-4 text-center text-slate-500">
                      {isEn ? 'Enter annual income above 0 to view brackets.' : 'স্ল্যাব দেখতে ০-এর বেশি বার্ষিক আয় লিখুন।'}
                    </td>
                  </tr>
                ) : (
                  result.slabs.map((slab, idx) => (
                    <tr key={idx}>
                      <td className="px-3.5 py-2.5 font-semibold text-[#0B2545] dark:text-slate-200">
                        {isEn ? slab.labelEn : slab.labelBn}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {formatBdt(slab.taxableSlice, language, 0)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-bold text-[#0284C7] dark:text-sky-400">
                        {slab.ratePercent}%
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-extrabold text-[#0B2545] dark:text-white">
                        {formatBdt(slab.taxAmount, language, 0)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
            {isEn
              ? `Monthly tax equivalent: ${formatBdt(result.monthlyTaxEquivalent, language, 0)} / month.`
              : `মাসিক গড় কর: ${formatBdt(result.monthlyTaxEquivalent, language, 0)} / মাস।`}
            {result.minimumTaxApplied > 0
              ? isEn
                ? ` Minimum area tax floor (${formatBdt(result.minimumTaxApplied, language, 0)}) applied because taxable income exceeds exemption.`
                : ` করমুক্ত সীমার বেশি আয় হওয়ায় ন্যূনতম কর (${formatBdt(result.minimumTaxApplied, language, 0)}) প্রযোজ্য হয়েছে।`
              : ''}
          </p>
        </div>
      </div>
    </div>
  );
};
