import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, ShieldCheck, ShoppingCart, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/assets';
import { Product } from '../types';
import { formatINR } from '../utils/format';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { MedicalDeviceIllustration, MedicalDeviceKind } from './MedicalDeviceIllustration';

interface ProductCarouselProps {
  title?: string;
  products: Product[];
  showSubtitle?: boolean;
  onViewAll?: () => void;
}

export function StorefrontProductCard({
  product,
  revealDelay = 0,
}: {
  product: Product;
  revealDelay?: number;
}) {
  const { addToCart, toggleWishlist, wishlistIds, navigate } = useStore();
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hoverImageFailed, setHoverImageFailed] = useState(false);
  const [hoverImageLoaded, setHoverImageLoaded] = useState(false);
  const [isHoveringImage, setIsHoveringImage] = useState(false);
  const wished = wishlistIds.includes(product.id);
  const hoverImage = product.gallery?.[1];
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;
  const rating = Math.max(0, Math.min(5, Math.round(product.rating ?? 0)));

  return (
    <article
      style={{ animationDelay: `${revealDelay}ms` }}
      className="storefront-product-card group flex h-full min-w-0 flex-col overflow-hidden rounded-[20px] border border-[#e1e1e1] bg-white p-5 shadow-[0_0px_10px_rgba(0,0,0,0.06)] transition-shadow motion-reduce:transition-none hover:shadow-none"
    >
      <div className="group/thumbnail relative flex aspect-square w-full flex-col rounded-[20px] bg-white">
        <button
          type="button"
          onClick={() => navigate({ area: 'storefront', page: 'product', productId: product.id })}
          aria-label={`View ${product.name}`}
          onMouseEnter={() => setIsHoveringImage(true)}
          onMouseLeave={() => setIsHoveringImage(false)}
          onFocus={() => setIsHoveringImage(true)}
          onBlur={() => setIsHoveringImage(false)}
          className="group/image relative flex min-h-0 flex-1 items-center justify-center bg-white"
        >
          <span className="pointer-events-none absolute inset-0 z-0 bg-[#ededed] opacity-0 transition-opacity duration-300 motion-reduce:transition-none group-hover/image:opacity-100" />
          <span
            className={`pointer-events-none absolute inset-0 z-[1] bg-[#f6f6f6] transition-opacity duration-200 ${
              imageLoaded || imageFailed ? 'opacity-0' : 'opacity-100'
            }`}
            aria-hidden="true"
          />
          {imageFailed ? (
            <MedicalDeviceIllustration
              kind={deviceKind(product)}
              className={`relative z-10 h-[88%] w-[88%] object-contain transition-opacity duration-300 ${
                hoverImage && !hoverImageFailed ? 'group-hover/image:opacity-0' : ''
              }`}
            />
          ) : (
            <img
              src={product.img}
              alt={product.name}
              referrerPolicy="no-referrer"
              width={800}
              height={800}
              loading="lazy"
              fetchPriority="auto"
              decoding="async"
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                setImageFailed(true);
                setImageLoaded(true);
              }}
              className={`relative z-10 h-full w-full object-contain transition-opacity duration-300 motion-reduce:transition-none ${
                hoverImage && !hoverImageFailed && hoverImageLoaded && isHoveringImage
                  ? 'opacity-0'
                  : ''
              }`}
            />
          )}
          {hoverImage && !hoverImageFailed && isHoveringImage && (
            <img
              src={hoverImage}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              width={800}
              height={800}
              loading="eager"
              decoding="async"
              onLoad={() => setHoverImageLoaded(true)}
              onError={() => setHoverImageFailed(true)}
              className={`pointer-events-none absolute inset-0 z-20 h-full w-full object-contain transition-opacity duration-300 motion-reduce:transition-none ${
                hoverImageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </button>
        <button
          type="button"
          aria-label={wished ? 'Remove from Wishlist' : 'Add to Wishlist'}
          aria-pressed={wished}
          onClick={() => toggleWishlist(product.id)}
          className={`pointer-events-none absolute right-5 top-5 flex h-[50px] w-[50px] items-center justify-center bg-white p-0 opacity-100 transition-opacity sm:opacity-0 sm:group-hover/thumbnail:pointer-events-auto sm:group-hover/thumbnail:opacity-100 sm:focus-visible:pointer-events-auto sm:focus-visible:opacity-100 ${
            wished ? 'text-[#e92332]' : 'text-slate-400 hover:text-[#e92332]'
          }`}
        >
          <Heart size={22} fill={wished ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <div className="flex min-h-[210px] flex-1 flex-col items-start pt-3">
        <div className="mb-1 flex flex-wrap items-baseline gap-1.5">
          <span className="font-title text-[17px] font-semibold text-[#314775]">
            {formatINR(product.price)}
          </span>
          <span className="text-[13px] text-[#2cad8c]">Incl. Tax</span>
        </div>
        <div className="mb-2 flex min-h-5 items-center gap-1.5 text-[13px] text-[#888]">
          {product.mrp > product.price && (
            <>
            <span className="line-through">{formatINR(product.mrp)}</span>
            <span className="rounded border border-[#c7c7c7] px-1 text-[11px]">
              -{discount}%
            </span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate({ area: 'storefront', page: 'product', productId: product.id })}
          className="mb-2 line-clamp-2 min-h-10 text-left text-[15px] font-bold leading-5 text-[#222] hover:text-[#34476f]"
        >
          {product.name}
        </button>
        <div className="mb-1 flex min-h-6 items-center gap-1 text-[#ffc107]" aria-label={`${product.rating ?? 0} out of 5 stars, ${product.reviewsCount ?? 0} reviews`}>
          {[0, 1, 2, 3, 4].map((star) => (
            <Star
              key={star}
              size={16}
              fill={star < rating ? 'currentColor' : '#d7d7d7'}
              stroke="none"
              aria-hidden="true"
            />
          ))}
          <span className="ml-1 text-[12px] text-[#888]">({product.reviewsCount ?? 0})</span>
        </div>
        <span className={`mb-2 flex min-h-6 items-center text-[14px] ${product.stock > 0 ? 'text-[#65bda7]' : 'text-[#f27777]'}`}>
          {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
        </span>
        {product.stock > 0 ? (
          <button
            type="button"
            aria-label={`Add ${product.name} to cart`}
            onClick={() => addToCart(product)}
            className="group/cta relative mt-auto inline-flex h-10 w-[min(100%,170px)] items-center justify-center overflow-hidden rounded-full bg-[#344875] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#25375f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#344875] focus-visible:ring-offset-2"
          >
            <span className="transition-transform duration-300 group-hover/cta:-translate-x-2 group-focus-visible/cta:-translate-x-2">
              Add To Cart
            </span>
            <ShoppingCart
              size={17}
              aria-hidden="true"
              className="absolute right-4 translate-x-6 opacity-0 transition-[transform,opacity] duration-300 group-hover/cta:translate-x-0 group-hover/cta:opacity-100 group-focus-visible/cta:translate-x-0 group-focus-visible/cta:opacity-100 motion-reduce:transition-none"
            />
          </button>
        ) : (
          <button
            type="button"
            aria-label={`Read more about ${product.name}`}
            onClick={() => navigate({ area: 'storefront', page: 'product', productId: product.id })}
            className="group/cta relative mt-auto inline-flex h-10 w-[min(100%,170px)] items-center justify-center overflow-hidden rounded-full bg-[#344875] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#25375f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#344875] focus-visible:ring-offset-2"
          >
            <span className="transition-transform duration-300 group-hover/cta:-translate-x-2 group-focus-visible/cta:-translate-x-2">
              Read More
            </span>
            <ArrowUpRight
              size={17}
              aria-hidden="true"
              className="absolute right-4 translate-x-6 opacity-0 transition-[transform,opacity] duration-300 group-hover/cta:translate-x-0 group-hover/cta:opacity-100 group-focus-visible/cta:translate-x-0 group-focus-visible/cta:opacity-100 motion-reduce:transition-none"
            />
          </button>
        )}
      </div>
    </article>
  );
}

function deviceKind(product: Product): MedicalDeviceKind {
  if (product.id.includes('ecg')) return 'ecg';
  if (product.id.includes('monitor')) return 'monitor';
  if (product.id.includes('mask')) return 'mask';
  if (product.id.includes('oxygen') || product.id.includes('everflo')) return 'concentrator';
  if (product.id.includes('nebulizer') || product.id.includes('warmer') || product.id.includes('heating')) return 'therapy';
  return 'cpap';
}

export function ProductCarousel({
  title,
  products,
  showSubtitle = false,
  onViewAll,
}: ProductCarouselProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const hasSlider = products.length > 6;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const move = (direction: -1 | 1) => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    rowRef.current?.scrollBy({
      left: direction * rowRef.current.clientWidth * 0.8,
      behavior,
    });
  };

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !hasSlider || isPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const firstCard = row.firstElementChild;
      if (!(firstCard instanceof HTMLElement)) return;

      const gap = Number.parseFloat(window.getComputedStyle(row).columnGap) || 0;
      const step = firstCard.getBoundingClientRect().width + gap;
      const maxScroll = row.scrollWidth - row.clientWidth;
      if (maxScroll <= 1) return;

      if (row.scrollLeft >= maxScroll - step / 2) {
        row.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        row.scrollBy({ left: Math.min(step, maxScroll - row.scrollLeft), behavior: 'smooth' });
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [hasSlider, isPaused, products.length]);

  return (
    <section
      ref={ref}
      data-scroll-reveal={isVisible}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} ${
        title ? 'w-full px-5 py-8 sm:px-7 lg:py-10' : 'w-full'
      }`}
    >
      {title && (
        <div className="mb-7 flex items-center gap-5">
          <h2 className="min-w-0 flex-1 text-[20px] font-bold leading-tight text-[#151515] sm:flex-none sm:whitespace-nowrap sm:text-[30px]">
            {title}
          </h2>
          <div className="hidden h-px flex-1 bg-[#dedede] sm:block" />
          <div className="ml-auto flex shrink-0 gap-2">
            {onViewAll && (
              <button
                type="button"
                onClick={onViewAll}
                className="mr-2 whitespace-nowrap text-[14px] font-semibold text-[#344875] hover:underline"
              >
                View All
              </button>
            )}
            {hasSlider && (
              <>
                <button
                  type="button"
                  aria-label={`Previous ${title} products`}
                  onClick={() => move(-1)}
                  className="rounded-full bg-[#e6e7e8] p-2 text-[#63666a] hover:bg-[#d5d7d9]"
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Next ${title} products`}
                  onClick={() => move(1)}
                  className="rounded-full bg-[#aeb2b4] p-2 text-[#263238] hover:bg-[#999fa2]"
                >
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {showSubtitle && (
        <p className="-mt-5 mb-6 text-sm text-slate-500">Genuine medical equipment with dependable support.</p>
      )}
      {hasSlider ? (
        <div
          ref={rowRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(event) => {
            const next = event.relatedTarget;
            if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
              setIsPaused(false);
            }
          }}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product, index) => (
            <div
              key={product.id}
              className="w-[78vw] min-w-[230px] shrink-0 snap-start sm:min-w-0 sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-80px)/6)]"
            >
              <StorefrontProductCard product={product} revealDelay={Math.min(index, 5) * 35} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {products.map((product, index) => (
            <StorefrontProductCard
              key={product.id}
              product={product}
              revealDelay={Math.min(index, 5) * 35}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export interface PromoItem {
  title: string;
  subtitle: string;
  brands: string;
  kind: MedicalDeviceKind;
  category: string;
  background?: string;
  benefits?: string[];
}

interface PromotionGridProps {
  title: string;
  items: PromoItem[];
}

export function PromotionGrid({ title, items }: PromotionGridProps) {
  const { navigate } = useStore();
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  return (
    <section
      ref={ref}
      data-scroll-reveal={isVisible}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} w-full px-5 py-9 sm:px-7 lg:py-12`}
    >
      <div className="mb-8 flex items-center gap-5">
        <div className="h-px flex-1 bg-[#dedede]" />
        <h2 className="text-center text-[25px] font-bold leading-tight text-[#171717] sm:text-[30px]">
          {title}
        </h2>
        <div className="h-px flex-1 bg-[#dedede]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => navigate({ area: 'storefront', page: 'catalog', category: item.category })}
            className="group relative flex aspect-auto min-h-[250px] w-full overflow-hidden rounded-[18px] p-5 text-left sm:aspect-[1.43] sm:min-h-[280px] sm:p-6"
            style={{ backgroundColor: item.background ?? '#e9f2ff' }}
          >
            <div className="relative z-10 flex w-[55%] flex-col items-start">
              <span className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[#52637b]">
                Medikart Healthcare
              </span>
              <span className="text-[24px] font-bold uppercase leading-[1.04] text-[#09295b] sm:text-[27px]">
                {item.title}
              </span>
              <span className="mt-2 text-[13px] leading-4 text-[#37485d]">
                {item.subtitle}
              </span>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#073f91] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors group-hover:bg-[#09295b]">
                More Details <ArrowRight size={12} aria-hidden="true" />
              </span>
              <span className="mt-auto pt-3 text-[10px] font-medium text-[#254466]">
                {item.brands}
              </span>
            </div>
            <div className="absolute -bottom-2 -right-7 h-[85%] w-[63%] transition-transform group-hover:scale-[1.03]">
              <MedicalDeviceIllustration kind={item.kind} className="h-full w-full drop-shadow-[0_12px_7px_rgba(29,55,77,0.13)]" />
            </div>
            <div className="absolute bottom-0 left-0 right-0 grid h-10 grid-cols-3 items-center gap-1 bg-[#164d9f] px-2 text-[8px] font-medium leading-tight text-white/95 sm:flex sm:h-9 sm:justify-center sm:gap-3 sm:px-4 sm:text-[9px]">
              <ShieldCheck className="hidden sm:block" size={13} aria-hidden="true" />
              <span className="text-center sm:text-left">Trusted brands</span>
              <span className="hidden opacity-60 sm:inline">•</span>
              <span className="text-center sm:text-left">Reliable support</span>
              <span className="hidden opacity-60 sm:inline">•</span>
              <span className="text-center sm:text-left">Pan-India delivery</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

const categories: Array<{ label: string; kind: MedicalDeviceKind; category: string; image?: string }> = [
  { label: 'Oxygen Concentrator', kind: 'concentrator', category: 'Respiratory', image: IMAGES.oxygenConcentrator },
  { label: 'BIPAP & NIV', kind: 'cpap', category: 'Respiratory', image: IMAGES.cpapAirsense },
  { label: 'CPAP Machine', kind: 'cpap', category: 'Respiratory', image: IMAGES.cpapAirsense },
  { label: 'CPAP & BIPAP Mask', kind: 'mask', category: 'Respiratory', image: IMAGES.cpapMask },
  { label: 'Nebulizer', kind: 'therapy', category: 'Homecare', image: IMAGES.nebulizer },
  { label: 'Portable Oxygen Concentrator', kind: 'concentrator', category: 'Respiratory', image: IMAGES.oxygenConcentrator },
  { label: 'ECG Machine', kind: 'ecg', category: 'Diagnostic', image: IMAGES.ecgMachine },
  { label: 'BP Machine', kind: 'monitor', category: 'Diagnostic' },
  { label: 'DVT Pump', kind: 'therapy', category: 'ICU / Critical Care' },
  { label: 'Patient Monitor', kind: 'monitor', category: 'ICU / Critical Care', image: IMAGES.patientMonitor },
  { label: 'Defibrillator & AED', kind: 'defibrillator', category: 'ICU / Critical Care' },
  { label: 'Pulse Oximeter', kind: 'monitor', category: 'Diagnostic' },
  { label: 'Heating Pad & Bed Warmer', kind: 'therapy', category: 'Homecare', image: IMAGES.bedWarmer },
  { label: 'Physiotherapy', kind: 'therapy', category: 'Homecare' },
  { label: 'Ventilators', kind: 'ecg', category: 'ICU / Critical Care' },
  { label: 'Spirometer', kind: 'monitor', category: 'Diagnostic' },
  { label: 'Cleaning Supplies', kind: 'cabinet', category: 'Homecare' },
  { label: 'Suction Machine', kind: 'concentrator', category: 'ICU / Critical Care' },
];

function PopularCategoryCard({
  category,
  index,
  onSelect,
}: {
  category: (typeof categories)[number];
  index: number;
  onSelect: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      className="group flex min-w-0 flex-col items-start text-left animate-[content-rise_420ms_ease-out_both] motion-reduce:animate-none"
    >
      <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-[20px] bg-[#f0f0f0] p-3 transition-colors duration-300 ease-out group-hover:bg-[#e8f0f8] group-focus-visible:ring-2 group-focus-visible:ring-[#344875] motion-reduce:transition-none">
        {category.image && !imageFailed ? (
          <img
            src={category.image}
            alt=""
            width={320}
            height={320}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-[68%] w-[68%] object-contain transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <MedicalDeviceIllustration
            kind={category.kind}
            className="h-[68%] w-[68%] object-contain transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
        )}
      </span>
      <span className="mt-3 text-[15px] font-semibold leading-5 text-[#17396f] transition-colors duration-200 group-hover:text-[#0b5db4]">
        {category.label}
      </span>
    </button>
  );
}

export function PopularCategories({ title = 'Popular Medical Equipment and Devices' }: { title?: string }) {
  const { navigate } = useStore();
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const rowRef = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [maxColumns, setMaxColumns] = useState(2);
  const visibleCategories = categories;
  const columnsInView = Math.min(maxColumns, Math.max(1, Math.ceil(visibleCategories.length / 2)));
  const columnGap = maxColumns >= 9 ? 40 : 16;

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const updateColumns = () => {
      setMaxColumns(row.clientWidth >= 1280 ? 9 : row.clientWidth >= 640 ? 4 : 2);
    };
    updateColumns();
    const observer = new ResizeObserver(updateColumns);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const updateOverflow = () => setHasOverflow(row.scrollWidth > row.clientWidth + 1);
    updateOverflow();
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(row);
    return () => observer.disconnect();
  }, [columnsInView, visibleCategories.length]);

  useEffect(() => {
    const row = rowRef.current;
    if (
      !row ||
      !hasOverflow ||
      isPaused ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const firstCategory = row.firstElementChild;
      if (!(firstCategory instanceof HTMLElement)) return;

      const gap = Number.parseFloat(window.getComputedStyle(row).columnGap) || 0;
      const step = firstCategory.getBoundingClientRect().width + gap;
      const maxScroll = row.scrollWidth - row.clientWidth;
      if (row.scrollLeft >= maxScroll - step / 2) {
        row.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        row.scrollBy({ left: Math.min(step, maxScroll - row.scrollLeft), behavior: 'smooth' });
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [hasOverflow, isPaused, visibleCategories.length]);

  const move = (direction: -1 | 1) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({
      left: direction * row.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      ref={ref}
      data-scroll-reveal={isVisible}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} w-full px-5 pb-8 pt-7 sm:px-7 lg:pb-10 lg:pt-12`}
    >
      <div className="mb-8 flex items-center justify-between gap-4">
        <h2 className="text-[27px] font-bold leading-tight text-[#111] sm:text-[32px]">
          {title}
        </h2>
        {hasOverflow && (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              aria-label={`Previous ${title} categories`}
              onClick={() => move(-1)}
              className="rounded-full bg-[#e6e7e8] p-2 text-[#63666a] hover:bg-[#d5d7d9]"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Next ${title} categories`}
              onClick={() => move(1)}
              className="rounded-full bg-[#aeb2b4] p-2 text-[#263238] hover:bg-[#999fa2]"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <div
        ref={rowRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={(event) => {
          const next = event.relatedTarget;
          if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
            setIsPaused(false);
          }
        }}
        style={{
          gridAutoColumns: `min(180px, calc((100% - ${columnGap * (columnsInView - 1)}px) / ${columnsInView}))`,
          gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
          columnGap: `${columnGap}px`,
          justifyContent: 'safe center',
        }}
        className="grid grid-flow-col gap-y-7 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {visibleCategories.map((category, index) => (
          <PopularCategoryCard
            key={`${category.category}-${category.label}-${category.image ?? ''}-${index}`}
            category={category}
            index={index}
            onSelect={() =>
              navigate({ area: 'storefront', page: 'catalog', category: category.category })
            }
          />
        ))}
      </div>
    </section>
  );
}
