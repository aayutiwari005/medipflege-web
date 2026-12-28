# Project Analysis

## Audit Date

- 2026-12-28

## Existing Local Project

The target directory `C:\xampp\htdocs\medipflege` is empty. No existing Next.js application, backend, database configuration, package manifest, environment files, or source code is present.

## Reference Platform

- Reference URL: https://medikart.co.in/
- Public store platform: Shopify
- Public e-commerce routes use Shopify-style patterns:
  - `/products/{handle}`
  - `/collections/{handle}`
  - `/pages/{handle}`
  - `/blogs/{blog}/{article}`
  - `/policies/privacy-policy`
  - `/policies/terms-of-service`
  - `/policies/refund-policy`
- The store exposes sitemap indexes for pages, products, collections, blogs, articles, and agentic discovery.
- Public HTML and metadata are crawlable. Cart and checkout are transactional and intentionally excluded from sitemap-style public crawling.

## Constraints and Implications

- There is no existing backend or database to preserve.
- The reconstruction requires a new application and database.
- The user provided no authorized asset export or source catalog.
- Public reference assets may be inspected for visual audit, but copying third-party or Shopify-hosted branded assets must be limited to assets the user is authorized to reuse.
- No Razorpay credentials or database connection details were found.
- Shopify's public reference must not be treated as source code or a backend implementation specification.

## Recommended Stack

- Next.js App Router
- React and TypeScript
- PostgreSQL
- Prisma or an existing-compatible ORM, if introduced after environment selection
- Next.js Server Components and Server Actions
- Route Handlers for webhooks and APIs
- Razorpay Checkout
- Playwright for end-to-end and visual testing

## Initial Architecture Plan

- Public storefront:
  - `/`
  - `/shop` or `/collections`
  - `/collections/[slug]`
  - `/products/[slug]`
  - `/search`
  - `/cart`
  - `/account`
  - `/checkout`
  - `/pages/[slug]`
  - `/blogs/[slug]`
  - `/policies/[slug]`
- Admin dashboard:
  - `/admin/login`
  - `/admin`
  - `/admin/products`
  - `/admin/categories`
  - `/admin/inventory`
  - `/admin/orders`
  - `/admin/customers`
  - `/admin/blogs`
  - `/admin/invoices`
  - `/admin/payments`
  - `/admin/refunds`
  - `/admin/coupons`
  - `/admin/banners`
  - `/admin/reports`
  - `/admin/users`
  - `/admin/settings`

## Security and Data Plan

- Server-side product validation and price calculation
- Database transactions for stock and order creation
- Secure session cookies and password hashing
- Role-based authorization enforced in Server Actions and Route Handlers
- Razorpay signature and webhook verification
- Raw webhook body verification and idempotent event processing
- Separate payment status and fulfillment status
- Environment-only credentials
- Audit logs for administrative changes

## Stop Point

Coding is intentionally stopped after the audit and implementation-plan stage. Mass implementation must wait for approval of this audit package and confirmation of data/asset ownership.
