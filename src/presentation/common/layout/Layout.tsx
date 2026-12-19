import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Tag,
  MessageCircle,
  ArrowUp,
  Phone,
  WifiOff,
  Mail,
  Building2,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { QuickViewModal, ProductCompareModal } from '@/presentation/features/products';
import { CartDrawer, OrderTrackingModal } from '@/presentation/features/cart';
import { WishlistModal } from '@/presentation/features/wishlist';
import { AuthModal } from '@/presentation/features/auth';
import { CookieBanner } from '../components/CookieBanner';
import { BackendStatusModal } from '../components/BackendStatusModal';
import { Navbar } from './navbar';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isAdminPage =
    location.pathname.startsWith('/omega-hq') ||
    location.pathname.startsWith('/admin');

  const {
    isCookieBannerOpen,
    closeCookiePreferences,
    toastMessage,
    clearToast,
  } = useStore();

  const [isBackendModalOpen, setIsBackendModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [hasPulsedWhatsApp, setHasPulsedWhatsApp] = useState(false);
  const [isWhatsAppMenuOpen, setIsWhatsAppMenuOpen] = useState(false);
  const whatsAppMenuRef = useRef<HTMLDivElement>(null);

  const whatsAppRepresentatives = [
    {
      name: 'Vijesh K. Halai',
      role: 'Co-Founder & Managing Director',
      displayNumber: '+255 624 265 480',
      digits: '255624265480',
      primary: true,
      message: 'Hello Vijesh K. Halai (OMEGA Stationery), I would like to place an order.',
    },
    {
      name: 'Kanti Bhai K. Halai',
      role: 'Co-Founder & Executive Director',
      displayNumber: '+255 715 268 391',
      digits: '255715268391',
      primary: false,
      message: 'Hello Kanti Bhai K. Halai (OMEGA Stationery), I would like to place an order.',
    },
    {
      name: 'Gupta Vivek',
      role: 'Mbeya Branch Manager',
      displayNumber: '+255 746 268 391',
      digits: '255746268391',
      primary: false,
      message: 'Hello Gupta Vivek (OMEGA Mbeya Branch), I would like to place an order.',
    },
    {
      name: 'Gupta Alok',
      role: 'Mwanza Branch Manager',
      displayNumber: '+255 699 032 777',
      digits: '255699032777',
      primary: false,
      message: 'Hello Gupta Alok (OMEGA Mwanza Branch), I would like to place an order.',
    },
  ];

  // Close WhatsApp representative picker on click outside or Escape
  useEffect(() => {
    if (!isWhatsAppMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        whatsAppMenuRef.current &&
        !whatsAppMenuRef.current.contains(event.target as Node)
      ) {
        setIsWhatsAppMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsWhatsAppMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isWhatsAppMenuOpen]);

  // Monitor scroll for Back-to-Top (> 600px)
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 600) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Monitor Offline state
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // One gentle WhatsApp pulse on initial load
  useEffect(() => {
    const timer = setTimeout(() => {
      setHasPulsedWhatsApp(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[var(--bg)] text-[var(--text)] font-sans selection:bg-[var(--red)]/30 selection:text-white">
      
      {/* Offline Alert Banner */}
      {isOffline && (
        <div className="bg-[var(--red)] text-white text-xs font-mono font-bold py-2 px-4 flex items-center justify-center gap-2 sticky top-0 z-50">
          <WifiOff size={16} strokeWidth={2} />
          <span>You are currently offline. Viewing cached OMEGA catalog.</span>
        </div>
      )}

      {/* Header */}
      <Navbar />

      {/* Toast Notification (Positioned away from floating WhatsApp Orders & Back-to-Top buttons) */}
      {toastMessage && (
        <div className="fixed bottom-36 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-[var(--surface-1)] text-[var(--text)] border border-[var(--gold)]/40 shadow-2xl animate-in slide-in-from-bottom-5 sm:max-w-md">
          <CheckCircle2 className="w-5 h-5 text-[var(--red)] shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
          <button
            onClick={clearToast}
            className="ml-2 text-[var(--text-muted)] hover:text-[var(--text)] p-1 cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Page Content */}
      <main data-cms-section="main-content" className="flex-1 w-full max-w-full overflow-x-hidden">
        {children}
      </main>

      {/* ========================================================================= */}
      {/* DARK 6-COLUMN E-COMMERCE FOOTER WITH OFFICIAL OMEGA BRAND LOGO            */}
      {/* ========================================================================= */}
      <footer data-cms-section="footer" className="w-full mt-8 font-sans">
        {/* Dark 6-Column E-Commerce Footer with Official OMEGA Brand Logo */}
        <div className="w-full bg-[#141416] text-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-9 pb-8">
            {/* Official OMEGA Brand Identity Row inside Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-7 mb-7 border-b border-zinc-800/90">
              <Link
                to="/"
                className="inline-flex items-center gap-3 group select-none w-fit"
                aria-label="OMEGA Stationery Tanzania Home"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#1F1F23] flex items-center justify-center p-1.5 border border-white/15 group-hover:border-[#D63A3A] transition-colors shadow-sm">
                  <img
                    src="/logo-icon-white.png"
                    alt="OMEGA Stationery Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-col text-left leading-none">
                  <div className="flex items-center gap-1.5">
                    <span className="font-heading font-black text-xl sm:text-2xl tracking-tight text-white group-hover:text-[#D63A3A] transition-colors">
                      OMEGA
                    </span>
                    <span className="text-[10px] font-sans font-extrabold italic text-[#E9B44C]">
                      Plus ✦
                    </span>
                  </div>
                  <span className="text-[8.5px] sm:text-[9px] tracking-[0.18em] font-mono font-bold uppercase text-zinc-400 mt-1">
                    STATIONERY TANZANIA · INDIGO PRINTED LTD
                  </span>
                </div>
              </Link>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-300">
                <span className="px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/10 text-zinc-200 font-semibold">
                  70 GSM Archival Paper
                </span>
                <span className="px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/10 text-zinc-200 font-semibold">
                  180° Smyth-Sewn Binding
                </span>
                <span className="px-2.5 py-1 rounded-md bg-[#D63A3A]/15 border border-[#D63A3A]/35 text-[#F5B7B1] font-semibold">
                  31 Regions Direct Dispatch
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-12 gap-6 lg:gap-5 text-left text-xs">
              {/* Col 1: ABOUT */}
              <div className="lg:col-span-2 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  ABOUT
                </h4>
                <ul className="space-y-1.5 text-xs font-semibold text-white">
                  <li>
                    <Link to="/contact" className="hover:text-[#E9B44C] transition-colors">
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#E9B44C] transition-colors">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/school-tenders" className="hover:text-[#E9B44C] transition-colors">
                      School Tenders
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#E9B44C] transition-colors">
                      OMEGA Factory Stories
                    </Link>
                  </li>
                  <li>
                    <Link to="/wholesale" className="hover:text-[#E9B44C] transition-colors">
                      Wholesale Cartons
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#E9B44C] transition-colors">
                      Corporate Information
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col 2: STATIONERY DIVISIONS */}
              <div className="lg:col-span-2 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  STATIONERY SERIES
                </h4>
                <ul className="space-y-1.5 text-xs font-semibold text-white">
                  <li>
                    <Link
                      to="/catalog?category=Counter+Books"
                      className="hover:text-[#E9B44C] transition-colors"
                    >
                      Counter Books (Q2–Q4)
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?category=Exercise+Books"
                      className="hover:text-[#E9B44C] transition-colors"
                    >
                      Exercise Books (32P–200P)
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?category=Bahasha+%26+Envelopes"
                      className="hover:text-[#E9B44C] transition-colors"
                    >
                      Kraft Bahasha (A3–A6)
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?category=Registers"
                      className="hover:text-[#E9B44C] transition-colors"
                    >
                      Office Registers &amp; Ledgers
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col 3: HELP */}
              <div className="lg:col-span-2 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  HELP
                </h4>
                <ul className="space-y-1.5 text-xs font-semibold text-white">
                  <li>
                    <Link to="/customer-care" className="hover:text-[#E9B44C] transition-colors">
                      Payments &amp; M-Pesa
                    </Link>
                  </li>
                  <li>
                    <Link to="/shipping-guide" className="hover:text-[#E9B44C] transition-colors">
                      31 Regions Shipping
                    </Link>
                  </li>
                  <li>
                    <Link to="/tracking" className="hover:text-[#E9B44C] transition-colors">
                      Track Bus Parcel
                    </Link>
                  </li>
                  <li>
                    <Link to="/customer-care" className="hover:text-[#E9B44C] transition-colors">
                      FAQ &amp; 24x7 Care
                    </Link>
                  </li>
                  <li>
                    <Link to="/download-catalog" className="hover:text-[#E9B44C] transition-colors">
                      2026 Price List PDF
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col 4: CONSUMER POLICY */}
              <div className="lg:col-span-2 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  CONSUMER POLICY
                </h4>
                <ul className="space-y-1.5 text-xs font-semibold text-white">
                  <li>
                    <Link to="/customer-care" className="hover:text-[#E9B44C] transition-colors">
                      Replacement &amp; Returns
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#E9B44C] transition-colors">
                      Terms Of Use
                    </Link>
                  </li>
                  <li>
                    <Link to="/customer-care" className="hover:text-[#E9B44C] transition-colors">
                      70 GSM Quality Guarantee
                    </Link>
                  </li>
                  <li>
                    <Link to="/notifications" className="hover:text-[#E9B44C] transition-colors">
                      Notification Preferences
                    </Link>
                  </li>
                  <li>
                    <Link to="/catalog" className="hover:text-[#E9B44C] transition-colors">
                      Complete Sitemap
                    </Link>
                  </li>
                  <li>
                    <Link to="/rewards" className="hover:text-[#E9B44C] transition-colors">
                      OMEGA Plus Zone
                    </Link>
                  </li>
                  <li>
                    <Link to="/custom-printing" className="hover:text-[#E9B44C] transition-colors">
                      Custom School Branding
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col 5: Mail Us & Social (With Left Divider on Desktop) */}
              <div className="col-span-2 sm:col-span-2 lg:col-span-2 lg:border-l lg:border-zinc-800 lg:pl-5 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Mail Us:
                </h4>
                <div className="text-[11.5px] text-zinc-300 leading-relaxed space-y-1">
                  <p className="font-semibold text-white">
                    OMEGA Stationery Tanzania (Indigo Printed Limited),
                  </p>
                  <p>Main Factory: Plot 30, Block F Kilwa Road,</p>
                  <p>Mkuranga, Dar es Salaam, Tanzania</p>
                  <p>Regional Hub: Soweto SIDO Viwandani, Mbeya</p>
                </div>

                <div className="pt-2 space-y-2">
                  <h5 className="text-[11px] font-bold text-zinc-400">Social:</h5>
                  <div className="flex items-center gap-2.5">
                    <a
                      href="https://wa.me/255624265480"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      className="w-7 h-7 rounded-full border border-zinc-700 hover:border-[#25D366] hover:text-[#25D366] flex items-center justify-center text-zinc-300 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>
                    <Link
                      to="/contact"
                      aria-label="Email Desk"
                      className="w-7 h-7 rounded-full border border-zinc-700 hover:border-[#D63A3A] hover:text-[#D63A3A] flex items-center justify-center text-zinc-300 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href="tel:+255624265480"
                      aria-label="Call Factory Desk"
                      className="w-7 h-7 rounded-full border border-zinc-700 hover:border-[#E9B44C] hover:text-[#E9B44C] flex items-center justify-center text-zinc-300 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Col 6: Registered Office & All 4 Official Representatives (100% Preserved) */}
              <div className="col-span-2 sm:col-span-2 lg:col-span-2 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Registered Office Address:
                </h4>
                <div className="text-[11.5px] text-zinc-300 leading-relaxed space-y-1.5">
                  <p className="font-semibold text-white">
                    Indigo Printed Limited — OMEGA Stationery,
                  </p>
                  <p>Plot 30, Block F Kilwa Rd, Mkuranga, Dar es Salaam &amp; Soweto SIDO Viwandani, Mbeya, Tanzania</p>
                  <div className="pt-1 space-y-1 text-[11px]">
                    <p>
                      <span className="text-zinc-400">Vijesh K. Halai (MD): </span>
                      <a href="tel:+255624265480" className="text-[#E9B44C] hover:underline font-mono font-bold">
                        +255 624 265 480
                      </a>
                    </p>
                    <p>
                      <span className="text-zinc-400">Kanti Bhai K. Halai (ED): </span>
                      <a href="tel:+255715268391" className="text-[#E9B44C] hover:underline font-mono font-bold">
                        +255 715 268 391
                      </a>
                    </p>
                    <p>
                      <span className="text-zinc-400">Gupta Vivek (Mbeya): </span>
                      <a href="tel:+255746268391" className="text-[#E9B44C] hover:underline font-mono font-bold">
                        +255 746 268 391
                      </a>
                    </p>
                    <p>
                      <span className="text-zinc-400">Gupta Alok (Mwanza): </span>
                      <a href="tel:+255699032777" className="text-[#E9B44C] hover:underline font-mono font-bold">
                        +255 699 032 777
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Action Shortcuts + Brand Emblem Copyright + Payment Badges */}
          <div className="w-full border-t border-zinc-800 py-5 pb-24 sm:pb-5">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-zinc-300">
              <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 font-semibold">
                <Link
                  to="/school-tenders"
                  className="inline-flex items-center gap-2 hover:text-[#E9B44C] transition-colors"
                >
                  <Building2 className="w-4 h-4 text-[#E9B44C]" />
                  <span>Become a Partner</span>
                </Link>
                <Link
                  to="/custom-printing"
                  className="inline-flex items-center gap-2 hover:text-[#E9B44C] transition-colors"
                >
                  <Tag className="w-4 h-4 text-[#E9B44C]" />
                  <span>Custom Branding</span>
                </Link>
                <Link
                  to="/gift-cards"
                  className="inline-flex items-center gap-2 hover:text-[#E9B44C] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#E9B44C]" />
                  <span>Gift Cards</span>
                </Link>
                <Link
                  to="/customer-care"
                  className="inline-flex items-center gap-2 hover:text-[#E9B44C] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#E9B44C]" />
                  <span>Help Center</span>
                </Link>
              </div>

              <div className="flex items-center justify-center gap-2 text-zinc-400 text-center">
                <img
                  src="/logo-icon-white.png"
                  alt="OMEGA"
                  className="w-4 h-4 object-contain opacity-90"
                />
                <span>
                  &copy; 2007–{new Date().getFullYear()} OMEGA Stationery Tanzania
                </span>
              </div>

              {/* Payment Method Badges */}
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {[
                  'M-PESA',
                  'TIGO PESA',
                  'AIRTEL',
                  'CRDB',
                  'NMB',
                  'VISA',
                  'CASH ON DELIVERY',
                ].map((badge) => (
                  <span
                    key={badge}
                    className="px-2 py-0.5 rounded bg-white text-[#141416] font-mono text-[9.5px] font-extrabold tracking-tight shadow-2xs"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button (> 600px) */}
      {showBackToTop && !isWhatsAppMenuOpen && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-24 right-5 z-40 w-10 h-10 rounded-full bg-white border border-zinc-200 text-zinc-700 hover:bg-red-50 hover:border-red-200 hover:text-[#D63A3A] shadow-md flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer"
        >
          <ArrowUp size={18} strokeWidth={2.2} />
        </button>
      )}

      {/* Floating WhatsApp Orders Action Button + Multi-Person Contact Picker */}
      {!isAdminPage && (
        <div ref={whatsAppMenuRef} className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
          {isWhatsAppMenuOpen && (
            <div
              role="dialog"
              aria-label="Choose WhatsApp Orders Representative"
              className="w-[min(calc(100vw-2.5rem),330px)] rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200"
            >
              {/* Picker Header */}
              <div className="bg-[#1DA851] text-white px-4 py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 fill-white text-white shrink-0" />
                    <h4 className="font-sans text-xs font-bold tracking-wide uppercase">
                      WhatsApp Orders Desk
                    </h4>
                  </div>
                  <p className="text-[11px] text-white/90 mt-0.5 leading-tight">
                    Choose a representative to chat instantly
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsWhatsAppMenuOpen(false)}
                  aria-label="Close WhatsApp contacts"
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 4 Sales Representatives List */}
              <div className="p-2.5 space-y-1.5 bg-[var(--bg)]">
                {whatsAppRepresentatives.map((rep) => (
                  <a
                    key={rep.digits}
                    href={`https://wa.me/${rep.digits}?text=${encodeURIComponent(rep.message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsWhatsAppMenuOpen(false)}
                    className={`flex items-center justify-between gap-2.5 p-2.5 rounded-xl border transition-all duration-150 group ${
                      rep.primary
                        ? 'bg-[#25D366]/10 border-[#25D366]/45 hover:bg-[#25D366]/18'
                        : 'bg-[var(--surface-1)] border-[var(--border)] hover:border-[#25D366]/50 hover:bg-[#25D366]/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          rep.primary
                            ? 'bg-[#25D366] text-white shadow-xs'
                            : 'bg-[#25D366]/15 text-[#15803d]'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[var(--text)] truncate">
                            {rep.name}
                          </span>
                          {rep.primary && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#25D366] text-white text-[8.5px] font-mono font-bold uppercase tracking-wider shrink-0">
                              Primary
                            </span>
                          )}
                        </div>
                        <span className="text-[10.5px] text-[var(--text-muted)] block truncate">
                          {rep.role}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#15803d] block mt-0.5">
                          {rep.displayNumber}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[#15803d] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsWhatsAppMenuOpen((prev) => !prev)}
            aria-expanded={isWhatsAppMenuOpen}
            aria-haspopup="dialog"
            className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe57] text-white shadow-xl flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer border-2 border-white/80 ${
              !hasPulsedWhatsApp && !isWhatsAppMenuOpen ? 'animate-bounce' : ''
            }`}
            title="WhatsApp Orders — Choose Representative"
            aria-label="WhatsApp Orders — Choose Representative"
          >
            <svg
              viewBox="0 0 32 32"
              className="w-7 h-7 fill-white"
              aria-hidden="true"
            >
              <path d="M16 3C8.832 3 3 8.832 3 16c0 2.303.606 4.55 1.756 6.53L3 29l6.65-1.74A12.93 12.93 0 0 0 16 29c7.168 0 13-5.832 13-13S23.168 3 16 3zm0 23.625a10.58 10.58 0 0 1-5.402-1.482l-.388-.23-3.946 1.034 1.053-3.848-.252-.4A10.576 10.576 0 0 1 5.375 16c0-5.859 4.766-10.625 10.625-10.625S26.625 10.141 26.625 16 21.859 26.625 16 26.625zm5.826-7.957c-.32-.16-1.89-.932-2.183-1.038-.292-.106-.505-.16-.718.16-.213.32-.825 1.038-1.011 1.252-.186.213-.372.24-.692.08-.32-.16-1.35-.498-2.572-1.588-.95-.847-1.592-1.894-1.778-2.214-.186-.32-.02-.493.14-.652.144-.143.32-.372.479-.558.16-.186.213-.32.32-.532.106-.213.053-.4-.027-.559-.08-.16-.718-1.73-.984-2.369-.259-.622-.523-.538-.718-.548l-.612-.011c-.213 0-.559.08-.852.4-.292.32-1.117 1.092-1.117 2.662s1.144 3.087 1.304 3.3c.16.213 2.251 3.438 5.454 4.822.762.329 1.357.526 1.82.673.765.243 1.461.209 2.011.127.614-.092 1.89-.772 2.156-1.518.266-.746.266-1.385.186-1.518-.08-.133-.292-.213-.612-.373z" />
            </svg>
          </button>
        </div>
      )}

      {/* Global E-Commerce Modals */}
      <QuickViewModal />
      <CartDrawer />
      <WishlistModal />
      <OrderTrackingModal />
      <AuthModal />
      <CookieBanner forceOpen={isCookieBannerOpen} onClose={closeCookiePreferences} />
      <BackendStatusModal isOpen={isBackendModalOpen} onClose={() => setIsBackendModalOpen(false)} />
      <ProductCompareModal isOpen={isCompareModalOpen} onClose={() => setIsCompareModalOpen(false)} />
    </div>
  );
};

export default Layout;
