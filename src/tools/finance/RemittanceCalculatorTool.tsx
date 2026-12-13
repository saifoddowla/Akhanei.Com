/**
 * @license
 * Akhanei (এখানেই) — Bangladesh Remittance & 2.5% Cash Incentive Calculator
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateRemittance, formatBdt, formatPlainNumber } from './formulas';
import { Info, RefreshCw, AlertCircle } from 'lucide-react';

const REMITTANCE_CURRENCIES = ['USD', 'SAR', 'AED', 'MYR', 'GBP', 'EUR', 'SGD', 'KWD', 'QAR', 'OMR'];

interface LiveRateResponse {
  configured: boolean;
  source?: string;
  lastUpdatedUtc?: string;
  rates?: Record<string, number>;
}

export const RemittanceCalculatorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [currency, setCurrency] = useState<string>('USD');
  const [foreignAmountInput, setForeignAmountInput] = useState<string>('500');
  const [exchangeRateInput, setExchangeRateInput] = useState<string>('');
  const [incentiveInput, setIncentiveInput] = useState<string>('2.5');
  const [foreignFeeInput, setForeignFeeInput] = useState<string>('0');
  const [bdtFeeInput, setBdtFeeInput] = useState<string>('0');

  const [liveStatus, setLiveStatus] = useState<{
    loading: boolean;
    configured: boolean;
    liveBdtRate: number | null;
    source: string | null;
    updatedAt: string | null;
  }>({ loading: false, configured: false, liveBdtRate: null, source: null, updatedAt: null });

  const fetchOptionalLiveRate = async (baseCode: string) => {
    setLiveStatus(prev => ({ ...prev, loading: true }));
    try {
      const res = await fetch(`/api/currency/rates?base=${encodeURIComponent(baseCode)}`);
      if (!res.ok) throw new Error('Failed');
      const data: LiveRateResponse = await res.json();
      const bdt = data.rates && typeof data.rates.BDT === 'number' ? data.rates.BDT : null;
      setLiveStatus({
        loading: false,
        configured: Boolean(data.configured && bdt),
        liveBdtRate: bdt,
        source: data.source || null,
        updatedAt: data.lastUpdatedUtc || null
      });
      if (data.configured && bdt && !exchangeRateInput) {
        setExchangeRateInput(bdt.toFixed(2));
      }
    } catch {
      setLiveStatus({ loading: false, configured: false, liveBdtRate: null, source: null, updatedAt: null });
    }
  };

  useEffect(() => {
    fetchOptionalLiveRate(currency);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency]);

  const foreignAmount = Math.max(0, Number(foreignAmountInput) || 0);
  const exchangeRate = Math.max(0, Number(exchangeRateInput) || 0);
  const incentivePercent = Math.max(0, Number(incentiveInput) || 0);
  const foreignFee = Math.max(0, Number(foreignFeeInput) || 0);
  const bdtFee = Math.max(0, Number(bdtFeeInput) || 0);

  const result = useMemo(
    () =>
      calculateRemittance({
        foreignAmount,
        exchangeRate,
        incentivePercent,
        foreignFee,
        bdtFee
      }),
    [foreignAmount, exchangeRate, incentivePercent, foreignFee, bdtFee]
  );

  return (
    <div className="space-y-6">
      {/* Live FX notice or manual prompt */}
      {liveStatus.configured && liveStatus.liveBdtRate ? (
        <div className="rounded-xl border border-emerald-300/70 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            {isEn
              ? `Live API Reference: 1 ${currency} = ${liveStatus.liveBdtRate.toFixed(2)} BDT (${liveStatus.source}, ${liveStatus.updatedAt || 'recent'})`
              : `লাইভ API রেফারেন্স: ১ ${currency} = ${liveStatus.liveBdtRate.toFixed(2)} টাকা (${liveStatus.source})`}
          </span>
          <button
            type="button"
            onClick={() => setExchangeRateInput(liveStatus.liveBdtRate!.toFixed(2))}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
          >
            <RefreshCw className="h-3 w-3" />
            {isEn ? 'Apply Live Rate' : 'লাইভ রেট বসান'}
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-sky-300/70 bg-sky-50/80 px-4 py-3 text-xs text-[#0B2545] dark:border-sky-700/50 dark:bg-sky-950/30 dark:text-sky-100 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" />
          <p className="leading-relaxed">
            {isEn
              ? `No live FX API is configured on the server, so Akhanei.Com never guesses or fabricates rates. Enter the exact ${currency} → BDT rate offered by your bank or remittance provider below.`
              : `সার্ভারে লাইভ এক্সচেঞ্জ-রেট API কনফিগার করা নেই; তাই আমরা কখনোই অনুমানকৃত বা বানানো রেট দেখাই না। আপনার ব্যাংক বা রেমিট্যান্স হাউসের আজকের ${currency} → BDT রেট নিচে লিখুন।`}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="remit-currency" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Sending Currency' : 'পাঠানো মুদ্রা'}
              </label>
              <select
                id="remit-currency"
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {REMITTANCE_CURRENCIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="remit-amount" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? `Amount (${currency})` : `পরিমাণ (${currency})`}
              </label>
              <input
                id="remit-amount"
                type="number"
                min="0"
                step="any"
                value={foreignAmountInput}
                onChange={e => setForeignAmountInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="remit-rate" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? `Bank Exchange Rate (1 ${currency} in BDT)` : `বিনিময় হার (১ ${currency} = টাকা)`}
              </label>
              <input
                id="remit-rate"
                type="number"
                min="0"
                step="0.01"
                value={exchangeRateInput}
                onChange={e => setExchangeRateInput(e.target.value)}
                placeholder={isEn ? 'Enter bank rate (e.g. 120)' : 'ব্যাংকের রেট লিখুন (যেমন ১২০)'}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="remit-incentive" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Government Cash Incentive (%)' : 'সরকারি নগদ প্রণোদনা (%)'}
              </label>
              <input
                id="remit-incentive"
                type="number"
                min="0"
                max="20"
                step="0.1"
                value={incentiveInput}
                onChange={e => setIncentiveInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="remit-fx-fee" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? `Transfer Fee (${currency})` : `ট্রান্সফার চার্জ (${currency})`}
              </label>
              <input
                id="remit-fx-fee"
                type="number"
                min="0"
                step="any"
                value={foreignFeeInput}
                onChange={e => setForeignFeeInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="remit-bdt-fee" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'Local Payout Fee (BDT)' : 'দেশে ক্যাশ-আউট / ফি (টাকা)'}
              </label>
              <input
                id="remit-bdt-fee"
                type="number"
                min="0"
                step="any"
                value={bdtFeeInput}
                onChange={e => setBdtFeeInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Result Panel */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'Remittance Payout Summary' : 'প্রাপ্ত রেমিট্যান্স বিবরণী'}
            </h2>

            {exchangeRate <= 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {isEn
                  ? `Enter your ${currency} → BDT exchange rate to calculate base BDT and the ${incentivePercent}% incentive.`
                  : `মূল টাকা ও ${incentivePercent}% প্রণোদনা হিসাব করতে অনুগ্রহ করে আপনার ${currency} → BDT বিনিময় হার লিখুন।`}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {isEn ? 'Base BDT Amount' : 'মূল টাকা'}
                    </p>
                    <p className="mt-1 text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                      {formatBdt(result.baseBdtAmount, language)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {isEn ? `Incentive (${incentivePercent}%)` : `প্রণোদনা (${incentivePercent}%)`}
                    </p>
                    <p className="mt-1 text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      +{formatBdt(result.incentiveAmountBdt, language)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#0284C7]/30 bg-sky-50/70 p-3.5 dark:border-sky-700/50 dark:bg-sky-950/40">
                    <p className="text-[11px] font-semibold text-[#0284C7] dark:text-sky-300">
                      {isEn ? 'Net BDT Received' : 'নিট প্রাপ্য টাকা'}
                    </p>
                    <p className="mt-1 text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                      {formatBdt(result.netBdtReceived, language)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[#0B2545] dark:text-white">
                    <Info className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>{isEn ? 'Effective Yield & Assumption' : 'কার্যকর হার ও শর্তাবলি'}</span>
                  </div>
                  <p className="tabular-nums">
                    {isEn
                      ? `Effective rate after incentive & fees: 1 ${currency} = ৳${formatPlainNumber(result.effectiveRateBdt, language, 2)}`
                      : `ফি ও প্রণোদনাসহ কার্যকর হার: ১ ${currency} = ৳${formatPlainNumber(result.effectiveRateBdt, language, 2)}`}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isEn
                      ? 'Assumption: Cash incentive applies strictly to legal banking/MFS remittance channels as per Bangladesh Bank policy.'
                      : 'শর্ত: কেবল বৈধ ব্যাংকিং বা অনুমোদিত MFS চ্যানেলে পাঠানো প্রবাসী আয়ের ক্ষেত্রে সরকারি প্রণোদনা প্রযোজ্য।'}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
