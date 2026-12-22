import { useEffect, useState } from "react";
import { apiFetch, BASE_URL } from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/dashboard")
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p style={{ color: "#f87171" }}>Error: {error}</p>;
  if (!stats) return <p style={{ color: "#9ca3af" }}>Loading dashboard...</p>;

  return (
    <div>
      <h2 style={{ color: "#c9a24b", marginBottom: 20 }}>Dashboard Overview</h2>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
        <KpiCard label="Total Revenue" value={`$${Number(stats.totalRevenue).toFixed(2)}`} accent="#c9a24b" />
        <KpiCard label="Total Orders" value={stats.totalOrders} />
        <KpiCard label="Pending Orders" value={stats.pendingOrders} accent="#fbbf24" />
        <KpiCard label="Total Products" value={stats.totalProducts} />
        <KpiCard label="Low Stock (≤ 5)" value={stats.lowStockCount} accent={stats.lowStockCount > 0 ? "#f87171" : "#34d399"} />
      </div>

      {/* Low Stock Alerts Table */}
      <h3 style={{ color: "#fff", marginBottom: 12 }}>Low-Stock Alerts</h3>
      {stats.lowStockProducts.length === 0 ? (
        <p style={{ color: "#34d399" }}>All products are well stocked.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", background: "#141416", borderRadius: 10, overflow: "hidden" }}>
          <thead>
            <tr style={{ background: "#1c1c1f", color: "#c9a24b", textAlign: "left" }}>
              <th style={{ padding: 12 }}>Product</th>
              <th style={{ padding: 12 }}>Category</th>
              <th style={{ padding: 12 }}>SKU</th>
              <th style={{ padding: 12 }}>Stock Left</th>
            </tr>
          </thead>
          <tbody>
            {stats.lowStockProducts.map((p) => (
              <tr key={p.id} style={{ borderTop: "1px solid #26262a" }}>
                <td style={{ padding: 12, display: "flex", alignItems: "center", gap: 10 }}>
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl.startsWith("http") ? p.imageUrl : `${BASE_URL}${p.imageUrl}`}
                      alt=""
                      style={{ width: 38, height: 38, objectFit: "cover", borderRadius: 6 }}
                    />
                  )}
                  <strong>{p.name}</strong>
                </td>
                <td style={{ padding: 12, color: "#d1d5db" }}>{p.categoryName}</td>
                <td style={{ padding: 12, color: "#9ca3af" }}>{p.sku}</td>
                <td style={{ padding: 12, color: "#f87171", fontWeight: "bold" }}>
                  {p.stockQty} left
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function KpiCard({ label, value, accent = "#fff" }) {
  return (
    <div style={{ background: "#141416", border: "1px solid #26262a", borderRadius: 12, padding: 20 }}>
      <div style={{ color: "#9ca3af", fontSize: 13, marginBottom: 8 }}>{label}</div>
      <div style={{ color: accent, fontSize: 28, fontWeight: "bold" }}>{value}</div>
    </div>
  );
}