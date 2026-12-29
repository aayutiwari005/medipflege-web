import { ChevronDown, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StorefrontProductCard } from '../components/StorefrontShowcase';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/assets';
import heroFallback from '../assets/medikart-hero.svg';
import { AdminCategory, Product } from '../types';
import { formatINR } from '../utils/format';
import { useScrollReveal } from '../hooks/useScrollReveal';

const categoryLinks = [
  'Air Purifier',
  'Baby Care',
  'Back Care Cushion',
  'Back Support',
  'Bed Warmer',
  'BIPAP & NIV',
  'BIPAP Accessories',
  'BIPAP Machines',
  'BP Machine',
  'Breast Feeding Pump',
  'Car Seat Massager',
  'CPAP Machine',
  'CPAP & BIPAP Mask',
  'Nebulizer',
  'Oxygen Concentrator',
  'Portable Oxygen Concentrator',
  'ECG Machine',
  'DVT Pump',
  'Patient Monitor',
  'Defibrillator & AED',
  'Pulse Oximeter',
  'Heating Pad & Bed Warmer',
  'Physiotherapy',
  'Ventilators',
  'Spirometer',
  'Cleaning Supplies',
  'Suction Machine',
];

const categorySearchTerms: Record<string, string[]> = {
  'Air Purifier': ['air purifier'],
  'Baby Care': ['baby'],
  'Back Care Cushion': ['back care', 'cushion'],
  'Back Support': ['back support'],
  'Bed Warmer': ['bed warmer', 'warmer'],
  'BIPAP & NIV': ['bipap', 'niv'],
  'BIPAP Accessories': ['bipap', 'mask'],
  'BIPAP Machines': ['bipap'],
  'BP Machine': ['blood pressure', 'bp machine'],
  'Breast Feeding Pump': ['breast feeding', 'breast pump'],
  'Car Seat Massager': ['car seat', 'massager'],
  'CPAP Machine': ['cpap'],
  'CPAP & BIPAP Mask': ['cpap mask', 'bipap mask'],
  'Defibrillator & AED': ['defibrillator', 'aed'],
  'Heating Pad & Bed Warmer': ['heating pad', 'bed warmer'],
  'Oxygen Concentrator': ['oxygen concentrator'],
  'Portable Oxygen Concentrator': ['portable oxygen'],
  'Patient Monitor': ['patient monitor'],
  'Pulse Oximeter': ['pulse oximeter'],
  'DVT Pump': ['dvt'],
  'ECG Machine': ['ecg'],
  'Ventilators': ['ventilator'],
  'Spirometer': ['spirometer'],
  'Cleaning Supplies': ['cleaning', 'supplies'],
  'Suction Machine': ['suction machine'],
  Nebulizer: ['nebulizer'],
};

const categoryDescriptions: Record<string, string> = {
  'Air Purifier': 'Breathe easier with air purifiers selected for cleaner, more comfortable spaces.',
  'BIPAP & NIV': 'Explore non-invasive ventilation solutions for dependable respiratory support.',
  'Bed Warmer': 'Find warming equipment designed to support comfort in clinical care.',
  'CPAP & BIPAP Mask': 'CPAP & BIPAP masks are essential components of sleep apnea therapy.',
  'CPAP Machine': 'Discover trusted CPAP devices and accessories for comfortable sleep therapy.',
  Nebulizer: 'Shop nebulizers and accessories for convenient respiratory care at home.',
  Respiratory: 'Explore trusted respiratory care equipment for home and clinical use.',
};

const categoryBannerImages: Record<string, string> = {
  'Air Purifier': IMAGES.heroRespiratory,
  'BIPAP & NIV': IMAGES.cpapAirsense,
  'Bed Warmer': IMAGES.bedWarmer,
  'CPAP & BIPAP Mask': IMAGES.cpapMask,
  'CPAP Machine': IMAGES.cpapAirsense,
  Nebulizer: IMAGES.nebulizer,
  Respiratory: IMAGES.heroRespiratory,
};

