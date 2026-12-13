import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnorLogo } from './AnorLogo';

export type PageRoute =
  | 'home'
  | 'centers'
  | 'map'
  | 'cabinet'
  | 'contact'
  | 'add-center'
  | 'admin';

interface HeaderProps {
  currentPage: PageRoute;
  isAdmin?: boolean;
  onNavigate: (page: PageRoute) => void;
}

export function Header({
  currentPage,
  isAdmin = false,
  onNavigate,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: PageRoute; label: string }[] = [
    { id: 'home', label: 'Bosh sahifa' },
    { id: 'centers', label: 'Markazlar' },
    { id: 'map', label: 'Xarita' },
    isAdmin
      ? { id: 'admin', label: 'Admin' }
      : { id: 'cabinet', label: 'Kabinet' },
    { id: 'contact', label: 'Aloqa' },
  ];

  const handleNavClick = (id: PageRoute) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E7DCDD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] md:h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 md:gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A91D3A] rounded-sm cursor-pointer"
        >
          <AnorLogo size="nav" />
          <span className="font-display text-2xl md:text-xl font-bold tracking-tight text-[#5B0E20]">
            ANOR
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A91D3A] ${
                  isActive
                    ? 'text-[#5B0E20]'
                    : 'text-[#5F4A4D] hover:text-[#1E1315]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#A91D3A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('add-center')}
            className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B0E20] ${
              currentPage === 'add-center'
                ? 'bg-[#5B0E20]'
                : 'bg-[#A91D3A] hover:bg-[#8A142D]'
            }`}
          >
            Markaz qo'shish
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#5B0E20] hover:bg-[#F4EFEF] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#E7DCDD] px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-3 rounded-lg text-base font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F4EFEF] text-[#5B0E20]'
                    : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNavClick('add-center')}
              className="w-full py-3 px-4 rounded-lg text-sm font-medium text-white bg-[#A91D3A] hover:bg-[#8A142D] transition-colors cursor-pointer"
            >
              Markaz qo'shish
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
