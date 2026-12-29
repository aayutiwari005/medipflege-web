export type AppRoute =
  | { area: 'storefront'; page: 'home' }
  | { area: 'storefront'; page: 'catalog'; category?: string }
  | { area: 'storefront'; page: 'product'; productId: string }
  | { area: 'storefront'; page: 'cart' }
  | { area: 'storefront'; page: 'checkout' }
  | { area: 'storefront'; page: 'account'; tab?: 'orders' | 'addresses' | 'profile' }
  | { area: 'storefront'; page: 'not-found' }
  | { area: 'admin'; page: 'dashboard' }
  | { area: 'admin'; page: 'products'; mode?: 'all' | 'inventory' }
  | { area: 'admin'; page: 'orders' }
  | { area: 'admin'; page: 'invoice'; orderId: string }
  | { area: 'admin'; page: 'payments' }
  | { area: 'admin'; page: 'blogs' }
  | { area: 'admin'; page: 'coupons' }
  | { area: 'admin'; page: 'cms' }
  | { area: 'admin'; page: 'media' }
  | { area: 'admin'; page: 'seo' }
  | { area: 'admin'; page: 'customers' }
  | { area: 'admin'; page: 'settings' };

export type ProductCategory =
  | 'Respiratory'
  | 'Homecare'
  | 'Diagnostic'
  | 'ICU / Critical Care'
  | 'Hospital Furniture';

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
  sku: string;
}

export interface ProductReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  text: string;
  helpful?: number;
}

export interface Product {
  id: string;
  name: string;
  shortSubtitle: string;
  sku: string;
  hsn: string;
  brand: string;
  category: ProductCategory;
  adminCategory: string;
  price: number;
  mrp: number;
  gstSlab: number;
  stock: number;
  badge?: string;
  badgeTone?: 'error' | 'success' | 'neutral';
  img: string;
  gallery?: string[];
  homeSection?: 'homecare' | 'pap' | 'ecg';
  variants?: ProductVariant[];
  warranty?: string;
  rating?: number;
  reviewsCount?: number;
  reviews?: ProductReview[];
  specs?: Array<{ label: string; value: string }>;
  boxItems?: string[];
  description?: string;
  published?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  seoIndex?: boolean;
  seoFollow?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  sku: string;
  hsn: string;
  price: number;
  gstSlab: number;
  qty: number;
  img: string;
  variantLabel?: string;
}

export interface CreateOrderPayload {
  customerName: string;
  businessName?: string;
  customerGstin?: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  billingAddress?: string;
  city: string;
  pincode: string;
  paymentMethod: string;
  discount: number;
  couponCode?: string;
  items: CartItem[];
}

export type FulfillmentStatus = 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  hsn: string;
  qty: number;
  unitPrice: number;
  gstSlab: number;
  img: string;
}

export interface OrderTimelineEvent {
  title: string;
  timestamp: string;
  detail?: string;
  icon: string;
  completed: boolean;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  date: string;
  placedAtLabel: string;
  customerName: string;
  businessName?: string;
  customerGstin?: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  billingAddress?: string;
  placeOfSupply: string;
  taxType: 'IGST' | 'CGST_SGST';
  paymentId: string;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Captured' | 'Settled' | 'Refunded';
  settlementUtr?: string;
  refundId?: string;
  awb?: string;
  status: FulfillmentStatus;
  items: OrderItem[];
  discount: number;
  couponCode?: string;
  total: number;
  warrantyNote?: string;
  timeline: OrderTimelineEvent[];
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  customerName: string;
  date: string;
  method: string;
  amount: number;
  status: 'settled' | 'captured' | 'refunded';
  utr?: string;
  refundId?: string;
  refundReason?: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  author: string;
  date: string;
  reads: number;
  status: 'published' | 'draft';
  img: string;
  summary: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  name: string;
  address: string;
  city: string;
  pincode: string;
  phone: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  gstin: string;
  businessName: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'flat' | 'percent';
  value: number;
  minOrder: number;
  active: boolean;
  usedCount: number;
}

export interface AdminCategory {
  id: string;
  name: string;
  description: string;
  image?: string;
  enabled: boolean;
  order: number;
  children: AdminCategory[];
}

export interface PageSeo {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  index?: boolean;
  follow?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

export interface SeoSettings {
  pages: Record<string, PageSeo>;
}

export interface HomepageSlide {
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  detail: string;
  category: string;
  enabled: boolean;
  order: number;
}

export interface HomepageSection {
  id: string;
  title: string;
  enabled: boolean;
  order: number;
}

export interface HomepageContent {
  heroSlides: HomepageSlide[];
  sections: HomepageSection[];
  seoTitle?: string;
  seoDescription?: string;
}
