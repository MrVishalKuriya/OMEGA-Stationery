import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { StoreProvider } from './application';
import { VisualCmsProvider } from '@/context/VisualCmsContext';
import { VisualCmsOverlay } from '@/components/admin/VisualCmsOverlay';
import {
  Layout,
  ErrorBoundary,
  RouteLoader,
  ServerWakingBanner,
  AdminRoute,
  GuestRoute,
} from './presentation/common';

// Eager load Home Page from Marketing Feature
import { HomePage } from './presentation/features/marketing';
import { AppSpotlightCard } from '@/components/ui/ReactBitsAppUI';

// Lazy-load other routes from their respective Domain Features
const CatalogPage = lazy(() =>
  import('./presentation/features/products').then((m) => ({ default: m.CatalogPage }))
);
const ProductDetailsPage = lazy(() =>
  import('./presentation/features/products').then((m) => ({ default: m.ProductDetailsPage }))
);
const CartAndCheckoutPage = lazy(() =>
  import('./presentation/features/cart').then((m) => ({ default: m.CartAndCheckoutPage }))
);
const AboutPage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.ContactPage }))
);
const WishlistPage = lazy(() =>
  import('./presentation/features/wishlist').then((m) => ({ default: m.WishlistPage }))
);
const WholesalePage = lazy(() =>
  import('./presentation/features/wholesale').then((m) => ({ default: m.WholesalePage }))
);
const SchoolTendersPage = lazy(() =>
  import('./presentation/features/wholesale').then((m) => ({ default: m.SchoolTendersPage }))
);
const ShippingGuidePage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.ShippingGuidePage }))
);
const RewardsPage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.RewardsPage }))
);
const GiftCardsPage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.GiftCardsPage }))
);
const NotificationsPage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.NotificationsPage }))
);
const CustomerCarePage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.CustomerCarePage }))
);
const CustomPrintingPage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.CustomPrintingPage }))
);
const DownloadCatalogPage = lazy(() =>
  import('./presentation/features/marketing').then((m) => ({ default: m.DownloadCatalogPage }))
);
const OrderTrackingPage = lazy(() =>
  import('./presentation/features/cart').then((m) => ({ default: m.OrderTrackingPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./presentation/features/admin').then((m) => ({ default: m.AdminDashboardPage }))
);
const LoginPage = lazy(() =>
  import('./presentation/features/auth').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./presentation/features/auth').then((m) => ({ default: m.RegisterPage }))
);
const AccountPage = lazy(() =>
  import('./presentation/features/auth').then((m) => ({ default: m.AccountPage }))
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname]);
  return null;
};

const NotFoundPage: React.FC = () => (
  <div className="max-w-xl mx-auto px-4 py-20">
    <AppSpotlightCard
      spotlightColor="rgba(214, 58, 58, 0.1)"
      className="rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] shadow-xl p-8 sm:p-10 text-center"
    >
      <div className="space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[var(--surface-2)] text-[var(--text)] flex items-center justify-center mx-auto border border-[var(--border)] shadow-xs">
          <span className="font-mono text-xl font-black text-[var(--red)]">404</span>
        </div>
        <h1 className="text-3xl font-bold text-[var(--text)] font-heading">Page Not Found</h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
          The requested stationery catalogue destination does not exist. Use the shortcuts below to continue browsing.
        </p>
        <div className="pt-3 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="px-6 py-2.5 rounded-full bg-[var(--red)] hover:opacity-90 text-white text-xs font-mono font-bold uppercase tracking-wider shadow-sm transition-all"
          >
            Return Home
          </Link>
          <Link
            to="/catalog"
            className="px-6 py-2.5 rounded-full bg-[var(--surface-2)] hover:border-[var(--gold)] text-[var(--text)] border border-[var(--border)] text-xs font-mono font-bold uppercase tracking-wider shadow-xs transition-all"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    </AppSpotlightCard>
  </div>
);

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      gcTime: 1000 * 60 * 5,
      retry: (failureCount, error: any) => {
        if (error?.status === 401 || error?.status === 403 || error?.status === 404) return false;
        return failureCount < 3;
      },
      refetchOnWindowFocus: true,
    },
  },
});

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <StoreProvider>
          <VisualCmsProvider>
            <ServerWakingBanner />
            <BrowserRouter>
              <ScrollToTop />
              <Layout>
              <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartAndCheckoutPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/wholesale" element={<WholesalePage />} />
                <Route path="/wholesale.html" element={<WholesalePage />} />
                <Route path="/school-tenders" element={<SchoolTendersPage />} />
                <Route path="/tenders" element={<SchoolTendersPage />} />
                <Route path="/shipping-guide" element={<ShippingGuidePage />} />
                <Route path="/dispatch-locations" element={<ShippingGuidePage />} />
                <Route path="/tracking" element={<OrderTrackingPage />} />
                <Route path="/order-tracking" element={<OrderTrackingPage />} />
                <Route path="/track-order" element={<OrderTrackingPage />} />
                <Route path="/rewards" element={<RewardsPage />} />
                <Route path="/plus-zone" element={<RewardsPage />} />
                <Route path="/gift-cards" element={<GiftCardsPage />} />
                <Route path="/vouchers" element={<GiftCardsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/notification-preferences" element={<NotificationsPage />} />
                <Route path="/customer-care" element={<CustomerCarePage />} />
                <Route path="/help-center" element={<CustomerCarePage />} />
                <Route path="/custom-printing" element={<CustomPrintingPage />} />
                <Route path="/advertise" element={<CustomPrintingPage />} />
                <Route path="/download-catalog" element={<DownloadCatalogPage />} />
                <Route path="/download-app" element={<DownloadCatalogPage />} />

                {/* Guest-only Authentication Routes */}
                <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/signin" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/sign-in" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/loging" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
                <Route path="/registration" element={<GuestRoute><RegisterPage /></GuestRoute>} />
                <Route path="/signup" element={<GuestRoute><RegisterPage /></GuestRoute>} />
                <Route path="/sign-up" element={<GuestRoute><RegisterPage /></GuestRoute>} />

                {/* Customer Account Routes */}
                <Route path="/account" element={<AccountPage />} />
                <Route path="/my-account" element={<AccountPage />} />
                <Route path="/profile" element={<AccountPage />} />
                <Route path="/orders" element={<OrderTrackingPage />} />

                {/* Protected Administrative Portal */}
                <Route path="/omega-hq-portal-2026" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
                <Route path="/omega-hq" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
                <Route path="/omega-hq-portal" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />

                {/* Catch-all 404 */}
                <Route path="/admin" element={<NotFoundPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
            </Layout>
            <VisualCmsOverlay />
          </BrowserRouter>
        </VisualCmsProvider>
      </StoreProvider>
    </QueryClientProvider>
  </ErrorBoundary>
  );
}
