import { useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { useStore } from '../context/StoreContext';
import { DEFAULT_OG_IMAGE, DEFAULT_SEO_SETTINGS, SITE_URL, slugify } from '../seo/defaults';
import type { PageSeo, Product, SeoSettings } from '../types';

type SeoTarget = { key: string; label: string; path: string; kind: 'page' | 'category' };

function flattenCategories(nodes: ReturnType<typeof useStore>['categoryContent']): ReturnType<typeof useStore>['categoryContent'] {
  return nodes.flatMap((node) => [
    ...(node.enabled ? [node] : []),
    ...flattenCategories(node.children ?? []),
  ]);
}

function canonicalFor(path: string, value?: string) {
  const candidate = value?.trim() || path;
  try {
    return new URL(candidate, `${SITE_URL}/`).toString();
  } catch {
    return new URL(path, `${SITE_URL}/`).toString();
  }
}

const fieldClass = 'mt-1 w-full rounded border border-light-outline-variant bg-white px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary';

export function AdminSeo() {
  const { products, categoryContent, seoSettings, updateSiteContent, upsertProduct, adminAccount, showToast } = useStore();
  const canEditPageSeo = adminAccount?.role !== 'catalog_manager';
  const categories = useMemo(() => flattenCategories(categoryContent), [categoryContent]);
  const pageTargets = useMemo<SeoTarget[]>(() => {
    const categoryTargets = new Map<string, SeoTarget>();
    for (const category of categories) {
      categoryTargets.set(category.name.toLowerCase(), {
        key: `category:${category.id}`,
        label: `Category: ${category.name}`,
        path: `/category/${encodeURIComponent(category.name)}`,
        kind: 'category',
      });
    }
    for (const product of products) {
      for (const name of [product.category, product.adminCategory]) {
        if (!name.trim() || categoryTargets.has(name.toLowerCase())) continue;
        categoryTargets.set(name.toLowerCase(), {
          key: `category:${slugify(name)}`,
          label: `Category: ${name}`,
          path: `/category/${encodeURIComponent(name)}`,
          kind: 'category',
        });
      }
    }
    return [
      { key: 'home', label: 'Homepage', path: '/', kind: 'page' },
      { key: 'catalog', label: 'Product catalog', path: '/catalog', kind: 'page' },
      { key: 'cart', label: 'Cart (private)', path: '/cart', kind: 'page' },
      { key: 'checkout', label: 'Checkout (private)', path: '/checkout', kind: 'page' },
      { key: 'account', label: 'Customer account (private)', path: '/account/orders', kind: 'page' },
      ...categoryTargets.values(),
    ];
  }, [categories, products]);
  const [selectedTargetKey, setSelectedTargetKey] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [pageDraft, setPageDraft] = useState<PageSeo>({});
  const [productDraft, setProductDraft] = useState<Partial<Product>>({});
  const [saving, setSaving] = useState(false);

  const selectedTarget = pageTargets.find((target) => target.key === selectedTargetKey) ?? pageTargets[0];
  const selectedProduct = products.find((product) => product.id === selectedProductId);
  const pageSettings = seoSettings.pages[selectedTarget?.key] ??
    DEFAULT_SEO_SETTINGS.pages[selectedTarget?.key] ??
    {};

  useEffect(() => {
    if (!selectedTarget) return;
    setPageDraft({ ...pageSettings });
  }, [selectedTargetKey, seoSettings, selectedTarget]);

  useEffect(() => {
    if (!selectedProductId && products.length > 0) setSelectedProductId(products[0].id);
  }, [products, selectedProductId]);

  useEffect(() => {
    if (!selectedProduct) {
      setProductDraft({});
      return;
    }
    setProductDraft({
      seoTitle: selectedProduct.seoTitle ?? '',
      seoDescription: selectedProduct.seoDescription ?? '',
      canonicalUrl: selectedProduct.canonicalUrl ?? '',
      seoIndex: selectedProduct.seoIndex ?? true,
      seoFollow: selectedProduct.seoFollow ?? true,
      ogTitle: selectedProduct.ogTitle ?? '',
      ogDescription: selectedProduct.ogDescription ?? '',
      ogImage: selectedProduct.ogImage ?? '',
    });
  }, [selectedProduct]);

  const allTitles = useMemo(() => [
    ...Object.entries(seoSettings.pages).map(([key, item]) => ({ key, title: item.title?.trim() ?? '', description: item.description?.trim() ?? '' })),
    ...products.map((product) => ({ key: `product:${product.id}`, title: product.seoTitle?.trim() ?? '', description: product.seoDescription?.trim() ?? '' })),
  ], [seoSettings, products]);

  const currentTitle = selectedProduct ? String(productDraft.seoTitle ?? '') : pageDraft.title ?? '';
  const currentDescription = selectedProduct ? String(productDraft.seoDescription ?? '') : pageDraft.description ?? '';
  const currentCanonical = selectedProduct
    ? canonicalFor(`/products/${encodeURIComponent(selectedProduct.id)}`, String(productDraft.canonicalUrl ?? ''))
    : canonicalFor(selectedTarget?.path ?? '/', pageDraft.canonicalUrl);
  const currentImage = selectedProduct ? String(productDraft.ogImage ?? '') : pageDraft.ogImage ?? '';
  const duplicateTitle = currentTitle.trim() && allTitles.some((item) =>
    item.key !== (selectedProduct ? `product:${selectedProduct.id}` : selectedTargetKey) &&
    item.title.toLowerCase() === currentTitle.trim().toLowerCase(),
  );
  const duplicateDescription = currentDescription.trim() && allTitles.some((item) =>
    item.key !== (selectedProduct ? `product:${selectedProduct.id}` : selectedTargetKey) &&
    item.description.toLowerCase() === currentDescription.trim().toLowerCase(),
  );
  const invalidCanonical = (() => {
    try {
      const url = new URL(selectedProduct ? String(productDraft.canonicalUrl || currentCanonical) : pageDraft.canonicalUrl || currentCanonical);
      return !['http:', 'https:'].includes(url.protocol);
    } catch {
      return true;
    }
  })();
  const warnings = [
    !currentTitle.trim() ? 'Add a page title.' : null,
    currentTitle.trim().length > 60 ? 'Consider a title under 60 characters.' : null,
    !currentDescription.trim() ? 'Add a meta description.' : null,
    currentDescription.trim().length > 160 ? 'Consider a description under 160 characters.' : null,
    duplicateTitle ? 'This title matches another saved SEO title.' : null,
    duplicateDescription ? 'This description matches another saved SEO description.' : null,
    invalidCanonical ? 'Canonical URL must be a valid absolute HTTP or HTTPS URL.' : null,
    !currentImage.trim() ? 'The site-wide social image will be used until a page image is set.' : null,
    selectedProduct && !selectedProduct.name.trim() ? 'Product image alt text is missing because the product name is empty.' : null,
  ].filter((warning): warning is string => Boolean(warning));

  const savePage = async () => {
    const next: SeoSettings = {
      ...seoSettings,
      pages: {
        ...seoSettings.pages,
        [selectedTarget.key]: {
          ...pageDraft,
          title: pageDraft.title?.trim() ?? '',
          description: pageDraft.description?.trim() ?? '',
          canonicalUrl: pageDraft.canonicalUrl?.trim() ?? '',
          ogTitle: pageDraft.ogTitle?.trim() ?? '',
          ogDescription: pageDraft.ogDescription?.trim() ?? '',
          ogImage: pageDraft.ogImage?.trim() ?? '',
        },
      },
    };
    setSaving(true);
    try {
      await updateSiteContent({ key: 'seo', item: next });
    } finally {
      setSaving(false);
    }
  };

  const saveProductSeo = async () => {
    if (!selectedProduct) {
      showToast('Choose a product first.', 'error');
      return;
    }
    setSaving(true);
    try {
      await upsertProduct({ ...selectedProduct, ...productDraft });
    } finally {
      setSaving(false);
    }
  };

  const inputValue = (key: 'title' | 'description' | 'canonicalUrl' | 'ogTitle' | 'ogDescription' | 'ogImage') =>
    pageDraft[key] ?? '';

  return (
    <AdminLayout>
      <header className="border-b border-light-outline-variant bg-white px-gutter-md py-gutter-md lg:px-gutter-xl">
        <h1 className="font-headline text-headline-md text-light-on-surface">SEO management</h1>
        <p className="mt-1 text-body-sm text-light-on-surface-variant">
          Edit searchable page metadata and social previews. Validation is advisory and does not guarantee rankings.
        </p>
      </header>
      <main className="space-y-5 p-gutter-md lg:p-gutter-xl">
        <div className="flex flex-wrap gap-3">
          {canEditPageSeo ? (
            <label className="min-w-[240px] flex-1 text-label-sm text-light-on-surface-variant">
              Page or category
              <select value={selectedTargetKey} onChange={(event) => setSelectedTargetKey(event.target.value)} className={fieldClass}>
                {pageTargets.map((target) => <option key={target.key} value={target.key}>{target.label}</option>)}
              </select>
            </label>
          ) : null}
          <label className="min-w-[240px] flex-1 text-label-sm text-light-on-surface-variant">
            Product SEO
            <select value={selectedProductId} onChange={(event) => setSelectedProductId(event.target.value)} className={fieldClass}>
              <option value="">Select a product…</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
            </select>
          </label>
        </div>

        {canEditPageSeo && selectedTarget ? (
          <section className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
            <div className="space-y-4 rounded-lg border border-light-outline-variant bg-white p-4 lg:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-title text-title-lg">{selectedTarget.label}</h2>
                  <p className="mt-1 text-body-sm text-light-on-surface-variant">Manage metadata for the canonical route {selectedTarget.path}</p>
                </div>
                <button type="button" disabled={saving} onClick={() => void savePage()} className="rounded bg-light-primary px-4 py-2 text-label-md text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save page SEO'}</button>
              </div>
              <label className="block text-label-sm text-light-on-surface-variant">SEO title ({(pageDraft.title ?? '').length}/60)<input maxLength={180} value={inputValue('title')} onChange={(event) => setPageDraft((current) => ({ ...current, title: event.target.value }))} className={fieldClass} /></label>
              <label className="block text-label-sm text-light-on-surface-variant">Meta description ({(pageDraft.description ?? '').length}/160)<textarea rows={3} maxLength={500} value={inputValue('description')} onChange={(event) => setPageDraft((current) => ({ ...current, description: event.target.value }))} className={fieldClass} /></label>
              <label className="block text-label-sm text-light-on-surface-variant">Canonical URL<input type="url" value={inputValue('canonicalUrl')} onChange={(event) => setPageDraft((current) => ({ ...current, canonicalUrl: event.target.value }))} placeholder={canonicalFor(selectedTarget.path)} className={fieldClass} /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-label-sm text-light-on-surface-variant">Open Graph title<input maxLength={180} value={inputValue('ogTitle')} onChange={(event) => setPageDraft((current) => ({ ...current, ogTitle: event.target.value }))} className={fieldClass} /></label>
                <label className="block text-label-sm text-light-on-surface-variant">Open Graph description<input maxLength={500} value={inputValue('ogDescription')} onChange={(event) => setPageDraft((current) => ({ ...current, ogDescription: event.target.value }))} className={fieldClass} /></label>
              </div>
              <label className="block text-label-sm text-light-on-surface-variant">Social image URL<input value={inputValue('ogImage')} onChange={(event) => setPageDraft((current) => ({ ...current, ogImage: event.target.value }))} placeholder={DEFAULT_OG_IMAGE} className={fieldClass} /></label>
              <div className="flex flex-wrap gap-6 border-t border-light-outline-variant pt-4">
                <label className="flex items-center gap-2 text-label-md text-light-on-surface"><input type="checkbox" checked={pageDraft.index ?? true} onChange={(event) => setPageDraft((current) => ({ ...current, index: event.target.checked }))} />Allow indexing</label>
                <label className="flex items-center gap-2 text-label-md text-light-on-surface"><input type="checkbox" checked={pageDraft.follow ?? true} onChange={(event) => setPageDraft((current) => ({ ...current, follow: event.target.checked }))} />Allow link following</label>
              </div>
            </div>
            <div className="space-y-4">
              <section className="rounded-lg border border-light-outline-variant bg-white p-4 lg:p-5">
                <h3 className="font-title text-title-md">Search preview</h3>
                <div className="mt-4 max-w-[620px] space-y-1">
                  <p className="truncate text-[20px] text-[#1a0dab]">{pageDraft.title || 'Page title preview'}</p>
                  <p className="truncate text-[14px] text-[#006621]">{currentCanonical}</p>
                  <p className="line-clamp-3 text-[14px] leading-5 text-[#4d5156]">{pageDraft.description || 'Your page description preview will appear here.'}</p>
                </div>
              </section>
              <section className="overflow-hidden rounded-lg border border-light-outline-variant bg-white">
                <h3 className="p-4 font-title text-title-md">Social sharing preview</h3>
                <img src={currentImage || DEFAULT_OG_IMAGE} alt="" width={1200} height={630} loading="lazy" className="aspect-[1200/630] w-full bg-light-surface-container-low object-cover" />
                <div className="p-4">
                  <p className="text-[11px] uppercase text-light-on-surface-variant">{new URL(currentCanonical).host}</p>
                  <p className="mt-1 font-semibold text-light-on-surface">{pageDraft.ogTitle || pageDraft.title || 'Page title preview'}</p>
                  <p className="mt-1 line-clamp-2 text-body-sm text-light-on-surface-variant">{pageDraft.ogDescription || pageDraft.description || 'Social preview description.'}</p>
                </div>
              </section>
              <section className="rounded-lg border border-light-outline-variant bg-white p-4">
                <h3 className="font-title text-title-md">SEO checks</h3>
                {warnings.length ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-body-sm text-[#805300]">{warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
                ) : (
                  <p className="mt-2 text-body-sm text-green-700">No common metadata issues found.</p>
                )}
              </section>
            </div>
          </section>
        ) : null}

        {selectedProductId ? (
          <section className="space-y-4 rounded-lg border border-light-outline-variant bg-white p-4 lg:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-title text-title-lg">Product metadata</h2>
                <p className="mt-1 text-body-sm text-light-on-surface-variant">Saved with the product and published to its product detail page.</p>
              </div>
              <button type="button" disabled={saving || !selectedProduct} onClick={() => void saveProductSeo()} className="rounded bg-light-primary px-4 py-2 text-label-md text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save product SEO'}</button>
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <div className="space-y-3">
                <label className="block text-label-sm text-light-on-surface-variant">SEO title<input maxLength={180} value={String(productDraft.seoTitle ?? '')} onChange={(event) => setProductDraft((current) => ({ ...current, seoTitle: event.target.value }))} className={fieldClass} /></label>
                <label className="block text-label-sm text-light-on-surface-variant">Meta description<textarea rows={3} maxLength={500} value={String(productDraft.seoDescription ?? '')} onChange={(event) => setProductDraft((current) => ({ ...current, seoDescription: event.target.value }))} className={fieldClass} /></label>
                <label className="block text-label-sm text-light-on-surface-variant">Canonical URL<input value={String(productDraft.canonicalUrl ?? '')} onChange={(event) => setProductDraft((current) => ({ ...current, canonicalUrl: event.target.value }))} placeholder={selectedProduct ? canonicalFor(`/products/${encodeURIComponent(selectedProduct.id)}`) : ''} className={fieldClass} /></label>
                <label className="block text-label-sm text-light-on-surface-variant">Social image URL<input value={String(productDraft.ogImage ?? '')} onChange={(event) => setProductDraft((current) => ({ ...current, ogImage: event.target.value }))} placeholder={selectedProduct?.img} className={fieldClass} /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-label-sm text-light-on-surface-variant">Open Graph title<input value={String(productDraft.ogTitle ?? '')} onChange={(event) => setProductDraft((current) => ({ ...current, ogTitle: event.target.value }))} className={fieldClass} /></label>
                  <label className="block text-label-sm text-light-on-surface-variant">Open Graph description<input value={String(productDraft.ogDescription ?? '')} onChange={(event) => setProductDraft((current) => ({ ...current, ogDescription: event.target.value }))} className={fieldClass} /></label>
                </div>
                <div className="flex gap-6 pt-2">
                  <label className="flex items-center gap-2 text-label-md"><input type="checkbox" checked={productDraft.seoIndex ?? true} onChange={(event) => setProductDraft((current) => ({ ...current, seoIndex: event.target.checked }))} />Index page</label>
                  <label className="flex items-center gap-2 text-label-md"><input type="checkbox" checked={productDraft.seoFollow ?? true} onChange={(event) => setProductDraft((current) => ({ ...current, seoFollow: event.target.checked }))} />Follow links</label>
                </div>
              </div>
              <div className="space-y-4">
                <section className="rounded border border-light-outline-variant p-4">
                  <h3 className="font-title text-title-md">Search preview</h3>
                  <p className="mt-3 truncate text-[20px] text-[#1a0dab]">{String(productDraft.seoTitle || selectedProduct?.name || 'Product title')}</p>
                  <p className="truncate text-[14px] text-[#006621]">{currentCanonical}</p>
                  <p className="mt-1 text-[14px] leading-5 text-[#4d5156]">{String(productDraft.seoDescription || selectedProduct?.description || selectedProduct?.shortSubtitle || 'Add an accurate product summary.')}</p>
                </section>
                <section className="overflow-hidden rounded border border-light-outline-variant">
                  <h3 className="p-4 font-title text-title-md">Social sharing preview</h3>
                  <img src={String(productDraft.ogImage || selectedProduct?.img || DEFAULT_OG_IMAGE)} alt="" width={1200} height={630} loading="lazy" className="aspect-[1200/630] w-full bg-light-surface-container-low object-cover" />
                  <div className="p-4"><p className="font-semibold">{String(productDraft.ogTitle || productDraft.seoTitle || selectedProduct?.name || '')}</p><p className="mt-1 text-body-sm text-light-on-surface-variant">{String(productDraft.ogDescription || productDraft.seoDescription || selectedProduct?.shortSubtitle || '')}</p></div>
                </section>
              </div>
            </div>
          </section>
        ) : null}

        {!canEditPageSeo && !selectedProduct ? <p className="rounded border border-light-outline-variant bg-white p-4 text-body-sm text-light-on-surface-variant">No products are available for SEO editing.</p> : null}
      </main>
    </AdminLayout>
  );
}
