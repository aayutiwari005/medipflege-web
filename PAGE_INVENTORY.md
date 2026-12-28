# Page Inventory

## Discovery Sources

- Homepage
- Sitemap index
- Product sitemap
- Collection sitemap
- Pages sitemap
- Blog sitemap
- Article sitemap
- Robots policy
- Public HTML

## Confirmed Public Routes

### Core Storefront

| Route | Page Type | Key Sections or Components |
|---|---|---|
| `/` | Homepage | Header, promotional navigation, product carousel, popular category cards, featured collection banners, product shelves, service cards, newsletter/footer |
| `/collections/{slug}` | Collection listing | Collection heading, image/card grid, filters, sorting, pagination, product cards |
| `/collections/all` | Full catalog | Product listing, filtering, sorting, pagination |
| `/products/{slug}` | Product detail | Gallery, title, pricing, discounts, variants, stock state, add-to-cart, description/specifications, related products |
| `/search` | Search results | Search query, result count, product grid, filters |
| `/cart` | Cart | Cart lines, quantity controls, subtotal, discounts, shipping estimate, checkout action |
| `/checkout` | Checkout | Customer details, shipping, coupon, order summary, payment |
| `/account/login` | Customer login | Login form, password recovery |
| `/account/register` | Customer registration | Account creation form |
| `/account` | Customer account | Profile, addresses, order history |

### Information and Policy Pages

| Route | Page Type |
|---|---|
| `/pages/contact` | Contact |
| `/pages/about-us` | About |
| `/pages/privacy-policy` | Shopify-style page or `/policies/privacy-policy` |
| `/pages/returns-and-refunds-policy` | Shopify-style page or `/policies/refund-policy` |
| `/pages/terms-conditions` | Shopify-style page or `/policies/terms-of-service` |
| `/pages/data-sharing-opt-out` | Privacy opt-out |
| `/pages/trade-marks` | Legal/trademark |
| `/pages/catlog-download` | Catalog download |

### Rental and Healthcare Services

| Route | Page Type |
|---|---|
| `/pages/bipap-on-rent` | Rental service |
| `/pages/bipap-on-rent-at-medikart-in-delhi-ncr` | Localized rental service |
| `/pages/cpap-machine-on-rent` | Rental service |
| `/pages/portable-oxygen-concetrator-on-rent-in-delhi-ncr` | Localized rental service |
| `/pages/oxygen-concentrator-on-rent-in-delhi-ncr` | Localized rental service |
| `/pages/oxygen-concentrator-rale-delhi-ncr-india` | Localized oxygen service |
| `/pages/home-sleep-apnea-test` | Home sleep test |
| `/pages/cloud-based-pap-monitoring` | PAP monitoring service |
| `/pages/aed-defibrillator-price-in-india` | Promotional informational page |
| `/pages/medical-equipment-service-repair` | Service and repair |

### Blogs

| Route | Page Type |
|---|---|
| `/blogs/news` | News blog listing |
| `/blogs/blog` | Blog listing |
| `/blogs/news/{article-slug}` | Article detail |

Confirmed article routes include CPAP, oxygen concentrator, sleep apnea, nebulizer, AED, medical service, audiology, breastfeeding, and breast-pump topics.

## Representative Collection Routes

Confirmed collection categories include Oxygen Concentrator, Portable Oxygen Concentrator, CPAP Machine, BIPAP/NIV, CPAP/BIPAP Masks, Nebulizer, ECG Machine, Blood Pressure, Patient Monitor, DVT Pump, Pulse Oximeter, Suction Machine, Ventilators, Defibrillator/AED, Physiotherapy, Heating Pad/Bed Warmer, Spirometer, Wheelchair, Air Purifier, Thermometer, Hospital Furniture, Medical Equipment, and related subcategories.

## Homepage Structure

Observed homepage sequence:

1. Announcement/promotional header
2. Main brand header and search/cart/account controls
3. Primary navigation and mega/menu categories
4. Hero banners/carousel
5. Popular medical equipment category grid
6. Sleep and respiratory category banners
7. Homecare product shelf
8. PAP therapy and sleep management services
9. Respiratory care product shelf
10. Additional promotional and category sections
11. Footer

## Confirmation Limits

The reference has a large product catalog and may contain routes not visible in the first sitemap range or dynamically generated through navigation. A complete crawl must be repeated after implementation with a browser, sitemap, internal-link extraction, and redirect checks.
