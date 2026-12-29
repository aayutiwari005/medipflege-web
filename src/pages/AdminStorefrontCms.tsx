import { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { useStore } from '../context/StoreContext';
import type { AdminCategory, HomepageContent, HomepageSection, HomepageSlide } from '../types';
import type { MegaMenuCategory, MegaMenuItem } from '../data/megaMenuContent';

type CmsTab = 'categories' | 'menu' | 'homepage';

function nodeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function updateCategoryTree(
  nodes: AdminCategory[],
  id: string,
  update: (node: AdminCategory) => AdminCategory,
): AdminCategory[] {
  return nodes.map((node) =>
    node.id === id
      ? update(node)
      : { ...node, children: updateCategoryTree(node.children ?? [], id, update) },
  );
}

function removeCategoryTree(nodes: AdminCategory[], id: string): AdminCategory[] {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) => ({ ...node, children: removeCategoryTree(node.children ?? [], id) }));
}

function hasUnnamedCategory(nodes: AdminCategory[]): boolean {
  return nodes.some((node) => !node.name.trim() || hasUnnamedCategory(node.children ?? []));
}

function categoryOrder(nodes: AdminCategory[]): AdminCategory[] {
  return [...nodes]
    .sort((a, b) => a.order - b.order)
    .map((node) => ({ ...node, children: categoryOrder(node.children ?? []) }));
}

const emptyHomepage: HomepageContent = {
  heroSlides: [],
  sections: [],
  seoTitle: '',
  seoDescription: '',
};

function defaultSlide(order: number): HomepageSlide {
  return {
    image: '',
    alt: '',
    eyebrow: '',
    title: '',
    detail: '',
    category: '',
    enabled: true,
    order,
  };
}

function isMenuItem(value: unknown): value is MegaMenuItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.label === 'string' &&
    (item.href === undefined || typeof item.href === 'string') &&
    (item.children === undefined || (Array.isArray(item.children) && item.children.every(isMenuItem)));
}

function isMenuCategory(value: unknown): value is MegaMenuCategory {
  if (!value || typeof value !== 'object') return false;
  const category = value as Record<string, unknown>;
  const rowsValid = (rows: unknown) =>
    Array.isArray(rows) && rows.every((row) => Array.isArray(row) && row.every(isMenuItem));
  const badge = category.badge;
  const badgeValid = badge === undefined || (
    !!badge &&
    typeof badge === 'object' &&
    typeof (badge as Record<string, unknown>).label === 'string' &&
    ['sale', 'popular', 'offer'].includes(String((badge as Record<string, unknown>).tone))
  );
  return typeof category.label === 'string' &&
    rowsValid(category.rows) &&
    (category.accessoryRows === undefined || rowsValid(category.accessoryRows)) &&
    badgeValid;
}

const inputClass =
  'w-full rounded border border-light-outline-variant bg-white px-3 py-2 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary';