const sortOptions = [
  { value: 'featured', label: 'Most relevant' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'name-asc', label: 'Alphabetically, A-Z' },
  { value: 'name-desc', label: 'Alphabetically, Z-A' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' },
] as const;

type SortBy = (typeof sortOptions)[number]['value'];
type FacetName = 'availability' | 'price' | 'brand' | 'category';
type StockFilter = 'in' | 'out';

function matchesCategory(product: Product, category: string) {
  if (
    category.toLowerCase() === product.category.toLowerCase() ||
    category.toLowerCase() === product.adminCategory.toLowerCase()
  ) {
    return true;
  }
  const searchText = `${product.name} ${product.shortSubtitle} ${product.brand}`.toLowerCase();
  const terms = categorySearchTerms[category] ?? [category.toLowerCase()];
  return terms.some((term) => searchText.includes(term));
}

function matchesSearch(product: Product, query: string) {
  const normalizedQuery = query.trim().toLowerCase();
  return (
    !normalizedQuery ||
    product.name.toLowerCase().includes(normalizedQuery) ||
    product.sku.toLowerCase().includes(normalizedQuery) ||
    product.brand.toLowerCase().includes(normalizedQuery)
  );
}

function flattenCategories(categories: AdminCategory[]): AdminCategory[] {
  return categories.flatMap((category) => [
    ...(category.enabled ? [category] : []),
    ...flattenCategories(category.children ?? []),
  ]);
}

interface CatalogPageProps {
  initialCategory?: string;
}

export function CatalogPage({ initialCategory }: CatalogPageProps) {
  const { products, globalSearch, setGlobalSearch, navigate, categoryContent } = useStore();
  const { ref: resultsRef, isVisible: resultsVisible } = useScrollReveal<HTMLElement>();
  const categoryTrackRef = useRef<HTMLDivElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [draftBrands, setDraftBrands] = useState<string[]>([]);
  const [selectedProductCategories, setSelectedProductCategories] = useState<string[]>([]);
  const [draftProductCategories, setDraftProductCategories] = useState<string[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState<StockFilter[]>([]);
  const [draftAvailability, setDraftAvailability] = useState<StockFilter[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openFacet, setOpenFacet] = useState<FacetName | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const managedCategories = useMemo(() => flattenCategories(categoryContent), [categoryContent]);
  const availableCategoryLinks = useMemo(
    () => [...new Set([...categoryLinks, ...managedCategories.map((category) => category.name)])],
    [managedCategories],
  );

  const categoryBase = useMemo(
    () =>
      products.filter(
        (product) =>
          matchesSearch(product, globalSearch) &&
          (!initialCategory || matchesCategory(product, initialCategory)),
      ),
    [products, globalSearch, initialCategory],
  );
  const priceMaximum = Math.max(1, ...categoryBase.map((product) => product.price));
  const [priceRange, setPriceRange] = useState<[number, number]>(() => [
    0,
    Math.max(1, ...products.map((product) => product.price)),
  ]);
  const [draftPriceRange, setDraftPriceRange] = useState<[number, number]>(priceRange);

  useEffect(() => {
    setSelectedBrands([]);
    setDraftBrands([]);
    setSelectedProductCategories([]);
    setDraftProductCategories([]);
    setSelectedAvailability([]);
    setDraftAvailability([]);
    setPriceRange([0, priceMaximum]);
    setDraftPriceRange([0, priceMaximum]);
    setSortBy('featured');
    setPage(1);
  }, [initialCategory, priceMaximum]);

  useEffect(() => {
    setPage(1);
  }, [globalSearch, selectedBrands, selectedProductCategories, selectedAvailability, priceRange, sortBy]);

  useEffect(() => {
    if (!sortOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !sortMenuRef.current?.contains(event.target)) {
        setSortOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSortOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [sortOpen]);

  const categoryCounts = useMemo(
    () =>
      availableCategoryLinks
        .map((category) => ({
          label: category,
          count: products.filter((product) => matchesCategory(product, category)).length,
        }))
        .filter((category) =>
          category.count > 0 ||
          category.label === initialCategory ||
          managedCategories.some((managed) => managed.name === category.label),
        ),
    [products, initialCategory, availableCategoryLinks, managedCategories],
  );

  const brandOptions = useMemo(
    () =>
      [...new Set(categoryBase.map((product) => product.brand))]
        .sort((a, b) => a.localeCompare(b))
        .map((brand) => ({
          label: brand,
          count: categoryBase.filter((product) => product.brand === brand).length,
        })),
    [categoryBase],
  );

  const productCategoryOptions = useMemo(
    () => {
      if (initialCategory) {
        return [{
          label: initialCategory === 'Nebulizer' ? 'Nebulizers' : initialCategory,
          value: initialCategory,
          count: categoryBase.length,
        }];
      }

      return [...new Set(categoryBase.map((product) => product.adminCategory))]
        .sort((a, b) => a.localeCompare(b))
        .map((category) => ({
          label: category,
          value: category,
          count: categoryBase.filter((product) => product.adminCategory === category).length,
        }));
    },
    [categoryBase, initialCategory],
  );

  const availabilityCounts = useMemo(
    () => ({
      inStock: categoryBase.filter((product) => product.stock > 0).length,
      outOfStock: categoryBase.filter((product) => product.stock <= 0).length,
    }),
    [categoryBase],
  );

  const filteredProducts = useMemo(() => {
    const filtered = categoryBase.filter((product) => {
      if (selectedBrands.length > 0 && !selectedBrands.includes(product.brand)) return false;
      if (
        selectedProductCategories.length > 0 &&
        !selectedProductCategories.some((category) => matchesCategory(product, category))
      ) {
        return false;
      }
      if (selectedAvailability.length === 1) {
        const matchesStock = selectedAvailability[0] === 'in'
          ? product.stock > 0
          : product.stock <= 0;
        if (!matchesStock) return false;
      }
      return product.price >= priceRange[0] && product.price <= priceRange[1];
    });

    if (sortBy === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sortBy === 'name-asc') return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'name-desc') return [...filtered].sort((a, b) => b.name.localeCompare(a.name));
    if (sortBy === 'best-selling') {
      return [...filtered].sort(
        (a, b) =>
          (b.reviewsCount ?? 0) - (a.reviewsCount ?? 0) ||
          (b.rating ?? 0) - (a.rating ?? 0),
      );
    }
    return filtered;
  }, [
    categoryBase,
    selectedBrands,
    selectedProductCategories,
    selectedAvailability,
    priceRange,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeCategory = initialCategory ?? 'Medical Equipment';
  const managedCategory = managedCategories.find((category) => category.name.toLowerCase() === activeCategory.toLowerCase());
  const bannerDescription =
    managedCategory?.description ||
    categoryDescriptions[activeCategory] ||
    `Explore trusted ${activeCategory.toLowerCase()} products selected for your care needs.`;
  const bannerImage =
    managedCategory?.image ||
    categoryBannerImages[activeCategory] ||
    categoryBase[0]?.gallery?.[0] ||
    categoryBase[0]?.img ||
    IMAGES.heroRespiratory;

  const selectCategory = (category: string) => {
    setGlobalSearch('');
    setSelectedBrands([]);
    setDraftBrands([]);
    setSelectedProductCategories([]);
    setDraftProductCategories([]);
    setSelectedAvailability([]);
    setDraftAvailability([]);
    const categoryPriceMaximum = Math.max(
      1,
      ...products
        .filter((product) => matchesCategory(product, category))
        .map((product) => product.price),
    );
    setPriceRange([0, categoryPriceMaximum]);
    setDraftPriceRange([0, categoryPriceMaximum]);
    setSortBy('featured');
    setPage(1);
    setOpenFacet(null);
    setSortOpen(false);
    navigate({ area: 'storefront', page: 'catalog', category });
  };

  const resetFilters = () => {
    setGlobalSearch('');
    setSelectedBrands([]);
    setDraftBrands([]);
    setSelectedProductCategories([]);
    setDraftProductCategories([]);
    setSelectedAvailability([]);
    setDraftAvailability([]);
    setPriceRange([0, priceMaximum]);
    setDraftPriceRange([0, priceMaximum]);
    setSortBy('featured');
    setPage(1);
    setOpenFacet(null);
    setSortOpen(false);
    navigate({ area: 'storefront', page: 'catalog' });
  };

  const changePriceMinimum = (value: number) => {
    setDraftPriceRange(([, currentMaximum]) => [
      Math.max(0, Math.min(value, currentMaximum)),
      currentMaximum,
    ]);
  };

  const changePriceMaximum = (value: number) => {
    setDraftPriceRange(([currentMinimum]) => [
      currentMinimum,
      Math.min(priceMaximum, Math.max(value, currentMinimum)),
    ]);
  };

  const applyPriceFilter = () => {
    setPriceRange(draftPriceRange);
    setPage(1);
    setOpenFacet(null);
  };

  const minimumPricePercentage = (draftPriceRange[0] / priceMaximum) * 100;
  const maximumPricePercentage = (draftPriceRange[1] / priceMaximum) * 100;

  const renderPriceControls = (idPrefix: string, compact = false, showApplyButton = true) =>
    compact ? (
      <div className="w-full space-y-3">
        <input
          id={`${idPrefix}-minimum`}
          type="number"
          aria-label="Minimum product price"
          min={0}
          max={priceMaximum}
          step={1}
          placeholder="Min Price"
          value={draftPriceRange[0] === 0 ? '' : draftPriceRange[0]}
          onChange={(event) =>
            changePriceMinimum(event.target.value === '' ? 0 : Number(event.target.value))
          }
          className="h-[60px] w-full rounded-[15px] border border-[#dedede] bg-white px-4 text-[15px] text-[#333] outline-none placeholder:text-[#888] focus:border-[#f4511e]"
        />
        <input
          id={`${idPrefix}-maximum`}
          type="number"
          aria-label="Maximum product price"
          min={0}
          max={priceMaximum}
          step={1}
          placeholder="Max Price"
          value={draftPriceRange[1] >= priceMaximum ? '' : draftPriceRange[1]}
          onChange={(event) =>
            changePriceMaximum(
              event.target.value === '' ? priceMaximum : Number(event.target.value),
            )
          }
          className="h-[60px] w-full rounded-[15px] border border-[#dedede] bg-white px-4 text-[15px] text-[#333] outline-none placeholder:text-[#888] focus:border-[#f4511e]"
        />
      </div>
    ) : (
      <div className="max-w-[310px] space-y-3">
        <div className="catalog-price-range" aria-label="Select a price range">
          <span className="catalog-price-range__track" />
          <span
            className="catalog-price-range__selection"
            style={{
              left: `${minimumPricePercentage}%`,
              right: `${100 - maximumPricePercentage}%`,
            }}
          />
          <input
            id={`${idPrefix}-minimum`}
            type="range"
            aria-label="Minimum product price"
            min={0}
            max={priceMaximum}
            step={1}
            value={draftPriceRange[0]}
            onChange={(event) => changePriceMinimum(Number(event.target.value))}
            className="catalog-price-range__input catalog-price-range__input--minimum"
          />
          <input
            id={`${idPrefix}-maximum`}
            type="range"
            aria-label="Maximum product price"
            min={0}
            max={priceMaximum}
            step={1}
            value={draftPriceRange[1]}
            onChange={(event) => changePriceMaximum(Number(event.target.value))}
            className="catalog-price-range__input catalog-price-range__input--maximum"
          />
        </div>
        <p className="text-[13px] text-[#333]">
          Price: <strong>{formatINR(draftPriceRange[0])} — {formatINR(draftPriceRange[1])}</strong>
        </p>
        {showApplyButton && (
          <button
            type="button"
            onClick={applyPriceFilter}
            className="rounded border border-[#333] px-6 py-2 text-[12px] font-semibold tracking-wide text-[#222] transition-colors hover:bg-[#344875] hover:text-white"
          >
            FILTER
          </button>
        )}
      </div>
    );

  const renderAvailabilityOptions = (idPrefix: string, staged = false) => (
    <div className="space-y-2">
      {([
        ['in', `In Stock (${availabilityCounts.inStock})`],
        ['out', `Out Of Stock (${availabilityCounts.outOfStock})`],
      ] as const).map(([value, label]) => (
        <label key={value} className="flex cursor-pointer items-center gap-2 text-[14px] text-[#414141]">
          <input
            id={`${idPrefix}-${value}`}
            type="checkbox"
            checked={(staged ? draftAvailability : selectedAvailability).includes(value)}
            onChange={() => {
              const selected = staged ? draftAvailability : selectedAvailability;
              const next = selected.includes(value)
                ? selected.filter((item) => item !== value)
                : [...selected, value];
              if (staged) {
                setDraftAvailability(next);
              } else {
                setSelectedAvailability(next);
                setDraftAvailability(next);
                setPage(1);
              }
            }}
            className={`h-[18px] w-[18px] ${
              staged ? 'accent-[#f4511e]' : 'accent-[#344875]'
            }`}
          />
          {label}
        </label>
      ))}
    </div>
  );

  const renderBrandOptions = (idPrefix: string, staged = false) => (
    <div className="max-h-56 space-y-2 overflow-y-auto pr-2">
      {brandOptions.map(({ label, count }) => (
        <label key={label} className="flex cursor-pointer items-center gap-2 text-[14px] text-[#414141]">
          <input
            id={`${idPrefix}-${label}`}
            type="checkbox"
            checked={(staged ? draftBrands : selectedBrands).includes(label)}
            onChange={() => {
              const selected = staged ? draftBrands : selectedBrands;
              const next = selected.includes(label)
                ? selected.filter((item) => item !== label)
                : [...selected, label];
              if (staged) {
                setDraftBrands(next);
              } else {
                setSelectedBrands(next);
                setDraftBrands(next);
                setPage(1);
              }
            }}
            className={`h-[18px] w-[18px] ${
              staged ? 'accent-[#f4511e]' : 'accent-[#344875]'
            }`}
          />
          <span>{label} ({count})</span>
        </label>
      ))}
    </div>
  );

  const renderProductCategoryOptions = (idPrefix: string, staged = false) => (
    <div className="max-h-56 space-y-2 overflow-y-auto pr-2">
      {productCategoryOptions.map(({ label, value, count }) => (
        <label
          key={label}
          className={`flex cursor-pointer items-center text-[#414141] ${
            staged ? 'min-h-9 gap-3 text-[15px]' : 'gap-2 text-[14px]'
          }`}
        >
          <input
            id={`${idPrefix}-${label}`}
            type="checkbox"
            checked={(staged ? draftProductCategories : selectedProductCategories).includes(value)}
            onChange={() => {
              const selected = staged ? draftProductCategories : selectedProductCategories;
              const next = selected.includes(value)
                ? selected.filter((item) => item !== value)
                : [...selected, value];
              if (staged) {
                setDraftProductCategories(next);
              } else {
                setSelectedProductCategories(next);
                setDraftProductCategories(next);
                setPage(1);
              }
            }}
            className={`shrink-0 ${
              staged ? 'h-5 w-5 accent-[#f4511e]' : 'h-[18px] w-[18px] accent-[#344875]'
            }`}
          />
          <span>{label} ({count})</span>
        </label>
      ))}
    </div>
  );

  const facetButtonClass =
    'inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#dedede] bg-white px-5 text-[15px] text-[#222] transition-colors hover:border-[#344875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#344875]';

  const applyFacet = (name: FacetName) => {
    if (name === 'availability') setSelectedAvailability(draftAvailability);
    if (name === 'price') setPriceRange(draftPriceRange);
    if (name === 'brand') setSelectedBrands(draftBrands);
    if (name === 'category') setSelectedProductCategories(draftProductCategories);
    setPage(1);
    setOpenFacet(null);
  };

  const renderFacet = (name: FacetName, label: string, content: ReactNode) => {
    const isOpen = openFacet === name;
    return (
      <div key={name} className="relative">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`catalog-facet-${name}`}
          onClick={() => {
            if (!isOpen && name === 'availability') setDraftAvailability(selectedAvailability);
            if (!isOpen && name === 'price') setDraftPriceRange(priceRange);
            if (!isOpen && name === 'brand') setDraftBrands(selectedBrands);
            if (!isOpen && name === 'category') {
              setDraftProductCategories(selectedProductCategories);
            }
            setOpenFacet(isOpen ? null : name);
          }}
          className={facetButtonClass}
          style={isOpen ? { borderColor: '#f4511e' } : undefined}
        >
          {label}
          <ChevronDown
            size={16}
            className={`transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {isOpen && (
          <div
            id={`catalog-facet-${name}`}
            className="catalog-facet-popover absolute left-0 top-full z-30 mt-4 max-h-[min(60vh,420px)] w-[312px] max-w-[calc(100vw-32px)] rounded-[18px] border border-[#e7e7e7] bg-white p-5 shadow-[0_12px_30px_rgba(0,0,0,0.12)]"
            role="group"
            aria-label={`${label} filters`}
          >
            {content}
            <button
              type="button"
              onClick={() => applyFacet(name)}
              className="mt-4 h-[52px] w-full rounded-[16px] bg-[#f4511e] px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#e84918] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4511e] focus-visible:ring-offset-2"
            >
              Apply Filter
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="w-full flex-1 bg-white">
      <h1 className="sr-only">{activeCategory} products</h1>
      <nav
        aria-label="Browse product categories"
        className="relative border-y border-[#ededed] bg-white"
      >
        <button
          type="button"
          aria-label="Scroll categories left"
          onClick={() =>
            categoryTrackRef.current?.scrollBy({
              left: -360,
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            })
          }
          className="absolute left-0 top-0 z-10 flex h-full w-9 items-center justify-center bg-white/95 text-[#555] hover:text-[#344875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#344875]"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div
          ref={categoryTrackRef}
          className="catalog-category-track mx-auto flex max-w-[1880px] items-center gap-1 overflow-x-auto scroll-smooth px-9"
        >
          {availableCategoryLinks.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => selectCategory(label)}
              aria-current={initialCategory === label ? 'page' : undefined}
              className={`shrink-0 whitespace-nowrap px-4 py-[14px] text-[14px] transition-colors hover:text-[#344875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#344875] ${
                initialCategory === label
                  ? 'font-semibold text-[#344875]'
                  : 'text-[#444]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Scroll categories right"
          onClick={() =>
            categoryTrackRef.current?.scrollBy({
              left: 360,
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            })
          }
          className="absolute right-0 top-0 z-10 flex h-full w-9 items-center justify-center bg-white/95 text-[#555] hover:text-[#344875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#344875]"
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </nav>

      <section
        aria-label={`${activeCategory} category banner`}
        className="relative isolate flex h-[210px] w-full items-center justify-center overflow-hidden bg-[#7bb3d7] sm:h-[250px] lg:h-[305px]"
      >
        <img
          src={bannerImage}
          alt=""
          width={1920}
          height={400}
          fetchPriority="low"
          onError={(event) => {
            if (event.currentTarget.dataset.fallbackApplied !== 'true') {
              event.currentTarget.dataset.fallbackApplied = 'true';
              event.currentTarget.src = heroFallback;
            }
          }}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-[#4b8fbd]/65" aria-hidden="true" />
        <div className="mx-auto max-w-[760px] px-5 text-center text-white">
          <h2 className="text-[30px] font-semibold leading-tight sm:text-[38px] lg:text-[42px]">
            {activeCategory}
          </h2>
          <p className="mt-2 line-clamp-2 text-[14px] leading-6 text-white/95 sm:text-[16px]">
            {bannerDescription}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1880px] px-4 sm:px-7">
        <div className="flex min-h-[78px] items-center justify-between gap-4 border-b border-[#ededed]">
          <button
            type="button"
            aria-expanded={filtersOpen || window.matchMedia('(min-width: 1024px)').matches}
            aria-controls="catalog-sidebar"
            onClick={() => {
              if (window.matchMedia('(min-width: 1024px)').matches) {
                document.getElementById('catalog-sidebar')?.scrollIntoView({
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                  block: 'start',
                });
                return;
              }
              setFiltersOpen((open) => !open);
            }}
            className="inline-flex items-center gap-2 py-3 text-[15px] text-[#333] hover:text-[#344875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#344875]"
          >
            <Filter size={18} aria-hidden="true" />
            Filter
          </button>
          <div ref={sortMenuRef} className="relative">
            <button
              type="button"
              aria-label="Sort products"
              aria-haspopup="menu"
              aria-expanded={sortOpen}
              aria-controls="catalog-sort-options"
              onClick={() => setSortOpen((open) => !open)}
              className="inline-flex h-[46px] min-w-[208px] items-center justify-between gap-6 rounded-full border border-[#dedede] bg-white px-5 text-left text-[14px] text-[#333] transition-colors hover:border-[#c9c9c9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#344875]"
            >
              {sortOptions.find((option) => option.value === sortBy)?.label}
              <ChevronDown
                size={16}
                aria-hidden="true"
                className={`transition-transform duration-150 ${sortOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {sortOpen && (
              <div
                id="catalog-sort-options"
                role="menu"
                aria-label="Sort products"
                className="catalog-sort-menu absolute right-0 top-full z-40 mt-3 w-[272px] max-w-[calc(100vw-32px)] rounded-[4px] border border-[#ededed] bg-white py-2 shadow-[0_12px_30px_rgba(0,0,0,0.12)]"
              >
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={sortBy === option.value}
                    onClick={() => {
                      setSortBy(option.value);
                      setSortOpen(false);
                    }}
                    className={`block min-h-[44px] w-full px-4 text-left text-[14px] transition-colors hover:bg-[#f4f4f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#344875] ${
                      sortBy === option.value
                        ? 'bg-[#f0f1f5] font-medium text-[#52658d]'
                        : 'text-[#444]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-7 py-5 lg:grid-cols-4 lg:gap-8">
          <aside
            id="catalog-sidebar"
            aria-label="Catalog filters"
            className={`space-y-8 lg:col-span-1 ${filtersOpen ? 'block' : 'hidden'} lg:block`}
          >
            <section aria-labelledby="product-categories-heading">
              <h2
                id="product-categories-heading"
                className="mb-4 w-fit border-b border-[#344875] pb-1 text-[18px] font-medium text-[#4c5a5a]"
              >
                Product Categories
              </h2>
              <ul className="max-h-[280px] space-y-2 overflow-y-auto border-r-[4px] border-[#f1f1f1] pr-3">
                {categoryCounts.map(({ label, count }) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => selectCategory(label)}
                      aria-current={initialCategory === label ? 'page' : undefined}
                      className={`flex w-full items-center gap-2 py-1 text-left text-[14px] transition-colors hover:text-[#344875] ${
                        initialCategory === label ? 'font-semibold text-[#344875]' : 'text-[#39434a]'
                      }`}
                    >
                      <span aria-hidden="true">+</span>
                      <span className="min-w-0 flex-1">{label} ({count})</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="availability-heading">
              <h2
                id="availability-heading"
                className="mb-4 w-fit border-b border-[#344875] pb-1 text-[18px] font-medium text-[#4c5a5a]"
              >
                Availability
              </h2>
              {renderAvailabilityOptions('sidebar-availability')}
            </section>

            <section aria-labelledby="price-heading">
              <h2
                id="price-heading"
                className="mb-4 w-fit border-b border-[#344875] pb-1 text-[18px] font-medium text-[#4c5a5a]"
              >
                Price
              </h2>
              {renderPriceControls('sidebar-price')}
            </section>

            <section aria-labelledby="brand-heading">
              <h2
                id="brand-heading"
                className="mb-4 w-fit border-b border-[#344875] pb-1 text-[18px] font-medium text-[#4c5a5a]"
              >
                Brand
              </h2>
              {renderBrandOptions('sidebar-brand')}
            </section>

            <section aria-labelledby="category-heading">
              <h2
                id="category-heading"
                className="mb-4 w-fit border-b border-[#344875] pb-1 text-[18px] font-medium text-[#4c5a5a]"
              >
                Category
              </h2>
              {renderProductCategoryOptions('sidebar-category')}
            </section>

            <button
              type="button"
              onClick={resetFilters}
              className="text-[14px] font-medium text-[#344875] hover:underline"
            >
              Clear all filters
            </button>
          </aside>

          <section
            ref={resultsRef}
            data-scroll-reveal={resultsVisible}
            aria-label="Product results"
            className={`scroll-reveal ${resultsVisible ? 'is-visible' : ''} min-w-0 lg:col-span-3`}
          >
            <div className="mb-7 flex flex-wrap items-center gap-3">
              {renderFacet(
                'availability',
                'Availability',
                renderAvailabilityOptions('toolbar-availability', true),
              )}
              {renderFacet(
                'price',
                'Price',
                renderPriceControls('toolbar-price', true, false),
              )}
              {renderFacet('brand', 'Brand', renderBrandOptions('toolbar-brand', true))}
              {renderFacet(
                'category',
                'Category',
                renderProductCategoryOptions('toolbar-category', true),
              )}
            </div>

            {pageItems.length === 0 ? (
              <div className="py-14 text-center">
                <p className="text-[16px] text-[#666]">
                  No medical equipment matches the selected filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 text-[14px] font-semibold text-[#344875] hover:underline"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
                {pageItems.map((product, index) => (
                  <StorefrontProductCard
                    key={product.id}
                    product={product}
                    revealDelay={Math.min(index, 5) * 35}
                  />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav
                aria-label="Catalog pagination"
                className="mt-8 flex items-center justify-center gap-4 border-t border-[#dedede] pb-36 pt-6 sm:pb-40"
              >
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  className="text-[14px] text-[#344875] hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-current={currentPage === number ? 'page' : undefined}
                    onClick={() => setPage(number)}
                    className={`min-w-6 text-[14px] ${
                      currentPage === number ? 'font-semibold text-[#e5232e]' : 'text-[#333]'
                    }`}
                  >
                    {number}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                  className="text-[14px] text-[#344875] hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
