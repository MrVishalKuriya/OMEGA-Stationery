import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Gift,
  Sparkles,
  Bell,
  Headphones,
  Megaphone,
  ArrowRight,
  MessageCircle,
  Phone,
  Printer,
  Truck,
  CreditCard,
  Award,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/context/StoreContext';
import { SEOHead } from '@/components/SEOHead';
import { formatPrice } from '@/types/store';

/* ============================================================================
 * 1. OMEGA PLUS REWARDS & BULK CARTON REBATES PAGE (/rewards)
 * ============================================================================ */
export const RewardsPage: React.FC = () => {
  const { language } = useStore();
  const [cartonsPerTerm, setCartonsPerTerm] = useState<number>(25);

  const estimatedSpend = cartonsPerTerm * 58000;
  const rebatePercent =
    cartonsPerTerm >= 100 ? 12 : cartonsPerTerm >= 50 ? 8 : cartonsPerTerm >= 20 ? 5 : 2;
  const rebateAmount = Math.round((estimatedSpend * rebatePercent) / 100);
  const tierLabel =
    cartonsPerTerm >= 100
      ? 'Platinum Institutional Partner'
      : cartonsPerTerm >= 50
      ? 'Gold Regional Distributor'
      : cartonsPerTerm >= 20
      ? 'Silver Bookshop Member'
      : 'Standard OMEGA Plus Member';

  return (
    <div className="min-h-screen bg-[#F7F4EE] py-8 px-4 sm:px-6 lg:px-8 text-[#161518]">
      <SEOHead
        title="OMEGA Plus Rewards & Carton Rebates | OMEGA Stationery Tanzania"
        description="Earn volume carton rebates, free exercise book bonus packs, and priority upcountry bus parcel dispatch with OMEGA Plus Rewards."
      />
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Hero Banner in OMEGA Counter Book Obsidian Black & Crimson Red */}
        <div className="rounded-2xl bg-gradient-to-r from-[#141416] via-[#24181A] to-[#B91C1C] text-white p-6 sm:p-10 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#F3D28A] via-[#E9B44C] to-[#B8862B] text-[#141416] text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>OMEGA PLUS REWARDS ZONE</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {language === 'sw'
                ? 'Zawadi za OMEGA Plus & Punguzo la Katoni'
                : 'Earn Cash Rebates & Free Bonus Cartons Every Term'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
              Every wholesale carton of Counter Books, Exercise Books, or Kraft Bahasha earns OMEGA
              Plus points redeemable for instant invoice discounts and free classroom stationery
              packs.
            </p>
          </div>
          <Link
            to="/wholesale"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#F3D28A] via-[#E9B44C] to-[#B8862B] hover:opacity-95 text-[#141416] font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-sm transition-opacity shrink-0"
          >
            Explore Wholesale Cartons →
          </Link>
        </div>

        {/* Interactive Rebate Calculator + Tier Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6E0D5] p-6 shadow-2xs space-y-5 text-left">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D63A3A]">
                  INTERACTIVE REBATE SIMULATOR
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#161518] mt-0.5">
                  Calculate Your School Term Carton Rebate
                </h2>
              </div>
              <Award className="w-8 h-8 text-[#B8862B] shrink-0" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs sm:text-sm font-bold">
                <span>Cartons Ordered Per Term:</span>
                <span className="text-[#D63A3A] font-extrabold">{cartonsPerTerm} Cartons</span>
              </div>
              <input
                type="range"
                min={5}
                max={150}
                step={5}
                value={cartonsPerTerm}
                onChange={(e) => setCartonsPerTerm(Number(e.target.value))}
                className="w-full accent-[#D63A3A] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-zinc-500">
                <span>5 Cartons</span>
                <span>50 Cartons</span>
                <span>100 Cartons</span>
                <span>150+ Cartons</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E0D5]">
                <span className="text-[11px] text-zinc-500 block">Your Member Tier</span>
                <span className="text-xs sm:text-sm font-extrabold text-[#8C621E] mt-1 block">
                  {tierLabel}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E0D5]">
                <span className="text-[11px] text-zinc-500 block">Cashback Rate</span>
                <span className="text-lg font-extrabold text-[#161518] mt-0.5 block">
                  {rebatePercent}% Rebate
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#F5D0D0]">
                <span className="text-[11px] text-zinc-600 block">Estimated Term Bonus</span>
                <span className="text-lg font-extrabold text-[#D63A3A] mt-0.5 block">
                  {formatPrice(rebateAmount, 'TSh')}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/255624265480?text=${encodeURIComponent(
                  `Hello OMEGA Stationery, I want to enroll in OMEGA Plus Rewards for an order of ${cartonsPerTerm} cartons (${tierLabel}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#16a34a] text-white text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Claim {rebatePercent}% Rebate on WhatsApp</span>
              </a>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#161518] hover:bg-[#D63A3A] text-white text-xs font-bold transition-colors"
              >
                <span>Browse Eligible Cartons</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Column: Active Reward Coupons */}
          <div className="lg:col-span-5 space-y-3 text-left">
            {[
              {
                code: 'OMEGA-TERM20',
                title: '20% Off Bulk Counter Book Q3 Cartons',
                desc: 'Valid on orders of 10+ cartons (360+ books). Includes free Dar es Salaam delivery.',
                badge: 'ACTIVE OFFER',
              },
              {
                code: 'FREE-BAHASHA',
                title: '1 Free Box of A4 Kraft Bahasha (500 Pcs)',
                desc: 'Automatically included with any school tender order above TSh 1,500,000.',
                badge: 'BONUS GIFT',
              },
              {
                code: 'BUS-CARGO50',
                title: '50% Off Upcountry Bus Parcel Freight',
                desc: 'Subsidized daily bus cargo dispatch to Mwanza, Mbeya, Arusha, Dodoma & all 31 regions.',
                badge: 'LOGISTICS PERK',
              },
            ].map((perk) => (
              <div
                key={perk.code}
                className="bg-white rounded-2xl border border-[#E6E0D5] p-4 shadow-2xs flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded bg-[#FAF3E3] text-[#8C621E] border border-[#E9D5A1] text-[10px] font-bold">
                    {perk.badge}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#161518]">{perk.title}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{perk.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(perk.code);
                    toast.success(`Reward code ${perk.code} copied!`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E6E0D5] hover:bg-[#D63A3A] hover:text-white text-[#161518] font-mono text-xs font-bold shrink-0 transition-colors cursor-pointer"
                >
                  {perk.code}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. INSTITUTIONAL VOUCHERS & STATIONERY GIFT CARDS PAGE (/gift-cards)
 * ============================================================================ */
export const GiftCardsPage: React.FC = () => {
  const [selectedAmount, setSelectedAmount] = useState<number>(100000);
  const [selectedOccasion, setSelectedOccasion] = useState<string>(
    'Back to School Stationery Pack'
  );
  const [recipientName, setRecipientName] = useState<string>('');
  const [recipientPhone, setRecipientPhone] = useState<string>('');

  const amounts = [25000, 50000, 100000, 250000, 500000];
  const occasions = [
    'Back to School Stationery Pack',
    'Corporate Office Supply Credit',
    'Sponsor a Classroom Donation',
    'University Scholar Book Grant',
  ];

  const handleOrderVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Stationery Voucher (${formatPrice(selectedAmount, 'TSh')}) prepared!`, {
      description: `Recipient: ${recipientName || 'Valued Scholar'}`,
    });
    const msg = `Hello OMEGA Stationery, I would like to purchase an OMEGA Gift Voucher:\n- Type: ${selectedOccasion}\n- Value: ${formatPrice(selectedAmount, 'TSh')}\n- Recipient: ${recipientName || 'N/A'} (${recipientPhone || 'N/A'})`;
    window.open(`https://wa.me/255624265480?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] py-8 px-4 sm:px-6 lg:px-8 text-[#161518]">
      <SEOHead
        title="Stationery Gift Cards & Institutional Vouchers | OMEGA Tanzania"
        description="Purchase digital OMEGA Stationery Gift Vouchers for Back-to-School students, corporate teams, and school sponsorships across Tanzania."
      />
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-[#E6E0D5] p-6 sm:p-8 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Interactive Voucher Configurator */}
          <form onSubmit={handleOrderVoucher} className="lg:col-span-7 space-y-5 text-left">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D63A3A]">
                OMEGA DIGITAL &amp; PHYSICAL VOUCHERS
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161518] mt-1">
                Stationery Gift Cards &amp; School Vouchers
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Redeemable on all Counter Books, Classroom Exercise Books, Kraft Bahasha, and Office
                Registers nationwide.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-700 mb-2">
                1. Choose Voucher Purpose
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {occasions.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setSelectedOccasion(occ)}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                      selectedOccasion === occ
                        ? 'border-[#D63A3A] bg-[#FDF2F2] text-[#D63A3A]'
                        : 'border-[#E6E0D5] hover:border-zinc-300 text-zinc-700'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-zinc-700 mb-2">
                2. Select Voucher Value (TSh)
              </label>
              <div className="flex flex-wrap gap-2">
                {amounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSelectedAmount(amt)}
                    className={`px-4 py-2.5 rounded-xl font-sans text-xs font-extrabold border transition-all cursor-pointer ${
                      selectedAmount === amt
                        ? 'bg-[#161518] text-white border-[#161518]'
                        : 'bg-[#FAF8F5] text-zinc-800 border-[#E6E0D5] hover:border-zinc-300'
                    }`}
                  >
                    {formatPrice(amt, 'TSh')}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Recipient / School Name
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Azania Secondary School"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D5] text-xs focus:outline-none focus:border-[#D63A3A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Recipient WhatsApp / Phone
                </label>
                <input
                  type="text"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="e.g. +255 715 000 000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D5] text-xs focus:outline-none focus:border-[#D63A3A]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Purchase Voucher ({formatPrice(selectedAmount, 'TSh')})</span>
            </button>
          </form>

          {/* Right: Live Digital Gift Card Preview in Liquid Glass UI/UX & Enhanced Graphics */}
          <div className="lg:col-span-5">
            <div className="relative rounded-xl p-1 bg-gradient-to-br from-[#141416] via-[#1c1b20] to-[#991b1b] shadow-[0_20px_50px_rgba(20,20,22,0.35)] overflow-hidden group">
              {/* Ambient Liquid Glass Orbs & Glows Behind Frosted Layer */}
              <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#D63A3A]/65 blur-2xl pointer-events-none transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute -bottom-14 -left-10 w-44 h-44 rounded-full bg-[#E9B44C]/40 blur-2xl pointer-events-none transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />

              {/* Decorative SVG Archival Guilloché Wave & 70 GSM Ruled Lines Graphic */}
              <svg
                viewBox="0 0 500 300"
                fill="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              >
                <defs>
                  <linearGradient id="omegaGlassWave" x1="0" y1="0" x2="500" y2="300" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#E9B44C" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#D63A3A" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                <path
                  d="M-40 220 C 90 130, 210 270, 350 160 C 430 100, 490 150, 550 90"
                  stroke="url(#omegaGlassWave)"
                  strokeWidth="1.75"
                />
                <path
                  d="M-40 245 C 100 155, 220 295, 360 185 C 440 125, 495 175, 550 115"
                  stroke="url(#omegaGlassWave)"
                  strokeWidth="1.2"
                />
                <path
                  d="M-40 270 C 110 180, 230 320, 370 210 C 450 150, 500 200, 550 140"
                  stroke="url(#omegaGlassWave)"
                  strokeWidth="0.8"
                />
                <circle cx="425" cy="70" r="88" stroke="url(#omegaGlassWave)" strokeWidth="0.9" strokeDasharray="4 4" />
                <circle cx="425" cy="70" r="62" stroke="url(#omegaGlassWave)" strokeWidth="0.7" />
              </svg>

              {/* Inner Liquid Glass Surface */}
              <div className="relative z-10 rounded-lg bg-gradient-to-br from-white/[0.17] via-white/[0.06] to-black/[0.35] backdrop-blur-2xl border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] p-5 sm:p-6 text-white space-y-5 text-left overflow-hidden">
                {/* Top Diagonal Specular Glass Sheen */}
                <div className="absolute -top-24 -left-24 w-72 h-48 rotate-12 bg-gradient-to-br from-white/25 via-white/5 to-transparent pointer-events-none" />

                {/* Top Row: OMEGA Liquid Glass Brand Crest + Gold Smart Chip & Gift Seal */}
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-md border border-white/30 shadow-inner flex items-center justify-center p-1.5 shrink-0">
                      <img
                        src="/logo-icon-white.png"
                        alt="OMEGA Emblem"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif font-black text-2xl tracking-tight text-white drop-shadow-xs">
                          OMEGA
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-[#E9B44C]/25 border border-[#E9B44C]/50 text-[#F3D28A] font-mono text-[8.5px] font-bold uppercase tracking-wider">
                          PLUS
                        </span>
                      </div>
                      <span className="block text-[8.5px] font-mono uppercase tracking-[0.22em] text-zinc-200">
                        STATIONERY TANZANIA
                      </span>
                    </div>
                  </div>

                  {/* Frosted Glass Gift Emblem */}
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#F3D28A]/30 to-[#B8862B]/20 backdrop-blur-md border border-[#F3D28A]/45 shadow-md flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5 text-[#F3D28A]" />
                  </div>
                </div>

                {/* Middle Row: Metallic Gold EMV Chip + Contactless Wave + Voucher Amount */}
                <div className="relative pt-1 space-y-3">
                  <div className="flex items-center justify-between">
                    {/* Realistic Metallic Executive Gold Smart Chip Graphic */}
                    <div className="flex items-center gap-2.5">
                      <div className="w-11 h-8 rounded-md bg-gradient-to-br from-[#F7DF9C] via-[#E9B44C] to-[#9E6E18] p-1 border border-white/40 shadow-sm grid grid-cols-3 gap-0.5">
                        <div className="border border-black/25 rounded-[2px]" />
                        <div className="border border-black/25 rounded-[2px] bg-black/10" />
                        <div className="border border-black/25 rounded-[2px]" />
                        <div className="border border-black/25 rounded-[2px]" />
                        <div className="border border-black/25 rounded-[2px]" />
                        <div className="border border-black/25 rounded-[2px]" />
                      </div>
                      {/* Contactless NFC Wave SVG */}
                      <svg className="w-4 h-4 text-white/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M8.5 14.5A4 4 0 0 1 8.5 9.5" />
                        <path d="M11.5 17A7.5 7.5 0 0 1 11.5 7" />
                        <path d="M14.5 19.5A11 11 0 0 1 14.5 4.5" />
                      </svg>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 font-mono text-[9.5px] font-bold text-zinc-100 tracking-wider">
                      OMG-2026-{selectedAmount / 1000}K
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#F3D28A]">
                      <Sparkles className="w-3 h-3 text-[#F3D28A]" />
                      <span>{selectedOccasion}</span>
                    </span>
                    <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-sm tabular-nums">
                      {formatPrice(selectedAmount, 'TSh')}
                    </div>
                  </div>
                </div>

                {/* Bottom Liquid Glass Frosted Info Dock + Verification Barcode */}
                <div className="relative rounded-lg bg-black/35 backdrop-blur-md border border-white/15 p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="text-[9.5px] uppercase tracking-wider text-zinc-300 font-mono block">
                      Issued To
                    </span>
                    <span className="font-extrabold text-white truncate block mt-0.5">
                      {recipientName || 'Valued Scholar / Institution'}
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[9.5px] uppercase tracking-wider text-zinc-300 font-mono block">
                      Validity
                    </span>
                    <span className="font-mono font-bold text-[#F3D28A] text-[11px] block mt-0.5">
                      12 Months · All 31 Regions
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. NOTIFICATION & STOCK ALERT PREFERENCES PAGE (/notifications)
 * ============================================================================ */
export const NotificationsPage: React.FC = () => {
  const [prefs, setPrefs] = useState({
    stockAlerts: true,
    cartonPriceDrops: true,
    busWaybillSms: true,
    tenderDeadlines: true,
    efdReceipts: true,
  });

  const togglePref = (key: keyof typeof prefs) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      toast.success('Notification preference updated');
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] py-8 px-4 sm:px-6 lg:px-8 text-[#161518]">
      <SEOHead
        title="Notification & Stock Alert Preferences | OMEGA Stationery"
        description="Manage your WhatsApp stock alerts, wholesale carton price-drop notifications, and bus parcel waybill updates."
      />
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-[#E6E0D5] p-6 sm:p-8 shadow-2xs space-y-6 text-left">
        <div className="flex items-center gap-3 pb-4 border-b border-[#EFECE6]">
          <div className="w-11 h-11 rounded-xl bg-[#FDF2F2] text-[#D63A3A] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#161518]">
              Notification &amp; Alert Preferences
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Choose how OMEGA Stationery contacts you for stock restocks, bus waybills, and
              wholesale carton promotions.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#EFECE6]">
          {[
            {
              key: 'stockAlerts' as const,
              title: 'Instant Back-in-Stock WhatsApp Alerts',
              desc: 'Get notified immediately when Counter Books or Exercise Books return to stock at our Mkuranga & Mbeya factories.',
            },
            {
              key: 'cartonPriceDrops' as const,
              title: 'Wholesale Carton Price-Drop & Term Sale Alerts',
              desc: 'Receive early access to 20% off school term carton promotions and factory clearance rates.',
            },
            {
              key: 'busWaybillSms' as const,
              title: 'Upcountry Bus Parcel Dispatch & Waybill Tracking',
              desc: 'Automatic WhatsApp photo of your bus parcel waybill receipt as soon as your cartons board the bus.',
            },
            {
              key: 'tenderDeadlines' as const,
              title: 'School & Government Tender Catalog Updates',
              desc: 'Receive official 2026 SKU specifications and proforma invoice templates for institutional tenders.',
            },
            {
              key: 'efdReceipts' as const,
              title: 'TRA EFD Digital Tax Invoice Delivery',
              desc: 'Send electronic fiscal receipts directly to your registered email and WhatsApp after checkout.',
            },
          ].map((item) => (
            <div key={item.key} className="py-4 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[#161518]">{item.title}</h3>
                <p className="text-xs text-zinc-500">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => togglePref(item.key)}
                aria-pressed={prefs[item.key]}
                className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                  prefs[item.key] ? 'bg-[#D63A3A]' : 'bg-zinc-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    prefs[item.key] ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. 24x7 CUSTOMER CARE & WHATSAPP SUPPORT DESK PAGE (/customer-care)
 * ============================================================================ */
export const CustomerCarePage: React.FC = () => {
  const reps = [
    {
      name: 'Vijesh K. Halai',
      role: 'Co-Founder & Managing Director',
      phone: '+255 624 265 480',
      digits: '255624265480',
      badge: 'Primary Orders Desk',
    },
    {
      name: 'Kanti Bhai K. Halai',
      role: 'Co-Founder & Executive Director',
      phone: '+255 715 268 391',
      digits: '255715268391',
      badge: 'Executive & Tenders',
    },
    {
      name: 'Gupta Vivek',
      role: 'Mbeya Branch Manager',
      phone: '+255 746 268 391',
      digits: '255746268391',
      badge: 'Southern Highlands Hub',
    },
    {
      name: 'Gupta Alok',
      role: 'Mwanza Branch Manager',
      phone: '+255 699 032 777',
      digits: '255699032777',
      badge: 'Lake Zone Hub',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4EE] py-8 px-4 sm:px-6 lg:px-8 text-[#161518]">
      <SEOHead
        title="24x7 Customer Care & Direct Factory Help Center | OMEGA Stationery"
        description="Contact OMEGA Stationery Tanzania 24x7 for order tracking, wholesale proforma invoices, and upcountry bus parcel dispatch."
      />
      <div className="max-w-6xl mx-auto space-y-6 text-left">
        <div className="bg-white rounded-2xl border border-[#E6E0D5] p-6 sm:p-8 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D63A3A]">
              <Headphones className="w-4 h-4" />
              <span>24x7 FACTORY SUPPORT &amp; DISPATCH DESK</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161518]">
              How Can We Help You Today?
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Direct phone and WhatsApp assistance from our Dar es Salaam (Mkuranga), Mbeya, and
              Mwanza factory teams.
            </p>
          </div>
          <Link
            to="/track-order"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold shrink-0"
          >
            <Truck className="w-4 h-4" />
            <span>Track Bus Parcel Order</span>
          </Link>
        </div>

        {/* 4 Direct Representative Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {reps.map((rep) => (
            <div
              key={rep.digits}
              className="bg-white rounded-2xl border border-[#E6E0D5] p-5 shadow-2xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FDF2F2] text-[#D63A3A] text-[10px] font-bold">
                  {rep.badge}
                </span>
                <h3 className="text-base font-extrabold text-[#161518]">{rep.name}</h3>
                <p className="text-xs text-zinc-500">{rep.role}</p>
                <p className="text-sm font-mono font-extrabold text-[#161518] pt-1">{rep.phone}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <a
                  href={`https://wa.me/${rep.digits}?text=Hello%20${encodeURIComponent(
                    rep.name
                  )},%20I%20need%20assistance%20with%20OMEGA%20Stationery.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#25D366] hover:bg-[#16a34a] text-white text-xs font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:+${rep.digits}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#FAF8F5] border border-[#E6E0D5] hover:bg-zinc-100 text-[#161518] text-xs font-bold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. CUSTOM SCHOOL BRANDING & PRINTING PAGE (/custom-printing)
 * ============================================================================ */
export const CustomPrintingPage: React.FC = () => {
  const [schoolName, setSchoolName] = useState<string>('');
  const [bookEdition, setBookEdition] = useState<string>('Exercise Book 200 Pages (Single Line)');
  const [cartonQty, setCartonQty] = useState<number>(30);

  return (
    <div className="min-h-screen bg-[#F7F4EE] py-8 px-4 sm:px-6 lg:px-8 text-[#161518]">
      <SEOHead
        title="Custom School Crest Printing & Branded Notebooks | OMEGA Tanzania"
        description="Custom print your school crest, motto, and colors on OMEGA 70 GSM Exercise Books and Counter Books direct from our factory."
      />
      <div className="max-w-5xl mx-auto bg-white rounded-2xl border border-[#E6E0D5] p-6 sm:p-10 shadow-2xs space-y-6 text-left">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D63A3A]">
            <Megaphone className="w-4 h-4" />
            <span>CUSTOM FACTORY PRINTING &amp; BRANDING</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161518]">
            Custom School &amp; Corporate Branded Notebooks
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Print your school emblem, custom cover color, academic rules, and company logo directly
            on authentic OMEGA 70 GSM notebooks at factory-direct carton prices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">
              School or Institution Name
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="e.g. St. Marian Secondary School"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D5] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">
              Target Book / Envelope Edition
            </label>
            <select
              value={bookEdition}
              onChange={(e) => setBookEdition(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D5] text-xs bg-white"
            >
              <option>Exercise Book 200 Pages (Single Line)</option>
              <option>Exercise Book 100 Pages (Single &amp; Double)</option>
              <option>Hardcover Counter Book Q3 (288 Pages)</option>
              <option>Printed A4 Kraft Bahasha Envelopes</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">
              Estimated Quantity (Cartons)
            </label>
            <input
              type="number"
              min={10}
              value={cartonQty}
              onChange={(e) => setCartonQty(Math.max(10, Number(e.target.value)))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D5] text-xs"
            />
          </div>
        </div>

        <div className="pt-2">
          <a
            href={`https://wa.me/255624265480?text=${encodeURIComponent(
              `Hello OMEGA Factory Desk, we would like a quote for Custom Branded Printing:\n- Institution: ${
                schoolName || 'School / Corporate'
              }\n- Item: ${bookEdition}\n- Quantity: ${cartonQty} Cartons`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Request Custom Branding Quote on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. DOWNLOAD 2026 PRICE CATALOG & APP PAGE (/download-catalog)
 * ============================================================================ */
export const DownloadCatalogPage: React.FC = () => {
  const { products, addToCart } = useStore();
  const [filterText, setFilterText] = useState('');

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(filterText.toLowerCase()) ||
      p.sku.toLowerCase().includes(filterText.toLowerCase()) ||
      p.category.toLowerCase().includes(filterText.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F7F4EE] py-8 px-4 sm:px-6 lg:px-8 text-[#161518]">
      <SEOHead
        title="Download 2026 Wholesale Price Catalog | OMEGA Stationery Tanzania"
        description="Official 2026 OMEGA Stationery Tanzania wholesale price list, SKU chart, and printable carton rate table."
      />
      <div className="max-w-6xl mx-auto space-y-6 text-left">
        <div className="bg-white rounded-2xl border border-[#E6E0D5] p-6 sm:p-8 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D63A3A]">
              OFFICIAL 2026 FACTORY PRICE SHEET
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161518] mt-1">
              2026 Wholesale &amp; Retail Stationery Catalog
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
              Print or save the complete OMEGA SKU and carton pricing directory for your procurement
              committee.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF Catalog</span>
            </button>
          </div>
        </div>

        {/* Search & Live Price Table */}
        <div className="bg-white rounded-2xl border border-[#E6E0D5] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter price list by product name, SKU, or category..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E6E0D5] text-xs"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E6E0D5] bg-[#FAF8F5] text-[#161518] font-bold uppercase">
                  <th className="py-3 px-3">SKU</th>
                  <th className="py-3 px-3">Stationery Item</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Price (TSh)</th>
                  <th className="py-3 px-3 text-right">Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {filtered.map((p) => {
                  const eff =
                    p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
                      ? p.discountPrice
                      : p.price;
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF8F5]">
                      <td className="py-3 px-3 font-mono text-zinc-500">{p.sku}</td>
                      <td className="py-3 px-3 font-bold text-[#161518]">
                        <Link to={`/product/${p.id}`} className="hover:text-[#D63A3A]">
                          {p.name}
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-zinc-500">{p.category}</td>
                      <td className="py-3 px-3 font-extrabold text-[#161518]">
                        {formatPrice(eff, 'TSh')}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(p.id, 1);
                            toast.success(`Added ${p.name} to cart`);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#161518] hover:bg-[#D63A3A] text-white text-[11px] font-bold cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
