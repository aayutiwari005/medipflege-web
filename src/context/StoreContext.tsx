import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppRoute,
  BlogArticle,
  CartItem,
  Coupon,
  CreateOrderPayload,
  AdminCategory,
  HomepageContent,
  CustomerProfile,
  FulfillmentStatus,
  Order,
  PaymentTransaction,
  Product,
  SavedAddress,
  SeoSettings,
} from '../types';
import {
  SEED_ADDRESSES,
  SEED_BLOGS,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROFILE,
  SEED_TRANSACTIONS,
} from '../data/seed';
import { IMAGES } from '../data/assets';
import { adminApi, apiConfigured, storeApi, type AdminAccount } from '../api/client';
import { megaMenuContent, type MegaMenuCategory } from '../data/megaMenuContent';
import { DEFAULT_SEO_SETTINGS } from '../seo/defaults';

interface PersistedState {
  products: Product[];
  cart: CartItem[];
  wishlistIds: string[];
  orders: Order[];
  transactions: PaymentTransaction[];
  blogs: BlogArticle[];
  addresses: SavedAddress[];
  profile: CustomerProfile;
  marketingEmailEnabled: boolean;
  coupons: Coupon[];
}

type SiteContentUpdate =
  | { key: 'categories'; item: AdminCategory[] }
  | { key: 'menu'; item: MegaMenuCategory[] }
  | { key: 'homepage'; item: HomepageContent }
  | { key: 'seo'; item: SeoSettings };

const STORAGE_KEY = 'medikart_app_state_v1';

