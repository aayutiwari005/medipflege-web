import { Grid2X2, Heart, Search, ShoppingCart, UserRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';

type MobileBottomNavProps = {
  onSearchClick: () => void;
  searchOpen: boolean;
};

export function MobileBottomNav({ onSearchClick, searchOpen }: MobileBottomNavProps) {
  const { cart, wishlistIds, route, navigate, setCartDrawerOpen } = useStore();
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e7e7e7] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)] xl:hidden"
    >
      <div className="mx-auto grid h-16 max-w-[640px] grid-cols-5">
        <button
          type="button"
          onClick={() => navigate({ area: 'storefront', page: 'catalog' })}
          aria-current={route.page === 'catalog' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-1 text-[12px] font-medium leading-none ${
            route.page === 'catalog' ? 'text-[#26395f]' : 'text-[#3f3f3f]'
          }`}
        >
          <Grid2X2 size={22} strokeWidth={1.8} aria-hidden="true" />
          <span>Shop</span>
        </button>
        <button
          type="button"
          onClick={() => navigate({ area: 'storefront', page: 'catalog' })}
          aria-label={`Wishlist, ${wishlistIds.length} items`}
          className="flex flex-col items-center justify-center gap-1 text-[12px] font-medium leading-none text-[#3f3f3f]"
        >
          <span className="relative">
            <Heart size={22} strokeWidth={1.8} aria-hidden="true" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111] px-1 text-[10px] text-white">
                {wishlistIds.length}
              </span>
            )}
          </span>
          <span>Wishlist</span>
        </button>
        <button
          type="button"
          onClick={() => setCartDrawerOpen(true)}
          aria-label={`Cart, ${itemCount} items`}
          className="flex flex-col items-center justify-center gap-1 text-[12px] font-medium leading-none text-[#3f3f3f]"
        >
          <span className="relative">
            <ShoppingCart size={22} strokeWidth={1.8} aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111] px-1 text-[10px] text-white">
                {itemCount}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>
        <button
          type="button"
          onClick={() => navigate({ area: 'storefront', page: 'account', tab: 'orders' })}
          aria-current={route.page === 'account' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-1 text-[12px] font-medium leading-none ${
            route.page === 'account' ? 'text-[#26395f]' : 'text-[#3f3f3f]'
          }`}
        >
          <UserRound size={22} strokeWidth={1.8} aria-hidden="true" />
          <span>Account</span>
        </button>
        <button
          type="button"
          onClick={onSearchClick}
          aria-label="Search"
          aria-expanded={searchOpen}
          className={`flex flex-col items-center justify-center gap-1 text-[12px] font-medium leading-none ${
            searchOpen ? 'text-[#26395f]' : 'text-[#3f3f3f]'
          }`}
        >
          <Search size={22} strokeWidth={1.8} aria-hidden="true" />
          <span>Search</span>
        </button>
      </div>
    </nav>
  );
}
