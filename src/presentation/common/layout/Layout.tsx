import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  X,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Tag,
  MessageCircle,
  ArrowUp,
  MapPin,
  Phone,
  WifiOff,
  Mail,
  Clock,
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
import { BrandLogo } from '@/components/BrandLogo';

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
      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        {children}
      </main>

      {/* ========================================================================= */}
      {/* FOOTER SECTION: Slim Icon Strip + Surface-1 Card with Gold Hairline */}
      {/* ========================================================================= */}
      <footer className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pb-32 sm:pb-24 pt-8 space-y-6">
        
        {/* Slim Icon Strip */}
        <div className="bg-[var(--surface-1)] rounded-2xl border border-[var(--border)] p-4 sm:p-6 shadow-xs">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
            
            {/* 1. Delivery */}
            <div className="flex items-center gap-3 pt-2 sm:pt-0 sm:px-4">
              <div className="w-10 h-10 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--red)] shrink-0">
                <Truck size={18} strokeWidth={2} />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-[var(--text)] font-sans">Fast Delivery</h4>
                <p className="text-[10.5px] text-[var(--text-muted)] font-mono">All 31 regions in Tanzania</p>
              </div>
            </div>

            {/* 2. Quality */}
            <div className="flex items-center gap-3 pt-2 sm:pt-0 sm:px-4">
              <div className="w-10 h-10 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--gold)] shrink-0">
                <ShieldCheck size={18} strokeWidth={2} />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-[var(--text)] font-sans">100% Quality</h4>
                <p className="text-[10.5px] text-[var(--text-muted)] font-mono">70 GSM bleed-proof bond</p>
              </div>
            </div>

            {/* 3. Fair Price */}
            <div className="flex items-center gap-3 pt-2 sm:pt-0 sm:px-4">
              <div className="w-10 h-10 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--red)] shrink-0">
                <Tag size={18} strokeWidth={2} />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-[var(--text)] font-sans">Fair Price</h4>
                <p className="text-[10.5px] text-[var(--text-muted)] font-mono">Factory-direct wholesale</p>
              </div>
            </div>

            {/* 4. WhatsApp Support */}
            <div className="flex items-center gap-3 pt-2 sm:pt-0 sm:px-4">
              <div className="w-10 h-10 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[#25D366] shrink-0">
                <MessageCircle size={18} strokeWidth={2} />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-bold text-[var(--text)] font-sans">Direct Desk</h4>
                <p className="text-[10.5px] text-[var(--text-muted)] font-mono">+255 746 268 391</p>
              </div>
            </div>

          </div>
        </div>

        {/* Surface-1 Rounded Footer Card with Gold Hairline */}
        <div className="bg-[var(--surface-1)] text-[var(--text)] rounded-2xl p-8 sm:p-12 shadow-2xl border border-[var(--border)] border-t border-t-[var(--gold)]/35 relative overflow-hidden">
          
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start text-left">
            
            {/* Col 1: Wordmark & Address (4 cols) */}
            <div className="md:col-span-4 space-y-4">
              <BrandLogo size="lg" />
              <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-sm font-sans">
                Tanzania&apos;s premier benchmark manufacturer of authentic Counter Books (Q2, Q3, Q4), Exercise Books, Kraft Bahasha, and educational paper products.
              </p>
              <div className="pt-2 flex items-start gap-2 text-xs text-[var(--text)]/90">
                <MapPin size={16} strokeWidth={2} className="shrink-0 text-[var(--red)] mt-0.5" />
                <span className="font-sans leading-snug">
                  Soweto SIDO Viwandani, Mbeya · Main Factory: Plot 30, Block F Kilwa Rd, Mkuranga, Dar es Salaam
                </span>
              </div>
            </div>

            {/* Col 2: Quick Links (3 cols) */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                Collections
              </h4>
              <ul className="space-y-2 text-xs text-[var(--text-muted)] font-sans">
                <li>
                  <Link to="/catalog?category=Counter+Books" className="hover:text-[var(--text)] transition-colors">
                    Counter Books (Q2-Q4)
                  </Link>
                </li>
                <li>
                  <Link to="/catalog?category=Exercise+Books" className="hover:text-[var(--text)] transition-colors">
                    Exercise Books (Single &amp; Double)
                  </Link>
                </li>
                <li>
                  <Link to="/catalog?category=Bahasha+%26+Envelopes" className="hover:text-[var(--text)] transition-colors">
                    Kraft Bahasha (A3–A6)
                  </Link>
                </li>
                <li>
                  <Link to="/catalog?category=Registers" className="hover:text-[var(--text)] transition-colors">
                    Office Registers &amp; Ruled Paper
                  </Link>
                </li>
                <li>
                  <Link to="/wholesale" className="hover:text-[var(--text)] transition-colors">
                    Wholesale Carton Rates
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Direct WhatsApp & Phone Hotline (5 cols for full single-line executive names) */}
            <div className="md:col-span-5 space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--gold)]">
                Sales &amp; Dispatch Desk
              </h4>
              <p className="text-xs text-[var(--text-muted)] font-sans">
                Contact our factory representatives directly for bulk tenders or immediate upcountry bus parcel delivery.
              </p>
              
              <div className="pt-2 space-y-2.5">
                <a
                  href="https://wa.me/255624265480?text=Habari%20OMEGA%20Stationery,%20nahitaji%20bei%20za%20jumla."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#16a34a] text-white text-xs font-bold font-mono transition-transform active:scale-95 shadow-md"
                >
                  <MessageCircle size={16} strokeWidth={2} />
                  <span>WhatsApp: +255 624 265 480</span>
                </a>
                
                {/* Direct Phone Numbers List — Single-Line Role + Name Guaranteed */}
                <div className="space-y-2.5 pt-1">
                  {/* 1. Co-Founder & Executive Director · Kanti Bhai K. Halai (+255 715 268 391) */}
                  <div className="flex items-start gap-2 text-xs">
                    <Phone size={14} strokeWidth={2} className="shrink-0 text-[var(--red)] mt-0.5" />
                    <div className="leading-snug min-w-0 flex-1">
                      <div className="flex items-baseline gap-1 whitespace-nowrap text-[10.5px] sm:text-xs font-sans text-[var(--text-muted)]">
                        <span>Co-Founder &amp; Executive Director ·</span>
                        <strong className="text-[var(--text)] font-bold whitespace-nowrap">Kanti&nbsp;Bhai&nbsp;K.&nbsp;Halai</strong>
                      </div>
                      <a href="tel:+255715268391" className="hover:underline font-mono font-semibold text-[var(--text)] block">
                        +255 715 268 391
                      </a>
                    </div>
                  </div>

                  {/* 2. Co-Founder & Managing Director · Vijesh K. Halai (+255 624 265 480) */}
                  <div className="flex items-start gap-2 text-xs">
                    <Phone size={14} strokeWidth={2} className="shrink-0 text-[var(--red)] mt-0.5" />
                    <div className="leading-snug min-w-0 flex-1">
                      <div className="flex items-baseline gap-1 whitespace-nowrap text-[10.5px] sm:text-xs font-sans text-[var(--text-muted)]">
                        <span>Co-Founder &amp; Managing Director ·</span>
                        <strong className="text-[var(--text)] font-bold whitespace-nowrap">Vijesh&nbsp;K.&nbsp;Halai</strong>
                      </div>
                      <a href="tel:+255624265480" className="hover:underline font-mono font-semibold text-[var(--text)] block">
                        +255 624 265 480
                      </a>
                    </div>
                  </div>

                  {/* 3. Mbeya Branch Manager · Gupta Vivek (+255 746 268 391) */}
                  <div className="flex items-start gap-2 text-xs">
                    <Phone size={14} strokeWidth={2} className="shrink-0 text-[var(--red)] mt-0.5" />
                    <div className="leading-snug min-w-0 flex-1">
                      <div className="flex items-baseline gap-1 whitespace-nowrap text-[10.5px] sm:text-xs font-sans text-[var(--text-muted)]">
                        <span>Mbeya Branch Manager ·</span>
                        <strong className="text-[var(--text)] font-bold whitespace-nowrap">Gupta&nbsp;Vivek</strong>
                      </div>
                      <a href="tel:+255746268391" className="hover:underline font-mono font-semibold text-[var(--text)] block">
                        +255 746 268 391
                      </a>
                    </div>
                  </div>

                  {/* 4. Mwanza Branch Manager · Gupta Alok (+255 699 032 777) */}
                  <div className="flex items-start gap-2 text-xs">
                    <Phone size={14} strokeWidth={2} className="shrink-0 text-[var(--red)] mt-0.5" />
                    <div className="leading-snug min-w-0 flex-1">
                      <div className="flex items-baseline gap-1 whitespace-nowrap text-[10.5px] sm:text-xs font-sans text-[var(--text-muted)]">
                        <span>Mwanza Branch Manager ·</span>
                        <strong className="text-[var(--text)] font-bold whitespace-nowrap">Gupta&nbsp;Alok</strong>
                      </div>
                      <a href="tel:+255699032777" className="hover:underline font-mono font-semibold text-[var(--text)] block">
                        +255 699 032 777
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Bar inside Card */}
          <div className="mt-8 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[var(--text-muted)] font-mono">
            <p>
              &copy; {new Date().getFullYear()} OMEGA Stationery Tanzania. Manufactured by Indigo Printed Limited.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/tracking" className="hover:text-[var(--gold)] transition-colors">
                Track Parcel
              </Link>
              <span>·</span>
              <Link to="/about" className="hover:text-[var(--gold)] transition-colors">
                About Us
              </Link>
              <span>·</span>
              <Link to="/contact" className="hover:text-[var(--gold)] transition-colors">
                Contact
              </Link>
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
