import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Mail, MapPin, Plus, UserRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types';
import { formatINR } from '../utils/format';
import { SmartImage } from '../components/SmartImage';

interface AccountPageProps {
  initialTab?: 'orders' | 'addresses' | 'profile';
}

type AccountTab = 'orders' | 'profile';

export function AccountPage({ initialTab = 'orders' }: AccountPageProps) {
  const {
    orders,
    addresses,
    profile,
    marketingEmailEnabled,
    setMarketingEmailEnabled,
    addAddress,
    setDefaultAddress,
    updateProfile,
    navigate,
    showToast,
  } = useStore();
  const [tab, setTab] = useState<AccountTab>(initialTab === 'orders' ? 'orders' : 'profile');
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [addrName, setAddrName] = useState(profile.name);
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('New Delhi');
  const [addrPin, setAddrPin] = useState('');
  const [addrPhone, setAddrPhone] = useState(profile.phone);
  const [editProfile, setEditProfile] = useState(profile);

  useEffect(() => {
    setTab(initialTab === 'orders' ? 'orders' : 'profile');
  }, [initialTab]);

  const handleSaveAddress = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!addrStreet.trim() || !addrPin.trim()) return;
    addAddress({
      label: 'Clinic / Home Address',
      name: addrName.trim() || profile.name,
      address: addrStreet.trim(),
      city: addrCity.trim(),
      pincode: addrPin.trim(),
      phone: addrPhone.trim(),
      isDefault: addresses.length === 0,
    });
    setAddrStreet('');
    setAddrPin('');
    setShowAddrForm(false);
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateProfile(editProfile);
    setEditingProfile(false);
  };

  const handleSignOut = () => {
    showToast('Signed out of customer preview', 'info');
    navigate({ area: 'storefront', page: 'home' });
  };

  const statusTone = (status: Order['status']) => {
    if (status === 'Delivered') return 'bg-[#e8f5ed] text-[#225c37]';
    if (status === 'Cancelled') return 'bg-[#fde9e8] text-[#a3332d]';
    return 'bg-[#eef2fa] text-[#344875]';
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#171717]">
      <header className="h-[68px] shrink-0 border-b border-[#ededed]">
        <div className="mx-auto flex h-full max-w-[1260px] items-center justify-between px-5 sm:px-7">
          <p className="text-[15px] font-semibold sm:text-[18px]">
            India’s trustworthy online store for healthcare products
          </p>
          <button
            type="button"
            aria-label="Open account profile"
            onClick={() => setTab('profile')}
            className="rounded-full p-1 text-[#777] transition-colors hover:bg-[#f5f5f5]"
          >
            <UserRound size={28} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1260px] flex-1 px-5 py-8 sm:px-7 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,720px)] lg:justify-between lg:gap-16">
          <nav aria-label="Account" className="flex gap-6 lg:flex-col lg:gap-2">
            {([
              ['orders', 'Orders'],
              ['profile', 'Profile'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id ? 'page' : undefined}
                onClick={() => setTab(id)}
                className={`py-1 text-left text-[17px] transition-colors ${
                  tab === id ? 'font-semibold text-[#171717]' : 'text-[#777] hover:text-[#171717]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="min-w-0 space-y-9">
            {tab === 'profile' ? (
              <>
                <section aria-labelledby="account-contact-heading">
                  <div className="mb-3 flex items-center justify-between">
                    <h1 id="account-contact-heading" className="text-[16px] font-semibold">
                      Contact
                    </h1>
                    <button
                      type="button"
                      onClick={() => {
                        setEditProfile(profile);
                        setEditingProfile((editing) => !editing);
                      }}
                      className="rounded-xl border border-[#e2e2e2] px-4 py-2 text-[14px] font-medium text-[#0863d9] shadow-sm transition-colors hover:bg-[#f7faff]"
                    >
                      {editingProfile ? 'Cancel' : 'Edit'}
                    </button>
                  </div>
                  {editingProfile ? (
                    <form
                      onSubmit={handleSaveProfile}
                      className="grid gap-4 rounded-[18px] border border-[#ededed] p-5 shadow-[0_3px_15px_rgba(0,0,0,0.07)] sm:grid-cols-2"
                    >
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        Full name
                        <input
                          required
                          value={editProfile.name}
                          onChange={(event) => setEditProfile({ ...editProfile, name: event.target.value })}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        Email
                        <input
                          required
                          type="email"
                          value={editProfile.email}
                          onChange={(event) => setEditProfile({ ...editProfile, email: event.target.value })}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        Phone
                        <input
                          value={editProfile.phone}
                          onChange={(event) => setEditProfile({ ...editProfile, phone: event.target.value })}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        GSTIN
                        <input
                          value={editProfile.gstin}
                          onChange={(event) => setEditProfile({ ...editProfile, gstin: event.target.value })}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666] sm:col-span-2">
                        Registered business / hospital
                        <input
                          value={editProfile.businessName}
                          onChange={(event) => setEditProfile({ ...editProfile, businessName: event.target.value })}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <div className="flex justify-end sm:col-span-2">
                        <button
                          type="submit"
                          className="rounded-xl bg-[#0863d9] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#004fb5]"
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex min-h-[58px] items-center justify-between gap-4 rounded-[18px] border border-[#ededed] px-5 py-4 shadow-[0_3px_15px_rgba(0,0,0,0.07)]">
                      <span className="text-[14px] text-[#777]">Email</span>
                      <span className="break-all text-right text-[14px]">{profile.email}</span>
                    </div>
                  )}
                </section>

                <section aria-labelledby="account-addresses-heading">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 id="account-addresses-heading" className="text-[16px] font-semibold">
                      Addresses
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowAddrForm((visible) => !visible)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e2e2e2] px-3 py-2 text-[14px] font-medium text-[#0863d9] shadow-sm transition-colors hover:bg-[#f7faff]"
                    >
                      <Plus size={16} aria-hidden="true" />
                      {showAddrForm ? 'Cancel' : 'Add'}
                    </button>
                  </div>
                  <div className="space-y-3">
                    {addresses.length === 0 ? (
                      <div className="flex min-h-[82px] items-center gap-4 rounded-[18px] border border-[#ededed] px-5 py-4 shadow-[0_3px_15px_rgba(0,0,0,0.07)]">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f5f5f5] text-[#555]">
                          <MapPin size={20} aria-hidden="true" />
                        </span>
                        <span className="text-[14px] text-[#777]">No addresses added</span>
                      </div>
                    ) : (
                      addresses.map((address) => (
                        <article
                          key={address.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#ededed] px-5 py-4 shadow-[0_3px_15px_rgba(0,0,0,0.07)]"
                        >
                          <div className="flex min-w-0 items-start gap-4">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f5f5f5] text-[#555]">
                              <MapPin size={20} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[14px] font-medium">
                                {address.name}
                                {address.isDefault && <span className="ml-2 text-[#777]">· Default</span>}
                              </p>
                              <p className="mt-1 break-words text-[13px] leading-5 text-[#777]">
                                {address.address}, {address.city} - {address.pincode}
                              </p>
                              <p className="mt-1 text-[13px] text-[#777]">{address.phone}</p>
                            </div>
                          </div>
                          {!address.isDefault && (
                            <button
                              type="button"
                              onClick={() => setDefaultAddress(address.id)}
                              className="ml-[60px] text-[13px] font-medium text-[#0863d9] hover:underline sm:ml-0"
                            >
                              Set as default
                            </button>
                          )}
                        </article>
                      ))
                    )}
                  </div>
                  {showAddrForm && (
                    <form
                      onSubmit={handleSaveAddress}
                      className="mt-3 grid gap-3 rounded-[18px] border border-[#ededed] p-5 shadow-[0_3px_15px_rgba(0,0,0,0.07)] sm:grid-cols-2"
                    >
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        Recipient name
                        <input
                          required
                          value={addrName}
                          onChange={(event) => setAddrName(event.target.value)}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        Mobile number
                        <input
                          required
                          value={addrPhone}
                          onChange={(event) => setAddrPhone(event.target.value)}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666] sm:col-span-2">
                        Street address / landmark
                        <input
                          required
                          value={addrStreet}
                          onChange={(event) => setAddrStreet(event.target.value)}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        City
                        <input
                          required
                          value={addrCity}
                          onChange={(event) => setAddrCity(event.target.value)}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <label className="grid gap-1 text-[13px] text-[#666]">
                        PIN code
                        <input
                          required
                          maxLength={6}
                          inputMode="numeric"
                          value={addrPin}
                          onChange={(event) => setAddrPin(event.target.value)}
                          className="h-10 rounded-lg border border-[#dedede] px-3 text-[14px] text-[#171717] outline-none focus:border-[#0863d9]"
                        />
                      </label>
                      <div className="flex justify-end sm:col-span-2">
                        <button
                          type="submit"
                          className="rounded-xl bg-[#0863d9] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#004fb5]"
                        >
                          Save address
                        </button>
                      </div>
                    </form>
                  )}
                </section>

                <section aria-labelledby="marketing-heading">
                  <h2 id="marketing-heading" className="mb-3 text-[16px] font-semibold">
                    Marketing preferences
                  </h2>
                  <div className="flex min-h-[64px] items-center justify-between rounded-[18px] border border-[#ededed] px-5 py-4 shadow-[0_3px_15px_rgba(0,0,0,0.07)]">
                    <span className="flex items-center gap-3 text-[14px]">
                      <Mail size={19} className="text-[#777]" aria-hidden="true" />
                      Email
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={marketingEmailEnabled}
                      aria-label="Email marketing preferences"
                      onClick={() => setMarketingEmailEnabled(!marketingEmailEnabled)}
                      className={`relative h-7 w-12 rounded-full border transition-colors ${
                        marketingEmailEnabled ? 'border-[#0863d9] bg-[#0863d9]' : 'border-[#dedede] bg-white'
                      }`}
                    >
                      <span
                        className={`absolute top-[3px] h-5 w-5 rounded-full transition-all ${
                          marketingEmailEnabled ? 'left-[23px] bg-white' : 'left-[3px] bg-[#777]'
                        }`}
                      />
                    </button>
                  </div>
                </section>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-xl border border-[#e2e2e2] px-5 py-2.5 text-[14px] font-semibold text-[#0863d9] shadow-sm transition-colors hover:bg-[#f7faff]"
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <section aria-labelledby="account-orders-heading" className="space-y-4">
                <h1 id="account-orders-heading" className="text-[20px] font-semibold">
                  Orders
                </h1>
                {orders.length === 0 ? (
                  <div className="rounded-[18px] border border-[#ededed] px-5 py-8 text-center shadow-[0_3px_15px_rgba(0,0,0,0.07)]">
                    <p className="text-[14px] text-[#777]">No orders yet</p>
                    <button
                      type="button"
                      onClick={() => navigate({ area: 'storefront', page: 'catalog' })}
                      className="mt-4 rounded-xl bg-[#0863d9] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#004fb5]"
                    >
                      Continue shopping
                    </button>
                  </div>
                ) : (
                  orders.map((order) => (
                    <article
                      key={order.id}
                      className="space-y-4 rounded-[18px] border border-[#ededed] p-5 shadow-[0_3px_15px_rgba(0,0,0,0.07)]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ededed] pb-3">
                        <div>
                          <p className="text-[14px] font-semibold">Order #{order.id}</p>
                          <p className="mt-1 text-[13px] text-[#777]">
                            Placed on {order.date} · {order.paymentMethod}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`rounded-full px-3 py-1 text-[12px] font-medium ${statusTone(order.status)}`}>
                            {order.status}
                          </span>
                          <span className="text-[14px] font-semibold tabular-nums">
                            {formatINR(order.total)}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#f5f7fa]">
                            <SmartImage
                              src={order.items[0]?.img}
                              alt={order.items[0]?.name || order.id}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-[14px] font-medium">
                              {order.items.length > 1
                                ? `${order.items[0].name} + ${order.items.length - 1} more`
                                : order.items[0]?.name}
                            </p>
                            <p className="mt-1 text-[13px] text-[#777]">
                              Qty: {order.items.reduce((sum, item) => sum + item.qty, 0)} ·{' '}
                              {order.warrantyNote ?? (order.awb ? `BlueDart AWB #${order.awb}` : order.invoiceNumber)}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => navigate({ area: 'admin', page: 'invoice', orderId: order.id })}
                            className="rounded-xl border border-[#e2e2e2] px-3 py-2 text-[13px] font-medium text-[#0863d9] hover:bg-[#f7faff]"
                          >
                            View GST invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => setTrackingOrder(order)}
                            className="rounded-xl bg-[#0863d9] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#004fb5]"
                          >
                            Track shipment
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-[#ededed]">
        <div className="mx-auto flex min-h-[54px] max-w-[1260px] items-center justify-between px-5 text-[13px] text-[#666] sm:px-7">
          <span>India</span>
          <span>Medipflege</span>
        </div>
      </footer>

      {trackingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tracking-dialog-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setTrackingOrder(null);
          }}
        >
          <section className="w-full max-w-md space-y-5 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#ededed] pb-3">
              <h2 id="tracking-dialog-title" className="text-[18px] font-semibold">
                Tracking #{trackingOrder.id}
              </h2>
              <button
                type="button"
                aria-label="Close tracking details"
                onClick={() => setTrackingOrder(null)}
                className="rounded-lg px-2 py-1 text-[#666] hover:bg-[#f5f5f5]"
              >
                ×
              </button>
            </div>
            <div className="space-y-4">
              {trackingOrder.timeline.map((event, index) => (
                <div key={`${event.title}-${index}`} className="flex gap-3">
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0863d9]" aria-hidden="true" />
                  <div>
                    <p className="text-[14px] font-medium">{event.title}</p>
                    <p className="mt-1 text-[13px] text-[#777]">
                      {event.timestamp}{event.detail ? ` · ${event.detail}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setTrackingOrder(null)}
              className="w-full rounded-xl bg-[#0863d9] py-2.5 text-[14px] font-semibold text-white hover:bg-[#004fb5]"
            >
              Close
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
