import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { isUserAdmin } from '@/application/state/useAuthStore';
import { ShieldCheck, ArrowLeft, Lock, LogIn, ShieldAlert } from 'lucide-react';
import { SEOHead } from '@/components/SEOHead';
import { HaikeiBlobGlow, HaikeiPaperLines } from '@/components/HaikeiBackgrounds';

interface AdminRouteProps {
  children?: React.ReactNode;
}

/**
 * Route Middleware: AdminRoute
 * Strictly guards /omega-hq-portal-2026 so ONLY authenticated Admin / Main Admin users can enter.
 */
export const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { currentUser, loginWithGoogle } = useStore();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Add noindex, nofollow tag so administrative gate is never indexed by search engines
  useEffect(() => {
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', 'noindex, nofollow');

    return () => {
      metaRobots?.setAttribute('content', 'index, follow');
    };
  }, []);

  const isAdmin = Boolean(currentUser && isUserAdmin(currentUser.email, currentUser.role));

  const handleGoogleAdminSignIn = async () => {
    setIsAuthenticating(true);
    setErrorMsg('');
    try {
      const res = await loginWithGoogle();
      if (!res.success && res.error) {
        setErrorMsg(res.error);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Google Sign-In failed.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center py-16 px-4 bg-[var(--bg)] relative overflow-hidden">
        <SEOHead
          title="OMEGA HQ Admin Portal | Restricted Access"
          description="Access to the OMEGA HQ portal is strictly restricted to authorized administrators."
        />

        <HaikeiPaperLines opacity={0.06} />
        <HaikeiBlobGlow color="mixed" position="top-right" size="lg" className="opacity-25" />

        <div className="max-w-md w-full bg-white rounded-2xl border border-zinc-200/90 shadow-sm p-7 sm:p-9 text-center space-y-6 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#D63A3A] border border-red-200 flex items-center justify-center mx-auto shadow-2xs">
            {currentUser ? <ShieldAlert className="w-6 h-6 stroke-[2.2]" /> : <Lock className="w-6 h-6 stroke-[2.2]" />}
          </div>

          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#D63A3A] text-[10.5px] font-mono font-bold tracking-widest uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>ADMIN ONLY PORTAL</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
              {currentUser ? 'Access Denied' : 'Admin Sign-In Required'}
            </h1>

            {currentUser ? (
              <p className="text-xs text-zinc-600 leading-relaxed font-sans max-w-sm mx-auto">
                Signed in as <strong className="text-zinc-900">{currentUser.email}</strong>. This account does not have Administrator privileges for{' '}
                <code className="font-mono bg-zinc-100 text-zinc-800 px-1.5 py-0.5 rounded border border-zinc-200 text-[11px]">
                  /omega-hq-portal-2026
                </code>.
              </p>
            ) : (
              <p className="text-xs text-zinc-600 leading-relaxed font-sans max-w-sm mx-auto">
                Access to{' '}
                <code className="font-mono bg-zinc-100 text-zinc-800 px-1.5 py-0.5 rounded border border-zinc-200 text-[11px]">
                  /omega-hq-portal-2026
                </code>{' '}
                is strictly restricted to verified OMEGA Administrators.
              </p>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3 pt-1">
            {!currentUser && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleAdminSignIn}
                  disabled={isAuthenticating}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] active:scale-[0.98] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isAuthenticating ? 'Connecting to Google...' : 'Sign In with Admin Google Account'}</span>
                </button>

                <Link
                  to="/login"
                  className="w-full py-3 px-4 rounded-xl bg-zinc-50 hover:bg-red-50 border border-zinc-200 hover:border-red-200 text-zinc-800 hover:text-[#D63A3A] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Go to Login Page</span>
                </Link>
              </>
            )}

            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-[#D63A3A] pt-2 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to OMEGA Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AdminRoute;
