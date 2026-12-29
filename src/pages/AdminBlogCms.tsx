import React, { useMemo, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { SmartImage } from '../components/SmartImage';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/assets';
import { BlogArticle } from '../types';

type BlogFilter = 'all' | 'published' | 'draft';

const CATEGORY_IMAGES: Array<{ label: string; img: string }> = [
  { label: 'Respiratory Care', img: IMAGES.oxygenConcentrator },
  { label: 'Homecare', img: IMAGES.cpapAirsense },
  { label: 'Diagnostic & Imaging', img: IMAGES.ecgMachine },
  { label: 'ICU / Critical Care', img: IMAGES.patientMonitor },
];

export function AdminBlogCms() {
  const { blogs, upsertBlog, showToast, navigate } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<BlogFilter>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Respiratory Care');
  const [author, setAuthor] = useState('Dr. R. Nair');
  const [summary, setSummary] = useState('');
  const [img, setImg] = useState<string>(IMAGES.oxygenConcentrator);

  const stats = useMemo(() => {
    const published = blogs.filter((b) => b.status === 'published').length;
    const drafts = blogs.filter((b) => b.status === 'draft').length;
    const totalReads = blogs.reduce((sum, blog) => sum + blog.reads, 0);
    return { published, drafts, totalReads };
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const matchStatus = filter === 'all' || b.status === filter;
      const matchSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [blogs, search, filter]);

  const openModal = (article?: BlogArticle) => {
    if (article) {
      setEditingId(article.id);
      setTitle(article.title);
      setCategory(article.category);
      setAuthor(article.author);
      setSummary(article.summary);
      setImg(article.img);
    } else {
      setEditingId(undefined);
      setTitle('');
      setCategory('Respiratory Care');
      setAuthor('Dr. R. Nair');
      setSummary('');
      setImg(IMAGES.oxygenConcentrator);
    }
    setModalOpen(true);
  };

  const handleSave = async (status: 'published' | 'draft') => {
    if (!title.trim()) {
      showToast('Enter an article title first', 'error');
      return;
    }
    const saved = await upsertBlog({
      id: editingId,
      title: title.trim(),
      category: category.trim() || 'Respiratory Care',
      author: author.trim() || 'Biomed Team',
      summary: summary.trim() || 'Clinical buying guide and maintenance checklist by Medikart specialists.',
      img,
      status,
    });
    if (saved) setModalOpen(false);
  };

  return (
    <AdminLayout
      mobilePrimaryAction={
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-1 rounded bg-light-primary text-light-on-primary px-gutter-sm py-gutter-xs font-label text-label-sm"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            edit_square
          </span>
          <span>New</span>
        </button>
      }
    >
      {/* Top Bar */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Healthcare Blog &amp; Clinical Guides CMS
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Publish SEO buying guides, equipment maintenance articles, and clinical advisories
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate({ area: 'storefront', page: 'home' })}
            className="hidden sm:inline-flex items-center gap-gutter-xs rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              open_in_new
            </span>
            <span>Preview on Home</span>
          </button>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              edit_square
            </span>
            <span>New Article</span>
          </button>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* 3 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Published Articles
            </span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">
              {stats.published}
            </span>
            <span className="font-label text-label-sm text-success">
              Live on storefront guides section
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Drafts in Review
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {stats.drafts}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Awaiting clinical sign-off
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Monthly Organic Reads
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {stats.totalReads.toLocaleString('en-IN')}
            </span>
            <span className="font-label text-label-sm text-success">+22% MoM traffic</span>
          </article>
        </section>

        {/* Filter Bar */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search article title or category..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </div>
          <div
            className="flex items-center gap-gutter-xs"
            role="group"
            aria-label="Article status filter"
          >
            {(
              [
                { id: 'all', label: `All (${blogs.length})` },
                { id: 'published', label: 'Published' },
                { id: 'draft', label: 'Draft' },
              ] as Array<{ id: BlogFilter; label: string }>
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm transition-colors ${
                  filter === pill.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </section>

        {/* Desktop Articles Table */}
        <section className="hidden md:block rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <tr>
                  <th className="px-gutter-lg py-gutter-sm">Article</th>
                  <th className="px-gutter-lg py-gutter-sm">Category</th>
                  <th className="px-gutter-lg py-gutter-sm">Author &amp; Date</th>
                  <th className="px-gutter-lg py-gutter-sm">Reads</th>
                  <th className="px-gutter-lg py-gutter-sm">Status</th>
                  <th className="px-gutter-lg py-gutter-sm text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {filtered.map((article) => (
                  <tr key={article.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex items-center gap-gutter-md">
                        <SmartImage
                          src={article.img}
                          alt={article.title}
                          fallbackIcon="article"
                          className="w-12 h-12 rounded object-cover border border-light-outline-variant shrink-0"
                        />
                        <div className="flex flex-col">
                          <span className="font-title text-title-sm text-light-on-surface">
                            {article.title}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                            {article.summary}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-light-on-surface-variant whitespace-nowrap">
                      {article.category}
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-light-on-surface-variant whitespace-nowrap">
                      {article.author} • {article.date}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-title text-title-sm tabular-nums text-light-on-surface">
                      {article.reads > 0 ? article.reads.toLocaleString('en-IN') : '—'}
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      {article.status === 'published' ? (
                        <span className="rounded-sm bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                          Published
                        </span>
                      ) : (
                        <span className="rounded-sm bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-0.5 font-label text-label-sm">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-right">
                      <button
                        type="button"
                        onClick={() => openModal(article)}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant"
                    >
                      No articles match the current search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Mobile Articles Card List */}
        <section className="md:hidden flex flex-col gap-gutter-sm">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start gap-gutter-md">
                <SmartImage
                  src={article.img}
                  alt={article.title}
                  fallbackIcon="article"
                  className="w-14 h-14 rounded object-cover border border-light-outline-variant shrink-0"
                />
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="font-title text-title-sm text-light-on-surface">
                    {article.title}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {article.category} • {article.author}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {article.date} • {article.reads > 0 ? `${article.reads.toLocaleString('en-IN')} reads` : 'Draft'}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant">
                {article.status === 'published' ? (
                  <span className="rounded-sm bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                    Published
                  </span>
                ) : (
                  <span className="rounded-sm bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-0.5 font-label text-label-sm">
                    Draft
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => openModal(article)}
                  className="rounded border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-primary"
                >
                  Edit Article
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* New / Edit Article Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-inverse-surface/60"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {editingId ? 'Edit Article' : 'New Blog Article'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSave('published');
              }}
              className="flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="blog-title-input"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Article Title
                </label>
                <input
                  id="blog-title-input"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter clinical guide title..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="blog-cat-input"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Category
                  </label>
                  <select
                    id="blog-cat-input"
                    value={category}
                    onChange={(e) => {
                      const next = e.target.value;
                      setCategory(next);
                      const match = CATEGORY_IMAGES.find((c) => c.label === next);
                      if (match && !editingId) setImg(match.img);
                    }}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-light-primary"
                  >
                    {CATEGORY_IMAGES.map((c) => (
                      <option key={c.label} value={c.label}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="blog-author-input"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Clinical Author
                  </label>
                  <input
                    id="blog-author-input"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Dr. R. Nair"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-light-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="blog-body-input"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Article Summary / Body
                </label>
                <textarea
                  id="blog-body-input"
                  rows={4}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Write clinical guide content..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => handleSave('draft')}
                  className="rounded border border-light-outline-variant px-gutter-lg py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  className="rounded bg-light-primary text-light-on-primary px-gutter-lg py-gutter-xs font-label text-label-md hover:bg-light-primary-container"
                >
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
