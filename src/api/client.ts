import type {
  BlogArticle,
  AdminCategory,
  Coupon,
  CreateOrderPayload,
  FulfillmentStatus,
  HomepageContent,
  Order,
  SeoSettings,
  PaymentTransaction,
  Product,
} from '../types';

export interface AdminAccount {
  id: number;
  email: string;
  role: 'super_admin' | 'catalog_manager' | 'order_manager' | 'content_manager';
}

export interface AdminDashboardData {
  totalProducts: number;
  publishedProducts: number;
  lowStockProducts: number;
  totalCategories: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  recentOrders: Order[];
  revenueSeries: Array<{ date: string; label: string; revenue: number }>;
  bestSellers: Array<{ productId: string; name: string; units: number; revenue: number }>;
  categoryPerformance: Array<{ category: string; products: number; unitsInStock: number }>;
}

export interface MediaAsset {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  altText: string;
  url: string;
  createdAt?: string;
}

export interface AdminCustomer {
  email: string;
  name: string;
  phone: string;
  orderCount: number;
  lifetimeValue: number;
  latestOrderAt: string;
}

interface ApiEnvelope<T> {
  item?: T;
  items?: T[];
  admin?: AdminAccount | null;
  csrfToken?: string | null;
  error?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';
let csrfToken: string | null = null;

export const apiConfigured = API_BASE_URL.length > 0;

async function request<T>(
  path: string,
  init: RequestInit = {},
  retryCsrf = true,
): Promise<ApiEnvelope<T>> {
  if (!apiConfigured) {
    throw new ApiError('Set VITE_API_BASE_URL in .env.local to connect the PHP backend.', 0);
  }

  const method = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && path !== '/auth/login') {
    if (!csrfToken && retryCsrf) {
      const csrf = await request<{ csrfToken: string }>('/auth/csrf', {}, false);
      csrfToken = csrf.csrfToken ?? null;
    }
    if (csrfToken) headers.set('X-CSRF-Token', csrfToken);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError('The PHP API could not be reached. Check XAMPP Apache and MySQL.', 0);
  }

  let result: ApiEnvelope<T>;
  try {
    result = await response.json() as ApiEnvelope<T>;
  } catch {
    throw new ApiError(`The PHP API returned an invalid response (${response.status}).`, response.status);
  }

  if (!response.ok) {
    if (response.status === 419 && retryCsrf) {
      csrfToken = null;
      return request<T>(path, init, false);
    }
    throw new ApiError(result.error ?? `The request failed (${response.status}).`, response.status);
  }
  if (result.csrfToken) csrfToken = result.csrfToken;
  return result;
}

function requireItems<T>(response: ApiEnvelope<T>): T[] {
  if (!Array.isArray(response.items)) {
    throw new ApiError('The PHP API response is missing its items list.', 502);
  }
  return response.items;
}

function requireItem<T>(response: ApiEnvelope<T>): T {
  if (response.item === undefined) {
    throw new ApiError('The PHP API response is missing its item.', 502);
  }
  return response.item;
}

export const adminApi = {
  async session() {
    const response = await request<never>('/auth/session');
    return { admin: response.admin ?? null, csrfToken: response.csrfToken ?? null };
  },
  async login(email: string, password: string) {
    const response = await request<never>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!response.admin) throw new ApiError('The API did not return an administrator session.', 502);
    return response.admin;
  },
  async logout() {
    await request<never>('/auth/logout', { method: 'POST' });
    csrfToken = null;
  },
};

export const storeApi = {
  async products(scope: 'public' | 'admin' = 'public'): Promise<Product[]> {
    const query = scope === 'admin' ? '?scope=admin' : '';
    return requireItems(await request<Product>(`/products${query}`));
  },
  async saveProduct(product: Omit<Product, 'id'> & { id?: string }): Promise<Product> {
    const response = product.id
      ? await request<Product>(`/products/${encodeURIComponent(product.id)}`, {
          method: 'PUT',
          body: JSON.stringify(product),
        })
      : await request<Product>('/products', { method: 'POST', body: JSON.stringify(product) });
    return requireItem(response);
  },
  async deleteProduct(id: string): Promise<void> {
    await request<never>(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  async adjustStock(id: string, delta: number): Promise<Product> {
    return requireItem(await request<Product>(`/products/${encodeURIComponent(id)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ delta }),
    }));
  },
  async blogs(scope: 'public' | 'admin' = 'public'): Promise<BlogArticle[]> {
    const query = scope === 'admin' ? '?scope=admin' : '';
    return requireItems(await request<BlogArticle>(`/blogs${query}`));
  },
  async saveBlog(blog: Omit<BlogArticle, 'id' | 'date' | 'reads'> & { id?: string }): Promise<BlogArticle> {
    return requireItem(await request<BlogArticle>('/blogs', {
      method: 'POST',
      body: JSON.stringify(blog),
    }));
  },
  async deleteBlog(id: string): Promise<void> {
    await request<never>(`/blogs/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  async coupons(scope: 'public' | 'admin' = 'public'): Promise<Coupon[]> {
    const query = scope === 'admin' ? '?scope=admin' : '';
    return requireItems(await request<Coupon>(`/coupons${query}`));
  },
  async saveCoupon(coupon: Omit<Coupon, 'usedCount'>): Promise<Coupon> {
    return requireItem(await request<Coupon>('/coupons', {
      method: 'POST',
      body: JSON.stringify(coupon),
    }));
  },
  async setCouponActive(code: string, active: boolean): Promise<Coupon> {
    return requireItem(await request<Coupon>(`/coupons/${encodeURIComponent(code)}`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    }));
  },
  async orders(): Promise<Order[]> {
    return requireItems(await request<Order>('/orders'));
  },
  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    return requireItem(await request<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) }));
  },
  async updateOrderStatus(id: string, status: FulfillmentStatus): Promise<Order> {
    return requireItem(await request<Order>(`/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }));
  },
  async transactions(): Promise<PaymentTransaction[]> {
    return requireItems(await request<PaymentTransaction>('/transactions'));
  },
  async content<T>(key: 'categories' | 'menu' | 'homepage' | 'seo'): Promise<T | null> {
    const response = await request<T>(`/content/${key}`);
    return response.item ?? null;
  },
  async updateContent<T>(key: 'categories' | 'menu' | 'homepage' | 'seo', item: T): Promise<T> {
    return requireItem(await request<T>(`/content/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ item }),
    }));
  },
  async dashboard(days = 30): Promise<AdminDashboardData> {
    return requireItem(await request<AdminDashboardData>(`/admin/dashboard?days=${days}`));
  },
  async storefrontContent() {
    const [categories, menu, homepage, seo] = await Promise.all([
      this.content<AdminCategory[]>('categories'),
      this.content<import('../data/megaMenuContent').MegaMenuCategory[]>('menu'),
      this.content<HomepageContent>('homepage'),
      this.content<SeoSettings>('seo'),
    ]);
    return { categories, menu, homepage, seo };
  },
  async customers(): Promise<AdminCustomer[]> {
    return requireItems(await request<AdminCustomer>('/admin/customers'));
  },
  async media(): Promise<MediaAsset[]> {
    return requireItems(await request<MediaAsset>('/media'));
  },
  async uploadMedia(file: File, altText: string): Promise<MediaAsset> {
    const body = new FormData();
    body.append('file', file);
    body.append('altText', altText);
    return requireItem(await request<MediaAsset>('/media', { method: 'POST', body }));
  },
  async deleteMedia(id: string): Promise<void> {
    await request<never>(`/media/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
