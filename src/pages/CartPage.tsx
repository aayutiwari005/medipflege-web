import { useState } from 'react';
import type { FormEvent } from 'react';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export function CartPage() {
  const { cart, products, updateCartQty, removeFromCart, navigate } = useStore();
  const [orderNote, setOrderNote] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMessage, setShippingMessage] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const estimateShipping = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShippingMessage('Available shipping options will be calculated at checkout.');
  };

  return (
    <main className="w-full flex-1 bg-white">
      <header className="flex min-h-[150px] items-center justify-center bg-[#858585] px-4 py-10 sm:min-h-[200px]">
        <h1 className="text-center text-[28px] font-semibold uppercase tracking-[0.04em] text-white sm:text-[34px]">
          Shopping Cart
        </h1>
      </header>

      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-7 sm:py-14">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center gap-4 border-t border-[#dedede] py-16 text-center">
            <ShoppingCart size={40} className="text-[#888]" aria-hidden="true" />
            <p className="text-[16px] text-[#555]">Your cart is currently empty.</p>
            <button
              type="button"
              onClick={() => navigate({ area: 'storefront', page: 'catalog' })}
              className="rounded-[4px] bg-[#344875] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#293b61]"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <section aria-label="Cart items" className="border-t border-[#dedede]">
              <div className="hidden grid-cols-[minmax(0,1.8fr)_minmax(140px,.8fr)_150px_140px] items-center border-b border-[#dedede] py-4 text-[12px] font-semibold uppercase text-[#333] md:grid">
                <span>Product</span>
                <span className="text-center">Price</span>
                <span className="text-center">Quantity</span>
                <span className="text-right">Total</span>
              </div>

              {cart.map((item) => {
                const product = products.find((entry) => entry.id === item.productId);
                const originalPrice = product?.mrp ?? item.price;

                return (
                  <article
                    key={item.key}
                    className="grid grid-cols-1 gap-4 border-b border-[#dedede] py-5 md:grid-cols-[minmax(0,1.8fr)_minmax(140px,.8fr)_150px_140px] md:items-center md:gap-0 md:py-7"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-[96px] w-[100px] shrink-0 bg-white sm:h-[112px] sm:w-[120px]">
                        <SmartImage
                          src={item.img}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <h2 className="line-clamp-2 text-[14px] font-medium text-[#333] sm:text-[15px]">
                          {item.name}
                        </h2>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeFromCart(item.key)}
                          className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-[#666] transition-colors hover:text-[#d84535]"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-[13px] md:justify-center md:text-center">
                      <span className="md:hidden text-[#666]">Price</span>
                      <span className="flex flex-wrap items-baseline justify-end gap-x-2 md:justify-center">
                        {originalPrice > item.price && (
                          <span className="text-[#666] line-through">{formatINR(originalPrice)}</span>
                        )}
                        <span className="text-[#e5232e]">{formatINR(item.price)}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 md:justify-center">
                      <span className="md:hidden text-[13px] text-[#666]">Quantity</span>
                      <div className="inline-flex h-[38px] items-center border border-[#777]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateCartQty(item.key, -1)}
                          className="flex h-full w-[36px] items-center justify-center transition-colors hover:bg-[#f4f4f4]"
                        >
                          <Minus size={15} aria-hidden="true" />
                        </button>
                        <span className="min-w-[30px] text-center text-[13px] font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateCartQty(item.key, 1)}
                          className="flex h-full w-[36px] items-center justify-center transition-colors hover:bg-[#f4f4f4]"
                        >
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-[13px] md:justify-end">
                      <span className="md:hidden text-[#666]">Total</span>
                      <span className="font-medium tabular-nums text-[#333]">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </section>

            <div className="grid gap-8 border-b border-[#dedede] py-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
              <section className="space-y-6">
                <div>
                  <label htmlFor="cart-order-note" className="mb-2 block text-[13px] text-[#555]">
                    Add Order Note
                  </label>
                  <textarea
                    id="cart-order-note"
                    value={orderNote}
                    onChange={(event) => setOrderNote(event.target.value)}
                    placeholder="How can we help you?"
                    rows={3}
                    className="w-full resize-y border border-[#dedede] px-3 py-2 text-[13px] outline-none transition-colors placeholder:text-[#888] focus:border-[#344875]"
                  />
                </div>
                <div>
                  <label htmlFor="cart-coupon" className="mb-1 block text-[13px] text-[#555]">
                    Coupon
                  </label>
                  <p className="mb-2 text-[12px] text-[#666]">
                    Coupon code will work on checkout page.
                  </p>
                  <input
                    id="cart-coupon"
                    type="text"
                    placeholder="Coupon code"
                    className="h-[42px] w-full border border-[#dedede] px-3 text-[13px] text-[#555] outline-none placeholder:text-[#888] focus:border-[#344875]"
                  />
                </div>
              </section>

              <aside className="h-fit lg:pt-1">
                <div className="flex items-center justify-between gap-4 text-[15px] uppercase">
                  <span className="font-semibold text-[#333]">Subtotal:</span>
                  <span className="font-semibold tabular-nums text-[#333]">{formatINR(subtotal)} INR</span>
                </div>
                <p className="mt-3 text-[13px] leading-5 text-[#666]">
                  Taxes and shipping are calculated at checkout.
                </p>
                <label className="mt-4 flex cursor-pointer items-start gap-2 text-[12px] leading-5 text-[#555]">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(event) => setTermsAccepted(event.target.checked)}
                    className="mt-1 accent-[#344875]"
                  />
                  <span>I agree with the terms and conditions.</span>
                </label>
                <button
                  type="button"
                  disabled={!termsAccepted}
                  onClick={() => navigate({ area: 'storefront', page: 'checkout' })}
                  className="mt-5 h-[46px] w-full bg-[#344875] text-[13px] font-semibold text-white transition-colors hover:bg-[#293b61] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#344875]"
                >
                  Check Out
                </button>
              </aside>
            </div>

            <form
              onSubmit={estimateShipping}
              className="relative mt-12 border border-[#dedede] px-4 pb-6 pt-10 sm:px-7 sm:pb-8"
            >
              <h2 className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-center text-[20px] font-semibold text-[#222] sm:text-[23px]">
                Estimate shipping
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr] lg:items-end lg:gap-6">
                <label className="block text-[13px] text-[#344875]">
                  Country
                  <select
                    defaultValue="India"
                    className="mt-1 h-[42px] w-full border border-[#dedede] bg-white px-3 text-[13px] text-[#333] outline-none focus:border-[#344875]"
                  >
                    <option>India</option>
                  </select>
                </label>
                <label className="block text-[13px] text-[#344875]">
                  Province
                  <input
                    type="text"
                    placeholder="State or province"
                    className="mt-1 h-[42px] w-full border border-[#dedede] px-3 text-[13px] text-[#333] outline-none placeholder:text-[#888] focus:border-[#344875]"
                  />
                </label>
                <label className="block text-[13px] text-[#344875]">
                  Zip code
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={postalCode}
                    onChange={(event) => {
                      setPostalCode(event.target.value);
                      setShippingMessage('');
                    }}
                    required
                    className="mt-1 h-[42px] w-full border border-[#dedede] px-3 text-[13px] text-[#333] outline-none focus:border-[#344875]"
                  />
                </label>
                <button
                  type="submit"
                  className="h-[42px] bg-[#344875] px-4 text-[12px] font-semibold uppercase text-white transition-colors hover:bg-[#293b61]"
                >
                  Estimate Shipping
                </button>
              </div>
              {shippingMessage && (
                <p className="mt-4 text-[13px] text-[#555]" role="status">
                  {shippingMessage}
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </main>
  );
}
