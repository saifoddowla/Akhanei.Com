/**
 * @license
 * Akhanei.Com — Weekly Education News & Education Job Circulars (10 + 10 = 20 Unique Posts)
 * Automated Weekly Publishing Schedule: Every Friday 06:00 AM (Asia/Dhaka)
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EducationJobPost, ScheduledJobRunInfo } from '../../types';
import { resolveMediaUrl, handleMediaError, normalizeExternalUrl } from '../../utils/media';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { ShareContentButton } from '../common/ShareContentButton';
import { SponsoredAdSlot } from '../advertising/SponsoredAdSlot';
import {
  Briefcase,
  Newspaper,
  Calendar,
  MapPin,
  Search,
  ExternalLink,
  Clock,
  GraduationCap,
  CheckCircle2,
  Building2,
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface EducationScheduleSummary {
  currentWeekKey: string;
  nextFriday6AmBdtIso: string;
  timezone: string;
  cronLabelBn: string;
  totalNews: number;
  totalJobs: number;
  recentRuns: ScheduledJobRunInfo[];
}

export const EducationJobsModule: React.FC = () => {
  const { language, selectedListingSlug, setCurrentView } = useApp();
  const isEn = language === 'en';

  const [posts, setPosts] = useState<EducationJobPost[]>([]);
  const [schedule, setSchedule] = useState<EducationScheduleSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<'all' | 'education_news' | 'job_circular'>('all');
  const [query, setQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<EducationJobPost | null>(null);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/education-jobs?limit=80');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.posts)) {
          setPosts(data.posts as EducationJobPost[]);
        }
        if (data.schedule) {
          setSchedule(data.schedule as EducationScheduleSummary);
        }
      }
    } catch {
      // ignore network error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (!selectedListingSlug || posts.length === 0) return;
    const match = posts.find(p => p.slug === selectedListingSlug || p.id === selectedListingSlug);
    if (match) {
      setSelectedPost(match);
    }
  }, [selectedListingSlug, posts]);

  const counts = useMemo(() => {
    const newsCount = posts.filter(p => p.postType === 'education_news').length;
    const jobCount = posts.filter(p => p.postType === 'job_circular').length;
    return { total: posts.length, newsCount, jobCount };
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(p => {
      if (activeType !== 'all' && p.postType !== activeType) return false;
      if (!q) return true;
      return (
        p.titleBn.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.summaryBn.toLowerCase().includes(q) ||
        (p.summaryEn || '').toLowerCase().includes(q) ||
        p.organizationBn.toLowerCase().includes(q) ||
        p.organizationEn.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q)
      );
    });
  }, [posts, activeType, query]);

  const openDetailModal = (post: EducationJobPost) => {
    setSelectedPost(post);
    setCurrentView('education_jobs', { slug: post.slug || post.id });
  };

  const closeDetailModal = () => {
    setSelectedPost(null);
    setCurrentView('education_jobs', { slug: null });
  };

  const formatDate = (iso?: string | null) => {
    if (!iso) return isEn ? 'See circular' : 'বিজ্ঞপ্তি দেখুন';
    try {
      return new Date(iso).toLocaleDateString(isEn ? 'en-US' : 'bn-BD', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-8 space-y-6">
      {/* Header & Friday 06:00 AM Automation Schedule Banner */}
      <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-[#0B2545] via-[#0F2F57] to-[#0284C7] p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-1 text-xs font-extrabold text-sky-100 border border-white/20">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {isEn
                  ? 'Weekly Education Portal · 100% Free Access on Akhanei.Com'
                  : 'সাপ্তাহিক শিক্ষা সংবাদ ও চাকরি বুলেটিন · ১০০% ফ্রি সেবা — Akhanei.Com'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
              {isEn
                ? 'Weekly Important Education News & Teaching Job Circulars (10 + 10)'
                : 'এই সপ্তাহের উল্লেখযোগ্য ১০টি শিক্ষা খবর + ১০টি শিক্ষা রিলেটেড চাকরির বিজ্ঞাপন'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
              {isEn
                ? 'Every Friday at 06:00 AM (Asia/Dhaka), 10 unique Education News updates and 10 Education-related Job Circulars are automatically published with zero duplicate posts.'
                : 'প্রতি সপ্তাহের প্রতি শুক্রবার সকাল ৬:০০ টায় (Asia/Dhaka) স্বয়ংক্রিয়ভাবে ১০টি ইউনিক গুরুত্বপূর্ণ শিক্ষা খবর এবং ১০টি শিক্ষা বিষয়ক চাকরির বিজ্ঞাপন (মোট ২০টি) প্রকাশিত হয়।'}
            </p>
          </div>

          <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm p-4 space-y-2 min-w-[260px] shrink-0">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                {isEn
                  ? 'Every Friday 06:00 AM (Asia/Dhaka)'
                  : schedule?.cronLabelBn || 'প্রতি শুক্রবার সকাল ০৬:০০ (Asia/Dhaka)'}
              </span>
            </div>
            <div className="text-xs text-sky-100 space-y-1 tabular-nums">
              <p>
                {isEn ? 'Next Auto Publish:' : 'পরবর্তী অটো প্রকাশ:'}{' '}
                <strong className="text-white">
                  {schedule?.nextFriday6AmBdtIso
                    ? new Date(schedule.nextFriday6AmBdtIso).toLocaleString(isEn ? 'en-US' : 'bn-BD', {
                        timeZone: 'Asia/Dhaka',
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })
                    : isEn
                    ? 'Friday 06:00 AM'
                    : 'শুক্রবার ০৬:০০ AM'}
                </strong>
              </p>
              <p>
                {isEn ? 'Available Posts:' : 'প্রকাশিত মোট পোস্ট:'}{' '}
                <strong className="text-white">{counts.total}</strong> ({counts.newsCount}{' '}
                {isEn ? 'News' : 'খবর'} + {counts.jobCount} {isEn ? 'Jobs' : 'চাকরি'})
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveType('all')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap ${
              activeType === 'all'
                ? 'bg-[#0B2545] text-white dark:bg-sky-600'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>
              {isEn ? 'All Posts' : 'সব পোস্ট'} ({counts.total})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveType('education_news')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap ${
              activeType === 'education_news'
                ? 'bg-[#0284C7] text-white'
                : 'bg-sky-50 text-sky-900 border border-sky-200 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800'
            }`}
          >
            <Newspaper className="h-3.5 w-3.5" />
            <span>
              {isEn ? 'Education News' : 'শিক্ষা খবর'} ({counts.newsCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveType('job_circular')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap ${
              activeType === 'job_circular'
                ? 'bg-emerald-700 text-white'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>
              {isEn ? 'Education Job Circulars' : 'শিক্ষা চাকরির বিজ্ঞাপন'} ({counts.jobCount})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 w-full md:w-80">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={isEn ? 'Search NTRCA, BCS, PSC, University...' : 'প্রতিষ্ঠান, বিষয়, জেলা বা পদ খুঁজুন...'}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={fetchPosts}
            title={isEn ? 'Refresh posts' : 'রিফ্রেশ করুন'}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Sponsored Education & Jobs Placement */}
      <SponsoredAdSlot placementId="slot_jobs_education_banner" variant="banner" />

      {/* Posts Grid */}
      {loading && posts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {isEn ? 'Loading weekly education news & job circulars...' : 'সাপ্তাহিক শিক্ষা খবর ও চাকরির বিজ্ঞাপন লোড হচ্ছে...'}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-2 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {isEn ? 'No matching posts found.' : 'আপনার অনুসন্ধানে কোনো পোস্ট পাওয়া যায়নি।'}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveType('all');
              setQuery('');
            }}
            className="rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-bold text-white"
          >
            {isEn ? 'Show All Posts' : 'সব পোস্ট দেখুন'}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredPosts.map((post, idx) => {
            const isJob = post.postType === 'job_circular';
            const title = isEn ? post.titleEn || post.titleBn : post.titleBn;
            const summary = isEn ? post.summaryEn || post.summaryBn : post.summaryBn;
            const serialNumber = String(idx + 1).padStart(2, '0');
            return (
              <article
                key={post.id}
                onClick={() => openDetailModal(post)}
                className="cursor-pointer group flex flex-col sm:flex-row rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-lg hover:border-[#0284C7] transition-all dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative aspect-[16/9] sm:aspect-auto sm:w-64 sm:shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={resolveMediaUrl(post.imageUrl)}
                    alt={title}
                    width={480}
                    height={270}
                    referrerPolicy="no-referrer"
                    onError={handleMediaError}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center justify-center rounded-lg bg-[#0B2545]/90 px-2.5 py-1 font-mono text-xs font-extrabold text-amber-300 shadow">
                    #{serialNumber}
                  </span>
                  <span
                    className={`absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-white shadow ${
                      isJob ? 'bg-emerald-700' : 'bg-[#0284C7]'
                    }`}
                  >
                    {isJob ? <Briefcase className="h-3 w-3" /> : <Newspaper className="h-3 w-3" />}
                    <span>{isJob ? (isEn ? 'Job Circular' : 'চাকরির বিজ্ঞাপন') : isEn ? 'Education News' : 'শিক্ষা খবর'}</span>
                  </span>
                  <span className="absolute top-2.5 right-2.5 rounded-lg bg-slate-950/80 px-2 py-0.5 text-[11px] font-bold text-white">
                    {post.weekKey}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="p-4 sm:p-5 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 text-[#0284C7] dark:text-sky-400">
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span>{isEn ? post.organizationEn || post.organizationBn : post.organizationBn}</span>
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0 text-orange-600" />
                        <span>{post.district}</span>
                      </span>
                      {post.vacancyCount && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-700 dark:text-emerald-400">{post.vacancyCount}</span>
                        </>
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-extrabold text-[#0B2545] dark:text-white leading-snug group-hover:text-[#0284C7] transition-colors">
                      {title}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {summary}
                    </p>
                  </div>

                  <div className="px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/40">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#0284C7] shrink-0" />
                      <span>
                        {isJob
                          ? `${isEn ? 'Deadline:' : 'আবেদনের শেষ:'} ${formatDate(post.deadline)}`
                          : `${post.category}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                      <span className="text-xs font-extrabold text-[#0284C7] dark:text-sky-400">
                        {isEn ? 'Read Details →' : 'বিস্তারিত পড়ুন →'}
                      </span>
                      <ShareContentButton
                        compact
                        title={title}
                        path={`/education-jobs/${encodeURIComponent(post.slug)}/`}
                        imageUrl={post.imageUrl}
                        description={summary}
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      <ResponsiveModal
        isOpen={Boolean(selectedPost)}
        onClose={closeDetailModal}
        maxWidthClass="max-w-2xl"
        badge={
          selectedPost && (
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-extrabold text-white ${
                selectedPost.postType === 'job_circular' ? 'bg-emerald-700' : 'bg-[#0284C7]'
              }`}
            >
              {selectedPost.postType === 'job_circular'
                ? isEn
                  ? 'Education Job Circular'
                  : 'শিক্ষা চাকরির বিজ্ঞাপন'
                : isEn
                ? 'Education News'
                : 'শিক্ষা খবর'}
            </span>
          )
        }
        title={selectedPost ? (isEn ? selectedPost.titleEn || selectedPost.titleBn : selectedPost.titleBn) : ''}
      >
        {selectedPost && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 max-h-60">
              <img
                src={resolveMediaUrl(selectedPost.imageUrl)}
                alt={isEn ? selectedPost.titleEn || selectedPost.titleBn : selectedPost.titleBn}
                referrerPolicy="no-referrer"
                onError={handleMediaError}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-slate-800/60">
              <div>
                <span className="font-bold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Organization / Source:' : 'প্রতিষ্ঠান / সূত্র:'}
                </span>
                <p className="font-extrabold text-slate-900 dark:text-white">
                  {isEn ? selectedPost.organizationEn || selectedPost.organizationBn : selectedPost.organizationBn}
                </p>
              </div>
              <div>
                <span className="font-bold text-slate-500 dark:text-slate-400">
                  {isEn ? 'Location / Category:' : 'এলাকা ও ক্যাটাগরি:'}
                </span>
                <p className="font-extrabold text-slate-900 dark:text-white">
                  {selectedPost.district} · {selectedPost.category}
                </p>
              </div>
              {selectedPost.deadline && (
                <div>
                  <span className="font-bold text-slate-500 dark:text-slate-400">
                    {isEn ? 'Deadline:' : 'আবেদনের শেষ তারিখ:'}
                  </span>
                  <p className="font-extrabold text-[#DC2626] dark:text-red-400">
                    {formatDate(selectedPost.deadline)}
                  </p>
                </div>
              )}
              {(selectedPost.salaryScale || selectedPost.vacancyCount) && (
                <div>
                  <span className="font-bold text-slate-500 dark:text-slate-400">
                    {isEn ? 'Grade / Vacancies:' : 'বেতন স্কেল / শূন্যপদ:'}
                  </span>
                  <p className="font-extrabold text-emerald-700 dark:text-emerald-400">
                    {[selectedPost.salaryScale, selectedPost.vacancyCount].filter(Boolean).join(' · ')}
                  </p>
                </div>
              )}
            </div>

            {(selectedPost.eligibilityBn || selectedPost.eligibilityEn) && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs dark:border-sky-800 dark:bg-sky-950/30 space-y-1">
                <p className="font-extrabold text-[#0B2545] dark:text-sky-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0284C7]" />
                  <span>{isEn ? 'Eligibility & Requirements' : 'যোগ্যতা ও প্রয়োজনীয় তথ্য'}</span>
                </p>
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                  {isEn ? selectedPost.eligibilityEn || selectedPost.eligibilityBn : selectedPost.eligibilityBn}
                </p>
              </div>
            )}

            <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {isEn ? selectedPost.detailsEn || selectedPost.detailsBn : selectedPost.detailsBn}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                {selectedPost.applyUrl && (
                  <a
                    href={normalizeExternalUrl(selectedPost.applyUrl) || 'https://akhanei.com'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 transition-colors"
                  >
                    <span>
                      {selectedPost.postType === 'job_circular'
                        ? isEn
                          ? 'Official Application Portal'
                          : 'অফিসিয়াল পোর্টাল / আবেদন লিংক'
                        : isEn
                        ? 'Official Notice Source'
                        : 'অফিসিয়াল নোটিশ সূত্র'}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <ShareContentButton
                title={isEn ? selectedPost.titleEn || selectedPost.titleBn : selectedPost.titleBn}
                path={`/education-jobs/${encodeURIComponent(selectedPost.slug)}/`}
                imageUrl={selectedPost.imageUrl}
                description={isEn ? selectedPost.summaryEn || selectedPost.summaryBn : selectedPost.summaryBn}
              />
            </div>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
};