function loadInitialState(): PersistedState {
  const sharedStateIsServerOwned = apiConfigured;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        products: sharedStateIsServerOwned ? [] : parsed.products?.length ? parsed.products : SEED_PRODUCTS,
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        wishlistIds: Array.isArray(parsed.wishlistIds) ? parsed.wishlistIds : [],
        orders: sharedStateIsServerOwned ? [] : parsed.orders?.length ? parsed.orders : SEED_ORDERS,
        transactions: sharedStateIsServerOwned ? [] : parsed.transactions?.length ? parsed.transactions : SEED_TRANSACTIONS,
        blogs: sharedStateIsServerOwned ? [] : parsed.blogs?.length ? parsed.blogs : SEED_BLOGS,
        addresses: parsed.addresses?.length ? parsed.addresses : SEED_ADDRESSES,
        profile: parsed.profile ?? SEED_PROFILE,
        marketingEmailEnabled: parsed.marketingEmailEnabled ?? false,
        coupons: sharedStateIsServerOwned ? [] : parsed.coupons?.length ? parsed.coupons : SEED_COUPONS,
      };
    }
  } catch {
    // Fallback to seed state if storage is unavailable or corrupted.
  }
  return {
    products: sharedStateIsServerOwned ? [] : SEED_PRODUCTS,
    cart: [],
    wishlistIds: [],
    orders: sharedStateIsServerOwned ? [] : SEED_ORDERS,
    transactions: sharedStateIsServerOwned ? [] : SEED_TRANSACTIONS,
    blogs: sharedStateIsServerOwned ? [] : SEED_BLOGS,
    addresses: SEED_ADDRESSES,
    profile: SEED_PROFILE,
    marketingEmailEnabled: false,
    coupons: sharedStateIsServerOwned ? [] : SEED_COUPONS,
  };
}

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;
  apiConfigured: boolean;
  publicDataReady: boolean;
  apiError: string | null;
  categoryContent: AdminCategory[];
  menuContent: MegaMenuCategory[];
  homepageContent: HomepageContent | null;
  seoSettings: SeoSettings;
  updateSiteContent: (update: SiteContentUpdate) => Promise<boolean>;
  authLoading: boolean;
  adminAccount: AdminAccount | null;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;

  products: Product[];
  cart: CartItem[];
  wishlistIds: string[];
  orders: Order[];
  transactions: PaymentTransaction[];
  blogs: BlogArticle[];
  addresses: SavedAddress[];
  profile: CustomerProfile;
  marketingEmailEnabled: boolean;
  setMarketingEmailEnabled: (enabled: boolean) => void;
  coupons: Coupon[];

  addToCart: (product: Product, options?: { qty?: number; variantLabel?: string; price?: number; sku?: string; openDrawer?: boolean }) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  upsertProduct: (input: Omit<Product, 'id'> & { id?: string }) => Promise<boolean>;
  adjustStock: (productId: string, delta: number) => Promise<boolean>;
  deleteProduct: (productId: string) => Promise<boolean>;

  createOrder: (payload: CreateOrderPayload) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: FulfillmentStatus) => Promise<boolean>;

  issueRefund: (paymentId: string, amount: number, reason: string) => void;
  upsertBlog: (article: Omit<BlogArticle, 'id' | 'date' | 'reads'> & { id?: string }) => Promise<boolean>;
  deleteBlog: (blogId: string) => Promise<boolean>;
  toggleCoupon: (code: string) => Promise<boolean>;
  addCoupon: (coupon: Omit<Coupon, 'usedCount'>) => Promise<boolean>;
  addAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  setDefaultAddress: (id: string) => void;
  updateProfile: (profile: CustomerProfile) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function parseHashToRoute(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const pathSegments = path.split('/').filter(Boolean).map((segment) => decodeURIComponent(segment));
  if (path === '/') return { area: 'storefront', page: 'home' };
  if (pathSegments[0] === 'catalog' && pathSegments.length === 1) {
    return { area: 'storefront', page: 'catalog' };
  }
  if (pathSegments[0] === 'category' && pathSegments.length === 2) {
    return { area: 'storefront', page: 'catalog', category: pathSegments[1] };
  }
  if (pathSegments[0] === 'products' && pathSegments.length === 2) {
    return { area: 'storefront', page: 'product', productId: pathSegments[1] };
  }
  if (pathSegments[0] === 'cart' && pathSegments.length === 1) return { area: 'storefront', page: 'cart' };
  if (pathSegments[0] === 'checkout' && pathSegments.length === 1) return { area: 'storefront', page: 'checkout' };
  if (pathSegments[0] === 'account' && pathSegments.length <= 2) {
    const tab = pathSegments[1];
    const valid = tab === 'addresses' || tab === 'profile' ? tab : 'orders';
    return { area: 'storefront', page: 'account', tab: valid };
  }
  if (pathSegments[0] === 'admin') {
    const page = pathSegments[1] ?? 'dashboard';
    if (page === 'dashboard') return { area: 'admin', page: 'dashboard' };
    if (page === 'products') return { area: 'admin', page: 'products', mode: 'all' };
    if (page === 'inventory') return { area: 'admin', page: 'products', mode: 'inventory' };
    if (page === 'orders') return { area: 'admin', page: 'orders' };
    if (page === 'invoice' && pathSegments[2]) return { area: 'admin', page: 'invoice', orderId: pathSegments[2] };
    if (page === 'payments') return { area: 'admin', page: 'payments' };
    if (page === 'blogs') return { area: 'admin', page: 'blogs' };
    if (page === 'coupons') return { area: 'admin', page: 'coupons' };
    if (page === 'cms') return { area: 'admin', page: 'cms' };
    if (page === 'media') return { area: 'admin', page: 'media' };
    if (page === 'customers') return { area: 'admin', page: 'customers' };
    if (page === 'settings') return { area: 'admin', page: 'settings' };
    if (page === 'seo') return { area: 'admin', page: 'seo' };
    return { area: 'storefront', page: 'not-found' };
  }
  if (path !== '/') return { area: 'storefront', page: 'not-found' };
  if (!window.location.hash) return { area: 'storefront', page: 'home' };
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === '/' || hash === 'home') return { area: 'storefront', page: 'home' };
  if (hash.startsWith('catalog')) {
    const [, cat] = hash.split(':');
    return {
      area: 'storefront',
      page: 'catalog',
      category: cat ? decodeURIComponent(cat) : undefined,
    };
  }
  if (hash.startsWith('product:')) {
    return { area: 'storefront', page: 'product', productId: hash.slice('product:'.length) };
  }
  if (hash === 'cart') return { area: 'storefront', page: 'cart' };
  if (hash === 'checkout') return { area: 'storefront', page: 'checkout' };
  if (hash.startsWith('account')) {
    const [, tab] = hash.split(':');
    const valid = tab === 'addresses' || tab === 'profile' ? tab : 'orders';
    return { area: 'storefront', page: 'account', tab: valid };
  }
  if (hash === 'admin' || hash === 'admin/dashboard') return { area: 'admin', page: 'dashboard' };
  if (hash === 'admin/products') return { area: 'admin', page: 'products', mode: 'all' };
  if (hash === 'admin/inventory') return { area: 'admin', page: 'products', mode: 'inventory' };
  if (hash === 'admin/orders') return { area: 'admin', page: 'orders' };
  if (hash.startsWith('admin/invoice:')) {
    return { area: 'admin', page: 'invoice', orderId: hash.slice('admin/invoice:'.length) };
  }
  if (hash === 'admin/payments') return { area: 'admin', page: 'payments' };
  if (hash === 'admin/blogs') return { area: 'admin', page: 'blogs' };
  if (hash === 'admin/coupons') return { area: 'admin', page: 'coupons' };
  if (hash === 'admin/cms') return { area: 'admin', page: 'cms' };
  if (hash === 'admin/media') return { area: 'admin', page: 'media' };
  if (hash === 'admin/customers') return { area: 'admin', page: 'customers' };
  if (hash === 'admin/seo') return { area: 'admin', page: 'seo' };
  if (hash === 'admin/settings') return { area: 'admin', page: 'settings' };
  return { area: 'storefront', page: 'not-found' };
}

