import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";
import { useSettings } from "../context/SettingsContext";
import { extractErrorMessage } from "../api/axios";
import { productService } from "../services/productService";

// Pick an icon that actually matches the product, derived from its name.
// The first matching rule wins; unmatched products fall back to a box.
const ICON_RULES = [
  [/monitor|display|screen/i, "🖥️"],
  [/keyboard/i, "⌨️"],
  [/\bmouse\b|trackpad/i, "🖱️"],
  [/head\s?phone|head\s?set|earphone|earbud|airpod/i, "🎧"],
  [/laptop|notebook|macbook/i, "💻"],
  [/tablet|ipad/i, "📱"],
  [/phone|iphone|android|smartphone/i, "📱"],
  [/watch|wearable/i, "⌚"],
  [/usb|hub|adapter|dongle|\bdock\b|port/i, "🔌"],
  [/cable|charger|charging|\bpower\b|battery/i, "🔋"],
  [/camera|webcam|gopro/i, "📷"],
  [/speaker|sound\s?bar|\baudio\b|stereo/i, "🔊"],
  [/printer|scanner/i, "🖨️"],
  [/router|\bwi-?fi\b|network|modem/i, "📶"],
  [/ssd|hdd|hard\s?drive|storage|\bdisk\b|flash/i, "💽"],
  [/ram|memory|processor|\bcpu\b|\bgpu\b|chip/i, "🧠"],
  [/tv|television/i, "📺"],
  [/console|controller|gamepad|gaming/i, "🎮"],
  [/light|lamp|bulb|led/i, "💡"],
  [/clock/i, "🕐"],
  [/chair|desk|table|stool|sofa/i, "🪑"],
  [/shoe|sneaker|\bboot\b|footwear|sandal/i, "👟"],
  [/jacket|hoodie|\bcoat\b|sweater|sweatshirt/i, "🧥"],
  [/shirt|tee|t-shirt|\btop\b|jersey/i, "👕"],
  [/short|pant|trouser|jean/i, "🩳"],
  [/\bbag\b|backpack|\bpack\b|luggage/i, "🎒"],
  [/bottle|flask|\bdrink\b|juice|\bwater\b|soda/i, "🧃"],
  [/coffee|\bmug\b|\bcup\b|\btea\b/i, "☕"],
  [/book|journal|diary/i, "📓"],
  [/pen|pencil|marker|stationery/i, "🖊️"],
  [/chocolate|candy|snack|\bfood\b/i, "🍫"],
];
const iconFor = (name = "") => {
  for (const [re, icon] of ICON_RULES) if (re.test(name)) return icon;
  return "📦";
};

