import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { AdminLayout } from '../components/AdminLayout';
import { FulfillmentStatus } from '../types';
import { computeTaxBreakdown, formatINR, numberToIndianWords } from '../utils/format';

interface AdminOrderInvoiceProps {
  orderId: string;
}

export function AdminOrderInvoice({ orderId }: AdminOrderInvoiceProps) {
  const { orders, updateOrderStatus, issueRefund, navigate, showToast } = useStore();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];
  const [confirmRefund, setConfirmRefund] = useState(false);

  if (!order) return null;

  const grossTotal = order.items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const { taxable, tax } = computeTaxBreakdown(grossTotal, 12);

  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    showToast(`GST invoice ${order.invoiceNumber} emailed to ${order.customerEmail}`);
  };

  const handleRefund = () => {
    issueRefund(order.paymentId, order.total, 'Issued from Order Details & GST Invoice');
    setConfirmRefund(false);
  };

  return (
    <AdminLayout
      mobilePrimaryAction={
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1 rounded px-gutter-sm py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-sm"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            print
          </span>
          <span>Print</span>
        </button>
      }
    >
      {/* Top Order Context Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md no-print">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            aria-label="Back to orders"
            onClick={() => navigate({ area: 'admin', page: 'orders' })}
            className="w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-mono text-title-lg lg:text-headline-md text-light-on-surface tabular-nums">
                Order #{order.id}
              </h1>
              <span
                className={`rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ${
                  order.status === 'Delivered'
                    ? 'bg-success-container text-on-success-container'
                    : order.status === 'Cancelled'
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                }`}
              >
                {order.status}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {order.placedAtLabel} • Invoice {order.invoiceNumber}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <select
            aria-label="Fulfillment status"
            value={order.status}
            onChange={(e) => updateOrderStatus(order.id, e.target.value as FulfillmentStatus)}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface py-gutter-xs px-gutter-md focus:border-light-primary focus:ring-light-primary"
          >
            <option value="Confirmed">Confirmed</option>
            <option value="Packed">Packed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              print
            </span>
            <span>Print GST Invoice</span>
          </button>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
        {/* Left 8 Columns: GST Tax Invoice Sheet */}
        <section className="lg:col-span-8 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl print-surface">
          {/* Invoice Masthead */}
          <div className="flex flex-wrap items-start justify-between gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-title-lg text-light-primary">
                TAX INVOICE (GST)
              </span>
              <span className="font-title text-title-sm text-light-on-surface">
                Medikart Healthcare Systems Pvt. Ltd.
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant max-w-sm">
                First Floor-45, Omaxe Square, Jasola District Centre, Behind Apollo Hospital, New Delhi - 110025
              </p>
              <span className="font-mono text-mono-sm text-light-on-surface">
                GSTIN: 07AABCM1234K1Z5 • State Code: 07 (Delhi)
              </span>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Invoice Number
              </span>
              <span className="font-mono text-title-md text-light-primary">
                {order.invoiceNumber}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Date: {order.date}
              </span>
              <span className="rounded-sm bg-success-container text-on-success-container px-gutter-sm py-gutter-xs font-label text-label-sm">
                IRN Verified • E-Invoice
              </span>
            </div>
          </div>

          {/* Bill To & Ship To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Billed To (Buyer)
              </span>
              <span className="font-title text-title-sm text-light-on-surface">
                {order.customerName}
                {order.businessName ? ` — ${order.businessName}` : ''}
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {order.shippingAddress}
              </p>
              {order.customerGstin && (
                <span className="font-mono text-mono-sm text-light-on-surface">
                  GSTIN: {order.customerGstin}
                </span>
              )}
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {order.customerPhone} • {order.customerEmail}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Shipped To (Delivery Address)
              </span>
              <span className="font-title text-title-sm text-light-on-surface">
                {order.businessName || order.customerName} — Reception Desk
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {order.shippingAddress}
              </p>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                Place of Supply: {order.placeOfSupply}
              </span>
            </div>
          </div>

          {/* Invoice Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-y border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <tr>
                  <th className="py-gutter-sm px-gutter-sm">Item &amp; HSN</th>
                  <th className="py-gutter-sm px-gutter-sm text-right">Qty</th>
                  <th className="py-gutter-sm px-gutter-sm text-right">Taxable</th>
                  <th className="py-gutter-sm px-gutter-sm text-right">
                    {order.taxType === 'IGST' ? 'IGST (12%)' : 'CGST+SGST (12%)'}
                  </th>
                  <th className="py-gutter-sm px-gutter-sm text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {order.items.map((item) => {
                  const lineGross = item.unitPrice * item.qty;
                  const lineSplit = computeTaxBreakdown(lineGross, item.gstSlab);
                  return (
                    <tr key={`${item.sku}-${item.name}`}>
                      <td className="py-gutter-md px-gutter-sm">
                        <div className="flex flex-col">
                          <span className="font-title text-title-sm text-light-on-surface">
                            {item.name}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            SKU: {item.sku} • HSN: {item.hsn}
                          </span>
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-sm text-right tabular-nums">
                        {item.qty}
                      </td>
                      <td className="py-gutter-md px-gutter-sm text-right tabular-nums whitespace-nowrap">
                        {formatINR(lineSplit.taxable)}
                      </td>
                      <td className="py-gutter-md px-gutter-sm text-right tabular-nums whitespace-nowrap">
                        {formatINR(lineSplit.tax)}
                      </td>
                      <td className="py-gutter-md px-gutter-sm text-right font-title text-title-sm tabular-nums whitespace-nowrap">
                        {formatINR(lineGross)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="flex flex-col items-end gap-gutter-xs pt-gutter-md border-t border-light-outline-variant">
            <div className="w-full max-w-xs flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-body text-body-md text-light-on-surface-variant">
                <span>Taxable Subtotal</span>
                <span className="tabular-nums">{formatINR(taxable)}</span>
              </div>
              <div className="flex justify-between font-body text-body-md text-light-on-surface-variant">
                <span>{order.taxType === 'IGST' ? 'Total IGST (12%)' : 'CGST (6%) + SGST (6%)'}</span>
                <span className="tabular-nums">{formatINR(tax)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between font-body text-body-md text-success">
                  <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span className="tabular-nums">- {formatINR(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-body text-body-md text-success">
                <span>Shipping (Jasola Hub)</span>
                <span>FREE</span>
              </div>
              <div className="flex justify-between pt-gutter-sm border-t border-light-outline-variant font-headline text-title-lg text-light-primary">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatINR(order.total)}</span>
              </div>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant pt-gutter-xs text-right">
              Amount in words: {numberToIndianWords(order.total)} (Computer-generated GST invoice).
            </p>
          </div>
        </section>

        {/* Right 4 Columns: Razorpay & Fulfillment */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-lg no-print">
          {/* Razorpay Payment Card */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Razorpay Payment</h2>
              <span
                className={`rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm ${
                  order.paymentStatus === 'Refunded'
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs font-body text-body-sm">
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Payment ID</span>
                <span className="font-mono text-mono-sm text-light-primary">{order.paymentId}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Method</span>
                <span className="text-light-on-surface">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">
                  {order.refundId ? 'Refund ID' : 'Settlement UTR'}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface">
                  {order.refundId || order.settlementUtr || 'Pending T+2'}
                </span>
              </div>
            </div>
            {order.paymentStatus !== 'Refunded' && (
              <button
                type="button"
                onClick={() => setConfirmRefund(true)}
                className="w-full rounded border border-light-error text-light-error py-gutter-xs font-label text-label-md hover:bg-light-error-container transition-colors"
              >
                Issue Razorpay Refund
              </button>
            )}
          </div>

          {/* Fulfillment Timeline */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface">Fulfillment Timeline</h2>
            <div className="flex flex-col gap-gutter-sm">
              {order.timeline.map((ev, idx) => (
                <div key={idx} className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                    {ev.icon}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-title-sm text-light-on-surface">
                      {ev.title}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {ev.detail ? `${ev.detail} • ` : ''}
                      {ev.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleEmail}
              className="w-full rounded bg-light-surface-container-low border border-light-outline-variant py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              Email GST Invoice to Customer
            </button>
          </div>
        </aside>
      </main>

      {confirmRefund && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-inverse-surface/60 no-print"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Confirm Razorpay Refund
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Issue a full refund of{' '}
              <span className="font-title text-light-on-surface tabular-nums">
                {formatINR(order.total)}
              </span>{' '}
              for payment <span className="font-mono text-mono-sm">{order.paymentId}</span>?
            </p>
            <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setConfirmRefund(false)}
                className="rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRefund}
                className="rounded bg-light-error text-light-on-error px-gutter-md py-gutter-xs font-label text-label-md"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
