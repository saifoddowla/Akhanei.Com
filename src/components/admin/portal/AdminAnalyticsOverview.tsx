/**
 * @license
 * Akhanei (এখানেই) — Executive Portal Analytics, Outbound Clicks & CSV Reporting
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart3,
  Download,
  MousePointerClick,
  RefreshCw,
  Tag,
  Cpu,
  Globe,
  BookOpen,
  Wrench,
  Users,
  AlertTriangle,
  Gauge,
  CheckCircle2,
  Eye,
  UserCheck,
  Gift,
  MapPin,
  Smartphone,
  MessageSquare
} from 'lucide-react';
import type { PortalAdminAnalyticsSummary } from '../../../types/portal';
import {
  getCapturedWebVitals,
  resolveGa4MeasurementId,
  resolveGscVerificationToken
} from '../../../utils/analytics';

interface AdminAnalyticsOverviewProps {
  idToken: string | null;
  language: 'bn' | 'en';
  ga4MeasurementId?: string;
  gscVerificationToken?: string;
  marketplaceSummary: {
    ordersCount: number;
    verifiedOrdersCount: number;
    totalSalesPaisa: number;
    platformCommissionPaisa: number;
    adRevenuePaisa: number;
    liveClassifiedsCount: number;
    activeRentalsCount: number;
  };
}

interface VisitorStatsData {
  totalPageVisits: number;
  uniqueVisitorsAllTime: number;
  uniqueVisitorsToday: number;
  uniqueVisitorsLast7Days: number;
  uniqueVisitorsLast30Days: number;
  totalServiceReceivers: number;
  totalRegisteredUsers: number;
  totalPhoneUsers: number;
  totalFreeOrders: number;
  totalDownloads: number;
  topPages: { viewName: string; visits: number }[];
  deviceBreakdown: { deviceType: string; count: number }[];
  districtBreakdown: { district: string; count: number }[];
  recentEvents: {
    id: string;
    visitorKey: string;
    userPhone: string | null;
    eventType: string;
    path: string;
    viewName: string;
    district: string | null;
    ipRegion: string | null;
    deviceType: string | null;
    createdAt: string;
  }[];
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [headers.map(escapeCell).join(','), ...rows.map(r => r.map(escapeCell).join(','))];
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AdminAnalyticsOverview: React.FC<AdminAnalyticsOverviewProps> = ({
  idToken,
  language,
  ga4MeasurementId,
  gscVerificationToken,
  marketplaceSummary
}) => {
  const isEn = language === 'en';
  const [summary, setSummary] = useState<PortalAdminAnalyticsSummary | null>(null);
  const [visitorStats, setVisitorStats] = useState<VisitorStatsData | null>(null);
  const [feedbackData, setFeedbackData] = useState<{
    total: number;
    helpfulCount: number;
    needsWorkCount: number;
    items: {
      id: string;
      category: string;
      rating: string;
      message: string;
      pagePath: string;
      viewName: string;
      createdAt: string;
    }[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const vitals = getCapturedWebVitals();
  const activeGa4 = resolveGa4MeasurementId(ga4MeasurementId);
  const activeGsc = resolveGscVerificationToken(gscVerificationToken);

  const loadAnalytics = useCallback(async () => {
    if (!idToken) return;
    setLoading(true);
    setError(null);
    try {
      const [portalRes, visitorRes, fbRes] = await Promise.all([
        fetch('/api/admin/portal/analytics-overview', {
          headers: { Authorization: `Bearer ${idToken}` }
        }),
        fetch('/api/admin/visitor-stats', {
          headers: { Authorization: `Bearer ${idToken}` }
        }),
        fetch('/api/admin/feedback', {
          headers: { Authorization: `Bearer ${idToken}` }
        })
      ]);
      const json = await portalRes.json().catch(() => ({}));
      if (!portalRes.ok) {
        setError(String(json?.error || 'Failed to load analytics overview.'));
      } else {
        setSummary(json as PortalAdminAnalyticsSummary);
      }
      if (visitorRes.ok) {
        const vJson = await visitorRes.json().catch(() => null);
        if (vJson) setVisitorStats(vJson as VisitorStatsData);
      }
      if (fbRes.ok) {
        const fJson = await fbRes.json().catch(() => null);
        if (fJson) setFeedbackData(fJson);
      }
    } catch {
      setError(isEn ? 'Network error loading telemetry.' : 'টেলিমেট্রি লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  }, [idToken, isEn]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExportModuleCsv = () => {
    if (!summary) return;
    downloadCsv(
      `akhanei-portal-modules-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Module', 'Label (EN)', 'Published Count', 'Total Count', 'Tracked Outbound Clicks'],
      summary.moduleDistribution.map(m => [m.module, m.labelEn, m.publishedCount, m.totalCount, m.outboundClicks])
    );
  };

  const handleExportClicksCsv = () => {
    if (!summary) return;
    downloadCsv(
      `akhanei-outbound-clicks-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Event ID', 'Event Type', 'Module', 'Slug', 'Title', 'Target URL', 'Referrer', 'Timestamp'],
      summary.recentEvents.map(ev => [
        ev.id,
        ev.eventType,
        ev.module,
        ev.itemSlug,
        ev.itemTitle,
        ev.targetUrl,
        ev.referrerPath,
        ev.createdAt
      ])
    );
  };

  const maxDistCount = Math.max(
    1,
    ...(summary?.moduleDistribution.map(m => Math.max(m.totalCount, m.outboundClicks)) || [1])
  );

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#0284C7]" />
            <span>
              {isEn
                ? 'Platform Executive Telemetry & Module Inventory'
                : 'প্ল্যাটফর্ম এক্সিকিউটিভ টেলিমেট্রি ও মডিউল পরিসংখ্যান'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            {isEn
              ? 'Real PostgreSQL database counts and verified outbound click events across all Phase 1–4 modules.'
              : 'ফেজ ১–৪ এর সকল মডিউলের প্রকৃত ডাটাবেজ সংখ্যা এবং যাচাইকৃত আউটবাউন্ড ক্লিক ডেটা।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Refresh' : 'রিফ্রেশ'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportModuleCsv}
            disabled={!summary}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-3 py-2 text-xs font-bold text-white hover:bg-[#0284C7] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? 'Export Inventory CSV' : 'ইনভেন্টরি CSV'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportClicksCsv}
            disabled={!summary}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0B2545] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isEn ? 'Export Clicks CSV' : 'ক্লিক রিপোর্ট CSV'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-[#DC2626] dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* REAL VISITOR & SERVICE RECEIVER COUNTER (PostgreSQL Live) */}
      {visitorStats && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                <Eye className="h-5 w-5 text-emerald-600" />
                <span>
                  {isEn
                    ? 'Original Visitor & Service Receiver Counter (Live Database)'
                    : 'অরিজিনাল ভিজিটর ও সেবাগ্রহীতা কাউন্টার (PostgreSQL Live)'}
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {isEn
                  ? 'Real tracked site visits, unique visitors, phone registrations, free orders, and ZIP downloads.'
                  : 'ডাটাবেজে রেকর্ডকৃত প্রকৃত ভিজিট, ইউনিক ভিজিটর, মোবাইল রেজিস্ট্রেশন, ১০০% ফ্রি অর্ডার ও ডাউনলোডের রিয়েল-টাইম হিসাব।'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  `akhanei-visitor-events-${new Date().toISOString().slice(0, 10)}.csv`,
                  ['Event ID', 'Event Type', 'View', 'Path', 'Phone', 'District', 'Region', 'Device', 'Time'],
                  visitorStats.recentEvents.map(ev => [
                    ev.id,
                    ev.eventType,
                    ev.viewName,
                    ev.path,
                    ev.userPhone || '',
                    ev.district || '',
                    ev.ipRegion || '',
                    ev.deviceType || '',
                    ev.createdAt
                  ])
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isEn ? 'Export Visitor CSV' : 'ভিজিটর রিপোর্ট CSV'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{isEn ? 'Total Page Visits' : 'মোট পেজ ভিজিট'}</span>
                <Eye className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {visitorStats.totalPageVisits.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-slate-500">
                {isEn ? 'All recorded hits' : 'সর্বমোট ভিজিট হিট'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{isEn ? 'Unique Visitors' : 'ইউনিক ভিজিটর'}</span>
                <Users className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {visitorStats.uniqueVisitorsAllTime.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                {isEn
                  ? `Today: ${visitorStats.uniqueVisitorsToday} · 7d: ${visitorStats.uniqueVisitorsLast7Days} · 30d: ${visitorStats.uniqueVisitorsLast30Days}`
                  : `আজ: ${visitorStats.uniqueVisitorsToday} · ৭দিন: ${visitorStats.uniqueVisitorsLast7Days} · ৩০দিন: ${visitorStats.uniqueVisitorsLast30Days}`}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{isEn ? 'Service Receivers' : 'মোট সেবাগ্রহীতা'}</span>
                <UserCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-1.5 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {visitorStats.totalServiceReceivers.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-slate-500">
                {isEn
                  ? `Mobile Users: ${visitorStats.totalPhoneUsers} · Members: ${visitorStats.totalRegisteredUsers}`
                  : `মোবাইল ইউজার: ${visitorStats.totalPhoneUsers} · মোট সদস্য: ${visitorStats.totalRegisteredUsers}`}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{isEn ? '100% Free Orders' : '১০০% ফ্রি অর্ডার'}</span>
                <Gift className="h-4 w-4 text-orange-600" />
              </div>
              <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {visitorStats.totalFreeOrders.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-slate-500">
                {isEn ? 'Completed free orders' : 'বিনামূল্যে সম্পন্ন অর্ডার'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                <span>{isEn ? 'Package Downloads' : 'প্যাকেজ ডাউনলোড'}</span>
                <Download className="h-4 w-4 text-blue-700" />
              </div>
              <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                {visitorStats.totalDownloads.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-slate-500">
                {isEn ? 'Verified file downloads' : 'যাচাইকৃত ফাইল ডাউনলোড'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 space-y-2">
              <h4 className="font-extrabold text-slate-900 dark:text-white">
                {isEn ? 'Top Visited Pages' : 'জনপ্রিয় পেজসমূহ'}
              </h4>
              {visitorStats.topPages.length === 0 ? (
                <p className="text-slate-500">{isEn ? 'No visit data recorded yet.' : 'কোনো ভিজিট তথ্য এখনো নেই।'}</p>
              ) : (
                <div className="space-y-1.5">
                  {visitorStats.topPages.map(p => (
                    <div key={p.viewName} className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{p.viewName}</span>
                      <span className="font-mono font-extrabold text-blue-700 dark:text-sky-400 tabular-nums">{p.visits}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 space-y-2">
              <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-700" />{' '}
                {isEn ? 'Visitors by District & Region' : 'জেলা ও অঞ্চলভিত্তিক ভিজিটর'}
              </h4>
              {visitorStats.districtBreakdown.length === 0 ? (
                <p className="text-slate-500">{isEn ? 'No district breakdown yet.' : 'জেলা ডাটা পাওয়া যায়নি।'}</p>
              ) : (
                <div className="space-y-1.5">
                  {visitorStats.districtBreakdown.map(d => (
                    <div key={d.district} className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{d.district}</span>
                      <span className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">{d.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 space-y-2">
              <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-blue-700" />{' '}
                {isEn ? 'Users by Device' : 'ডিভাইস অনুযায়ী ব্যবহারকারী'}
              </h4>
              {visitorStats.deviceBreakdown.length === 0 ? (
                <p className="text-slate-500">{isEn ? 'No device data yet.' : 'ডিভাইস ডাটা পাওয়া যায়নি।'}</p>
              ) : (
                <div className="space-y-1.5">
                  {visitorStats.deviceBreakdown.map(dev => (
                    <div key={dev.deviceType} className="flex items-center justify-between">
                      <span className="uppercase font-mono font-semibold text-slate-700 dark:text-slate-300">{dev.deviceType}</span>
                      <span className="font-mono font-extrabold text-slate-900 dark:text-white tabular-nums">{dev.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {visitorStats.recentEvents.length > 0 && (
            <div className="overflow-x-auto max-h-60 overflow-y-auto border-t border-slate-200 dark:border-slate-800 pt-3">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  <tr>
                    <th className="py-2 px-2.5">{isEn ? 'Event' : 'ইভেন্ট'}</th>
                    <th className="py-2 px-2.5">{isEn ? 'Page / Module' : 'পেজ / মডিউল'}</th>
                    <th className="py-2 px-2.5">{isEn ? 'Phone / Visitor' : 'ফোন / ভিজিটর'}</th>
                    <th className="py-2 px-2.5">{isEn ? 'Location / Region' : 'অবস্থান / অঞ্চল'}</th>
                    <th className="py-2 px-2.5">{isEn ? 'Device' : 'ডিভাইস'}</th>
                    <th className="py-2 px-2.5 text-right">{isEn ? 'Time' : 'সময়'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visitorStats.recentEvents.slice(0, 20).map(ev => (
                    <tr key={ev.id}>
                      <td className="py-1.5 px-2.5 font-mono font-bold text-blue-700 dark:text-sky-400">{ev.eventType}</td>
                      <td className="py-1.5 px-2.5 font-mono text-slate-800 dark:text-slate-200">{ev.viewName}</td>
                      <td className="py-1.5 px-2.5 font-mono text-slate-700 dark:text-slate-300">
                        {ev.userPhone || ev.visitorKey.slice(0, 12)}
                      </td>
                      <td className="py-1.5 px-2.5 text-slate-700 dark:text-slate-300">
                        {ev.district || ev.ipRegion || '—'}
                      </td>
                      <td className="py-1.5 px-2.5 font-mono text-slate-600 dark:text-slate-400">{ev.deviceType || 'web'}</td>
                      <td className="py-1.5 px-2.5 text-right font-mono text-[11px] text-slate-500">
                        {new Date(ev.createdAt).toLocaleString('en-GB')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Phase 4 & Smart Portal Live KPI Grid */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>{isEn ? 'Verified Deals' : 'ভেরিফায়েড ডিলস'}</span>
              <Tag className="h-4 w-4 text-[#0284C7]" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
              {summary.counts.dealsPublished}
              <span className="text-xs font-semibold text-slate-500">/{summary.counts.dealsTotal}</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
              {summary.counts.dealsSponsored} {isEn ? 'sponsored' : 'স্পনসরড'} · {summary.counts.dealsExpired} {isEn ? 'expired' : 'মেয়াদোত্তীর্ণ'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>{isEn ? 'AI Tools' : 'এআই টুলস'}</span>
              <Cpu className="h-4 w-4 text-[#0284C7]" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
              {summary.counts.aiToolsPublished}
              <span className="text-xs font-semibold text-slate-500">/{summary.counts.aiToolsTotal}</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {isEn ? 'Live directory listings' : 'লাইভ ডিরেক্টরি আইটেম'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>{isEn ? 'BD Services' : 'ডিজিটাল সেবা'}</span>
              <Globe className="h-4 w-4 text-[#0284C7]" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
              {summary.counts.bdServicesPublished}
              <span className="text-xs font-semibold text-slate-500">/{summary.counts.bdServicesTotal}</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {isEn ? 'Citizen guides live' : 'নাগরিক গাইড লাইভ'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>{isEn ? 'Knowledge Guides' : 'নলেজ গাইডস'}</span>
              <BookOpen className="h-4 w-4 text-[#0284C7]" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
              {summary.counts.guidesPublished}
              <span className="text-xs font-semibold text-slate-500">/{summary.counts.guidesTotal}</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {isEn ? 'Evergreen articles' : 'এভারগ্রিন আর্টিকেল'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>{isEn ? 'Smart Tools' : 'স্মার্ট টুলস'}</span>
              <Wrench className="h-4 w-4 text-[#0284C7]" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
              {summary.counts.smartToolsTotal - summary.counts.smartToolsDisabled}
              <span className="text-xs font-semibold text-slate-500">/{summary.counts.smartToolsTotal}</span>
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {summary.counts.smartToolsDisabled} {isEn ? 'disabled' : 'নিষ্ক্রিয়'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>{isEn ? 'Registered Users' : 'মোট ইউজার'}</span>
              <Users className="h-4 w-4 text-[#0284C7]" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0B2545] dark:text-white tabular-nums">
              {summary.counts.usersTotal}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#DC2626] dark:text-red-400">
              {summary.counts.usersSuspended} {isEn ? 'suspended/deactivated' : 'স্থগিত/নিষ্ক্রিয়'}
            </p>
          </div>
        </div>
      )}

      {/* Visual SVG Chart: Published Inventory vs Tracked Clicks */}
      {summary && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white">
                {isEn ? 'Portal Inventory & Outbound Clicks' : 'পোর্টাল কনটেন্ট ও আউটবাউন্ড ক্লিক গ্রাফ'}
              </h3>
              <span className="rounded bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#0284C7] dark:bg-sky-950 dark:text-sky-300">
                PostgreSQL Live
              </span>
            </div>

            <div className="space-y-3.5">
              {summary.moduleDistribution.map(mod => {
                const pubPct = Math.round((mod.publishedCount / maxDistCount) * 100);
                const clickPct = Math.round((mod.outboundClicks / maxDistCount) * 100);
                return (
                  <div key={mod.module} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800 dark:text-slate-200">
                        {isEn ? mod.labelEn : mod.labelBn}
                      </span>
                      <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        {mod.publishedCount}/{mod.totalCount} {isEn ? 'live' : 'লাইভ'} · {mod.outboundClicks}{' '}
                        {isEn ? 'clicks' : 'ক্লিক'}
                      </span>
                    </div>
                    <svg viewBox="0 0 400 18" className="w-full h-4 rounded-md overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <rect
                        x="0"
                        y="1"
                        width={Math.max(8, Math.round((pubPct / 100) * 400))}
                        height="7"
                        rx="3"
                        fill="#0284C7"
                      />
                      <rect
                        x="0"
                        y="10"
                        width={mod.outboundClicks > 0 ? Math.max(8, Math.round((clickPct / 100) * 400)) : 0}
                        height="7"
                        rx="3"
                        fill="#0B2545"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#0284C7]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0284C7]" />
                {isEn ? 'Published Items' : 'প্রকাশিত আইটেম'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0B2545] dark:text-sky-200">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0B2545] dark:bg-sky-300" />
                {isEn ? 'Tracked Clicks' : 'ট্র্যাককৃত ক্লিক'}
              </span>
            </div>
          </div>

          {/* Outbound Affiliate / Sponsored Click Telemetry Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-[#0284C7]" />
                <span>{isEn ? 'Top Clicked Outbound / Affiliate Items' : 'সর্বাধিক ক্লিককৃত আইটেম (রিয়েল ডেটা)'}</span>
              </h3>
              <span className="font-mono text-xs font-bold text-[#0284C7]">
                {summary.counts.affiliateClicksTotal} {isEn ? 'affiliate' : 'অ্যাফিলিয়েট'}
              </span>
            </div>

            {summary.topClickedItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-6 text-center text-xs text-slate-600 dark:text-slate-400">
                {isEn
                  ? 'No outbound clicks recorded yet. Real clicks appear here automatically as visitors click deals, AI tools, or BD portal links.'
                  : 'এখনও কোনো আউটবাউন্ড ক্লিক রেকর্ড হয়নি। ব্যবহারকারীরা ডিল, এআই টুল বা ডিজিটাল সেবায় ক্লিক করলে এখানে রিয়েল ডেটা দেখা যাবে।'}
              </div>
            ) : (
              <div className="overflow-x-auto max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    <tr>
                      <th className="py-2 px-2.5">{isEn ? 'Item' : 'আইটেম'}</th>
                      <th className="py-2 px-2.5">{isEn ? 'Module' : 'মডিউল'}</th>
                      <th className="py-2 px-2.5 text-right">{isEn ? 'Clicks' : 'ক্লিক'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {summary.topClickedItems.map(item => (
                      <tr key={`${item.module}:${item.itemSlug}`}>
                        <td className="py-2 px-2.5 font-bold text-slate-900 dark:text-white truncate max-w-[180px]">
                          {item.itemTitle}
                        </td>
                        <td className="py-2 px-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          {item.module}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono font-extrabold text-[#0284C7]">
                          {item.clicks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Active Rentals' : 'সক্রিয় ভাড়া বিজ্ঞাপন'}
                </span>
                <p className="text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {marketplaceSummary.activeRentalsCount}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-3">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Verified Orders' : 'যাচাইকৃত অর্ডার'}
                </span>
                <p className="text-base font-extrabold text-[#0B2545] dark:text-white tabular-nums">
                  {marketplaceSummary.verifiedOrdersCount}/{marketplaceSummary.ordersCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Core Web Vitals & Analytics Readiness (Real Session Telemetry) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
            <Gauge className="h-4 w-4 text-[#0284C7]" />
            <span>{isEn ? 'Core Web Vitals & Analytics Readiness' : 'কোর ওয়েব ভাইটালস ও অ্যানালিটিক্স প্রস্তুতি'}</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                activeGa4
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {activeGa4 && <CheckCircle2 className="h-3 w-3" />}
              GA4: {activeGa4 || (isEn ? 'Not Configured' : 'সেট করা নেই')}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                activeGsc
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {activeGsc && <CheckCircle2 className="h-3 w-3" />}
              Search Console: {activeGsc ? (isEn ? 'Token Active' : 'টোকেন সক্রিয়') : isEn ? 'Not Configured' : 'সেট করা নেই'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">TTFB</span>
            <p className="mt-1 font-mono text-base font-extrabold text-[#0B2545] dark:text-white">
              {vitals.ttfbMs !== null ? `${vitals.ttfbMs} ms` : '—'}
            </p>
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              {vitals.ttfbMs !== null && vitals.ttfbMs <= 800 ? 'Good (<800ms)' : 'Live Session'}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">DOM Interactive</span>
            <p className="mt-1 font-mono text-base font-extrabold text-[#0B2545] dark:text-white">
              {vitals.domInteractiveMs !== null ? `${vitals.domInteractiveMs} ms` : '—'}
            </p>
            <span className="text-[10px] font-semibold text-slate-500">Navigation Timing</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">LCP</span>
            <p className="mt-1 font-mono text-base font-extrabold text-[#0B2545] dark:text-white">
              {vitals.lcpMs !== null ? `${vitals.lcpMs} ms` : 'Pending'}
            </p>
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              {vitals.lcpMs !== null && vitals.lcpMs <= 2500 ? 'Good (<=2.5s)' : 'Observer'}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">CLS</span>
            <p className="mt-1 font-mono text-base font-extrabold text-[#0B2545] dark:text-white">
              {vitals.cls !== null ? vitals.cls.toFixed(3) : '0.000'}
            </p>
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              {(vitals.cls ?? 0) <= 0.1 ? 'Good (<=0.1)' : 'Monitor'}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">INP</span>
            <p className="mt-1 font-mono text-base font-extrabold text-[#0B2545] dark:text-white">
              {vitals.inpMs !== null ? `${vitals.inpMs} ms` : 'Pending'}
            </p>
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              {vitals.inpMs !== null && vitals.inpMs <= 200 ? 'Good (<=200ms)' : 'Interaction'}
            </span>
          </div>
        </div>
      </div>

      {/* Privacy-Safe Anonymized User Feedback Inbox */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#0284C7]" />
            <span>{isEn ? 'Anonymized User Feedback Inbox' : 'ব্যবহারকারীদের বেনামী মতামত ও বাগ রিপোর্ট'}</span>
          </h3>
          {feedbackData && (
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="text-emerald-700 dark:text-emerald-400">
                {isEn ? `Helpful: ${feedbackData.helpfulCount}` : `সন্তুষ্ট: ${feedbackData.helpfulCount}`}
              </span>
              <span className="text-amber-700 dark:text-amber-400">
                {isEn ? `Needs Work: ${feedbackData.needsWorkCount}` : `উন্নতি প্রয়োজন: ${feedbackData.needsWorkCount}`}
              </span>
            </div>
          )}
        </div>

        {!feedbackData || feedbackData.items.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isEn
              ? 'No anonymized feedback submitted yet. Submissions from the Footer Feedback form appear here without personal PII.'
              : 'এখনও কোনো মতামত জমা পড়েনি। ফুটার থেকে ব্যবহারকারীরা মতামত বা সমস্যার কথা জানালে এখানে দেখা যাবে।'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
            {feedbackData.items.map(fb => (
              <div key={fb.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        fb.rating === 'helpful'
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {fb.rating}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#0284C7]">{fb.category}</span>
                    <span className="font-mono text-[11px] text-slate-500">{fb.pagePath}</span>
                  </div>
                  <p className="text-slate-800 dark:text-slate-200">{fb.message}</p>
                </div>
                <span className="font-mono text-[10px] text-slate-500 shrink-0">
                  {new Date(fb.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
