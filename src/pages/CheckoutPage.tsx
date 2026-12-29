import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/assets';
import { CartItem, Order } from '../types';
import { computeTaxBreakdown, formatINR } from '../utils/format';
import { SmartImage } from '../components/SmartImage';

const DEMO_CHECKOUT_ITEMS: CartItem[] = [
  {
    key: 'demo-as11',
    productId: 'resmed-airsense-11',
    name: 'ResMed AirSense 11 AutoSet CPAP Tripack',
    sku: 'MK-RM-AS11',
    hsn: '90192090',
    price: 67000,
    gstSlab: 12,
    qty: 1,
    img: IMAGES.cpapAirsense,
  },
  {
    key: 'demo-neb',
    productId: 'nebulizer-c05',
    name: 'Medikart Compressor Nebulizer MK NE-C05',
    sku: 'MK-NEB-C05',
    hsn: '90192010',
    price: 799,
    gstSlab: 12,
    qty: 1,
    img: IMAGES.nebulizer,
  },
];

const PAYMENT_METHODS = [
  {
    id: 'UPI (Google Pay, PhonePe, Paytm, BHIM)',
    label: 'UPI (Google Pay, PhonePe, Paytm, BHIM)',
    badge: 'Zero Fee',
  },
  {
    id: 'Credit / Debit Cards (Visa, Mastercard, RuPay)',
    label: 'Credit / Debit Cards (Visa, Mastercard, RuPay)',
    icon: 'credit_card',
  },
  {
    id: 'Netbanking (HDFC, ICICI, SBI, Axis & 50+ Banks)',
    label: 'Netbanking (HDFC, ICICI, SBI, Axis & 50+ Banks)',
    icon: 'account_balance',
  },
  {
    id: 'Supported Wallets & No-Cost EMI',
    label: 'Supported Wallets & No-Cost EMI',
    icon: 'account_balance_wallet',
  },
];

