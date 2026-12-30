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
    <div className="flex shrink-0 items-center gap-1 sm:gap-2 xl:gap-3">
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
        className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[16px] text-[#252525] transition-colors hover:bg-slate-50 hover:text-[#26395f]"
      >
        <UserRound size={21} aria-hidden="true" />
        <span className={compact ? 'hidden xl:inline' : ''}>{isAccount ? profile.name : 'Login'}</span>
      </button>
      <button
        type="button"
        aria-label={`Wishlist, ${wishlistIds.length} items`}
        onClick={() => navigate({ area: 'storefront', page: 'catalog' })}
        className="relative inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-[#252525] transition-colors hover:bg-slate-50 hover:text-[#26395f]"
      >
        <Heart size={22} aria-hidden="true" />
        <span className="min-w-4 text-center text-xs">{wishlistIds.length}</span>
      </button>
      <button
        type="button"
        aria-label={`Cart, ${itemCount} items`}
        onClick={() => setCartDrawerOpen(true)}
        className="relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[#252525] transition-colors hover:bg-slate-50 hover:text-[#26395f]"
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
