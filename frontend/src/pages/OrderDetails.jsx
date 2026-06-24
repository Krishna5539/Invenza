import { Link, useParams } from "react-router-dom";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";
import PageHeader from "../components/PageHeader";
import { useApi } from "../hooks/useApi";
import { orderService } from "../services/orderService";

export default function OrderDetails() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useApi(
    () => orderService.get(id),
    [id]
  );

  if (loading) return <Spinner label="Loading order..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title={`Order #${data.id}`}
        subtitle={`Placed on ${new Date(data.created_at).toLocaleString()}`}
        action={
          <Link to="/orders" className="btn-secondary">
            ← Back to Orders
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-content mb-3">Customer</h3>
          {data.customer ? (
            <div className="space-y-1 text-sm text-muted">
              <p className="font-medium text-content">{data.customer.full_name}</p>
              <p>{data.customer.email}</p>
              <p>{data.customer.phone || "—"}</p>
            </div>
          ) : (
            <p className="text-sm text-muted">Customer #{data.customer_id}</p>
          )}
        </div>

        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold text-content mb-3">Summary</h3>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Items</span>
            <span className="font-medium text-content">{data.items.length}</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-muted">Total Amount</span>
            <span className="text-xl font-bold text-content">
              ${Number(data.total_amount).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <div className="px-5 py-4 border-b border-night-border">
          <h3 className="font-semibold text-content">Line Items</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-night-900 text-left text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Unit Price</th>
                <th className="px-5 py-3 font-medium">Qty</th>
                <th className="px-5 py-3 font-medium text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-night-border">
              {data.items.map((it) => (
                <tr key={it.id}>
                  <td className="px-5 py-3 text-content">
                    {it.product_name || `Product #${it.product_id}`}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    ${Number(it.price_at_purchase).toFixed(2)}
                  </td>
                  <td className="px-5 py-3 text-muted">{it.quantity}</td>
                  <td className="px-5 py-3 text-right font-medium text-content">
                    ${(Number(it.price_at_purchase) * it.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