export function CheckoutPage() {
  const { cart, coupons, profile, createOrder, navigate, showToast, apiConfigured } = useStore();

  const items = apiConfigured ? cart : cart.length > 0 ? cart : DEMO_CHECKOUT_ITEMS;

  const [firstName, setFirstName] = useState(profile.name.trim().split(/\s+/)[0] ?? '');
  const [lastName, setLastName] = useState(profile.name.trim().split(/\s+/).slice(1).join(' '));
  const [customerEmail, setCustomerEmail] = useState(apiConfigured ? '' : profile.email);
  const [submitting, setSubmitting] = useState(false);
  const [emailOffers, setEmailOffers] = useState(false);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState('B-42, Sector 18, Near Apollo Clinic');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [province, setProvince] = useState('Delhi');
  const [pincode, setPincode] = useState('110025');
  const [needGst, setNeedGst] = useState(true);
  const [gstin, setGstin] = useState(profile.gstin);
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0].id);
  const [billingSame, setBillingSame] = useState(true);
  const [billingFirstName, setBillingFirstName] = useState('');
  const [billingLastName, setBillingLastName] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [billingApartment, setBillingApartment] = useState('');
  const [billingCity, setBillingCity] = useState('');
  const [billingProvince, setBillingProvince] = useState('');
  const [billingPincode, setBillingPincode] = useState('');
  const [billingPhone, setBillingPhone] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const grossSubtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const { taxable, tax } = computeTaxBreakdown(grossSubtotal, 12);
  const discount = appliedCoupon?.discount ?? 0;
  const grandTotal = Math.max(0, grossSubtotal - discount);

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const matched = coupons.find((c) => c.code === code && c.active);
    if (!matched) {
      setCouponMessage('Invalid or inactive coupon code. Try MEDIKART5 or HOSPITAL10.');
      return;
    }
    if (grossSubtotal < matched.minOrder) {
      setCouponMessage(`Minimum order of ${formatINR(matched.minOrder)} required for ${matched.code}.`);
      return;
    }
    const amt =
      matched.discountType === 'flat'
        ? matched.value
        : Math.min(8000, Math.round((grossSubtotal * matched.value) / 100));
    setAppliedCoupon({ code: matched.code, discount: amt });
    setCouponMessage(`Applied ${matched.code} (-${formatINR(amt)})`);
  };

  const handlePay = async () => {
    const customerName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
    if (
      !customerName ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim()) ||
      !phone.trim() ||
      !address.trim() ||
      (!billingSame &&
        (!billingFirstName.trim() ||
          !billingLastName.trim() ||
          !billingAddress.trim() ||
          !billingCity.trim() ||
          !billingProvince.trim() ||
          !billingPincode.trim()))
    ) {
      showToast('Enter a valid email and complete billing & shipping details.', 'error');
      return;
    }
    if (apiConfigured && cart.length === 0) {
      showToast('Your cart is empty. Add products before checkout.', 'error');
      return;
    }

    setSubmitting(true);
    const order = await createOrder({
      customerName,
      businessName: needGst ? businessName.trim() : undefined,
      customerGstin: needGst ? gstin.trim() : undefined,
      customerPhone: phone.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: [address.trim(), apartment.trim()].filter(Boolean).join(', '),
      city: [city.trim(), province.trim()].filter(Boolean).join(', '),
      pincode: pincode.trim(),
      billingAddress: billingSame
        ? undefined
        : [
            [billingFirstName.trim(), billingLastName.trim()].filter(Boolean).join(' '),
            billingAddress.trim(),
            billingApartment.trim(),
            billingCity.trim(),
            billingProvince.trim(),
            billingPincode.trim(),
            billingPhone.trim(),
          ].filter(Boolean).join(', '),
      paymentMethod: payMethod.split(' (')[0],
      discount,
      couponCode: appliedCoupon?.code,
      items,
    });
    setSubmitting(false);
    if (!order) return;
    setCreatedOrder(order);
    showToast(apiConfigured
      ? `Order #${order.id} placed. Payment is pending confirmation.`
      : `Order #${order.id} confirmed via Razorpay`);
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="h-[68px] border-b border-[#e5e5e5] bg-white">
        <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <p className="text-[15px] font-medium text-[#222] sm:text-[18px]">
            India’s trustworthy online store for healthcare products
          </p>
          <button
            type="button"
            aria-label="Return to cart"
            onClick={() => navigate({ area: 'storefront', page: 'cart' })}
            className="rounded-full p-2 text-[#0065d8] transition-colors hover:bg-[#f3f7ff]"
          >
            <ShoppingBag size={23} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="grid min-h-[calc(100vh-68px)] grid-cols-1 lg:grid-cols-[55%_45%]">
        <div className="mx-auto flex w-full max-w-[700px] flex-col gap-8 px-5 py-8 sm:px-8 sm:py-12">
          <div className="space-y-5">
            <label className="checkout-field">
              <span>Contact email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={customerEmail}
                onChange={(event) => setCustomerEmail(event.target.value)}
                aria-label="Contact email"
                className="checkout-input"
              />
            </label>
            <label className="flex items-center gap-2 text-[14px] text-[#333]">
              <input
                type="checkbox"
                checked={emailOffers}
                onChange={(event) => setEmailOffers(event.target.checked)}
                className="h-5 w-5 rounded accent-[#0863d9]"
              />
              Email me with news and offers
            </label>
          </div>

          <section aria-labelledby="delivery-heading" className="space-y-3">
            <h1 id="delivery-heading" className="text-[23px] font-semibold text-[#171717]">
              Delivery
            </h1>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="checkout-field sm:col-span-2">
                <span>Country/Region</span>
                <select aria-label="Country or region" defaultValue="India">
                  <option>India</option>
                </select>
              </label>
              <input
                id="chk-first-name"
                type="text"
                autoComplete="given-name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                aria-label="First name"
                placeholder="First name"
                className="checkout-input"
              />
              <input
                id="chk-last-name"
                type="text"
                autoComplete="family-name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                aria-label="Last name"
                placeholder="Last name"
                className="checkout-input"
              />
              <input
                id="chk-address"
                type="text"
                autoComplete="street-address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                aria-label="Address"
                placeholder="Address"
                className="checkout-input sm:col-span-2"
              />
              <input
                type="text"
                value={apartment}
                onChange={(event) => setApartment(event.target.value)}
                aria-label="Apartment, suite, etc. (optional)"
                placeholder="Apartment, suite, etc. (optional)"
                className="checkout-input sm:col-span-2"
              />
              <input
                id="chk-city"
                type="text"
                autoComplete="address-level2"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                aria-label="City"
                placeholder="City"
                className="checkout-input"
              />
              <label className="checkout-field">
                <span>State</span>
                <input
                  type="text"
                  autoComplete="address-level1"
                  value={province}
                  onChange={(event) => setProvince(event.target.value)}
                  aria-label="State"
                />
              </label>
              <input
                id="chk-pin"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={6}
                value={pincode}
                onChange={(event) => setPincode(event.target.value)}
                aria-label="PIN code"
                placeholder="PIN code"
                className="checkout-input"
              />
              <input
                id="chk-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                aria-label="Phone"
                placeholder="Phone"
                className="checkout-input sm:col-span-2"
              />
            </div>

            <div className="border-t border-[#e5e5e5] pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#333]">
                <input
                  type="checkbox"
                  checked={needGst}
                  onChange={(event) => setNeedGst(event.target.checked)}
                  className="h-4 w-4 accent-[#0863d9]"
                />
                I need a GST Tax Invoice for Hospital / Business
              </label>
              {needGst && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={gstin}
                    onChange={(event) => setGstin(event.target.value)}
                    aria-label="GSTIN Number"
                    placeholder="15-digit GSTIN"
                    className="checkout-input"
                  />
                  <input
                    type="text"
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    aria-label="Registered Business Name"
                    placeholder="Registered Business Name"
                    className="checkout-input"
                  />
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="shipping-method-heading" className="space-y-3">
            <h2 id="shipping-method-heading" className="text-[21px] font-semibold text-[#171717]">
              Shipping method
            </h2>
            <div className="rounded-[14px] bg-[#f5f5f5] px-4 py-5 text-center text-[14px] text-[#666]">
              Enter your shipping address to view available shipping methods.
            </div>
          </section>

          <section aria-labelledby="payment-heading" className="space-y-3">
            <div>
              <h2 id="payment-heading" className="text-[21px] font-semibold text-[#171717]">
                Payment
              </h2>
              <p className="mt-1 text-[14px] text-[#666]">All transactions are secure and encrypted.</p>
              {apiConfigured && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-900" role="status">
                  Online payment processing is not connected yet. Placing this order will not charge
                  your payment method; its status remains pending until payment is confirmed.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              {PAYMENT_METHODS.map((payment) => {
                const active = payMethod === payment.id;
                return (
                  <label
                    key={payment.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-4 py-4 transition-colors ${
                      active
                        ? 'border-[#0863d9] bg-[#f5f7ff]'
                        : 'border-[#dedede] bg-white hover:border-[#9bb9e7]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="pay-method"
                        checked={active}
                        onChange={() => setPayMethod(payment.id)}
                        className="h-4 w-4 accent-[#0863d9]"
                      />
                      <span className="text-[14px] font-medium text-[#222]">{payment.label}</span>
                    </span>
                    {payment.badge && (
                      <span className="shrink-0 rounded-full bg-[#e8f5ed] px-2.5 py-1 text-[11px] font-medium text-[#267545]">
                        {payment.badge}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="billing-heading" className="space-y-3">
            <h2 id="billing-heading" className="text-[18px] font-semibold text-[#171717]">
              Billing address
            </h2>
            <div className="overflow-hidden rounded-[14px] border border-[#dedede]">
              <label className={`flex cursor-pointer items-center gap-3 px-4 py-4 ${billingSame ? 'bg-[#f5f7ff]' : 'bg-white'}`}>
                <input
                  type="radio"
                  name="billing-address"
                  checked={billingSame}
                  onChange={() => setBillingSame(true)}
                  className="h-4 w-4 accent-[#0863d9]"
                />
                <span className="text-[14px] font-medium text-[#222]">Same as shipping address</span>
              </label>
              <label className={`flex cursor-pointer items-center gap-3 border-t border-[#dedede] px-4 py-4 ${!billingSame ? 'bg-[#f5f7ff]' : 'bg-white'}`}>
                <input
                  type="radio"
                  name="billing-address"
                  checked={!billingSame}
                  onChange={() => setBillingSame(false)}
                  className="h-4 w-4 accent-[#0863d9]"
                />
                <span className="text-[14px] font-medium text-[#222]">Use a different billing address</span>
              </label>
              {!billingSame && (
                <div className="grid gap-3 border-t border-[#dedede] bg-[#f5f5f5] p-4 sm:grid-cols-2">
                  <label className="checkout-field sm:col-span-2">
                    <span>Country/Region</span>
                    <select aria-label="Billing country or region" defaultValue="India">
                      <option>India</option>
                    </select>
                  </label>
                  <input
                    type="text"
                    autoComplete="given-name"
                    value={billingFirstName}
                    onChange={(event) => setBillingFirstName(event.target.value)}
                    aria-label="Billing first name"
                    placeholder="First name"
                    className="checkout-input"
                  />
                  <input
                    type="text"
                    autoComplete="family-name"
                    value={billingLastName}
                    onChange={(event) => setBillingLastName(event.target.value)}
                    aria-label="Billing last name"
                    placeholder="Last name"
                    className="checkout-input"
                  />
                  <input
                    type="text"
                    value={billingAddress}
                    onChange={(event) => setBillingAddress(event.target.value)}
                    aria-label="Billing address"
                    placeholder="Address"
                    className="checkout-input sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={billingApartment}
                    onChange={(event) => setBillingApartment(event.target.value)}
                    aria-label="Billing apartment, suite, etc. (optional)"
                    placeholder="Apartment, suite, etc. (optional)"
                    className="checkout-input sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={billingCity}
                    onChange={(event) => setBillingCity(event.target.value)}
                    aria-label="Billing city"
                    placeholder="City"
                    className="checkout-input"
                  />
                  <input
                    type="text"
                    value={billingProvince}
                    onChange={(event) => setBillingProvince(event.target.value)}
                    aria-label="Billing state"
                    placeholder="State"
                    className="checkout-input"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={billingPincode}
                    onChange={(event) => setBillingPincode(event.target.value)}
                    aria-label="Billing PIN code"
                    placeholder="PIN code"
                    className="checkout-input"
                  />
                  <input
                    type="tel"
                    value={billingPhone}
                    onChange={(event) => setBillingPhone(event.target.value)}
                    aria-label="Billing phone"
                    placeholder="Phone (optional)"
                    className="checkout-input sm:col-span-2"
                  />
                </div>
              )}
            </div>
          </section>

          {!createdOrder ? (
            <button
              type="button"
              onClick={handlePay}
              disabled={submitting || items.length === 0}
              className="w-full rounded-[14px] bg-[#0863d9] px-6 py-4 text-[16px] font-semibold text-white transition-colors hover:bg-[#004fb5]"
            >
              {submitting ? 'Placing order…' : apiConfigured ? 'Place order' : 'Complete order'}
            </button>
          ) : (
            <div className="rounded-[14px] bg-[#e8f5ed] p-4 text-[#225c37]">
              <p className="text-[14px] font-semibold">
                {apiConfigured
                  ? `Order #${createdOrder.id} placed. Payment is pending confirmation.`
                  : `Order #${createdOrder.id} confirmed. Payment was recorded through Razorpay.`}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate({ area: 'storefront', page: 'account', tab: 'orders' })}
                  className="rounded-lg border border-[#267545]/30 px-3 py-2 text-[12px] font-medium text-[#225c37] hover:bg-white/50"
                >
                  My Orders
                </button>
              </div>
            </div>
          )}
          <p className="text-[14px] text-[#0863d9]">
            Terms and policies
          </p>
        </div>

        <aside
          aria-label="Order summary"
          className="bg-[#f5f5f5] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto"
        >
          <div className="mx-auto flex max-w-[650px] flex-col gap-7 px-5 py-8 sm:px-8 sm:py-12">
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-4">
                  <div className="relative h-[70px] w-[70px] shrink-0 rounded-[15px] border border-[#e5e5e5] bg-white p-1.5">
                    <SmartImage src={item.img} alt={item.name} className="h-full w-full object-contain" />
                    <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-black px-1 text-[12px] font-semibold text-white">
                      {item.qty}
                    </span>
                  </div>
                  <p className="min-w-0 flex-1 text-[14px] text-[#333]">{item.name}</p>
                  <span className="shrink-0 text-[14px] tabular-nums text-[#333]">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 border-t border-[#dedede] pt-5">
              <input
                type="text"
                value={couponInput}
                onChange={(event) => setCouponInput(event.target.value)}
                placeholder="Discount code"
                className="h-[48px] min-w-0 flex-1 rounded-[10px] border border-[#d8d8d8] bg-white px-3 text-[14px] text-[#333] outline-none placeholder:text-[#777] focus:border-[#0863d9]"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="h-[48px] rounded-[10px] bg-[#dedede] px-4 text-[13px] font-semibold text-[#333] transition-colors hover:bg-[#d2d2d2]"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p
                className={`-mt-5 text-[13px] ${
                  appliedCoupon && couponMessage.startsWith('Applied') ? 'text-[#267545]' : 'text-[#b42318]'
                }`}
                role="status"
              >
                {couponMessage}
              </p>
            )}

            <div className="space-y-3 border-t border-[#dedede] pt-5 text-[14px]">
              <div className="flex justify-between gap-4">
                <span className="text-[#444]">Subtotal</span>
                <span className="tabular-nums text-[#333]">{formatINR(grossSubtotal)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#444]">Shipping</span>
                <span className="text-right text-[#777]">Enter shipping address</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between gap-4 text-[#267545]">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span className="tabular-nums">−{formatINR(appliedCoupon.discount)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-4 border-t border-[#dedede] pt-4">
                <span className="text-[18px] font-semibold text-[#222]">Total</span>
                <span className="flex items-baseline gap-2 text-[13px] text-[#777]">
                  INR
                  <strong className="text-[20px] font-semibold tabular-nums text-[#171717]">
                    {formatINR(grandTotal)}
                  </strong>
                </span>
              </div>
              <div className="text-right text-[12px] text-[#777]">
                Taxable amount {formatINR(taxable)} · GST included {formatINR(tax)}
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
