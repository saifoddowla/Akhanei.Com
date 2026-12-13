/**
 * @license
 * Akhanei (এখানেই) — Dedicated SaaS Administration Shell (Deep Navy #0B2545 · Sky Blue #0284C7 · Alert Red #DC2626)
 */

import React, { useState } from 'react';
import {
  Menu,
  X,
  Moon,
  Sun,
  Globe,
  LogOut,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { BRAND_LOGO_ICON, BRAND_LOGO_IMAGE, handleMediaError } from '../../utils/media';

export interface AdminNavItem {
  id: string;
  label: string;
  group: 'executive' | 'portal' | 'marketplace' | 'finance' | 'system';
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface AdminShellProps {
  title: string;
  subtitle: string;
  userName: string;
  userEmail: string;
  userRole: string;
  isMasterRoot: boolean;
  isReadOnlyAnalyst?: boolean;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  language: 'bn' | 'en';
  onToggleLanguage: (lang: 'bn' | 'en') => void;
  onBackToSite: () => void;
  onLogout: () => void;
  headerActions?: React.ReactNode;
  navItems: AdminNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}

const GROUP_LABELS: Record<AdminNavItem['group'], { bn: string; en: string }> = {
  executive: { bn: 'এক্সিকিউটিভ ও রিপোর্ট', en: 'Executive & Telemetry' },
  portal: { bn: 'স্মার্ট পোর্টাল ও কনটেন্ট', en: 'Portal Content & Tools' },
  marketplace: { bn: 'মার্কেট ও মডারেশন', en: 'Marketplace & Moderation' },
  finance: { bn: 'বিজ্ঞাপন, কমিশন ও লেজার', en: 'Ads, Commissions & Ledger' },
  system: { bn: 'ইউজার, SEO ও সিস্টেম', en: 'Users, SEO & System' }
};

export const AdminShell: React.FC<AdminShellProps> = ({
  title,
  subtitle,
  userName,
  userEmail,
  userRole,
  isMasterRoot,
  isReadOnlyAnalyst = false,
  isDarkMode,
  onToggleDarkMode,
  language,
  onToggleLanguage,
  onBackToSite,
  onLogout,
  headerActions,
  navItems,
  activeTab,
  onSelectTab,
  children
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isEn = language === 'en';

  const groups: AdminNavItem['group'][] = ['executive', 'portal', 'marketplace', 'finance', 'system'];

  const handleSelect = (id: string) => {
    onSelectTab(id);
    setMobileNavOpen(false);
  };

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col justify-between bg-[#0B2545] text-white">
      <div className="flex-1 min-h-0 flex flex-col p-4 pb-2">
        {/* Brand Block */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2.5 text-left group"
          >
            <img
              src={BRAND_LOGO_ICON}
              alt="Akhanei.Com"
              width={36}
              height={36}
              onError={e => handleMediaError(e, BRAND_LOGO_IMAGE)}
              className="h-9 w-9 rounded-xl bg-white p-0.5 object-contain shadow-sm"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-white">
                  Akhanei.Com
                </span>
                <span className="rounded bg-[#0284C7] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  ADMIN
                </span>
              </div>
              <p className="text-[11px] font-medium text-sky-200/90">
                {isMasterRoot
                  ? isEn ? 'Master Root Console' : 'মাস্টার রুট কন্ট্রোল'
                  : isEn ? 'Control Center' : 'অ্যাডমিন কন্ট্রোল'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close admin sidebar"
            className="lg:hidden rounded-lg p-1.5 text-sky-200 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 min-h-0 overflow-y-auto space-y-4 pt-3 pr-1">
          {groups.map(groupKey => {
            const items = navItems.filter(item => item.group === groupKey);
            if (items.length === 0) return null;
            return (
              <div key={groupKey} className="space-y-1">
                <p className="px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-300/80">
                  {isEn ? GROUP_LABELS[groupKey].en : GROUP_LABELS[groupKey].bn}
                </p>
                {items.map(item => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`group flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-all ${
                        active
                          ? 'bg-[#0284C7] text-white shadow-md shadow-sky-950/40'
                          : 'text-slate-200 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-sky-300'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 ? (
                        <span className="rounded-full bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-extrabold text-white shrink-0">
                          {item.badge}
                        </span>
                      ) : active ? (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-80" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Quick Return & Session Footer */}
      <div className="border-t border-white/10 p-3.5 space-y-2">
        <div className="rounded-xl bg-white/5 px-3 py-2 text-[11px]">
          <p className="font-bold text-white truncate">{userName}</p>
          <p className="font-mono text-[10px] text-sky-200 truncate">{userEmail}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-[11px] font-bold text-sky-100 hover:bg-white/15 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{isEn ? 'Public Site' : 'মূল সাইট'}</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#DC2626]/90 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-[#DC2626] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{isEn ? 'Logout' : 'লগআউট'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen border-r border-slate-200 dark:border-slate-800 shadow-lg">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Dedicated SaaS Admin Topbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open admin navigation"
                className="lg:hidden rounded-xl border border-slate-300 bg-slate-50 p-2 text-[#0B2545] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#0284C7] shrink-0" />
                  <h1 className="text-base sm:text-lg font-extrabold text-[#0B2545] dark:text-white truncate">
                    {title}
                  </h1>
                  <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase text-[#0284C7] dark:bg-sky-950 dark:text-sky-300">
                    {userRole.replace(/_/g, ' ')}
                  </span>
                  {isMasterRoot && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#DC2626] dark:bg-red-950 dark:text-red-300">
                      <ShieldAlert className="h-3 w-3" /> MASTER ROOT · NOINDEX
                    </span>
                  )}
                  {isReadOnlyAnalyst && (
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      READ-ONLY ANALYST
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{subtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {headerActions}

              <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => onToggleLanguage('bn')}
                  className={`rounded-lg px-2 py-1 text-[11px] font-extrabold transition-colors ${
                    language === 'bn'
                      ? 'bg-[#0B2545] text-white dark:bg-[#0284C7]'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLanguage('en')}
                  className={`rounded-lg px-2 py-1 text-[11px] font-extrabold transition-colors ${
                    language === 'en'
                      ? 'bg-[#0B2545] text-white dark:bg-[#0284C7]'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label="Toggle Dark Mode"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 bg-white text-[#0B2545] hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300"
              >
                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B2545] hover:border-[#0284C7] hover:text-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Globe className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>{isEn ? 'Live Portal' : 'লাইভ সাইট'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};
