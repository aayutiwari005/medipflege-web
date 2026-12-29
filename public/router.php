<?php
declare(strict_types=1);

$siteUrl = rtrim((string)(getenv('VITE_SITE_URL') ?: 'https://medipflege.com'), '/');
$apiRoot = getenv('MEDIPFLEGE_API_PATH') ?: dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'medipflege-api';
$apiLibrary = $apiRoot . DIRECTORY_SEPARATOR . 'api' . DIRECTORY_SEPARATOR . 'lib.php';
$templatePath = __DIR__ . DIRECTORY_SEPARATOR . 'index.html';

if (!is_file($apiLibrary) || !is_file($templatePath)) {
    http_response_code(500);
    exit('The SEO page renderer is not configured.');
}

require_once $apiLibrary;

function seo_escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function seo_absolute_url(string $value, string $fallback): string
{
    $candidate = trim($value) !== '' ? trim($value) : $fallback;
    if (str_starts_with($candidate, '/') && !str_starts_with($candidate, '//')) {
        return rtrim((string)(getenv('VITE_SITE_URL') ?: 'https://medipflege.com'), '/') . $candidate;
    }
    return preg_match('#^https?://#i', $candidate) ? $candidate : $fallback;
}

function seo_set_meta(string $html, string $attribute, string $key, string $value): string
{
    $pattern = '~<meta\s+' . preg_quote($attribute, '~') . '="' . preg_quote($key, '~') . '"[^>]*>~i';
    $replacement = '<meta ' . $attribute . '="' . seo_escape($key) . '" content="' . seo_escape($value) . '" />';
    if (preg_match($pattern, $html) === 1) {
        return (string)preg_replace($pattern, $replacement, $html, 1);
    }
    return (string)preg_replace('~</head>~i', '    ' . $replacement . "\n  </head>", $html, 1);
}

function seo_category_by_name(mixed $nodes, string $name): ?array
{
    if (!is_array($nodes)) return null;
    foreach ($nodes as $node) {
        if (!is_array($node)) continue;
        if (($node['enabled'] ?? false) === true && mb_strtolower((string)($node['name'] ?? '')) === mb_strtolower($name)) {
            return $node;
        }
        $found = seo_category_by_name($node['children'] ?? [], $name);
        if ($found !== null) return $found;
    }
    return null;
}

function seo_slug(string $value): string
{
    $value = strtolower(trim($value));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $value);
    return trim(is_string($slug) ? $slug : '', '-');
}

