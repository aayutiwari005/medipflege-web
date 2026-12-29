import { PanelLeftOpen, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SmartImage } from './SmartImage';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export function ProductCategorySidebar() {
  const { products, navigate } = useStore();
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const categories = useMemo(() => {
    const categoryCounts = new Map<string, number>();
    products.forEach((product) => {
      categoryCounts.set(
        product.adminCategory,
        (categoryCounts.get(product.adminCategory) ?? 0) + 1,
      );
    });

    return [...categoryCounts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [products]);

  const saleProducts = useMemo(
    () =>
      products
        .filter((product) => product.mrp > product.price)
        .sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
        .slice(0, 5),
    [products],
  );

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <>
      {!open && (
        <button
          type="button"
          aria-label="Open product categories sidebar"
          aria-expanded={false}
          onMouseEnter={() => setOpen(true)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          className="fixed left-0 top-1/2 z-[65] flex h-14 w-12 -translate-y-1/2 items-center justify-center rounded-r border border-l-0 border-[#e1e1e1] bg-white text-[#343434] shadow-md transition-colors hover:bg-[#f7f7f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34476f]"
        >
          <PanelLeftOpen size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[70]">
          <button
            type="button"
            aria-label="Close product categories sidebar"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/70"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-sidebar-title"
            className="absolute inset-y-0 left-0 z-[71] flex w-[min(345px,88vw)] flex-col overflow-y-auto border-r border-[#dedede] bg-white shadow-2xl animate-[sidebar-slide-in_180ms_ease-out]"
          >
            <header className="sticky top-0 z-10 flex min-h-[58px] items-center justify-between border-b border-[#e4e4e4] bg-white px-5">
              <h2 id="product-sidebar-title" className="text-[16px] font-medium tracking-wide text-[#333]">
                SIDEBAR
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close sidebar"
                onClick={() => setOpen(false)}
                className="rounded p-1 text-[#333] hover:bg-[#f1f1f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34476f]"
              >
                <X size={21} aria-hidden="true" />
              </button>
            </header>

            <section className="px-5 pt-5">
              <h3 className="mb-2 inline-block border-b border-[#777] pb-1 text-[18px] font-normal text-[#4c4c4c]">
                Product categories
              </h3>
              <ul className="mt-3">
                {categories.map((category) => (
                  <li key={category.label}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate({ area: 'storefront', page: 'catalog', category: category.label });
                      }}
                      className="flex min-h-[31px] w-full items-center gap-2 text-left text-[14px] text-[#555] transition-colors hover:text-[#17396f]"
                    >
                      <span className="text-[13px] text-[#777]" aria-hidden="true">+</span>
                      <span>{category.label} ({category.count})</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="px-5 pb-5 pt-7">
              <h3 className="mb-4 inline-block border-b border-[#777] pb-1 text-[18px] font-normal text-[#4c4c4c]">
                Sale products
              </h3>
              <ul className="space-y-5">
                {saleProducts.map((product) => {
                  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
                  return (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate({ area: 'storefront', page: 'product', productId: product.id });
                        }}
                        className="flex w-full items-start gap-3 text-left"
                      >
                        <SmartImage
                          src={product.img}
                          alt=""
                          className="h-[78px] w-[78px] shrink-0 rounded-sm object-contain"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] leading-5 text-[#333]">{product.name}</span>
                          <span className="mt-1 flex flex-wrap items-baseline gap-1 text-[13px]">
                            <span className="font-medium text-[#e02b2b]">{formatINR(product.price)}</span>
                            <span className="text-[#21a877]">Incl. Tax</span>
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-[#888]">
                            <span className="line-through">{formatINR(product.mrp)}</span>
                            <span className="rounded-sm bg-[#f28b50] px-1 py-0.5 text-[10px] text-white">
                              -{discount}%
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </aside>
        </div>
      )}
    </>
  );
}
