import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  CheckSquare,
  Clock,
  Compass,
  Download,
  Home,
  Map,
  Menu,
  Moon,
  NotebookPen,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APP_META } from '../content/prompts';
import { BrandMark } from './BrandMark';
import { SaveStatusBadge } from './ui/SaveStatusBadge';
import { Button } from './ui/Button';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, exact: true },
  { to: '/reset', label: 'My Reset', icon: Compass },
  { to: '/timeline', label: 'Day Timeline', icon: Clock },
  { to: '/blueprint', label: 'Life Blueprint', icon: Map },
  { to: '/missions', label: 'Daily Missions', icon: CheckSquare },
  { to: '/progress', label: 'Progress', icon: CalendarDays },
  { to: '/review', label: 'Weekly Review', icon: NotebookPen },
  { to: '/settings', label: 'Settings & Backup', icon: Settings },
];

const MOBILE_BAR_ITEMS = [
  { to: '/reset', label: 'Reset', icon: Compass },
  { to: '/timeline', label: 'Day', icon: Clock },
  { to: '/blueprint', label: 'Blueprint', icon: Map },
  { to: '/missions', label: 'Missions', icon: CheckSquare },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    resolvedTheme,
    setTheme,
    storageLoadError,
    corruptedRaw,
    clearCorruptedAndStartFresh,
    dismissStorageError,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const downloadCorruptedRaw = () => {
    if (!corruptedRaw) return;
    const blob = new Blob([corruptedRaw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'the-life-reset-recovery-raw.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const storageErrorBanner = storageLoadError ? (
    <div
      role="alert"
      className="no-print border-b border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--text)]"
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-[var(--danger)] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-snug">{storageLoadError}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {corruptedRaw && (
            <Button size="sm" variant="secondary" onClick={downloadCorruptedRaw}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download raw copy
            </Button>
          )}
          {corruptedRaw ? (
            <Button size="sm" variant="destructive" onClick={clearCorruptedAndStartFresh}>
              Start fresh
            </Button>
          ) : (
            <Button size="sm" variant="quiet" onClick={dismissStorageError}>
              Dismiss
            </Button>
          )}
        </div>
      </div>
    </div>
  ) : null;

  // Landing page uses a calm editorial top navigation so it breathes full-width.
  if (isLanding) {
    return (
      <div className="min-h-svh flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-[var(--accent-text)]"
        >
          Skip to main content
        </a>
        {storageErrorBanner}
        <header className="no-print sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/88 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <BrandMark className="h-7 w-7 shrink-0" />
              <div className="flex items-baseline gap-2 truncate">
                <span className="text-xs sm:text-sm font-semibold tracking-[0.14em] text-[var(--text)] uppercase">
                  {APP_META.name}
                </span>
                <span className="text-xs font-medium text-[var(--accent)]">
                  {APP_META.campaign}
                </span>
              </div>
            </Link>

            <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
              {[
                { to: '/reset', label: 'My Reset' },
                { to: '/timeline', label: 'Day Timeline' },
                { to: '/blueprint', label: 'Blueprint' },
                { to: '/missions', label: 'Missions' },
                { to: '/settings', label: 'Settings' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="rounded-lg px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] transition-colors"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
                className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] transition-colors"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="md:hidden rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        {/* Mobile drawer */}
        {drawerOpen && (
          <MobileDrawer
            onClose={() => setDrawerOpen(false)}
            resolvedTheme={resolvedTheme}
            onToggleTheme={toggleTheme}
          />
        )}
      </div>
    );
  }

  // Workspace shell: calm desktop sidebar + mobile header + bottom tab bar
  return (
    <div className="min-h-svh bg-[var(--bg)] text-[var(--text)] flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-[var(--accent-text)]"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[var(--border)] bg-[var(--bg-elevated)] sticky top-0 h-svh"
      >
        <div className="px-5 py-5 border-b border-[var(--border)]">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark className="h-7 w-7 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-[0.14em] text-[var(--text)] uppercase truncate">
                {APP_META.name}
              </div>
              <div className="text-[11px] text-[var(--accent)] font-medium mt-0.5">
                Edition {APP_META.campaign}
              </div>
            </div>
          </Link>
        </div>

        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--text)] font-medium border border-[var(--accent)]/25'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[var(--border)] px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <SaveStatusBadge compact />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] transition-colors"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            Local-only storage. Export a JSON backup in Settings to sync across devices.
          </p>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {storageErrorBanner}

        {/* Mobile header */}
        <header className="no-print lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-elevated)]/92 backdrop-blur-md px-4 h-14">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <BrandMark className="h-6 w-6 shrink-0" />
            <span className="text-xs font-semibold tracking-[0.12em] uppercase truncate">
              {APP_META.name}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <SaveStatusBadge compact />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open full navigation menu"
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24 lg:pb-12 print-layout-main"
        >
          {children}
        </main>

        {/* Mobile bottom navigation */}
        <nav
          aria-label="Quick navigation"
          className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur-md"
        >
          <div className="grid grid-cols-5 h-16">
            {MOBILE_BAR_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                    isActive
                      ? 'text-[var(--accent)] font-medium'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex flex-col items-center justify-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              <span>More</span>
            </button>
          </div>
        </nav>
      </div>

      {drawerOpen && (
        <MobileDrawer
          onClose={() => setDrawerOpen(false)}
          resolvedTheme={resolvedTheme}
          onToggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}

function MobileDrawer({
  onClose,
  resolvedTheme,
  onToggleTheme,
}: {
  onClose: () => void;
  resolvedTheme: 'dark' | 'light';
  onToggleTheme: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 lg:hidden no-print" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />
      <div className="absolute top-0 right-0 bottom-0 w-[82vw] max-w-xs bg-[var(--bg-elevated)] border-l border-[var(--border-strong)] shadow-[var(--shadow)] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-6 w-6" />
            <span className="text-xs font-semibold tracking-[0.12em] uppercase">
              {APP_META.name}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Full navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--text)] font-medium border border-[var(--accent)]/25'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] border border-transparent'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[var(--border)] px-5 py-4 flex items-center justify-between">
          <span className="text-xs text-[var(--text-muted)]">
            {resolvedTheme === 'dark' ? 'Dark theme' : 'Light theme'}
          </span>
          <Button size="sm" variant="secondary" onClick={onToggleTheme}>
            {resolvedTheme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Light
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Dark
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
