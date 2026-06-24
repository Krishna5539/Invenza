import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import Spinner from "../components/Spinner";
import ErrorState from "../components/ErrorState";
import PageHeader from "../components/PageHeader";
import { useApi } from "../hooks/useApi";
import { dashboardService } from "../services/dashboardService";

export default function Dashboard() {
  const { data, loading, error, refetch } = useApi(
    () => dashboardService.summary(),
    []
  );

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your inventory and orders"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Products" value={data.total_products} icon="📦" accent="brand" />
        <StatCard label="Total Customers" value={data.total_customers} icon="👥" accent="sky" />
        <StatCard label="Total Orders" value={data.total_orders} icon="🧾" accent="green" />
        <StatCard label="Low Stock" value={data.low_stock_count} icon="⚠️" accent="amber" />
      </div>

      <div className="card mt-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-night-border">
          <h3 className="font-semibold text-content">
            Low Stock Products
            <span className="ml-2 text-xs font-normal text-faint">
              (≤ {data.low_stock_threshold} units)
            </span>
          </h3>
          <Link to="/products" className="text-sm text-accent hover:underline">
            Manage products →
          </Link>
        </div>

        {data.low_stock_products.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">
            🎉 All products are sufficiently stocked.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-night-900 text-left text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">SKU</th>
                  <th className="px-5 py-3 font-medium">Price</th>
                  <th className="px-5 py-3 font-medium">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-night-border">
                {data.low_stock_products.map((p) => (
                  <tr key={p.id} className="hover:bg-night-800">
                    <td className="px-5 py-3 font-medium text-content">{p.name}</td>
                    <td className="px-5 py-3 text-muted">{p.sku}</td>
                    <td className="px-5 py-3 text-muted">
                      ${Number(p.price).toFixed(2)}
                    </td>
                    <td className="px-5 py-3">
                      <span className="badge bg-amber-500/15 text-warn">
                        {p.stock_quantity} left
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
