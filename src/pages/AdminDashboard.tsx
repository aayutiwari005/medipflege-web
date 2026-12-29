import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { AdminLayout } from '../components/AdminLayout';
import { formatINR } from '../utils/format';
import { storeApi, type AdminDashboardData } from '../api/client';

export function AdminDashboard() {
  const { products, orders, navigate, showToast } = useStore();
  const [range, setRange] = useState('Last 30 Days');
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const days = range === 'Last 7 Days' ? 7 : range === 'This Quarter (FY 2026-27)' ? 90 : 30;

  useEffect(() => {
    let active = true;
    storeApi.dashboard(days)
      .then((result) => {
        if (active) {
          setDashboard(result);
          setDashboardError(null);
        }
      })
      .catch((reason: unknown) => {
        const message = reason instanceof Error ? reason.message : 'Dashboard data could not be loaded.';
        if (active) {
          setDashboardError(message);
          showToast(message, 'error');
        }
      });
    return () => {
      active = false;
    };
  }, [days, showToast]);

  const lowStock = products.filter((product) => product.stock < 5);
  const chartData = useMemo(() => {
    const series = dashboard?.revenueSeries ?? [];
    if (series.length === 0) return [];
    const buckets = Array.from({ length: Math.min(7, series.length) }, (_, index) => {
      const start = Math.floor(index * series.length / Math.min(7, series.length));
      const end = Math.floor((index + 1) * series.length / Math.min(7, series.length));
      const values = series.slice(start, end);
      return {
        key: values[values.length - 1]?.date ?? String(index),
        label: values.length === 1 ? values[0].label : `${values[0].label}–${values[values.length - 1].label}`,
        revenue: values.reduce((sum, item) => sum + item.revenue, 0),
      };
    });
    const maximum = Math.max(1, ...buckets.map((item) => item.revenue));
    return buckets.map((item) => ({ ...item, height: `${Math.max(4, item.revenue / maximum * 80)}%` }));
  }, [dashboard]);
  const hoveredRevenue = chartData.find((item) => item.key === hoveredDay);
  const recentOrders = dashboard?.recentOrders ?? orders.slice(0, 8);

  return (
    <AdminLayout
      mobilePrimaryAction={
        <button
          type="button"
          onClick={() => navigate({ area: 'admin', page: 'products', mode: 'all' })}
          className="inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Product</span>
        </button>
      }
    >
      {/* Desktop Top Bar */}
      <header className="hidden lg:flex bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-xl py-gutter-md flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Commerce &amp; Fulfillment Overview
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Real-time Razorpay settlements, GST invoices, and medical inventory
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <select
            aria-label="Date range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface py-gutter-xs px-gutter-md focus:border-light-primary focus:ring-light-primary"
          >
            <option>Last 30 Days</option>
            <option>Last 7 Days</option>
            <option>This Quarter (FY 2026-27)</option>
          </select>
          <button
            type="button"
            onClick={() => navigate({ area: 'admin', page: 'products', mode: 'all' })}
            className="inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add Product</span>
          </button>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {dashboardError ? <p role="alert" className="rounded border border-light-error/30 bg-light-error/5 p-3 text-body-sm text-light-error">{dashboardError}</p> : null}
        {/* Mobile Title & Date Range */}
        <div className="lg:hidden flex flex-col gap-gutter-sm">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Commerce Overview
          </h1>
          <select
            aria-label="Date range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface py-gutter-xs px-gutter-md"
          >
            <option>Last 30 Days</option>
            <option>Last 7 Days</option>
            <option>This Quarter (FY 2026-27)</option>
          </select>
        </div>

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-lg items-stretch">
          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              Total Revenue
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-light-primary tabular-nums">
              {formatINR(dashboard?.totalRevenue ?? 0)}
            </span>
            <span className="font-label text-label-sm text-success">
              Captured and settled orders
            </span>
          </article>

          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              Total Orders
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-light-on-surface tabular-nums">
              {dashboard?.totalOrders ?? 0}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {dashboard?.totalCustomers ?? 0} customers
            </span>
          </article>

          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              Pending Fulfillment
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-light-on-surface tabular-nums">
              {dashboard?.pendingOrders ?? 0}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {dashboard?.pendingOrders ?? 0} active in queue
            </span>
          </article>

          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              Low-Stock Alerts
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-light-error tabular-nums">
              {dashboard?.lowStockProducts ?? lowStock.length} SKUs
            </span>
            <span className="font-label text-label-sm text-light-error">
              Reorder threshold reached
            </span>
          </article>
        </section>

        {/* Revenue Chart + Low-Stock Panel */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          <div className="lg:col-span-8 rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                Daily Revenue (INR)
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {hoveredRevenue ? formatINR(hoveredRevenue.revenue) : 'Captured / settled'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-gutter-xs lg:gap-gutter-md items-end h-40 lg:h-48 pt-gutter-md border-b border-light-outline-variant">
              {chartData.map((bar) => (
                <button
                  key={bar.key}
                  type="button"
                  onMouseEnter={() => setHoveredDay(bar.key)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(bar.key)}
                  onBlur={() => setHoveredDay(null)}
                  className="h-full min-w-0 flex flex-col items-center justify-end gap-gutter-xs group focus:outline-none"
                >
                  <div
                    className={`w-full rounded-t transition-opacity group-hover:opacity-90 ${
                      hoveredDay === bar.key ? 'bg-light-primary' : 'bg-light-secondary-container'
                    }`}
                    style={{ height: bar.height }}
                    title={`${bar.label}: ${formatINR(bar.revenue)}`}
                  />
                  <span className={`font-label text-label-sm ${hoveredDay === bar.key ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                    {bar.label}
                  </span>
                </button>
              ))}
              {chartData.length === 0 && <p className="col-span-7 self-center text-center text-body-sm text-light-on-surface-variant">No captured revenue in this period.</p>}
            </div>
          </div>

          <div className="lg:col-span-4 rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">
                Low-Stock Equipment
              </h2>
              <button
                type="button"
                onClick={() => navigate({ area: 'admin', page: 'products', mode: 'inventory' })}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Restock
              </button>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {lowStock.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate({ area: 'admin', page: 'products', mode: 'inventory' })}
                  className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-light-surface-container-low hover:bg-light-surface-container text-left"
                >
                  <div className="min-w-0">
                    <p className="font-title text-title-sm text-light-on-surface truncate">
                      {p.name}
                    </p>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {p.sku}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm tabular-nums ${
                      p.stock === 0
                        ? 'bg-light-error text-light-on-error'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {p.stock} left
                  </span>
                </button>
              ))}
              {lowStock.length === 0 && (
                <p className="font-body text-body-sm text-success">
                  All medical SKUs are above reorder threshold.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Recent Orders: Desktop Table + Mobile Card List */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">
              Recent Orders &amp; Razorpay Transactions
            </h2>
            <button
              type="button"
              onClick={() => navigate({ area: 'admin', page: 'orders' })}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              View All Orders
            </button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <tr>
                  <th className="px-gutter-lg py-gutter-sm">Order ID</th>
                  <th className="px-gutter-lg py-gutter-sm">Customer</th>
                  <th className="px-gutter-lg py-gutter-sm">Payment</th>
                  <th className="px-gutter-lg py-gutter-sm">Fulfillment</th>
                  <th className="px-gutter-lg py-gutter-sm">Amount</th>
                  <th className="px-gutter-lg py-gutter-sm">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-gutter-lg py-gutter-md">
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ area: 'admin', page: 'invoice', orderId: order.id })
                        }
                        className="font-mono text-mono-sm text-light-primary hover:underline"
                      >
                        #{order.id}
                      </button>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-light-on-surface">
                      {order.customerName}
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        className={`rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ${
                          order.paymentStatus === 'Refunded'
                            ? 'bg-light-error-container text-light-on-error-container'
                            : order.paymentStatus === 'Pending'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {order.paymentStatus === 'Pending' ? 'Payment pending' : order.paymentStatus}
                      </span>
                    </td>
                    <td
                      className={`px-gutter-lg py-gutter-md font-label text-label-sm ${
                        order.status === 'Delivered'
                          ? 'text-success'
                          : order.status === 'Cancelled'
                            ? 'text-light-error'
                            : 'text-light-primary'
                      }`}
                    >
                      {order.status}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-title text-title-sm tabular-nums">
                      {formatINR(order.total)}
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ area: 'admin', page: 'invoice', orderId: order.id })
                        }
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden p-gutter-md flex flex-col gap-gutter-sm">
            {recentOrders.map((order) => (
              <article
                key={order.id}
                className="rounded bg-light-surface-container-low/40 border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-light-primary">#{order.id}</span>
                  <span
                    className={`rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ${
                      order.status === 'Delivered'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-sm text-light-on-surface">
                    {order.customerName}
                  </span>
                  <span className="font-title text-title-sm text-light-on-surface tabular-nums">
                    {formatINR(order.total)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {order.paymentStatus} · {order.paymentMethod}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate({ area: 'admin', page: 'invoice', orderId: order.id })
                    }
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Download GST PDF
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </AdminLayout>
  );
}
