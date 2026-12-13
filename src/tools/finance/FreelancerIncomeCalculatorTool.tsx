/**
 * @license
 * Akhanei (এখানেই) — Freelancer Net Income Calculator (BDT)
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateFreelancerIncome, formatBdt, formatPlainNumber } from './formulas';
import { AlertCircle, RefreshCw, Info } from 'lucide-react';

const PLATFORM_PRESETS = [
  { labelEn: 'Upwork (10%)', labelBn: 'Upwork (১০%)', fee: 10 },
  { labelEn: 'Fiverr (20%)', labelBn: 'Fiverr (২০%)', fee: 20 },
  { labelEn: 'Direct Client (0%)', labelBn: 'ডাইরেক্ট ক্লায়েন্ট (০%)', fee: 0 }
];

export const FreelancerIncomeCalculatorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [grossForeignInput, setGrossForeignInput] = useState<string>('1000');
  const [platformFeeInput, setPlatformFeeInput] = useState<string>('10');
  const [gatewayFeeInput, setGatewayFeeInput] = useState<string>('2');
  const [flatFeeInput, setFlatFeeInput] = useState<string>('0');
  const [exchangeRateInput, setExchangeRateInput] = useState<string>('');
  const [incentiveInput, setIncentiveInput] = useState<string>('0');
  const [expensesBdtInput, setExpensesBdtInput] = useState<string>('3000');

  const [liveUsdRate, setLiveUsdRate] = useState<{ rate: number; source: string } | null>(null);

  useEffect(() => {
    fetch('/api/currency/rates?base=USD')
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data?.configured && typeof data?.rates?.BDT === 'number') {
          setLiveUsdRate({ rate: data.rates.BDT, source: data.source || 'FX API' });
          setExchangeRateInput(prev => prev || data.rates.BDT.toFixed(2));
        }
      })
      .catch(() => {});
  }, []);

  const grossForeign = Math.max(0, Number(grossForeignInput) || 0);
  const platformFeePercent = Math.max(0, Number(platformFeeInput) || 0);
  const gatewayFeePercent = Math.max(0, Number(gatewayFeeInput) || 0);
  const flatWithdrawalFeeForeign = Math.max(0, Number(flatFeeInput) || 0);
  const exchangeRate = Math.max(0, Number(exchangeRateInput) || 0);
  const incentivePercent = Math.max(0, Number(incentiveInput) || 0);
  const monthlyExpensesBdt = Math.max(0, Number(expensesBdtInput) || 0);

  const result = useMemo(
    () =>
      calculateFreelancerIncome({
        grossForeign,
        platformFeePercent,
        gatewayFeePercent,
        flatWithdrawalFeeForeign,
        exchangeRate,
        incentivePercent,
        monthlyExpensesBdt
      }),
    [
      grossForeign,
      platformFeePercent,
      gatewayFeePercent,
      flatWithdrawalFeeForeign,
      exchangeRate,
      incentivePercent,
      monthlyExpensesBdt
    ]
  );

  return (
    <div className="space-y-6">
      {liveUsdRate ? (
        <div className="rounded-xl border border-emerald-300/70 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            {isEn
              ? `Live USD/BDT Reference: ৳${liveUsdRate.rate.toFixed(2)} (${liveUsdRate.source})`
              : `লাইভ USD/BDT রেফারেন্স: ৳${liveUsdRate.rate.toFixed(2)} (${liveUsdRate.source})`}
          </span>
          <button
            type="button"
            onClick={() => setExchangeRateInput(liveUsdRate.rate.toFixed(2))}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
          >
            <RefreshCw className="h-3 w-3" />
            {isEn ? 'Use Live Rate' : 'লাইভ রেট নিন'}
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-sky-300/70 bg-sky-50/80 px-4 py-3 text-xs text-[#0B2545] dark:border-sky-700/50 dark:bg-sky-950/30 dark:text-sky-100 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" />
          <p className="leading-relaxed">
            {isEn
              ? 'Enter your actual withdrawal USD → BDT rate (Payoneer, Wise, or bank wire) below. Akhanei.Com never pre-fills fabricated currency rates.'
              : 'আপনার Payoneer, Wise বা ব্যাংকের প্রকৃত USD → BDT রেট নিচে লিখুন। আমরা কখনোই অনুমানকৃত রেট বসাই না।'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div>
            <label htmlFor="fl-gross" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Gross Project / Monthly Earnings (USD)' : 'মোট আয় / ইনভয়েস (USD)'}
            </label>
            <input
              id="fl-gross"
              type="number"
              min="0"
              step="any"
              value={grossForeignInput}
              onChange={e => setGrossForeignInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Marketplace / Platform Fee (%)' : 'মার্কেটপ্লেস ফি (%)'}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PLATFORM_PRESETS.map(p => (
                <button
                  key={p.fee}
                  type="button"
                  onClick={() => setPlatformFeeInput(String(p.fee))}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    Number(platformFeeInput) === p.fee
                      ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {isEn ? p.labelEn : p.labelBn}
                </button>
              ))}
            </div>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={platformFeeInput}
              onChange={e => setPlatformFeeInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="fl-gw" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Gateway / FX Spread (%)' : 'উইথড্রয়াল / গেটওয়ে ফি (%)'}
              </label>
              <input
                id="fl-gw"
                type="number"
                min="0"
                max="50"
                step="0.1"
                value={gatewayFeeInput}
                onChange={e => setGatewayFeeInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="fl-flat" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Flat Withdrawal Fee (USD)' : 'ফ্ল্যাট উইথড্র ফি (USD)'}
              </label>
              <input
                id="fl-flat"
                type="number"
                min="0"
                step="0.5"
                value={flatFeeInput}
                onChange={e => setFlatFeeInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="fl-rate" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'USD → BDT Rate' : 'USD → BDT রেট'}
              </label>
              <input
                id="fl-rate"
                type="number"
                min="0"
                step="0.01"
                value={exchangeRateInput}
                onChange={e => setExchangeRateInput(e.target.value)}
                placeholder={isEn ? 'e.g. 120' : 'যেমন ১২০'}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="fl-inc" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Incentive (%)' : 'প্রণোদনা (%)'}
              </label>
              <input
                id="fl-inc"
                type="number"
                min="0"
                max="20"
                step="0.5"
                value={incentiveInput}
                onChange={e => setIncentiveInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="fl-exp" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Local Costs (BDT)' : 'স্থানীয় খরচ (টাকা)'}
              </label>
              <input
                id="fl-exp"
                type="number"
                min="0"
                step="100"
                value={expensesBdtInput}
                onChange={e => setExpensesBdtInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'Net Take-Home Breakdown' : 'নিট ফ্রিল্যান্সিং আয় বিবরণী'}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Platform + Gateway Fee' : 'প্ল্যাটফর্ম ও গেটওয়ে ফি'}
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#DC2626] dark:text-rose-400 tabular-nums">
                  −${formatPlainNumber(result.platformFeeForeign + result.gatewayFeeForeign + flatWithdrawalFeeForeign, language, 2)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Net USD Settled' : 'নিট প্রাপ্ত USD'}
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  ${formatPlainNumber(result.netForeignBeforeConversion, language, 2)}
                </p>
              </div>
            </div>

            {exchangeRate <= 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {isEn
                  ? 'Enter your USD → BDT exchange rate to convert settled USD into net BDT take-home pay.'
                  : 'নিট প্রাপ্ত টাকায় হিসাব করতে আপনার USD → BDT বিনিময় হার লিখুন।'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {isEn ? 'Gross BDT + Incentive' : 'মোট টাকা + প্রণোদনা'}
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                    {formatBdt(result.grossBdtConverted + result.incentiveBdt, language)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#0284C7]/30 bg-sky-50/70 p-3.5 dark:border-sky-700/50 dark:bg-sky-950/40">
                  <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                    {isEn ? 'Net Take-Home Profit' : 'হাতে থাকা নিট লাভ'}
                  </p>
                  <p className={`mt-1 text-base font-extrabold tabular-nums ${result.netTakeHomeBdt >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#DC2626]'}`}>
                    {formatBdt(result.netTakeHomeBdt, language)}
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 flex items-start gap-2">
              <Info className="h-3.5 w-3.5 text-[#0284C7] shrink-0 mt-0.5" />
              <p>
                {isEn
                  ? 'Transparent order: Gross USD → minus Platform Fee % → minus Gateway Fee % & Flat Fee → multiplied by Exchange Rate → plus Incentive % → minus Local Expenses.'
                  : 'স্বচ্ছ হিসাব ধাপ: মোট USD → প্ল্যাটফর্ম ফি % বাদ → গেটওয়ে % ও ফ্ল্যাট ফি বাদ → বিনিময় হারে গুণ → প্রণোদনা যোগ → স্থানীয় খরচ বাদ।'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
