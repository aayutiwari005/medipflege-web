import { lazy, Suspense } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { StorefrontFooter, StorefrontHeader } from './components/StorefrontChrome';
import { CartDrawer } from './components/CartDrawer';
import { Toast } from './components/Toast';
import { StorefrontHome } from './pages/StorefrontHome';
import { AdminLoginPage } from './pages/AdminLoginPage';
import type { AdminAccount } from './api/client';
import { SeoHead } from './components/SeoHead';
import { FallingDecorations } from './components/FallingDecorations';

const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((module) => ({ default: module.CatalogPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage })),
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((module) => ({ default: module.CartPage })),
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })),
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((module) => ({ default: module.AccountPage })),
);
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((module) => ({ default: module.AdminDashboard })),
);
const AdminProducts = lazy(() =>
  import('./pages/AdminProducts').then((module) => ({ default: module.AdminProducts })),
);
const AdminOrdersList = lazy(() =>
  import('./pages/AdminOrdersList').then((module) => ({ default: module.AdminOrdersList })),
);
const AdminOrderInvoice = lazy(() =>
  import('./pages/AdminOrderInvoice').then((module) => ({ default: module.AdminOrderInvoice })),
);
const AdminPayments = lazy(() =>
  import('./pages/AdminPayments').then((module) => ({ default: module.AdminPayments })),
);
const AdminBlogCms = lazy(() =>
  import('./pages/AdminBlogCms').then((module) => ({ default: module.AdminBlogCms })),
);
const AdminCoupons = lazy(() =>
  import('./pages/AdminCouponsSettings').then((module) => ({ default: module.AdminCoupons })),
);
const AdminSettings = lazy(() =>
  import('./pages/AdminCouponsSettings').then((module) => ({ default: module.AdminSettings })),
);
const AdminStorefrontCms = lazy(() =>
  import('./pages/AdminStorefrontCms').then((module) => ({ default: module.AdminStorefrontCms })),
);
const AdminMedia = lazy(() =>
  import('./pages/AdminMedia').then((module) => ({ default: module.AdminMedia })),
);
const AdminCustomers = lazy(() =>
  import('./pages/AdminCustomers').then((module) => ({ default: module.AdminCustomers })),
);
const AdminSeo = lazy(() =>
  import('./pages/AdminSeo').then((module) => ({ default: module.AdminSeo })),
);

function RouteFallback() {
  return (
    <main
      aria-busy="true"
      className="min-h-[60vh] px-5 py-12"
    >
      <div className="mx-auto max-w-[var(--wrapper-mw)] space-y-4" aria-hidden="true">
        <div className="h-8 w-48 rounded bg-[#f0f0f0]" />
        <div className="h-40 rounded bg-[#f5f5f5]" />
      </div>
      <span className="sr-only" role="status">Loading page</span>
    </main>
  );
}

function AppRouter() {
  const { route, apiConfigured, publicDataReady, products, authLoading, adminAccount, navigate } = useStore();

  if (route.area === 'admin') {
    if (!apiConfigured || authLoading || !adminAccount) return <AdminLoginPage />;
    const pagesByRole: Record<AdminAccount['role'], string[]> = {
      super_admin: ['dashboard', 'products', 'orders', 'invoice', 'payments', 'blogs', 'coupons', 'cms', 'media', 'customers', 'seo', 'settings'],
      catalog_manager: ['dashboard', 'products', 'seo'],
      order_manager: ['dashboard', 'orders', 'invoice', 'payments', 'customers'],
      content_manager: ['dashboard', 'blogs', 'coupons', 'cms', 'media', 'seo'],
    };
    if (!pagesByRole[adminAccount.role].includes(route.page)) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-light-surface p-6 text-light-on-surface">
          <section className="max-w-md rounded-lg border border-light-outline-variant bg-white p-6 text-center">
            <h1 className="font-headline text-headline-sm">Access restricted</h1>
            <p className="mt-2 text-body-sm text-light-on-surface-variant">Your administrator role does not have access to this section.</p>
            <button type="button" onClick={() => navigate({ area: 'admin', page: 'dashboard' })} className="mt-4 rounded bg-light-primary px-4 py-2 text-label-md text-white">Go to dashboard</button>
          </section>
        </main>
      );
    }
    if (route.page === 'dashboard') return <AdminDashboard />;
    if (route.page === 'products') return <AdminProducts mode={route.mode ?? 'all'} />;
    if (route.page === 'orders') return <AdminOrdersList />;
    if (route.page === 'invoice') return <AdminOrderInvoice orderId={route.orderId} />;
    if (route.page === 'payments') return <AdminPayments />;
    if (route.page === 'blogs') return <AdminBlogCms />;
    if (route.page === 'coupons') return <AdminCoupons />;
    if (route.page === 'cms') return <AdminStorefrontCms />;
    if (route.page === 'media') return <AdminMedia />;
    if (route.page === 'customers') return <AdminCustomers />;
    if (route.page === 'seo') return <AdminSeo />;
    return <AdminSettings />;
  }

  if (route.page === 'checkout') {
    return <CheckoutPage />;
  }
  if (route.page === 'account') {
    return <AccountPage initialTab={route.tab} />;
  }
  if (route.page === 'product' && !publicDataReady) return <RouteFallback />;
  const notFound = route.page === 'not-found' ||
    (route.page === 'product' && !products.some((product) => product.id === route.productId && product.published !== false));
  return (
    <div className="min-h-screen flex flex-col bg-light-surface pb-[calc(4rem+env(safe-area-inset-bottom))] text-light-on-surface font-body xl:pb-0">
      <StorefrontHeader />
      <div className="flex-1">
        {route.page === 'home' && <StorefrontHome />}
        {route.page === 'catalog' && <CatalogPage initialCategory={route.category} />}
        {route.page === 'product' && <ProductDetailPage productId={route.productId} />}
        {route.page === 'cart' && <CartPage />}
        {notFound && (
          <main className="flex min-h-[65vh] flex-col items-center justify-center gap-4 px-5 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#526b7a]">404</p>
            <h1 className="text-3xl font-bold text-[#171b20]">Page not found</h1>
            <p className="max-w-lg text-[#4c5961]">The page may have moved or the address may be incorrect.</p>
            <button type="button" onClick={() => navigate({ area: 'storefront', page: 'home' })} className="rounded bg-[#1555a5] px-5 py-3 font-semibold text-white">Go to homepage</button>
          </main>
        )}
      </div>
      <StorefrontFooter />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Suspense fallback={<RouteFallback />}>
        <SeoHead />
        <AppRouter />
      </Suspense>
      <CartDrawer />
      <Toast />
      <FallingDecorations />
    </StoreProvider>
  );
}
