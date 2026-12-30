import { Search } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';

type ProductSearchProps = {
  autoFocus?: boolean;
};

export function ProductSearch({ autoFocus = false }: ProductSearchProps) {
  const { globalSearch, setGlobalSearch, navigate } = useStore();
  const [query, setQuery] = useState(globalSearch);

  useEffect(() => setQuery(globalSearch), [globalSearch]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGlobalSearch(query);
    navigate({ area: 'storefront', page: 'catalog' });
  };

  return (
    <form
      role="search"
      onSubmit={submitSearch}
      className="flex h-12 min-w-0 flex-1 items-center overflow-hidden rounded-full border border-[#d6dbe2] bg-white transition-colors focus-within:border-[#26395f] focus-within:ring-2 focus-within:ring-[#26395f]/10"
    >
      <input
        type="search"
        autoFocus={autoFocus}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Search products"
        placeholder="Search for products"
        className="min-w-0 flex-1 border-0 bg-transparent px-4 py-2.5 text-[14px] text-[#252525] placeholder:text-[#7b8088] focus:outline-none focus:ring-0 sm:px-5 xl:text-[16px]"
      />
      <button
        type="submit"
        aria-label="Search"
        className="mr-1 inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#26395f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1d2e50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26395f] focus-visible:ring-offset-2 sm:px-6 xl:text-base"
      >
        <Search size={17} aria-hidden="true" />
        <span className="hidden sm:inline">Search</span>
      </button>
    </form>
  );
}
