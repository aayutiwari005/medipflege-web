import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import medipflegeLogo from '../assets/medipflege-logo.png';
import { AnnouncementBar } from './AnnouncementBar';
import { CategoryButton } from './CategoryButton';
import { CategoryMegaMenu } from './CategoryMegaMenu';
import { HeaderActions } from './HeaderActions';
import { ProductSearch } from './ProductSearch';
import { SocialCurrencyBar } from './SocialCurrencyBar';

export function MainHeader() {
  const { navigate } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [topBarsVisible, setTopBarsVisible] = useState(true);
  const headerRef = useRef<HTMLElement>(null);
  const desktopCategoryAnchorRef = useRef<HTMLDivElement>(null);
  const mobileCategoryAnchorRef = useRef<HTMLDivElement>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateTopBars = () => {
      const visible = window.scrollY < 24;
      setTopBarsVisible((current) => current === visible ? current : visible);
    };
    updateTopBars();
    window.addEventListener('scroll', updateTopBars, { passive: true });
    return () => window.removeEventListener('scroll', updateTopBars);
  }, []);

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
    <header ref={headerRef} className="sticky top-0 z-40 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <div
        aria-hidden={!topBarsVisible}
        inert={!topBarsVisible}
        className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
          topBarsVisible ? 'max-h-28 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <AnnouncementBar />
        <SocialCurrencyBar />
      </div>
      <nav
        aria-label="Main navigation"
        className="relative bg-white"
      >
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
              <span className="font-headline text-[18px] font-semibold tracking-[0.04em] text-[#26395f] sm:text-[21px] xl:text-[28px]">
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

            <HeaderActions compact />
          </div>

          <div className="flex items-center gap-2 pb-3 xl:hidden">
            <div ref={mobileCategoryAnchorRef} className="relative shrink-0">
              <CategoryButton expanded={menuOpen} compact onClick={toggleMenu} />
            </div>
            <ProductSearch />
          </div>
        </div>
        <CategoryMegaMenu
          open={menuOpen}
          onClose={closeMenu}
          desktopAnchorRef={desktopCategoryAnchorRef}
          menuContainerRef={categoryMenuRef}
        />
      </nav>
    </header>
  );
}
