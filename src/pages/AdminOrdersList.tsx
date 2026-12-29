import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { AdminLayout } from '../components/AdminLayout';
import { FulfillmentStatus } from '../types';
import { formatINR } from '../utils/format';

export function AdminOrdersList() {
  const { orders, updateOrderStatus, navigate } = useStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | FulfillmentStatus>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (
        q &&
        !o.id.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.invoiceNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      return true;
    });
  }, [orders, query, statusFilter]);

  return (
    <AdminLayout>
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Orders &amp; Fulfillment Queue
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Track shipments, update fulfillment status, and open GST tax invoices
          </p>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Order ID, Customer, or Invoice..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-gutter-xs font-body text-body-md"
            />
          </div>

          <div className="flex items-center gap-gutter-xs overflow-x-auto">
            {(['all', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {st === 'all' ? `All (${orders.length})` : st}
                </button>
              )
            )}
          </div>
        </section>

        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <tr>
                  <th className="px-gutter-lg py-gutter-sm">Order &amp; Invoice</th>
                  <th className="px-gutter-lg py-gutter-sm">Customer</th>
                  <th className="px-gutter-lg py-gutter-sm">Date</th>
                  <th className="px-gutter-lg py-gutter-sm">Total</th>
                  <th className="px-gutter-lg py-gutter-sm">Status</th>
                  <th className="px-gutter-lg py-gutter-sm text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-light-surface-container-low/40">
                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex flex-col">
                        <span className="font-mono text-mono-sm text-light-primary">#{order.id}</span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          {order.invoiceNumber}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex flex-col">
                        <span className="font-title text-title-sm text-light-on-surface">
                          {order.customerName}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {order.paymentMethod}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-light-on-surface-variant whitespace-nowrap">
                      {order.date}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-title text-title-sm tabular-nums whitespace-nowrap">
                      {formatINR(order.total)}
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <select
                        value={order.status}
                        aria-label={`Status for ${order.id}`}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value as FulfillmentStatus)
                        }
                        className="rounded border border-light-outline-variant bg-light-surface-container-lowest py-1 px-2 font-label text-label-sm"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Packed">Packed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right">
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ area: 'admin', page: 'invoice', orderId: order.id })
                        }
                        className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                      >
                        GST Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AdminLayout>
  );
}
