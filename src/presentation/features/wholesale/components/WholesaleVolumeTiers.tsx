import React from 'react';
import { CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { AppSpotlightCard } from '@/components/ui/ReactBitsAppUI';

interface WholesaleVolumeTiersProps {
  onSelectTier: (quantityRange: string) => void;
}

export const WholesaleVolumeTiers: React.FC<WholesaleVolumeTiersProps> = ({ onSelectTier }) => {
  return (
    <section className="py-16 lg:py-22 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center space-y-2 mb-12">
        <div className="inline-flex items-center px-3.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--gold)]/30 text-xs font-bold text-[var(--gold)] font-mono uppercase tracking-widest shadow-xs">
          <span>TRANSPARENT VOLUME ARCHITECTURE</span>
        </div>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">
          Wholesale Discount Tiers
        </h2>
        <p className="text-sm text-[var(--text-muted)] max-w-lg mx-auto">
          Higher carton volumes unlock direct factory savings with tamper-evident strapping and official EFD tax receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
        {/* Tier 1: Starter */}
        <AppSpotlightCard
          spotlightColor="rgba(184, 134, 43, 0.14)"
          className="bg-[var(--surface-1)]/92 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--gold)]/55 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col"
        >
          <div className="p-7 sm:p-8 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border)]">
                  Starter Tier
                </span>
                <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">5 — 19 Cartons</span>
              </div>
              <h3 className="font-heading text-2xl font-bold text-[var(--text)]">Retailers &amp; Kiosks</h3>
              <div className="my-5 pb-5 border-b border-[var(--border)]">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-[var(--text)] font-mono tabular-nums">20%</span>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    OFF Retail MSRP
                  </span>
                </div>
                <span className="text-xs text-[var(--text-muted)] mt-1 block">
                  Perfect for local stationery shops &amp; primary day schools
                </span>
              </div>
              <ul className="space-y-3 text-xs text-[var(--text-muted)]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Min order: 5 Cartons (approx. 180 — 240 units)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Mixed carton varieties allowed in a single shipment</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Factory-sealed heavy kraft protective packaging</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Upcountry bus parcel waybill to all major towns</span>
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <a
                href="#inquiry"
                onClick={() => onSelectTier('5 — 19 Cartons (20% OFF)')}
                className="w-full py-3.5 px-4 rounded-full border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
              >
                <span>Select Starter Tier</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </AppSpotlightCard>

        {/* Tier 2: Business (Most Popular) */}
        <div className="relative md:-translate-y-2 flex flex-col">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full bg-[var(--red)] text-white text-[10px] font-black uppercase tracking-widest shadow-md flex items-center gap-1.5 whitespace-nowrap">
            <Sparkles className="w-3 h-3 text-white" />
            <span>MOST POPULAR · BEST VALUE</span>
          </div>

          <AppSpotlightCard
            spotlightColor="rgba(214, 58, 58, 0.16)"
            className="bg-[var(--surface-1)]/96 backdrop-blur-xl text-[var(--text)] border-2 border-[var(--red)] rounded-2xl shadow-xl flex-1 flex flex-col"
          >
            <div className="p-7 sm:p-8 flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between mb-4 pt-1">
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[var(--surface-2)] text-[var(--gold)] border border-[var(--gold)]/30">
                    Business Tier
                  </span>
                  <span className="text-xs font-semibold text-[var(--red)] tabular-nums">20 — 49 Cartons</span>
                </div>
                <h3 className="font-heading text-2xl font-bold text-[var(--text)]">Schools &amp; Bookstores</h3>
                <div className="my-5 pb-5 border-b border-[var(--border)]">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-[var(--red)] font-mono tabular-nums">30%</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      OFF Retail MSRP
                    </span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)] mt-1 block">
                    Engineered for secondary schools, colleges, and regional stockists
                  </span>
                </div>
                <ul className="space-y-3 text-xs text-[var(--text-muted)]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--red)] shrink-0 mt-0.5" />
                    <span>Min order: 20 Cartons (approx. 720 — 960 units)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--red)] shrink-0 mt-0.5" />
                    <span>Custom institution stamp &amp; school crest option</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--red)] shrink-0 mt-0.5" />
                    <span>Subsidized shipping allowance on bus freight cargo</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--red)] shrink-0 mt-0.5" />
                    <span>Priority factory loading with official EFD Tax Invoice</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8">
                <a
                  href="#inquiry"
                  onClick={() => onSelectTier('20 — 49 Cartons (30% OFF - Most Popular)')}
                  className="w-full py-3.5 px-4 rounded-full bg-[var(--red)] hover:opacity-90 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 min-h-[44px] shadow-lg active:scale-95 cursor-pointer transition-all"
                >
                  <span>Select Business Tier</span>
                  <ChevronRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </AppSpotlightCard>
        </div>

        {/* Tier 3: Enterprise */}
        <AppSpotlightCard
          spotlightColor="rgba(184, 134, 43, 0.16)"
          className="bg-[var(--surface-1)]/92 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--gold)]/55 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col"
        >
          <div className="p-7 sm:p-8 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border)]">
                  Enterprise Tier
                </span>
                <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">50+ Cartons</span>
              </div>
              <h3 className="font-heading text-2xl font-bold text-[var(--text)]">Tenders &amp; Importers</h3>
              <div className="my-5 pb-5 border-b border-[var(--border)]">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-[var(--gold)] font-mono tabular-nums">40%</span>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    OFF Retail MSRP
                  </span>
                </div>
                <span className="text-xs text-[var(--text-muted)] mt-1 block">
                  For government bids, university bookstores, and regional tenders
                </span>
              </div>
              <ul className="space-y-3 text-xs text-[var(--text-muted)]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Min order: 50 Cartons (1,200 — 2,400+ units)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Full bespoke cover printing &amp; institution branding</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Dedicated corporate key account officer via WhatsApp</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>100% Transit insurance coverage on logistics</span>
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <a
                href="#inquiry"
                onClick={() => onSelectTier('50 — 99 Cartons (40% OFF - Enterprise)')}
                className="w-full py-3.5 px-4 rounded-full border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
              >
                <span>Select Enterprise Tier</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </AppSpotlightCard>
      </div>
    </section>
  );
};
