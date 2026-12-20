import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Archive,
  BookOpen,
  Compass,
  FileSearch,
  Globe,
  Inbox,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  Map,
  Menu,
  Mic,
  Moon,
  PenTool,
  Repeat,
  Scale,
  Scissors,
  Sun,
  Waves,
  Wrench,
  X,
  AlertOctagon,
} from 'lucide-react';
import { getRouteMeta, NAV_GROUPS } from '../config/routes';
import { useWorkspace } from '../context/WorkspaceContext';

const ROUTE_ICONS: Record<string, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  '/': LayoutDashboard,
  '/inbox': Inbox,
  '/en/shadowing': Mic,
  '/en/errors': AlertOctagon,
  '/en/ielts': BookOpen,
  '/scripts/hooks': PenTool,
  '/scripts/audit': Scissors,
  '/scripts/sources': FileSearch,
  '/scripts/ctas': Repeat,
  '/geo/shrinking': Waves,
  '/geo/borders': Map,
  '/geo/comparisons': Scale,
  '/geo/archive': Archive,
  '/skills/builder': Wrench,
  '/skills/library': Library,
};

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const routeMeta = getRouteMeta(location.pathname);
  const { user, authReady, darkMode, toggleDarkMode, signInWithGoogle, signOutUser, toast } =
    useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <NavLink
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-slate-900 dark:text-slate-100 whitespace-nowrap"
        >
          <img
            src="/src/assets/images/geography_study_avatar_1797784165141.jpg"
            alt="شعار مركز أسامة"
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <span className="font-display font-semibold text-[15px] tracking-tight">
            مركز أسامة الشخصي
          </span>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="إغلاق القائمة الجانبية"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="التنقل الرئيسي — 15 صفحة"
        className="flex-1 overflow-y-auto px-3 py-2.5 space-y-3"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="space-y-0.5">
            <div className="px-2.5 pb-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {group.label}
            </div>
            <ul className="space-y-0.5">
              {group.routes.map((route) => {
                const Icon = ROUTE_ICONS[route.path] || Compass;
                return (
                  <li key={route.path}>
                    <NavLink
                      to={route.path}
                      end={route.path === '/'}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] leading-snug transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-[#f0f7f7] dark:bg-[#0f5c5c]/25 text-[#0f5c5c] dark:text-[#6fd1d1] font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                      <span className="truncate">{route.shortLabel}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        {authReady && user ? (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                {user.displayName || 'مستخدم مسجّل'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                متصل بـ Firestore
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              aria-label="تسجيل الخروج"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1a232d] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            دخول Google للمزامنة
          </button>
        )}
        <div className="flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Globe className="w-3 h-3" aria-hidden="true" />
            لا تضع بيانات سرية
          </span>
          <span className="font-mono tabular-nums">15 صفحة</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f6f7f9] dark:bg-[#0d1217] text-slate-900 dark:text-slate-100">
      {/* Desktop Fixed Right Sidebar (RTL) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#121820] border-l border-slate-200 dark:border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full bg-white dark:bg-[#121820] border-l border-slate-200 dark:border-slate-800 shadow-xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-[#121820]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="فتح القائمة الجانبية"
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 -mr-1 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                {routeMeta.sectionLabel}
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {routeMeta.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <NavLink
              to="/inbox"
              className="px-3.5 py-1.5 rounded-lg bg-[#0f5c5c] text-white text-xs font-medium hover:bg-[#0b4a4a] transition-colors whitespace-nowrap shrink-0"
            >
              التقاط فكرة
            </NavLink>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm shadow-lg transition-all ${
            toast.type === 'error'
              ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
              : toast.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-slate-900 dark:bg-slate-100 border-slate-800 dark:border-slate-300 text-white dark:text-slate-900'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
