import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageName } from '../types';

interface HeaderProps {
  activePage: PageName;
  onNavigate: (page: PageName) => void;
  onQuickCheck: () => void;
}

const NAV_ITEMS: { page: PageName; label: string }[] = [
  { page: 'home', label: 'Home' },
  { page: 'check', label: 'Check' },
  { page: 'learn', label: 'Learn' },
  { page: 'history', label: 'History' },
  { page: 'about', label: 'About' },
];

export function Header({ activePage, onNavigate, onQuickCheck }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageName) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-2xl font-extrabold tracking-tight text-[#075E54] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075E54]"
        >
          SachCheck
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-base font-medium text-slate-700"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNavClick(item.page)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'font-bold text-[#075E54] underline decoration-[#25D366] decoration-2 underline-offset-8'
                    : 'hover:text-[#075E54] hover:underline underline-offset-8'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onQuickCheck();
            }}
            className="hidden md:inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#075E54] px-5 py-2 text-base font-semibold text-white shadow-xs hover:bg-[#064e46] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075E54]"
          >
            Check now
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-[#075E54] hover:bg-slate-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNavClick(item.page)}
                  className={`min-h-[48px] rounded-xl px-4 py-2.5 text-left text-base font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#25D366]/15 text-[#075E54]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
