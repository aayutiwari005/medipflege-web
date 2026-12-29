import { useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { storeApi, type AdminCustomer } from '../api/client';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export function AdminCustomers() {
  const { showToast } = useStore();
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    storeApi.customers()
      .then((items) => {
        if (active) setCustomers(items);
      })
      .catch((reason: unknown) => {
        const message = reason instanceof Error ? reason.message : 'Customer records could not be loaded.';
        if (active) {
          setError(message);
          showToast(message, 'error');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter((customer) =>
      [customer.name, customer.email, customer.phone].some((value) => value.toLowerCase().includes(query)),
    );
  }, [customers, search]);

  return (
    <AdminLayout>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant bg-white px-gutter-md py-gutter-md lg:px-gutter-xl">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">Customers</h1>
          <p className="mt-1 text-body-sm text-light-on-surface-variant">Customer records are derived from completed storefront orders.</p>
        </div>
        <label className="w-full max-w-sm text-label-sm text-light-on-surface-variant">
          Search customers
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email, or phone" className="mt-1 w-full rounded border border-light-outline-variant bg-white px-3 py-2 text-body-sm" />
        </label>
      </header>
      <main className="p-gutter-md lg:p-gutter-xl">
        {error ? <p role="alert" className="mb-4 rounded border border-light-error/30 bg-light-error/5 p-3 text-body-sm text-light-error">{error}</p> : null}
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="bg-light-surface-container-low text-label-sm text-light-on-surface-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Customer</th>
                <th scope="col" className="px-4 py-3 font-semibold">Phone</th>
                <th scope="col" className="px-4 py-3 font-semibold">Orders</th>
                <th scope="col" className="px-4 py-3 font-semibold">Lifetime value</th>
                <th scope="col" className="px-4 py-3 font-semibold">Latest order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-body-sm">
              {filtered.map((customer) => (
                <tr key={customer.email}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-light-on-surface">{customer.name || 'Customer'}</p>
                    <p className="text-light-on-surface-variant">{customer.email}</p>
                  </td>
                  <td className="px-4 py-3 text-light-on-surface-variant">{customer.phone || '—'}</td>
                  <td className="px-4 py-3 tabular-nums">{customer.orderCount}</td>
                  <td className="px-4 py-3 tabular-nums">{formatINR(customer.lifetimeValue)}</td>
                  <td className="px-4 py-3 text-light-on-surface-variant">{new Date(customer.latestOrderAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading ? <p className="p-5 text-body-sm text-light-on-surface-variant">Loading customers…</p> : null}
          {!loading && filtered.length === 0 ? <p className="p-5 text-body-sm text-light-on-surface-variant">No customer records match this search.</p> : null}
        </div>
      </main>
    </AdminLayout>
  );
}
