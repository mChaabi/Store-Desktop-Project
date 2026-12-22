import { useState } from "react";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Dashboard from "./pages/Dashboard";
import Pos from "./pages/Pos";

export default function App() {
  const [page, setPage] = useState("products");

  const navBtn = (id, label) => (
    <button
      onClick={() => setPage(id)}
      style={{
        width: "100%",
        textAlign: "left",
        padding: "12px 16px",
        borderRadius: 8,
        border: "none",
        cursor: "pointer",
        background: page === id ? "#c9a24b" : "transparent",
        color: page === id ? "#0b0b0c" : "#d1d5db",
        fontWeight: page === id ? "bold" : "normal",
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0b0b0c", color: "#fff", fontFamily: "sans-serif" }}>
      <aside style={{ width: 220, background: "#141416", padding: 20, borderRight: "1px solid #26262a", display: "flex", flexDirection: "column", gap: 8 }}>
        <h2 style={{ color: "#c9a24b", margin: "0 0 20px" }}>VELOURA</h2>
        {navBtn("dashboard", "Dashboard")}
        {navBtn("products", "Products & Stock")}
        {navBtn("categories", "Categories")}
        {navBtn("pos", "In-Store POS")}
      </aside>

      <main style={{ flex: 1, padding: 28 }}>
        {page === "products" && <Products />}
        {page === "categories" && <Categories />}
        {page === "dashboard" && <Dashboard />}
        {page === "pos" && <Pos />}
      </main>
    </div>
  );
}