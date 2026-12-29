import type { SeoSettings } from '../types';

export const SITE_NAME = 'Medikart HealthCare';
export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') || 'https://medipflege.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-medipflege.png`;

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  pages: {
    home: {
      title: 'Medical Equipment, Homecare & Hospital Supplies | Medikart',
      description: 'Explore medical equipment, respiratory care devices, homecare products, and hospital supplies at Medikart HealthCare.',
      index: true,
      follow: true,
    },
    catalog: {
      title: 'Medical Equipment Catalog | Medikart HealthCare',
      description: 'Browse medical equipment and healthcare supplies by category, brand, availability, and price.',
      index: true,
      follow: true,
    },
    cart: { title: 'Your Shopping Cart | Medikart', description: 'Review items in your Medikart cart.', index: false, follow: false },
    checkout: { title: 'Checkout | Medikart', description: 'Complete your Medikart order details.', index: false, follow: false },
    account: { title: 'Customer Account | Medikart', description: 'Manage your Medikart customer account.', index: false, follow: false },
  },
};

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
