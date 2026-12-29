import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  SEED_BLOGS,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_TRANSACTIONS,
} from '../src/data/seed';
import { IMAGES } from '../src/data/assets';
import { megaMenuContent } from '../src/data/megaMenuContent';

const outputPath = process.argv[2];
if (!outputPath) {
  throw new Error('Provide the target JSON file path.');
}

const products = SEED_PRODUCTS.map((product) => ({
  ...product,
  mrp: product.mrp > 0 ? product.mrp : product.price,
}));

const categories = [...new Set(products.map((product) => product.category))].map(
  (category, index) => ({
    id: category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: category,
    description: '',
    image: products.find((product) => product.category === category)?.img ?? '',
    enabled: true,
    order: index,
    children: [...new Set(
      products
        .filter((product) => product.category === category)
        .map((product) => product.adminCategory),
    )].map((name, childIndex) => ({
      id: `${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${childIndex + 1}`,
      name,
      description: '',
      enabled: true,
      order: childIndex,
      children: [],
    })),
  }),
);

const seed = {
  products,
  orders: SEED_ORDERS,
  transactions: SEED_TRANSACTIONS,
  coupons: SEED_COUPONS,
  blogs: SEED_BLOGS,
  content: {
    categories,
    menu: megaMenuContent,
    homepage: {
      heroSlides: [
        {
          image: '/src/assets/medikart-hero.svg',
          alt: 'Illustration of home medical equipment',
          eyebrow: 'Trusted healthcare essentials',
          title: 'Care that comes home.',
          detail: 'Find dependable medical equipment and support for every day.',
          category: 'Respiratory',
          enabled: true,
          order: 0,
        },
        {
          image: IMAGES.heroRespiratory,
          alt: 'CPAP sleep therapy and oxygen concentrator equipment',
          eyebrow: 'Trusted healthcare essentials',
          title: 'Care that comes home.',
          detail: 'Explore respiratory care and medical equipment from trusted brands.',
          category: 'Respiratory',
          enabled: true,
          order: 1,
        },
        {
          image: IMAGES.oxygenConcentrator,
          alt: 'Oxygen concentrator for home respiratory care',
          eyebrow: 'Breathe easier, every day',
          title: 'Respiratory care, made simple.',
          detail: 'Find dependable oxygen therapy equipment for home and hospital.',
          category: 'Respiratory',
          enabled: true,
          order: 2,
        },
        {
          image: IMAGES.cpapAirsense,
          alt: 'CPAP therapy machine for restful sleep',
          eyebrow: 'Sleep better with the right support',
          title: 'Discover sleep therapy.',
          detail: 'Shop CPAP and BiPAP solutions with expert support.',
          category: 'Respiratory',
          enabled: true,
          order: 3,
        },
      ],
      sections: [
        { id: 'popular-categories', title: 'Shop by Category', enabled: true, order: 0 },
        { id: 'sleep-categories', title: 'Explore Sleep & Respiratory Categories', enabled: true, order: 1 },
        { id: 'homecare', title: 'Discover Homecare Products', enabled: true, order: 2 },
        { id: 'pap', title: 'Explore PAP Therapy & Sleep Management', enabled: true, order: 3 },
        { id: 'respiratory', title: 'Respiratory Care at Home', enabled: true, order: 4 },
        { id: 'hospital-categories', title: 'Explore Hospital-Clinics Medical Products', enabled: true, order: 5 },
        { id: 'supplies', title: 'Medical Supplies and Consumables', enabled: true, order: 6 },
        { id: 'hospital-products', title: 'Hospital-Clinics Medical Products', enabled: true, order: 7 },
        { id: 'ecg', title: 'Buy ECG Essentials', enabled: true, order: 8 },
        { id: 'physiotherapy', title: 'Explore Physiotherapy Products', enabled: true, order: 9 },
        { id: 'testimonials', title: 'Testimonials', enabled: true, order: 10 },
        { id: 'buyer-guide', title: 'Buyer guides', enabled: true, order: 11 },
        { id: 'videos', title: 'Video guides', enabled: true, order: 12 },
      ],
      seoTitle: 'Medical equipment and healthcare essentials | Medikart',
      seoDescription: 'Shop trusted medical equipment, homecare devices, and healthcare supplies from Medikart.',
    },
    seo: {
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
    },
  },
};

const target = resolve(outputPath);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, `${JSON.stringify(seed, null, 2)}\n`, 'utf8');
console.log(`Exported initial catalog and CMS seed to ${target}`);
