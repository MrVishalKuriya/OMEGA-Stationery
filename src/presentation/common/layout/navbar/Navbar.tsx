import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  Globe,
  ChevronDown,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '@/context/StoreContext';
import { AnnouncementBar } from './AnnouncementBar';
import { SearchOverlay } from './SearchOverlay';
import { AccountDropdown } from './AccountDropdown';
import { MobileMenu } from './MobileMenu';

export const Navbar: React.FC = () => {
  const {
    cartItemCount,
    wishlistCount,
    currentUser,
    language,
    toggleLanguage,
    setIsCartDrawerOpen,
  } = useStore();

  const location = useLocation();
  const navigate = useNavigate();

  // Navigation & Interactive states
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
  const [headerHeight, setHeaderHeight] = useState<number>(72);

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

  // Sticky navbar state: smooth hide on down-scroll, reveal on up-scroll
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 150 && currentScrollY > lastScrollYRef.current + 8) {
        setIsVisible(false);
        setIsAccountOpen(false);
      } else if (currentScrollY < lastScrollYRef.current - 4 || currentScrollY <= 80) {
        setIsVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Skip to Content for Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-zinc-900 focus:rounded-lg focus:font-bold focus:shadow-xl focus:border focus:border-red-600"
      >
        Skip to main content
      </a>

      {/* Main Sticky Header Container with Glassmorphism */}
      <header
        ref={headerRef}
        role="banner"
        className={`fixed top-0 left-0 right-0 z-40 w-full transition-transform duration-300 ease-out shadow-xs backdrop-blur-md bg-white/95 border-b border-zinc-200/80 ${
          isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        {/* Tier 0: Slim Announcement Bar */}
        <AnnouncementBar />

        {/* Main Navbar Row: Logo + Center Links + Right Action (Matches Mockup) */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[64px] sm:h-[72px] gap-4">
            
            {/* ========================================================
                LEFT: Mobile Menu Trigger & OMEGA Crimson Brand Logo
                ======================================================== */}
            <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-1 rounded-xl text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5 stroke-[2.2]" />
              </button>

              {/* OMEGA Brand Logo (Bold Crimson Red Wordmark matching Hero mockup) */}
              <Link
                to="/"
                className="flex items-center gap-2.5 sm:gap-3 group select-none cursor-pointer shrink-0"
                aria-label="OMEGA Stationery Home"
              >
                {/* Emblem Seal Box */}
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#141416] flex items-center justify-center p-1.5 shadow-sm border border-black/10 group-hover:border-[#D63A3A] transition-colors">
                  <img
                    src="/logo-icon-white.png"
                    alt="OMEGA Logo"
                    className="w-full h-full object-contain filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Typography Hallmark: Bold Crimson Serif matching Mockup */}
                <div className="flex flex-col text-left leading-none">
                  <div className="flex items-center gap-1.5">
                    <span className="font-heading font-black text-xl sm:text-2xl tracking-tight text-[#D63A3A] group-hover:text-[#b91c1c] transition-colors">
                      OMEGA
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D63A3A] shrink-0" />
                  </div>
                  <span className="text-[8.5px] sm:text-[9px] tracking-[0.2em] font-mono font-bold uppercase text-zinc-500 mt-1 hidden min-[360px]:block">
                    STATIONERY TANZANIA
                  </span>
                </div>
              </Link>
            </div>

            {/* ========================================================
                CENTER: Clean Elegant Navigation Links (Matches Reference Mockup)
                ======================================================== */}
            <nav
              role="navigation"
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-8 xl:gap-10"
            >
              {/* Home */}
              <Link
                to="/"
                className={`text-sm font-bold tracking-wide transition-colors ${
                  location.pathname === '/'
                    ? 'text-[#D63A3A]'
                    : 'text-zinc-700 hover:text-[#D63A3A]'
                }`}
              >
                {language === 'sw' ? 'Mwanzo' : 'Home'}
              </Link>

              {/* Products (With Interactive Category Hover Dropdown) */}
              <div className="relative group">
                <Link
                  to="/catalog"
                  className={`text-sm font-bold tracking-wide flex items-center gap-1 transition-colors ${
                    location.pathname.startsWith('/catalog') || location.pathname.startsWith('/product')
                      ? 'text-[#D63A3A]'
                      : 'text-zinc-700 hover:text-[#D63A3A]'
                  }`}
                >
                  <span>{language === 'sw' ? 'Bidhaa' : 'Products'}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover:rotate-180 transition-transform duration-200" />
                </Link>

                {/* Luxury Category Flyout Menu */}
                <div className="absolute top-full left-0 -ml-4 pt-3 hidden group-hover:block z-50">
                  <div className="w-64 rounded-2xl bg-white border border-zinc-200/90 shadow-2xl p-2 space-y-1">
                    <Link
                      to="/catalog?category=Counter+Books"
                      className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-800 hover:bg-red-50 hover:text-[#D63A3A] transition-colors"
                    >
                      Counter Books (Q1 – Q6)
                    </Link>
                    <Link
                      to="/catalog?category=Exercise+Books"
                      className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-800 hover:bg-red-50 hover:text-[#D63A3A] transition-colors"
                    >
                      Classroom Exercise Books
                    </Link>
                    <Link
                      to="/catalog?category=Bahasha+%26+Envelopes"
                      className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-800 hover:bg-red-50 hover:text-[#D63A3A] transition-colors"
                    >
                      Kraft Bahasha & Archival Envelopes
                    </Link>
                    <Link
                      to="/catalog?category=Registers"
                      className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-800 hover:bg-red-50 hover:text-[#D63A3A] transition-colors"
                    >
                      Office Registers & Ledgers
                    </Link>
                    <div className="my-1 border-t border-zinc-100" />
                    <Link
                      to="/catalog"
                      className="block px-3.5 py-2 rounded-xl text-xs font-bold text-[#D63A3A] hover:bg-red-50 transition-colors"
                    >
                      {language === 'sw' ? 'Tazama Bidhaa Zote →' : 'View Full Catalog →'}
                    </Link>
                  </div>
                </div>
              </div>

              {/* Wholesale */}
              <Link
                to="/wholesale"
                className={`text-sm font-bold tracking-wide transition-colors ${
                  location.pathname === '/wholesale'
                    ? 'text-[#D63A3A]'
                    : 'text-zinc-700 hover:text-[#D63A3A]'
                }`}
              >
                {language === 'sw' ? 'Bei za Jumla' : 'Wholesale'}
              </Link>

              {/* About */}
              <Link
                to="/about"
                className={`text-sm font-bold tracking-wide transition-colors ${
                  location.pathname === '/about'
                    ? 'text-[#D63A3A]'
                    : 'text-zinc-700 hover:text-[#D63A3A]'
                }`}
              >
                {language === 'sw' ? 'Kuhusu Sisi' : 'About'}
              </Link>

              {/* Contact */}
              <Link
                to="/contact"
                className={`text-sm font-bold tracking-wide transition-colors ${
                  location.pathname === '/contact'
                    ? 'text-[#D63A3A]'
                    : 'text-zinc-700 hover:text-[#D63A3A]'
                }`}
              >
                {language === 'sw' ? 'Wasiliana Nasi' : 'Contact'}
              </Link>
            </nav>

            {/* ========================================================
                RIGHT: Search, Wishlist, Language, Account & Shop Now Pill
                ======================================================== */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              
              {/* Search Trigger Button */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Search stationery"
                title="Search (/ or ⌘K)"
                className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-600 hover:text-[#D63A3A] hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4 stroke-[2]" />
              </button>

              {/* Wishlist Button */}
              <Link
                to="/wishlist"
                aria-label={`Wishlist (${wishlistCount})`}
                title="Wishlist"
                className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-zinc-600 hover:text-[#D63A3A] hover:bg-red-50 transition-colors relative cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 stroke-[2] ${
                    wishlistCount > 0 ? 'fill-[#D63A3A] text-[#D63A3A]' : ''
                  }`}
                />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D63A3A] text-white text-[9px] font-black flex items-center justify-center font-mono leading-none shadow-xs">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Language Switcher (SW / EN) */}
              <button
                type="button"
                onClick={toggleLanguage}
                title={language === 'en' ? 'Badili kuwa Kiswahili' : 'Switch to English'}
                aria-label="Toggle language"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-zinc-100 hover:bg-red-50 border border-zinc-200 hover:border-red-200 text-xs font-mono font-bold text-zinc-800 hover:text-[#D63A3A] transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#D63A3A] stroke-[2.2]" />
                <span>{language === 'en' ? 'SW' : 'EN'}</span>
              </button>

              {/* User Account Avatar */}
              <div className="relative hidden sm:block shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAccountOpen(!isAccountOpen)}
                  aria-label={currentUser ? `Account: ${currentUser.name}` : 'Account'}
                  aria-expanded={isAccountOpen}
                  className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center font-mono border overflow-hidden transition-colors cursor-pointer ${
                    isAccountOpen
                      ? 'bg-red-50 text-[#D63A3A] border-red-200'
                      : 'bg-zinc-100 hover:bg-red-50 text-zinc-800 hover:text-[#D63A3A] border-zinc-200 hover:border-red-200'
                  }`}
                  title={currentUser ? currentUser.name : 'Account'}
                >
                  {currentUser?.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    currentUser?.initials || 'OA'
                  )}
                </button>

                <AccountDropdown
                  isOpen={isAccountOpen}
                  onClose={() => setIsAccountOpen(false)}
                  onOpenOrders={() => navigate('/tracking')}
                  onOpenWishlist={() => navigate('/wishlist')}
                />
              </div>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(true)}
                aria-label={`Shopping Cart (${cartItemCount} items)`}
                title="Shopping Cart"
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-zinc-700 hover:text-[#D63A3A] hover:bg-red-50 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 stroke-[2]" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D63A3A] text-white text-[10px] font-black flex items-center justify-center font-mono leading-none shadow-xs">
                    {cartItemCount}
                  </span>
                )}
              </button>

              {/* PRIMARY CTA: Red Pill "Shop Now" Button (Exact Match to Reference Mockup!) */}
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center px-6 sm:px-7 py-2.5 sm:py-2.5 rounded-full bg-[#D63A3A] hover:bg-[#b91c1c] active:scale-95 text-white text-xs sm:text-sm font-bold tracking-wide shadow-md shadow-red-600/30 hover:shadow-red-600/40 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer shrink-0"
              >
                <span>{language === 'sw' ? 'Nunua Sasa' : 'Shop Now'}</span>
              </Link>

            </div>
          </div>
        </div>
      </header>

      {/* Dynamic Header Spacer to prevent page content overlap */}
      <div style={{ height: `${headerHeight}px` }} className="w-full shrink-0" aria-hidden="true" />

      {/* Global Search Overlay for "/" or "⌘K" shortcut and search button */}
      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Mobile Drawer Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWishlist={() => navigate('/wishlist')}
        onOpenTracking={() => navigate('/tracking')}
      />
    </>
  );
};

export default Navbar;
