import React, { useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";
import { AdminLayout } from "../components/AdminLayout";
import { SmartImage } from "../components/SmartImage";
import { IMAGES } from "../data/assets";
import { Product, ProductCategory } from "../types";
import { formatINR } from "../utils/format";

interface AdminProductsProps {
  mode?: "all" | "inventory";
}

export function AdminProducts({ mode = "all" }: AdminProductsProps) {
  const { products, upsertProduct, adjustStock, showToast } = useStore();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<
    "all" | "in-stock" | "low-stock" | "out-of-stock"
  >(mode === "inventory" ? "low-stock" : "all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  // Modal Form state
  const [formName, setFormName] = useState("");
  const [formSubtitle, setFormSubtitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formPublished, setFormPublished] = useState(true);
  const [formSku, setFormSku] = useState("");
  const [formHsn, setFormHsn] = useState("90192090");
  const [formBrand, setFormBrand] = useState("Medikart");
  const [formCategory, setFormCategory] = useState("Homecare");
  const [formPrice, setFormPrice] = useState("");
  const [formMrp, setFormMrp] = useState("");
  const [formGst, setFormGst] = useState("12");
  const [formStock, setFormStock] = useState("10");
  const [saving, setSaving] = useState(false);

  const getStockStatus = (stock: number) =>
    stock === 0 ? "out-of-stock" : stock < 5 ? "low-stock" : "in-stock";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.hsn.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter !== "all" && p.adminCategory !== categoryFilter) {
        return false;
      }
      if (stockFilter !== "all" && getStockStatus(p.stock) !== stockFilter) {
        return false;
      }
      return true;
    });
  }, [products, query, categoryFilter, stockFilter]);

  const inStockCount = products.filter((p) => p.stock >= 5).length;
  const lowStockCount = products.filter(
    (p) => p.stock > 0 && p.stock < 5,
  ).length;
  const outStockCount = products.filter((p) => p.stock === 0).length;

  const openModal = (prod?: Product) => {
    if (prod) {
      setEditing(prod);
      setFormName(prod.name);
      setFormSubtitle(prod.shortSubtitle);
      setFormDescription(prod.description ?? "");
      setFormImage(prod.img);
      setFormPublished(prod.published !== false);
      setFormSku(prod.sku);
      setFormHsn(prod.hsn);
      setFormBrand(prod.brand);
      setFormCategory(prod.adminCategory);
      setFormPrice(String(prod.price));
      setFormMrp(String(prod.mrp || prod.price));
      setFormGst(String(prod.gstSlab));
      setFormStock(String(prod.stock));
    } else {
      setEditing(null);
      setFormName("");
      setFormSubtitle("");
      setFormDescription("");
      setFormImage(IMAGES.nebulizer);
      setFormPublished(true);
      setFormSku("");
      setFormHsn("90192090");
      setFormBrand("Medikart");
      setFormCategory("Homecare");
      setFormPrice("");
      setFormMrp("");
      setFormGst("12");
      setFormStock("10");
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(formPrice) || 0;
    const mrp = Number(formMrp) || price;
    const stock = Math.max(0, Number(formStock) || 0);
    if (!formName.trim() || price <= 0 || mrp < price) {
      showToast(
        "Enter a product name, a price above zero, and an MRP at least as high as the price.",
        "error",
      );
      return;
    }
    const catMap: Record<string, ProductCategory> = {
      Homecare: "Homecare",
      "ICU / Critical Care": "ICU / Critical Care",
      "Diagnostic & Imaging": "Diagnostic",
      "Hospital Furniture": "Hospital Furniture",
    };

    setSaving(true);
    try {
      const saved = await upsertProduct({
        ...editing,
        id: editing?.id,
        name: formName.trim(),
        shortSubtitle: formSubtitle.trim(),
        description: formDescription.trim(),
        sku: formSku.trim() || `MK-${Date.now().toString().slice(-5)}`,
        hsn: formHsn.trim() || "90192090",
        brand: formBrand.trim() || "Medikart",
        category: catMap[formCategory] ?? "Homecare",
        adminCategory: formCategory,
        price,
        mrp,
        gstSlab: Number(formGst) || 12,
        stock,
        img: formImage.trim() || IMAGES.nebulizer,
        published: formPublished,
        badge: editing?.badge,
        badgeTone: editing?.badgeTone,
        homeSection: editing?.homeSection,
      });
      if (saved) setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      "Name",
      "SKU",
      "HSN",
      "Brand",
      "Category",
      "Price_INR",
      "MRP_INR",
      "GST_%",
      "Stock",
    ];
    const rows = products.map((p) =>
      [
        p.name.replace(/,/g, " "),
        p.sku,
        p.hsn,
        p.brand,
        p.adminCategory,
        p.price,
        p.mrp,
        p.gstSlab,
        p.stock,
      ].join(","),
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "medikart-catalog-skus.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported medikart-catalog-skus.csv");
  };

  return (
    <AdminLayout
      mobilePrimaryAction={
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-md"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            add
          </span>
          <span>Add</span>
        </button>
      }
    >
      <header className="hidden lg:flex bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-xl py-gutter-md flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            {mode === "inventory"
              ? "Inventory & Stock Control"
              : "Products & SKUs Catalog"}
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Manage medical equipment pricing, HSN codes, GST slabs, and
            warehouse stock
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              download
            </span>
            <span>Export Catalog CSV</span>
          </button>
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              add
            </span>
            <span>Add Product</span>
          </button>
        </div>
      </header>

      <main className="p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        <div className="lg:hidden">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            {mode === "inventory" ? "Inventory Control" : "Products & SKUs"}
          </h1>
        </div>

        {/* 4 Summary Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-lg items-stretch">
          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              Total Active SKUs
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-light-primary tabular-nums">
              {products.length}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Across medical categories
            </span>
          </article>

          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              In Stock
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-success tabular-nums">
              {inStockCount}
            </span>
            <span className="font-label text-label-sm text-success">
              Ready for Jasola dispatch
            </span>
          </article>

          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              Low Stock (&lt;5 units)
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-light-tertiary tabular-nums">
              {lowStockCount}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Purchase orders queued
            </span>
          </article>

          <article className="rounded lg:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              Out of Stock
            </span>
            <span className="font-headline text-title-lg lg:text-headline-md text-light-error tabular-nums">
              {outStockCount}
            </span>
            <span className="font-label text-label-sm text-light-error">
              Hidden from instant checkout
            </span>
          </article>
        </section>

        {/* Filter & Search Bar */}
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-md">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by product name, SKU, or HSN..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface py-gutter-xs px-gutter-md focus:border-light-primary focus:ring-light-primary"
            >
              <option value="all">All Categories</option>
              <option value="Homecare">Homecare</option>
              <option value="ICU / Critical Care">ICU / Critical Care</option>
              <option value="Diagnostic & Imaging">
                Diagnostic &amp; Imaging
              </option>
              <option value="Hospital Furniture">Hospital Furniture</option>
            </select>
          </div>

          <div
            className="flex items-center gap-gutter-xs overflow-x-auto"
            role="group"
            aria-label="Stock status filter"
          >
            {[
              { id: "all" as const, label: `All (${products.length})` },
              { id: "in-stock" as const, label: "In Stock" },
              { id: "low-stock" as const, label: "Low Stock" },
              { id: "out-of-stock" as const, label: "Out of Stock" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStockFilter(pill.id)}
                className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm whitespace-nowrap ${
                  stockFilter === pill.id
                    ? "bg-light-primary text-light-on-primary"
                    : "bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </section>

        {/* Desktop Table */}
        <section className="hidden md:block rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                <tr>
                  <th className="px-gutter-lg py-gutter-sm">Product</th>
                  <th className="px-gutter-lg py-gutter-sm">SKU &amp; HSN</th>
                  <th className="px-gutter-lg py-gutter-sm">Category</th>
                  <th className="px-gutter-lg py-gutter-sm">Selling / MRP</th>
                  <th className="px-gutter-lg py-gutter-sm">GST</th>
                  <th className="px-gutter-lg py-gutter-sm">Stock</th>
                  <th className="px-gutter-lg py-gutter-sm text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {filtered.map((p) => {
                  const status = getStockStatus(p.stock);
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-light-surface-container-low/40"
                    >
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="flex items-center gap-gutter-md">
                          <div className="w-12 h-12 rounded border border-light-outline-variant overflow-hidden shrink-0">
                            <SmartImage src={p.img} alt={p.name} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-title text-title-sm text-light-on-surface">
                              {p.name}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {p.shortSubtitle}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="flex flex-col">
                          <span className="font-mono text-mono-sm text-light-primary">
                            {p.sku}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            HSN: {p.hsn}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-light-on-surface-variant">
                        {p.adminCategory}
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="flex flex-col tabular-nums">
                          <span className="font-title text-title-sm text-light-on-surface">
                            {formatINR(p.price)}
                          </span>
                          {p.mrp > 0 && (
                            <span className="font-body text-body-sm text-light-on-surface-variant line-through">
                              {formatINR(p.mrp)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-label text-label-md tabular-nums">
                        {p.gstSlab}%
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-sm px-gutter-sm py-gutter-xs font-label text-label-sm tabular-nums whitespace-nowrap ${
                              status === "out-of-stock"
                                ? "bg-light-error text-light-on-error"
                                : status === "low-stock"
                                  ? "bg-light-error-container text-light-on-error-container"
                                  : "bg-success-container text-on-success-container"
                            }`}
                          >
                            {status === "out-of-stock"
                              ? "Out of Stock (0)"
                              : status === "low-stock"
                                ? `Low: ${p.stock} left`
                                : `In Stock (${p.stock})`}
                          </span>
                          {mode === "inventory" && (
                            <div className="inline-flex items-center border border-light-outline-variant rounded">
                              <button
                                type="button"
                                aria-label="Decrease stock"
                                onClick={() => adjustStock(p.id, -1)}
                                className="px-1.5 py-0.5 hover:bg-light-surface-container-low"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                aria-label="Increase stock"
                                onClick={() => adjustStock(p.id, 1)}
                                className="px-1.5 py-0.5 hover:bg-light-surface-container-low"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => openModal(p)}
                          className="font-label text-label-md text-light-primary hover:underline"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-gutter-xl text-center text-light-on-surface-variant"
                    >
                      No products match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Mobile Cards */}
        <section className="md:hidden flex flex-col gap-gutter-sm">
          {filtered.map((p) => {
            const status = getStockStatus(p.stock);
            return (
              <article
                key={p.id}
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start gap-gutter-sm">
                  <div className="w-14 h-14 rounded border border-light-outline-variant overflow-hidden shrink-0">
                    <SmartImage src={p.img} alt={p.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-title text-title-sm text-light-on-surface line-clamp-2">
                      {p.name}
                    </h3>
                    <span className="font-mono text-mono-sm text-light-primary">
                      {p.sku} • HSN {p.hsn}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant">
                  <span className="font-title text-title-sm tabular-nums">
                    {formatINR(p.price)}
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className={`rounded-sm px-gutter-sm py-0.5 font-label text-label-sm tabular-nums ${
                        status === "out-of-stock"
                          ? "bg-light-error text-light-on-error"
                          : status === "low-stock"
                            ? "bg-light-error-container text-light-on-error-container"
                            : "bg-success-container text-on-success-container"
                      }`}
                    >
                      {p.stock} left
                    </span>
                    <button
                      type="button"
                      onClick={() => openModal(p)}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-inverse-surface/60"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {editing ? "Edit Product SKU" : "Add Medical Product"}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="prod-name"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Product Name
                </label>
                <input
                  id="prod-name"
                  required
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. ResMed AirSense 11 AutoSet CPAP"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="prod-subtitle"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Short description
                </label>
                <input
                  id="prod-subtitle"
                  type="text"
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="prod-image"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Image URL
                </label>
                <input
                  id="prod-image"
                  type="text"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="prod-description"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Product description
                </label>
                <textarea
                  id="prod-description"
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-sku"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    SKU Code
                  </label>
                  <input
                    id="prod-sku"
                    required
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="MK-RM-AS11"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-hsn"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    HSN Code
                  </label>
                  <input
                    id="prod-hsn"
                    type="text"
                    value={formHsn}
                    onChange={(e) => setFormHsn(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-brand"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Brand
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-cat"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Category
                  </label>
                  <select
                    id="prod-cat"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface"
                  >
                    <option>Homecare</option>
                    <option>ICU / Critical Care</option>
                    <option>Diagnostic &amp; Imaging</option>
                    <option>Hospital Furniture</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-4">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-price"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Price (INR)
                  </label>
                  <input
                    id="prod-price"
                    required
                    type="number"
                    min="1"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="64500"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-mrp"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    MRP (INR)
                  </label>
                  <input
                    id="prod-mrp"
                    required
                    type="number"
                    min="1"
                    value={formMrp}
                    onChange={(e) => setFormMrp(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-gst"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    GST Slab
                  </label>
                  <select
                    id="prod-gst"
                    value={formGst}
                    onChange={(e) => setFormGst(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md"
                  >
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                    <option value="5">5%</option>
                  </select>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="prod-stock"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Stock Qty
                  </label>
                  <input
                    id="prod-stock"
                    required
                    type="number"
                    min="0"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-md tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 font-label text-label-md text-light-on-surface">
                <input
                  type="checkbox"
                  checked={formPublished}
                  onChange={(event) => setFormPublished(event.target.checked)}
                />
                Publish this product to the storefront
              </label>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded border border-light-outline-variant px-gutter-lg py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded bg-light-primary text-light-on-primary px-gutter-lg py-gutter-xs font-label text-label-md hover:bg-light-primary-container disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