export function AdminStorefrontCms() {
  const { categoryContent, menuContent, homepageContent, updateSiteContent, showToast } = useStore();
  const [tab, setTab] = useState<CmsTab>('categories');
  const [categories, setCategories] = useState<AdminCategory[]>(categoryContent);
  const [menuJson, setMenuJson] = useState('');
  const [homepage, setHomepage] = useState<HomepageContent>(homepageContent ?? emptyHomepage);
  const [saving, setSaving] = useState(false);

  useEffect(() => setCategories(categoryContent), [categoryContent]);
  useEffect(() => setMenuJson(JSON.stringify(menuContent, null, 2)), [menuContent]);
  useEffect(() => setHomepage(homepageContent ?? emptyHomepage), [homepageContent]);

  const save = async (action: () => Promise<boolean>) => {
    setSaving(true);
    try {
      await action();
    } finally {
      setSaving(false);
    }
  };

  const saveCategories = () => {
    if (hasUnnamedCategory(categories)) {
      showToast('Add a name to every category before saving.', 'error');
      return;
    }
    void save(() => updateSiteContent({ key: 'categories', item: categoryOrder(categories) }));
  };

  const saveMenu = () => {
    let parsed: MegaMenuCategory[];
    try {
      const value: unknown = JSON.parse(menuJson);
      if (!Array.isArray(value) || !value.every(isMenuCategory)) {
        throw new Error('Menu must be an array of category objects with label and rows.');
      }
      parsed = value;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Menu JSON is invalid.', 'error');
      return;
    }
    void save(() => updateSiteContent({ key: 'menu', item: parsed }));
  };

  const saveHomepage = () => {
    if (homepage.heroSlides.some((slide) => slide.enabled && (!slide.title.trim() || !slide.image.trim()))) {
      showToast('Each enabled hero slide needs a title and image URL.', 'error');
      return;
    }
    void save(() => updateSiteContent({ key: 'homepage', item: homepage }));
  };

  const setSlide = (index: number, patch: Partial<HomepageSlide>) => {
    setHomepage((current) => ({
      ...current,
      heroSlides: current.heroSlides.map((slide, i) => i === index ? { ...slide, ...patch } : slide),
    }));
  };

  const setSection = (id: string, patch: Partial<HomepageSection>) => {
    setHomepage((current) => ({
      ...current,
      sections: current.sections.map((section) => section.id === id ? { ...section, ...patch } : section),
    }));
  };

  const renderCategory = (node: AdminCategory, depth = 0) => (
    <article
      key={node.id}
      className="rounded border border-light-outline-variant bg-white p-3"
      style={{ marginLeft: Math.min(depth, 4) * 16 }}
    >
      <div className="grid gap-3 md:grid-cols-[minmax(150px,1fr)_minmax(180px,1.3fr)_minmax(180px,1.3fr)_90px_auto]">
        <label className="text-label-sm text-light-on-surface-variant">
          Category name
          <input
            className={`${inputClass} mt-1`}
            value={node.name}
            onChange={(event) => setCategories((current) =>
              updateCategoryTree(current, node.id, (item) => ({ ...item, name: event.target.value })),
            )}
          />
        </label>
        <label className="text-label-sm text-light-on-surface-variant">
          Description
          <input
            className={`${inputClass} mt-1`}
            value={node.description}
            onChange={(event) => setCategories((current) =>
              updateCategoryTree(current, node.id, (item) => ({ ...item, description: event.target.value })),
            )}
          />
        </label>
        <label className="text-label-sm text-light-on-surface-variant">
          Image URL
          <input
            className={`${inputClass} mt-1`}
            value={node.image ?? ''}
            onChange={(event) => setCategories((current) =>
              updateCategoryTree(current, node.id, (item) => ({ ...item, image: event.target.value })),
            )}
          />
        </label>
        <label className="text-label-sm text-light-on-surface-variant">
          Position
          <input
            type="number"
            min="0"
            className={`${inputClass} mt-1`}
            value={node.order}
            onChange={(event) => setCategories((current) =>
              updateCategoryTree(current, node.id, (item) => ({ ...item, order: Number(event.target.value) || 0 })),
            )}
          />
        </label>
        <div className="flex items-end gap-2">
          <label className="flex h-10 items-center gap-2 whitespace-nowrap text-label-sm text-light-on-surface-variant">
            <input
              type="checkbox"
              checked={node.enabled}
              onChange={(event) => setCategories((current) =>
                updateCategoryTree(current, node.id, (item) => ({ ...item, enabled: event.target.checked })),
              )}
            />
            Visible
          </label>
          <button
            type="button"
            className="h-10 rounded border border-light-outline-variant px-3 text-label-sm text-light-primary hover:bg-light-surface-container-low"
            onClick={() => setCategories((current) =>
              updateCategoryTree(current, node.id, (item) => ({
                ...item,
                children: [...(item.children ?? []), {
                  id: nodeId('category'),
                  name: '',
                  description: '',
                  enabled: true,
                  order: item.children?.length ?? 0,
                  children: [],
                }],
              })),
            )}
          >
            Add child
          </button>
          <button
            type="button"
            aria-label={`Remove ${node.name || 'category'}`}
            className="h-10 rounded border border-light-outline-variant px-3 text-label-sm text-light-error hover:bg-light-error/5"
            onClick={() => {
              if (window.confirm(`Remove "${node.name || 'this category'}" and its nested categories?`)) {
                setCategories((current) => removeCategoryTree(current, node.id));
              }
            }}
          >
            Remove
          </button>
        </div>
      </div>
      {node.children?.length ? (
        <div className="mt-3 space-y-3">{categoryOrder(node.children).map((child) => renderCategory(child, depth + 1))}</div>
      ) : null}
    </article>
  );

  return (
    <AdminLayout>
      <header className="border-b border-light-outline-variant bg-white px-gutter-md py-gutter-md lg:px-gutter-xl">
        <h1 className="font-headline text-headline-md text-light-on-surface">Storefront CMS</h1>
        <p className="mt-1 text-body-sm text-light-on-surface-variant">
          Manage shared categories, navigation, homepage promotions, and SEO content.
        </p>
      </header>
      <main className="space-y-5 p-gutter-md lg:p-gutter-xl">
        <nav aria-label="Storefront content sections" className="flex flex-wrap gap-2">
          {([
            ['categories', 'Categories'],
            ['menu', 'Navigation menu'],
            ['homepage', 'Homepage'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={`rounded px-4 py-2 text-label-md ${tab === id ? 'bg-light-primary text-white' : 'border border-light-outline-variant bg-white text-light-on-surface hover:bg-light-surface-container-low'}`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === 'categories' ? (
          <section className="space-y-4 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-4 lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-lg">Product categories</h2>
                <p className="text-body-sm text-light-on-surface-variant">Categories are stored centrally and can have nested subcategories.</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded border border-light-outline-variant px-3 py-2 text-label-md text-light-primary"
                  onClick={() => setCategories((current) => [...current, {
                    id: nodeId('category'),
                    name: '',
                    description: '',
                    enabled: true,
                    order: current.length,
                    children: [],
                  }])}
                >
                  Add category
                </button>
                <button type="button" disabled={saving} onClick={saveCategories} className="rounded bg-light-primary px-4 py-2 text-label-md text-white disabled:opacity-60">
                  {saving ? 'Saving…' : 'Save categories'}
                </button>
              </div>
            </div>
            <div className="space-y-3">
              {categoryOrder(categories).map((category) => renderCategory(category))}
              {categories.length === 0 && <p className="rounded bg-light-surface-container-low p-4 text-body-sm text-light-on-surface-variant">No managed categories yet. Add one or import the initial storefront content.</p>}
            </div>
          </section>
        ) : null}

        {tab === 'menu' ? (
          <section className="space-y-4 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-4 lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-lg">Main navigation</h2>
                <p className="text-body-sm text-light-on-surface-variant">Edit menu labels and nested entries as JSON. Keep the existing rows and children structure.</p>
              </div>
              <button type="button" disabled={saving} onClick={saveMenu} className="rounded bg-light-primary px-4 py-2 text-label-md text-white disabled:opacity-60">
                {saving ? 'Saving…' : 'Save menu'}
              </button>
            </div>
            <textarea
              aria-label="Navigation menu JSON"
              className={`${inputClass} min-h-[420px] font-mono text-[13px] leading-5`}
              spellCheck={false}
              value={menuJson}
              onChange={(event) => setMenuJson(event.target.value)}
            />
          </section>
        ) : null}

        {tab === 'homepage' ? (
          <div className="space-y-5">
            <section className="space-y-4 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-4 lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-title text-title-lg">Hero promotions and SEO</h2>
                  <p className="text-body-sm text-light-on-surface-variant">Only enabled slides appear in the storefront carousel.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setHomepage((current) => ({ ...current, heroSlides: [...current.heroSlides, defaultSlide(current.heroSlides.length)] }))}
                    className="rounded border border-light-outline-variant px-3 py-2 text-label-md text-light-primary"
                  >
                    Add hero slide
                  </button>
                  <button type="button" disabled={saving} onClick={saveHomepage} className="rounded bg-light-primary px-4 py-2 text-label-md text-white disabled:opacity-60">
                    {saving ? 'Saving…' : 'Save homepage'}
                  </button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="text-label-sm text-light-on-surface-variant">SEO title<input className={`${inputClass} mt-1`} value={homepage.seoTitle ?? ''} onChange={(event) => setHomepage((current) => ({ ...current, seoTitle: event.target.value }))} /></label>
                <label className="text-label-sm text-light-on-surface-variant">SEO description<input className={`${inputClass} mt-1`} value={homepage.seoDescription ?? ''} onChange={(event) => setHomepage((current) => ({ ...current, seoDescription: event.target.value }))} /></label>
              </div>
              <div className="space-y-3">
                {homepage.heroSlides.map((slide, index) => (
                  <article key={`${slide.order}-${index}`} className="space-y-3 rounded border border-light-outline-variant p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-md">Slide {index + 1}</h3>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 text-label-sm"><input type="checkbox" checked={slide.enabled} onChange={(event) => setSlide(index, { enabled: event.target.checked })} />Enabled</label>
                        <button type="button" aria-label={`Remove slide ${index + 1}`} onClick={() => setHomepage((current) => ({ ...current, heroSlides: current.heroSlides.filter((_, i) => i !== index).map((item, order) => ({ ...item, order })) }))} className="text-label-sm text-light-error">Remove</button>
                      </div>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <label className="text-label-sm text-light-on-surface-variant">Image URL<input className={`${inputClass} mt-1`} value={slide.image} onChange={(event) => setSlide(index, { image: event.target.value })} /></label>
                      <label className="text-label-sm text-light-on-surface-variant">Image alt text<input className={`${inputClass} mt-1`} value={slide.alt} onChange={(event) => setSlide(index, { alt: event.target.value })} /></label>
                      <label className="text-label-sm text-light-on-surface-variant">Eyebrow<input className={`${inputClass} mt-1`} value={slide.eyebrow} onChange={(event) => setSlide(index, { eyebrow: event.target.value })} /></label>
                      <label className="text-label-sm text-light-on-surface-variant">Title<input className={`${inputClass} mt-1`} value={slide.title} onChange={(event) => setSlide(index, { title: event.target.value })} /></label>
                      <label className="text-label-sm text-light-on-surface-variant">Detail<input className={`${inputClass} mt-1`} value={slide.detail} onChange={(event) => setSlide(index, { detail: event.target.value })} /></label>
                      <label className="text-label-sm text-light-on-surface-variant">Shop category<input className={`${inputClass} mt-1`} value={slide.category} onChange={(event) => setSlide(index, { category: event.target.value })} /></label>
                    </div>
                  </article>
                ))}
                {homepage.heroSlides.length === 0 && <p className="rounded bg-light-surface-container-low p-4 text-body-sm text-light-on-surface-variant">No hero slides configured.</p>}
              </div>
            </section>
            <section className="space-y-4 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-4 lg:p-6">
              <div>
                <h2 className="font-title text-title-lg">Homepage section visibility</h2>
                <p className="text-body-sm text-light-on-surface-variant">Enable, rename, and reorder sections supported by the storefront.</p>
              </div>
              <div className="space-y-2">
                {[...homepage.sections].sort((a, b) => a.order - b.order).map((section, index) => (
                  <div key={section.id} className="grid gap-3 rounded border border-light-outline-variant p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                    <input aria-label={`Section ${index + 1} title`} className={inputClass} value={section.title} onChange={(event) => setSection(section.id, { title: event.target.value })} />
                    <label className="flex items-center gap-2 text-label-sm"><input type="checkbox" checked={section.enabled} onChange={(event) => setSection(section.id, { enabled: event.target.checked })} />Visible</label>
                    <div className="flex items-center gap-3">
                      <button type="button" disabled={index === 0} onClick={() => setHomepage((current) => {
                        const sorted = [...current.sections].sort((a, b) => a.order - b.order);
                        [sorted[index - 1], sorted[index]] = [sorted[index], sorted[index - 1]];
                        return { ...current, sections: sorted.map((item, order) => ({ ...item, order })) };
                      })} aria-label={`Move section ${index + 1} up`} className="text-label-sm text-light-primary disabled:opacity-40">↑</button>
                      <button type="button" disabled={index === homepage.sections.length - 1} onClick={() => setHomepage((current) => {
                        const sorted = [...current.sections].sort((a, b) => a.order - b.order);
                        [sorted[index], sorted[index + 1]] = [sorted[index + 1], sorted[index]];
                        return { ...current, sections: sorted.map((item, order) => ({ ...item, order })) };
                      })} aria-label={`Move section ${index + 1} down`} className="text-label-sm text-light-primary disabled:opacity-40">↓</button>
                    </div>
                  </div>
                ))}
                {homepage.sections.length === 0 ? <p className="text-body-sm text-light-on-surface-variant">No storefront sections are configured. Import the initial storefront seed to populate the supported sections.</p> : null}
              </div>
            </section>
          </div>
        ) : null}
      </main>
    </AdminLayout>
  );
}
