import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import medipflegeLogo from '../assets/medipflege-logo.png';
import { AnnouncementBar } from './AnnouncementBar';
import { CategoryButton } from './CategoryButton';
import { CategoryMegaMenu } from './CategoryMegaMenu';
import { HeaderActions } from './HeaderActions';
import { ProductSearch } from './ProductSearch';
import { SocialCurrencyBar } from './SocialCurrencyBar';
import { MobileBottomNav } from './MobileBottomNav';

export function MainHeader() {
  const { navigate } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const desktopCategoryAnchorRef = useRef<HTMLDivElement>(null);
  const mobileCategoryAnchorRef = useRef<HTMLDivElement>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        desktopCategoryAnchorRef.current?.contains(target) ||
        mobileCategoryAnchorRef.current?.contains(target) ||
        categoryMenuRef.current?.contains(target)
      ) return;
      setMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const toggleMenu = () => {
    if (window.matchMedia('(min-width: 1280px)').matches) {
      setMenuOpen(true);
      return;
    }
    setMobileSearchOpen(false);
    setMenuOpen((value) => !value);
  };
  const closeMenu = () => {
    setMenuOpen(false);
  };
  const openMenuOnHover = () => {
    if (window.matchMedia('(min-width: 1280px)').matches) {
      setMenuOpen(true);
    }
  };
  return (
    <>
      <div>
        <AnnouncementBar />
        <SocialCurrencyBar />
      </div>
      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <nav aria-label="Main navigation" className="relative bg-white">
          <div className="mx-auto max-w-[1920px] px-[18px]">
            <div className="flex min-h-[88px] items-center justify-between gap-3 py-3 xl:gap-5">
              <button
                type="button"
                onClick={() => navigate({ area: 'storefront', page: 'home' })}
                aria-label="Medipflege home"
                className="flex shrink-0 items-center gap-2.5 text-left"
              >
                <img
                  src={medipflegeLogo}
                  alt=""
                  width={56}
                  height={56}
                  loading="eager"
                  decoding="async"
                  className="h-11 w-11 shrink-0 object-contain xl:h-14 xl:w-14"
                />
                <span className="hidden font-headline text-[18px] font-semibold tracking-[0.04em] text-[#26395f] min-[480px]:inline sm:text-[21px] xl:text-[28px]">
                  MEDIPFLEGE
                </span>
              </button>

              <div className="hidden min-w-0 flex-1 items-center gap-4 xl:flex">
                <div
                  ref={desktopCategoryAnchorRef}
                  className="relative"
                  onMouseEnter={openMenuOnHover}
                >
                  <CategoryButton expanded={menuOpen} onClick={toggleMenu} />
                </div>
                <ProductSearch />
              </div>

              <div className="hidden xl:block">
                <HeaderActions compact />
              </div>

              <div ref={mobileCategoryAnchorRef} className="relative shrink-0 xl:hidden">
                <CategoryButton expanded={menuOpen} compact onClick={toggleMenu} />
              </div>
            </div>

            {mobileSearchOpen && (
              <div className="flex items-center gap-2 pb-3 xl:hidden">
                <ProductSearch autoFocus />
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setMobileSearchOpen(false)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#333] hover:bg-slate-100"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          <CategoryMegaMenu
            open={menuOpen}
            onClose={closeMenu}
            desktopAnchorRef={desktopCategoryAnchorRef}
            menuContainerRef={categoryMenuRef}
          />
        </nav>
      </header>
      <MobileBottomNav
        searchOpen={mobileSearchOpen}
        onSearchClick={() => {
          setMenuOpen(false);
          setMobileSearchOpen((isOpen) => !isOpen);
        }}
      />
    </>
  );
}