try {
    $siteConfig = app_config();
    $siteUrl = rtrim((string)($siteConfig['site_url'] ?? $siteUrl), '/');
    $requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $path = '/' . trim((string)$requestPath, '/');
    if ($path === '//') $path = '/';
    $segments = array_values(array_filter(explode('/', trim($path, '/')), static fn(string $part): bool => $part !== ''));
    $decodedSegments = array_map('rawurldecode', $segments);
    $seoData = get_site_content('seo');
    $seoPages = is_array($seoData['pages'] ?? null) ? $seoData['pages'] : [];
    if ($path === '/sitemap.xml') {
        $urls = [];
        $addUrl = static function (string $url, ?string $lastModified = null) use (&$urls): void {
            $urls[$url] = $lastModified;
        };
        foreach (['home' => '/', 'catalog' => '/catalog'] as $key => $fallbackPath) {
            $customUrl = trim((string)($seoPages[$key]['canonicalUrl'] ?? ''));
            if (($seoPages[$key]['index'] ?? true) !== false) {
                $addUrl($customUrl !== '' ? $customUrl : $siteUrl . $fallbackPath);
            }
        }
        $categoryContent = get_site_content('categories');
        $visitCategories = static function (mixed $nodes) use (&$visitCategories, $seoPages, $siteUrl, $addUrl): void {
            if (!is_array($nodes)) return;
            foreach ($nodes as $node) {
                if (!is_array($node)) continue;
                $id = (string)($node['id'] ?? '');
                $name = trim((string)($node['name'] ?? ''));
                $settings = $seoPages['category:' . $id] ?? [];
                if (($node['enabled'] ?? false) === true && $name !== '' && ($settings['index'] ?? true) !== false) {
                    $customUrl = trim((string)($settings['canonicalUrl'] ?? ''));
                    $addUrl($customUrl !== '' ? $customUrl : $siteUrl . '/category/' . rawurlencode($name));
                }
                $visitCategories($node['children'] ?? []);
            }
        };
        $visitCategories($categoryContent);
        $productRows = db()->query('SELECT id, payload, updated_at FROM products WHERE published = 1 ORDER BY id')->fetchAll();
        foreach ($productRows as $row) {
            $item = db_record($row);
            foreach ([(string)($item['category'] ?? ''), (string)($item['adminCategory'] ?? '')] as $categoryName) {
                if ($categoryName === '') continue;
                $managedCategory = seo_category_by_name($categoryContent, $categoryName);
                $categoryKey = $managedCategory['id'] ?? seo_slug($categoryName);
                $settings = $seoPages['category:' . $categoryKey] ?? [];
                if (($settings['index'] ?? true) === false) continue;
                $customUrl = trim((string)($settings['canonicalUrl'] ?? ''));
                $addUrl($customUrl !== '' ? $customUrl : $siteUrl . '/category/' . rawurlencode($categoryName));
            }
            if (($item['seoIndex'] ?? true) === false) continue;
            $customUrl = trim((string)($item['canonicalUrl'] ?? ''));
            $url = $customUrl !== '' ? $customUrl : $siteUrl . '/products/' . rawurlencode($row['id']);
            $addUrl($url, (string)$row['updated_at']);
        }
        header('Content-Type: application/xml; charset=utf-8');
        header('Cache-Control: public, max-age=900');
        echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
        foreach ($urls as $url => $lastModified) {
            echo '  <url><loc>' . htmlspecialchars($url, ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</loc>';
            if (is_string($lastModified) && $lastModified !== '') {
                echo '<lastmod>' . htmlspecialchars(date('Y-m-d', strtotime($lastModified)), ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</lastmod>';
            }
            echo "</url>\n";
        }
        echo '</urlset>';
        exit;
    }
    $pageSeo = [];
    $pagePath = $path;
    $title = 'Medical Equipment, Homecare & Hospital Supplies | Medikart';
    $description = 'Explore medical equipment, respiratory care devices, homecare products, and hospital supplies at Medikart HealthCare.';
    $ogType = 'website';
    $product = null;
    $category = null;
    $breadcrumbs = [['name' => 'Home', 'url' => $siteUrl . '/']];
    $private = false;
    $notFound = false;

    if ($path === '/') {
        $pagePath = '/';
        $pageSeo = $seoPages['home'] ?? [];
        $homeContent = get_site_content('homepage');
        $title = (string)($pageSeo['title'] ?? $homeContent['seoTitle'] ?? $title);
        $description = (string)($pageSeo['description'] ?? $homeContent['seoDescription'] ?? $description);
    } elseif ($path === '/catalog') {
        $pageSeo = $seoPages['catalog'] ?? [];
        $title = (string)($pageSeo['title'] ?? 'Medical Equipment Catalog | Medikart HealthCare');
        $description = (string)($pageSeo['description'] ?? 'Browse medical equipment and healthcare supplies by category, brand, availability, and price.');
        $breadcrumbs[] = ['name' => 'Catalog', 'url' => $siteUrl . '/catalog'];
    } elseif (($segments[0] ?? '') === 'category' && count($segments) === 2) {
        $categoryContent = get_site_content('categories');
        $category = seo_category_by_name($categoryContent, $decodedSegments[1]);
        if ($category === null) {
            $productRows = db()->query('SELECT payload FROM products WHERE published = 1')->fetchAll();
            foreach ($productRows as $row) {
                $item = db_record($row);
                foreach ([(string)($item['category'] ?? ''), (string)($item['adminCategory'] ?? '')] as $categoryName) {
                    if ($categoryName !== '' && mb_strtolower($categoryName) === mb_strtolower($decodedSegments[1])) {
                        $category = [
                            'id' => seo_slug($categoryName),
                            'name' => $categoryName,
                            'description' => '',
                            'enabled' => true,
                        ];
                        break 2;
                    }
                }
            }
        }
        if ($category === null) {
            $notFound = true;
        } else {
            $pageSeo = $seoPages['category:' . (string)$category['id']] ?? [];
            $title = (string)($pageSeo['title'] ?? $category['name'] . ' Medical Equipment | Medikart HealthCare');
            $description = (string)($pageSeo['description'] ?? $category['description'] ?? 'Browse healthcare equipment and supplies.');
            $breadcrumbs[] = ['name' => $category['name'], 'url' => $siteUrl . '/category/' . rawurlencode($category['name'])];
        }
    } elseif (($segments[0] ?? '') === 'products' && count($segments) === 2) {
        $statement = db()->prepare('SELECT payload FROM products WHERE id = :id AND published = 1 LIMIT 1');
        $statement->execute(['id' => $decodedSegments[1]]);
        $row = $statement->fetch();
        if (!$row) {
            $notFound = true;
        } else {
            $product = db_record($row);
            $title = (string)($product['seoTitle'] ?? $product['name'] . ' | Medikart HealthCare');
            $description = (string)($product['seoDescription'] ?? $product['description'] ?? $product['shortSubtitle'] ?? 'Product details and specifications from Medikart HealthCare.');
            $pageSeo = [
                'canonicalUrl' => $product['canonicalUrl'] ?? '',
                'index' => $product['seoIndex'] ?? true,
                'follow' => $product['seoFollow'] ?? true,
                'ogTitle' => $product['ogTitle'] ?? '',
                'ogDescription' => $product['ogDescription'] ?? '',
                'ogImage' => $product['ogImage'] ?? $product['img'] ?? '',
            ];
            $ogType = 'product';
            $breadcrumbs[] = [
                'name' => (string)($product['category'] ?? 'Catalog'),
                'url' => $siteUrl . '/category/' . rawurlencode((string)($product['category'] ?? 'Catalog')),
            ];
            $breadcrumbs[] = ['name' => (string)$product['name'], 'url' => $siteUrl . $path];
        }
    } elseif (in_array($segments[0] ?? '', ['cart', 'checkout', 'account', 'admin'], true)) {
        $private = true;
        $pageKey = $segments[0] === 'account' ? 'account' : $segments[0];
        $pageSeo = $seoPages[$pageKey] ?? [];
        $title = (string)($pageSeo['title'] ?? ucfirst($pageKey) . ' | Medikart');
        $description = (string)($pageSeo['description'] ?? 'Manage your Medikart account and order details.');
    } else {
        $notFound = true;
    }

    if (isset($_GET['q']) || isset($_GET['search'])) $private = true;
    if ($notFound) {
        http_response_code(404);
        $title = 'Page not found | Medikart HealthCare';
        $description = 'The requested page could not be found.';
    } else {
        http_response_code(200);
    }

    $canonicalPath = $notFound || $private ? '' : seo_absolute_url((string)($pageSeo['canonicalUrl'] ?? ''), $siteUrl . $pagePath);
    $index = !$notFound && !$private && ($pageSeo['index'] ?? true) !== false;
    $follow = !$notFound && !$private && ($pageSeo['follow'] ?? true) !== false;
    $robots = ($index ? 'index' : 'noindex') . ',' . ($follow ? 'follow' : 'nofollow');
    header('X-Robots-Tag: ' . $robots);
    header('Cache-Control: public, max-age=60');

    $ogTitle = trim((string)($pageSeo['ogTitle'] ?? '')) ?: $title;
    $ogDescription = trim((string)($pageSeo['ogDescription'] ?? '')) ?: $description;
    $ogImage = seo_absolute_url((string)($pageSeo['ogImage'] ?? ''), $siteUrl . '/og-medipflege.png');

    $schemas = [];
    if (!$private && !$notFound) {
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => 'Medikart HealthCare',
            'url' => $siteUrl . '/',
            'logo' => $siteUrl . '/android-chrome-512x512.png',
            'email' => 'info@medipflege.com',
            'telephone' => '+91 88264 93089',
            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => '1/5, Basement, Vikram Vihar, Lajpat Nagar 4',
                'addressLocality' => 'New Delhi',
                'addressRegion' => 'Delhi',
                'postalCode' => '110024',
                'addressCountry' => 'IN',
            ],
        ];
        $schemas[] = ['@context' => 'https://schema.org', '@type' => 'WebSite', 'name' => 'Medikart HealthCare', 'url' => $siteUrl . '/'];
        $schemas[] = [
            '@context' => 'https://schema.org',
            '@type' => 'WebPage',
            'name' => $title,
            'description' => $description,
            'url' => $canonicalPath,
            'isPartOf' => ['@type' => 'WebSite', 'name' => 'Medikart HealthCare', 'url' => $siteUrl . '/'],
        ];
        if ($product !== null && $canonicalPath !== '') {
            $offer = [
                '@type' => 'Offer',
                'url' => $canonicalPath,
                'priceCurrency' => 'INR',
                'price' => number_format((float)$product['price'], 2, '.', ''),
                'availability' => (int)($product['stock'] ?? 0) > 0
                    ? 'https://schema.org/InStock'
                    : 'https://schema.org/OutOfStock',
            ];
            $productSchema = [
                '@context' => 'https://schema.org',
                '@type' => 'Product',
                'name' => $product['name'],
                'description' => $product['description'] ?? $product['shortSubtitle'] ?? null,
                'image' => [seo_absolute_url((string)($product['img'] ?? ''), $ogImage)],
                'sku' => $product['sku'] ?? null,
                'category' => $product['adminCategory'] ?? $product['category'] ?? null,
                'brand' => !empty($product['brand']) ? ['@type' => 'Brand', 'name' => $product['brand']] : null,
                'offers' => $offer,
            ];
            $schemas[] = array_filter($productSchema, static fn(mixed $value): bool => $value !== null);
        }
        if (count($breadcrumbs) > 1) {
            $schemas[] = [
                '@context' => 'https://schema.org',
                '@type' => 'BreadcrumbList',
                'itemListElement' => array_map(
                    static fn(array $crumb, int $index): array => [
                        '@type' => 'ListItem',
                        'position' => $index + 1,
                        'name' => $crumb['name'],
                        'item' => $crumb['url'],
                    ],
                    $breadcrumbs,
                    array_keys($breadcrumbs),
                ),
            ];
        }
    }

    $template = file_get_contents($templatePath);
    if ($template === false) throw new RuntimeException('The frontend HTML shell could not be read.');
    $html = preg_replace('~<title>.*?</title>~is', '<title>' . seo_escape($title) . '</title>', $template, 1) ?? $template;
    $html = seo_set_meta($html, 'name', 'description', $description);
    $html = seo_set_meta($html, 'name', 'robots', $robots);
    $html = seo_set_meta($html, 'name', 'googlebot', $robots);
    $html = seo_set_meta($html, 'property', 'og:title', $ogTitle);
    $html = seo_set_meta($html, 'property', 'og:description', $ogDescription);
    $html = seo_set_meta($html, 'property', 'og:type', $ogType);
    $html = seo_set_meta($html, 'property', 'og:site_name', 'Medikart HealthCare');
    $html = seo_set_meta($html, 'property', 'og:image', $ogImage);
    $html = seo_set_meta($html, 'name', 'twitter:card', 'summary_large_image');
    $html = seo_set_meta($html, 'name', 'twitter:title', $ogTitle);
    $html = seo_set_meta($html, 'name', 'twitter:description', $ogDescription);
    $html = seo_set_meta($html, 'name', 'twitter:image', $ogImage);

    $canonicalPattern = '~<link\s+rel="canonical"[^>]*>~i';
    if ($canonicalPath !== '') {
        $link = '<link rel="canonical" href="' . seo_escape($canonicalPath) . '" />';
        $html = preg_match($canonicalPattern, $html) === 1
            ? (string)preg_replace($canonicalPattern, $link, $html, 1)
            : (string)preg_replace('~</head>~i', '    ' . $link . "\n  </head>", $html, 1);
        $html = seo_set_meta($html, 'property', 'og:url', $canonicalPath);
    } else {
        $html = (string)preg_replace($canonicalPattern, '', $html);
        $html = (string)preg_replace('~<meta\s+property="og:url"[^>]*>~i', '', $html);
    }
    $jsonLd = json_encode($schemas, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR);
    $script = '<script id="seo-jsonld" type="application/ld+json">' . $jsonLd . '</script>';
    $html = (string)preg_replace('~</head>~i', '    ' . $script . "\n  </head>", $html, 1);
    echo $html;
} catch (Throwable $exception) {
    error_log('[medipflege-seo] ' . $exception->getMessage());
    http_response_code(503);
    header('X-Robots-Tag: noindex, nofollow');
    echo 'SEO page rendering is temporarily unavailable.';
}
