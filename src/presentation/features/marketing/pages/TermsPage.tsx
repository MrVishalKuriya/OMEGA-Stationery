import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShoppingBag, Truck, Scale, RefreshCw, AlertCircle, ArrowRight } from 'lucide-react';
import { SEOHead } from '@/components/SEOHead';

const TERMS_SECTIONS = [
  {
    icon: FileText,
    title: '1. Acceptance of Terms',
    body: [
      'By accessing or placing an order on OMEGA Stationery & Books, you agree to be bound by these Terms & Conditions and our Privacy Policy.',
      'We may update these terms periodically to reflect operational, product, or legal changes. Continued use of the storefront constitutes acceptance of the revised terms.',
    ],
  },
  {
    icon: ShoppingBag,
    title: '2. Products, Pricing & Wholesale Orders',
    body: [
      'All prices are displayed in Tanzanian Shillings (TSh) unless otherwise stated and may change without prior notice for future orders.',
      'Bulk carton orders, institutional accounts, and school tenders are subject to confirmed stock availability and written quotation approval.',
    ],
  },
  {
    icon: Truck,
    title: '3. Delivery & Regional Dispatch',
    body: [
      'Orders across Dar es Salaam and all 31 regions of Tanzania are dispatched via verified bus parcel and cargo partners.',
      'Estimated delivery timelines depend on destination and carrier schedules. Once handed over to the carrier, waybill details are shared for tracking.',
    ],
  },
  {
    icon: RefreshCw,
    title: '4. Returns, Damaged Goods & Cancellations',
    body: [
      'Please inspect cartons and exercise/counter book bundles upon receipt. Damaged, defective, or incorrect items must be reported within 48 hours with clear photos.',
      'Custom-printed orders and approved school tender runs cannot be cancelled once production has started.',
    ],
  },
  {
    icon: Scale,
    title: '5. Intellectual Property & Brand Usage',
    body: [
      'All OMEGA trademarks, logos, notebook cover artwork, product photography, and catalog content remain the exclusive property of OMEGA Stationery & Books.',
      'Reproduction or unauthorized commercial use of our brand assets is strictly prohibited without written permission.',
    ],
  },
  {
    icon: AlertCircle,
    title: '6. Limitation of Liability',
    body: [
      'OMEGA Stationery & Books is not liable for indirect or consequential delays caused by third-party transport carriers, weather events, or force majeure.',
      'Our maximum liability for any confirmed order issue is limited to the value of the affected goods.',
    ],
  },
];

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200">
      <SEOHead
        title="Terms & Conditions | OMEGA Stationery & Books"
        description="Read the terms and conditions governing retail orders, wholesale cartons, school tenders, and regional dispatch at OMEGA Stationery & Books."
      />

      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface-1)] py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--red)]/10 border border-[var(--red)]/25 text-[var(--red)] font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest">
            <Scale className="w-3.5 h-3.5" />
            <span>Storefront &amp; Wholesale Terms</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[var(--text)]">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl leading-relaxed">
            Clear guidelines covering pricing, bulk carton orders, nationwide bus parcel dispatch, and product guarantees for OMEGA Stationery &amp; Books.
          </p>
          <p className="font-mono text-[11px] text-[var(--text-muted)] uppercase tracking-wider">
            Last updated: December 26, 2026
          </p>
        </div>
      </section>

      {/* Sections */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        {TERMS_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          return (
            <article
              key={sec.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-6 sm:p-8 shadow-xs space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--red)]/10 border border-[var(--red)]/25 text-[var(--red)] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-lg sm:text-xl font-bold text-[var(--text)]">
                  {sec.title}
                </h2>
              </div>
              <div className="space-y-2.5 text-sm text-[var(--text-muted)] leading-relaxed pl-0 sm:pl-13">
                {sec.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </article>
          );
        })}

        {/* CTA Footer Card */}
        <div className="rounded-2xl border border-[var(--red)]/30 bg-[var(--surface-1)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-heading text-lg font-bold text-[var(--text)]">
              Questions about wholesale or tender terms?
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Our sales desk is happy to clarify bulk carton pricing and dispatch terms.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/privacy"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] hover:border-[var(--red)] text-xs font-mono font-bold uppercase tracking-wider transition-all"
            >
              Privacy Policy
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[var(--red)] hover:opacity-90 text-white text-xs font-mono font-bold uppercase tracking-wider transition-all"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
