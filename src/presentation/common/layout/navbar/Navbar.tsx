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
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AnnouncementBar } from './AnnouncementBar';
import { SearchOverlay } from './SearchOverlay';
import { AccountDropdown } from './AccountDropdown';
import {
  DeliveryLocationDrawer,
  DeliveryLocationData,
} from './DeliveryLocationDrawer';

export const Navbar: React.FC = () => {
  const {
    cartItemCount,
    currentUser,
    language,
    toggleLanguage,
  } = useStore();

  const location = useLocation();
  const navigate = useNavigate();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isLocationDrawerOpen, setIsLocationDrawerOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<DeliveryLocationData | null>(() => {
    try {
      const saved = localStorage.getItem('omega_selected_delivery_location');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [quickQuery, setQuickQuery] = useState('');
  const moreMenuRef = useRef<HTMLDivElement>(null);

  const handleSelectDeliveryLocation = (loc: DeliveryLocationData) => {
    setSelectedLocation(loc);
    try {
      localStorage.setItem('omega_selected_delivery_location', JSON.stringify(loc));
      window.dispatchEvent(new CustomEvent('omega-delivery-location-changed', { detail: loc }));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const handleOpenDrawerEvent = () => setIsLocationDrawerOpen(true);
    const handleLocationChangedEvent = (e: Event) => {
      const customEvt = e as CustomEvent<DeliveryLocationData>;
      if (customEvt.detail) {
        setSelectedLocation(customEvt.detail);
      }
    };
    window.addEventListener('omega-open-location-drawer', handleOpenDrawerEvent);
    window.addEventListener('omega-delivery-location-changed', handleLocationChangedEvent);
    return () => {
      window.removeEventListener('omega-open-location-drawer', handleOpenDrawerEvent);
      window.removeEventListener('omega-delivery-location-changed', handleLocationChangedEvent);
    };
  }, []);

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

        {/* Tier 0.5: Top Delivery Location Row ("Location not set · Select delivery location >") */}
        <div className="max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8 pt-1.5 pb-0.5 flex items-center justify-end">
          <button
            type="button"
            onClick={() => setIsLocationDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-sans cursor-pointer group py-0.5"
          >
            <MapPin className="w-3.5 h-3.5 fill-[#1F2024] text-white stroke-[#1F2024] stroke-[2] shrink-0" />
            {selectedLocation ? (
              <>
                <span className="font-bold text-[#1F2024] truncate max-w-[180px] sm:max-w-[260px]">
                  Deliver to: {selectedLocation.region} - {selectedLocation.pinCode}
                </span>
                <span className="font-bold text-[#2563EB] group-hover:underline inline-flex items-center gap-0.5">
                  <span>Change location</span>
                  <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
                </span>
              </>
            ) : (
              <>
                <span className="font-bold text-[#1F2024]">Location not set</span>
                <span className="font-bold text-[#2563EB] group-hover:underline inline-flex items-center gap-0.5">
                  <span>Select delivery location</span>
                  <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
                </span>
              </>
            )}
          </button>
        </div>

        {/* Tier 1: Main Header Row — Brand Logo + Search Box + Login ⌄ + More ⌄ + Language + Cart */}
        <div className="max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[48px] sm:h-[58px] gap-1.5 sm:gap-4">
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
                  className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 sm:py-1.5 rounded-md text-xs sm:text-sm font-sans font-semibold transition-all cursor-pointer ${
                    isAccountOpen
                      ? 'bg-[#D63A3A] text-white shadow-xs'
                      : 'text-[#161518] hover:bg-[#D63A3A] hover:text-white'
                  }`}
                >
                  {currentUser?.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name || 'User'}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover border border-[#E6E0D5] shrink-0 bg-white"
                    />
                  ) : (
                    <UserCircle className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] stroke-[1.9] shrink-0" />
                  )}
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

              {/* 5. Cart Trigger Button (Navigates directly to dedicated /cart page) */}
              <button
                type="button"
                onClick={() => navigate('/cart')}
                aria-label={
                  currentUser ? `Cart (${cartItemCount} items)` : 'Cart'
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

      </header>

      {/* Dynamic Header Spacer to prevent page content overlap */}
      <div style={{ height: `${headerHeight}px` }} className="w-full shrink-0" aria-hidden="true" />

      {/* Global Custom Duo-Tone SVG Category Icon Strip (Visible across all storefront pages) */}
      <section
        aria-label="Quick Categories"
        className="w-full bg-white border-b border-zinc-200/80 py-2.5 sm:py-3.5"
      >
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
            {[
              {
                id: 'for-you',
                label: language === 'sw' ? 'Kwa Ajili Yako' : 'For You',
                to: '/',
                isActiveMatch: (pathname: string, search: string) =>
                  pathname === '/' || (pathname === '/catalog' && !search.includes('category=')),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <path
                      d="M10.5 11.5C10.5 9.84315 11.8431 8.5 13.5 8.5H22.5C24.1569 8.5 25.5 9.84315 25.5 11.5V25.5C25.5 27.7091 23.7091 29.5 21.5 29.5H14.5C12.2909 29.5 10.5 27.7091 10.5 25.5V11.5Z"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M14 14C14 16.4 15.8 18.2 18 18.2C20.2 18.2 22 16.4 22 14H14Z"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                      strokeLinejoin="round"
                    />
                  </svg>
                ),
              },
              {
                id: 'counter-books',
                label: 'Counter Books',
                to: '/catalog?category=Counter+Books',
                isActiveMatch: (_pathname: string, search: string) =>
                  search.includes('Counter+Books') || search.includes('Counter%20Books'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <rect
                      x="9.5"
                      y="6.5"
                      width="17"
                      height="22"
                      rx="2"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M9.5 8.5C9.5 7.39543 10.3954 6.5 11.5 6.5H13.5V28.5H11.5C10.3954 28.5 9.5 27.6046 9.5 26.5V8.5Z"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M17 11.5H22.5M17 15H21"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                    />
                    <path
                      d="M9.5 28.5H27"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                ),
              },
              {
                id: 'exercise-books',
                label: 'Exercise Books',
                to: '/catalog?category=Exercise+Books',
                isActiveMatch: (_pathname: string, search: string) =>
                  search.includes('Exercise+Books') || search.includes('Exercise%20Books'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <rect
                      x="9.5"
                      y="7"
                      width="17"
                      height="22"
                      rx="2"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <rect
                      x="13"
                      y="11"
                      width="10"
                      height="5.5"
                      rx="1"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M13 20.5H23M13 24H19.5"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                    />
                    <path
                      d="M7.5 11H9.5M7.5 18H9.5M7.5 25H9.5"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                ),
              },
              {
                id: 'kraft-bahasha',
                label: 'Kraft Bahasha',
                to: '/catalog?category=Bahasha+%26+Envelopes',
                isActiveMatch: (_pathname: string, search: string) =>
                  search.includes('Bahasha'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <rect
                      x="7"
                      y="10"
                      width="22"
                      height="16"
                      rx="2"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M7.5 10.5L18 18.5L28.5 10.5H7.5Z"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <circle cx="18" cy="18.5" r="1.8" fill="#1F2024" />
                  </svg>
                ),
              },
              {
                id: 'office-registers',
                label: 'Office Registers',
                to: '/catalog?category=Registers',
                isActiveMatch: (_pathname: string, search: string) =>
                  search.includes('Registers'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <rect
                      x="9.5"
                      y="8.5"
                      width="17"
                      height="20.5"
                      rx="2"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <rect
                      x="14"
                      y="6"
                      width="8"
                      height="4.5"
                      rx="1.2"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                    />
                    <rect
                      x="13"
                      y="21.5"
                      width="10"
                      height="4"
                      rx="0.8"
                      fill="#FACC15"
                    />
                    <path
                      d="M13 15H23M13 18.5H20.5"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                    />
                  </svg>
                ),
              },
              {
                id: 'wholesale',
                label: language === 'sw' ? 'Bei za Jumla' : 'Wholesale',
                to: '/wholesale',
                isActiveMatch: (pathname: string) => pathname.startsWith('/wholesale'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <path
                      d="M8 13L18 8L28 13V23.5L18 28.5L8 23.5V13Z"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13 10.5L23 15.5V20.5L18 23V18L8 13"
                      fill="#FACC15"
                    />
                    <path
                      d="M8 13L18 18L28 13M18 18V28.5M13 10.5L23 15.5"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ),
              },
              {
                id: 'school-tenders',
                label: language === 'sw' ? 'Zabuni za Shule' : 'School Tenders',
                to: '/school-tenders',
                isActiveMatch: (pathname: string) => pathname.startsWith('/school-tenders'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <path
                      d="M6.5 14.5L18 9L29.5 14.5L18 20L6.5 14.5Z"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11.5 17.2V23.5C11.5 25.5 14.5 27 18 27C21.5 27 24.5 25.5 24.5 23.5V17.2"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                    <path
                      d="M28 15.5V23"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                ),
              },
              {
                id: 'custom-branding',
                label: 'Custom Branding',
                to: '/custom-printing',
                isActiveMatch: (pathname: string) => pathname.startsWith('/custom-printing'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <path
                      d="M18 6.5L24.5 19L21 25.5H15L11.5 19L18 6.5Z"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="13.5"
                      y="25.5"
                      width="9"
                      height="3.5"
                      rx="1"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                    />
                    <path
                      d="M18 6.5V17"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                    />
                    <circle cx="18" cy="18" r="1.8" fill="#FACC15" stroke="#1F2024" strokeWidth="1.4" />
                  </svg>
                ),
              },
              {
                id: 'cargo-tracking',
                label: '31 Regions Cargo',
                to: '/tracking',
                isActiveMatch: (pathname: string) =>
                  pathname.startsWith('/tracking') || pathname.startsWith('/shipping-guide'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <path
                      d="M6.5 11.5H21.5V23.5H6.5V11.5Z"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M21.5 15H26.5L29.5 18.8V23.5H21.5V15Z"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="12"
                      cy="24.5"
                      r="2.6"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <circle
                      cx="25"
                      cy="24.5"
                      r="2.6"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                  </svg>
                ),
              },
              {
                id: 'gift-cards',
                label: 'Gift Cards',
                to: '/gift-cards',
                isActiveMatch: (pathname: string) => pathname.startsWith('/gift-cards'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <rect
                      x="6.5"
                      y="10"
                      width="23"
                      height="16"
                      rx="2.2"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                    <rect
                      x="6.5"
                      y="15.5"
                      width="23"
                      height="4"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M15 10V26"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                    />
                  </svg>
                ),
              },
              {
                id: 'price-list',
                label: 'Price List PDF',
                to: '/download-catalog',
                isActiveMatch: (pathname: string) => pathname.startsWith('/download-catalog'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <path
                      d="M10 7.5H21L26 12.5V27.5C26 28.3284 25.3284 29 24.5 29H10C9.17157 29 8.5 28.3284 8.5 27.5V9C8.5 8.17157 9.17157 7.5 10 7.5Z"
                      fill="#FFFFFF"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="12"
                      y="19.5"
                      width="10.5"
                      height="5.5"
                      rx="1"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M12.5 14H21.5"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                    />
                  </svg>
                ),
              },
              {
                id: 'customer-care',
                label: '24x7 Care',
                to: '/customer-care',
                isActiveMatch: (pathname: string) => pathname.startsWith('/customer-care'),
                svg: (
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" fill="none">
                    <path
                      d="M10 19V17C10 12.5817 13.5817 9 18 9C22.4183 9 26 12.5817 26 17V19"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                    <rect
                      x="7.5"
                      y="17"
                      width="4"
                      height="7"
                      rx="1.8"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                    />
                    <rect
                      x="24.5"
                      y="17"
                      width="4"
                      height="7"
                      rx="1.8"
                      fill="#FACC15"
                      stroke="#1F2024"
                      strokeWidth="1.65"
                    />
                    <path
                      d="M26 24V25.5C26 26.8807 24.8807 28 23.5 28H19"
                      stroke="#1F2024"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                ),
              },
            ].map((cat) => {
              const isActive = cat.isActiveMatch(location.pathname, location.search);
              return (
                <Link
                  key={cat.id}
                  to={cat.to}
                  className={`group relative flex flex-col items-center justify-start gap-1.5 px-2 sm:px-2.5 pt-0.5 pb-2 shrink-0 text-center transition-transform hover:-translate-y-0.5 ${
                    isActive
                      ? 'after:content-[""] after:absolute after:bottom-0 after:left-1.5 after:right-1.5 after:h-[3px] after:rounded-full after:bg-[#1F2024]'
                      : ''
                  }`}
                >
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-gradient-to-b from-[#DBEAFE] via-[#EFF6FF] to-white shadow-2xs ring-1 ring-[#BFDBFE]/60'
                        : 'bg-transparent group-hover:bg-[#FFFBEB]'
                    }`}
                  >
                    {cat.svg}
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs font-sans whitespace-nowrap transition-colors ${
                      isActive
                        ? 'font-extrabold text-[#1F2024]'
                        : 'font-medium text-[#202124] group-hover:text-[#D63A3A]'
                    }`}
                  >
                    {cat.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Global Search Overlay for "/" or "⌘K" shortcut */}
      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Right Slide-Over Delivery Location Drawer */}
      <DeliveryLocationDrawer
        isOpen={isLocationDrawerOpen}
        onClose={() => setIsLocationDrawerOpen(false)}
        selectedLocation={selectedLocation}
        onSelectLocation={handleSelectDeliveryLocation}
      />
    </>
  );
};

export default Navbar;
