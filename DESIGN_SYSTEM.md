# Design System Audit

## Reference

This document records the initial visual audit of https://medikart.co.in/.

## Brand and Layout Characteristics

- Healthcare e-commerce visual identity
- Predominantly white page background
- Bright promotional and category imagery
- Dense desktop category navigation
- Large high-contrast hero and collection banners
- Card-based product and category presentation
- Rupee-denominated Indian pricing
- VAT/tax-inclusive product pricing labels
- Stock status and discount pricing displayed on product cards

## Typography

- The production page should be inspected from computed styles before finalizing exact font families.
- The reference uses readable sans-serif text for navigation, product names, category labels, policy content, and descriptions.
- Header and section-title hierarchy should be preserved rather than replaced with generic defaults.

## Homepage Components

- Top promotional strip
- Logo/header
- Search box
- Account and cart controls
- Desktop mega/navigation menus
- Mobile hamburger navigation
- Hero carousel
- Circular or square category cards
- Featured image banners
- Horizontal product shelves
- Sale-price discount badges
- Stock indicators
- View-all links
- Informational service cards
- Multi-column footer

## Product Card Characteristics

- Primary and secondary image treatment
- Product title
- Sale price
- Compare-at price
- Discount percentage
- Tax-inclusive label
- Stock state
- Add-to-cart action
- Collection/category navigation

## Responsive Requirements

- 1440 px desktop
- 1280 px laptop
- 768 px tablet
- 390 px mobile
- 360 px small mobile
- No horizontal overflow
- Reflowed navigation
- Reflowed category grids
- Product-grid adaptation
- Readable touch targets
- Non-distorted responsive images

## Planned Token Groups

- Brand color variables
- Neutral color variables
- Status colors
- Typography tokens
- Container and gutter sizes
- Grid breakpoints
- Card radius and shadows
- Button styles
- Form styles
- Table styles for admin

Exact hexadecimal values, font files, line heights, breakpoints, spacing, border radii, and computed dimensions must be extracted with browser inspection before implementation.
