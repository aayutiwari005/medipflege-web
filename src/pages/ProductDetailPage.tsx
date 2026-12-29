import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { SmartImage } from '../components/SmartImage';
import { ProductCategorySidebar } from '../components/ProductCategorySidebar';
import { ProductCarousel } from '../components/StorefrontShowcase';
import { ProductReviews } from '../components/ProductReviews';

interface ProductDetailPageProps {
  productId: string;
}

export function ProductDetailPage({ productId }: ProductDetailPageProps) {
  const { products, addToCart, toggleWishlist, wishlistIds, navigate } = useStore();

  const product = products.find((p) => p.id === productId) ?? products.find((p) => p.id === 'resmed-airsense-11') ?? products[0];

  const gallery = product.gallery?.length
    ? product.gallery
    : [product.img];

  const variants = product.variants?.length
    ? product.variants
    : [
        {
          label: 'Standard Clinical Unit',
          price: product.price,
          mrp: product.mrp || Math.round(product.price * 1.25),
          sku: product.sku,
        },
      ];

  const [activeImg, setActiveImg] = useState(gallery[0]);
  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(
    product.variants?.length ? 1 : 0
  );
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('110025');
  const [pincodeStatus, setPincodeStatus] = useState(
    'Delivers in 24–48 hrs to New Delhi 110025 • Free Online & On-site Engineer Setup included.'
  );
  const [pincodeError, setPincodeError] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'box' | 'reviews'>('specs');
  const [showStickyPurchaseBar, setShowStickyPurchaseBar] = useState(false);
  const purchaseActionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveImg(gallery[0]);
    setSelectedVariantIdx(product.variants?.length ? 1 : 0);
    setQty(1);
  }, [product.id]);

  useEffect(() => {
    const purchaseActions = purchaseActionsRef.current;
    if (!purchaseActions) return;

    const updateVisibility = () => {
      setShowStickyPurchaseBar(purchaseActions.getBoundingClientRect().bottom < 0);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [product.id]);

  const variant = variants[selectedVariantIdx] ?? variants[0];
  const savings = Math.max(0, variant.mrp - variant.price);
  const discountPct = variant.mrp > 0 ? Math.round((savings / variant.mrp) * 100) : 0;
  const isWished = wishlistIds.includes(product.id);
  const sameCategoryProducts = products.filter(
    (p) => p.id !== product.id && p.category === product.category,
  );
  const related = sameCategoryProducts.length
    ? sameCategoryProducts
    : products.filter((p) => p.id !== product.id);
  const activeGalleryIdx = Math.max(0, gallery.indexOf(activeImg));
  const similarCategories = [
    ...new Set([product.category, `${product.category} Products`, product.adminCategory]),
  ];

  const selectGalleryImage = (offset: number) => {
    setActiveImg(gallery[(activeGalleryIdx + offset + gallery.length) % gallery.length]);
  };

  useEffect(() => {
    if (!isImageExpanded) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsImageExpanded(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isImageExpanded]);

  const checkPincode = () => {
    const clean = pincode.trim();
    if (/^\d{6}$/.test(clean)) {
      setPincodeError(false);
      setPincodeStatus(
        `Delivers in 24–72 hrs to ${clean} • Free Online & On-site Engineer Setup available.`
      );
    } else {
      setPincodeError(true);
      setPincodeStatus('Please enter a valid 6-digit Indian pincode.');
    }
  };

  const specs = product.specs ?? [
    { label: 'Brand', value: product.brand },
    { label: 'SKU Code', value: variant.sku },
    { label: 'HSN Code', value: product.hsn },
    { label: 'GST Slab', value: `${product.gstSlab}% (Incl. in price)` },
    { label: 'Warranty', value: product.warranty ?? '1 Year Manufacturer Warranty' },
    { label: 'Category', value: product.category },
  ];

  const boxItems = product.boxItems ?? [
    product.name,
    'Power Cable & Standard Accessories',
    'GST Tax Invoice & Warranty Card',
    'User Manual & Calibration Certificate',
  ];

  return (
    <main
      className="flex-1 w-full bg-white"
      style={{ fontFamily: 'var(--font-body-family)' }}
    >
      <ProductCategorySidebar />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="w-full bg-[#f6f6f6]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-2 px-4 py-3 text-[12px] text-[#777] sm:px-6">
          <button
            type="button"
            onClick={() => navigate({ area: 'storefront', page: 'home' })}
            className="text-[#334470] hover:underline"
          >
            Home
          </button>
          <span aria-hidden="true">›</span>
          <button
            type="button"
            onClick={() =>
              navigate({ area: 'storefront', page: 'catalog', category: product.category })
            }
            className="text-[#334470] hover:underline"
          >
            {product.category === 'Respiratory'
              ? 'Discover Respiratory Products'
              : `Discover ${product.category} Products`}
          </button>
          <span aria-hidden="true">›</span>
          <span className="line-clamp-1">{product.name}</span>
        </div>
      </nav>

      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
        <h1 className="text-balance text-[22px] font-bold leading-tight text-black sm:text-[26px]">
          {product.name}
        </h1>

        <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2 xl:gap-7">
          <div className="grid min-h-[340px] grid-cols-[48px_minmax(0,1fr)] gap-3 sm:min-h-[520px] sm:grid-cols-[60px_minmax(0,1fr)] sm:gap-4">
            <div className="flex flex-col gap-3 pt-2">
              {gallery.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  aria-label={`View product image ${idx + 1}`}
                  aria-pressed={activeImg === src}
                  onClick={() => setActiveImg(src)}
                  className={`aspect-square w-full overflow-hidden rounded-sm bg-white p-1 ${
                    activeImg === src ? 'ring-1 ring-[#334470]' : 'ring-1 ring-[#eee]'
                  }`}
                >
                  <SmartImage
                    src={src}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>

            <div className="relative flex min-h-[340px] items-center justify-center bg-white sm:min-h-[520px]">
              {discountPct > 0 && (
                <span className="absolute right-2 top-3 z-10 bg-[#f68e56] px-3 py-1 text-[12px] font-semibold text-white sm:right-4">
                  -{discountPct}%
                </span>
              )}
              <button
                type="button"
                aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={isWished}
                onClick={() => toggleWishlist(product.id)}
                className={`absolute left-2 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm ${
                  isWished ? 'text-[#eb001b]' : 'text-[#555] hover:text-[#eb001b]'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isWished ? 'material-symbols-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {isWished ? 'favorite' : 'favorite_border'}
                </span>
              </button>
              <SmartImage
                src={activeImg}
                alt={product.name}
                className="h-full max-h-[560px] w-full object-contain"
                loading="eager"
                fetchPriority="high"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous product image"
                    onClick={() => selectGalleryImage(-1)}
                    className="absolute left-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#333] bg-white/90 text-[#333] hover:bg-white"
                  >
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next product image"
                    onClick={() => selectGalleryImage(1)}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#333] bg-white/90 text-[#333] hover:bg-white"
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </>
              )}
              <button
                type="button"
                aria-label="Expand product image"
                onClick={() => setIsImageExpanded(true)}
                className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center border border-[#eee] bg-white text-[#333] shadow-sm hover:bg-[#f8f8f8]"
              >
                <Expand size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <section className="grid grid-cols-1 gap-4 rounded-[18px] bg-white p-4 shadow-[0_3px_20px_rgba(0,0,0,0.12)] sm:p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  aria-label={`Read ${product.reviewsCount ?? product.reviews?.length ?? 0} customer reviews`}
                  onClick={() => {
                    setActiveTab('reviews');
                    document.getElementById('product-details')?.scrollIntoView({
                      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                        ? 'auto'
                        : 'smooth',
                    });
                  }}
                  className="flex items-center gap-2 text-left"
                >
                  <span className="flex items-center text-[#ffc400]" aria-label={`${product.rating ?? 0} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={`material-symbols-outlined text-[16px] ${
                          n <= Math.round(product.rating ?? 0) ? 'material-symbols-filled' : ''
                        }`}
                        aria-hidden="true"
                      >
                        star
                      </span>
                    ))}
                  </span>
                  <span className="text-[12px] text-[#666]">
                    ({product.reviewsCount ?? product.reviews?.length ?? 0} reviews)
                  </span>
                </button>
                <span className="hidden text-[11px] text-[#888] sm:inline">SKU: {variant.sku}</span>
              </div>

              {variants.length > 1 && (
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#555]">
                  Package configuration
                  <select
                    value={selectedVariantIdx}
                    onChange={(event) => setSelectedVariantIdx(Number(event.target.value))}
                    className="h-9 rounded border border-[#ddd] bg-white px-2 text-[#222]"
                  >
                    {variants.map((option, idx) => (
                      <option key={option.sku} value={idx}>
                        {option.label} — {formatINR(option.price)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-[22px] font-bold leading-tight text-[#334470]">
                  {formatINR(variant.price)}
                </span>
                <span className="text-[11px] text-[#149269]">Incl. Tax</span>
              </div>
              {variant.mrp > variant.price && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] text-[#888] line-through">
                    {formatINR(variant.mrp)}
                  </span>
                  <span className="rounded border border-[#bbb] px-1.5 py-0.5 text-[10px] text-[#888]">
                    You save: {formatINR(savings)}
                  </span>
                </div>
              )}
              <p className={`text-[14px] font-medium ${product.stock > 0 ? 'text-[#0b9e70]' : 'text-[#eb001b]'}`}>
                {product.stock > 0 ? 'In stock' : 'Currently out of stock'}
              </p>

              <p className="border-t border-[#e5e5e5] pt-3 text-[13px] leading-5 text-[#555]">
                {product.description ?? product.shortSubtitle}
              </p>

              <div
                ref={purchaseActionsRef}
                className="flex flex-col gap-3 pt-1"
              >
                <div className="inline-flex h-[34px] w-fit items-center rounded-full border border-[#333] text-[#222]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-full w-9 items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <span className="min-w-7 text-center text-[13px] tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="flex h-full w-9 items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() =>
                    addToCart(product, {
                      qty,
                      price: variant.price,
                      sku: variant.sku,
                      variantLabel: variants.length > 1 ? variant.label : undefined,
                      openDrawer: true,
                    })
                  }
                  className="h-[38px] w-full rounded-full bg-[#334470] text-[13px] font-semibold text-white transition-colors hover:bg-[#1b243b] disabled:opacity-50"
                >
                  Add To Cart
                </button>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    addToCart(product, {
                      qty,
                      price: variant.price,
                      sku: variant.sku,
                      variantLabel: variants.length > 1 ? variant.label : undefined,
                      openDrawer: false,
                    });
                    navigate({ area: 'storefront', page: 'checkout' });
                  }}
                  className="h-[38px] w-full rounded-full bg-[#ffc400] text-[13px] font-semibold text-black transition-colors hover:bg-[#edb600] disabled:opacity-50"
                >
                  Buy It Now
                </button>
              </div>

              <div className="rounded-xl border border-[#f4a000] bg-[#fffdfa] p-3">
                <div className="mb-2 flex items-center gap-2 text-[13px] text-[#222]">
                  <span className="material-symbols-outlined rounded-lg bg-[#edf7ef] p-2 text-[20px] text-[#22a447]" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>Get photos/videos on WhatsApp</span>
                </div>
                <a
                  href={`https://wa.me/917669011322?text=${encodeURIComponent(`Please share photos/videos for ${product.name}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-[38px] items-center justify-center gap-2 rounded-lg bg-[#2ec84d] text-[13px] font-semibold text-white hover:bg-[#20b740]"
                >
                  Get Now
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    chat
                  </span>
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <details open className="rounded-[24px] bg-[#dce8f5] px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center gap-3 text-[13px] font-semibold text-[#222] [&::-webkit-details-marker]:hidden">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#929292] text-white">
                    <ChevronRight size={16} aria-hidden="true" />
                  </span>
                  Our advantages
                  <span className="ml-auto text-[11px]" aria-hidden="true">⌄</span>
                </summary>
                <ul className="mt-3 space-y-1 pl-10 text-[12px] leading-4 text-[#89909a]">
                  <li>— GST tax invoice available</li>
                  <li>— {product.warranty ?? 'Manufacturer warranty included'}</li>
                  <li>— Reliable customer support</li>
                  <li>— Pan-India delivery</li>
                  <li>— 100% genuine sealed unit</li>
                  <li>— Best price shown online</li>
                </ul>
              </details>

              <details open className="rounded-[24px] bg-[#dce8f5] px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center gap-3 text-[13px] font-semibold text-[#222] [&::-webkit-details-marker]:hidden">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#929292] text-white">
                    <ChevronRight size={16} aria-hidden="true" />
                  </span>
                  Payment options
                  <span className="ml-auto text-[11px]" aria-hidden="true">⌄</span>
                </summary>
                <ul className="mt-3 space-y-1 pl-10 text-[12px] leading-4 text-[#89909a]">
                  <li>— Credit / Debit Card Payment</li>
                  <li>— Netbanking and UPI Payment</li>
                  <li>— Supported Wallets</li>
                  <li>— No-Cost EMI options</li>
                </ul>
              </details>

              <details open className="rounded-[24px] bg-[#dce8f5] px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center gap-3 text-[13px] font-semibold text-[#222] [&::-webkit-details-marker]:hidden">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#929292] text-white">
                    <ChevronRight size={16} aria-hidden="true" />
                  </span>
                  Similar Categories
                  <span className="ml-auto text-[11px]" aria-hidden="true">⌄</span>
                </summary>
                <p className="mt-3 pl-10 text-[12px] leading-5 text-[#555]">
                  Categories:{' '}
                  {similarCategories.map((category, idx) => (
                    <span key={category}>
                      {idx > 0 && ' , '}
                      <button
                        type="button"
                        onClick={() => {
                          const targetCategory = category.endsWith(' Products')
                            ? product.category
                            : category;
                          navigate({
                            area: 'storefront',
                            page: 'catalog',
                            category: targetCategory,
                          });
                        }}
                        className="hover:text-[#334470] hover:underline"
                      >
                        {category}
                      </button>
                    </span>
                  ))}
                </p>
              </details>
            </div>
          </section>
        </section>
      </div>

      {isImageExpanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded product image"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-5"
          onClick={() => setIsImageExpanded(false)}
        >
          <button
            type="button"
            aria-label="Close expanded image"
            onClick={() => setIsImageExpanded(false)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#222]"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <SmartImage
            src={activeImg}
            alt={product.name}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}

      <section className="mx-auto my-6 flex w-full max-w-[1280px] flex-col gap-2 px-4 sm:px-6">
        <label htmlFor="pincode-input" className="text-[13px] font-semibold text-[#333]">
          Check Delivery &amp; Engineer Installation
        </label>
        <div className="flex max-w-[480px] items-center gap-2">
          <input
            id="pincode-input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(event) => setPincode(event.target.value)}
            placeholder="Enter 6-digit Pincode"
            className="h-10 min-w-0 flex-1 rounded border border-[#ddd] bg-white px-3 text-[13px] text-[#222] focus:border-[#334470] focus:outline-none"
          />
          <button
            type="button"
            onClick={checkPincode}
            className="h-10 rounded bg-[#dce8f5] px-4 text-[13px] font-semibold text-[#334470] hover:bg-[#cbdced]"
          >
            Check
          </button>
        </div>
        <p className={`max-w-[700px] text-[12px] ${pincodeError ? 'text-[#eb001b]' : 'text-[#428445]'}`}>
          {pincodeStatus}
        </p>
      </section>

      {/* Tabbed Technical Specifications & Details */}
      <section id="product-details" className="mx-auto mb-10 w-full max-w-[1280px] overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 sm:px-6">
        <div className="flex flex-wrap border-b border-light-outline-variant bg-light-surface-container-low">
          {[
            { id: 'specs' as const, label: 'Technical Specifications' },
            { id: 'box' as const, label: "What's in the Box" },
            { id: 'reviews' as const, label: `Customer Reviews (${product.reviewsCount ?? product.reviews?.length ?? 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-gutter-lg py-gutter-md font-title text-title-sm transition-colors ${
                activeTab === tab.id
                  ? 'text-light-primary border-b-2 border-light-primary bg-light-surface-container-lowest'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'specs' && (
          <div className="p-gutter-xl grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {specs.slice(0, Math.ceil(specs.length / 2)).map((row) => (
                  <tr key={row.label}>
                    <th className="py-gutter-sm text-light-on-surface-variant font-normal pr-4">
                      {row.label}
                    </th>
                    <td className="py-gutter-sm font-title text-title-sm text-light-on-surface tabular-nums">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {specs.slice(Math.ceil(specs.length / 2)).map((row) => (
                  <tr key={row.label}>
                    <th className="py-gutter-sm text-light-on-surface-variant font-normal pr-4">
                      {row.label}
                    </th>
                    <td className="py-gutter-sm font-title text-title-sm text-light-on-surface tabular-nums">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'box' && (
          <div className="p-gutter-xl">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-md text-light-on-surface">
              {boxItems.map((item) => (
                <li key={item} className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    check
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div hidden={activeTab !== 'reviews'}>
          <ProductReviews key={product.id} product={product} />
        </div>
      </section>

      <ProductCarousel
        title={`Related ${product.category} Products`}
        products={related}
        onViewAll={() => navigate({ area: 'storefront', page: 'catalog' })}
      />
      {showStickyPurchaseBar && (
        <div
          role="region"
          aria-label="Quick add to cart"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#ddd] bg-white shadow-[0_-3px_14px_rgba(0,0,0,0.08)]"
          style={{ fontFamily: 'var(--font-body-family)' }}
        >
          <div className="mx-auto flex min-h-[96px] max-w-[var(--wrapper-mw)] flex-wrap items-center gap-3 px-3 py-3 pl-[82px] sm:flex-nowrap sm:gap-5 sm:px-6 sm:py-4">
            <SmartImage
              src={product.img}
              alt=""
              className="h-12 w-12 shrink-0 object-contain sm:h-16 sm:w-16"
            />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-[13px] leading-5 text-[#222] sm:line-clamp-1 sm:text-[18px]">
                {product.name}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[12px] sm:text-[16px]">
                {variant.mrp > variant.price && (
                  <span className="text-[#777] line-through">{formatINR(variant.mrp)}</span>
                )}
                <span className="text-[#222]">{formatINR(variant.price)}</span>
              </div>
            </div>
            <div className="flex w-full shrink-0 items-center justify-end gap-3 sm:w-auto">
              <div className="inline-flex h-[42px] items-center border border-[#ddd] text-[#222]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((currentQty) => Math.max(1, currentQty - 1))}
                  className="flex h-full w-8 items-center justify-center sm:w-12"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    remove
                  </span>
                </button>
                <span className="min-w-6 text-center text-[14px] tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((currentQty) => currentQty + 1)}
                  className="flex h-full w-8 items-center justify-center sm:w-12"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add
                  </span>
                </button>
              </div>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() =>
                  addToCart(product, {
                    qty,
                    price: variant.price,
                    sku: variant.sku,
                    variantLabel: variants.length > 1 ? variant.label : undefined,
                    openDrawer: true,
                  })
                }
                className="h-[50px] shrink-0 bg-[var(--accent-color)] px-4 text-[12px] font-semibold uppercase text-white transition-colors hover:bg-[var(--accent-color-darken)] disabled:opacity-50 sm:min-w-[200px] sm:px-8 sm:text-[16px]"
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
