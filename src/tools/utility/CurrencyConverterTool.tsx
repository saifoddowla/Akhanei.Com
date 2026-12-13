/**
 * @license
 * Akhanei (এখানেই) — Genuine Currency Converter (Live Proxy or Honest Manual Mode)
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeftRight, AlertCircle, CheckCircle2, RefreshCw, Info } from 'lucide-react';

interface CurrencyOption {
  code: string;
  nameEn: string;
  nameBn: string;
  symbol: string;
}

const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'BDT', nameEn: 'Bangladeshi Taka', nameBn: 'বাংলাদেশি টাকা', symbol: '৳' },
  { code: 'USD', nameEn: 'US Dollar', nameBn: 'মার্কিন ডলার', symbol: '$' },
  { code: 'EUR', nameEn: 'Euro', nameBn: 'ইউরো', symbol: '€' },
  { code: 'GBP', nameEn: 'British Pound', nameBn: 'ব্রিটিশ পাউন্ড', symbol: '£' },
  { code: 'SAR', nameEn: 'Saudi Riyal', nameBn: 'সৌদি রিয়াল', symbol: '﷼' },
  { code: 'AED', nameEn: 'UAE Dirham', nameBn: 'ইউএই দিরহাম', symbol: 'د.إ' },
  { code: 'MYR', nameEn: 'Malaysian Ringgit', nameBn: 'মালয়েশিয়ান রিঙ্গিত', symbol: 'RM' },
  { code: 'SGD', nameEn: 'Singapore Dollar', nameBn: 'সিঙ্গাপুর ডলার', symbol: 'S$' },
  { code: 'INR', nameEn: 'Indian Rupee', nameBn: 'ভারতীয় রুপি', symbol: '₹' },
  { code: 'CAD', nameEn: 'Canadian Dollar', nameBn: 'কানাডিয়ান ডলার', symbol: 'C$' },
  { code: 'AUD', nameEn: 'Australian Dollar', nameBn: 'অস্ট্রেলিয়ান ডলার', symbol: 'A$' },
  { code: 'JPY', nameEn: 'Japanese Yen', nameBn: 'জাপানি ইয়েন', symbol: '¥' },
  { code: 'KWD', nameEn: 'Kuwaiti Dinar', nameBn: 'কুয়েতি দিনার', symbol: 'KD' },
  { code: 'QAR', nameEn: 'Qatari Riyal', nameBn: 'কাতারি রিয়াল', symbol: 'QR' },
  { code: 'OMR', nameEn: 'Omani Rial', nameBn: 'ওমানি রিয়াল', symbol: 'RO' },
  { code: 'CNY', nameEn: 'Chinese Yuan', nameBn: 'চীনা ইউয়ান', symbol: '¥' }
];

interface ApiRatesPayload {
  configured: boolean;
  source?: string;
  base?: string;
  lastUpdatedUtc?: string;
  fetchedAt?: string;
  rates?: Record<string, number> | null;
  message?: string;
  error?: string;
}

export const CurrencyConverterTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';

  const [amountInput, setAmountInput] = useState<string>('100');
  const [fromCode, setFromCode] = useState<string>('USD');
  const [toCode, setToCode] = useState<string>('BDT');
  const [manualRateInput, setManualRateInput] = useState<string>('');
  const [useManualOverride, setUseManualOverride] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [apiState, setApiState] = useState<ApiRatesPayload | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchRates = useCallback(async (base: string) => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(`/api/currency/rates?base=${encodeURIComponent(base)}`);
      const data: ApiRatesPayload = await res.json();
      setApiState(data);
      if (!res.ok && data.error) {
        setFetchError(data.error);
      }
    } catch {
      setApiState({ configured: false });
      setFetchError(
        isEn
          ? 'Could not reach currency endpoint. Manual rate mode remains active.'
          : 'কারেন্সি API-এর সাথে সংযোগ পাওয়া যায়নি; ম্যানুয়াল রেট মোড চালু রয়েছে।'
      );
    } finally {
      setLoading(false);
    }
  }, [isEn]);

  useEffect(() => {
    fetchRates(fromCode);
  }, [fromCode, fetchRates]);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
    if (manualRateInput) {
      const parsed = Number(manualRateInput);
      if (Number.isFinite(parsed) && parsed > 0) {
        setManualRateInput((1 / parsed).toFixed(6).replace(/\.?0+$/, ''));
      }
    }
  };

  const liveRate = useMemo(() => {
    if (!apiState?.configured || !apiState.rates) return null;
    if (fromCode === toCode) return 1;
    const candidate = apiState.rates[toCode];
    return typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0 ? candidate : null;
  }, [apiState, fromCode, toCode]);

  const isLiveMode = Boolean(liveRate !== null && !useManualOverride);
  const manualRate = Number(manualRateInput);
  const activeRate =
    fromCode === toCode
      ? 1
      : isLiveMode
      ? liveRate!
      : Number.isFinite(manualRate) && manualRate > 0
      ? manualRate
      : null;

  const amount = Math.max(0, Number(amountInput) || 0);
  const converted = activeRate !== null ? amount * activeRate : null;

  const formatNum = (val: number, decimals = 2) =>
    new Intl.NumberFormat(isEn ? 'en-US' : 'bn-BD', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(val);

  const fromMeta = CURRENCY_OPTIONS.find(c => c.code === fromCode);
  const toMeta = CURRENCY_OPTIONS.find(c => c.code === toCode);

  return (
    <div className="space-y-6">
      {/* Status Banner: Live API vs Honest Manual Notice */}
      {apiState?.configured && liveRate !== null ? (
        <div className="rounded-xl border border-emerald-300/70 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-extrabold">
                {isEn
                  ? `Live Exchange Rate Source: ${apiState.source || 'Configured FX API'}`
                  : `লাইভ বিনিময় হারের উৎস: ${apiState.source || 'Configured FX API'}`}
              </p>
              <p className="text-[11px] opacity-90">
                {isEn ? 'Last Updated: ' : 'সর্বশেষ হালনাগাদ: '}
                {apiState.lastUpdatedUtc || apiState.fetchedAt || 'Just now'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUseManualOverride(prev => !prev)}
              className="rounded-lg border border-emerald-600/40 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:bg-slate-900 dark:text-emerald-300"
            >
              {useManualOverride
                ? isEn ? 'Use Live Rate' : 'লাইভ রেট ব্যবহার করুন'
                : isEn ? 'Enter Custom Rate' : 'ম্যানুয়াল রেট দিন'}
            </button>
            <button
              type="button"
              onClick={() => fetchRates(fromCode)}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Refresh' : 'রিফ্রেশ'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-300/80 bg-amber-50/80 px-4 py-3.5 text-xs text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-100 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-extrabold">
              {isEn
                ? 'Live Exchange-Rate API Not Configured — Manual Rate Mode Active'
                : 'লাইভ এক্সচেঞ্জ-রেট API কনফিগার করা নেই — ম্যানুয়াল রেট মোড চালু'}
            </p>
            <p className="leading-relaxed opacity-95">
              {fetchError ||
                (isEn
                  ? 'To guarantee accuracy, Akhanei.Com never fabricates or guesses exchange rates. Enter your bank or market rate manually below (or ask the site admin to configure EXCHANGE_RATE_API_KEY / EXCHANGE_RATE_API_URL on the server).'
                  : 'নির্ভুলতা নিশ্চিত করতে Akhanei.Com কখনোই অনুমানকৃত বা বানানো রেট দেখায় না। নিচে আপনার ব্যাংক বা বাজারের প্রকৃত বিনিময় হার লিখে মুহূর্তেই হিসাব করুন।')}
            </p>
          </div>
        </div>
      )}

      {/* Main Converter Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div>
            <label htmlFor="fx-amount" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Amount to Convert' : 'রূপান্তরের পরিমাণ'}
            </label>
            <input
              id="fx-amount"
              type="number"
              min="0"
              step="any"
              value={amountInput}
              onChange={e => setAmountInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-extrabold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div>
              <label htmlFor="fx-from" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'From Currency' : 'যে মুদ্রা থেকে'}
              </label>
              <select
                id="fx-from"
                value={fromCode}
                onChange={e => setFromCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {CURRENCY_OPTIONS.map(opt => (
                  <option key={opt.code} value={opt.code}>
                    {opt.code} — {isEn ? opt.nameEn : opt.nameBn}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSwap}
              aria-label={isEn ? 'Swap currencies' : 'মুদ্রা অদলবদল করুন'}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-[#0B2545] hover:border-[#0284C7] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <div>
              <label htmlFor="fx-to" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn ? 'To Currency' : 'যে মুদ্রায়'}
              </label>
              <select
                id="fx-to"
                value={toCode}
                onChange={e => setToCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {CURRENCY_OPTIONS.map(opt => (
                  <option key={opt.code} value={opt.code}>
                    {opt.code} — {isEn ? opt.nameEn : opt.nameBn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(!isLiveMode || useManualOverride) && fromCode !== toCode && (
            <div>
              <label htmlFor="fx-manual-rate" className="block text-xs font-extrabold text-[#0B2545] dark:text-white mb-1.5">
                {isEn
                  ? `Manual Exchange Rate (1 ${fromCode} in ${toCode})`
                  : `ম্যানুয়াল বিনিময় হার (১ ${fromCode} = কত ${toCode})`}
              </label>
              <input
                id="fx-manual-rate"
                type="number"
                min="0"
                step="any"
                value={manualRateInput}
                onChange={e => setManualRateInput(e.target.value)}
                placeholder={isEn ? `Enter exact ${fromCode} → ${toCode} rate` : `সঠিক ${fromCode} → ${toCode} রেট লিখুন`}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              />
            </div>
          )}

          {/* Quick Popular Bangladesh Pairs */}
          <div className="pt-1">
            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
              {isEn ? 'Quick Pairs:' : 'দ্রুত পেয়ার:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                ['USD', 'BDT'],
                ['SAR', 'BDT'],
                ['AED', 'BDT'],
                ['MYR', 'BDT'],
                ['GBP', 'BDT'],
                ['EUR', 'BDT'],
                ['BDT', 'USD']
              ].map(([f, tCode]) => (
                <button
                  key={`${f}-${tCode}`}
                  type="button"
                  onClick={() => {
                    setFromCode(f);
                    setToCode(tCode);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    fromCode === f && toCode === tCode
                      ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {f} → {tCode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'Conversion Result' : 'রূপান্তর ফলাফল'}
            </h2>

            {converted === null || activeRate === null ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {isEn
                  ? `Enter a valid manual rate for 1 ${fromCode} = ? ${toCode} to compute the converted amount.`
                  : `রূপান্তরিত ফলাফল দেখতে ১ ${fromCode} = ? ${toCode} ঘরে একটি বৈধ বিনিময় হার লিখুন।`}
              </div>
            ) : (
              <>
                <div className="rounded-xl border border-[#0284C7]/30 bg-white p-5 dark:border-sky-700/50 dark:bg-slate-900 space-y-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatNum(amount, 2)} {fromCode} ({isEn ? fromMeta?.nameEn : fromMeta?.nameBn}) =
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                    {toMeta?.symbol} {formatNum(converted, 2)} <span className="text-base text-[#0284C7]">{toCode}</span>
                  </p>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                    1 {fromCode} = {formatNum(activeRate, 4)} {toCode} · 1 {toCode} = {formatNum(1 / activeRate, 6)} {fromCode}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-xs font-extrabold text-[#0B2545] dark:text-white mb-2">
                    {isEn ? 'Quick Reference Table' : 'দ্রুত তুলনা তালিকা'}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                    {[1, 10, 100, 1000].map(u => (
                      <div
                        key={u}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 dark:bg-slate-800/70"
                      >
                        <span className="font-bold text-slate-600 dark:text-slate-300">
                          {formatNum(u, 0)} {fromCode}
                        </span>
                        <span className="font-extrabold text-[#0B2545] dark:text-white">
                          {formatNum(u * activeRate, 2)} {toCode}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 flex items-start gap-2">
                  <Info className="h-3.5 w-3.5 text-[#0284C7] shrink-0 mt-0.5" />
                  <span>
                    {isLiveMode
                      ? isEn
                        ? `Source: ${apiState?.source}. Updated: ${apiState?.lastUpdatedUtc || apiState?.fetchedAt}. Actual bank counter or remittance rates may differ slightly.`
                        : `তথ্যসূত্র: ${apiState?.source}। সময়: ${apiState?.lastUpdatedUtc || apiState?.fetchedAt}। ব্যাংকের কাউন্টার রেট সামান্য ভিন্ন হতে পারে।`
                      : isEn
                      ? 'Calculated strictly from your manually entered exchange rate.'
                      : 'সম্পূর্ণভাবে আপনার দেওয়া ম্যানুয়াল বিনিময় হার অনুযায়ী হিসাব করা হয়েছে।'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
