import { useEffect, useState } from 'react';
import { LifeBuoy, Menu, ShieldCheck, X } from 'lucide-react';
import type { CheckerMode, PageRoute } from '../types';

interface NavbarProps {
  currentPage: PageRoute;
  checkerMode: CheckerMode;
  onNavigate: (page: PageRoute) => void;
  onOpenCheckerMode: (mode: CheckerMode) => void;
  onEmergencyHelp: () => void;
}

export function Navbar({
  currentPage,
  checkerMode,
  onNavigate,
  onOpenCheckerMode,
  onEmergencyHelp,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleSelectPage = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const handleSelectCheckerMode = (mode: CheckerMode) => {
    onOpenCheckerMode(mode);
    setMobileOpen(false);
  };

  const desktopLinks: {
    id: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      active: currentPage === 'home',
      onClick: () => handleSelectPage('home'),
    },
    {
      id: 'checker-message',
      label: 'Scam Checker',
      active: currentPage === 'checker' && checkerMode === 'message',
      onClick: () => handleSelectCheckerMode('message'),
    },
    {
      id: 'checker-lookup',
      label: 'Number / Link',
      active:
        (currentPage === 'checker' && checkerMode === 'lookup') ||
        currentPage === 'check-trust',
      onClick: () => handleSelectCheckerMode('lookup'),
    },
    {
      id: 'awareness',
      label: 'Awareness',
      active: currentPage === 'awareness',
      onClick: () => handleSelectPage('awareness'),
    },
    {
      id: 'community-talk',
      label: 'Community Talk',
      active: currentPage === 'community-talk' || currentPage === 'report',
      onClick: () => handleSelectPage('community-talk'),
    },
    {
      id: 'resources',
      label: 'Resources',
      active: currentPage === 'resources',
      onClick: () => handleSelectPage('resources'),
    },
    {
      id: 'about',
      label: 'About',
      active: currentPage === 'about',
      onClick: () => handleSelectPage('about'),
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-5 lg:px-8">
        {/* Zone 1: Brand Wordmark (Always Returns to Home) */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          aria-label="SATARK Nepal — Go to Home"
          className="flex min-h-[40px] items-center gap-2 rounded-lg px-1.5 text-left text-base sm:text-lg font-bold tracking-tight text-navy-900 transition-colors hover:bg-slate-50 active:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
          <span>SATARK Nepal</span>
        </button>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2"
        >
          {desktopLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`min-h-[38px] rounded-t-md px-2.5 py-1.5 text-xs xl:text-sm transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                item.active
                  ? 'border-teal-700 bg-teal-50/70 text-navy-900 font-semibold'
                  : 'border-transparent font-medium text-slate-600 hover:bg-slate-50 hover:text-navy-900 hover:border-slate-300 active:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Persistent Get Help CTA + Compact Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onEmergencyHelp();
            }}
            aria-current={currentPage === 'get-help' ? 'page' : undefined}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPage === 'get-help'
                ? 'bg-red-800 text-white ring-2 ring-red-200'
                : 'bg-navy-900 text-white hover:bg-navy-800 active:bg-navy-950'
            }`}
          >
            <LifeBuoy className="h-4 w-4 text-teal-50 shrink-0" aria-hidden="true" />
            <span>Get Help</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 shadow-sm"
        >
          <nav aria-label="Mobile Navigation" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {desktopLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.active ? 'page' : undefined}
                className={`flex min-h-[42px] items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                  item.active
                    ? 'border-l-4 border-teal-700 bg-teal-50 text-navy-900 font-semibold'
                    : 'font-medium text-slate-700 hover:bg-slate-50 active:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {item.active && (
                  <span className="text-xs font-semibold text-teal-700">Current</span>
                )}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleSelectPage('check-trust')}
              aria-current={currentPage === 'check-trust' ? 'page' : undefined}
              className={`flex min-h-[42px] items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                currentPage === 'check-trust'
                  ? 'border-l-4 border-teal-700 bg-teal-50 text-navy-900 font-semibold'
                  : 'font-medium text-slate-700 hover:bg-slate-50 active:bg-slate-100'
              }`}
            >
              <span>Check Before You Trust</span>
              {currentPage === 'check-trust' && (
                <span className="text-xs font-semibold text-teal-700">Current</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectPage('get-help')}
              aria-current={currentPage === 'get-help' ? 'page' : undefined}
              className={`sm:col-span-2 mt-1 flex min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                currentPage === 'get-help'
                  ? 'border-red-300 bg-red-50 text-red-900 font-semibold'
                  : 'border-amber-200 bg-amber-50/60 font-semibold text-navy-900 hover:bg-amber-50 active:bg-amber-100/70'
              }`}
            >
              <span>Get Help — I&apos;ve Been Scammed</span>
              {currentPage === 'get-help' && (
                <span className="text-xs font-semibold text-red-800">Current</span>
              )}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
