import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { useStore } from '../context/StoreContext';
import { PaymentTransaction } from '../types';
import { formatINR, formatINRCompact } from '../utils/format';

type TxFilter = 'all' | 'settled' | 'captured' | 'refunded';

export function AdminPayments() {
  const { transactions, issueRefund, showToast, navigate, apiConfigured } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<TxFilter>('all');

  const [refundOpen, setRefundOpen] = useState(false);
  const [refundPayId, setRefundPayId] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('Customer Requested Cancellation');

  const [receiptTx, setReceiptTx] = useState<PaymentTransaction | null>(null);

  const metrics = useMemo(() => {
    const baseCaptured = apiConfigured ? 0 : 1842500 - 253710;
    const txTotal = transactions
      .filter((transaction) => transaction.status === 'captured' || transaction.status === 'settled')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const capturedTotal = baseCaptured + txTotal;
    const pendingList = transactions.filter((t) => t.status === 'captured');
    const pendingTotal = pendingList.reduce((sum, t) => sum + t.amount, 0);
    const refundedList = transactions.filter((t) => t.status === 'refunded');
    const refundedTotal = refundedList.reduce((sum, t) => sum + t.amount, 0);
    const gatewayFee = Math.round(capturedTotal * 0.02);

    return {
      capturedTotal,
      pendingTotal,
      pendingCount: pendingList.length,
      refundedTotal,
      refundedCount: refundedList.length,
      gatewayFee,
    };
  }, [transactions, apiConfigured]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchStatus = filter === 'all' || t.status === filter;
      const matchSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.orderId.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.method.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [transactions, search, filter]);

  const openRefundModal = (payId = '', amount = '') => {
    setRefundPayId(payId);
    setRefundAmount(amount);
    setRefundReason('Customer Requested Cancellation');
    setRefundOpen(true);
  };

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedId = refundPayId.trim();
    const numericAmount = Number(refundAmount);
    if (!cleanedId || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      showToast('Enter a valid Payment ID and refund amount', 'error');
      return;
    }
    issueRefund(cleanedId, numericAmount, refundReason);
    if (apiConfigured) return;
    setRefundOpen(false);
  };

  const renderStatusBadge = (tx: PaymentTransaction) => {
    if (tx.status === 'settled') {
      return (
        <div className="flex flex-col items-start gap-gutter-xs">
          <span className="rounded-sm bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
            Settled
          </span>
          {tx.utr && (
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              UTR: {tx.utr}
            </span>
          )}
        </div>
      );
    }
    if (tx.status === 'captured') {
      return (
        <span className="rounded-sm bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-0.5 font-label text-label-sm">
          Captured (Pending T+2)
        </span>
      );
    }
    return (
      <div className="flex flex-col items-start gap-gutter-xs">
        <span className="rounded-sm bg-light-error-container text-light-on-error-container px-gutter-sm py-0.5 font-label text-label-sm">
          Refunded
        </span>
        {tx.refundId && (
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {tx.refundId}
          </span>
        )}
      </div>
    );
  };

  return (
    <AdminLayout
      mobilePrimaryAction={
        <button
          type="button"
          onClick={() => openRefundModal()}
          className="inline-flex items-center gap-1 rounded bg-light-primary text-light-on-primary px-gutter-sm py-gutter-xs font-label text-label-sm"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            currency_rupee
          </span>
          <span>Refund</span>
        </button>
      }
    >
      {/* Top Bar */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Razorpay Settlements &amp; Refunds
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Live gateway captures, bank UTR reconciliations, and instant customer refunds
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() =>
              showToast('Synced with Razorpay live settlements ledger (T+2 Axis Bank)', 'info')
            }
            className="inline-flex items-center gap-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              sync
            </span>
            <span>Sync Razorpay</span>
          </button>
          <button
            type="button"
            onClick={() => openRefundModal()}
            className="inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              currency_rupee
            </span>
            <span>Issue Refund</span>
          </button>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md lg:gap-gutter-lg items-stretch">
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Captured / settled
            </span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">
              {formatINRCompact(metrics.capturedTotal)}
            </span>
            <span className="font-label text-label-sm text-success">{apiConfigured ? 'From payment transaction records' : '99.4% capture rate (demo)'}</span>
          </article>

          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Pending Settlement
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {formatINRCompact(metrics.pendingTotal)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {metrics.pendingCount} pending T+2 Axis Bank payout
            </span>
          </article>

          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Refunds Processed
            </span>
            <span className="font-headline text-headline-md text-light-error tabular-nums">
              {formatINRCompact(metrics.refundedTotal)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {metrics.refundedCount} instant UPI/source refund{metrics.refundedCount === 1 ? '' : 's'}
            </span>
          </article>

          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Estimated Gateway Fee (2%)
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {formatINRCompact(metrics.gatewayFee)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {apiConfigured ? 'Estimate only; no provider settlement data is connected.' : 'Demo estimate; actual fees vary by provider.'}
            </span>
          </article>
        </section>

        {/* Filter & Search Bar */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Payment ID, Order ID, or Customer..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </div>

          <div
            className="flex items-center gap-gutter-xs overflow-x-auto"
            role="group"
            aria-label="Payment status filter"
          >
            {(
              [
                { id: 'all', label: `All (${transactions.length})` },
                { id: 'settled', label: 'Settled' },
                { id: 'captured', label: 'Captured' },
                { id: 'refunded', label: 'Refunded' },
              ] as Array<{ id: TxFilter; label: string }>
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm whitespace-nowrap transition-colors ${
                  filter === pill.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </section>

        {/* Desktop Transactions Table */}
        <section className="hidden md:block rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <tr>
                  <th className="px-gutter-lg py-gutter-sm">Razorpay Payment ID</th>
                  <th className="px-gutter-lg py-gutter-sm">Order &amp; Customer</th>
                  <th className="px-gutter-lg py-gutter-sm">Method</th>
                  <th className="px-gutter-lg py-gutter-sm">Amount</th>
                  <th className="px-gutter-lg py-gutter-sm">Status &amp; UTR</th>
                  <th className="px-gutter-lg py-gutter-sm text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-light-primary">
                      {tx.id}
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex flex-col">
                        <span className="font-title text-title-sm text-light-on-surface">
                          {tx.customerName}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (tx.orderId !== 'MANUAL') {
                              navigate({ area: 'admin', page: 'invoice', orderId: tx.orderId });
                            }
                          }}
                          className="font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary text-left"
                        >
                          #{tx.orderId} • {tx.date}
                        </button>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-light-on-surface-variant">
                      {tx.method}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-title text-title-sm tabular-nums text-light-on-surface">
                      {formatINR(tx.amount)}
                    </td>
                    <td className="px-gutter-lg py-gutter-md">{renderStatusBadge(tx)}</td>
                    <td className="px-gutter-lg py-gutter-md text-right">
                      {tx.status === 'refunded' ? (
                        <button
                          type="button"
                          onClick={() => setReceiptTx(tx)}
                          className="font-label text-label-md text-light-primary hover:underline"
                        >
                          Receipt
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openRefundModal(tx.id, String(Math.round(tx.amount)))}
                          className="font-label text-label-md text-light-error hover:underline"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant"
                    >
                      No matching Razorpay transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Mobile Transactions Card List */}
        <section className="md:hidden flex flex-col gap-gutter-sm">
          {filtered.map((tx) => (
            <article
              key={tx.id}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col min-w-0">
                  <span className="font-mono text-mono-sm text-light-primary truncate">
                    {tx.id}
                  </span>
                  <span className="font-title text-title-sm text-light-on-surface">
                    {tx.customerName}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    #{tx.orderId} • {tx.date} • {tx.method}
                  </span>
                </div>
                <span className="font-title text-title-sm tabular-nums text-light-on-surface shrink-0">
                  {formatINR(tx.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                {renderStatusBadge(tx)}
                {tx.status === 'refunded' ? (
                  <button
                    type="button"
                    onClick={() => setReceiptTx(tx)}
                    className="rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-primary"
                  >
                    Receipt
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openRefundModal(tx.id, String(Math.round(tx.amount)))}
                    className="rounded border border-light-error/30 bg-light-error-container/40 px-gutter-md py-gutter-xs font-label text-label-sm text-light-error"
                  >
                    Refund
                  </button>
                )}
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
              No matching Razorpay transactions found.
            </div>
          )}
        </section>
      </main>

      {/* Issue Refund Modal */}
      {refundOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-inverse-surface/60"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRefundOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Issue Razorpay Refund
              </h2>
              <button
                type="button"
                onClick={() => setRefundOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <form onSubmit={handleRefundSubmit} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="rfnd-pay-id"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Razorpay Payment ID
                </label>
                <input
                  id="rfnd-pay-id"
                  type="text"
                  required
                  value={refundPayId}
                  onChange={(e) => setRefundPayId(e.target.value)}
                  placeholder="pay_..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="rfnd-amount"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Refund Amount (INR)
                </label>
                <input
                  id="rfnd-amount"
                  type="number"
                  required
                  min={1}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder="67000"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md tabular-nums focus:outline-none focus:border-light-primary"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="rfnd-reason"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Reason
                </label>
                <select
                  id="rfnd-reason"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-light-primary"
                >
                  <option>Customer Requested Cancellation</option>
                  <option>Damaged in Transit</option>
                  <option>Duplicate Payment</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setRefundOpen(false)}
                  className="rounded border border-light-outline-variant px-gutter-lg py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-light-error text-light-on-error px-gutter-lg py-gutter-xs font-label text-label-md hover:opacity-90"
                >
                  Confirm Refund
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Refund Receipt Modal */}
      {receiptTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-inverse-surface/60"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReceiptTx(null);
          }}
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-light-error text-[22px]" aria-hidden="true">
                  receipt_long
                </span>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Refund Credit Receipt
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReceiptTx(null)}
                aria-label="Close receipt"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="rounded bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-xs font-body text-body-sm">
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Refund Reference</span>
                <span className="font-mono text-mono-sm text-light-on-surface">
                  {receiptTx.refundId || 'rfnd_processed'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Payment ID</span>
                <span className="font-mono text-mono-sm text-light-primary">{receiptTx.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Order ID</span>
                <span className="font-mono text-mono-sm text-light-on-surface">
                  #{receiptTx.orderId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Customer</span>
                <span className="font-title text-title-sm text-light-on-surface">
                  {receiptTx.customerName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Method</span>
                <span className="text-light-on-surface">{receiptTx.method}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Reason</span>
                <span className="text-light-on-surface text-right">
                  {receiptTx.refundReason || 'Customer Requested Cancellation'}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-gutter-sm mt-gutter-xs border-t border-light-outline-variant">
                <span className="font-label text-label-md text-light-on-surface">
                  Amount Refunded
                </span>
                <span className="font-headline text-title-lg text-light-error tabular-nums">
                  {formatINR(receiptTx.amount)}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  showToast(`Refund receipt emailed to ${receiptTx.customerName}`);
                  setReceiptTx(null);
                }}
                className="rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low"
              >
                Email Receipt
              </button>
              <button
                type="button"
                onClick={() => setReceiptTx(null)}
                className="rounded bg-light-primary text-light-on-primary px-gutter-lg py-gutter-xs font-label text-label-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
