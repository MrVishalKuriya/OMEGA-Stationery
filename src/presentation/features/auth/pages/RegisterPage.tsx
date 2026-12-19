import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  User,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
  Building2,
  GraduationCap,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserPlus,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { SEOHead } from '@/components/SEOHead';
import { AppSpotlightCard, AppSegmentedTabs } from '@/components/ui/ReactBitsAppUI';

export const RegisterPage: React.FC = () => {
  const { register, isBackendOnline } = useStore();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState<'individual' | 'wholesale' | 'school'>('individual');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!agreeTerms) {
      setErrorMessage('Please accept the OMEGA Stationery terms of service.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify both fields.');
      return;
    }

    if (password.length < 4) {
      setErrorMessage('Password must be at least 4 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const displayName = organization.trim()
        ? `${name.trim()} (${organization.trim()})`
        : name.trim();

      const res = await register({
        name: displayName,
        email: email.trim(),
        phone: phone.trim() || '+255 715 000 000',
        password,
        accountType,
      });

      if (res.success) {
        navigate('/account');
      } else {
        setErrorMessage(res.error || 'Failed to create account. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An unexpected error occurred during registration.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div data-cms-section="register-page" className="min-h-[85vh] flex items-center justify-center py-12 px-4 bg-[var(--bg)] text-[var(--text)]">
      <SEOHead
        title="Create Account | OMEGA Stationery & Books Tanzania"
        description="Register for an OMEGA Stationery account: retail member, wholesale partner, or educational institution."
      />

      <div className="max-w-xl w-full">
        {/* Main Registration Card */}
        <AppSpotlightCard
          spotlightColor="rgba(184, 134, 43, 0.14)"
          className="bg-[var(--surface-1)]/94 backdrop-blur-xl rounded-2xl border border-[var(--border)] shadow-xl"
        >
          {/* Header */}
          <div className="bg-[var(--surface-2)]/85 text-[var(--text)] p-6 sm:p-8 border-b border-[var(--border)]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono tracking-widest text-[var(--gold)] uppercase font-bold">
                  New Customer Registration
                </span>
                <h1 className="text-2xl font-heading font-bold mt-1 text-[var(--text)]">
                  Join OMEGA Stationery
                </h1>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[var(--surface-1)] flex items-center justify-center text-[var(--gold)] border border-[var(--gold)]/30 shadow-xs">
                <UserPlus className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-2">
              Select your account type below to receive tailored commercial discounts, tax receipts, and order tracking.
            </p>

            {/* Backend connection status badge */}
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-medium bg-[var(--surface-1)] border border-[var(--border)] text-[var(--text-muted)]">
              <CheckCircle2 className={`w-3 h-3 ${isBackendOnline ? 'text-emerald-500' : 'text-amber-500'}`} />
              <span>{isBackendOnline ? 'MongoDB Account Sync: Ready' : 'Instant Resilient Local Storage'}</span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {/* Account Type Selector */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-[var(--text)] uppercase tracking-wider font-mono">
                1. Select Account Category
              </label>
              <AppSegmentedTabs
                layoutId="register-account-type"
                fullWidth
                variant="crimson"
                value={accountType}
                onChange={(next) => setAccountType(next)}
                items={[
                  {
                    id: 'individual',
                    label: 'Individual',
                    icon: <ShoppingBag className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'wholesale',
                    label: 'Wholesale',
                    icon: <Building2 className="w-3.5 h-3.5" />,
                  },
                  {
                    id: 'school',
                    label: 'School / Inst.',
                    icon: <GraduationCap className="w-3.5 h-3.5" />,
                  },
                ]}
              />
              <p className="text-[11px] text-[var(--text-muted)] font-mono">
                {accountType === 'individual'
                  ? 'Personal & Retail'
                  : accountType === 'wholesale'
                  ? 'Bulk / Corporate'
                  : 'Educational Quotas'}
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-[var(--red)] text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-xs font-bold text-[var(--text)] uppercase tracking-wider font-mono">
                2. Contact &amp; Security Credentials
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text)] mb-1">
                    Contact Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Mussa Juma"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs focus:border-[var(--red)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text)] mb-1">
                    {accountType === 'school'
                      ? 'School / University Name'
                      : accountType === 'wholesale'
                      ? 'Company / Store Name'
                      : 'City / Region'}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder={accountType === 'school' ? 'e.g. Dar Academy' : 'e.g. Dar es Salaam'}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs focus:border-[var(--red)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text)] mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.co.tz"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs focus:border-[var(--red)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text)] mb-1">
                    Mobile Phone *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+255 715 268 391"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs focus:border-[var(--red)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text)] mb-1">
                    Create Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 4 characters"
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs focus:border-[var(--red)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text)] mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs focus:border-[var(--red)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Terms checkbox */}
              <div className="pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded border-[var(--border)] text-[var(--red)] focus:ring-[var(--red)]"
                  />
                  <span>
                    I agree to OMEGA Stationery terms of business, privacy policy, and commercial wholesale conditions.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-full bg-[var(--red)] hover:opacity-90 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all mt-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registering Account in Database...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create My OMEGA Account</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[var(--red)] hover:underline">
                Sign In here
              </Link>
            </div>
          </div>
        </AppSpotlightCard>
      </div>
    </div>
  );
};
