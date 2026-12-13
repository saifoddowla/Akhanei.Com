/**
 * @license
 * Akhanei (এখানেই) — Loan EMI & Repayment Schedule Calculator
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateLoanEmi, formatBdt, formatPlainNumber } from './formulas';
import { Info, RotateCcw } from 'lucide-react';

export const LoanEmiCalculatorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [principalInput, setPrincipalInput] = useState<string>('500000');
  const [rateInput, setRateInput] = useState<string>('11.5');
  const [tenureInput, setTenureInput] = useState<string>('3');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');

  const principal = Math.max(0, Number(principalInput) || 0);
  const annualInterestPercent = Math.max(0, Math.min(100, Number(rateInput) || 0));
  const rawTenure = Math.max(1, Number(tenureInput) || 1);
  const tenureMonths = tenureUnit === 'years' ? Math.round(rawTenure * 12) : Math.round(rawTenure);

  const result = useMemo(
    () =>
      calculateLoanEmi({
        principal,
        annualInterestPercent,
        tenureMonths
      }),
    [principal, annualInterestPercent, tenureMonths]
  );

  const handleReset = () => {
    setPrincipalInput('500000');
    setRateInput('11.5');
    setTenureInput('3');
    setTenureUnit('years');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="emi-principal" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Loan Principal Amount (BDT)' : 'ঋণের মূল পরিমাণ (টাকা)'}
            </label>
            <input
              id="emi-principal"
              type="number"
              min="0"
              step="5000"
              value={principalInput}
              onChange={e => setPrincipalInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="emi-rate" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Annual Interest Rate (%)' : 'বার্ষিক সুদের হার (%)'}
            </label>
            <input
              id="emi-rate"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={rateInput}
              onChange={e => setRateInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="emi-tenure" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Loan Tenure' : 'ঋণের মেয়াদ'}
            </label>
            <div className="flex gap-2">
              <input
                id="emi-tenure"
                type="number"
                min="1"
                max={tenureUnit === 'years' ? 50 : 600}
                value={tenureInput}
                onChange={e => setTenureInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
              <select
                value={tenureUnit}
                onChange={e => setTenureUnit(e.target.value as 'years' | 'months')}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="years">{isEn ? 'Years' : 'বছর'}</option>
                <option value="months">{isEn ? 'Months' : 'মাস'}</option>
              </select>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {isEn ? `Total installments: ${tenureMonths} months` : `মোট কিস্তি: ${tenureMonths} মাস`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isEn ? 'Reset Inputs' : 'রিসেট করুন'}</span>
          </button>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#0B2545] dark:text-white">
              <Info className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>{isEn ? 'Reducing-Balance Formula' : 'ব্যবহৃত সূত্র ও শর্ত'}</span>
            </div>
            <p className="text-[11px]">
              EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), {isEn ? 'where r = Annual Rate / 12 / 100.' : 'যেখানে r = বার্ষিক সুদ ÷ ১২ ÷ ১০০।'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Processing fees, VAT on bank fees, or insurance are excluded—check your bank quotation for final schedule.'
                : 'ব্যাংকের প্রসেসিং ফি বা ভ্যাট এখানে অন্তর্ভুক্ত নয়; চূড়ান্ত শিডিউলের জন্য ব্যাংকের অফার যাচাই করুন।'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#0284C7]/30 bg-sky-50/70 p-4 dark:border-sky-700/50 dark:bg-sky-950/40">
              <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                {isEn ? 'Monthly EMI' : 'মাসিক কিস্তি (EMI)'}
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {formatBdt(result.monthlyEmi, language)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? 'Total Interest' : 'মোট প্রদেয় সুদ'}
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#DC2626] dark:text-rose-400 tabular-nums">
                {formatBdt(result.totalInterest, language)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? 'Total Payable' : 'সুদ-আসলে মোট পরিশোধ'}
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {formatBdt(result.totalPayable, language)}
              </p>
            </div>
          </div>

          {result.schedule.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto dark:border-slate-800 dark:bg-slate-900">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-[#0B2545] dark:text-white">
                <span>
                  {isEn
                    ? `Repayment Schedule Preview (First ${result.schedule.length} Months)`
                    : `প্রথম ${formatPlainNumber(result.schedule.length, language, 0)} মাসের কিস্তি বিবরণী`}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                  {isEn
                    ? `Interest share: ${formatPlainNumber(result.interestRatioPercent, language, 1)}%`
                    : `সুদের অংশ: ${formatPlainNumber(result.interestRatioPercent, language, 1)}%`}
                </span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-extrabold">{isEn ? 'Month' : 'মাস'}</th>
                    <th className="px-3 py-2 font-extrabold text-right">{isEn ? 'Principal' : 'আসল'}</th>
                    <th className="px-3 py-2 font-extrabold text-right">{isEn ? 'Interest' : 'সুদ'}</th>
                    <th className="px-3 py-2 font-extrabold text-right">{isEn ? 'Balance' : 'অবশিষ্ট ঋণ'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 tabular-nums">
                  {result.schedule.map(row => (
                    <tr key={row.month}>
                      <td className="px-3 py-2 font-bold text-[#0B2545] dark:text-slate-200">
                        #{row.month}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">
                        {formatBdt(row.principalComponent, language, 0)}
                      </td>
                      <td className="px-3 py-2 text-right text-[#DC2626] dark:text-rose-400">
                        {formatBdt(row.interestComponent, language, 0)}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-[#0B2545] dark:text-white">
                        {formatBdt(row.remainingBalance, language, 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
