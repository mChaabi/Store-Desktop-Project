import { useEffect, useState } from "react";
import { apiFetch, BASE_URL } from "../api";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  // Product fields (matches ProductDtos.ProductRequest)
  const [form, setForm] = useState({
    name: "",
    sku: "",
    description: "",
    price: "",
    imageUrl: "",
    active: true,
    categoryId: "",
  });

  // Dynamic Size / Color / Stock variants
  const [variants, setVariants] = useState([
    { size: "38", color: "Black", colorHex: "#000000", stock: 5 },
  ]);

  const load = () => {
    apiFetch("/products").then(setProducts).catch((e) => setError(e.message));
    apiFetch("/categories").then(setCategories).catch(() => {});
  };

  useEffect(load, []);

  const addVariantRow = () =>
    setVariants([...variants, { size: "39", color: "Black", colorHex: "#000000", stock: 0 }]);

  const updateVariant = (idx, field, value) => {
    const copy = [...variants];
    copy[idx] = { ...copy[idx], [field]: value };
    setVariants(copy);
  };

  const removeVariant = (idx) => setVariants(variants.filter((_, i) => i !== idx));

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    const totalStock = variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);

    try {
      // 1. Create product
      const created = await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          sku: form.sku.toUpperCase(),
          price: Number(form.price),
          stockQty: totalStock,
          categoryId: Number(form.categoryId),
        }),
      });

      // 2. Save all size/color variants for this product
      if (variants.length > 0) {
        await apiFetch(`/products/${created.id}/variants`, {
          method: "POST",
          body: JSON.stringify({
            variants: variants.map((v) => ({
              ...v,
              stock: Number(v.stock),
            })),
          }),
        });
      }

      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ color: "#c9a24b", margin: 0 }}>Products ({products.length})</h2>
        <button style={btnGold} onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "+ New Product"}
        </button>
      </div>

      {error && <p style={{ color: "#f87171" }}>{error}</p>}

      {showForm && (
        <form onSubmit={handleSave} style={{ background: "#141416", padding: 20, borderRadius: 12, marginBottom: 24, border: "1px solid #26262a" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <input placeholder="Product Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} />
            <input placeholder="SKU (e.g. BOOT-BLK-01)" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} style={inputStyle} />
            <input type="number" step="0.01" placeholder="Price ($)" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} style={inputStyle} />
            <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} style={inputStyle}>
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input placeholder="Image URL (/uploads/... or https://...)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} style={{ ...inputStyle, gridColumn: "1 / -1" }} />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ ...inputStyle, gridColumn: "1 / -1", minHeight: 70 }} />
          </div>

          <h4 style={{ color: "#c9a24b", margin: "20px 0 10px" }}>Sizes & Colors</h4>
          {variants.map((v, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 70px 100px 40px", gap: 8, marginBottom: 8 }}>
              <input placeholder="Size (e.g. 38 or One size)" value={v.size} onChange={(e) => updateVariant(i, "size", e.target.value)} style={inputStyle} />
              <input placeholder="Color (e.g. Black)" value={v.color} onChange={(e) => updateVariant(i, "color", e.target.value)} style={inputStyle} />
              <input type="color" value={v.colorHex} onChange={(e) => updateVariant(i, "colorHex", e.target.value)} style={{ height: 40, width: "100%", border: "none", background: "transparent", cursor: "pointer" }} />
              <input type="number" min="0" placeholder="Stock" value={v.stock} onChange={(e) => updateVariant(i, "stock", e.target.value)} style={inputStyle} />
              <button type="button" onClick={() => removeVariant(i)} style={{ background: "#3f1d1d", color: "#f87171", border: "none", borderRadius: 6, cursor: "pointer" }}>×</button>
            </div>
          ))}

          <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
            <button type="button" onClick={addVariantRow} style={{ padding: "8px 14px", borderRadius: 8, background: "#26262a", color: "#fff", border: "none", cursor: "pointer" }}>
              + Add Size / Color
            </button>
            <button type="submit" style={btnGold}>Save Product</button>
          </div>
        </form>
      )}

      <table style={{ width: "100%", borderCollapse: "collapse", background: "#141416", borderRadius: 10, overflow: "hidden" }}>
        <thead>
          <tr style={{ background: "#1c1c1f", color: "#c9a24b", textAlign: "left" }}>
            <th style={{ padding: 12 }}>Product</th>
            <th style={{ padding: 12 }}>Category</th>
            <th style={{ padding: 12 }}>SKU</th>
            <th style={{ padding: 12 }}>Price</th>
            <th style={{ padding: 12 }}>Stock</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} style={{ borderTop: "1px solid #26262a" }}>
              <td style={{ padding: 12, display: "flex", alignItems: "center", gap: 10 }}>
                {p.imageUrl && (
                  <img src={p.imageUrl.startsWith("http") ? p.imageUrl : `${BASE_URL}${p.imageUrl}`} alt="" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6 }} />
                )}
                <strong>{p.name}</strong>
              </td>
              <td style={{ padding: 12, color: "#d1d5db" }}>{p.categoryName}</td>
              <td style={{ padding: 12, color: "#9ca3af" }}>{p.sku}</td>
              <td style={{ padding: 12 }}>${Number(p.price).toFixed(2)}</td>
              <td style={{ padding: 12, color: p.stockQty <= 5 ? "#f87171" : "#34d399", fontWeight: "bold" }}>
                {p.stockQty} in stock
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const inputStyle = { padding: "10px 12px", borderRadius: 8, border: "1px solid #2c2c30", background: "#0b0b0c", color: "#fff" };
const btnGold = { padding: "10px 16px", borderRadius: 8, border: "none", background: "#c9a24b", color: "#0b0b0c", fontWeight: "bold", cursor: "pointer" };