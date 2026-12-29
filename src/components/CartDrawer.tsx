import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { SmartImage } from './SmartImage';

export function CartDrawer() {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    products,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <aside
      className="cart-drawer-backdrop fixed inset-0 z-50 flex justify-end bg-black/55 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={(event) => {
        if (event.target === event.currentTarget) setCartDrawerOpen(false);
      }}
    >
      <section className="cart-drawer-panel flex h-full max-h-screen w-full max-w-[410px] flex-col bg-white shadow-2xl">
        <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-[#e5e5e5] px-5">
          <h2 className="text-[16px] font-medium uppercase tracking-wide text-[#444]">
            Shopping Cart
          </h2>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setCartDrawerOpen(false)}
            className="rounded p-1 text-[#333] transition-colors hover:bg-[#f2f2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#344875]"
          >
            <X size={23} aria-hidden="true" />
          </button>
        </header>

        <div id="cart-drawer-items" className="min-h-0 flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
              <ShoppingCart size={38} className="text-[#8b8b8b]" aria-hidden="true" />
              <p className="text-[15px] text-[#555]">
                Your cart is empty. Add medical products to begin checkout.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate({ area: 'storefront', page: 'catalog' });
                }}
                className="mt-1 rounded-[4px] border border-[#344875] px-5 py-2 text-[13px] font-semibold text-[#344875] transition-colors hover:bg-[#f1f3f8]"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((entry) => entry.id === item.productId);
              const originalPrice = product?.mrp ?? item.price;

              return (
                <article
                  key={item.key}
                  className="flex min-h-[150px] gap-4 border-b border-[#e5e5e5] px-5 py-5"
                >
                  <div className="h-[112px] w-[112px] shrink-0 bg-white">
                    <SmartImage
                      src={item.img}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-[14px] leading-5 text-[#424242]">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(item.key)}
                        className="shrink-0 rounded p-1 text-[#555] transition-colors hover:text-[#d84535] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#344875]"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[14px]">
                      {originalPrice > item.price && (
                        <span className="text-[#555] line-through">{formatINR(originalPrice)}</span>
                      )}
                      <span className="font-medium text-[#e5232e]">{formatINR(item.price)}</span>
                    </div>
                    <div className="mt-1 inline-flex h-[40px] w-fit items-center border border-[#777]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateCartQty(item.key, -1)}
                        className="flex h-full w-[40px] items-center justify-center text-[#333] transition-colors hover:bg-[#f4f4f4]"
                      >
                        <Minus size={16} aria-hidden="true" />
                      </button>
                      <span className="min-w-[34px] text-center text-[14px] font-semibold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateCartQty(item.key, 1)}
                        className="flex h-full w-[40px] items-center justify-center text-[#333] transition-colors hover:bg-[#f4f4f4]"
                      >
                        <Plus size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <footer className="shrink-0 border-t border-[#e5e5e5] px-5 pb-5 pt-4">
          <div className="mb-2 flex items-center justify-between gap-4">
            <span className="text-[16px] font-semibold text-[#333]">Subtotal:</span>
            <span className="text-right text-[16px] font-semibold tabular-nums text-[#333]">
              {formatINR(subtotal)}
            </span>
          </div>
          <p className="mb-4 text-[13px] text-[#666]">
            Taxes and shipping calculated at checkout.
          </p>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              setCartDrawerOpen(false);
              navigate({ area: 'storefront', page: 'cart' });
            }}
            className="mb-3 h-[48px] w-full bg-[#f3f3f3] text-[13px] font-semibold tracking-[0.18em] text-[#444] transition-colors hover:bg-[#e9e9e9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            VIEW CART
          </button>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              setCartDrawerOpen(false);
              navigate({ area: 'storefront', page: 'checkout' });
            }}
            className="h-[48px] w-full bg-[#344875] text-[13px] font-semibold tracking-[0.18em] text-white transition-colors hover:bg-[#293b61] disabled:cursor-not-allowed disabled:opacity-50"
          >
            CHECK OUT
          </button>
        </footer>
      </section>
    </aside>
  );
}
