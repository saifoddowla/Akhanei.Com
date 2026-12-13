/**
 * @license
 * Akhanei (এখানেই) — Bilingual Top Header, Emergency Broadcast Marquee, Overflow-Safe Nav & Quick Actions
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_ICON, handleMediaError } from '../../utils/media';
import {
  ShoppingBag,
  PlusCircle,
  Mail,
  Moon,
  Sun,
  LayoutDashboard,
  Store,
  User,
  LogIn,
  LogOut,
  Megaphone,
  Droplets,
  SearchCheck,
  Menu,
  X,
  MoreVertical,
  Lock,
  Building2,
  ShieldCheck,
  Sparkles,
  Tag,
  ShoppingCart,
  GraduationCap,
  Search,
  ChevronDown,
  Wrench,
  Calculator,
  Cpu,
  Globe,
  BookOpen,
  Home,
  TrendingUp,
  Briefcase
} from 'lucide-react';

interface HeaderProps {
  onOpenCart: () => void;
  onOpenPostAd: () => void;
  onOpenSearch?: () => void;
}

interface NavEntry {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isBlood?: boolean;
  responsiveCls?: string;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCart, onOpenPostAd, onOpenSearch }) => {
  const {
    currentView,
    setCurrentView,
    cart,
    currentUser,
    isStaffMember,
    logout,
    setIsAuthModalOpen,
    setAuthModalMode,
    setIsStaffLoginModalOpen,
    setIsPostRentalModalOpen,
    setIsPostLostFoundModalOpen,
    setActivePolicyModal,
    systemSettings,
    isDarkMode,
    toggleDarkMode,
    language,
    setLanguage,
    t
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [marketMenuOpen, setMarketMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const marketMenuRef = useRef<HTMLDivElement>(null);
  const cartItemCount = cart.length;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
      if (marketMenuRef.current && !marketMenuRef.current.contains(e.target as Node)) {
        setMarketMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreMenuOpen(false);
        setMobileMenuOpen(false);
        setMarketMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const highlightedHubButtons = [
    {
      id: 'hub_new',
      label: t('hub.new'),
      icon: Sparkles,
      activeCls: 'bg-[#0B2545] text-white shadow-sm ring-2 ring-sky-300 dark:ring-sky-700',
      idleCls:
        'bg-sky-50 text-[#0B2545] border border-sky-200 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800'
    },
    {
      id: 'hub_used',
      label: t('hub.used'),
      icon: Tag,
      activeCls: 'bg-[#DC2626] text-white shadow-sm ring-2 ring-red-300 dark:ring-red-700',
      idleCls:
        'bg-orange-50 text-orange-950 border border-orange-200 hover:bg-orange-100 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-800'
    },
    {
      id: 'hub_buy',
      label: t('hub.buy'),
      icon: ShoppingCart,
      activeCls: 'bg-[#0284C7] text-white shadow-sm ring-2 ring-sky-300 dark:ring-sky-700',
      idleCls:
        'bg-blue-50 text-blue-900 border border-blue-200 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800'
    },
    {
      id: 'hub_sell',
      label: t('hub.sell'),
      icon: Store,
      activeCls: 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-300 dark:ring-amber-700',
      idleCls:
        'bg-amber-50 text-amber-950 border border-amber-200 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800'
    }
  ];

  // Primary responsive desktop links (no wrapping, zero horizontal collision from 1024px–1920px)
  const primaryDesktopLinks: NavEntry[] = [
    { id: 'home', label: t('nav.home'), icon: Home, responsiveCls: 'hidden xl:flex' },
    { id: 'education_jobs', label: t('nav.education_jobs'), icon: Briefcase, responsiveCls: 'flex' },
    { id: 'tools', label: t('nav.tools'), icon: Wrench, responsiveCls: 'flex' },
    { id: 'calculators', label: t('nav.calculators'), icon: Calculator, responsiveCls: 'flex' },
    { id: 'deals', label: t('nav.deals'), icon: Tag, responsiveCls: 'hidden min-[1420px]:flex' },
    { id: 'ai_tools', label: t('nav.ai_tools'), icon: Cpu, responsiveCls: 'hidden min-[1420px]:flex' },
    { id: 'marketplace', label: t('nav.marketplace'), icon: Store, responsiveCls: 'flex' }
  ];

  const portalDropdownLinks: NavEntry[] = [
    { id: 'home', label: t('nav.home'), icon: Home, responsiveCls: 'xl:hidden' },
    { id: 'deals', label: t('nav.deals'), icon: Tag, responsiveCls: 'min-[1420px]:hidden' },
    { id: 'ai_tools', label: t('nav.ai_tools'), icon: Cpu, responsiveCls: 'min-[1420px]:hidden' },
    { id: 'bd_services', label: t('nav.bd_services'), icon: Globe },
    { id: 'guides', label: t('nav.guides'), icon: BookOpen }
  ];

  const marketCommunityLinks: NavEntry[] = [
    { id: 'classifieds', label: t('nav.classifieds'), icon: ShoppingBag },
    { id: 'rentals', label: t('nav.rentals'), icon: Building2 },
    { id: 'lost_found', label: t('nav.lost_found'), icon: SearchCheck },
    { id: 'blood_donors', label: t('nav.blood_donors'), icon: Droplets, isBlood: true },
    { id: 'directory', label: t('nav.directory'), icon: Store }
  ];

  const businessEarnLinks: NavEntry[] = [
    { id: 'advertise', label: t('nav.advertise'), icon: Megaphone },
    { id: 'affiliate', label: t('nav.affiliate'), icon: TrendingUp }
  ];

  const mobilePortalLinks: NavEntry[] = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'education_jobs', label: t('nav.education_jobs'), icon: Briefcase },
    { id: 'tools', label: t('nav.tools'), icon: Wrench },
    { id: 'calculators', label: t('nav.calculators'), icon: Calculator },
    { id: 'deals', label: t('nav.deals'), icon: Tag },
    { id: 'ai_tools', label: t('nav.ai_tools'), icon: Cpu },
    { id: 'bd_services', label: t('nav.bd_services'), icon: Globe },
    { id: 'guides', label: t('nav.guides'), icon: BookOpen }
  ];

  const mobileMarketLinks: NavEntry[] = [
    { id: 'marketplace', label: t('nav.marketplace'), icon: Store },
    ...marketCommunityLinks,
    ...businessEarnLinks
  ];

  const handleNavClick = (id: string) => {
    if (id === 'marketplace') {
      setCurrentView('marketplace', { marketCategory: 'all' });
    } else if (id === 'classifieds') {
      setCurrentView('classifieds', { subFilter: 'all', category: 'all', condition: 'all' });
    } else {
      setCurrentView(id);
    }
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    setMarketMenuOpen(false);
  };

  const handleOpenDashboard = () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (currentUser.role === 'master_super_admin') {
      setCurrentView('master_root');
    } else if (isStaffMember) {
      setCurrentView('admin');
    } else if (currentUser.role === 'approved_vendor') {
      setCurrentView('vendor_portal');
    } else if (currentUser.role === 'advertiser') {
      setCurrentView('advertise');
    } else if (currentUser.role === 'affiliate_marketer') {
      setCurrentView('affiliate');
    } else {
      setCurrentView('user_dashboard');
    }
  };

  const handleOpenStaffPortal = () => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    if (currentUser && currentUser.role === 'master_super_admin') {
      setCurrentView('master_root');
    } else if (currentUser && isStaffMember) {
      setCurrentView('admin');
    } else {
      setIsStaffLoginModalOpen(true);
    }
  };

  const displayEmail =
    systemSettings.contactEmail && systemSettings.contactEmail !== 'akhanei.shob@gmail.com'
      ? systemSettings.contactEmail
      : 'info.akhanei@gmail.com';

  const marketMenuViews = new Set([
    'hub_new',
    'hub_used',
    'hub_buy',
    'hub_sell',
    'classifieds',
    'rentals',
    'lost_found',
    'blood_donors',
    'directory',
    'bd_services',
    'guides',
    'advertise',
    'affiliate'
  ]);

  const renderDropdownNavButton = (item: NavEntry) => {
    const Icon = item.icon;
    const active = currentView === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        className={`${item.responsiveCls || 'flex'} w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-bold transition-colors ${
          active
            ? 'bg-sky-50 text-[#0284C7] dark:bg-slate-800 dark:text-sky-300'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
        }`}
      >
        <Icon
          className={`h-3.5 w-3.5 shrink-0 ${
            item.isBlood
              ? 'text-[#DC2626]'
              : active
              ? 'text-[#0284C7] dark:text-sky-300'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        />
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 transition-colors">
      {/* 1. Right-to-Left Scrolling Broadcast Bar */}
      <div className="bg-[#0B2545] text-white text-[11px] sm:text-xs font-semibold py-1 sm:py-1.5 px-2.5 sm:px-3 overflow-hidden marquee-container">
        <div className="mx-auto max-w-[1440px] flex items-center gap-2 sm:gap-3 overflow-hidden">
          <span className="inline-flex items-center gap-1 rounded bg-[#DC2626] px-2 py-0.5 text-[11px] sm:text-xs font-extrabold text-white shrink-0 z-10 shadow-sm">
            <Megaphone className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>{t('header.urgent')}</span>
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="animate-marquee-rtl text-[11px] sm:text-xs tracking-wide">
              {systemSettings.emergencyBroadcast}
            </div>
          </div>
          <a
            href={`mailto:${displayEmail}`}
            className="hidden md:inline-flex items-center gap-1 font-mono text-[11px] font-bold text-sky-200 hover:text-white shrink-0 z-10"
          >
            <Mail className="h-3 w-3 text-sky-400" />
            <span>{displayEmail}</span>
          </a>
        </div>
      </div>

      {/* 2. Main Single-Row Overflow-Safe Header */}
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2">
        {/* Zone 1: Brand Logo (Compact square icon on tiny phones, full wordmark on >=420px) */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          aria-label={t('nav.home')}
          className="flex items-center shrink-0 group"
        >
          <img
            src={BRAND_LOGO_ICON}
            alt="Akhanei.Com"
            width={36}
            height={36}
            onError={e => handleMediaError(e, BRAND_LOGO_IMAGE)}
            className="min-[420px]:hidden h-9 w-9 rounded-xl object-contain shadow-sm"
          />
          <img
            src={BRAND_LOGO_IMAGE}
            alt="Akhanei.Com"
            width={132}
            height={44}
            onError={e => handleMediaError(e, BRAND_LOGO_ICON)}
            className="hidden min-[420px]:block h-9 sm:h-10 xl:h-11 w-auto max-w-[100px] sm:max-w-[116px] rounded-xl object-contain shadow-sm transition-transform group-hover:scale-[1.02]"
          />
        </button>

        {/* Zone 2: Responsive Single-Line Desktop Nav Links + Categorized Explore Dropdown */}
        <nav
          aria-label={t('header.primary_nav_aria')}
          className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-1 text-[13px] font-bold text-slate-700 dark:text-slate-200"
        >
          {primaryDesktopLinks.map(item => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`${item.responsiveCls || 'flex'} items-center gap-1 whitespace-nowrap shrink-0 px-2 py-1.5 rounded-lg transition-colors ${
                  active
                    ? 'bg-[#0B2545] text-white dark:bg-sky-600'
                    : 'hover:bg-sky-50 hover:text-[#0B2545] dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Dropdown for Secondary Portal Hubs, Classifieds, Rentals, Blood Donors, Directory & Earn */}
          <div className="relative shrink-0" ref={marketMenuRef}>
            <button
              type="button"
              onClick={() => {
                setMarketMenuOpen(prev => !prev);
                setMoreMenuOpen(false);
              }}
              aria-expanded={marketMenuOpen}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg transition-colors ${
                marketMenuViews.has(currentView)
                  ? 'bg-sky-100 text-[#0B2545] dark:bg-slate-800 dark:text-sky-300'
                  : 'hover:bg-sky-50 hover:text-[#0B2545] dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <span>{t('nav.more_market')}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform ${marketMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {marketMenuOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-11 z-50 w-80 max-w-[calc(100vw-24px)] max-h-[calc(100dvh-110px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900 space-y-2.5">
                {/* 4 Condition Hubs */}
                <div className="space-y-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('nav.quick_hubs')}
                  </p>
                  <div className="grid grid-cols-4 gap-1">
                    {highlightedHubButtons.map(btn => {
                      const HubIcon = btn.icon;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          onClick={() => handleNavClick(btn.id)}
                          className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-extrabold text-center transition-colors ${
                            currentView === btn.id ? btn.activeCls : btn.idleCls
                          }`}
                        >
                          <HubIcon className="h-3 w-3 shrink-0" />
                          <span className="truncate max-w-full">{btn.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Portal & Discovery Group */}
                <div className="space-y-0.5">
                  <p className="px-2.5 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                    {t('nav.group_portal')}
                  </p>
                  {portalDropdownLinks.map(renderDropdownNavButton)}
                </div>

                {/* Marketplace, Classifieds, Rentals & Civic Group */}
                <div className="space-y-0.5 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                  <p className="px-2.5 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('nav.group_market')}
                  </p>
                  {marketCommunityLinks.map(renderDropdownNavButton)}
                </div>

                {/* Business & Earn + TutorConnect on lg */}
                <div className="space-y-0.5 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                  <p className="px-2.5 pb-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('nav.group_business')}
                  </p>
                  {businessEarnLinks.map(renderDropdownNavButton)}
                  <button
                    type="button"
                    onClick={() => handleNavClick('tutorconnect')}
                    className={`xl:hidden w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-extrabold transition-colors ${
                      currentView === 'tutorconnect'
                        ? 'bg-emerald-700 text-white'
                        : 'text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                    <span>{t('nav.tutorconnect')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('tutorconnect')}
            className={`hidden xl:flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[13px] font-extrabold transition-colors ${
              currentView === 'tutorconnect'
                ? 'bg-emerald-700 text-white ring-2 ring-emerald-300'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            <span>{t('nav.tutorconnect')}</span>
          </button>
        </nav>

        {/* Zone 3: Right Actions — Search, BN/EN, Post Free Ad, Login, Cart, Dark/Light, Quick/Mobile Menu */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={t('header.search')}
              title={`${t('header.search')} (Ctrl+K)`}
              className="min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-sky-50 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors shrink-0"
            >
              <Search className="h-4 w-4 text-[#0284C7] dark:text-sky-400" />
            </button>
          )}

          {/* Language Switcher: BN | EN */}
          <div
            role="group"
            aria-label={t('header.lang_switch_label')}
            className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              className={`px-1.5 sm:px-2 py-1 rounded-lg text-[11px] font-extrabold transition-colors whitespace-nowrap ${
                language === 'bn'
                  ? 'bg-[#0B2545] text-white dark:bg-sky-600'
                  : 'text-slate-700 hover:text-[#0B2545] dark:text-slate-300'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-1.5 sm:px-2 py-1 rounded-lg text-[11px] font-extrabold transition-colors whitespace-nowrap ${
                language === 'en'
                  ? 'bg-[#0B2545] text-white dark:bg-sky-600'
                  : 'text-slate-700 hover:text-[#0B2545] dark:text-slate-300'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenPostAd}
            className="hidden md:flex items-center gap-1 rounded-xl bg-[#DC2626] px-2.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
          >
            <PlusCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{t('nav.post_free_ad')}</span>
          </button>

          {!currentUser ? (
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="min-h-[36px] sm:min-h-[38px] flex items-center gap-1 rounded-xl bg-[#0284C7] px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-white shadow-sm hover:bg-[#0B2545] transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>{t('header.login')}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleOpenDashboard}
                className="min-h-[36px] sm:min-h-[38px] flex items-center gap-1 rounded-xl border border-[#0284C7] bg-sky-50 px-2 sm:px-2.5 py-1.5 text-xs font-bold text-[#0B2545] hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-200 transition-colors whitespace-nowrap"
              >
                {isStaffMember ? (
                  <LayoutDashboard className="h-4 w-4 text-[#0284C7] shrink-0" />
                ) : currentUser.role === 'approved_vendor' ? (
                  <Store className="h-4 w-4 text-[#0284C7] shrink-0" />
                ) : (
                  <User className="h-4 w-4 text-[#0284C7] shrink-0" />
                )}
                <span className="hidden md:inline max-w-[84px] truncate">{currentUser.name}</span>
                <span className="md:hidden text-[11px]">{t('header.dashboard')}</span>
              </button>

              <button
                type="button"
                onClick={logout}
                title={t('header.logout')}
                aria-label={t('header.logout')}
                className="hidden sm:flex min-h-[38px] items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300 transition-colors whitespace-nowrap"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={t('header.cart')}
            className="relative min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-xl border border-slate-300 bg-white p-1.5 text-slate-800 hover:bg-sky-50 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors shrink-0"
          >
            <ShoppingBag className="h-4 w-4 text-[#0B2545] dark:text-sky-400" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#DC2626] text-[11px] font-bold text-white shadow-sm">
                {cartItemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? t('header.theme_light') : t('header.theme_dark')}
            title={isDarkMode ? t('header.theme_light') : t('header.theme_dark')}
            className="hidden sm:flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-slate-300 bg-white p-1.5 text-slate-800 hover:bg-sky-50 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
          >
            {isDarkMode ? <Sun className="h-4 w-4 text-orange-400" /> : <Moon className="h-4 w-4 text-[#0B2545]" />}
          </button>

          {/* Desktop 3-Dot Quick Actions Menu Trigger (Hidden <xl so mobile/tablet uses unified Hamburger menu) */}
          <div className="relative hidden xl:block" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => {
                setMoreMenuOpen(prev => !prev);
                setMobileMenuOpen(false);
                setMarketMenuOpen(false);
              }}
              aria-label={t('header.quick_menu')}
              aria-expanded={moreMenuOpen}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
            >
              <MoreVertical className="h-5 w-5" />
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 top-12 z-50 w-64 max-w-[calc(100vw-24px)] max-h-[calc(100dvh-100px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-slate-900 space-y-1">
                <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 mb-1">
                  {t('header.quick_menu')}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onOpenPostAd();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#DC2626] hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <PlusCircle className="h-4 w-4 shrink-0" />
                  <span>{t('nav.post_free_ad')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setIsPostRentalModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#0B2545] hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/40"
                >
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>{t('header.post_rental')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setIsPostLostFoundModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-sky-800 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950/40"
                >
                  <SearchCheck className="h-4 w-4 shrink-0" />
                  <span>{t('header.post_lost_found')}</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                <button
                  type="button"
                  onClick={handleOpenDashboard}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <User className="h-4 w-4 shrink-0" />
                  <span>{currentUser ? t('header.dashboard') : t('header.login_register')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenStaffPortal}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-slate-900 hover:bg-slate-100 dark:text-amber-300 dark:hover:bg-slate-800"
                >
                  <Lock className="h-4 w-4 text-[#DC2626] shrink-0" />
                  <span>{t('header.staff_portal')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActivePolicyModal('privacy');
                    setMoreMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ShieldCheck className="h-4 w-4 text-[#0284C7] shrink-0" />
                  <span>{t('header.privacy_terms')}</span>
                </button>

                {currentUser && (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    <span>{t('header.logout')}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Mobile / Tablet 3-Line Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(prev => !prev);
              setMoreMenuOpen(false);
              setMarketMenuOpen(false);
            }}
            className="xl:hidden min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 transition-colors shrink-0"
            aria-label={mobileMenuOpen ? t('header.menu_close') : t('header.menu_open')}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-3 sm:px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900 xl:hidden max-h-[calc(100dvh-105px)] overflow-y-auto overscroll-contain space-y-3.5 shadow-xl">
          {/* Quick Account & Theme Controls */}
          <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800 sm:hidden">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {isDarkMode ? (
                <Sun className="h-3.5 w-3.5 text-orange-400 shrink-0" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#0B2545] shrink-0" />
              )}
              <span>{isDarkMode ? t('header.theme_light') : t('header.theme_dark')}</span>
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>{t('header.logout')}</span>
              </button>
            )}
          </div>

          {/* 4 Condition Quick Hubs */}
          <div className="space-y-1.5">
            <p className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('nav.quick_hubs')}
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {highlightedHubButtons.map(btn => {
                const Icon = btn.icon;
                const active = currentView === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => handleNavClick(btn.id)}
                    className={`min-h-[40px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[11px] font-extrabold transition-all ${
                      active ? btn.activeCls : btn.idleCls
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate max-w-full">{btn.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 1: Smart Portal & Tools */}
          <div className="space-y-1.5">
            <p className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
              {t('nav.group_portal')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {mobilePortalLinks.map(item => {
                const Icon = item.icon;
                const active = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`min-h-[42px] flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#0B2545] text-white dark:bg-sky-600'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 2: Marketplace, Community & TutorConnect */}
          <div className="space-y-1.5">
            <p className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('nav.group_market')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {mobileMarketLinks.map(item => {
                const Icon = item.icon;
                const active = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`min-h-[42px] flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#0284C7] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        item.isBlood && !active ? 'text-[#DC2626]' : ''
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleNavClick('tutorconnect')}
                className={`min-h-[42px] col-span-2 sm:col-span-1 flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-extrabold text-white shadow-sm transition-colors ${
                  currentView === 'tutorconnect'
                    ? 'bg-emerald-700 ring-2 ring-emerald-300'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <GraduationCap className="h-4 w-4 shrink-0" />
                <span className="truncate">{t('nav.tutorconnect')}</span>
              </button>
            </div>
          </div>

          {/* Quick Post & Admin / Policy Actions */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  onOpenPostAd();
                  setMobileMenuOpen(false);
                }}
                className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] px-3 py-2 text-xs font-extrabold text-white shadow-sm"
              >
                <PlusCircle className="h-4 w-4 shrink-0" />
                <span>{t('nav.post_free_ad')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPostRentalModalOpen(true);
                }}
                className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-[#0B2545] dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200"
              >
                <Building2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>{t('header.post_rental')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPostLostFoundModalOpen(true);
                }}
                className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <SearchCheck className="h-4 w-4 shrink-0 text-[#0284C7]" />
                <span>{t('header.post_lost_found')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleOpenStaffPortal}
                className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl bg-[#0B2545] px-3 py-2 text-xs font-bold text-white dark:bg-slate-800"
              >
                <Lock className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                <span>{t('header.staff_portal')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePolicyModal('privacy');
                  setMobileMenuOpen(false);
                }}
                className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ShieldCheck className="h-4 w-4 text-[#0284C7] shrink-0" />
                <span>{t('header.privacy_terms')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
