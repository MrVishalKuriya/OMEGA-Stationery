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
      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        {children}
      </main>

      {/* ========================================================================= */}
      {/* FLIPKART-STYLE EDITORIAL & FAQ DIRECTORY + DARK 6-COLUMN E-COMMERCE FOOTER */}
      {/* ========================================================================= */}
      <footer className="w-full mt-8 font-sans">
        {location.pathname !== '/' && (
          <>
            {/* 1. Storefront Editorial Intro Strip */}
            <div className="w-full bg-[#F5F5F5] border-t border-b border-zinc-200/90 py-5 px-4 sm:px-6 lg:px-8 text-left">
              <div className="max-w-[1360px] mx-auto text-[11.5px] sm:text-xs text-zinc-600 leading-relaxed">
                <p>
                  Thanks to <strong className="text-zinc-800 font-bold">OMEGA Stationery Tanzania&apos;s</strong> official online factory storefront, schools, wholesale stationers, corporate accountants, and families across all 31 regions no longer have to rely on middlemen for authentic stationery procurement. You can use your desktop or mobile phone to browse all available{' '}
                  <strong className="text-zinc-800 font-bold">Smyth-sewn Counter Books (Quire 2, Quire 3, Quire 4)</strong>,{' '}
                  <strong className="text-zinc-800 font-bold">Classroom Exercise Books (32P to 200P)</strong>,{' '}
                  <strong className="text-zinc-800 font-bold">Heavy Kraft Bahasha Envelopes (A3 to A6)</strong>, and{' '}
                  <strong className="text-zinc-800 font-bold">Institutional Office Registers</strong> at transparent factory-direct prices. Most of our catalog collections offer up to 20% off on wholesale cartons, official TRA EFD tax receipts, and same-day upcountry bus parcel dispatch so your institution stays within budget. The information you are reading has been last updated on 07-Dec-26.
                </p>
              </div>
            </div>

            {/* 2. Comprehensive Q&A Directory & Editorial Guide Block */}
            <div className="w-full bg-white border-b border-zinc-200 py-7 px-4 sm:px-6 lg:px-8 text-left">
              <div className="max-w-[1360px] mx-auto space-y-5 text-[11.5px] sm:text-xs text-zinc-600 leading-[1.65]">
                {/* Q&A Section */}
                <div className="space-y-1.5">
                  <p className="text-zinc-700 font-medium">
                    If equipping your school, retail stationery shop, or corporate office is on your checklist, you can start your procurement journey by ordering directly from OMEGA Stationery online. Here are a few FAQs that can help you clear any doubts about ordering books and stationery from OMEGA Tanzania:
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> Why should I order Counter Books &amp; Exercise Books online from OMEGA Stationery Tanzania?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> Ordering directly from OMEGA gives you factory-direct carton and unit rates, guaranteed 70 GSM pure white archival bond paper, authentic 180° lay-flat Smyth-sewn binding, official TRA EFD fiscal receipts, and daily bus cargo delivery across all 31 regions.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> What is the difference between Quire 2 (Q2), Quire 3 (Q3), and Quire 4 (Q4) Counter Books?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> Quire 2 (Q2) features 192 pages ideal for daily subject notes and shop records; Quire 3 (Q3) is our flagship 288-page hardcover ledger standard for secondary schools and commercial accountants; Quire 4 (Q4) provides 384 pages for heavy annual institutional archives.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> How can I order wholesale cartons or submit a School Tender RFQ online?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> Within a few clicks, you can order retail units or full wholesale cartons online. Simply select your required Counter Books, Exercise Books, or Kraft Bahasha boxes, add them to your cart, or visit our{' '}
                    <Link to="/school-tenders" className="text-[#D63A3A] hover:underline font-semibold">
                      School Tenders page
                    </Link>{' '}
                    to generate an instant Proforma Invoice with volume discounts up to 20% off.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> When should schools and wholesalers place bulk orders before the academic term opens?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> For standard factory stock (Counter Books Q2–Q4, Exercise Books 80P–200P, and Kraft Bahasha), we dispatch within 24 hours. For custom-branded school covers bearing your school emblem and motto, we recommend booking 2 to 3 weeks ahead of term opening.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> Can I get an official TRA EFD receipt and commercial invoice on my order?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> Yes, every retail and wholesale order is issued with a verified TRA EFD fiscal receipt and itemised tax invoice compliant with corporate, NGO, and government auditing standards. Check our full policy on the{' '}
                    <Link to="/customer-care" className="text-[#D63A3A] hover:underline font-semibold">
                      24x7 Customer Care page
                    </Link>
                    .
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> What paper weight (GSM) and ruling options are available across OMEGA books?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> All OMEGA Counter Books and Exercise Books use pure 70 GSM high-opacity white bond paper that prevents fountain pen and gel ink bleed-through. Ruling styles include Single Line (Feint Ruled with margin), Double Line, 5mm Square Grid, and Plain Unruled.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> What sizes of Kraft Bahasha envelopes are stocked in wholesale boxes?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> We manufacture tear-resistant virgin Kraft Bahasha document mailers with self-adhesive Peel &amp; Seal strips in A3 (Box of 250), A4 (Box of 500), A5, and A6 waybill sizes.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> How many cartons can I book in a single wholesale order?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> On OMEGA Stationery, you can order anywhere from 1 carton up to full Fuso or semi-trailer truckloads dispatched directly from our Mkuranga Dar es Salaam manufacturing plant or our Mbeya and Mwanza regional hubs.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> How much time does it take to receive my upcountry bus parcel confirmation?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> Orders confirmed before 2:00 PM EAT are handed over to verified upcountry bus cargo terminals the same day, and your official waybill photo and driver contact are sent to your WhatsApp and email within minutes of dispatch.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> Can I order custom school cover printing using my institutional account?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> Yes, you can. At the time of ordering on our{' '}
                    <Link to="/custom-printing" className="text-[#D63A3A] hover:underline font-semibold">
                      Custom School Branding page
                    </Link>
                    , submit your school crest, colours, and page count specifications.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> How can I track my dispatched stationery cartons across Tanzania&apos;s 31 regions?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> By entering your Order ID on our{' '}
                    <Link to="/tracking" className="text-[#D63A3A] hover:underline font-semibold">
                      Order Tracking page
                    </Link>{' '}
                    or messaging our dispatch desk on WhatsApp (+255 624 265 480), you can view live transit updates from factory loading to regional arrival.
                  </p>

                  <p>
                    <strong className="text-zinc-800">Q.</strong> What payment options are supported for retail and wholesale stationery orders?
                    <br />
                    <strong className="text-zinc-800">Ans:</strong> We support M-Pesa, Tigo Pesa, Airtel Money, CRDB Bank, NMB Bank corporate transfers, institutional LPOs for approved tenders, and Cash on Delivery for verified dispatches.
                  </p>
                </div>

                {/* Editorial Section 1 */}
                <div className="space-y-2 pt-1">
                  <h3 className="text-xs sm:text-[13px] font-bold text-zinc-800">
                    Counter Book &amp; Stationery Ordering on OMEGA Tanzania
                  </h3>
                  <p>
                    Have you been looking for durable hardcover Counter Books and classroom Exercise Books that never shed pages or bleed ink, but struggled with inconsistent market quality? Now you can order authentic <strong className="text-zinc-800">factory-direct stationery</strong> on OMEGA Stationery Tanzania at transparent wholesale and retail prices. Whether you are stocking a regional bookshop in Mwanza, preparing a secondary school tender in Arusha, or equipping an accounting department in Dar es Salaam, our platform has an easy-to-use interface that lets you compare quires, page counts, and carton rates in seconds.
                  </p>
                  <p>
                    <strong className="text-zinc-800">Order Books &amp; Envelopes Online</strong>
                    <br />
                    Gone are the days when upcountry stationers and school bursars had to travel to Dar es Salaam just to verify paper GSM and negotiate carton pricing. Apart from letting you buy individual notebooks and bulk cartons at factory prices, OMEGA Stationery takes care of your complete logistics—from TRA EFD fiscal invoicing to shrink-wrapped waterproof carton packaging.
                  </p>
                  <p>
                    <strong className="text-zinc-800">Shop Wholesale &amp; Retail Stationery</strong>
                    <br />
                    If you have never ordered from our storefront before, you can navigate through our departments in no time:
                    <br />
                    Top Deals: In the &quot;Widest Collection&quot; and &quot;Offer Zone&quot; sections, you will find up to 20% off on full cartons of Quire 2, Quire 3, and Quire 4 Counter Books.
                    <br />
                    Specification Checklist: Every product page displays certified technical specifications including 70 GSM bond paper weight, Smyth-sewn thread binding, ruling style, and exact carton pack count.
                    <br />
                    OMEGA Plus Rewards: If you are a recurring wholesale partner or school procurement officer, you earn OMEGA Plus Zone credits on every carton ordered, redeemable against future school term supplies.
                  </p>
                </div>

                {/* Editorial Section 2 */}
                <div className="space-y-2 pt-1">
                  <h3 className="text-xs sm:text-[13px] font-bold text-zinc-800">
                    Hassle-Free Wholesale &amp; Institutional Stationery Procurement
                  </h3>
                  <p>
                    You can now procure your complete stationery inventory for all 31 regions of Tanzania—from Dar es Salaam, Mbeya, and Mwanza to Dodoma, Arusha, Tanga, and Zanzibar—at factory-direct rates. Once you place your order on the OMEGA site or via our direct WhatsApp desk, our warehouse team prepares, straps, and dispatches your cartons without third-party brokerage fees.
                  </p>
                  <p>
                    <strong className="text-zinc-800">Pure 70 GSM Archival Paper &amp; Smyth-Sewn Binding</strong>
                    <br />
                    As mentioned above, every OMEGA book is engineered to institutional benchmarks. Our Counter Books open 180° lay-flat thanks to industrial Smyth-sewn thread stitching and rigid black-and-red hardcover boards, ensuring ledger entries near the spine are effortless to write and photocopy.
                  </p>
                  <p>
                    <strong className="text-zinc-800">Affordable Wholesale Carton Rates</strong>
                    <br />
                    Now that you know how to go about your online stationery procurement, do not wait until the school term rush begins. Whether you need 200-page Single Line Exercise Books, A4 Peel &amp; Seal Kraft Bahasha mailers, or foil-stamped Visitor Gate Registers, you can lock in factory carton rates today and receive instant dispatch confirmation.
                  </p>
                </div>

                {/* Editorial Section 3 */}
                <div className="space-y-2 pt-1">
                  <h3 className="text-xs sm:text-[13px] font-bold text-zinc-800">
                    Nationwide 31 Regions Stationery Delivery Made Convenient
                  </h3>
                  <p>
                    We all want our schools, offices, and stationery shops to run smoothly without stockouts or overpriced middlemen. By ordering directly from Indigo Printed Limited&apos;s OMEGA Stationery portal, you can compare individual unit prices against bulk carton rates, download the official 2026 TSh price list, and schedule direct bus cargo delivery to your nearest regional terminal.
                  </p>
                  <p>
                    <strong className="text-zinc-800">Try Online Stationery Ordering</strong>
                    <br />
                    Avoid hidden broker markups by booking your Counter Books, Exercise Books, and Kraft Bahasha directly from the manufacturer. With online and WhatsApp ordering, you can verify live stock availability and receive your TRA fiscal receipt immediately.
                  </p>
                  <p>
                    <strong className="text-zinc-800">Book Your School &amp; Office Supplies in Advance</strong>
                    <br />
                    Planning ahead for academic terms or annual corporate audits saves your institution significant budget. Order wholesale cartons in advance on OMEGA Stationery Tanzania and enjoy priority factory dispatch and guaranteed carton savings.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 3. Dark 6-Column E-Commerce Footer with Official OMEGA Brand Logo */}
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
