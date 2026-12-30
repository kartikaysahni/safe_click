import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { NavRoute } from '../types';
import { SafeClickLogo } from './SafeClickLogo';

interface NavbarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  onQuickCheck: () => void;
}

const NAV_ITEMS: Array<{ route: NavRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'checker', label: 'Link Checker' },
  { route: 'learn', label: 'Learn' },
  { route: 'quiz', label: 'Quiz' },
  { route: 'history', label: 'History' },
];

export function Navbar({ activeRoute, onNavigate, onQuickCheck }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (route: NavRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/15 bg-[#040B16]/78 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left focus-visible:rounded-md"
          aria-label="SafeClick home"
        >
          <span className="transition-transform duration-200 group-hover:scale-105">
            <SafeClickLogo size={30} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-50">
            SafeClick
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex h-16 shrink-0 items-center whitespace-nowrap text-sm font-medium transition-colors duration-150 ${
                  isActive ? 'text-cyan-300' : 'text-slate-300 hover:text-slate-50'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-teal-400 via-cyan-300 to-teal-400 shadow-[0_0_12px_rgba(34,211,238,0.85)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile menu button */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onQuickCheck();
            }}
            className="btn-luminous hidden shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold text-[#04101A] sm:inline-flex"
          >
            Check a Link
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/25 bg-[#0A1628]/70 text-slate-200 transition-colors hover:border-cyan-400/50 hover:bg-[#12233A] md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down panel */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-cyan-500/15 bg-[#07111F]/95 px-4 py-3 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleSelect(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : 'text-slate-200 hover:bg-[#12233A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onQuickCheck();
              }}
              className="btn-luminous mt-2 min-h-[44px] w-full rounded-lg px-4 text-sm font-semibold text-[#04101A]"
            >
              Check a Link
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
