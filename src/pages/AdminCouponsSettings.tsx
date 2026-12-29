import React, { useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { useStore } from '../context/StoreContext';
import { formatINRCompact } from '../utils/format';

export function AdminCoupons() {
  const { coupons, toggleCoupon, addCoupon, showToast } = useStore();
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'flat' | 'percent'>('flat');
  const [value, setValue] = useState('1500');
  const [minOrder, setMinOrder] = useState('10000');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      showToast('Enter a coupon code', 'error');
      return;
    }
    if (coupons.some((c) => c.code === cleaned)) {
      showToast(`Coupon ${cleaned} already exists`, 'error');
      return;
    }
    const saved = await addCoupon({
      code: cleaned,
      description:
        description.trim() ||
        (discountType === 'flat'
          ? `Flat Rs. ${Number(value).toLocaleString('en-IN')} off eligible orders`
          : `${value}% off eligible medical equipment`),
      discountType,
      value: Math.max(1, Number(value) || 0),
      minOrder: Math.max(0, Number(minOrder) || 0),
      active: true,
    });
    if (saved) {
      setCode('');
      setDescription('');
    }
  };

  return (
    <AdminLayout>
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Coupons &amp; B2B Promotions
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Manage promotional codes active on Medikart checkout
          </p>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          {coupons.map((coupon) => (
            <article
              key={coupon.code}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <div className="flex items-center gap-gutter-sm">
                  <span className="rounded-sm bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-0.5 font-mono text-mono-sm font-medium">
                    {coupon.code}
                  </span>
                  <span
                    className={`rounded-sm px-gutter-sm py-0.5 font-label text-label-sm ${
                      coupon.active
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {coupon.active ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface">
                  {coupon.description}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {coupon.discountType === 'flat'
                    ? `Flat ${formatINRCompact(coupon.value)} off`
                    : `${coupon.value}% off`}{' '}
                  • Min order {formatINRCompact(coupon.minOrder)} • Used {coupon.usedCount} times
                </p>
              </div>
              <button
                type="button"
                onClick={() => void toggleCoupon(coupon.code)}
                className={`rounded border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors ${
                  coupon.active
                    ? 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                    : 'border-light-primary bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                }`}
              >
                {coupon.active ? 'Pause Code' : 'Activate Code'}
              </button>
            </article>
          ))}
        </section>

        <section className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Create Promo Code
          </h2>
          <form onSubmit={handleAdd} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="coupon-code" className="font-label text-label-md text-light-on-surface">
                Code
              </label>
              <input
                id="coupon-code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="CLINIC2500"
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-sm uppercase focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="coupon-desc" className="font-label text-label-md text-light-on-surface">
                Description
              </label>
              <input
                id="coupon-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Discount for bulk diagnostic orders"
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="coupon-type" className="font-label text-label-md text-light-on-surface">
                  Type
                </label>
                <select
                  id="coupon-type"
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as 'flat' | 'percent')}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-light-primary"
                >
                  <option value="flat">Flat INR</option>
                  <option value="percent">Percent (%)</option>
                </select>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="coupon-val" className="font-label text-label-md text-light-on-surface">
                  Value
                </label>
                <input
                  id="coupon-val"
                  type="number"
                  min={1}
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md tabular-nums focus:outline-none focus:border-light-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="coupon-min" className="font-label text-label-md text-light-on-surface">
                Minimum Order (INR)
              </label>
              <input
                id="coupon-min"
                type="number"
                min={0}
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md tabular-nums focus:outline-none focus:border-light-primary"
              />
            </div>

            <button
              type="submit"
              className="rounded bg-light-primary text-light-on-primary py-gutter-sm font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              Add Coupon Code
            </button>
          </form>
        </section>
      </main>
    </AdminLayout>
  );
}

const TEAM_MEMBERS = [
  {
    name: 'Manoj Kukreja',
    initials: 'MK',
    email: 'manoj@medikart.co.in',
    role: 'Super Admin',
    access: 'Full Catalog, GST Billing, Refunds & RBAC',
  },
  {
    name: 'Priya Malhotra',
    initials: 'PM',
    email: 'ops@medikart.co.in',
    role: 'Operations Lead',
    access: 'Orders, Dispatch AWBs & Warehouse Stock',
  },
  {
    name: 'Dr. R. Nair',
    initials: 'RN',
    email: 'clinical@medikart.co.in',
    role: 'Biomedical QA & CMS',
    access: 'Specs Verification & Clinical Blog CMS',
  },
  {
    name: 'Suresh Verma',
    initials: 'SV',
    email: 'accounts@medikart.co.in',
    role: 'Accounts & GST',
    access: 'Tax Invoices, UTR Reconciliation & Refunds',
  },
];

export function AdminSettings() {
  const { resetDemoData, showToast } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <AdminLayout>
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            RBAC &amp; Store Settings
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Team access controls, registered GST details, and workspace reset
          </p>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-5xl">
        {/* Store & GST Details */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Registered GST Entity
            </h2>
            <button
              type="button"
              onClick={() => showToast('GST entity profile verified against Delhi (07) filings')}
              className="rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-primary hover:bg-light-surface-container-low"
            >
              Verify GSTIN
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-md">
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Legal Business Name
              </span>
              <span className="font-title text-title-sm text-light-on-surface">
                Medikart HealthCare Systems Pvt. Ltd.
              </span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                GSTIN (Delhi - 07)
              </span>
              <span className="font-mono text-mono-sm text-light-primary">
                07AADCM4812K1Z5
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Registered Dispatch &amp; Billing Office
              </span>
              <span className="text-light-on-surface">
                First Floor-45, Omaxe Square, Jasola District Centre, Behind Apollo Hospital, New Delhi - 110025
              </span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Support Desk
              </span>
              <span className="tabular-nums text-light-on-surface">
                +91 7669011322 • info@medikart.co.in
              </span>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                Settlement Bank
              </span>
              <span className="text-light-on-surface">Axis Bank Ltd. (T+2 Razorpay Auto-Sweep)</span>
            </div>
          </div>
        </section>

        {/* RBAC Role Matrix */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Team Roles &amp; Permissions
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <tr>
                  <th className="px-gutter-lg py-gutter-sm">Member</th>
                  <th className="px-gutter-lg py-gutter-sm">Role</th>
                  <th className="px-gutter-lg py-gutter-sm">Permissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {TEAM_MEMBERS.map((member) => (
                  <tr key={member.email}>
                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <div className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-sm shrink-0">
                          {member.initials}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-title text-title-sm text-light-on-surface">
                            {member.name}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        className={`rounded-sm px-gutter-sm py-0.5 font-label text-label-sm whitespace-nowrap ${
                          member.role === 'Super Admin'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-secondary-container text-light-on-secondary-container'
                        }`}
                      >
                        {member.role}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-light-on-surface-variant">
                      {member.access}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Data Reset */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-error/30 p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-md text-light-on-surface">
              Reset Workspace Data
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Restore the default Medikart catalog, orders, Razorpay transactions, coupons, and blog guides.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="rounded bg-light-error text-light-on-error px-gutter-md py-gutter-xs font-label text-label-sm"
              >
                Confirm Reset
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="rounded border border-light-error/40 text-light-error px-gutter-md py-gutter-xs font-label text-label-sm hover:bg-light-error-container/40"
            >
              Reset Demo Data
            </button>
          )}
        </section>
      </main>
    </AdminLayout>
  );
}
