import { useState } from "react";
import { Link } from "react-router-dom";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import PageHeader from "../components/PageHeader";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";
import { extractErrorMessage } from "../api/axios";
import { orderService } from "../services/orderService";
import { customerService } from "../services/customerService";
import { productService } from "../services/productService";

export default function Orders() {
  const toast = useToast();
  const { data: orders, loading, error, refetch } = useApi(
    () => orderService.list(),
    []
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  // Order creation form state
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState([{ product_id: "", quantity: 1 }]);
  const [formError, setFormError] = useState("");

  const openCreate = async () => {
    setFormError("");
    setCustomerId("");
    setLines([{ product_id: "", quantity: 1 }]);
    try {
      const [cust, prod] = await Promise.all([
        customerService.list(),
        productService.list(),
      ]);
      setCustomers(cust);
      setProducts(prod);
      setModalOpen(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const addLine = () =>
    setLines((prev) => [...prev, { product_id: "", quantity: 1 }]);
  const removeLine = (i) =>
    setLines((prev) => prev.filter((_, idx) => idx !== i));
  const updateLine = (i, field, value) =>
    setLines((prev) =>
      prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l))
    );

  const estimatedTotal = lines.reduce((sum, l) => {
    const p = products.find((x) => String(x.id) === String(l.product_id));
    return sum + (p ? Number(p.price) * Number(l.quantity || 0) : 0);
  }, 0);

  const submitOrder = async () => {
    setFormError("");
    if (!customerId) return setFormError("Please select a customer.");
    const items = lines
      .filter((l) => l.product_id && Number(l.quantity) > 0)
      .map((l) => ({
        product_id: Number(l.product_id),
        quantity: Number(l.quantity),
      }));
    if (items.length === 0)
      return setFormError("Add at least one product line with quantity > 0.");

    setBusy(true);
    try {
      await orderService.create({ customer_id: Number(customerId), items });
      toast.success("Order created successfully.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await orderService.remove(deleting.id);
      toast.success("Order deleted and stock restored.");
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Create and track customer orders"
        action={
          <button className="btn-primary" onClick={openCreate}>
            + Create Order
          </button>
        }
      />

      <div className="card">
        {loading ? (
          <Spinner label="Loading orders..." />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            subtitle="Create your first order."
            action={
              <button className="btn-primary mt-2" onClick={openCreate}>
                + Create Order
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-night-900 text-left text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Order #</th>
                  <th className="px-5 py-3 font-medium">Customer ID</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-night-border">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-night-800">
                    <td className="px-5 py-3 font-medium text-content">#{o.id}</td>
                    <td className="px-5 py-3 text-muted">{o.customer_id}</td>
                    <td className="px-5 py-3 font-semibold text-content">
                      ${Number(o.total_amount).toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-muted">
                      {new Date(o.created_at).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/orders/${o.id}`}
                        className="text-accent hover:underline mr-4"
                      >
                        View
                      </Link>
                      <button
                        className="text-danger hover:underline"
                        onClick={() => setDeleting(o)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title="Create Order"
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div>
            <label className="label">Customer</label>
            <select
              className="input"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">Select a customer…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="label mb-0">Order Items</label>
              <button type="button" className="text-sm text-accent hover:underline" onClick={addLine}>
                + Add line
              </button>
            </div>
            <div className="space-y-2">
              {lines.map((line, i) => {
                const prod = products.find(
                  (x) => String(x.id) === String(line.product_id)
                );
                return (
                  <div key={i} className="flex gap-2 items-start">
                    <select
                      className="input flex-1"
                      value={line.product_id}
                      onChange={(e) => updateLine(i, "product_id", e.target.value)}
                    >
                      <option value="">Select product…</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.stock_quantity === 0}>
                          {p.name} — ${Number(p.price).toFixed(2)} (stock: {p.stock_quantity})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      max={prod ? prod.stock_quantity : undefined}
                      className="input w-24"
                      value={line.quantity}
                      onChange={(e) => updateLine(i, "quantity", e.target.value)}
                    />
                    {lines.length > 1 && (
                      <button
                        type="button"
                        className="btn-secondary !px-3"
                        onClick={() => removeLine(i)}
                        aria-label="Remove line"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-night-900 border border-night-border px-4 py-3">
            <span className="text-sm text-muted">Estimated Total</span>
            <span className="text-lg font-bold text-content">
              ${estimatedTotal.toFixed(2)}
            </span>
          </div>

          {formError && (
            <p className="text-sm text-danger bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={submitOrder} disabled={busy}>
              {busy ? "Placing order..." : "Place Order"}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete Order"
        message={`Delete order #${deleting?.id}? Stock for its items will be restored.`}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
        loading={busy}
      />
    </div>
  );
}
