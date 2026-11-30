import React, { useState } from 'react';
import { TrendingUp, MessageCircle } from 'lucide-react';
import { formatPrice } from '@/types/store';

export type CartonSpecKey = 'q2' | 'q3' | 'q4' | 'ex200' | 'bahasha';

export interface CartonSpec {
  label: string;
  pcsPerBox: number;
  baseCarton: number;
  unitMSRP: number;
  boxWeight: string;
  packaging: string;
}

interface WholesaleCalculatorProps {
  cartonSpecs: Record<CartonSpecKey, CartonSpec>;
  currency: string;
  cleanWhatsappDigits: string;
}

export const WholesaleCalculator: React.FC<WholesaleCalculatorProps> = ({
  cartonSpecs,
  currency,
  cleanWhatsappDigits,
}) => {
  const [calcQuire, setCalcQuire] = useState<CartonSpecKey>('q2');
  const [calcCartons, setCalcCartons] = useState<number>(20);

  const currentCarton = cartonSpecs[calcQuire];

  // Tiered discount calculation
  const discountRate =
    calcCartons >= 50 ? 0.4 : calcCartons >= 20 ? 0.3 : calcCartons >= 5 ? 0.2 : 0.1;
  const grossTotal = currentCarton.baseCarton * calcCartons;
  const savingsAmount = Math.round(grossTotal * discountRate);
  const netTotal = grossTotal - savingsAmount;
  const totalUnits = calcCartons * currentCarton.pcsPerBox;
  const costPerUnit = Math.round(netTotal / totalUnits);
  const projectedRetailRevenue = totalUnits * currentCarton.unitMSRP;
  const retailerProfit = projectedRetailRevenue - netTotal;

  const whatsappUrl = `https://wa.me/${cleanWhatsappDigits}?text=${encodeURIComponent(
    `*OMEGA WHOLESALE CALCULATOR ORDER*\n` +
      `Product: ${currentCarton.label}\n` +
      `Quantity: ${calcCartons} Cartons (${totalUnits.toLocaleString()} Units)\n` +
      `Unit Cost: ${currency} ${costPerUnit.toLocaleString()}\n` +
      `Tier Discount: ${Math.round(discountRate * 100)}% OFF\n` +
      `Calculated Total: ${currency} ${netTotal.toLocaleString()}\n\n` +
      `Please prepare formal proforma invoice and confirm dispatch schedule.`
  )}`;

  return (
    <section
      id="calculator"
      className="py-16 lg:py-24 bg-[#FAFAFA] text-zinc-900 border-y border-zinc-200/80 relative overflow-hidden scroll-mt-20"
    >
      {/* Subtle Light Red Ambient Glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[280px] bg-gradient-to-b from-red-100/60 via-red-50/30 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center space-y-2.5 mb-12">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold text-[#D63A3A] bg-red-50 border border-red-200 font-mono tracking-widest uppercase shadow-2xs">
            <span>DYNAMIC PROFORMA &amp; MARGIN SIMULATOR</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-900 tracking-tight">
            Calculate Exact Carton &amp; Profit Savings
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 max-w-xl mx-auto leading-relaxed">
            Select your product line and carton volume to calculate your net factory price, unit cost, and estimated retailer profit margins.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Inputs Column */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-zinc-200/90 space-y-7 shadow-sm relative">
            {/* Step 1: Product Selection */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-5 h-5 rounded-md bg-red-50 border border-red-200 text-[#D63A3A] font-mono text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                  1
                </span>
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-700">
                  Choose Product Line:
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(
                  [
                    { key: 'q2', title: 'Q2 Counter Book', sub: '192p · 48/Box' },
                    { key: 'q3', title: 'Q3 Counter Book', sub: '288p · 36/Box' },
                    { key: 'q4', title: 'Q4 Counter Book', sub: '384p · 24/Box' },
                    { key: 'ex200', title: 'Exercise Book', sub: '200p · 72/Box' },
                    { key: 'bahasha', title: 'Kraft Bahasha A4', sub: '250 Pcs/Box' },
                  ] as const
                ).map((item) => {
                  const isSelected = calcQuire === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setCalcQuire(item.key)}
                      className={`p-3.5 rounded-xl border text-left transition-all relative cursor-pointer ${
                        isSelected
                          ? 'bg-[#D63A3A] text-white border-[#D63A3A] shadow-md shadow-red-600/20'
                          : 'bg-white hover:bg-red-50 text-zinc-800 hover:text-[#D63A3A] border-zinc-200 hover:border-red-200'
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold leading-snug">{item.title}</div>
                      <div className={`text-[11px] mt-1 font-mono ${isSelected ? 'text-white/85' : 'text-zinc-500'}`}>
                        {item.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Carton Quantity Controls */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-red-50 border border-red-200 text-[#D63A3A] font-mono text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                    2
                  </span>
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-700">
                    Select Carton Quantity:
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={calcCartons}
                    onChange={(e) => setCalcCartons(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20 px-3 py-1.5 text-right text-xs font-bold rounded-lg bg-zinc-50 border border-zinc-300 text-zinc-900 font-mono focus:outline-none focus:border-[#D63A3A] focus:ring-1 focus:ring-[#D63A3A]"
                  />
                  <span className="text-xs font-mono text-zinc-500">Cartons</span>
                </div>
              </div>

              {/* Range Slider */}
              <div className="py-2 mb-3">
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={calcCartons}
                  onChange={(e) => setCalcCartons(parseInt(e.target.value))}
                  className="w-full accent-[#D63A3A] cursor-pointer h-2 bg-zinc-200 rounded-lg appearance-none"
                />
              </div>

              {/* Quick Presets */}
              <div className="grid grid-cols-6 gap-2">
                {[5, 10, 20, 35, 50, 100].map((qty) => {
                  const isSelected = calcCartons === qty;
                  return (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setCalcCartons(qty)}
                      className={`py-2 text-xs font-bold rounded-lg border transition-all font-mono cursor-pointer ${
                        isSelected
                          ? 'bg-[#D63A3A] text-white border-[#D63A3A] shadow-sm shadow-red-600/20'
                          : 'bg-white text-zinc-700 hover:bg-red-50 hover:text-[#D63A3A] border-zinc-200 hover:border-red-200'
                      }`}
                    >
                      {qty}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specifications Box */}
            <div className="p-4 rounded-xl bg-red-50/60 border border-red-100 text-xs text-zinc-700 grid grid-cols-2 gap-4">
              <div>
                <span className="text-zinc-500 block text-[11px] font-mono uppercase tracking-wider mb-0.5">
                  Packaging Spec:
                </span>
                <span className="font-semibold text-zinc-900">{currentCarton.packaging}</span>
              </div>
              <div>
                <span className="text-zinc-500 block text-[11px] font-mono uppercase tracking-wider mb-0.5">
                  Consignment Weight:
                </span>
                <span className="font-semibold text-zinc-900 font-mono">
                  Approx. {(parseFloat(currentCarton.boxWeight) * calcCartons).toFixed(0)} kg
                </span>
              </div>
            </div>
          </div>

          {/* Financial Breakdown Card */}
          <div className="lg:col-span-5 bg-white text-zinc-900 p-6 sm:p-8 rounded-2xl border border-zinc-200/90 shadow-md space-y-6 relative overflow-hidden">
            {/* Top Crimson Accent Line */}
            <div className="absolute top-0 inset-x-0 h-1 bg-[#D63A3A]" />

            <div className="flex items-center justify-between pb-4 border-b border-zinc-200/80">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D63A3A] font-mono block">
                  CALCULATED SUMMARY
                </span>
                <h3 className="font-heading text-lg font-bold text-zinc-900 mt-0.5">
                  {currentCarton.label}
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                {Math.round(discountRate * 100)}% TIER DISCOUNT
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Carton Quantity:</span>
                <span className="font-bold text-zinc-900 font-mono">{calcCartons} Cartons</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Total Individual Units:</span>
                <span className="font-bold text-zinc-900 font-mono">
                  {totalUnits.toLocaleString()} Books / Pcs
                </span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Base Factory Carton Value:</span>
                <span className="font-mono text-zinc-700">
                  {formatPrice(grossTotal, currency)}
                </span>
              </div>
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Factory Volume Savings:</span>
                <span className="font-mono">- {formatPrice(savingsAmount, currency)}</span>
              </div>

              {/* Net Factory Wholesale Total */}
              <div className="pt-4 border-t border-zinc-200/80">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Net Factory Wholesale Total:
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-zinc-900 font-mono">
                    {formatPrice(netTotal, currency)}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 text-right mt-1 font-mono">
                  Unit Cost: <strong className="text-zinc-900 font-bold">{formatPrice(costPerUnit, currency)}</strong> per book
                </div>
              </div>

              {/* Retailer Resale Profit Projection */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 mt-3">
                <div className="flex items-center gap-1.5 font-bold text-xs mb-1.5 text-emerald-700">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span className="font-mono uppercase tracking-wider text-[11px]">Projected Retail Resale Profit</span>
                </div>
                <div className="flex justify-between text-[11px] text-emerald-800">
                  <span>At Standard Retail Price:</span>
                  <span className="font-mono font-bold text-emerald-900">{formatPrice(projectedRetailRevenue, currency)}</span>
                </div>
                <div className="flex justify-between font-bold text-xs text-emerald-700 pt-2 border-t border-emerald-200 mt-2">
                  <span>Your Gross Profit:</span>
                  <span className="font-mono text-base font-black text-emerald-700">+{formatPrice(retailerProfit, currency)}</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-4 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white font-bold font-mono text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-red-600/25 min-h-[48px] active:scale-[0.98] transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Confirm Proforma on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WholesaleCalculator;
