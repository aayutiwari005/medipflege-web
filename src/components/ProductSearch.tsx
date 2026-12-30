import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { formatINR } from '../utils/format';
import { matchesProductSearch } from '../utils/productSearch';
import { SmartImage } from './SmartImage';

type ProductSearchProps = {
  autoFocus?: boolean;
};

export function ProductSearch({ autoFocus = false }: ProductSearchProps) {
  const { globalSearch, setGlobalSearch, navigate, products } = useStore();
  const [query, setQuery] = useState(globalSearch);
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuery(globalSearch), [globalSearch]);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) setIsFocused(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, []);

  const suggestions = useMemo(
    () =>
      products
        .filter((product) => product.published !== false && matchesProductSearch(product, query))
        .slice(0, 5),
    [products, query],
  );
  const showSuggestions = isFocused && Boolean(query.trim());

  const openCatalogSearch = () => {
    setGlobalSearch(query);
    setIsFocused(false);
    navigate({ area: 'storefront', page: 'catalog' });
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    openCatalogSearch();
  };

  return (
    <div ref={searchRef} className="relative min-w-0 flex-1">
      <form
        role="search"
        onSubmit={submitSearch}
        className="flex h-[52px] min-w-0 items-center overflow-hidden rounded-full border border-transparent bg-[#f7f7f7] transition-colors focus-within:border-[#d6dbe2] focus-within:ring-2 focus-within:ring-[#26395f]/10"
      >
        <input
          type="search"
          autoFocus={autoFocus}
          value={query}
          onFocus={() => setIsFocused(true)}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setIsFocused(false);
          }}
          aria-label="Search products"
          placeholder="Search for products"
          className="min-w-0 flex-1 border-0 bg-transparent px-5 py-2.5 text-[14px] text-[#252525] placeholder:text-[#7b8088] focus:outline-none focus:ring-0 sm:px-6 xl:text-[16px]"
        />
        <button
          type="submit"
          aria-label="Search"
          className="mr-1 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#344875] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#25375f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26395f] focus-visible:ring-offset-2 md:w-[162px] md:px-6"
        >
          <Search className="md:hidden" size={17} aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </form>

      {showSuggestions && (
        <div
          role="region"
          aria-label="Search suggestions"
          className="absolute left-0 top-full z-50 mt-2 w-[calc(100vw-48px)] overflow-hidden rounded-sm bg-white shadow-[0_12px_30px_rgba(0,0,0,0.18)] sm:w-[min(760px,calc(100vw-32px))]"
        >
          <ul className="max-h-[min(64vh,560px)] overflow-y-auto">
            {suggestions.length ? (
              suggestions.map((product) => (
                <li key={product.id}>
                  <SuggestionRow
                    product={product}
                    onSelect={() => {
                      setIsFocused(false);
                      navigate({ area: 'storefront', page: 'product', productId: product.id });
                    }}
                  />
                </li>
              ))
            ) : (
              <li className="px-6 py-7 text-sm text-[#686868]">No matching products found.</li>
            )}
          </ul>
          <button
            type="button"
            onClick={openCatalogSearch}
            className="flex w-full items-center gap-2 border-t border-[#e8e8e8] px-6 py-4 text-left text-[15px] font-semibold text-[#252525] transition-colors hover:bg-[#f8f8f8]"
          >
            <span>Search for &ldquo;{query.trim()}&rdquo;</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function SuggestionRow({ product, onSelect }: { product: Product; onSelect: () => void }) {
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  return (
    <button
      type="button"
      aria-label={`${product.name}, ${formatINR(product.price)}`}
      onClick={onSelect}
      className="flex w-full items-center gap-4 border-b border-[#eeeeee] px-5 py-3 text-left transition-colors hover:bg-[#fafafa] sm:gap-6 sm:px-6"
    >
      <SmartImage
        src={product.img}
        alt={product.name}
        className="h-[72px] w-[72px] shrink-0 object-contain sm:h-20 sm:w-20"
      />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-[14px] font-medium leading-5 text-[#292929] sm:text-[16px]">
          {product.name}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="whitespace-nowrap text-[14px] font-medium text-[#ee3030] sm:text-[16px]">
            {formatINR(product.price)}
          </span>
          <span className="whitespace-nowrap text-[13px] text-[#2cad8c] sm:text-[15px]">Incl. Tax</span>
          {discount > 0 && (
            <>
              <span className="whitespace-nowrap text-[12px] text-[#555] line-through sm:text-[14px]">
                {formatINR(product.mrp)}
              </span>
              <span className="rounded border border-[#bcbcbc] px-1 text-[11px] text-[#777]">
                -{discount}%
              </span>
              <span className="rounded-sm bg-[#f28b50] px-1.5 py-0.5 text-[11px] font-medium text-white">
                -{discount}%
              </span>
            </>
          )}
        </span>
      </span>
    </button>
  );
}
