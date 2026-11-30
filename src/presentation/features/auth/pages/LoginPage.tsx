import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Building2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  UserCheck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useAuthStore, isUserAdmin } from '@/application/state/useAuthStore';
import { SEOHead } from '@/components/SEOHead';

export const LoginPage: React.FC = () => {
  const { currentUser, login, loginWithGoogle, isBackendOnline } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      // If already logged in, redirect to account page
    }
  }, [currentUser]);

  // Initialize Google Identity Services (GIS) if available
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const initGsi = () => {
      if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
        try {
          (window as any).google.accounts.id.initialize({
            client_id: clientId,
            callback: (response: any) => {
              if (response.credential) {
                try {
                  const base64Url = response.credential.split('.')[1];
                  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                  const jsonPayload = decodeURIComponent(
                    atob(base64)
                      .split('')
                      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                      .join('')
                  );
                  const data = JSON.parse(jsonPayload);
                  loginWithGoogle({
                    email: data.email,
                    name: data.name,
                    picture: data.picture,
                    sub: data.sub,
                  }).then((res) => {
                    if (res.success) {
                      const user = useAuthStore.getState().currentUser;
                      navigate(isUserAdmin(user?.email, user?.role) ? '/omega-hq-portal-2026' : '/account');
                    }
                  });
                } catch (e) {
                  console.error('Failed to parse Google credential:', e);
                }
              }
            },
          });
        } catch {}
      }
    };

    initGsi();
    const timer = setTimeout(initGsi, 1200);
    return () => clearTimeout(timer);
  }, [loginWithGoogle, navigate]);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
        (window as any).google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            loginWithGoogle().catch(() => {});
          }
        });
      } else {
        const res = await loginWithGoogle();
        if (!res.success && res.error) {
          setErrorMessage(res.error);
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Google Sign-In could not be initialized.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await login({ email, password, rememberMe });
      if (res.success) {
        const user = useAuthStore.getState().currentUser;
        navigate(isUserAdmin(user?.email, user?.role) ? '/omega-hq-portal-2026' : '/account');
      } else {
        setErrorMessage(res.error || 'Failed to sign in. Please check your credentials.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An unexpected error occurred during sign in.');
    } finally {
      setIsLoading(false);
    }
  };

  if (currentUser) {
    const userIsAdmin = isUserAdmin(currentUser.email, currentUser.role);
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 bg-[var(--bg)] text-[var(--text)]">
        <SEOHead
          title="Account Active | OMEGA Stationery & Books"
          description="Manage your OMEGA account, order history and wholesale profile."
        />
        <div className="max-w-md w-full bg-[var(--surface-1)] rounded-2xl border border-[var(--border)] shadow-xl p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-red-50 text-[#D63A3A] font-bold text-xl flex items-center justify-center font-mono mx-auto shadow-sm border border-red-200 overflow-hidden">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              currentUser.initials
            )}
          </div>
          <div>
            <h1 className="text-xl font-heading font-bold text-[var(--text)]">
              Already Signed In
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1 font-mono">
              {currentUser.email}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 text-xs font-bold mt-3">
              <ShieldCheck className="w-4 h-4" />
              <span>{userIsAdmin ? 'ADMIN ACCESS VERIFIED' : `${(currentUser.accountType || 'retail').toUpperCase()} ACCOUNT`}</span>
            </div>
          </div>
          <div className="space-y-3 pt-2">
            {userIsAdmin && (
              <Link
                to="/omega-hq-portal-2026"
                className="w-full py-3 px-4 rounded-full bg-[#D63A3A] hover:bg-[#B91C1C] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <span>Open Admin Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link
              to="/account"
              className={`w-full py-3 px-4 rounded-full font-bold text-sm flex items-center justify-center gap-2 cursor-pointer ${
                userIsAdmin
                  ? 'bg-red-50 border border-red-200 text-[#D63A3A] hover:bg-red-100/70'
                  : 'bg-[var(--red)] hover:opacity-90 text-white shadow-md'
              }`}
            >
              <span>Go to My Account &amp; Orders</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/catalog"
              className="w-full py-2.5 px-4 rounded-full bg-[var(--surface-2)] border border-[var(--border)] hover:bg-[var(--surface-1)] text-[var(--text)] text-xs font-bold block"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-[var(--bg)] text-[var(--text)]">
      <SEOHead
        title="Sign In | OMEGA Stationery & Books Tanzania"
        description="Sign in to your OMEGA account to access order tracking, institutional quotas, and wholesale pricing."
      />

      <div className="max-w-lg w-full">
        {/* Main Card */}
        <div className="bg-[var(--surface-1)] rounded-2xl border border-[var(--border)] shadow-xl overflow-hidden">
          {/* Card Header */}
          <div className="bg-[var(--surface-2)] text-[var(--text)] p-6 sm:p-8 border-b border-[var(--border)]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono tracking-widest text-[var(--gold)] uppercase font-bold">
                  OMEGA Member Portal
                </span>
                <h1 className="text-2xl font-heading font-bold mt-1 text-[var(--text)]">
                  Sign In to Account
                </h1>
              </div>
              <div className="w-12 h-12 rounded-full bg-[var(--surface-1)] flex items-center justify-center text-[var(--gold)] border border-[var(--border)]">
                <ShieldCheck className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-2">
              Access order tracking, commercial invoices, and wholesale stationery discounts.
            </p>

            {/* Backend connection status pill */}
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-medium bg-[var(--surface-1)] border border-[var(--border)] text-[var(--text-muted)]">
              <span className={`w-2 h-2 rounded-full ${isBackendOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>{isBackendOnline ? 'MongoDB Atlas Backend: Online' : 'Local Resilient Session Active'}</span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {/* Google Sign In */}
            <div>
              <button
                type="button"
                disabled={isLoading}
                onClick={handleGoogleSignIn}
                className="w-full py-3 px-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:bg-[var(--surface-1)] hover:border-zinc-400 text-[var(--text)] text-xs font-bold flex items-center justify-center gap-2.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative flex items-center justify-center my-3.5">
                <div className="border-t border-[var(--border)] w-full" />
                <span className="bg-[var(--surface-1)] px-3 text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">
                  or sign in with email
                </span>
              </div>
            </div>

            {/* Error banner */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-[var(--red)] text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text)] mb-1">
                  Email Address or Phone
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. mussa.juma@omega.co.tz"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-xs focus:border-[var(--red)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-[var(--text)]">
                    Password
                  </label>
                  <span className="text-[11px] text-[var(--gold)] font-medium hover:underline cursor-pointer">
                    Forgot password?
                  </span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter account password"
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

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[var(--border)] text-[var(--red)] focus:ring-[var(--red)]"
                  />
                  <span>Remember me for 30 days</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-full bg-[var(--red)] hover:opacity-90 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Sign In to OMEGA Account</span>
                  </>
                )}
              </button>
            </form>

            {/* Footer switcher */}
            <div className="pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
              Don't have an account yet?{' '}
              <Link
                to="/register"
                className="font-bold text-[var(--red)] hover:underline"
              >
                Create Account (Individual, Wholesale or School)
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
