# SEO deployment

The storefront uses Vite/React with the PHP API. For crawlable page-specific metadata and HTTP 404 responses, deploy the built `dist` directory as the site document root with PHP and Apache `mod_rewrite` enabled.

1. Set `site_url` in the API's `config.php` to the canonical HTTPS origin (for example, `https://medipflege.com`).
2. Build the frontend with `npm run build` and deploy the contents of `dist` to the site document root. Vite copies `router.php`, `.htaccess`, `robots.txt`, the web manifest, and favicon assets from `public`.
3. Keep the API directory adjacent to the frontend directory, or set the PHP environment variable `MEDIPFLEGE_API_PATH` to its absolute path. The Apache account needs read access to the API library and database configuration.
4. Allow `.htaccess` overrides for the document root. `public/.htaccess` routes page requests through `router.php`, serves real assets directly, and uses the PHP renderer as the directory index.
5. If the canonical domain differs from `https://medipflege.com`, update `public/robots.txt` to reference `https://<canonical-domain>/sitemap.xml` before deployment.

The root sitemap is generated from published, indexable products and enabled/product categories in the database. Cart, checkout, account, admin, search, and missing-product pages are not indexed. In Vite development mode, metadata is client-rendered; server-rendered metadata and HTTP status handling require the PHP/Apache deployment above.
