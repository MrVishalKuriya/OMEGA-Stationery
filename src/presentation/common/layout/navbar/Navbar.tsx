import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  ChevronDown,
  UserCircle,
  Bell,
  Headphones,
  Megaphone,
  Download,
  Truck,
  Store,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AnnouncementBar } from './AnnouncementBar';
import { SearchOverlay } from './SearchOverlay';
import { AccountDropdown } from './AccountDropdown';

export const Navbar: React.FC = () => {
  const {
    cartItemCount,
    currentUser,
    language,
    toggleLanguage,
    setIsCartDrawerOpen,
  } = useStore();

  const location = useLocation();
  const navigate = useNavigate();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Close More dropdown on click outside
  useEffect(() => {
    if (!isMoreOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMoreOpen]);

  // Global shortcut "⌘K" or "/" to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) && !isSearchOpen) {
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen]);

  // Dynamic Header Height measurement to prevent content overlap
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState<number>(106);

  useEffect(() => {
    if (!headerRef.current) return;
    const updateHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.offsetHeight);
      }
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(headerRef.current);
    window.addEventListener('resize', updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickQuery.trim()) {
      navigate(`/catalog?q=${encodeURIComponent(quickQuery.trim())}`);
    } else {
      setIsSearchOpen(true);
    }
  };

  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Login';

  return (
    <>
      {/* Skip to Content for Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-zinc-900 focus:rounded-lg focus:font-bold focus:shadow-xl focus:border focus:border-red-600"
      >
        Skip to main content
      </a>

      {/* Main Sticky E-Commerce Header in OMEGA Books Palette */}
      <header
        ref={headerRef}
        role="banner"
        className="fixed top-0 left-0 right-0 z-40 w-full bg-white border-b border-[#E6E0D5] shadow-2xs"
      >
        {/* Tier 0: Slim Announcement Bar */}
        <AnnouncementBar />

        {/* Tier 1: Main Header Row — Brand Logo + Search Box + Login ⌄ + More ⌄ + Language + Cart */}
        <div className="max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[54px] sm:h-[66px] gap-1.5 sm:gap-4">
            {/* LEFT: OMEGA Crimson & Obsidian Brand Logo */}
            <Link
              to="/"
              className="flex items-center gap-1.5 sm:gap-2.5 group select-none cursor-pointer shrink-0"
              aria-label="OMEGA Stationery Home"
            >
              <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#141416] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs border border-black/10 group-hover:border-[#D63A3A] transition-colors">
                <img
                  src="/logo-icon-white.png"
                  alt="OMEGA Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col text-left leading-none">
                <div className="flex items-center gap-1">
                  <span className="font-heading font-black text-[15px] sm:text-2xl tracking-tight text-[#D63A3A]">
                    OMEGA
                  </span>
                  <span className="text-[9px] font-sans font-extrabold italic text-[#B8862B] hidden sm:inline">
                    Plus ✦
                  </span>
                </div>
                <span className="text-[7.5px] sm:text-[8.5px] tracking-[0.16em] font-mono font-bold uppercase text-zinc-600 mt-0.5 hidden sm:block">
                  STATIONERY TANZANIA
                </span>
              </div>
            </Link>

            {/* CENTER (Desktop & Tablet): Prominent Search Input Box in Warm Archival Cream & Crimson Focus */}
            <form
              onSubmit={handleQuickSearchSubmit}
              className="hidden md:block flex-1 max-w-2xl mx-2"
            >
              <div className="relative flex items-center w-full">
                <Search className="w-4 h-4 text-[#D63A3A] absolute left-3.5 pointer-events-none stroke-[2.2]" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  onFocus={() => {
                    if (!quickQuery) setIsSearchOpen(true);
                  }}
                  placeholder={
                    language === 'sw'
                      ? 'Tafuta Counter Books, Exercise Books, Bahasha...'
                      : 'Search for Counter Books, Exercise Books, Kraft Bahasha and more'
                  }
                  className="w-full h-10 pl-10 pr-8 rounded-md bg-[#FAF8F5] hover:bg-[#F3EFE6] focus:bg-white text-sm text-[#161518] placeholder:text-zinc-500 border border-[#E6E0D5] focus:border-[#D63A3A] focus:outline-none transition-all font-sans"
                />
              </div>
            </form>

            {/* RIGHT: Login ⌄ | Become a Partner | More ⌄ | EN·SW | Cart */}
            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              {/* 1. Login / Account Dropdown Trigger in OMEGA Crimson */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsAccountOpen((prev) => !prev);
                    setIsMoreOpen(false);
                  }}
                  aria-expanded={isAccountOpen}
                  className={`inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-sans font-semibold transition-all cursor-pointer ${
                    isAccountOpen
                      ? 'bg-[#D63A3A] text-white shadow-xs'
                      : 'text-[#161518] hover:bg-[#D63A3A] hover:text-white'
                  }`}
                >
                  <UserCircle className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] stroke-[1.9] shrink-0" />
                  <span className="max-w-[58px] sm:max-w-[90px] truncate">{firstName}</span>
                  <ChevronDown
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 ${
                      isAccountOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AccountDropdown
                  isOpen={isAccountOpen}
                  onClose={() => setIsAccountOpen(false)}
                  onOpenOrders={() => navigate('/orders')}
                  onOpenWishlist={() => navigate('/wishlist')}
                />
              </div>

              {/* 2. Become a Wholesale Partner (Desktop Link) */}
              <Link
                to="/school-tenders"
                className="hidden xl:inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-[#161518] hover:text-[#D63A3A] transition-colors whitespace-nowrap"
              >
                <Store className="w-4 h-4 text-[#8C7355]" />
                <span>{language === 'sw' ? 'Kuwa Wakala' : 'Become a Partner'}</span>
              </Link>

              {/* 3. More ⌄ Dropdown Trigger */}
              <div ref={moreMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreOpen((prev) => !prev);
                    setIsAccountOpen(false);
                  }}
                  aria-expanded={isMoreOpen}
                  className="inline-flex items-center gap-0.5 px-1.5 sm:px-2.5 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-sans font-semibold text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A] transition-colors cursor-pointer"
                >
                  <span>More</span>
                  <ChevronDown
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 ${
                      isMoreOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isMoreOpen && (
                  <div className="fixed left-3 right-3 top-[58px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-60 rounded-lg bg-white text-[#161518] border border-[#E6E0D5] shadow-[0_12px_36px_rgba(20,20,22,0.18)] z-[100] py-2 animate-in fade-in slide-in-from-top-1 font-sans">
                    <Link
                      to="/notifications"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A]"
                    >
                      <Bell className="w-4 h-4 text-[#D63A3A]" />
                      <span>Notification Preferences</span>
                    </Link>
                    <Link
                      to="/customer-care"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A]"
                    >
                      <Headphones className="w-4 h-4 text-[#D63A3A]" />
                      <span>24x7 Customer Care</span>
                    </Link>
                    <Link
                      to="/custom-printing"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A]"
                    >
                      <Megaphone className="w-4 h-4 text-[#D63A3A]" />
                      <span>Custom School Branding</span>
                    </Link>
                    <Link
                      to="/download-catalog"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A]"
                    >
                      <Download className="w-4 h-4 text-[#D63A3A]" />
                      <span>Download 2026 Price List</span>
                    </Link>
                    <Link
                      to="/shipping-guide"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A]"
                    >
                      <Truck className="w-4 h-4 text-[#D63A3A]" />
                      <span>31 Regions Cargo Guide</span>
                    </Link>
                  </div>
                )}
              </div>

              {/* 4. Clean Segmented Language Switcher (EN / SW) */}
              <div
                role="group"
                aria-label="Language Switcher"
                onClick={toggleLanguage}
                title={language === 'en' ? 'Switch to Kiswahili (SW)' : 'Switch to English (EN)'}
                className="inline-flex items-center p-0.5 rounded-md bg-[#F4F1EA] border border-[#E6E0D5] text-[10px] sm:text-xs font-sans font-bold select-none cursor-pointer shrink-0 transition-colors hover:border-[#D63A3A]/40"
              >
                <span
                  className={`px-1.5 sm:px-2 py-1 rounded leading-none transition-all ${
                    language === 'en'
                      ? 'bg-[#D63A3A] text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-[#161518]'
                  }`}
                >
                  EN
                </span>
                <span
                  className={`px-1.5 sm:px-2 py-1 rounded leading-none transition-all ${
                    language === 'sw'
                      ? 'bg-[#D63A3A] text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-[#161518]'
                  }`}
                >
                  SW
                </span>
              </div>

              {/* 5. Cart Trigger Button (Without login: hides badge & opens /cart Missing Cart items view) */}
              <button
                type="button"
                onClick={() => {
                  if (!currentUser) {
                    navigate('/cart');
                  } else {
                    setIsCartDrawerOpen(true);
                  }
                }}
                aria-label={
                  currentUser ? `Cart (${cartItemCount} items)` : 'Cart (Login required)'
                }
                className="relative inline-flex items-center gap-1.5 px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-sans font-semibold text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A] transition-colors cursor-pointer"
              >
                <div className="relative">
                  <ShoppingCart className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2]" />
                  {Boolean(currentUser) && cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D63A3A] text-white text-[9.5px] font-black flex items-center justify-center font-mono leading-none shadow-2xs">
                      {cartItemCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline">Cart</span>
              </button>
            </div>
          </div>

          {/* Mobile Full-Width Search Input Row (Visible on screens < 768px) */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="md:hidden pb-2.5"
          >
            <div className="relative flex items-center w-full">
              <Search className="w-4 h-4 text-[#D63A3A] absolute left-3.5 pointer-events-none stroke-[2.2]" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                onFocus={() => {
                  if (!quickQuery) setIsSearchOpen(true);
                }}
                placeholder={
                  language === 'sw'
                    ? 'Tafuta Counter Books, Exercise Books, Bahasha...'
                    : 'Search for Counter Books, Exercise Books, Bahasha...'
                }
                className="w-full h-9 pl-9 pr-4 rounded-lg bg-[#FAF8F5] focus:bg-white text-xs text-[#161518] placeholder:text-zinc-500 border border-[#E6E0D5] focus:border-[#D63A3A] focus:outline-none transition-all font-sans"
              />
            </div>
          </form>
        </div>

        {/* Tier 2: Horizontal Stationery Sub-Navigation Bar in Warm Archival Cream */}
        <div className="w-full bg-[#FAF8F5] border-t border-[#EFECE6]">
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8">
            <nav
              aria-label="Stationery Department Links"
              className="flex items-center justify-start lg:justify-between gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-2 text-xs font-sans font-semibold text-[#161518]"
            >
              {[
                { label: language === 'sw' ? 'Mwanzo' : 'Home', to: '/' },
                { label: language === 'sw' ? 'Katalogi Yote' : 'All Stationery', to: '/catalog' },
                {
                  label: 'Counter Books (Q2–Q4)',
                  to: '/catalog?category=Counter+Books',
                  hasArrow: true,
                },
                {
                  label: 'Exercise Books (32P–200P)',
                  to: '/catalog?category=Exercise+Books',
                  hasArrow: true,
                },
                {
                  label: 'Kraft Bahasha (A3–A6)',
                  to: '/catalog?category=Bahasha+%26+Envelopes',
                  hasArrow: true,
                },
                {
                  label: 'Office Registers & Ledgers',
                  to: '/catalog?category=Registers',
                  hasArrow: true,
                },
                {
                  label: language === 'sw' ? 'Bei za Jumla' : 'Wholesale Cartons',
                  to: '/wholesale',
                },
                {
                  label: language === 'sw' ? 'Zabuni za Shule' : 'School Tenders',
                  to: '/school-tenders',
                },
                {
                  label: language === 'sw' ? 'Ofa & Zawadi' : 'Offer Zone',
                  to: '/rewards',
                  highlight: true,
                },
              ].map((link) => {
                const isActive =
                  location.pathname + location.search === link.to ||
                  (link.to !== '/' && location.pathname === link.to);
                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    className={`inline-flex items-center gap-1 whitespace-nowrap transition-colors shrink-0 ${
                      link.highlight
                        ? 'text-[#D63A3A] font-extrabold'
                        : isActive
                        ? 'text-[#D63A3A] font-bold'
                        : 'text-zinc-700 hover:text-[#D63A3A]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.hasArrow && <ChevronDown className="w-3 h-3 opacity-60" />}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Dynamic Header Spacer to prevent page content overlap */}
      <div style={{ height: `${headerHeight}px` }} className="w-full shrink-0" aria-hidden="true" />

      {/* Global Search Overlay for "/" or "⌘K" shortcut */}
      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
};

export default Navbar;
