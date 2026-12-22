import React from 'react';
import {
  BarChart3,
  LogOut,
  Moon,
  Settings,
  Sun,
  UserCheck,
  Users,
} from 'lucide-react';
import { TPQ_EMBLEM_URL } from '../data/seed';
import { DashboardTab, ThemeMode, UserSession } from '../types/evoting';
import { getRoleLabel } from '../utils/storage';

interface DashboardShellProps {
  session: UserSession;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

interface NavItem {
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'ringkasan', label: 'Ringkasan', icon: BarChart3 },
  { id: 'kandidat', label: 'Kandidat', icon: Users },
  { id: 'dpt', label: 'DPT', icon: UserCheck },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings, adminOnly: true },
];

export function DashboardShell({
  session,
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  onLogout,
  children,
}: DashboardShellProps) {
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || session.role === 'admin'
  );

  const roleBadgeSidebarCls =
    session.role === 'admin'
      ? 'bg-[#E89B5B]/20 text-[#FCD9B6]'
      : session.role === 'kepsek'
        ? 'bg-[#16A34A]/25 text-[#BBF7D0]'
        : 'bg-white/15 text-slate-100';

  const roleBadgeMobileCls =
    session.role === 'admin'
      ? 'bg-[#2F5D7C]/12 text-[#1E3A52] dark:bg-[#2F5D7C]/35 dark:text-slate-100'
      : session.role === 'kepsek'
        ? 'bg-[#16A34A]/12 text-[#15803D] dark:bg-[#16A34A]/25 dark:text-[#86EFAC]'
        : 'bg-[#E89B5B]/18 text-[#9A3412] dark:bg-[#E89B5B]/25 dark:text-[#FCD9B6]';

  const activeLabel =
    visibleItems.find((i) => i.id === activeTab)?.label || 'Ringkasan';

  return (
    <div className="no-print bg-canvas-pattern flex min-h-screen text-[var(--text-main)]">
      {/* Rich Dusty Navy Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-[#1E3A52] via-[#1B3449] to-[#142738] text-slate-100 shadow-xl shadow-[#1E3A52]/15 dark:border-r dark:border-slate-800 md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <img
            src={TPQ_EMBLEM_URL}
            alt="Lambang TPQ Ulul Albab"
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-xl bg-white object-contain p-0.5 shadow-sm"
          />
          <div className="min-w-0">
            <span className="block truncate text-base font-bold leading-tight tracking-tight text-white whitespace-nowrap">
              TPQ Ulul Albab
            </span>
            <span className="block truncate text-[11px] text-slate-300">
              Panel E-Voting
            </span>
          </div>
        </div>

        <nav
          aria-label="Navigasi dashboard"
          className="flex flex-1 flex-col gap-1.5 p-3.5"
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#1E3A52] shadow-md shadow-black/15'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-[#E89B5B]' : 'text-slate-300'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 bg-black/12 p-4">
          <div className="mb-3 rounded-xl border border-white/10 bg-white/8 p-3">
            <span
              className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${roleBadgeSidebarCls}`}
            >
              {getRoleLabel(session.role)}
            </span>
            <p className="mt-2 truncate text-xs font-semibold text-white">
              {session.nama}
            </p>
            <p className="font-mono-num text-[11px] text-slate-300">
              @{session.username}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/18 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout / Ganti Role</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact sticky top header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/88 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/88 md:h-16 md:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={TPQ_EMBLEM_URL}
              alt="Lambang TPQ Ulul Albab"
              referrerPolicy="no-referrer"
              className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-0.5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 md:hidden"
            />
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-500 dark:text-slate-400 md:inline">
                E-Voting
              </span>
              <span className="hidden text-slate-300 dark:text-slate-700 md:inline">/</span>
              <span className="truncate font-bold text-[#1E3A52] dark:text-slate-100">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold md:hidden whitespace-nowrap ${roleBadgeMobileCls}`}
            >
              {getRoleLabel(session.role)}
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#E89B5B]" />
              ) : (
                <Moon className="h-4 w-4 text-[#2F5D7C]" />
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 md:hidden whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only">Keluar</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 md:px-8 md:pb-12 md:pt-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
      >
        <div
          className={`grid h-16 items-center ${
            visibleItems.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-[#2F5D7C] dark:text-[#E89B5B]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
