/**
 * @license
 * Akhanei (এখানেই) — Master Super Admin & Staff Management Console (Left Vertical Sidebar + Visual Analytics)
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BackupValidationResult, UserRole } from '../../types';
import { resolveMediaUrl, handleMediaError, BRAND_LOGO_IMAGE, BRAND_LOGO_ICON } from '../../utils/media';
import { downloadWatermarkedImage } from '../../utils/watermarkedDownload';
import { TutorAdminPanel } from '../../tutor-connect/components/TutorAdminPanel';
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  Percent,
  BookOpen,
  Download,
  RotateCcw,
  AlertTriangle,
  Settings,
  Layers,
  FileCheck,
  MessageSquare,
  Phone,
  Mail,
  Lock,
  BarChart3,
  Archive,
  CheckCircle2,
  XCircle,
  Search,
  ToggleLeft,
  ToggleRight,
  Building2,
  Calendar,
  SearchCheck,
  FolderTree,
  Image as ImageIcon,
  RefreshCw,
  Plus,
  Trash2,
  Star,
  HelpCircle,
  Ban,
  CreditCard,
  History,
  Server,
  GraduationCap,
  Tag,
  Cpu,
  Globe,
  Wrench,
  ArrowLeft,
  Briefcase,
  Newspaper,
  MapPin,
  LocateFixed,
  Gift
} from 'lucide-react';
import { AdminShell, AdminNavItem } from './AdminShell';
import { AdminAnalyticsOverview } from './portal/AdminAnalyticsOverview';
import { AdminDealsManager } from './portal/AdminDealsManager';
import { AdminAiToolsManager } from './portal/AdminAiToolsManager';
import { AdminBdServicesManager } from './portal/AdminBdServicesManager';
import { AdminGuidesManager } from './portal/AdminGuidesManager';
import { AdminSmartToolsManager } from './portal/AdminSmartToolsManager';
import { AdminSeoManager } from './portal/AdminSeoManager';
import type { AccountStatus, EducationJobPost, PaymentMethod } from '../../types';

const ASSIGNABLE_ROLES: UserRole[] = [
  'super_admin',
  'admin',
  'editor',
  'content_manager',
  'analyst',
  'section_admin_tutor',
  'operations_manager',
  'finance_manager',
  'vendor_manager',
  'advertisement_manager',
  'kyc_verification_officer',
  'customer_support',
  'content_moderator',
  'tutor',
  'guardian',
  'teacher',
  'student',
  'approved_vendor',
  'affiliate_marketer',
  'reseller',
  'advertiser',
  'classified_seller',
  'customer'
];

interface AdminDashboardProps {
  isMasterRoot?: boolean;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ isMasterRoot = false }) => {
  const {
    currentUser,
    idToken,
    isStaffMember,
    setIsStaffLoginModalOpen,
    allUsers,
    orders,
    products,
    ledgerEntries,
    commissionRules,
    updateCommissionRule,
    classifiedAds,
    moderateClassifiedAd,
    toggleClassifiedPublish,
    deleteClassifiedAd,
    rentals,
    toggleRentalPublish,
    moderateRentalAd,
    deleteRentalAd,
    rentalInquiries,
    lostFoundAnnouncements,
    moderateLostFound,
    toggleLostFoundFeatured,
    markLostFoundRecovered,
    deleteLostFound,
    dynamicCategories,
    addDynamicCategory,
    updateDynamicCategory,
    deleteDynamicCategory,
    mergeDynamicCategories,
    directoryListings,
    updateDirectoryBusiness,
    mediaAssets,
    refreshAdminMedia,
    searchHistory,
    setIsSearchHistoryModalOpen,
    kycDocs,
    moderateKYC,
    adPlacements,
    updateAdPlacement,
    adBookings,
    moderateAdBooking,
    createAdminManualAdBooking,
    deleteAdminAdBooking,
    withdrawals,
    moderateWithdrawal,
    paymentTransactions,
    moderatePaymentTransaction,
    refundRequests,
    moderateRefundRequest,
    userRoleAssignments,
    updateUserRoles,
    auditLogs,
    gatewayStatus,
    homepageSections,
    toggleHomepageSection,
    systemSettings,
    updateSystemSettings,
    backups,
    createCompleteBackup,
    validateBackupSnapshot,
    restoreFromBackup,
    downloadFullSiteBackup,
    categoryFinancials,
    buyerInquiries,
    language,
    setLanguage,
    isDarkMode,
    toggleDarkMode,
    setCurrentView,
    logout,
    showNotification,
    seoConfigs,
    updateSeoConfig,
    updateSeoTelemetrySettings,
    updateUserAccountStatus
  } = useApp();
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'portal_deals'
    | 'portal_ai_tools'
    | 'portal_bd_services'
    | 'portal_guides'
    | 'portal_smart_tools'
    | 'portal_seo'
    | 'education_jobs_mgr'
    | 'phone_tracker'
    | 'inquiries'
    | 'search_history'
    | 'payments_refunds'
    | 'moderation'
    | 'lost_found_mod'
    | 'tutor_connect'
    | 'categories_mgr'
    | 'media_mgr'
    | 'commission'
    | 'ledger'
    | 'staff_rbac'
    | 'audit_logs'
    | 'cms'
    | 'backup_restore'
    | 'settings'
  >('overview');

  const [selectedHistoryDate, setSelectedHistoryDate] = useState<string>('all');
  const [lfFilter, setLfFilter] = useState<'all' | 'pending' | 'needs_info' | 'published' | 'recovery_completed'>('all');
  const [lfModNotes, setLfModNotes] = useState<Record<string, string>>({});
  const [adminConfirmDel, setAdminConfirmDel] = useState<string | null>(null);
  const [catTypeFilter, setCatTypeFilter] = useState<'ALL' | 'RENTAL' | 'USED_PRODUCT' | 'NEW_PRODUCT'>('ALL');
  const [newCatType, setNewCatType] = useState<'RENTAL' | 'USED_PRODUCT' | 'NEW_PRODUCT'>('RENTAL');
  const [newCatNameBn, setNewCatNameBn] = useState('');
  const [newCatNameEn, setNewCatNameEn] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatParentSlug, setNewCatParentSlug] = useState('');
  const [newCatCustomFields, setNewCatCustomFields] = useState('');
  const [catNotice, setCatNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatNameBn, setEditCatNameBn] = useState('');
  const [editCatNameEn, setEditCatNameEn] = useState('');
  const [editCatParentSlug, setEditCatParentSlug] = useState('');
  const [editCatSortOrder, setEditCatSortOrder] = useState('0');
  const [editCatCustomFields, setEditCatCustomFields] = useState('');
  const [mergeSourceId, setMergeSourceId] = useState('');
  const [mergeTargetId, setMergeTargetId] = useState('');
  const [brokenAudit, setBrokenAudit] = useState<{
    scanning: boolean;
    checked: number;
    broken: { title: string; url: string; section: string }[];
  } | null>(null);

  // Inline Commission Rate Edit state (avoiding window.prompt)
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editingRateValue, setEditingRateValue] = useState<string>('');

  // Payments & Refunds Moderation State
  const [txRejectReasons, setTxRejectReasons] = useState<Record<string, string>>({});
  const [txProcessingId, setTxProcessingId] = useState<string | null>(null);

  // Ad Placements Edit State
  const [placementDrafts, setPlacementDrafts] = useState<
    Record<string, { priceBdt: string; maxConcurrent: string }>
  >({});

  // RBAC & Account Status Edit State
  const [rbacSavingUid, setRbacSavingUid] = useState<string | null>(null);
  const [statusSavingUid, setStatusSavingUid] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');

  // Audit Log Filter
  const [auditSearch, setAuditSearch] = useState('');

  // Backup 2-step Dry-Run Validation & Restore State
  const [validationById, setValidationById] = useState<Record<string, BackupValidationResult>>({});
  const [validatingBackupId, setValidatingBackupId] = useState<string | null>(null);
  const [restoringBackupId, setRestoringBackupId] = useState<string | null>(null);

  // Weekly Education & Jobs Manager State
  const [eduPosts, setEduPosts] = useState<EducationJobPost[]>([]);
  const [eduSchedule, setEduSchedule] = useState<{
    currentWeekKey: string;
    nextFriday6AmBdtIso: string;
    timezone: string;
    cronLabelBn: string;
    totalNews: number;
    totalJobs: number;
  } | null>(null);
  const [eduLoading, setEduLoading] = useState(false);
  const [eduRunningWeekly, setEduRunningWeekly] = useState(false);
  const [eduSubmitting, setEduSubmitting] = useState(false);
  const [eduPostType, setEduPostType] = useState<'education_news' | 'job_circular'>('education_news');
  const [eduTitleBn, setEduTitleBn] = useState('');
  const [eduTitleEn, setEduTitleEn] = useState('');
  const [eduOrgBn, setEduOrgBn] = useState('');
  const [eduDistrict, setEduDistrict] = useState('সারা বাংলাদেশ');
  const [eduDeadline, setEduDeadline] = useState('');
  const [eduVacancy, setEduVacancy] = useState('');
  const [eduSalary, setEduSalary] = useState('');
  const [eduSummaryBn, setEduSummaryBn] = useState('');
  const [eduApplyUrl, setEduApplyUrl] = useState('https://akhanei.com/education-jobs/');

  // Phone Location Tracker State
  const [trackerPhone, setTrackerPhone] = useState('');
  const [trackerLoading, setTrackerLoading] = useState(false);
  const [trackerError, setTrackerError] = useState<string | null>(null);
  const [trackerResult, setTrackerResult] = useState<{
    normalizedPhone: string;
    carrier: {
      operatorNameBn: string;
      operatorNameEn: string;
      prefix: string;
      isValidBdMobile: boolean;
      e164: string;
      networkType: string;
    };
    truthNotice: string;
    matchedUsers: {
      uid: string;
      name: string;
      phone: string;
      role: string;
      lastDivision: string | null;
      lastDistrict: string | null;
      lastArea: string | null;
      lastIpRegion: string | null;
      lastLocationSource: string | null;
      locationConsentGranted: boolean;
      lastLocationUpdatedAt: string | null;
      lastActiveAt: string | null;
    }[];
    matchedListings: {
      sourceType: string;
      id: string;
      title: string;
      contactName: string;
      phone: string;
      division?: string;
      district?: string;
      upazila?: string;
      createdAt?: string;
    }[];
    recentVisitorSessions: {
      id: string;
      eventType: string;
      viewName: string;
      division: string | null;
      district: string | null;
      ipRegion: string | null;
      deviceType: string | null;
      createdAt: string;
    }[];
  } | null>(null);

  // Manual Admin Paid Ad Placement Form State
  const todayIso = new Date().toISOString().slice(0, 10);
  const nextMonthIso = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [manualAdPlacementId, setManualAdPlacementId] = useState(adPlacements[0]?.id || 'slot_hero_banner');
  const [manualAdOrgName, setManualAdOrgName] = useState('');
  const [manualAdPhone, setManualAdPhone] = useState('');
  const [manualAdStart, setManualAdStart] = useState(todayIso);
  const [manualAdEnd, setManualAdEnd] = useState(nextMonthIso);
  const [manualAdBannerUrl, setManualAdBannerUrl] = useState('/assets/images/hero_marketplace_banner_1794403414177.jpg');
  const [manualAdTargetUrl, setManualAdTargetUrl] = useState('https://akhanei.com');
  const [manualAdMethod, setManualAdMethod] = useState<PaymentMethod>('bkash');
  const [manualAdTxRef, setManualAdTxRef] = useState(`ADM-${Date.now().toString().slice(-6)}`);
  const [manualAdAmountBdt, setManualAdAmountBdt] = useState('5000');
  const [manualAdSubmitting, setManualAdSubmitting] = useState(false);

  const loadEduJobsAdmin = async () => {
    setEduLoading(true);
    try {
      const res = await fetch('/api/education-jobs?limit=80');
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        if (Array.isArray(json.posts)) setEduPosts(json.posts);
        if (json.schedule) setEduSchedule(json.schedule);
      }
    } finally {
      setEduLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'education_jobs_mgr') {
      loadEduJobsAdmin();
    }
  }, [activeTab]);

  const handleRunWeeklyDigest = async () => {
    if (!idToken) return;
    setEduRunningWeekly(true);
    try {
      const res = await fetch('/api/admin/education-jobs/run-weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({})
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showNotification(`সাপ্তাহিক অটো পোস্ট সম্পন্ন: ${json.newsCreated || 10}টি শিক্ষা খবর + ${json.jobsCreated || 10}টি চাকরির বিজ্ঞাপন প্রকাশিত হয়েছে।`);
        await loadEduJobsAdmin();
      } else {
        showNotification(json.error || 'সাপ্তাহিক বুলেটিন চালানো যায়নি।');
      }
    } finally {
      setEduRunningWeekly(false);
    }
  };

  const handleCreateEduPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !eduTitleBn.trim()) return;
    setEduSubmitting(true);
    try {
      const res = await fetch('/api/admin/education-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({
          postType: eduPostType,
          titleBn: eduTitleBn.trim(),
          titleEn: eduTitleEn.trim() || eduTitleBn.trim(),
          organizationBn: eduOrgBn.trim() || 'বাংলাদেশ শিক্ষা ও নিয়োগ ডেস্ক',
          district: eduDistrict.trim() || 'সারা বাংলাদেশ',
          deadline: eduDeadline.trim() || undefined,
          vacancyCount: eduVacancy.trim() || undefined,
          salaryScale: eduSalary.trim() || undefined,
          summaryBn: eduSummaryBn.trim() || eduTitleBn.trim(),
          detailsBn: eduSummaryBn.trim() || eduTitleBn.trim(),
          applyUrl: eduApplyUrl.trim() || 'https://akhanei.com/education-jobs/'
        })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        showNotification('নতুন শিক্ষা/চাকরির পোস্ট প্রকাশিত হয়েছে।');
        setEduTitleBn('');
        setEduTitleEn('');
        setEduOrgBn('');
        setEduSummaryBn('');
        await loadEduJobsAdmin();
      } else {
        showNotification(json.error || 'পোস্ট তৈরি করা যায়নি।');
      }
    } finally {
      setEduSubmitting(false);
    }
  };

  const handleDeleteEduPost = async (extId: string) => {
    if (!idToken) return;
    const res = await fetch(`/api/admin/education-jobs/${encodeURIComponent(extId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` }
    });
    if (res.ok) {
      showNotification('পোস্ট মুছে ফেলা হয়েছে।');
      setEduPosts(prev => prev.filter(p => p.id !== extId));
    }
  };

  const handlePhoneLocationSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !trackerPhone.trim()) return;
    setTrackerLoading(true);
    setTrackerError(null);
    try {
      const res = await fetch(
        `/api/admin/phone-location?phone=${encodeURIComponent(trackerPhone.trim())}`,
        { headers: { Authorization: `Bearer ${idToken}` } }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTrackerError(String(json?.error || 'মোবাইল নম্বর অনুসন্ধান ব্যর্থ হয়েছে।'));
        setTrackerResult(null);
      } else {
        setTrackerResult(json);
      }
    } catch {
      setTrackerError('সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।');
    } finally {
      setTrackerLoading(false);
    }
  };

  // Role computation (placed before conditional return so hooks remain unconditional)
  const userRoles: UserRole[] = currentUser
    ? Array.from(new Set([currentUser.role, ...(currentUser.roles || [])]))
    : [];
  const hasRole = (allowed: UserRole[]) => allowed.some(r => userRoles.includes(r));
  const isMasterSuperAdmin = Boolean(
    currentUser &&
      (currentUser.role === 'master_super_admin' ||
        userRoles.includes('master_super_admin') ||
        currentUser.email.toLowerCase() === 'saifoddowla@gmail.com')
  );

  const pendingAdsCount = classifiedAds.filter(a => a.status === 'pending').length;
  const pendingKycCount = kycDocs.filter(k => k.status === 'pending').length;
  const pendingAdBookingsCount = adBookings.filter(
    b => b.status === 'awaiting_creative_review' || b.status === 'awaiting_payment'
  ).length;
  const pendingWdCount = withdrawals.filter(w => w.status === 'pending').length;
  const pendingRentalsCount = rentals.filter(r => r.status === 'pending').length;
  const pendingLostFoundCount = lostFoundAnnouncements.filter(l => l.status === 'pending').length;
  const pendingTxCount = paymentTransactions.filter(
    t => t.status === 'pending_manual_verification' || t.status === 'initiated'
  ).length;
  const pendingRefundCount = refundRequests.filter(r => r.status === 'pending').length;
  const totalModerationCount =
    pendingAdsCount + pendingRentalsCount + pendingKycCount + pendingAdBookingsCount + pendingWdCount;

  const isReadOnlyAnalyst =
    userRoles.includes('analyst') &&
    !hasRole([
      'master_super_admin',
      'super_admin',
      'admin',
      'editor',
      'content_manager',
      'operations_manager',
      'finance_manager',
      'vendor_manager',
      'advertisement_manager',
      'kyc_verification_officer',
      'customer_support',
      'content_moderator',
      'section_admin_tutor'
    ]);
  const canWritePortalContent = hasRole([
    'master_super_admin',
    'super_admin',
    'admin',
    'editor',
    'content_manager',
    'operations_manager'
  ]);
  const canWriteDeals = hasRole([
    'master_super_admin',
    'super_admin',
    'admin',
    'editor',
    'content_manager',
    'advertisement_manager',
    'operations_manager'
  ]);
  const canWriteSeo = hasRole([
    'master_super_admin',
    'super_admin',
    'admin',
    'editor',
    'content_manager'
  ]);

  const ALL_STAFF_ROLES: UserRole[] = [
    'master_super_admin',
    'super_admin',
    'admin',
    'editor',
    'content_manager',
    'analyst',
    'section_admin_tutor',
    'operations_manager',
    'finance_manager',
    'vendor_manager',
    'advertisement_manager',
    'kyc_verification_officer',
    'customer_support',
    'content_moderator'
  ];

  const rawSidebarItems: (AdminNavItem & { allowed: UserRole[] })[] = [
    {
      id: 'overview',
      label: isEn ? 'Executive Analytics & Revenue' : 'নির্বাহী অ্যানালিটিক্স ও আয়-ব্যয়',
      group: 'executive',
      icon: BarChart3,
      allowed: ALL_STAFF_ROLES
    },
    {
      id: 'search_history',
      label: `${isEn ? 'Search History' : 'তারিখভিত্তিক সার্চ হিস্টোরি'} (${searchHistory.length})`,
      group: 'executive',
      icon: Search,
      allowed: ['master_super_admin']
    },
    {
      id: 'portal_deals',
      label: isEn ? 'Deals & Merchants' : 'ডিলস ও মার্চেন্টস',
      group: 'portal',
      icon: Tag,
      allowed: [
        'master_super_admin',
        'super_admin',
        'admin',
        'editor',
        'content_manager',
        'advertisement_manager',
        'operations_manager',
        'analyst'
      ]
    },
    {
      id: 'portal_ai_tools',
      label: isEn ? 'AI Tools Directory' : 'এআই টুলস ডিরেক্টরি',
      group: 'portal',
      icon: Cpu,
      allowed: [
        'master_super_admin',
        'super_admin',
        'admin',
        'editor',
        'content_manager',
        'operations_manager',
        'analyst'
      ]
    },
    {
      id: 'portal_bd_services',
      label: isEn ? 'BD Digital Services' : 'বিডি ডিজিটাল সেবা',
      group: 'portal',
      icon: Globe,
      allowed: [
        'master_super_admin',
        'super_admin',
        'admin',
        'editor',
        'content_manager',
        'operations_manager',
        'analyst'
      ]
    },
    {
      id: 'portal_guides',
      label: isEn ? 'Knowledge & Guides CMS' : 'নলেজ ও গাইড সিএমএস',
      group: 'portal',
      icon: BookOpen,
      allowed: [
        'master_super_admin',
        'super_admin',
        'admin',
        'editor',
        'content_manager',
        'operations_manager',
        'analyst'
      ]
    },
    {
      id: 'portal_smart_tools',
      label: isEn ? 'Smart Tools Control' : 'স্মার্ট টুলস ও ক্যালকুলেটর',
      group: 'portal',
      icon: Wrench,
      allowed: [
        'master_super_admin',
        'super_admin',
        'admin',
        'editor',
        'content_manager',
        'operations_manager',
        'analyst'
      ]
    },
    {
      id: 'education_jobs_mgr',
      label: isEn ? 'Weekly Edu News & Jobs (10+10)' : 'সাপ্তাহিক শিক্ষা ও চাকরি (১০+১০)',
      group: 'portal',
      icon: Briefcase,
      allowed: [
        'master_super_admin',
        'super_admin',
        'admin',
        'editor',
        'content_manager',
        'operations_manager'
      ]
    },
    {
      id: 'cms',
      label: isEn ? 'Homepage Section CMS' : 'হোমপেজ সেকশন সিএমএস',
      group: 'portal',
      icon: Layers,
      allowed: ['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager']
    },
    {
      id: 'inquiries',
      label: isEn ? 'Buyer & Rental Inquiries' : 'ক্রেতা ও ভাড়া অনুসন্ধান',
      group: 'marketplace',
      icon: MessageSquare,
      badge: buyerInquiries.length + rentalInquiries.length,
      allowed: ['master_super_admin', 'admin', 'operations_manager', 'customer_support']
    },
    {
      id: 'moderation',
      label: isEn ? 'Moderation & Ad Review' : 'মডারেশন ও অন/অফ নিয়ন্ত্রণ',
      group: 'marketplace',
      icon: AlertTriangle,
      badge: totalModerationCount,
      allowed: [
        'master_super_admin',
        'admin',
        'operations_manager',
        'vendor_manager',
        'advertisement_manager',
        'kyc_verification_officer',
        'content_moderator'
      ]
    },
    {
      id: 'lost_found_mod',
      label: isEn ? 'Lost & Found Moderation' : 'হারানো ও প্রাপ্তি মডারেশন',
      group: 'marketplace',
      icon: SearchCheck,
      badge: pendingLostFoundCount,
      allowed: ['master_super_admin', 'super_admin', 'admin', 'operations_manager', 'content_moderator']
    },
    {
      id: 'tutor_connect',
      label: isEn ? 'TutorConnect (/tutorconnect)' : 'টিউটর কানেক্ট (/tutorconnect)',
      group: 'marketplace',
      icon: GraduationCap,
      allowed: ['master_super_admin', 'super_admin', 'admin', 'section_admin_tutor']
    },
    {
      id: 'categories_mgr',
      label: `${isEn ? 'Categories' : 'ক্যাটাগরি ম্যানেজার'} (${dynamicCategories.length})`,
      group: 'marketplace',
      icon: FolderTree,
      allowed: ['master_super_admin', 'admin', 'operations_manager']
    },
    {
      id: 'media_mgr',
      label: isEn ? 'Media & Broken Audit' : 'মিডিয়া ও ছবি অডিট',
      group: 'marketplace',
      icon: ImageIcon,
      allowed: ['master_super_admin', 'admin', 'operations_manager', 'content_moderator']
    },
    {
      id: 'payments_refunds',
      label: isEn ? 'Payments & Refunds' : 'পেমেন্ট ও রিফান্ড',
      group: 'finance',
      icon: CreditCard,
      badge: pendingTxCount + pendingRefundCount,
      allowed: ['master_super_admin', 'admin', 'finance_manager']
    },
    {
      id: 'commission',
      label: isEn ? 'Commission Engine' : 'ডায়নামিক কমিশন ইঞ্জিন',
      group: 'finance',
      icon: Percent,
      allowed: ['master_super_admin', 'admin', 'finance_manager']
    },
    {
      id: 'ledger',
      label: isEn ? 'Double-Entry Ledger' : 'ডাবল-এন্ট্রি আর্থিক লেজার',
      group: 'finance',
      icon: BookOpen,
      allowed: ['master_super_admin', 'admin', 'finance_manager']
    },
    {
      id: 'portal_seo',
      label: isEn ? 'SEO & Robots Manager' : 'এসইও ও রোবটস ম্যানেজার',
      group: 'system',
      icon: Globe,
      allowed: ['master_super_admin', 'super_admin', 'admin', 'editor', 'content_manager', 'analyst']
    },
    {
      id: 'staff_rbac',
      label: isEn ? 'Users, Status & RBAC' : 'ইউজার স্ট্যাটাস ও আরবিএসি',
      group: 'system',
      icon: Users,
      allowed: ['master_super_admin', 'super_admin', 'admin']
    },
    {
      id: 'phone_tracker',
      label: isEn ? 'Mobile Location Lookup' : 'মোবাইল লোকেশন ট্র্যাকার',
      group: 'system',
      icon: MapPin,
      allowed: ['master_super_admin', 'super_admin', 'admin', 'operations_manager']
    },
    {
      id: 'audit_logs',
      label: `${isEn ? 'Audit Logs' : 'অডিট লগ'} (${auditLogs.length})`,
      group: 'system',
      icon: History,
      allowed: ['master_super_admin']
    },
    {
      id: 'backup_restore',
      label: isEn ? 'Backup & Restore' : 'ব্যাকআপ ও সিস্টেম রিস্টোর',
      group: 'system',
      icon: RotateCcw,
      allowed: ['master_super_admin']
    },
    {
      id: 'settings',
      label: isEn ? 'System & Domain Settings' : 'প্ল্যাটফর্ম ও সিস্টেম সেটিংস',
      group: 'system',
      icon: Settings,
      allowed: ['master_super_admin', 'super_admin', 'admin']
    }
  ];

  const SIDEBAR_ITEMS = rawSidebarItems.filter(item => hasRole(item.allowed));
  const permittedTabsKey = SIDEBAR_ITEMS.map(item => item.id).join(',');

  useEffect(() => {
    if (SIDEBAR_ITEMS.length > 0 && !SIDEBAR_ITEMS.some(item => item.id === activeTab)) {
      setActiveTab(SIDEBAR_ITEMS[0].id as typeof activeTab);
    }
  }, [activeTab, permittedTabsKey]);

  // Security Gate: Strict Authorization Required (Standalone Full-Page Admin Gate)
  if (!currentUser || !isStaffMember || (isMasterRoot && !isMasterSuperAdmin)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B2545] px-4 py-12">
        <div className="mx-auto w-full max-w-lg rounded-2xl border border-white/15 bg-white p-8 text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900 space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B2545] text-sky-400 shadow-md">
            <Lock className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <span className="inline-block rounded bg-red-100 px-3 py-1 text-xs font-extrabold text-[#DC2626] dark:bg-red-950 dark:text-red-300">
              {isMasterRoot ? 'মাস্টার রুট (/master-root/) — সর্বোচ্চ সুরক্ষা' : 'সুরক্ষিত প্রশাসনিক এলাকা'}
            </span>
            <h1 className="text-2xl font-extrabold text-[#0B2545] dark:text-white">
              {isMasterRoot
                ? 'শুধুমাত্র মাস্টার সুপার অ্যাডমিন প্রবেশযোগ্য'
                : 'অথরাইজেশন ও স্টাফ প্রবেশ আবশ্যক'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {isMasterRoot
                ? 'এই গোপন মাস্টার রুট কনসোল শুধুমাত্র অনুমোদিত ওনার (Master Super Admin) অ্যাকাউন্টের জন্য সংরক্ষিত।'
                : 'মাস্টার সুপার অ্যাডমিন ও অনুমোদিত কর্মকর্তাদের ড্যাশবোর্ডে প্রবেশ করতে হলে গোপন অথরাইজেশন প্যানেলের মাধ্যমে লগইন করতে হবে।'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsStaffLoginModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-[#0B2545] transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>স্টাফ / অ্যাডমিন লগইন প্যানেল খুলুন</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>মূল সাইটে ফিরে যান</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Metrics
  const totalSalesPaisa = ledgerEntries
    .filter(e => e.entryType === 'sale')
    .reduce((sum, e) => sum + e.amountPaisa, 0);

  const platformCommissionPaisa = ledgerEntries
    .filter(e => e.entryType === 'commission_split' && e.creditAccount.includes('Platform'))
    .reduce((sum, e) => sum + e.amountPaisa, 0);

  const adRevenuePaisa = ledgerEntries
    .filter(e => e.entryType === 'ad_booking_revenue')
    .reduce((sum, e) => sum + e.amountPaisa, 0);

  const handleRunBrokenImageAudit = async () => {
    setBrokenAudit({ scanning: true, checked: 0, broken: [] });
    const candidates: { title: string; url: string; section: string }[] = [
      { title: 'মূল ব্র্যান্ড লোগো', url: BRAND_LOGO_IMAGE, section: 'ব্র্যান্ডিং' },
      { title: 'অ্যাপ আইকন', url: BRAND_LOGO_ICON, section: 'ব্র্যান্ডিং' }
    ];
    products.forEach(p => {
      if (p.coverImage) candidates.push({ title: p.title, url: resolveMediaUrl(p.coverImage), section: 'মার্কেটপ্লেস' });
    });
    classifiedAds.forEach(a => {
      if (a.images?.[0]) candidates.push({ title: a.title, url: resolveMediaUrl(a.images[0]), section: 'বিজ্ঞাপন/পুরাতন' });
    });
    rentals.forEach(r => {
      if (r.images?.[0]) candidates.push({ title: r.title, url: resolveMediaUrl(r.images[0]), section: 'ভাড়া হবে' });
    });
    lostFoundAnnouncements.forEach(l => {
      if (l.images?.[0]) candidates.push({ title: l.title, url: resolveMediaUrl(l.images[0]), section: 'হারানো ও প্রাপ্তি' });
    });
    dynamicCategories.forEach(c => {
      if (c.imageUrl) candidates.push({ title: c.nameBn, url: resolveMediaUrl(c.imageUrl), section: 'ক্যাটাগরি' });
    });
    adBookings.forEach(b => {
      if (b.bannerImageUrl) candidates.push({ title: b.placementName, url: resolveMediaUrl(b.bannerImageUrl), section: 'পেইড ব্যানার' });
    });
    mediaAssets.forEach(m => {
      if (m.url) candidates.push({ title: m.fileName, url: resolveMediaUrl(m.url), section: 'আপলোড ভল্ট' });
    });

    const broken: { title: string; url: string; section: string }[] = [];
    await Promise.all(
      candidates.map(
        item =>
          new Promise<void>(resolve => {
            if (item.url.startsWith('data:image/')) {
              resolve();
              return;
            }
            const img = new Image();
            img.onload = () => {
              if (img.naturalWidth === 0) broken.push(item);
              resolve();
            };
            img.onerror = () => {
              broken.push(item);
              resolve();
            };
            img.src = item.url;
          })
      )
    );
    setBrokenAudit({ scanning: false, checked: candidates.length, broken });
  };

  // Compute chart scaling max across category financials
  const maxFinancialPaisa = Math.max(
    1,
    ...categoryFinancials.map(c => Math.max(c.incomePaisa, c.expensePaisa))
  );

  const totalCategoryIncome = categoryFinancials.reduce((acc, c) => acc + c.incomePaisa, 0);
  const totalCategoryExpense = categoryFinancials.reduce((acc, c) => acc + c.expensePaisa, 0);
  const totalCategoryProfit = categoryFinancials.reduce((acc, c) => acc + c.netProfitPaisa, 0);

  const uniqueHistoryDates = Array.from(new Set(searchHistory.map(h => h.dateKey))).sort((a, b) =>
    b.localeCompare(a)
  );
  const filteredSearchHistory =
    selectedHistoryDate === 'all'
      ? searchHistory
      : searchHistory.filter(h => h.dateKey === selectedHistoryDate);

  const activeTabItem = SIDEBAR_ITEMS.find(item => item.id === activeTab);

  return (
    <AdminShell
      title={
        isMasterRoot
          ? isEn
            ? 'Akhanei.Com Master Root Console (/master-root/)'
            : 'এখানেই (Akhanei.Com) মাস্টার রুট কন্ট্রোল (/master-root/)'
          : isEn
          ? 'Akhanei.Com SaaS Administration Center'
          : 'এখানেই (Akhanei.Com) অ্যাডমিন কন্ট্রোল সেন্টার'
      }
      subtitle={`${activeTabItem?.label || ''} · ${currentUser.name}`}
      userName={currentUser.name}
      userEmail={currentUser.email}
      userRole={currentUser.role}
      isMasterRoot={isMasterRoot}
      isReadOnlyAnalyst={isReadOnlyAnalyst}
      isDarkMode={isDarkMode}
      onToggleDarkMode={toggleDarkMode}
      language={language}
      onToggleLanguage={setLanguage}
      onBackToSite={() => setCurrentView('home')}
      onLogout={logout}
      navItems={SIDEBAR_ITEMS.map(({ allowed: _allowed, ...nav }) => nav)}
      activeTab={activeTab}
      onSelectTab={id => setActiveTab(id as typeof activeTab)}
      headerActions={
        isMasterSuperAdmin ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSearchHistoryModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] px-3 py-2 text-xs font-bold text-white hover:bg-[#0284C7] transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-sky-300" />
              <span>{isEn ? 'Search Audit' : 'সার্চ হিস্টোরি'}</span>
            </button>
            <button
              type="button"
              onClick={downloadFullSiteBackup}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-bold text-white hover:bg-[#0B2545] transition-colors"
            >
              <Archive className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Full Export' : 'সাইট ডাউনলোড'}</span>
            </button>
            <button
              type="button"
              onClick={createCompleteBackup}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#DC2626] px-3 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Snapshot' : 'স্ন্যাপশট'}</span>
            </button>
          </div>
        ) : undefined
      }
    >
      {/* TAB 1: EXECUTIVE OVERVIEW + REAL TELEMETRY + CATEGORY INCOME/EXPENSE GRAPH */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <AdminAnalyticsOverview
            idToken={idToken}
            language={language}
            ga4MeasurementId={systemSettings.ga4MeasurementId}
            gscVerificationToken={systemSettings.gscVerificationToken}
            marketplaceSummary={{
              ordersCount: orders.length,
              verifiedOrdersCount: orders.filter(
                o => o.paymentStatus === 'verified' || o.paymentStatus === 'successful'
              ).length,
              totalSalesPaisa,
              platformCommissionPaisa,
              adRevenuePaisa,
              liveClassifiedsCount: classifiedAds.filter(a => a.status === 'approved').length,
              activeRentalsCount: rentals.filter(r => r.status === 'approved').length
            }}
          />
              {/* Top KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">মোট ডিজিটাল বিক্রি</span>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-1">
                    ৳{(totalSalesPaisa / 100).toLocaleString()}
                  </p>
                  <span className="text-xs text-blue-700 dark:text-blue-400 font-bold">
                    {orders.length}টি অর্ডার ({orders.filter(o => o.paymentStatus === 'verified' || o.paymentStatus === 'successful').length}টি যাচাইকৃত)
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">প্ল্যাটফর্মের অর্জিত কমিশন</span>
                  <p className="text-2xl font-extrabold text-orange-600 dark:text-orange-400 tabular-nums mt-1">
                    ৳{(platformCommissionPaisa / 100).toLocaleString()}
                  </p>
                  <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">সংরক্ষিত ট্রেজারি</span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">বিজ্ঞাপন বুকিং রাজস্ব</span>
                  <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-400 tabular-nums mt-1">
                    ৳{(adRevenuePaisa / 100).toLocaleString()}
                  </p>
                  <span className="text-xs text-blue-700 dark:text-blue-400 font-bold">
                    {adBookings.length}টি সক্রিয় ক্যাম্পেইন
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">ক্লাসিফায়েড ও অনুসন্ধান</span>
                  <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-400 tabular-nums mt-1">
                    {classifiedAds.filter(a => a.status === 'approved').length}টি লাইভ
                  </p>
                  <span className="text-xs text-amber-700 dark:text-amber-400 font-bold">
                    {buyerInquiries.length}টি ক্রেতা অনুসন্ধান
                  </span>
                </div>
              </div>

              {/* CATEGORY-WISE INCOME & EXPENSE VISUAL BAR GRAPH */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-blue-700 dark:text-blue-400" />
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        ক্যাটাগরি অনুযায়ী আয় ও ব্যয়ের গ্রাফচিত্র
                      </h2>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                      পুরাতন পণ্য, নতুন পণ্য, ডিজিটাল পণ্য, সাইট ওনার পণ্য, রিসেলিং/ড্রপশিপিং ও বিজ্ঞাপনের তুলনামূলক হিসাব।
                    </p>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-blue-800 dark:text-blue-300">
                      <span className="h-3 w-3 rounded bg-blue-600 inline-block" /> মোট আয়: ৳{(totalCategoryIncome / 100).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1.5 text-orange-700 dark:text-orange-300">
                      <span className="h-3 w-3 rounded bg-orange-500 inline-block" /> মোট ব্যয়: ৳{(totalCategoryExpense / 100).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-900 dark:text-white">
                      নিট মুনাফা: ৳{(totalCategoryProfit / 100).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Vertical + Horizontal Dual Bar Graph Display */}
                <div className="space-y-5">
                  {categoryFinancials.map(stat => {
                    const incomePct = Math.round((stat.incomePaisa / maxFinancialPaisa) * 100);
                    const expensePct = Math.round((stat.expensePaisa / maxFinancialPaisa) * 100);
                    return (
                      <div key={stat.categoryKey} className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                              {stat.categoryName}
                            </span>
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                              ({stat.transactionCount}টি লেনদেন)
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs font-bold tabular-nums">
                            <span className="text-blue-700 dark:text-blue-400">
                              নিট লাভ: +৳{(stat.netProfitPaisa / 100).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Income Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                            <span>আয় (Income)</span>
                            <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                              ৳{(stat.incomePaisa / 100).toLocaleString()}
                            </span>
                          </div>
                          <div className="h-3.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-orange-500 transition-all duration-500"
                              style={{ width: `${Math.max(4, incomePct)}%` }}
                            />
                          </div>
                        </div>

                        {/* Expense Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                            <span>ব্যয় ও ভেন্ডর পেআউট (Expense)</span>
                            <span className="font-mono font-bold text-orange-700 dark:text-orange-400">
                              ৳{(stat.expensePaisa / 100).toLocaleString()}
                            </span>
                          </div>
                          <div className="h-3.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-orange-600 to-amber-500 transition-all duration-500"
                              style={{ width: `${Math.max(3, expensePct)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    সাম্প্রতিক ডিজিটাল অর্ডার ও ডেলিভারি
                  </h2>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                    রিয়েল-টাইম যাচাইকৃত নিষ্পত্তি
                  </span>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-slate-700 dark:text-slate-300 py-6 text-center">
                    এই সেশনে এখনও কোনো অর্ডার প্লেস করা হয়নি। কার্টে পণ্য যোগ করে চেকআউট সম্পন্ন করুন।
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">অর্ডার আইডি</th>
                          <th className="py-2.5 px-3">গ্রাহক</th>
                          <th className="py-2.5 px-3">ক্রয়কৃত আইটেম</th>
                          <th className="py-2.5 px-3">পরিমাণ</th>
                          <th className="py-2.5 px-3">গেটওয়ে</th>
                          <th className="py-2.5 px-3">রেফারেন্স (TrxID)</th>
                          <th className="py-2.5 px-3">স্ট্যাটাস</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {orders.map(o => (
                          <tr key={o.id}>
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">{o.orderNumber}</td>
                            <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{o.customerName}</td>
                            <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{o.items.length}টি ফাইল</td>
                            <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                              ৳{(o.totalAmountPaisa / 100).toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3 uppercase font-mono text-slate-800 dark:text-slate-200">{o.paymentMethod}</td>
                            <td className="py-2.5 px-3 font-mono text-xs text-slate-700 dark:text-slate-300">{o.transactionReference}</td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${
                                  o.paymentStatus === 'verified' || o.paymentStatus === 'successful'
                                    ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300'
                                    : o.paymentStatus === 'rejected'
                                    ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300'
                                    : o.paymentStatus === 'refunded'
                                    ? 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-300'
                                    : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                                }`}
                              >
                                {o.paymentStatus === 'verified' || o.paymentStatus === 'successful'
                                  ? 'যাচাইকৃত'
                                  : o.paymentStatus === 'rejected'
                                  ? 'বাতিল'
                                  : o.paymentStatus === 'refunded'
                                  ? 'রিফান্ডকৃত'
                                  : 'যাচাই অপেক্ষমান'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: BUYER INQUIRIES & PHONE CAPTURE VIEWER */}
          {activeTab === 'inquiries' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    ক্রেতাদের অনুসন্ধান ও ফোন নম্বর সংরক্ষণ তালিকা ({buyerInquiries.length}টি)
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    পুরাতন ও নতুন পণ্যের বিজ্ঞাপনে ক্রেতারা যে মেসেজ এবং ফোন নম্বর জমা দিয়েছেন তার পূর্ণাঙ্গ বিবরণ।
                  </p>
                </div>
              </div>

              {buyerInquiries.length === 0 ? (
                <p className="text-xs text-slate-700 dark:text-slate-300 py-8 text-center">
                  এখনও কোনো ক্রেতা অনুসন্ধান জমা পড়েনি।
                </p>
              ) : (
                <div className="space-y-3">
                  {buyerInquiries.map(inq => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="rounded bg-orange-100 text-orange-900 px-2 py-0.5 text-xs font-bold dark:bg-orange-950 dark:text-orange-300">
                            পণ্য: {inq.adTitle}
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1.5">
                            ক্রেতা: {inq.buyerName}
                          </h3>
                        </div>
                        <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
                          {new Date(inq.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-xs text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 leading-relaxed">
                        &ldquo;{inq.message}&rdquo;
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <a
                            href={`tel:${inq.buyerPhone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 font-mono font-bold text-blue-700 hover:underline dark:text-blue-400"
                          >
                            <Phone className="h-3.5 w-3.5" /> ক্রেতার ফোন: {inq.buyerPhone}
                          </a>
                          {inq.buyerEmail && (
                            <span className="inline-flex items-center gap-1 font-mono text-slate-700 dark:text-slate-300">
                              <Mail className="h-3.5 w-3.5" /> {inq.buyerEmail}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          বিক্রেতা: {inq.sellerName} (<span className="font-mono">{inq.sellerPhone}</span>)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Rental Inquiries */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-blue-700" /> ভাড়া ও অগ্রিম সংক্রান্ত গ্রহীতা প্রস্তাব ({rentalInquiries.length}টি)
                </h3>
                {rentalInquiries.map(rinq => (
                  <div
                    key={rinq.id}
                    className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900/40 dark:bg-blue-950/20 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-blue-700 px-2 py-0.5 text-xs font-bold text-white">
                        {rinq.rentalTitle}
                      </span>
                      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                        {new Date(rinq.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      গ্রহীতা: {rinq.seekerName} (<span className="font-mono">{rinq.seekerPhone}</span>) · প্রস্তাবিত ভাড়া:{' '}
                      <span className="text-orange-700 dark:text-orange-400">
                        ৳{((rinq.proposedRentPaisa || 0) / 100).toLocaleString()}
                      </span>{' '}
                      · শর্ত: {rinq.advanceAgreement}
                    </p>
                    <p className="text-xs text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                      &ldquo;{rinq.message}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: DATE-WISE COMBINED SEARCH HISTORY (MASTER SUPER ADMIN ONLY) */}
          {activeTab === 'search_history' && isMasterSuperAdmin && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Search className="h-5 w-5 text-orange-600" /> তারিখভিত্তিক গ্রহীতা কম্বাইন্ড সার্চ হিস্টোরি
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    শুধুমাত্র মাস্টার সুপার অ্যাডমিন সকল ব্যবহারকারীর একাধিক সার্চ একসাথে (Combined) ও তারিখ অনুযায়ী ফিল্টার করে দেখতে পারবেন।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSearchHistoryModalOpen(true)}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-blue-700"
                  >
                    পূর্ণাঙ্গ পপআপ ও গ্রহীতা প্রোফাইল দেখুন
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-600" />
                  <button
                    type="button"
                    onClick={() => setSelectedHistoryDate('all')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      selectedHistoryDate === 'all'
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    সব তারিখ ({searchHistory.length})
                  </button>
                  {uniqueHistoryDates.map(dk => (
                    <button
                      key={dk}
                      type="button"
                      onClick={() => setSelectedHistoryDate(dk)}
                      className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                        selectedHistoryDate === dk
                          ? 'bg-orange-600 text-white'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {dk}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredSearchHistory.map(rec => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white dark:bg-blue-700">
                          {rec.dateKey}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {rec.seekerName}
                        </span>
                        <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                          {rec.seekerPhone}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        জেলা: {rec.seekerDistrict}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">সার্চ শব্দসমূহ:</span>
                      {rec.combinedQueries.map((q, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-orange-200 bg-white px-2 py-0.5 text-xs font-bold text-orange-800 dark:border-orange-900 dark:bg-slate-900 dark:text-orange-300"
                        >
                          {q}
                        </span>
                      ))}
                    </div>

                    <div className="text-xs text-slate-800 dark:text-slate-200">
                      <span className="font-bold">ম্যাচকৃত ফলাফল ({rec.combinedResultTitles.length}): </span>
                      <span>{rec.combinedResultTitles.join(' • ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PAYMENTS & REFUNDS VERIFICATION QUEUE */}
          {activeTab === 'payments_refunds' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-blue-700" /> পেমেন্ট ও TrxID যাচাইকরণ কিউ ({pendingTxCount}টি অপেক্ষমান)
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    অর্ডার ও বিজ্ঞাপন বুকিংয়ের ম্যানুয়াল TrxID যাচাই করুন। যাচাই সম্পন্ন হলেই গ্রাহকের ডিজিটাল ভল্ট বা বিজ্ঞাপন সক্রিয় হবে ও কমিশন লেজারে বসবে।
                  </p>
                </div>

                {paymentTransactions.length === 0 ? (
                  <p className="text-xs text-slate-700 dark:text-slate-300 py-6 text-center">
                    কোনো পেমেন্ট লেনদেন রেকর্ড পাওয়া যায়নি।
                  </p>
                ) : (
                  <div className="space-y-3">
                    {paymentTransactions.map(tx => {
                      const isPending =
                        tx.status === 'pending_manual_verification' || tx.status === 'initiated';
                      return (
                        <div
                          key={tx.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-slate-900 px-2 py-0.5 font-mono font-bold text-white uppercase dark:bg-blue-800">
                                {tx.moduleType}
                              </span>
                              <span className="font-mono font-bold text-slate-900 dark:text-white">
                                Ref: {tx.referenceId}
                              </span>
                              <span className="font-extrabold text-orange-600 tabular-nums">
                                ৳{(tx.amountPaisa / 100).toLocaleString()}
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                                  tx.status === 'verified'
                                    ? 'bg-blue-100 text-blue-900'
                                    : tx.status === 'rejected'
                                    ? 'bg-red-100 text-red-900'
                                    : tx.status === 'refunded'
                                    ? 'bg-purple-100 text-purple-900'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {tx.status}
                              </span>
                            </div>
                            <p className="font-mono text-slate-700 dark:text-slate-300">
                              গেটওয়ে: {tx.gateway.toUpperCase()} · TrxID: <strong>{tx.txRef}</strong> · প্রাপক: {tx.merchantTarget || 'N/A'}
                            </p>
                            {tx.rejectionReason && (
                              <p className="text-red-700 dark:text-red-400">কারণ: {tx.rejectionReason}</p>
                            )}
                          </div>

                          {isPending && (
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <input
                                type="text"
                                value={txRejectReasons[tx.id] || ''}
                                onChange={e =>
                                  setTxRejectReasons(prev => ({ ...prev, [tx.id]: e.target.value }))
                                }
                                placeholder="বাতিলের কারণ (ঐচ্ছিক)..."
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              />
                              <button
                                type="button"
                                disabled={txProcessingId !== null}
                                onClick={async () => {
                                  setTxProcessingId(tx.id);
                                  await moderatePaymentTransaction(tx.id, 'verify');
                                  setTxProcessingId(null);
                                }}
                                className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                              >
                                পেমেন্ট যাচাই ও আনলক
                              </button>
                              <button
                                type="button"
                                disabled={txProcessingId !== null}
                                onClick={async () => {
                                  setTxProcessingId(tx.id);
                                  await moderatePaymentTransaction(
                                    tx.id,
                                    'reject',
                                    txRejectReasons[tx.id]?.trim() || 'ভুল বা অমিল TrxID'
                                  );
                                  setTxProcessingId(null);
                                }}
                                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                              >
                                বাতিল
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Refunds Queue */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  গ্রাহক রিফান্ড আবেদনসমূহ ({pendingRefundCount}টি অপেক্ষমান)
                </h2>
                {refundRequests.length === 0 ? (
                  <p className="text-xs text-slate-700 dark:text-slate-300 py-4 text-center">
                    কোনো রিফান্ড আবেদন জমা পড়েনি।
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {refundRequests.map(rf => (
                      <div
                        key={rf.id}
                        className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold uppercase text-slate-900 dark:text-white">
                              {rf.referenceType} · {rf.referenceId}
                            </span>
                            <span className="font-extrabold text-orange-600 tabular-nums">
                              ৳{(rf.amountPaisa / 100).toLocaleString()}
                            </span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                              {rf.status}
                            </span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 mt-1">কারণ: {rf.reason}</p>
                        </div>

                        {rf.status === 'pending' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => moderateRefundRequest(rf.id, 'approved')}
                              className="rounded-lg bg-blue-700 px-3 py-1.5 font-bold text-white hover:bg-blue-800"
                            >
                              রিফান্ড অনুমোদন (লেজার রিভার্স)
                            </button>
                            <button
                              type="button"
                              onClick={() => moderateRefundRequest(rf.id, 'rejected')}
                              className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white hover:bg-red-700"
                            >
                              প্রত্যাখ্যান
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: DYNAMIC COMMISSION ENGINE */}
          {activeTab === 'commission' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    ডায়নামিক প্ল্যাটফর্ম কমিশন ইঞ্জিন (৪-স্তর বিশিষ্ট অগ্রাধিকার)
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    অগ্রাধিকার ক্রম: <strong className="text-orange-700 dark:text-orange-400 font-mono">প্রোডাক্ট ওভাররাইড &gt; ভেন্ডর রুল &gt; ক্যাটাগরি রুল &gt; গ্লোবাল ডিফল্ট</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">ইঞ্জিন স্ট্যাটাস:</span>
                  <span className="rounded-full bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300 px-3 py-1 text-xs font-bold">
                    {systemSettings.isCommissionActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">স্কোপ স্তর</th>
                      <th className="py-2.5 px-3">টার্গেট সত্তা</th>
                      <th className="py-2.5 px-3">কমিশন রেট</th>
                      <th className="py-2.5 px-3">কার্যকর তারিখ</th>
                      <th className="py-2.5 px-3">নোট</th>
                      <th className="py-2.5 px-3">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {commissionRules.map(rule => (
                      <tr key={rule.id}>
                        <td className="py-2.5 px-3 font-mono font-bold uppercase text-xs text-orange-700 dark:text-orange-400">
                          {rule.scope}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{rule.targetName}</td>
                        <td className="py-2.5 px-3 font-bold font-mono text-sm tabular-nums text-slate-900 dark:text-white">
                          {editingRuleId === rule.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min="0"
                                max="90"
                                step="0.5"
                                value={editingRateValue}
                                onChange={e => setEditingRateValue(e.target.value)}
                                className="w-16 rounded border border-blue-500 px-2 py-1 text-xs font-mono text-slate-900"
                              />
                              <span>%</span>
                            </div>
                          ) : (
                            `${rule.ratePercent}%`
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300">{rule.effectiveFrom}</td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{rule.notes}</td>
                        <td className="py-2.5 px-3">
                          {editingRuleId === rule.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const parsed = parseFloat(editingRateValue);
                                  if (!isNaN(parsed)) {
                                    updateCommissionRule(rule.id, parsed);
                                  }
                                  setEditingRuleId(null);
                                }}
                                className="rounded bg-blue-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-blue-800"
                              >
                                সংরক্ষণ
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingRuleId(null)}
                                className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
                              >
                                বাতিল
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRuleId(rule.id);
                                setEditingRateValue(rule.ratePercent.toString());
                              }}
                              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              হার পরিবর্তন
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DOUBLE-ENTRY LEDGER */}
          {activeTab === 'ledger' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-700 dark:text-blue-400" />
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      অডিটযোগ্য ডাবল-এন্ট্রি আর্থিক লেজার
                    </h2>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    সকল লেনদেন ইন্টিজার পয়সা ইউনিটে সংরক্ষিত। ঐতিহাসিক এন্ট্রি পরিবর্তনযোগ্য নয়।
                  </p>
                </div>
                <span className="text-xs font-mono text-blue-800 font-bold bg-blue-100 dark:bg-blue-950 dark:text-blue-300 px-2.5 py-1 rounded">
                  লেজার সততা: ১০০% সুরক্ষিত
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">এন্ট্রি আইডি</th>
                      <th className="py-2.5 px-3">ধরন</th>
                      <th className="py-2.5 px-3">ডেবিট অ্যাকাউন্ট</th>
                      <th className="py-2.5 px-3">ক্রেডিট অ্যাকাউন্ট</th>
                      <th className="py-2.5 px-3">পরিমাণ (৳)</th>
                      <th className="py-2.5 px-3">রেফারেন্স আইডি</th>
                      <th className="py-2.5 px-3">সময়</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {ledgerEntries.map(entry => (
                      <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{entry.id}</td>
                        <td className="py-2.5 px-3 font-bold uppercase text-orange-700 dark:text-orange-400">{entry.entryType}</td>
                        <td className="py-2.5 px-3 text-red-700 dark:text-red-400">Dr: {entry.debitAccount}</td>
                        <td className="py-2.5 px-3 text-blue-700 dark:text-blue-400">Cr: {entry.creditAccount}</td>
                        <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                          ৳{(entry.amountPaisa / 100).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{entry.referenceId}</td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                          {new Date(entry.timestamp).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: MODERATION QUEUES */}
          {activeTab === 'moderation' && (
            <div className="space-y-6">
              {/* Rental Ads & Publish ON/OFF Permission Control */}
              <div className="rounded-2xl border border-blue-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-blue-700" /> ভাড়া বিজ্ঞাপন মডারেশন ও প্রকাশনা নিয়ন্ত্রণ (ON / OFF)
                    </h2>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                      ভাড়া বিজ্ঞাপন সরাসরি প্রকাশের অনুমতি গ্লোবালি বা প্রতিটি বিজ্ঞাপনে আলাদাভাবে চালু/বন্ধ করুন।
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateSystemSettings({ allowAutoPublishRentals: !systemSettings.allowAutoPublishRentals })}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-colors shrink-0 ${
                      systemSettings.allowAutoPublishRentals
                        ? 'bg-blue-700 text-white shadow'
                        : 'bg-red-600 text-white shadow'
                    }`}
                  >
                    {systemSettings.allowAutoPublishRentals ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                    <span>গ্লোবাল সরাসরি প্রকাশ: {systemSettings.allowAutoPublishRentals ? 'চালু (ON)' : 'বন্ধ (OFF)'}</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rentals.map(r => (
                    <div key={r.id} className="py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">{r.title}</h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                          দাতা: {r.ownerName} ({r.ownerPhone}) · NID: {r.ownerNidLast4 || 'N/A'} · ৳{(r.rentAmountPaisa / 100).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleRentalPublish(r.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                            r.isPublished
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {r.isPublished ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                          <span>{r.isPublished ? 'প্রকাশ চালু (ON)' : 'হাইড (OFF)'}</span>
                        </button>

                        {r.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => moderateRentalAd(r.id, 'approved')}
                            className="rounded-lg bg-blue-700 px-2.5 py-1 text-xs font-bold text-white"
                          >
                            অনুমোদন
                          </button>
                        )}
                        {r.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => moderateRentalAd(r.id, 'rejected')}
                            className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white"
                          >
                            বাতিল
                          </button>
                        )}
                        {adminConfirmDel === `rent_${r.id}` ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                deleteRentalAd(r.id);
                                setAdminConfirmDel(null);
                              }}
                              className="rounded bg-red-700 px-2 py-1 text-xs font-bold text-white"
                            >
                              নিশ্চিত মুছুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setAdminConfirmDel(null)}
                              className="rounded border border-slate-300 px-2 py-1 text-xs font-bold text-slate-700 dark:text-slate-300"
                            >
                              না
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAdminConfirmDel(`rent_${r.id}`)}
                            className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300"
                          >
                            <Trash2 className="h-3 w-3" /> মুছুন
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Classifieds Queue */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  অপেক্ষমান ক্লাসিফায়েড বিজ্ঞাপন পর্যালোচনা ({pendingAdsCount}টি) · লাইভ নিয়ন্ত্রণ
                </h2>

                {pendingAdsCount === 0 ? (
                  <p className="text-xs text-slate-700 dark:text-slate-300 py-2 text-center">
                    অপেক্ষমান কোনো ক্লাসিফায়েড বিজ্ঞাপন নেই। নিচে প্রকাশিত বিজ্ঞাপনগুলো অন/অফ করতে পারবেন।
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {classifiedAds
                      .filter(a => a.status === 'pending')
                      .map(ad => (
                        <div key={ad.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">{ad.title}</h4>
                            <p className="text-xs text-slate-700 dark:text-slate-300">
                              {ad.upazila}, {ad.district} · বিক্রেতা: {ad.sellerName}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => moderateClassifiedAd(ad.id, 'approved')}
                              className="flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> অনুমোদন দিন
                            </button>
                            <button
                              type="button"
                              onClick={() => moderateClassifiedAd(ad.id, 'rejected')}
                              className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                            >
                              <XCircle className="h-3.5 w-3.5" /> বাতিল
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-2 border-t border-slate-200 dark:border-slate-800 max-h-96 overflow-y-auto">
                  {classifiedAds.map(ad => (
                    <div key={ad.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="min-w-0 flex-1 flex items-center gap-2">
                        <span className="font-bold text-slate-800 dark:text-slate-200 truncate">{ad.title}</span>
                        {ad.isSold && (
                          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white shrink-0">
                            বিক্রি সম্পন্ন
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleClassifiedPublish(ad.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-extrabold shrink-0 ${
                            ad.isPublished !== false
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {ad.isPublished !== false ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                          <span>{ad.isPublished !== false ? 'চালু (ON)' : 'বন্ধ (OFF)'}</span>
                        </button>

                        {adminConfirmDel === `ad_${ad.id}` ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                deleteClassifiedAd(ad.id);
                                setAdminConfirmDel(null);
                              }}
                              className="rounded bg-red-700 px-2 py-0.5 text-xs font-bold text-white"
                            >
                              নিশ্চিত মুছুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setAdminConfirmDel(null)}
                              className="rounded border border-slate-300 px-2 py-0.5 text-xs font-bold text-slate-700 dark:text-slate-300"
                            >
                              না
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAdminConfirmDel(`ad_${ad.id}`)}
                            className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-0.5 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300"
                          >
                            <Trash2 className="h-3 w-3" /> মুছুন
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Advertiser KYC Queue */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  বিজ্ঞাপনদাতা KYC ভেরিফিকেশন কিউ ({pendingKycCount}টি অপেক্ষমান)
                </h2>

                {kycDocs.map(k => (
                  <div
                    key={k.id}
                    className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {k.companyName || k.advertiserName}
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                        {k.idType.toUpperCase()}: {k.documentNumber}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded ${
                          k.status === 'approved'
                            ? 'bg-blue-100 text-blue-900'
                            : k.status === 'rejected'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {k.status === 'approved' ? 'অনুমোদিত' : k.status === 'rejected' ? 'বাতিল' : 'পর্যালোচনাধীন'}
                      </span>
                      {k.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => moderateKYC(k.id, 'approved')}
                            className="rounded bg-blue-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-blue-800"
                          >
                            যাচাই ও অনুমোদন
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateKYC(k.id, 'rejected', 'ডকুমেন্ট তথ্যের অমিল')}
                            className="rounded bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                          >
                            বাতিল
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Ad Bookings Creative Review & Manual Paid Ad Placement */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-5">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {isEn
                    ? `Paid Ad Campaign Moderation & Manual Placement (${pendingAdBookingsCount} pending)`
                    : `পেইড বিজ্ঞাপন ক্যাম্পেইন মডারেশন ও ম্যানুয়াল প্রকাশ (${pendingAdBookingsCount}টি অপেক্ষমান)`}
                </h2>

                {hasRole(['master_super_admin', 'super_admin', 'admin', 'advertisement_manager']) && (
                  <form
                    onSubmit={async e => {
                      e.preventDefault();
                      if (!manualAdOrgName.trim()) return;
                      setManualAdSubmitting(true);
                      const res = await createAdminManualAdBooking({
                        placementId: manualAdPlacementId,
                        organizationName: manualAdOrgName.trim(),
                        contactPhone: manualAdPhone.trim() || undefined,
                        advertiserName: manualAdOrgName.trim(),
                        startDate: manualAdStart,
                        endDate: manualAdEnd,
                        bannerImageUrl: manualAdBannerUrl.trim(),
                        targetUrl: manualAdTargetUrl.trim(),
                        paymentMethod: manualAdMethod,
                        txRef: manualAdTxRef.trim() || `ADM-${Date.now().toString().slice(-6)}`,
                        amountPaidBdt: Number(manualAdAmountBdt) || 0
                      });
                      setManualAdSubmitting(false);
                      if (res.success) {
                        setManualAdOrgName('');
                        setManualAdPhone('');
                        setManualAdTxRef(`ADM-${Date.now().toString().slice(-6)}`);
                      }
                    }}
                    className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3 dark:border-blue-900 dark:bg-blue-950/30"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold text-blue-900 dark:text-blue-200">
                      <Plus className="h-4 w-4 text-blue-700" />
                      <span>
                        {isEn
                          ? 'Publish Paid Organization Banner Directly from Admin Panel'
                          : 'অ্যাডমিন প্যানেল থেকে সরাসরি প্রতিষ্ঠানের পেইড বিজ্ঞাপন প্রকাশ করুন'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                      <select
                        value={manualAdPlacementId}
                        onChange={e => setManualAdPlacementId(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        {adPlacements.map(pl => (
                          <option key={pl.id} value={pl.id}>
                            {pl.name} ({pl.widthPx}×{pl.heightPx})
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={manualAdOrgName}
                        onChange={e => setManualAdOrgName(e.target.value)}
                        placeholder="প্রতিষ্ঠানের নাম *"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <input
                        type="tel"
                        value={manualAdPhone}
                        onChange={e => setManualAdPhone(e.target.value)}
                        placeholder="যোগাযোগ ফোন (01XXXXXXXXX)"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <input
                        type="number"
                        min="0"
                        value={manualAdAmountBdt}
                        onChange={e => setManualAdAmountBdt(e.target.value)}
                        placeholder="পরিশোধিত টাকা (৳)"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <input
                        type="date"
                        value={manualAdStart}
                        onChange={e => setManualAdStart(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <input
                        type="date"
                        value={manualAdEnd}
                        onChange={e => setManualAdEnd(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        required
                        value={manualAdBannerUrl}
                        onChange={e => setManualAdBannerUrl(e.target.value)}
                        placeholder="ব্যানার ইমেজ URL *"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <input
                        type="url"
                        required
                        value={manualAdTargetUrl}
                        onChange={e => setManualAdTargetUrl(e.target.value)}
                        placeholder="টার্গেট লিংক URL *"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <select
                        value={manualAdMethod}
                        onChange={e => setManualAdMethod(e.target.value as PaymentMethod)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="bkash">bKash</option>
                        <option value="nagad">Nagad</option>
                        <option value="rocket">Rocket</option>
                        <option value="bank_transfer">Bank Transfer</option>
                      </select>
                      <input
                        type="text"
                        value={manualAdTxRef}
                        onChange={e => setManualAdTxRef(e.target.value)}
                        placeholder="TrxID / রসিদ নম্বর"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <button
                        type="submit"
                        disabled={manualAdSubmitting}
                        className="sm:col-span-2 rounded-lg bg-blue-700 px-4 py-2 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        {manualAdSubmitting ? 'প্রকাশ হচ্ছে...' : 'সরাসরি বিজ্ঞাপন স্লটে লাইভ করুন'}
                      </button>
                    </div>
                  </form>
                )}

                {adBookings.map(b => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {b.organizationName ? `${b.organizationName} — ` : ''}
                        {b.placementName} ({b.bookingCode})
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                        {b.advertiserName}
                        {b.contactPhone ? ` · ${b.contactPhone}` : ''} · {b.startDate} ~ {b.endDate} · ৳{(b.totalPricePaisa / 100).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2.5 py-0.5 text-xs font-bold ${
                          b.status === 'active'
                            ? 'bg-blue-100 text-blue-900'
                            : b.status === 'rejected'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {b.status === 'active'
                          ? 'সক্রিয়'
                          : b.status === 'rejected'
                          ? 'বাতিল'
                          : b.status === 'awaiting_payment'
                          ? 'পেমেন্ট যাচাই অপেক্ষমান'
                          : 'পর্যালোচনাধীন'}
                      </span>
                      {(b.status === 'awaiting_creative_review' || b.status === 'awaiting_payment') && (
                        <>
                          <button
                            type="button"
                            onClick={() => moderateAdBooking(b.id, 'approved')}
                            className="rounded bg-blue-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-blue-800"
                          >
                            অনুমোদন ও চালু করুন
                          </button>
                          <button
                            type="button"
                            onClick={() => moderateAdBooking(b.id, 'rejected', 'নীতিমালা ভঙ্গ')}
                            className="rounded bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                          >
                            বাতিল
                          </button>
                        </>
                      )}
                      {hasRole(['master_super_admin', 'super_admin', 'admin', 'advertisement_manager']) && (
                        <button
                          type="button"
                          onClick={() => deleteAdminAdBooking(b.id)}
                          title="বিজ্ঞাপন বুকিং মুছুন"
                          className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300"
                        >
                          <Trash2 className="h-3 w-3" /> মুছুন
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Ad Placements Pricing & Concurrency Control */}
              {hasRole(['master_super_admin', 'admin', 'advertisement_manager']) && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    বিজ্ঞাপন প্লেসমেন্ট মূল্য ও স্লট ধারণক্ষমতা ({adPlacements.length}টি)
                  </h2>
                  <div className="space-y-2.5">
                    {adPlacements.map(pl => {
                      const draft = placementDrafts[pl.id] || {
                        priceBdt: String(Math.round(pl.pricePerDayPaisa / 100)),
                        maxConcurrent: String(pl.maxConcurrentAds)
                      };
                      return (
                        <div
                          key={pl.id}
                          className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white">
                              {pl.name} <span className="font-mono text-slate-500">({pl.widthPx}×{pl.heightPx})</span>
                            </h4>
                            <p className="text-slate-600 dark:text-slate-400">{pl.locationDescription}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <label className="flex items-center gap-1">
                              <span className="font-bold">৳/দিন:</span>
                              <input
                                type="number"
                                min="50"
                                value={draft.priceBdt}
                                onChange={e =>
                                  setPlacementDrafts(prev => ({
                                    ...prev,
                                    [pl.id]: { ...draft, priceBdt: e.target.value }
                                  }))
                                }
                                className="w-20 rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-950"
                              />
                            </label>
                            <label className="flex items-center gap-1">
                              <span className="font-bold">স্লট:</span>
                              <input
                                type="number"
                                min="1"
                                max="20"
                                value={draft.maxConcurrent}
                                onChange={e =>
                                  setPlacementDrafts(prev => ({
                                    ...prev,
                                    [pl.id]: { ...draft, maxConcurrent: e.target.value }
                                  }))
                                }
                                className="w-16 rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-950"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                updateAdPlacement(pl.id, {
                                  pricePerDayPaisa: Math.max(5000, Math.round(Number(draft.priceBdt || 0) * 100)),
                                  maxConcurrentAds: Math.max(1, Number(draft.maxConcurrent || 1))
                                })
                              }
                              className="rounded bg-blue-700 px-2.5 py-1 font-bold text-white hover:bg-blue-800"
                            >
                              আপডেট
                            </button>
                            <button
                              type="button"
                              onClick={() => updateAdPlacement(pl.id, { isActive: !pl.isActive })}
                              className={`rounded-full px-2.5 py-1 font-bold ${
                                pl.isActive ? 'bg-blue-100 text-blue-900' : 'bg-slate-200 text-slate-800'
                              }`}
                            >
                              {pl.isActive ? 'সক্রিয়' : 'বন্ধ'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Withdrawals Queue */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  ভেন্ডর ও অ্যাফিলিয়েট উত্তোলন অনুরোধ ({pendingWdCount}টি অপেক্ষমান)
                </h2>
                {withdrawals.length === 0 ? (
                  <p className="text-xs text-slate-700 dark:text-slate-300 py-4 text-center">
                    বর্তমানে কোনো উত্তোলনের আবেদন অপেক্ষমান নেই।
                  </p>
                ) : (
                  withdrawals.map(w => (
                    <div
                      key={w.id}
                      className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {w.userName} ({w.paymentMethod.toUpperCase()})
                        </h4>
                        <p className="text-xs font-mono text-slate-700 dark:text-slate-300">
                          ৳{(w.amountPaisa / 100).toLocaleString()} · একাউন্ট: {w.accountDetails}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {w.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => moderateWithdrawal(w.id, 'approved', `PAY-${Date.now().toString().slice(-6)}`)}
                              className="rounded bg-blue-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-blue-800"
                            >
                              পরিশোধ ও অনুমোদন
                            </button>
                            <button
                              type="button"
                              onClick={() => moderateWithdrawal(w.id, 'rejected')}
                              className="rounded bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                            >
                              প্রত্যাখ্যান
                            </button>
                          </>
                        ) : (
                          <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                            {w.status === 'approved' ? 'পরিশোধিত' : 'প্রত্যাখ্যাত'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Business Directory Verification & Featured Moderation */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-blue-700" /> ব্যবসা ডিরেক্টরি যাচাই ও প্রিমিয়াম নিয়ন্ত্রণ ({directoryListings.length}টি)
                </h2>
                {directoryListings.length === 0 ? (
                  <p className="text-xs text-slate-700 dark:text-slate-300 py-4 text-center">
                    ডিরেক্টরিতে এখনও কোনো ব্যবসা তালিকাভুক্ত নেই।
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {directoryListings.map(biz => (
                      <div key={biz.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                            {biz.businessName} <span className="font-normal text-slate-500">({biz.category})</span>
                          </h4>
                          <p className="text-xs font-mono text-slate-700 dark:text-slate-300">
                            {biz.district} · {biz.phone}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateDirectoryBusiness(biz.id, { isVerified: !biz.isVerified })}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                              biz.isVerified
                                ? 'bg-blue-700 text-white'
                                : 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{biz.isVerified ? 'যাচাইকৃত (Verified)' : 'অযাচাইকৃত'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => updateDirectoryBusiness(biz.id, { isPremium: !biz.isPremium })}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                              biz.isPremium
                                ? 'bg-orange-600 text-white'
                                : 'border border-slate-300 text-slate-800 dark:border-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <Star className="h-3.5 w-3.5" />
                            <span>{biz.isPremium ? 'প্রিমিয়াম' : 'স্ট্যান্ডার্ড'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: LOST & FOUND MODERATION QUEUE & APPROVAL AUDIT LOG */}
          {activeTab === 'lost_found_mod' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <SearchCheck className="h-5 w-5 text-blue-700" /> হারানো ও প্রাপ্তি সংবাদ মডারেশন কিউ
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    সকল নতুন হারানো/প্রাপ্তি বিজ্ঞপ্তি অনুমোদন সাপেক্ষে প্রকাশিত হবে এবং উদ্ধার সম্পন্ন হলে সক্রিয় ফিড থেকে আর্কাইভ হবে।
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all' as const, lbl: 'সব' },
                    { id: 'pending' as const, lbl: `অপেক্ষমান (${pendingLostFoundCount})` },
                    { id: 'needs_info' as const, lbl: 'তথ্য চাওয়া' },
                    { id: 'published' as const, lbl: 'প্রকাশিত' },
                    { id: 'recovery_completed' as const, lbl: 'উদ্ধার সম্পন্ন' }
                  ].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setLfFilter(f.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        lfFilter === f.id
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {f.lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {lostFoundAnnouncements
                  .filter(item => {
                    if (lfFilter === 'all') return true;
                    if (lfFilter === 'published') return item.status === 'published' || item.status === 'approved';
                    if (lfFilter === 'recovery_completed') return item.status === 'recovery_completed' || item.status === 'returned_to_owner';
                    return item.status === lfFilter;
                  })
                  .map(item => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-3"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`rounded px-2 py-0.5 text-xs font-bold ${item.reportType === 'lost' ? 'bg-red-600 text-white' : 'bg-blue-700 text-white'}`}>
                              {item.reportType === 'lost' ? 'হারানো' : 'পাওয়া গেছে'}
                            </span>
                            <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-mono font-bold text-white">
                              {item.status}
                            </span>
                            {item.isFeatured && (
                              <span className="rounded bg-indigo-700 px-2 py-0.5 text-xs font-bold text-white">
                                ফিচার্ড
                              </span>
                            )}
                            {item.reportsCount > 0 && (
                              <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">
                                রিপোর্ট: {item.reportsCount}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</h3>
                          <p className="text-xs text-slate-700 dark:text-slate-300">
                            পোস্টদাতা: <strong>{item.publisherName}</strong> (<span className="font-mono">{item.publisherPhone}</span>) · স্থান: {item.areaLandmark}, {item.district}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {item.status !== 'published' && item.status !== 'recovery_completed' && (
                            <button
                              type="button"
                              onClick={() =>
                                moderateLostFound(
                                  item.id,
                                  'published',
                                  lfModNotes[item.id]?.trim() || 'অ্যাডমিন প্যানেল থেকে অনুমোদিত ও প্রকাশিত'
                                )
                              }
                              className="rounded-lg bg-blue-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                            >
                              অনুমোদন ও প্রকাশ
                            </button>
                          )}
                          {item.status !== 'needs_info' && item.status !== 'recovery_completed' && (
                            <button
                              type="button"
                              onClick={() =>
                                moderateLostFound(
                                  item.id,
                                  'needs_info',
                                  lfModNotes[item.id]?.trim() || 'অনুগ্রহ করে আরও স্পষ্ট তথ্য/ছবি যুক্ত করুন'
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                            >
                              <HelpCircle className="h-3.5 w-3.5" /> তথ্য চান
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleLostFoundFeatured(item.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                              item.isFeatured
                                ? 'bg-indigo-700 text-white'
                                : 'border border-indigo-400 text-indigo-800 hover:bg-indigo-50 dark:text-indigo-300'
                            }`}
                          >
                            <Star className="h-3.5 w-3.5" /> {item.isFeatured ? 'আন-ফিচার' : 'ফিচার্ড'}
                          </button>
                          {item.status !== 'rejected' && item.status !== 'recovery_completed' && (
                            <button
                              type="button"
                              onClick={() =>
                                moderateLostFound(
                                  item.id,
                                  'rejected',
                                  lfModNotes[item.id]?.trim() || 'নীতিমালা পরিপন্থী বা অসম্পূর্ণ তথ্য'
                                )
                              }
                              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                            >
                              বাতিল
                            </button>
                          )}
                          {item.status !== 'closed' && item.status !== 'recovery_completed' && (
                            <button
                              type="button"
                              onClick={() =>
                                moderateLostFound(
                                  item.id,
                                  'closed',
                                  lfModNotes[item.id]?.trim() || 'অ্যাডমিন কর্তৃক বিজ্ঞপ্তি বন্ধ করা হয়েছে'
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-400 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                            >
                              <Ban className="h-3.5 w-3.5" /> বন্ধ
                            </button>
                          )}
                          {item.status !== 'recovery_completed' && item.status !== 'returned_to_owner' && (
                            <button
                              type="button"
                              onClick={() => markLostFoundRecovered(item.id, 'অ্যাডমিন কর্তৃক উদ্ধার সম্পন্ন')}
                              className="rounded-lg border border-blue-600 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50 dark:text-blue-300"
                            >
                              উদ্ধার সম্পন্ন
                            </button>
                          )}
                          {adminConfirmDel === `lf_${item.id}` ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteLostFound(item.id);
                                  setAdminConfirmDel(null);
                                }}
                                className="rounded bg-red-700 px-2 py-1 text-xs font-bold text-white"
                              >
                                নিশ্চিত মুছুন
                              </button>
                              <button
                                type="button"
                                onClick={() => setAdminConfirmDel(null)}
                                className="rounded border border-slate-300 px-2 py-1 text-xs font-bold text-slate-700 dark:text-slate-300"
                              >
                                না
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAdminConfirmDel(`lf_${item.id}`)}
                              className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300"
                            >
                              <Trash2 className="h-3 w-3" /> মুছুন
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={lfModNotes[item.id] || ''}
                          onChange={e => setLfModNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                          placeholder="ঐচ্ছিক মডারেশন নোট (যেমন: স্পষ্ট ছবি যুক্ত করুন বা যাচাইকৃত)..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>

                      {item.approvalHistory && item.approvalHistory.length > 0 && (
                        <div className="border-t border-slate-200 pt-2 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-bold">অডিট লগ: </span>
                          {item.approvalHistory.map((log, idx) => (
                            <span key={idx} className="mr-3 font-mono">
                              [{log.action} · {log.actorName}]
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB: DYNAMIC CATEGORY MANAGER */}
          {activeTab === 'categories_mgr' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-6">
              <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <FolderTree className="h-5 w-5 text-blue-700" /> ডায়নামিক ক্যাটাগরি ও সাব-ক্যাটাগরি ম্যানেজার ({dynamicCategories.length}টি)
                </h2>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                  নতুন পণ্য, ব্যবহৃত পণ্য ও ভাড়া মার্কেটপ্লেসের জন্য নেস্টেড ক্যাটাগরি যোগ করুন, অর্ডার ও কাস্টম ফিল্ড সম্পাদনা করুন বা ডুপ্লিকেট মার্জ করুন।
                </p>
              </div>

              {catNotice && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs font-bold ${
                    catNotice.type === 'ok'
                      ? 'bg-blue-50 text-blue-900 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-200'
                      : 'bg-red-50 text-red-900 border border-red-200 dark:bg-red-950/40 dark:text-red-200'
                  }`}
                >
                  {catNotice.text}
                </div>
              )}

              {/* Add Dynamic Category Form */}
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  if (!newCatNameBn.trim() || !newCatNameEn.trim()) return;
                  setCatNotice(null);
                  const slugVal =
                    newCatSlug.trim() ||
                    newCatNameEn
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '');
                  const parsedFields = newCatCustomFields
                    .split(',')
                    .map(f => f.trim())
                    .filter(Boolean);
                  const res = await addDynamicCategory({
                    slug: slugVal,
                    parentSlug: newCatParentSlug || null,
                    listingType: newCatType,
                    nameBn: newCatNameBn.trim(),
                    nameEn: newCatNameEn.trim(),
                    iconName: 'Sparkles',
                    sortOrder: dynamicCategories.length + 1,
                    isActive: true,
                    customFields: parsedFields
                  });
                  if (!res.success) {
                    setCatNotice({ type: 'err', text: res.error || 'ক্যাটাগরি যুক্ত করা যায়নি (সম্ভবত ডুপ্লিকেট)।' });
                    return;
                  }
                  setCatNotice({ type: 'ok', text: `নতুন ক্যাটাগরি "${newCatNameBn.trim()}" যুক্ত হয়েছে।` });
                  setNewCatNameBn('');
                  setNewCatNameEn('');
                  setNewCatSlug('');
                  setNewCatParentSlug('');
                  setNewCatCustomFields('');
                }}
                className="space-y-2.5 rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900/50 dark:bg-blue-950/20"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  <select
                    value={newCatType}
                    onChange={e => {
                      setNewCatType(e.target.value as typeof newCatType);
                      setNewCatParentSlug('');
                    }}
                    aria-label="ক্যাটাগরির ধরন"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="RENTAL">ভাড়া (RENTAL)</option>
                    <option value="USED_PRODUCT">ব্যবহৃত পণ্য (USED)</option>
                    <option value="NEW_PRODUCT">নতুন পণ্য (NEW)</option>
                  </select>
                  <select
                    value={newCatParentSlug}
                    onChange={e => setNewCatParentSlug(e.target.value)}
                    aria-label="প্যারেন্ট ক্যাটাগরি"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="">মূল ক্যাটাগরি (Top-Level)</option>
                    {dynamicCategories
                      .filter(c => c.listingType === newCatType)
                      .map(c => (
                        <option key={c.id} value={c.slug}>
                          ↳ {c.nameBn} ({c.slug})
                        </option>
                      ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={newCatNameBn}
                    onChange={e => setNewCatNameBn(e.target.value)}
                    placeholder="বাংলা নাম *"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    value={newCatNameEn}
                    onChange={e => setNewCatNameEn(e.target.value)}
                    placeholder="English Name *"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={newCatSlug}
                    onChange={e => setNewCatSlug(e.target.value)}
                    placeholder="slug (ঐচ্ছিক)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    <Plus className="h-4 w-4" /> যুক্ত করুন
                  </button>
                </div>
                <input
                  type="text"
                  value={newCatCustomFields}
                  onChange={e => setNewCatCustomFields(e.target.value)}
                  placeholder="কাস্টম ফিল্ডসমূহ (কমা দিয়ে, যেমন: Bedrooms, Size, Fuel Type)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </form>

              {/* Merge Duplicate Categories Panel */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20 space-y-2.5">
                <h3 className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                  ডুপ্লিকেট ক্যাটাগরি মার্জ ও লিস্টিং স্থানান্তর (অখণ্ডতা রক্ষিত)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    value={mergeSourceId}
                    onChange={e => {
                      setMergeSourceId(e.target.value);
                      setMergeTargetId('');
                    }}
                    aria-label="উৎস ক্যাটাগরি (মুছে যাবে)"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="">উৎস ক্যাটাগরি নির্বাচন করুন...</option>
                    {dynamicCategories.map(c => (
                      <option key={c.id} value={c.id}>
                        [{c.listingType}] {c.nameBn} ({c.slug})
                      </option>
                    ))}
                  </select>

                  <select
                    value={mergeTargetId}
                    onChange={e => setMergeTargetId(e.target.value)}
                    disabled={!mergeSourceId}
                    aria-label="লক্ষ্য ক্যাটাগরি (টিকে থাকবে)"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white disabled:opacity-50"
                  >
                    <option value="">লক্ষ্য ক্যাটাগরি নির্বাচন করুন...</option>
                    {dynamicCategories
                      .filter(c => {
                        const src = dynamicCategories.find(s => s.id === mergeSourceId);
                        return src ? c.listingType === src.listingType && c.id !== src.id : false;
                      })
                      .map(c => (
                        <option key={c.id} value={c.id}>
                          [{c.listingType}] {c.nameBn} ({c.slug})
                        </option>
                      ))}
                  </select>

                  <button
                    type="button"
                    disabled={!mergeSourceId || !mergeTargetId}
                    onClick={async () => {
                      if (!mergeSourceId || !mergeTargetId) return;
                      const res = await mergeDynamicCategories(mergeSourceId, mergeTargetId);
                      if (res.success) {
                        setCatNotice({ type: 'ok', text: 'ডুপ্লিকেট ক্যাটাগরি মার্জ হয়েছে ও সকল লিস্টিং নিরাপদে স্থানান্তরিত হয়েছে।' });
                        setMergeSourceId('');
                        setMergeTargetId('');
                      } else {
                        setCatNotice({ type: 'err', text: res.error || 'মার্জ সম্পন্ন করা যায়নি।' });
                      }
                    }}
                    className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                  >
                    মার্জ ও লিস্টিং স্থানান্তর করুন
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'RENTAL', 'USED_PRODUCT', 'NEW_PRODUCT'] as const).map(tFilter => (
                  <button
                    key={tFilter}
                    type="button"
                    onClick={() => setCatTypeFilter(tFilter)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      catTypeFilter === tFilter
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {tFilter === 'ALL' ? 'সকল' : tFilter === 'RENTAL' ? 'ভাড়া (A–W)' : tFilter === 'USED_PRODUCT' ? 'ব্যবহৃত পণ্য' : 'নতুন পণ্য'}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto">
                {dynamicCategories
                  .filter(c => catTypeFilter === 'ALL' || c.listingType === catTypeFilter)
                  .map(cat => (
                    <div key={cat.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        {editingCatId === cat.id ? (
                          <div className="flex flex-wrap gap-2 items-center">
                            <input
                              type="text"
                              value={editCatNameBn}
                              onChange={e => setEditCatNameBn(e.target.value)}
                              placeholder="বাংলা নাম"
                              className="rounded border border-blue-500 px-2 py-1 text-xs text-slate-900"
                            />
                            <input
                              type="text"
                              value={editCatNameEn}
                              onChange={e => setEditCatNameEn(e.target.value)}
                              placeholder="English Name"
                              className="rounded border border-blue-500 px-2 py-1 text-xs text-slate-900"
                            />
                            <select
                              value={editCatParentSlug}
                              onChange={e => setEditCatParentSlug(e.target.value)}
                              aria-label="Parent Slug"
                              className="rounded border border-blue-500 px-2 py-1 text-xs text-slate-900"
                            >
                              <option value="">মূল ক্যাটাগরি</option>
                              {dynamicCategories
                                .filter(p => p.listingType === cat.listingType && p.id !== cat.id)
                                .map(p => (
                                  <option key={p.id} value={p.slug}>
                                    ↳ {p.nameBn}
                                  </option>
                                ))}
                            </select>
                            <input
                              type="number"
                              value={editCatSortOrder}
                              onChange={e => setEditCatSortOrder(e.target.value)}
                              placeholder="Order"
                              className="w-16 rounded border border-blue-500 px-2 py-1 font-mono text-xs text-slate-900"
                            />
                            <input
                              type="text"
                              value={editCatCustomFields}
                              onChange={e => setEditCatCustomFields(e.target.value)}
                              placeholder="কাস্টম ফিল্ড (কমা দিয়ে)"
                              className="min-w-44 rounded border border-blue-500 px-2 py-1 text-xs text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                updateDynamicCategory(cat.id, {
                                  nameBn: editCatNameBn,
                                  nameEn: editCatNameEn,
                                  parentSlug: editCatParentSlug || null,
                                  sortOrder: Number(editCatSortOrder) || 0,
                                  customFields: editCatCustomFields
                                    .split(',')
                                    .map(f => f.trim())
                                    .filter(Boolean)
                                });
                                setEditingCatId(null);
                              }}
                              className="rounded bg-blue-700 px-2.5 py-1 text-xs font-bold text-white"
                            >
                              সেভ
                            </button>
                          </div>
                        ) : (
                          <div>
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 mr-2">
                              #{cat.sortOrder} · {cat.listingType}
                            </span>
                            {cat.parentSlug && (
                              <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-900 mr-1.5">
                                ↳ {cat.parentSlug}
                              </span>
                            )}
                            <span className="text-xs font-extrabold text-slate-900 dark:text-white">{cat.nameBn}</span>
                            <span className="text-xs text-slate-500 ml-2">({cat.nameEn})</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setEditCatNameBn(cat.nameBn);
                            setEditCatNameEn(cat.nameEn);
                            setEditCatParentSlug(cat.parentSlug || '');
                            setEditCatSortOrder(String(cat.sortOrder ?? 0));
                            setEditCatCustomFields((cat.customFields || []).join(', '));
                          }}
                          className="rounded border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-800 dark:border-slate-700 dark:text-slate-200"
                        >
                          এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDynamicCategory(cat.id, { isActive: !cat.isActive })}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                            cat.isActive ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {cat.isActive ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                          <span>{cat.isActive ? 'সক্রিয়' : 'বন্ধ'}</span>
                        </button>
                        {adminConfirmDel === `cat_${cat.id}` ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                deleteDynamicCategory(cat.id);
                                setAdminConfirmDel(null);
                              }}
                              className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white"
                            >
                              মুছুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setAdminConfirmDel(null)}
                              className="rounded border border-slate-300 px-2 py-1 text-xs font-bold text-slate-700 dark:text-slate-300"
                            >
                              না
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAdminConfirmDel(`cat_${cat.id}`)}
                            title="ক্যাটাগরি মুছুন"
                            className="rounded border border-red-200 p-1 text-red-600 hover:bg-red-50 dark:border-red-900"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB: MEDIA LIBRARY & BROKEN IMAGE AUDIT */}
          {activeTab === 'media_mgr' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-orange-600" /> সেন্ট্রাল মিডিয়া ভল্ট ও ব্রোকেন ইমেজ অডিট
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    সকল আপলোডকৃত ছবি পরীক্ষা করুন ও কোনো ব্রোকেন লিংক থাকলে তাৎক্ষণিকভাবে শনাক্ত করুন।
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={refreshAdminMedia}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-blue-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> ডাটাবেজ মিডিয়া রিফ্রেশ
                  </button>
                  <button
                    type="button"
                    onClick={handleRunBrokenImageAudit}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> ব্রোকেন ইমেজ অডিট চালান
                  </button>
                </div>
              </div>

              {brokenAudit && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-2 text-xs">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {brokenAudit.scanning
                      ? 'ছবিসমূহ পরীক্ষা করা হচ্ছে...'
                      : `অডিট সম্পন্ন: ${brokenAudit.checked}টি ছবি পরীক্ষিত · ব্রোকেন ইমেজ পাওয়া গেছে: ${brokenAudit.broken.length}টি`}
                  </p>
                  {brokenAudit.broken.map((b, idx) => (
                    <div key={idx} className="text-red-700 dark:text-red-400 font-mono">
                      [{b.section}] {b.title} → {b.url}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  আপলোডকৃত ডাটাবেজ মিডিয়া অ্যাসেটস ({mediaAssets.length}টি)
                </h3>
                {mediaAssets.length === 0 ? (
                  <p className="text-xs text-slate-600 dark:text-slate-400 py-3">
                    নতুন আপলোডকৃত মিডিয়া দেখতে &quot;ডাটাবেজ মিডিয়া রিফ্রেশ&quot; বাটনে ক্লিক করুন। নিচে সিস্টেমের মূল গ্যালারি ছবিসমূহ দেওয়া হলো:
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {mediaAssets.map(asset => (
                      <div key={asset.id} className="rounded-xl border border-slate-200 p-2 dark:border-slate-800 space-y-1.5">
                        <img
                          src={resolveMediaUrl(asset.url)}
                          alt={asset.fileName}
                          loading="eager"
                          onError={handleMediaError}
                          className="h-24 w-full rounded-lg object-cover bg-slate-100"
                        />
                        <p className="text-xs font-bold truncate text-slate-900 dark:text-white">{asset.fileName}</p>
                        <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                          {(asset.sizeBytes / 1024).toFixed(1)} KB · {asset.entityType || 'general'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  সক্রিয় প্ল্যাটফর্ম ইমেজ লাইব্রেরি
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {Array.from(
                    new Set([
                      BRAND_LOGO_IMAGE,
                      BRAND_LOGO_ICON,
                      ...products.map(p => resolveMediaUrl(p.coverImage)),
                      ...classifiedAds.flatMap(a => (a.images || []).map(u => resolveMediaUrl(u))),
                      ...rentals.flatMap(r => (r.images || []).map(u => resolveMediaUrl(u)))
                    ])
                  )
                    .filter(u => !u.startsWith('data:'))
                    .slice(0, 30)
                    .map(url => (
                      <div key={url} className="rounded-lg border border-slate-200 p-1.5 dark:border-slate-800 space-y-1">
                        <img
                          src={url}
                          alt={url.split('/').pop() || 'asset'}
                          width={160}
                          height={96}
                          loading="eager"
                          onError={handleMediaError}
                          className="h-20 w-full rounded object-cover bg-slate-100"
                        />
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-[10px] font-mono truncate text-slate-600 dark:text-slate-400">
                            {url.split('/').pop()}
                          </p>
                          <button
                            type="button"
                            onClick={() => downloadWatermarkedImage(url, url.split('/').pop() || 'akhanei_media')}
                            title="ডাউনলোড করুন"
                            className="shrink-0 rounded bg-blue-50 p-1 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300"
                          >
                            <Download className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: USERS ACCOUNT STATUS & STAFF RBAC MATRIX */}
          {activeTab === 'staff_rbac' &&
            hasRole(['master_super_admin', 'super_admin', 'admin']) && (
              <div className="space-y-6">
                {/* Pending Capability Approval Requests */}
                {isMasterSuperAdmin && (
                  <div className="rounded-2xl border border-amber-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-3">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      অপেক্ষমান ভেন্ডর / রিসেলার / বিজ্ঞাপনদাতা সক্ষমতা আবেদন (
                      {userRoleAssignments.filter(a => a.status === 'pending').length}টি)
                    </h2>
                    {userRoleAssignments.filter(a => a.status === 'pending').length === 0 ? (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        বর্তমানে কোনো রোল/সক্ষমতার আবেদন অপেক্ষমান নেই।
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {userRoleAssignments
                          .filter(a => a.status === 'pending')
                          .map(req => {
                            const targetUser = allUsers.find(u => u.id === req.uid);
                            const existingRoles = targetUser
                              ? Array.from(new Set([targetUser.role, ...(targetUser.roles || [])]))
                              : [];
                            return (
                              <div
                                key={req.id}
                                className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                              >
                                <div>
                                  <p className="font-bold text-slate-900 dark:text-white">
                                    {targetUser?.name || req.uid} ({targetUser?.email || req.uid}) →{' '}
                                    <span className="font-mono text-orange-700 dark:text-orange-400 uppercase">
                                      {req.role}
                                    </span>
                                  </p>
                                  {req.requestedNote && (
                                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">
                                      নোট: {req.requestedNote}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    disabled={rbacSavingUid !== null}
                                    onClick={async () => {
                                      setRbacSavingUid(req.uid);
                                      await updateUserRoles(req.uid, {
                                        roles: Array.from(new Set([...existingRoles, req.role])),
                                        assignmentId: req.id,
                                        assignmentStatus: 'approved'
                                      });
                                      setRbacSavingUid(null);
                                    }}
                                    className="rounded-lg bg-blue-700 px-3 py-1.5 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                                  >
                                    অনুমোদন দিন
                                  </button>
                                  <button
                                    type="button"
                                    disabled={rbacSavingUid !== null}
                                    onClick={async () => {
                                      setRbacSavingUid(req.uid);
                                      await updateUserRoles(req.uid, {
                                        assignmentId: req.id,
                                        assignmentStatus: 'revoked'
                                      });
                                      setRbacSavingUid(null);
                                    }}
                                    className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white hover:bg-red-700 disabled:opacity-60"
                                  >
                                    প্রত্যাখ্যান
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {isMasterSuperAdmin
                          ? 'ইউজার অ্যাকাউন্ট স্ট্যাটাস ও সম্পূর্ণ রোল ম্যাট্রিক্স (RBAC)'
                          : 'ইউজার অ্যাকাউন্ট ও সক্রিয়তা নিয়ন্ত্রণ'}
                      </h2>
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        সর্বোচ্চ মালিকানা (<span className="font-mono">saifoddowla@gmail.com</span>) অপরিবর্তনীয়।
                        অ্যাকাউন্ট সাসপেন্ড/ডিঅ্যাক্টিভেট করলে সংশ্লিষ্ট ইউজার কোনো প্রটেক্টেড API অ্যাক্সেস করতে পারবেন না।
                      </p>
                    </div>
                    <input
                      type="text"
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                      placeholder={isEn ? 'Search name, email or role...' : 'নাম, ইমেইল বা রোল খুঁজুন...'}
                      className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">স্টাফ / ইউজার</th>
                          <th className="py-2.5 px-3">ইমেইল ও ফোন</th>
                          <th className="py-2.5 px-3">মূল ভূমিকা (Role)</th>
                          {isMasterSuperAdmin && (
                            <th className="py-2.5 px-3">সক্ষমতা রোলসমূহ (Assign/Revoke)</th>
                          )}
                          <th className="py-2.5 px-3">অ্যাকাউন্ট স্ট্যাটাস</th>
                          <th className="py-2.5 px-3">ওয়ালেট</th>
                          <th className="py-2.5 px-3">মালিকানা</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {allUsers
                          .filter(u => {
                            if (!userSearch.trim()) return true;
                            const q = userSearch.toLowerCase();
                            return (
                              u.name.toLowerCase().includes(q) ||
                              u.email.toLowerCase().includes(q) ||
                              u.role.toLowerCase().includes(q)
                            );
                          })
                          .map(u => {
                            const isPermanentOwner =
                              u.role === 'master_super_admin' ||
                              u.email.toLowerCase() === 'saifoddowla@gmail.com';
                            const activeRoleSet = new Set([u.role, ...(u.roles || [])]);
                            const acctStatus: AccountStatus = u.accountStatus || 'active';
                            return (
                              <tr key={u.id}>
                                <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                                  <div>{u.name}</div>
                                  {u.lastActiveAt && (
                                    <div className="text-[10px] font-mono font-normal text-slate-500">
                                      Active: {new Date(u.lastActiveAt).toLocaleDateString()}
                                    </div>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300">
                                  <div>{u.email}</div>
                                  <div>{u.phone}</div>
                                </td>
                                <td className="py-2.5 px-3">
                                  {isPermanentOwner || !isMasterSuperAdmin ? (
                                    <span className="rounded bg-red-100 dark:bg-red-950 px-2 py-0.5 font-mono text-xs uppercase font-bold text-red-900 dark:text-red-300">
                                      {u.role.replace(/_/g, ' ')}
                                    </span>
                                  ) : (
                                    <select
                                      value={u.role}
                                      disabled={rbacSavingUid === u.id}
                                      onChange={async e => {
                                        const nextPrimary = e.target.value as UserRole;
                                        setRbacSavingUid(u.id);
                                        const merged = Array.from(
                                          new Set([nextPrimary, ...Array.from(activeRoleSet)])
                                        );
                                        await updateUserRoles(u.id, { primaryRole: nextPrimary, roles: merged });
                                        setRbacSavingUid(null);
                                      }}
                                      className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                    >
                                      {ASSIGNABLE_ROLES.map(r => (
                                        <option key={r} value={r}>
                                          {r}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                </td>
                                {isMasterSuperAdmin && (
                                  <td className="py-2.5 px-3">
                                    {isPermanentOwner ? (
                                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                                        সকল প্রশাসনিক রোল অনুমোদিত
                                      </span>
                                    ) : (
                                      <div className="flex flex-wrap gap-1 max-w-sm">
                                        {ASSIGNABLE_ROLES.map(r => {
                                          const enabled = activeRoleSet.has(r);
                                          return (
                                            <button
                                              key={r}
                                              type="button"
                                              disabled={rbacSavingUid === u.id}
                                              onClick={async () => {
                                                setRbacSavingUid(u.id);
                                                if (enabled && r !== u.role) {
                                                  await updateUserRoles(u.id, { revokeRole: r });
                                                } else if (!enabled) {
                                                  await updateUserRoles(u.id, {
                                                    roles: Array.from(new Set([...Array.from(activeRoleSet), r]))
                                                  });
                                                }
                                                setRbacSavingUid(null);
                                              }}
                                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                                                enabled
                                                  ? 'bg-blue-700 text-white'
                                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                                              }`}
                                            >
                                              {r.replace(/_/g, ' ')}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </td>
                                )}
                                <td className="py-2.5 px-3">
                                  {isPermanentOwner ? (
                                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                                      active (locked)
                                    </span>
                                  ) : (
                                    <select
                                      value={acctStatus}
                                      disabled={statusSavingUid === u.id}
                                      onChange={async e => {
                                        const nextStatus = e.target.value as AccountStatus;
                                        setStatusSavingUid(u.id);
                                        await updateUserAccountStatus(u.id, nextStatus);
                                        setStatusSavingUid(null);
                                      }}
                                      className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-bold ${
                                        acctStatus === 'active'
                                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                          : acctStatus === 'suspended'
                                          ? 'border-red-300 bg-red-50 text-[#DC2626]'
                                          : 'border-slate-300 bg-slate-100 text-slate-700'
                                      }`}
                                    >
                                      <option value="active">active</option>
                                      <option value="suspended">suspended</option>
                                      <option value="deactivated">deactivated</option>
                                    </select>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                                  ৳{(u.walletBalancePaisa / 100).toLocaleString()}
                                </td>
                                <td className="py-2.5 px-3">
                                  {isPermanentOwner ? (
                                    <span className="flex items-center gap-1 font-bold text-red-700 dark:text-red-400">
                                      <ShieldAlert className="h-3.5 w-3.5" /> স্থায়ী মাস্টার
                                    </span>
                                  ) : (
                                    <span className="text-slate-700 dark:text-slate-300">পরিবর্তনযোগ্য</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          {/* TAB: AUDIT LOGS VIEWER (MASTER SUPER ADMIN ONLY) */}
          {activeTab === 'audit_logs' && isMasterSuperAdmin && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <History className="h-5 w-5 text-blue-700" /> অপরিবর্তনীয় সিস্টেম অডিট লগ ({auditLogs.length}টি)
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    পেমেন্ট যাচাই, রিফান্ড, রোল পরিবর্তন ও রিস্টোর সংক্রান্ত সকল প্রশাসনিক কার্যক্রমের ইতিহাস।
                  </p>
                </div>
                <input
                  type="text"
                  value={auditSearch}
                  onChange={e => setAuditSearch(e.target.value)}
                  placeholder="অ্যাকশন বা টার্গেট খুঁজুন..."
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {auditLogs.length === 0 ? (
                <p className="text-xs text-slate-600 dark:text-slate-400 py-6 text-center">
                  কোনো অডিট লগ রেকর্ড পাওয়া যায়নি।
                </p>
              ) : (
                <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                      <tr>
                        <th className="py-2 px-3">সময়</th>
                        <th className="py-2 px-3">অ্যাক্টর</th>
                        <th className="py-2 px-3">অ্যাকশন</th>
                        <th className="py-2 px-3">টেবিল ও আইডি</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {auditLogs
                        .filter(log => {
                          if (!auditSearch.trim()) return true;
                          const q = auditSearch.toLowerCase();
                          return (
                            log.action.toLowerCase().includes(q) ||
                            log.targetTable.toLowerCase().includes(q) ||
                            log.targetId.toLowerCase().includes(q) ||
                            log.actorUid.toLowerCase().includes(q)
                          );
                        })
                        .map(log => (
                          <tr key={log.id}>
                            <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                              {new Date(log.createdAt).toLocaleString()}
                            </td>
                            <td className="py-2 px-3 text-slate-900 dark:text-white">
                              {log.actorUid} ({log.actorRole})
                            </td>
                            <td className="py-2 px-3 font-bold text-orange-700 dark:text-orange-400">
                              {log.action}
                            </td>
                            <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                              {log.targetTable} / {log.targetId}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: HOMEPAGE CMS */}
          {activeTab === 'cms' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  হোমপেজ সেকশন ম্যানেজার (কনফিগারযোগ্য মডিউল)
                </h2>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  কোড পরিবর্তন ছাড়াই হোমপেজের যেকোনো সেকশন চালু বা বন্ধ করুন।
                </p>
              </div>

              <div className="space-y-2.5">
                {homepageSections.map((sec, i) => (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                  >
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {i + 1}. {sec.title}
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">{sec.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleHomepageSection(sec.id)}
                      className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors shrink-0 ${
                        sec.isEnabled
                          ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300'
                          : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {sec.isEnabled ? 'চালু' : 'বন্ধ'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: ONE-CLICK BACKUP & SECURE RESTORE */}
          {activeTab === 'backup_restore' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-5 w-5 text-orange-600" />
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      ওয়ান-ক্লিক সম্পূর্ণ সাইট ডাউনলোড ও রিস্টোর সিস্টেম
                    </h2>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    SHA256 চেকসাম, লেজার লেনদেন, রক্তদাতা, ক্রেতা অনুসন্ধান ও কনফিগারেশনসহ সম্পূর্ণ ব্যাকআপ ফাইল ডাউনলোড করুন।
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={downloadFullSiteBackup}
                    className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-800 transition-colors"
                  >
                    <Archive className="h-4 w-4" />
                    <span>সম্পূর্ণ সাইট ডাউনলোড</span>
                  </button>
                  <button
                    type="button"
                    onClick={createCompleteBackup}
                    className="flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-orange-700 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>নতুন ব্যাকআপ আর্কাইভ</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  ব্যাকআপ আর্কাইভ হিস্টোরি
                </h3>
                {backups.map(bak => {
                  const validation = validationById[bak.id];
                  return (
                    <div
                      key={bak.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <FileCheck className="h-4 w-4 text-blue-600" />
                            <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">{bak.filename}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700 dark:text-slate-300 font-mono mt-1">
                            <span>সাইজ: {(bak.sizeBytes / 1024).toFixed(1)} KB</span>
                            <span>·</span>
                            <span>চেকসাম: {bak.checksumSha256.slice(0, 16)}...</span>
                            <span>·</span>
                            <span>{new Date(bak.createdAt).toLocaleString()}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={validatingBackupId !== null || restoringBackupId !== null}
                            onClick={async () => {
                              setValidatingBackupId(bak.id);
                              const res = await validateBackupSnapshot(bak.id);
                              if (res.validation) {
                                setValidationById(prev => ({ ...prev, [bak.id]: res.validation! }));
                              }
                              setValidatingBackupId(null);
                            }}
                            className="flex items-center gap-1.5 rounded-lg border border-blue-400 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-900 hover:bg-blue-100 disabled:opacity-60 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {validatingBackupId === bak.id ? 'যাচাই হচ্ছে...' : '১. ড্রাই-রান ভ্যালিডেশন'}
                          </button>

                          {validation?.valid && (
                            <button
                              type="button"
                              disabled={restoringBackupId !== null}
                              onClick={async () => {
                                setRestoringBackupId(bak.id);
                                await restoreFromBackup(bak.id, true);
                                setRestoringBackupId(null);
                              }}
                              className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              {restoringBackupId === bak.id
                                ? 'রিস্টোর হচ্ছে...'
                                : '২. নিশ্চিত রিস্টোর (প্রি-ব্যাকআপসহ)'}
                            </button>
                          )}
                        </div>
                      </div>

                      {validation && (
                        <div
                          className={`rounded-lg border p-3 text-xs font-mono space-y-1 ${
                            validation.valid
                              ? 'border-blue-200 bg-blue-50/70 text-blue-950 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200'
                              : 'border-red-200 bg-red-50/70 text-red-900 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200'
                          }`}
                        >
                          <p className="font-bold">
                            Schema: {validation.schemaVersion} · Checksum:{' '}
                            {validation.checksumValid ? 'VALID ✓' : 'INVALID ✕'}
                          </p>
                          <p>
                            Counts:{' '}
                            {Object.entries(validation.counts || {})
                              .map(([k, v]) => `${k}=${v}`)
                              .join(' · ')}
                          </p>
                          {validation.warnings.length > 0 && (
                            <p className="text-amber-700 dark:text-amber-300">
                              সতর্কতা: {validation.warnings.join('; ')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 9: SYSTEM SETTINGS, LINKS & BROADCAST CMS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-6">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    প্ল্যাটফর্ম, ডোমেইন লিংক ও জরুরি ব্রডকাস্ট সেটিংস
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    সাইটের হেডার ব্রডকাস্ট টেক্সট, ডোমেইন, যোগাযোগ নম্বর ও পেমেন্ট নম্বর এখান থেকে পরিবর্তন করুন।
                  </p>
                </div>

                <div className="space-y-4">
                  {/* 100% Free Platform Mode Toggle */}
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-950 dark:text-emerald-200">
                        <Gift className="h-4 w-4 text-emerald-600" />
                        <span>{isEn ? 'Platform 100% Free Mode' : 'সম্পূর্ণ সাইট ১০০% ফ্রি মোড (Platform 100% Free Mode)'}</span>
                      </div>
                      <p className="text-[11px] text-emerald-900 dark:text-emerald-300">
                        {isEn
                          ? 'When enabled, all marketplace products, ZIP downloads, and services remain free (৳0). Only organizational paid ad slots stay paid.'
                          : 'চালু থাকলে মার্কেটপ্লেস পণ্য, ডাউনলোড ও সকল সেবা ৳০ (বিনামূল্যে) পাওয়া যাবে। শুধুমাত্র প্রতিষ্ঠানের পেইড বিজ্ঞাপন স্লট পেইড থাকবে।'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateSystemSettings({
                          platformFreeMode: systemSettings.platformFreeMode === false
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold shrink-0 transition-colors ${
                        systemSettings.platformFreeMode !== false
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-white'
                      }`}
                    >
                      {systemSettings.platformFreeMode !== false ? (
                        <>
                          <ToggleRight className="h-4 w-4" /> {isEn ? '100% Free Active' : '১০০% ফ্রি চালু আছে'}
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="h-4 w-4" /> {isEn ? 'Free Mode Off (Paid)' : 'ফ্রি মোড বন্ধ (পেইড)'}
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      জরুরি ব্রডকাস্ট টেক্সট (ডান থেকে বামে চলমান ব্যানার)
                    </label>
                    <input
                      type="text"
                      value={systemSettings.emergencyBroadcast}
                      onChange={e => updateSystemSettings({ emergencyBroadcast: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        মূল ডোমেইন (Primary Domain)
                      </label>
                      <input
                        type="url"
                        value={systemSettings.primaryDomain}
                        onChange={e => updateSystemSettings({ primaryDomain: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        অফিসিয়াল ফোন / হোয়াটসঅ্যাপ
                      </label>
                      <input
                        type="text"
                        value={systemSettings.contactPhone}
                        onChange={e => updateSystemSettings({ contactPhone: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        অফিসিয়াল সাপোর্ট ইমেইল
                      </label>
                      <input
                        type="email"
                        value={systemSettings.contactEmail}
                        onChange={e => updateSystemSettings({ contactEmail: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        মার্চেন্ট বিকাশ নম্বর
                      </label>
                      <input
                        type="text"
                        value={systemSettings.merchantBkash}
                        onChange={e => updateSystemSettings({ merchantBkash: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        মার্চেন্ট নগদ নম্বর
                      </label>
                      <input
                        type="text"
                        value={systemSettings.merchantNagad}
                        onChange={e => updateSystemSettings({ merchantNagad: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        মার্চেন্ট রকেট নম্বর
                      </label>
                      <input
                        type="text"
                        value={systemSettings.merchantRocket}
                        onChange={e => updateSystemSettings({ merchantRocket: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        ফেসবুক পেজ লিংক
                      </label>
                      <input
                        type="url"
                        value={systemSettings.facebookUrl}
                        onChange={e => updateSystemSettings({ facebookUrl: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        ইউটিউব চ্যানেল লিংক
                      </label>
                      <input
                        type="url"
                        value={systemSettings.youtubeUrl}
                        onChange={e => updateSystemSettings({ youtubeUrl: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Infrastructure & Gateway Readiness (Status Flags Only — Zero Secrets) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Server className="h-5 w-5 text-blue-700" /> পেমেন্ট গেটওয়ে ও সার্ভার প্রস্তুতি স্ট্যাটাস
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    সার্ভার এনভায়রনমেন্ট অনুযায়ী অটো পেমেন্ট গেটওয়ে ও ডাটাবেজ সংযোগের বর্তমান অবস্থা (কোনো সিক্রেট কী প্রদর্শিত হয় না)।
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {[
                    { label: 'PostgreSQL / Cloud SQL', ok: gatewayStatus.cloudSqlConnected },
                    { label: 'Firebase Admin Auth', ok: gatewayStatus.firebaseAdminReady },
                    { label: 'SSLCommerz Merchant API', ok: gatewayStatus.sslcommerzConfigured },
                    { label: 'bKash Tokenized API', ok: gatewayStatus.bkashConfigured },
                    { label: 'Nagad Merchant API', ok: gatewayStatus.nagadConfigured },
                    { label: 'Auto Payment Settlement', ok: gatewayStatus.autoPaymentActive }
                  ].map(item => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <span className="font-bold text-slate-800 dark:text-slate-200">{item.label}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                          item.ok
                            ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300'
                            : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {item.ok ? 'সক্রিয় / প্রস্তুত' : 'ম্যানুয়াল রিভিউ মোড'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {activeTab === 'tutor_connect' && (
            <TutorAdminPanel idToken={idToken} isMasterSuperAdmin={isMasterSuperAdmin} />
          )}

          {activeTab === 'portal_deals' && (
            <AdminDealsManager idToken={idToken} language={language} canWrite={canWriteDeals} />
          )}

          {activeTab === 'portal_ai_tools' && (
            <AdminAiToolsManager idToken={idToken} language={language} canWrite={canWritePortalContent} />
          )}

          {activeTab === 'portal_bd_services' && (
            <AdminBdServicesManager idToken={idToken} language={language} canWrite={canWritePortalContent} />
          )}

          {activeTab === 'portal_guides' && (
            <AdminGuidesManager idToken={idToken} language={language} canWrite={canWritePortalContent} />
          )}

          {activeTab === 'portal_smart_tools' && (
            <AdminSmartToolsManager idToken={idToken} language={language} canWrite={canWritePortalContent} />
          )}

          {activeTab === 'portal_seo' && (
            <AdminSeoManager
              seoConfigs={seoConfigs}
              onSaveSeoConfig={updateSeoConfig}
              language={language}
              canWrite={canWriteSeo}
              ga4MeasurementId={systemSettings.ga4MeasurementId}
              gscVerificationToken={systemSettings.gscVerificationToken}
              onSaveSeoTelemetry={updateSeoTelemetrySettings}
            />
          )}

          {/* TAB: WEEKLY EDUCATION NEWS & JOB CIRCULARS (10+10 FRIDAY 6AM AUTOMATION) */}
          {activeTab === 'education_jobs_mgr' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-blue-700" />
                      <span>
                        {isEn
                          ? 'Weekly Education News & Job Circulars (Auto-Post Every Friday 6 AM BDT)'
                          : 'সাপ্তাহিক শিক্ষা খবর ও চাকরির বিজ্ঞাপন (প্রতি শুক্রবার সকাল ৬টা অটো-পোস্ট)'}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {eduSchedule
                        ? isEn
                          ? `Week: ${eduSchedule.currentWeekKey} · Next Auto-Post: ${new Date(
                              eduSchedule.nextFriday6AmBdtIso
                            ).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })} (BDT) · Total News: ${
                              eduSchedule.totalNews
                            } · Total Jobs: ${eduSchedule.totalJobs}`
                          : `চলতি সপ্তাহ: ${eduSchedule.currentWeekKey} · পরবর্তী অটো-পোস্ট: ${new Date(
                              eduSchedule.nextFriday6AmBdtIso
                            ).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })} (BDT) · মোট শিক্ষা খবর: ${
                              eduSchedule.totalNews
                            } · মোট চাকরি: ${eduSchedule.totalJobs}`
                        : isEn
                        ? '10 unique education news items + 10 teaching/education job circulars are published automatically every Friday at 06:00 AM (Asia/Dhaka).'
                        : 'প্রতি শুক্রবার সকাল ০৬:০০ মিনিটে (Asia/Dhaka) ১০টি শিক্ষা খবর + ১০টি শিক্ষা চাকরির বিজ্ঞাপন স্বয়ংক্রিয়ভাবে প্রকাশিত হয়।'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={loadEduJobsAdmin}
                      disabled={eduLoading}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${eduLoading ? 'animate-spin' : ''}`} /> {isEn ? 'Refresh' : 'রিফ্রেশ'}
                    </button>
                    <button
                      type="button"
                      onClick={handleRunWeeklyDigest}
                      disabled={eduRunningWeekly}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-800 disabled:opacity-60"
                    >
                      <Calendar className="h-4 w-4" />
                      <span>
                        {eduRunningWeekly
                          ? isEn
                            ? 'Publishing...'
                            : 'প্রকাশ হচ্ছে...'
                          : isEn
                          ? 'Publish 20 Posts Now (10+10)'
                          : 'এখনই ২০টি পোস্ট প্রকাশ করুন (১০+১০)'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Manual Add Form */}
                <form
                  onSubmit={handleCreateEduPost}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950 space-y-3"
                >
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Newspaper className="h-4 w-4 text-orange-600" />{' '}
                    {isEn ? 'Add Unique Education News or Job Circular' : 'নতুন ইউনিক শিক্ষা খবর বা চাকরির বিজ্ঞাপন যোগ করুন'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <select
                      value={eduPostType}
                      onChange={e => setEduPostType(e.target.value as 'education_news' | 'job_circular')}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      <option value="education_news">{isEn ? 'Education News' : 'শিক্ষা খবর (Education News)'}</option>
                      <option value="job_circular">{isEn ? 'Job Circular' : 'চাকরির বিজ্ঞাপন (Job Circular)'}</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={eduTitleBn}
                      onChange={e => setEduTitleBn(e.target.value)}
                      placeholder={isEn ? 'Bengali Title *' : 'বাংলা শিরোনাম *'}
                      className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={eduTitleEn}
                      onChange={e => setEduTitleEn(e.target.value)}
                      placeholder={isEn ? 'English Title (Optional)' : 'English Title (ঐচ্ছিক)'}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={eduOrgBn}
                      onChange={e => setEduOrgBn(e.target.value)}
                      placeholder={isEn ? 'Organization / Board (e.g. NTRCA)' : 'প্রতিষ্ঠান / বোর্ড (যেমন: NTRCA / মাধ্যমিক ও উচ্চশিক্ষা)'}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={eduDistrict}
                      onChange={e => setEduDistrict(e.target.value)}
                      placeholder={isEn ? 'District (All Bangladesh)' : 'জেলা (সারা বাংলাদেশ)'}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={eduDeadline}
                      onChange={e => setEduDeadline(e.target.value)}
                      placeholder={isEn ? 'Application Deadline (Optional)' : 'আবেদনের শেষ তারিখ (যদি থাকে)'}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={eduSalary}
                      onChange={e => setEduSalary(e.target.value)}
                      placeholder={isEn ? 'Salary Scale / Grade' : 'বেতন স্কেল / পদ সংখ্যা'}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="url"
                      value={eduApplyUrl}
                      onChange={e => setEduApplyUrl(e.target.value)}
                      placeholder={isEn ? 'Official Apply / Source URL' : 'অফিসিয়াল আবেদন / সূত্র লিংক'}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={eduVacancy}
                      onChange={e => setEduVacancy(e.target.value)}
                      placeholder={isEn ? 'Vacancies (e.g. 250)' : 'শূন্যপদ (যেমন: ২৫০টি)'}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={eduSummaryBn}
                      onChange={e => setEduSummaryBn(e.target.value)}
                      placeholder={isEn ? 'Short summary & eligibility...' : 'সংক্ষিপ্ত সারসংক্ষেপ ও যোগ্যতা...'}
                      className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={eduSubmitting}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {eduSubmitting
                      ? isEn
                        ? 'Publishing...'
                        : 'প্রকাশ হচ্ছে...'
                      : isEn
                      ? 'Publish Post'
                      : 'নতুন পোস্ট প্রকাশ করুন'}
                  </button>
                </form>

                {/* Existing Posts List */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[480px] overflow-y-auto">
                  {eduPosts.map(post => (
                    <div key={post.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                              post.postType === 'job_circular'
                                ? 'bg-orange-100 text-orange-900'
                                : 'bg-blue-100 text-blue-900'
                            }`}
                          >
                            {post.postType === 'job_circular'
                              ? isEn
                                ? 'Job Circular'
                                : 'চাকরি বিজ্ঞাপন'
                              : isEn
                              ? 'Education News'
                              : 'শিক্ষা খবর'}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500">{post.weekKey}</span>
                          {post.isAutoGenerated && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              {isEn ? 'Auto-Scheduled' : 'অটো-শিডিউল্ড'}
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          {isEn ? post.titleEn || post.titleBn : post.titleBn}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          {isEn ? post.organizationEn || post.organizationBn : post.organizationBn} · {post.district}{' '}
                          {post.deadline ? `· ${isEn ? 'Deadline' : 'শেষ তারিখ'}: ${post.deadline}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteEduPost(post.id)}
                        className="inline-flex items-center gap-1 rounded border border-red-300 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-50 shrink-0 dark:border-red-800 dark:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> {isEn ? 'Delete' : 'মুছুন'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: MOBILE NUMBER LOCATION LOOKUP TRACKER */}
          {activeTab === 'phone_tracker' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
                <div>
                  <h2 className="text-base font-extrabold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <LocateFixed className="h-5 w-5 text-blue-700" />
                    <span>
                      {isEn
                        ? 'Mobile Number Location & Telecom Intelligence Lookup'
                        : 'মোবাইল নম্বর অনুযায়ী লোকেশন ও টেলিকম অনুসন্ধান'}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {isEn
                      ? 'Look up any Bangladesh mobile number (01XXXXXXXXX) to inspect MNO prefix, consented profile district, site listings, and recent session region.'
                      : 'যেকোনো বাংলাদেশি মোবাইল নম্বর (01XXXXXXXXX) দিয়ে অপারেটর প্রিফিক্স, ইউজারের অনুমোদিত প্রোফাইল জেলা, সাইটের বিজ্ঞাপন ও সাম্প্রতিক সেশন অঞ্চল দেখুন।'}
                  </p>
                </div>

                <form onSubmit={handlePhoneLocationSearch} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="tel"
                    required
                    value={trackerPhone}
                    onChange={e => setTrackerPhone(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Enter mobile number (e.g. 017XXXXXXXX or 019XXXXXXXX)'
                        : 'মোবাইল নম্বর লিখুন (যেমন: 017XXXXXXXX বা 019XXXXXXXX)'
                    }
                    className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={trackerLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                  >
                    <Search className="h-4 w-4" />
                    <span>
                      {trackerLoading
                        ? isEn
                          ? 'Searching...'
                          : 'অনুসন্ধান চলছে...'
                        : isEn
                        ? 'Lookup Location & Records'
                        : 'লোকেশন ও তথ্য খুঁজুন'}
                    </span>
                  </button>
                </form>

                {trackerError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                    {trackerError}
                  </div>
                )}

                {trackerResult && (
                  <div className="space-y-5">
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                      {trackerResult.truthNotice}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                        <span className="text-slate-500 font-semibold">{isEn ? 'Number (E.164)' : 'নম্বর (E.164)'}</span>
                        <p className="font-mono text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {trackerResult.carrier.e164 || trackerResult.normalizedPhone}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                        <span className="text-slate-500 font-semibold">{isEn ? 'Telecom Carrier' : 'টেলিকম অপারেটর'}</span>
                        <p className="text-sm font-extrabold text-blue-700 dark:text-sky-400 mt-0.5">
                          {(isEn ? trackerResult.carrier.operatorNameEn : trackerResult.carrier.operatorNameBn) || '—'} ({trackerResult.carrier.prefix})
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                        <span className="text-slate-500 font-semibold">{isEn ? 'Network & Validity' : 'নেটওয়ার্ক ও বৈধতা'}</span>
                        <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
                          {trackerResult.carrier.isValidBdMobile
                            ? isEn
                              ? 'Valid BD Mobile ✓'
                              : 'বৈধ BD মোবাইল নম্বর ✓'
                            : isEn
                            ? 'Partial / International'
                            : 'আংশিক / আন্তর্জাতিক'}{' '}
                          · {trackerResult.carrier.networkType}
                        </p>
                      </div>
                    </div>

                    {/* Matched Users */}
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        {isEn
                          ? `Matched Registered Users (${trackerResult.matchedUsers.length})`
                          : `মিল পাওয়া নিবন্ধিত ইউজার (${trackerResult.matchedUsers.length})`}
                      </h3>
                      {trackerResult.matchedUsers.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          {isEn
                            ? 'No registered user account matched this phone number.'
                            : 'এই নম্বরের সাথে মিল কোনো ইউজার অ্যাকাউন্ট পাওয়া যায়নি।'}
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          {trackerResult.matchedUsers.map(u => (
                            <div key={u.uid} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 space-y-1">
                              <p className="font-extrabold text-slate-900 dark:text-white">{u.name} ({u.role})</p>
                              <p className="font-mono text-slate-600 dark:text-slate-400">{u.phone}</p>
                              <p className="font-bold text-blue-700 dark:text-sky-400">
                                {isEn ? 'Location:' : 'লোকেশন:'}{' '}
                                {[u.lastArea, u.lastDistrict, u.lastDivision].filter(Boolean).join(', ') ||
                                  (isEn ? 'District not set' : 'জেলা সেট করা নেই')}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {isEn ? 'Region/IP:' : 'অঞ্চল/IP:'} {u.lastIpRegion || '—'} ·{' '}
                                {isEn ? 'Source:' : 'উৎস:'} {u.lastLocationSource || '—'} ·{' '}
                                {isEn ? 'Consent:' : 'সম্মতি:'}{' '}
                                {u.locationConsentGranted ? (isEn ? 'Yes ✓' : 'হ্যাঁ ✓') : isEn ? 'No' : 'না'}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Matched Listings & Inquiries */}
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                        {isEn
                          ? `Listings, Directory & Inquiry Records (${trackerResult.matchedListings.length})`
                          : `বিজ্ঞাপন, ডিরেক্টরি ও লেনদেন অনুযায়ী অবস্থান (${trackerResult.matchedListings.length})`}
                      </h3>
                      {trackerResult.matchedListings.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          {isEn
                            ? 'No ads, directory profiles, or inquiries found for this number.'
                            : 'এই নম্বরের কোনো বিজ্ঞাপন বা ইনকোয়ারি রেকর্ড পাওয়া যায়নি।'}
                        </p>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                          {trackerResult.matchedListings.map(item => (
                            <div key={`${item.sourceType}-${item.id}`} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200 mr-2">
                                  {item.sourceType}
                                </span>
                                <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                                  {isEn ? 'Contact:' : 'সংযোগকারী:'} {item.contactName} ({item.phone})
                                </p>
                              </div>
                              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                {[item.upazila, item.district, item.division].filter(Boolean).join(', ') ||
                                  (isEn ? 'Area not specified' : 'অঞ্চল উল্লেখ নেই')}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Recent Visitor Sessions */}
                    {trackerResult.recentVisitorSessions.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                          {isEn
                            ? `Recent Visit & Session Logs (${trackerResult.recentVisitorSessions.length})`
                            : `সাম্প্রতিক ভিজিট ও সেশন লগ (${trackerResult.recentVisitorSessions.length})`}
                        </h3>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                          {trackerResult.recentVisitorSessions.map(s => (
                            <div key={s.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-slate-700 dark:text-slate-300">
                                {s.eventType} ({s.viewName}) · {[s.district, s.division, s.ipRegion].filter(Boolean).join(' / ') || 'BD'}
                              </span>
                              <span className="font-mono text-[11px] text-slate-500">
                                {s.deviceType || 'web'} · {new Date(s.createdAt).toLocaleString('en-GB')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
    </AdminShell>
  );
};
