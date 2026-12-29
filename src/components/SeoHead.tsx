import { useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { DEFAULT_OG_IMAGE, DEFAULT_SEO_SETTINGS, SITE_NAME, SITE_URL, slugify } from '../seo/defaults';
import type { PageSeo, Product } from '../types';

function absoluteUrl(value: string | undefined, fallback: string): string {
  const candidate = value?.trim() || fallback;
  try {
    return new URL(candidate, `${SITE_URL}/`).toString();
  } catch {
    return new URL(fallback, `${SITE_URL}/`).toString();
  }
}

function routePath(route: ReturnType<typeof useStore>['route']): string {
  if (route.area === 'admin') return '';
  if (route.page === 'home') return '/';
  if (route.page === 'catalog') {
    return route.category ? `/category/${encodeURIComponent(route.category)}` : '/catalog';
  }
  if (route.page === 'product') return `/products/${encodeURIComponent(route.productId)}`;
  if (route.page === 'cart') return '/cart';
  if (route.page === 'checkout') return '/checkout';
  if (route.page === 'account') return `/account/${route.tab ?? 'orders'}`;
  return '/404';
}

function setMeta(attribute: 'name' | 'property', key: string, value: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = value;
}

function categoryPageSeo(categoryName: string | undefined, categories: ReturnType<typeof useStore>['categoryContent']) {
  if (!categoryName) return undefined;
  const visit = (nodes: typeof categories): (typeof categories)[number] | undefined => {
    for (const node of nodes) {
      if (node.name.toLowerCase() === categoryName.toLowerCase()) return node;
      const child = visit(node.children ?? []);
      if (child) return child;
    }
    return undefined;
  };
  return visit(categories);
}

function productJsonLd(product: Product, canonical: string, image: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.shortSubtitle || undefined,
    image: [image],
    sku: product.sku || undefined,
    category: product.adminCategory || product.category || undefined,
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: product.price.toFixed(2),
      availability: product.stock > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };
}

export function SeoHead() {
  const { route, globalSearch, products, publicDataReady, categoryContent, homepageContent, seoSettings } = useStore();

  useEffect(() => {
    const product = route.area === 'storefront' && route.page === 'product'
      ? products.find((item) => item.id === route.productId)
      : undefined;
    const missingProduct = route.area === 'storefront' && route.page === 'product' &&
      publicDataReady && (!product || product.published === false);
    const privateRoute = route.area === 'admin' ||
      route.page === 'cart' ||
      route.page === 'checkout' ||
      route.page === 'account' ||
      route.page === 'not-found' ||
      missingProduct;
    const notFoundRoute = route.page === 'not-found' || missingProduct;
    const category = route.area === 'storefront' && route.page === 'catalog'
      ? categoryPageSeo(route.category, categoryContent)
      : undefined;
    const pageKey = route.area === 'admin' ? 'admin' : route.page === 'catalog' && route.category
      ? `category:${category?.id ?? slugify(route.category)}`
      : route.page;
    const pageDefaults = DEFAULT_SEO_SETTINGS.pages[route.page === 'catalog' ? 'catalog' : route.page] ?? {};
    let settings: PageSeo = seoSettings.pages[pageKey] ?? pageDefaults;

    if (route.page === 'home' && homepageContent) {
      settings = {
        ...settings,
        title: settings.title || homepageContent.seoTitle,
        description: settings.description || homepageContent.seoDescription,
      };
    }
    if (category) {
      settings = {
        ...settings,
        title: settings.title || `${category.name} Medical Equipment | ${SITE_NAME}`,
        description: settings.description || category.description,
        ogImage: settings.ogImage || category.image,
      };
    }
    if (product) {
      settings = {
        ...settings,
        title: product.seoTitle || settings.title || `${product.name} | ${SITE_NAME}`,
        description: product.seoDescription || settings.description || product.description || `${product.name} by ${product.brand}. Product details and specifications from ${SITE_NAME}.`,
        canonicalUrl: product.canonicalUrl || settings.canonicalUrl,
        index: product.seoIndex ?? settings.index,
        follow: product.seoFollow ?? settings.follow,
        ogTitle: product.ogTitle || settings.ogTitle,
        ogDescription: product.ogDescription || settings.ogDescription,
        ogImage: product.ogImage || settings.ogImage || product.img,
      };
    }
    if (route.page === 'catalog' && route.category && !category && !settings.description) {
      settings = {
        ...settings,
        title: `${route.category} Medical Equipment | ${SITE_NAME}`,
        description: `Browse ${route.category.toLowerCase()} equipment and related healthcare products at ${SITE_NAME}.`,
      };
    }

    const canonical = privateRoute
      ? ''
      : absoluteUrl(settings.canonicalUrl, routePath(route));
    const title = notFoundRoute
      ? `Page not found | ${SITE_NAME}`
      : route.area === 'admin'
      ? `Admin Portal | ${SITE_NAME}`
      : settings.title || `${SITE_NAME} | Medical Equipment and Healthcare Supplies`;
    const description = notFoundRoute
      ? 'The requested page could not be found.'
      : settings.description || 'Explore medical equipment and healthcare supplies at Medikart HealthCare.';
    const ogTitle = settings.ogTitle || title;
    const ogDescription = settings.ogDescription || description;
    const ogImage = absoluteUrl(settings.ogImage, DEFAULT_OG_IMAGE);
    const index = !privateRoute && product?.published !== false && settings.index !== false && !globalSearch;
    const follow = !privateRoute && settings.follow !== false;
    const robots = `${index ? 'index' : 'noindex'},${follow ? 'follow' : 'nofollow'}`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', robots);
    setMeta('name', 'googlebot', robots);
    setMeta('property', 'og:title', ogTitle);
    setMeta('property', 'og:description', ogDescription);
    setMeta('property', 'og:type', product ? 'product' : 'website');
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:image', ogImage);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', ogTitle);
    setMeta('name', 'twitter:description', ogDescription);
    setMeta('name', 'twitter:image', ogImage);
    if (canonical) {
      setMeta('property', 'og:url', canonical);
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonical;
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }

    const organization = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/android-chrome-512x512.png`,
      email: 'info@medipflege.com',
      telephone: '+91 88264 93089',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '1/5, Basement, Vikram Vihar, Lajpat Nagar 4',
        addressLocality: 'New Delhi',
        addressRegion: 'Delhi',
        postalCode: '110024',
        addressCountry: 'IN',
      },
    };
    const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` };
    const webPage = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonical || `${SITE_URL}${routePath(route)}`,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
    };
    const schemas: object[] = privateRoute ? [] : [organization, website, webPage];
    if (product && canonical) schemas.push(productJsonLd(product, canonical, absoluteUrl(product.img, DEFAULT_OG_IMAGE)));
    if (canonical && route.area === 'storefront' && (route.page === 'product' || route.page === 'catalog')) {
      const crumbs = [{ name: 'Home', url: `${SITE_URL}/` }];
      if (route.page === 'catalog') {
        crumbs.push({ name: route.category || 'Catalog', url: canonical });
      } else if (product) {
        crumbs.push({ name: product.category, url: absoluteUrl(`/category/${encodeURIComponent(product.category)}`, `${SITE_URL}/catalog`) });
        crumbs.push({ name: product.name, url: canonical });
      }
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: crumb.url,
        })),
      });
    }
    let script = document.head.querySelector<HTMLScriptElement>('#seo-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'seo-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schemas);
  }, [route, globalSearch, products, publicDataReady, categoryContent, homepageContent, seoSettings]);

  return null;
}
