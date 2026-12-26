import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Eye, Database, Cookie, Mail, ArrowRight } from 'lucide-react';
import { SEOHead } from '@/components/SEOHead';

const SECTIONS = [
  {
    icon: Database,
    title: '1. Information We Collect',
    body: [
      'When you browse OMEGA Stationery & Books, create an account, place a retail or wholesale order, or submit a school tender inquiry, we may collect your name, email address, phone number (including WhatsApp number), delivery address, region/city in Tanzania, and order history.',
      'We do not store raw payment card numbers or mobile-money PINs on our servers. All sensitive credentials are handled securely through trusted payment channels.',
    ],
  },
  {
    icon: Eye,
    title: '2. How We Use Your Information',
    body: [
      'Process and fulfill retail, school tender, and bulk wholesale carton orders.',
      'Coordinate regional bus parcel dispatch and provide order tracking notifications.',
      'Respond to customer care, custom printing, and quotation requests.',
      'Improve our product catalogue, storefront performance, and customer experience.',
    ],
  },
  {
    icon: Lock,
    title: '3. Data Storage & Security',
    body: [
      'Account authentication, order records, and product media are hosted on encrypted infrastructure with strict row-level access controls.',
      'We restrict internal access to customer information solely to authorized staff fulfilling orders or providing support.',
    ],
  },
  {
    icon: Cookie,
    title: '4. Cookies & Local Storage',
    body: [
      'We use essential cookies and browser local storage to preserve your shopping cart, wishlist, language preference (English / Swahili), and login session.',
      'You may clear or disable cookies in your browser settings at any time, though certain storefront features such as cart persistence may be affected.',
    ],
  },
  {
    icon: Shield,
    title: '5. Your Privacy Rights',
    body: [
      'You may request access to, correction of, or deletion of your personal account details at any time by contacting our support team.',
      'We never sell, rent, or trade your personal contact details with third-party marketers.',
    ],
  },
];

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200">
      <SEOHead
        title="Privacy Policy | OMEGA Stationery & Books"
        description="Learn how OMEGA Stationery & Books collects, protects, and uses your personal and order information across Tanzania."
      />

      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface-1)] py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--red)]/10 border border-[var(--red)]/25 text-[var(--red)] font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest">
            <Shield className="w-3.5 h-3.5" />
            <span>Legal &amp; Data Protection</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[var(--text)]">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl leading-relaxed">
            Your trust matters to OMEGA Stationery &amp; Books. This policy explains what information we collect, why we collect it, and how we keep it safe.
          </p>
          <p className="font-mono text-[11px] text-[var(--text-muted)] uppercase tracking-wider">
            Last updated: December 26, 2026
          </p>
        </div>
      </section>

      {/* Content Sections */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        {SECTIONS.map((sec) => {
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

        {/* Contact Card */}
        <div className="rounded-2xl border border-[var(--red)]/30 bg-[var(--surface-1)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[var(--red)] font-mono text-xs font-bold uppercase tracking-wider">
              <Mail className="w-4 h-4" />
              <span>Privacy Questions</span>
            </div>
            <h3 className="font-heading text-lg font-bold text-[var(--text)]">
              Need to update or remove your data?
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Reach out to our team and we will respond promptly.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--red)] hover:opacity-90 text-white text-xs font-mono font-bold uppercase tracking-wider shrink-0 transition-all"
          >
            <span>Contact Us</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
