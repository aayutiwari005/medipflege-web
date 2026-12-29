import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { AppRoute } from '../types';

interface AdminLayoutProps {
  children: React.ReactNode;
  mobilePrimaryAction?: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: string;
  label: string;
  icon: string;
  route: AppRoute;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', route: { area: 'admin', page: 'dashboard' } },
  { id: 'products', label: 'Products & SKUs', icon: 'medical_services', route: { area: 'admin', page: 'products', mode: 'all' } },
  { id: 'inventory', label: 'Inventory', icon: 'inventory', route: { area: 'admin', page: 'products', mode: 'inventory' } },
  { id: 'orders', label: 'Orders', icon: 'shopping_bag', route: { area: 'admin', page: 'orders' } },
  { id: 'invoices', label: 'GST Invoices', icon: 'receipt_long', route: { area: 'admin', page: 'invoice', orderId: 'MK-2026-4812' } },
  { id: 'payments', label: 'Razorpay & Refunds', icon: 'payments', route: { area: 'admin', page: 'payments' } },
  { id: 'blogs', label: 'Blog CMS', icon: 'article', route: { area: 'admin', page: 'blogs' } },
  { id: 'coupons', label: 'Coupons', icon: 'sell', route: { area: 'admin', page: 'coupons' } },
  { id: 'cms', label: 'Storefront CMS', icon: 'web', route: { area: 'admin', page: 'cms' } },
  { id: 'media', label: 'Media Library', icon: 'perm_media', route: { area: 'admin', page: 'media' } },
  { id: 'customers', label: 'Customers', icon: 'groups', route: { area: 'admin', page: 'customers' } },
  { id: 'seo', label: 'SEO Management', icon: 'manage_search', route: { area: 'admin', page: 'seo' } },
  { id: 'settings', label: 'RBAC & Settings', icon: 'settings', route: { area: 'admin', page: 'settings' } },
];

export function AdminLayout({ children, mobilePrimaryAction }: AdminLayoutProps) {
  const { route, navigate, adminAccount, logoutAdmin } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const roleLabel = adminAccount?.role.replaceAll('_', ' ') ?? 'Administrator';

  const hasAccess = (id: string) => {
    if (adminAccount?.role === 'super_admin') return true;
    if (adminAccount?.role === 'catalog_manager') return ['dashboard', 'products', 'inventory', 'seo'].includes(id);
    if (adminAccount?.role === 'order_manager') return ['dashboard', 'orders', 'invoices', 'payments', 'customers'].includes(id);
    if (adminAccount?.role === 'content_manager') return ['dashboard', 'blogs', 'coupons', 'cms', 'media', 'seo'].includes(id);
    return false;
  };

  const activeId =
    route.area !== 'admin'
      ? 'dashboard'
      : route.page === 'products'
        ? route.mode === 'inventory'
          ? 'inventory'
          : 'products'
        : route.page === 'invoice'
          ? 'invoices'
          : route.page;

  const renderNavLinks = (closeOnClick = false) =>
    NAV_ITEMS.filter((item) => hasAccess(item.id)).map((item) => {
      const isActive = activeId === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            navigate(item.route);
            if (closeOnClick) setDrawerOpen(false);
          }}
          className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded text-left transition-colors whitespace-nowrap shrink-0 ${
            isActive
              ? 'bg-light-primary text-light-on-primary font-label text-label-md'
              : 'text-light-on-surface-variant hover:bg-light-surface-container-low font-body text-body-md'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </button>
      );
    });

  return (
    <div className="bg-light-surface text-light-on-surface font-body min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Sticky Admin Header */}
      <header className="lg:hidden bg-light-surface-container-lowest border-b border-light-outline-variant sticky top-0 z-30 px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm no-print">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setDrawerOpen(true)}
            className="w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu
            </span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ area: 'admin', page: 'dashboard' })}
            className="flex flex-col text-left"
          >
            <span className="font-headline text-title-md text-light-primary leading-none">
              MEDIKART
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Admin Portal
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {mobilePrimaryAction ?? (
            <button
              type="button"
              onClick={() => navigate({ area: 'storefront', page: 'home' })}
              className="inline-flex items-center gap-1 rounded px-gutter-sm py-gutter-xs border border-light-outline-variant font-label text-label-sm text-light-primary"
            >
              Storefront
            </button>
          )}
        </div>
      </header>

      {/* Desktop Admin Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-md flex-col justify-between gap-gutter-lg no-print">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between px-gutter-sm">
            <button
              type="button"
              onClick={() => navigate({ area: 'admin', page: 'dashboard' })}
              className="flex items-center gap-gutter-sm text-left"
            >
              <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  admin_panel_settings
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-light-primary leading-none">
                  MEDIKART
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Admin Portal
                </span>
              </div>
            </button>
          </div>

          <nav aria-label="Admin navigation" className="flex flex-col gap-gutter-xs">
            {renderNavLinks()}
          </nav>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate({ area: 'storefront', page: 'home' })}
            className="flex items-center justify-center gap-gutter-xs rounded border border-light-outline-variant py-gutter-xs px-gutter-sm font-label text-label-sm text-light-primary hover:bg-light-secondary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              storefront
            </span>
            <span>View Storefront</span>
          </button>

          <div className="flex items-center gap-gutter-sm p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
            <div className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-sm shrink-0">
              MK
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-sm text-light-on-surface truncate">
              {adminAccount?.email ?? 'Administrator'}
              </span>
              <span className="font-label text-label-sm text-success capitalize">{roleLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => void logoutAdmin()}
              className="ml-auto rounded px-2 py-1 text-label-sm text-light-on-surface-variant hover:bg-light-surface-container"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Admin Drawer */}
      {drawerOpen && (
        <aside
          className="fixed inset-0 z-50 flex bg-light-on-surface/40 lg:hidden no-print"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="w-72 bg-light-surface-container-lowest min-h-screen p-gutter-md flex flex-col justify-between shadow-lg">
            <div className="flex flex-col gap-gutter-md overflow-y-auto">
              <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
                <span className="font-headline text-title-md text-light-primary">
                  MEDIKART ADMIN
                </span>
                <button
                  type="button"
                  aria-label="Close admin menu"
                  onClick={() => setDrawerOpen(false)}
                  className="p-gutter-xs rounded text-light-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <nav aria-label="Admin mobile navigation" className="flex flex-col gap-gutter-xs">
                {renderNavLinks(true)}
              </nav>
            </div>

            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate({ area: 'storefront', page: 'home' });
                }}
                className="flex items-center justify-center gap-gutter-xs rounded border border-light-outline-variant py-gutter-xs px-gutter-sm font-label text-label-sm text-light-primary"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  storefront
                </span>
                <span>Back to Storefront</span>
              </button>
              <div className="flex items-center gap-gutter-sm p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
                <div className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-sm">
                  MK
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-sm text-light-on-surface">
                    {adminAccount?.email ?? 'Administrator'}
                  </span>
                  <span className="font-label text-label-sm text-success capitalize">{roleLabel}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  void logoutAdmin();
                }}
                className="rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-label-sm text-light-on-surface-variant"
              >
                Sign out
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">{children}</div>
    </div>
  );
}