export default function Products() {
  const toast = useToast();
  const { lowStockThreshold: LOW_STOCK, defaultView } = useSettings();
  const [search, setSearch] = useState("");
  const { data, loading, error, refetch } = useApi(
    () => productService.list(search),
    [search]
  );

  // --- View + filter state ------------------------------------------------
  const [view, setView] = useState(defaultView); // "list" | "grid"
  const [status, setStatus] = useState("all"); // all | active | inactive
  const [stockAlert, setStockAlert] = useState("all"); // all | low | out
  const [sortBy, setSortBy] = useState("az"); // az | za | priceLow | priceHigh
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [menuId, setMenuId] = useState(null);

  // --- Modal state --------------------------------------------------------
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm();

  const list = data || [];

  const counts = useMemo(
    () => ({
      all: list.length,
      active: list.filter((p) => p.stock_quantity > 0).length,
      inactive: list.filter((p) => p.stock_quantity === 0).length,
      low: list.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= LOW_STOCK)
        .length,
    }),
    [list]
  );

  const filtered = useMemo(() => {
    let out = [...list];
    if (status === "active") out = out.filter((p) => p.stock_quantity > 0);
    if (status === "inactive") out = out.filter((p) => p.stock_quantity === 0);
    if (stockAlert === "low")
      out = out.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= LOW_STOCK);
    if (stockAlert === "out") out = out.filter((p) => p.stock_quantity === 0);
    if (minPrice !== "") out = out.filter((p) => Number(p.price) >= Number(minPrice));
    if (maxPrice !== "") out = out.filter((p) => Number(p.price) <= Number(maxPrice));
    out.sort((a, b) => {
      if (sortBy === "az") return a.name.localeCompare(b.name);
      if (sortBy === "za") return b.name.localeCompare(a.name);
      if (sortBy === "priceLow") return Number(a.price) - Number(b.price);
      if (sortBy === "priceHigh") return Number(b.price) - Number(a.price);
      return 0;
    });
    return out;
  }, [list, status, stockAlert, sortBy, minPrice, maxPrice]);

  const resetFilters = () => {
    setStatus("all");
    setStockAlert("all");
    setSortBy("az");
    setMinPrice("");
    setMaxPrice("");
    setSearch("");
  };

  // --- CRUD ---------------------------------------------------------------
  const openCreate = () => {
    setEditing(null);
    reset({ name: "", sku: "", price: "", stock_quantity: "" });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setMenuId(null);
    setEditing(p);
    reset({
      name: p.name,
      sku: p.sku,
      price: p.price,
      stock_quantity: p.stock_quantity,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const payload = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      price: Number(values.price),
      stock_quantity: Number(values.stock_quantity),
    };
    try {
      if (editing) {
        await productService.update(editing.id, payload);
        toast.success("Product updated successfully.");
      } else {
        await productService.create(payload);
        toast.success("Product created successfully.");
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await productService.remove(deleting.id);
      toast.success("Product deleted.");
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // --- Small presentational helpers --------------------------------------
  const StatusChip = ({ value, label, count }) => (
    <button
      className={`chip ${status === value ? "chip-active" : ""}`}
      onClick={() => setStatus(value)}
    >
      <span>{label}</span>
      <span className="text-xs text-faint">{count}</span>
    </button>
  );

  const PriceBlock = ({ p }) => (
    <div className="text-right">
      <p className="text-[10px] uppercase tracking-wide text-faint">Price</p>
      <p className="text-sm font-semibold text-content">
        ${Number(p.price).toFixed(2)}
      </p>
    </div>
  );

  const StockMeta = ({ p }) => {
    const low = p.stock_quantity > 0 && p.stock_quantity <= LOW_STOCK;
    const out = p.stock_quantity === 0;
    return (
      <span className="inline-flex items-center gap-2 text-xs text-muted">
        <span className="text-faint">SKU {p.sku}</span>
        <span className="text-muted">•</span>
        <span>{p.stock_quantity} in stock</span>
        {low && <span className="text-warn font-medium">low</span>}
        {out && <span className="text-danger font-medium">out</span>}
      </span>
    );
  };

  const RowMenu = ({ p }) => (
    <div className="relative">
      <button
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-night-border text-muted hover:bg-night-800"
        onClick={() => setMenuId(menuId === p.id ? null : p.id)}
        aria-label="Row actions"
      >
        ⋯
      </button>
      {menuId === p.id && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setMenuId(null)} />
          <div className="absolute right-0 z-20 mt-1 w-32 overflow-hidden rounded-lg border border-night-border bg-night-800 shadow-lg">
            <button
              className="block w-full px-3 py-2 text-left text-sm text-content hover:bg-night-700"
              onClick={() => openEdit(p)}
            >
              ✏️ Edit
            </button>
            <button
              className="block w-full px-3 py-2 text-left text-sm text-danger hover:bg-night-700"
              onClick={() => {
                setMenuId(null);
                setDeleting(p);
              }}
            >
              🗑️ Delete
            </button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div>
      {/* Page title row */}
      <div className="mb-5 flex items-center gap-3">
        <h2 className="text-2xl font-bold text-content">Product</h2>
        <span className="rounded-full bg-night-800 px-3 py-1 text-xs text-content">
          {counts.all} total products
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* ---------------- Filter sidebar ---------------- */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="card p-4 space-y-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
                Product Status
              </p>
              <div className="grid grid-cols-2 gap-2">
                <StatusChip value="all" label="All" count={counts.all} />
                <StatusChip value="active" label="Active" count={counts.active} />
                <StatusChip value="inactive" label="Inactive" count={counts.inactive} />
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
                Sort By
              </p>
              <select
                className="input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="az">Alphabetical: A–Z</option>
                <option value="za">Alphabetical: Z–A</option>
                <option value="priceLow">Price: Low to High</option>
                <option value="priceHigh">Price: High to Low</option>
              </select>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
                Stock Alert
              </p>
              <select
                className="input"
                value={stockAlert}
                onChange={(e) => setStockAlert(e.target.value)}
              >
                <option value="all">All stock</option>
                <option value="low">Low stock (≤ {LOW_STOCK})</option>
                <option value="out">Out of stock</option>
              </select>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
                Price
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 rounded-lg border border-night-border bg-night-900 px-2">
                  <span className="text-faint">$</span>
                  <input
                    type="number"
                    className="w-full bg-transparent py-2 text-sm text-content placeholder-slate-500 focus:outline-none"
                    placeholder="Minimum price"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-night-border bg-night-900 px-2">
                  <span className="text-faint">$</span>
                  <input
                    type="number"
                    className="w-full bg-transparent py-2 text-sm text-content placeholder-slate-500 focus:outline-none"
                    placeholder="Maximum price"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm text-content hover:text-content"
              onClick={resetFilters}
            >
              ↻ Reset Filters
            </button>
          </div>
        </aside>

        {/* ---------------- Main column ---------------- */}
        <section className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint">
                🔍
              </span>
              <input
                className="input pl-9"
                placeholder="Search product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex overflow-hidden rounded-lg border border-night-border">
              <button
                className={`px-3 py-2 text-sm ${
                  view === "list" ? "bg-brand-500 text-brand-ink" : "text-content hover:bg-night-800"
                }`}
                onClick={() => setView("list")}
                aria-label="List view"
              >
                ☰
              </button>
              <button
                className={`px-3 py-2 text-sm ${
                  view === "grid" ? "bg-brand-500 text-brand-ink" : "text-content hover:bg-night-800"
                }`}
                onClick={() => setView("grid")}
                aria-label="Grid view"
              >
                ▦
              </button>
            </div>
            <button className="btn-primary" onClick={openCreate}>
              + Add Product
            </button>
          </div>

          {/* Content */}
          {loading ? (
            <div className="card">
              <Spinner label="Loading products..." />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : filtered.length === 0 ? (
            <div className="card">
              <EmptyState
                title="No products found"
                subtitle="Try adjusting filters, or add your first product."
                action={
                  <button className="btn-primary mt-2" onClick={openCreate}>
                    + Add Product
                  </button>
                }
              />
            </div>
          ) : view === "list" ? (
            <div className="space-y-3">
              {filtered.map((p) => {
                const low = p.stock_quantity > 0 && p.stock_quantity <= LOW_STOCK;
                return (
                  <div
                    key={p.id}
                    className={`card flex items-center gap-4 p-3 pr-4 transition hover:border-slate-500 ${
                      low ? "ring-1 ring-amber-500/20" : ""
                    }`}
                  >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-night-900 text-2xl">
                      {iconFor(p.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-content">{p.name}</p>
                      <div className="mt-1">
                        <StockMeta p={p} />
                      </div>
                    </div>
                    <PriceBlock p={p} />
                    <RowMenu p={p} />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((p) => (
                <div key={p.id} className="card p-4 transition hover:border-slate-500">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-night-900 text-3xl">
                      {iconFor(p.name)}
                    </div>
                    <RowMenu p={p} />
                  </div>
                  <p className="truncate font-semibold text-content">{p.name}</p>
                  <div className="mt-1">
                    <StockMeta p={p} />
                  </div>
                  <div className="mt-3 border-t border-night-border pt-3">
                    <PriceBlock p={p} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Product" : "Add New Product"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Product Name</label>
            <input
              className="input"
              placeholder="e.g. Wireless Mouse"
              {...register("name", { required: "Name is required" })}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-danger">{errors.name.message}</p>
            )}
          </div>
          <div>
            <label className="label">SKU / Code</label>
            <input
              className="input"
              placeholder="XXX-XXX-XX"
              {...register("sku", { required: "SKU is required" })}
            />
            {errors.sku && (
              <p className="mt-1 text-xs text-danger">{errors.sku.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Price</label>
              <input
                type="number"
                step="0.01"
                className="input"
                {...register("price", {
                  required: "Price is required",
                  min: { value: 0, message: "Must be ≥ 0" },
                })}
              />
              {errors.price && (
                <p className="mt-1 text-xs text-danger">{errors.price.message}</p>
              )}
            </div>
            <div>
              <label className="label">Stock Quantity</label>
              <input
                type="number"
                className="input"
                {...register("stock_quantity", {
                  required: "Stock is required",
                  min: { value: 0, message: "Cannot be negative" },
                })}
              />
              {errors.stock_quantity && (
                <p className="mt-1 text-xs text-danger">
                  {errors.stock_quantity.message}
                </p>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : editing ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        message={`Delete product "${deleting?.name}"? This cannot be undone.`}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
        loading={busy}
      />
    </div>
  );
}