function routeToPath(route: AppRoute): string {
  if (route.area === 'storefront') {
    if (route.page === 'home') return '/';
    if (route.page === 'catalog') {
      return route.category ? `/category/${encodeURIComponent(route.category)}` : '/catalog';
    }
    if (route.page === 'product') return `/products/${encodeURIComponent(route.productId)}`;
    if (route.page === 'cart') return '/cart';
    if (route.page === 'checkout') return '/checkout';
    if (route.page === 'not-found') return '/404';
    return `/account/${route.tab ?? 'orders'}`;
  }
  if (route.page === 'dashboard') return '/admin/dashboard';
  if (route.page === 'products') return route.mode === 'inventory' ? '/admin/inventory' : '/admin/products';
  if (route.page === 'orders') return '/admin/orders';
  if (route.page === 'invoice') return `/admin/invoice/${encodeURIComponent(route.orderId)}`;
  return `/admin/${route.page}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<AppRoute>(() => parseHashToRoute());
  const [globalSearch, setGlobalSearch] = useState('');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [adminAccount, setAdminAccount] = useState<AdminAccount | null>(null);
  const [authLoading, setAuthLoading] = useState(apiConfigured);
  const [apiError, setApiError] = useState<string | null>(null);
  const [categoryContent, setCategoryContent] = useState<AdminCategory[]>([]);
  const [menuContent, setMenuContent] = useState<MegaMenuCategory[]>(apiConfigured ? [] : megaMenuContent);
  const [homepageContent, setHomepageContent] = useState<HomepageContent | null>(null);
  const [seoSettings, setSeoSettings] = useState<SeoSettings>(DEFAULT_SEO_SETTINGS);
  const [publicDataReady, setPublicDataReady] = useState(!apiConfigured);

  useEffect(() => {
    try {
      const localState = apiConfigured
        ? {
            cart: state.cart,
            wishlistIds: state.wishlistIds,
            addresses: state.addresses,
            profile: state.profile,
            marketingEmailEnabled: state.marketingEmailEnabled,
          }
        : state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localState));
    } catch {
      // Ignore storage quota errors.
    }
  }, [state]);

  useEffect(() => {
    const onLocationChange = () => setRoute(parseHashToRoute());
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, []);

  const showToast = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3200);
  }, []);

  const refreshPublicData = useCallback(async () => {
    if (!apiConfigured) return;
    const [productsResult, blogsResult, couponsResult, contentResult] = await Promise.allSettled([
      storeApi.products(),
      storeApi.blogs(),
      storeApi.coupons(),
      storeApi.storefrontContent(),
    ]);
    const errors: string[] = [];
    const errorMessage = (reason: unknown, fallback: string) =>
      reason instanceof Error ? reason.message : fallback;

    setState((prev) => ({
      ...prev,
      products: productsResult.status === 'fulfilled' ? productsResult.value : SEED_PRODUCTS,
      blogs: blogsResult.status === 'fulfilled' ? blogsResult.value : prev.blogs,
      coupons: couponsResult.status === 'fulfilled' ? couponsResult.value : prev.coupons,
    }));

    if (productsResult.status === 'rejected') {
      errors.push(errorMessage(productsResult.reason, 'Unable to load products from the PHP API.'));
    }
    if (blogsResult.status === 'rejected') {
      errors.push(errorMessage(blogsResult.reason, 'Unable to load blogs from the PHP API.'));
    }
    if (couponsResult.status === 'rejected') {
      errors.push(errorMessage(couponsResult.reason, 'Unable to load coupons from the PHP API.'));
    }
    if (contentResult.status === 'fulfilled') {
      const content = contentResult.value;
      setCategoryContent(content.categories ?? []);
      setMenuContent(content.menu ?? []);
      setHomepageContent(content.homepage);
      setSeoSettings(content.seo ?? DEFAULT_SEO_SETTINGS);
    } else {
      errors.push(errorMessage(contentResult.reason, 'Unable to load storefront content from the PHP API.'));
    }

    setPublicDataReady(true);
    setApiError(errors.length ? errors.join(' ') : null);
  }, []);

  const loadAdminData = useCallback(async (account: AdminAccount) => {
    const canManageCatalog = account.role === 'super_admin' || account.role === 'catalog_manager';
    const canManageOrders = account.role === 'super_admin' || account.role === 'order_manager';
    const canManageContent = account.role === 'super_admin' || account.role === 'content_manager';
    try {
      const [products, orders, transactions, blogs, coupons] = await Promise.all([
        canManageCatalog ? storeApi.products('admin') : Promise.resolve(null),
        canManageOrders ? storeApi.orders() : Promise.resolve(null),
        canManageOrders ? storeApi.transactions() : Promise.resolve(null),
        canManageContent ? storeApi.blogs('admin') : Promise.resolve(null),
        canManageContent ? storeApi.coupons('admin') : Promise.resolve(null),
      ]);
      setState((prev) => ({
        ...prev,
        ...(products ? { products } : {}),
        ...(orders ? { orders } : {}),
        ...(transactions ? { transactions } : {}),
        ...(blogs ? { blogs } : {}),
        ...(coupons ? { coupons } : {}),
      }));
      setApiError(null);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Unable to load administrator data.');
    }
  }, []);

  useEffect(() => {
    if (!apiConfigured) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    const initialize = async () => {
      await refreshPublicData();
      try {
        const session = await adminApi.session();
        if (active) setAdminAccount(session.admin);
      } catch (error) {
        if (active) {
          setApiError(error instanceof Error ? error.message : 'Unable to check administrator session.');
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    void initialize();
    return () => {
      active = false;
    };
  }, [refreshPublicData]);

  useEffect(() => {
    if (!apiConfigured || !adminAccount) return;
    void loadAdminData(adminAccount);
    const refresh = () => {
      if (document.visibilityState === 'visible') void loadAdminData(adminAccount);
    };
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [adminAccount, loadAdminData]);

  useEffect(() => {
    if (!apiConfigured) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') void refreshPublicData();
    };
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [refreshPublicData]);

  const loginAdmin: StoreContextValue['loginAdmin'] = async (email, password) => {
    try {
      const account = await adminApi.login(email, password);
      setAdminAccount(account);
      setApiError(null);
      showToast(`Signed in as ${account.email}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Administrator sign-in failed.';
      setApiError(message);
      throw error;
    }
  };

  const logoutAdmin: StoreContextValue['logoutAdmin'] = async () => {
    try {
      await adminApi.logout();
      setAdminAccount(null);
      setState((prev) => ({ ...prev, orders: [], transactions: [] }));
      await refreshPublicData();
      showToast('Signed out');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not end the administrator session.';
      setApiError(message);
      showToast(message, 'error');
    }
  };

  const updateSiteContent: StoreContextValue['updateSiteContent'] = async (update) => {
    try {
      if (apiConfigured) await storeApi.updateContent(update.key, update.item);
      if (update.key === 'categories') setCategoryContent(update.item);
      if (update.key === 'menu') setMenuContent(update.item);
      if (update.key === 'homepage') setHomepageContent(update.item);
      if (update.key === 'seo') setSeoSettings(update.item);
      showToast('Storefront content saved');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Storefront content could not be saved.';
      setApiError(message);
      showToast(message, 'error');
      return false;
    }
  };

  const navigate = (next: AppRoute) => {
    setRoute(next);
    window.history.pushState(null, '', routeToPath(next));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const addToCart: StoreContextValue['addToCart'] = (product, options) => {
    const qty = options?.qty ?? 1;
    const price = options?.price ?? product.price;
    const sku = options?.sku ?? product.sku;
    const variantLabel = options?.variantLabel;
    const key = `${product.id}::${sku}`;

    setState((prev) => {
      const existing = prev.cart.find((item) => item.key === key);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((item) =>
            item.key === key ? { ...item, qty: item.qty + qty } : item
          ),
        };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          {
            key,
            productId: product.id,
            name: variantLabel ? `${product.name} (${variantLabel})` : product.name,
            sku,
            hsn: product.hsn,
            price,
            gstSlab: product.gstSlab,
            qty,
            img: product.img,
            variantLabel,
          },
        ],
      };
    });

    if (options?.openDrawer !== false) {
      setCartDrawerOpen(true);
    } else {
      showToast(`Added ${product.name} to cart`);
    }
  };

  const updateCartQty = (key: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    }));
  };

  const removeFromCart = (key: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.key !== key),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const toggleWishlist = (productId: string) => {
    setState((prev) => {
      const exists = prev.wishlistIds.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
      return {
        ...prev,
        wishlistIds: exists
          ? prev.wishlistIds.filter((id) => id !== productId)
          : [...prev.wishlistIds, productId],
      };
    });
  };

  const upsertProduct: StoreContextValue['upsertProduct'] = async (input) => {
    try {
      if (apiConfigured) {
        const saved = await storeApi.saveProduct(input);
        setState((prev) => ({
          ...prev,
          products: input.id
            ? prev.products.map((product) => product.id === saved.id ? saved : product)
            : [saved, ...prev.products],
        }));
      } else {
        setState((prev) => {
          if (input.id) {
            return {
              ...prev,
              products: prev.products.map((product) =>
                product.id === input.id ? { ...product, ...input } : product
              ),
            };
          }
          const id = `prod-${Date.now()}`;
          return {
            ...prev,
            products: [{ ...input, id, img: input.img || IMAGES.nebulizer }, ...prev.products],
          };
        });
      }
      showToast(input.id ? 'Product SKU updated' : 'New medical product added');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Product could not be saved.';
      setApiError(message);
      showToast(message, 'error');
      return false;
    }
  };

  const adjustStock: StoreContextValue['adjustStock'] = async (productId, delta) => {
    try {
      if (apiConfigured) {
        const saved = await storeApi.adjustStock(productId, delta);
        setState((prev) => ({
          ...prev,
          products: prev.products.map((product) => product.id === saved.id ? saved : product),
        }));
      } else {
        setState((prev) => ({
          ...prev,
          products: prev.products.map((product) =>
            product.id === productId ? { ...product, stock: Math.max(0, product.stock + delta) } : product
          ),
        }));
      }
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Stock adjustment failed.';
      setApiError(message);
      showToast(message, 'error');
      return false;
    }
  };

  const deleteProduct: StoreContextValue['deleteProduct'] = async (productId) => {
    try {
      if (apiConfigured) await storeApi.deleteProduct(productId);
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((product) => product.id !== productId),
      }));
      showToast('Product removed');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Product could not be deleted.';
      setApiError(message);
      showToast(message, 'error');
      return false;
    }
  };

  const createOrder: StoreContextValue['createOrder'] = async (payload) => {
    if (apiConfigured) {
      try {
        const order = await storeApi.createOrder(payload);
        setState((prev) => ({
          ...prev,
          orders: [order, ...prev.orders],
          cart: [],
        }));
        await refreshPublicData();
        return order;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'The order could not be placed.';
        setApiError(message);
        showToast(message, 'error');
        return null;
      }
    }

    const num = 4813 + state.orders.length;
    const orderId = `MK-2026-${num}`;
    const invoiceNumber = `INV/2026-27/${num}`;
    const paymentId = `pay_MK${Math.random().toString(36).slice(2, 12)}`;
    const subtotal = payload.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const total = Math.max(0, subtotal - payload.discount);
    const isDelhi = payload.pincode.startsWith('11');
    const nowLabel = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newOrder: Order = {
      id: orderId,
      invoiceNumber,
      date: nowLabel,
      placedAtLabel: `Placed on ${nowLabel}`,
      customerName: payload.customerName,
      businessName: payload.businessName,
      customerGstin: payload.customerGstin,
      customerPhone: payload.customerPhone,
      customerEmail: payload.customerEmail || state.profile.email,
      shippingAddress: `${payload.shippingAddress}, ${payload.city} - ${payload.pincode}`,
      billingAddress: payload.billingAddress,
      placeOfSupply: isDelhi ? 'Delhi (07)' : 'Inter-State Supply',
      taxType: isDelhi ? 'CGST_SGST' : 'IGST',
      paymentId,
      paymentMethod: payload.paymentMethod,
      paymentStatus: 'Captured',
      status: 'Confirmed',
      items: payload.items.map((i) => ({
        productId: i.productId,
        name: i.name,
        sku: i.sku,
        hsn: i.hsn,
        qty: i.qty,
        unitPrice: i.price,
        gstSlab: i.gstSlab,
        img: i.img,
      })),
      discount: payload.discount,
      couponCode: payload.couponCode,
      total,
      timeline: [
        {
          title: 'Payment Captured via Razorpay',
          timestamp: nowLabel,
          detail: `Order #${orderId} • ${paymentId}`,
          icon: 'check_circle',
          completed: true,
        },
      ],
    };

    const newTx: PaymentTransaction = {
      id: paymentId,
      orderId,
      customerName: payload.customerName,
      date: nowLabel,
      method: payload.paymentMethod,
      amount: total,
      status: 'captured',
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      transactions: [newTx, ...prev.transactions],
      cart: [],
      products: prev.products.map((p) => {
        const bought = payload.items.find((i) => i.productId === p.id);
        return bought ? { ...p, stock: Math.max(0, p.stock - bought.qty) } : p;
      }),
      coupons: payload.couponCode
        ? prev.coupons.map((c) =>
            c.code === payload.couponCode ? { ...c, usedCount: c.usedCount + 1 } : c
          )
        : prev.coupons,
    }));

    return newOrder;
  };

  const updateOrderStatus: StoreContextValue['updateOrderStatus'] = async (orderId, status) => {
    if (apiConfigured) {
      try {
        const order = await storeApi.updateOrderStatus(orderId, status);
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((item) => item.id === order.id ? order : item),
        }));
        showToast(`Order #${orderId} updated to ${status}`);
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Order status could not be updated.';
        setApiError(message);
        showToast(message, 'error');
        return false;
      }
    }

    const nowLabel = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status,
          timeline: [
            {
              title: `Marked as ${status}`,
              timestamp: nowLabel,
              icon: status === 'Delivered' ? 'check_circle' : status === 'Shipped' ? 'local_shipping' : 'inventory_2',
              completed: true,
            },
            ...o.timeline,
          ],
        };
      }),
    }));
    showToast(`Order #${orderId} updated to ${status}`);
    return true;
  };

  const issueRefund = (paymentId: string, amount: number, reason: string) => {
    if (apiConfigured) {
      showToast('No refund was sent. Configure a verified payment-provider integration first.', 'error');
      return;
    }
    const refundId = `rfnd_${Math.random().toString(36).slice(2, 11)}`;
    setState((prev) => {
      const tx = prev.transactions.find((t) => t.id === paymentId);
      const updatedTx = tx
        ? prev.transactions.map((t) =>
            t.id === paymentId
              ? { ...t, status: 'refunded' as const, refundId, refundReason: reason }
              : t
          )
        : [
            {
              id: paymentId,
              orderId: 'MANUAL',
              customerName: 'Direct Refund',
              date: new Date().toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
              method: 'Razorpay',
              amount,
              status: 'refunded' as const,
              refundId,
              refundReason: reason,
            },
            ...prev.transactions,
          ];

      return {
        ...prev,
        transactions: updatedTx,
        orders: prev.orders.map((o) =>
          o.paymentId === paymentId
            ? { ...o, paymentStatus: 'Refunded', refundId, status: 'Cancelled' }
            : o
        ),
      };
    });
    showToast(`Refund ${refundId} issued for Rs. ${amount.toLocaleString('en-IN')}`);
  };

  const upsertBlog: StoreContextValue['upsertBlog'] = async (article) => {
    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    if (apiConfigured) {
      try {
        const saved = await storeApi.saveBlog(article);
        setState((prev) => ({
          ...prev,
          blogs: article.id
            ? prev.blogs.map((blog) => blog.id === saved.id ? saved : blog)
            : [saved, ...prev.blogs],
        }));
        showToast(saved.status === 'published' ? 'Article published to storefront' : 'Draft saved');
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Article could not be saved.';
        setApiError(message);
        showToast(message, 'error');
        return false;
      }
    }
    setState((prev) => {
      if (article.id) {
        return {
          ...prev,
          blogs: prev.blogs.map((b) => (b.id === article.id ? { ...b, ...article } : b)),
        };
      }
      return {
        ...prev,
        blogs: [
          {
            ...article,
            id: `blog-${Date.now()}`,
            date: dateStr,
            reads: 0,
            img: article.img || IMAGES.oxygenConcentrator,
          },
          ...prev.blogs,
        ],
      };
    });
    showToast(
      article.status === 'published' ? 'Article published to storefront' : 'Draft saved'
    );
    return true;
  };

  const deleteBlog: StoreContextValue['deleteBlog'] = async (blogId) => {
    try {
      if (apiConfigured) await storeApi.deleteBlog(blogId);
      setState((prev) => ({ ...prev, blogs: prev.blogs.filter((blog) => blog.id !== blogId) }));
      showToast('Article deleted');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Article could not be deleted.';
      setApiError(message);
      showToast(message, 'error');
      return false;
    }
  };

  const toggleCoupon: StoreContextValue['toggleCoupon'] = async (code) => {
    try {
      const existing = state.coupons.find((coupon) => coupon.code === code);
      if (!existing) throw new Error('Coupon was not found.');
      const updated = apiConfigured
        ? await storeApi.setCouponActive(code, !existing.active)
        : { ...existing, active: !existing.active };
      setState((prev) => ({
        ...prev,
        coupons: prev.coupons.map((coupon) => coupon.code === code ? updated : coupon),
      }));
      showToast(`Coupon ${code} ${updated.active ? 'activated' : 'paused'}`);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Coupon status could not be changed.';
      setApiError(message);
      showToast(message, 'error');
      return false;
    }
  };

  const addCoupon: StoreContextValue['addCoupon'] = async (coupon) => {
    try {
      const saved = apiConfigured
        ? await storeApi.saveCoupon(coupon)
        : { ...coupon, code: coupon.code.toUpperCase(), usedCount: 0 };
      setState((prev) => ({ ...prev, coupons: [saved, ...prev.coupons] }));
      showToast(`Coupon ${saved.code} created`);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Coupon could not be created.';
      setApiError(message);
      showToast(message, 'error');
      return false;
    }
  };

  const addAddress = (addr: Omit<SavedAddress, 'id'>) => {
    setState((prev) => ({
      ...prev,
      addresses: [
        ...(addr.isDefault ? prev.addresses.map((a) => ({ ...a, isDefault: false })) : prev.addresses),
        { ...addr, id: `addr-${Date.now()}` },
      ],
    }));
    showToast('Delivery address saved');
  };

  const setDefaultAddress = (id: string) => {
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  };

  const updateProfile = (profile: CustomerProfile) => {
    setState((prev) => ({ ...prev, profile }));
    showToast('Profile & GSTIN updated');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    if (apiConfigured) {
      setState((prev) => ({
        ...prev,
        cart: [],
        wishlistIds: [],
        addresses: SEED_ADDRESSES,
        profile: SEED_PROFILE,
        marketingEmailEnabled: false,
      }));
      void refreshPublicData();
      showToast('Local cart and profile data reset; server catalog data was not changed.', 'info');
      return;
    }
    setState({
      products: SEED_PRODUCTS,
      cart: [],
      wishlistIds: [],
      orders: SEED_ORDERS,
      transactions: SEED_TRANSACTIONS,
      blogs: SEED_BLOGS,
      addresses: SEED_ADDRESSES,
      profile: SEED_PROFILE,
      marketingEmailEnabled: false,
      coupons: SEED_COUPONS,
    });
    showToast('Workspace reset to default Medikart catalog', 'info');
  };

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      globalSearch,
      setGlobalSearch,
      cartDrawerOpen,
      setCartDrawerOpen,
      toast,
      showToast,
      dismissToast: () => setToast(null),
      apiConfigured,
      publicDataReady,
      apiError,
      categoryContent,
      menuContent,
      homepageContent,
      seoSettings,
      updateSiteContent,
      authLoading,
      adminAccount,
      loginAdmin,
      logoutAdmin,
      ...state,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      upsertProduct,
      adjustStock,
      deleteProduct,
      createOrder,
      updateOrderStatus,
      issueRefund,
      upsertBlog,
      deleteBlog,
      toggleCoupon,
      addCoupon,
      addAddress,
      setDefaultAddress,
      updateProfile,
      setMarketingEmailEnabled: (enabled) =>
        setState((prev) => ({ ...prev, marketingEmailEnabled: enabled })),
      resetDemoData,
    }),
    [
      route,
      globalSearch,
      cartDrawerOpen,
      toast,
      state,
      apiError,
      publicDataReady,
      categoryContent,
      menuContent,
      homepageContent,
      seoSettings,
      authLoading,
      adminAccount,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
