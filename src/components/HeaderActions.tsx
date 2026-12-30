import { Heart, Phone, ShoppingCart, UserRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface HeaderActionsProps {
  compact?: boolean;
}

export function HeaderActions({ compact = false }: HeaderActionsProps) {
  const { cart, wishlistIds, route, navigate, profile, setCartDrawerOpen } = useStore();
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const isAccount = route.area === 'storefront' && route.page === 'account';

  return (
    <div className="flex shrink-0 items-center gap-0 sm:gap-2 xl:gap-3">
      <a
        href="tel:+917669011322"
        className="hidden items-center gap-2 whitespace-nowrap rounded-md px-2 py-2 text-[16px] text-[#252525] transition-colors hover:text-[#26395f] xl:inline-flex"
      >
        <Phone size={21} aria-hidden="true" />
        <span>+91 7669011322</span>
      </a>
      <button
        type="button"
        onClick={() => navigate({ area: 'storefront', page: 'account', tab: 'orders' })}
        aria-label="Login"
        className="inline-flex h-10 w-10 items-center justify-center rounded-md px-0 text-[16px] text-[#252525] transition-colors hover:bg-slate-50 hover:text-[#26395f] sm:h-auto sm:w-auto sm:gap-1.5 sm:px-2.5 sm:py-2"
      >
        <UserRound size={21} aria-hidden="true" />
        <span className={compact ? 'hidden xl:inline' : ''}>{isAccount ? profile.name : 'Login'}</span>
      </button>
      <button
        type="button"
        aria-label={`Wishlist, ${wishlistIds.length} items`}
        onClick={() => navigate({ area: 'storefront', page: 'catalog' })}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-md px-0 text-[#252525] transition-colors hover:bg-slate-50 hover:text-[#26395f] sm:h-auto sm:w-auto sm:gap-1 sm:px-2.5 sm:py-2"
      >
        <Heart size={22} aria-hidden="true" />
        <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-0.5 text-[10px] sm:static sm:h-auto sm:min-w-4 sm:bg-transparent sm:px-0 sm:text-xs">
          {wishlistIds.length}
        </span>
      </button>
      <button
        type="button"
        aria-label={`Cart, ${itemCount} items`}
        onClick={() => setCartDrawerOpen(true)}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-md px-0 text-[#252525] transition-colors hover:bg-slate-50 hover:text-[#26395f] sm:h-auto sm:w-auto sm:gap-1.5 sm:px-2.5 sm:py-2"
      >
        <ShoppingCart size={22} aria-hidden="true" />
        <span className={compact ? 'hidden xl:inline' : ''}>Cart</span>
        <span className="absolute -right-0.5 -top-0.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#e92332] px-1 text-[10px] font-semibold leading-none text-white">
          {itemCount}
        </span>
      </button>
    </div>
  );
}
