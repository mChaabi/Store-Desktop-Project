import { useEffect, useState } from "react";
import { apiFetch, BASE_URL } from "../api";

export default function Pos() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProducts = () => {
    apiFetch("/products").then(setProducts).catch((e) => setError(e.message));
  };

  useEffect(loadProducts, []);

  // When manager clicks a product, load its sizes/colors
  const openProduct = async (product) => {
    setError("");
    setMessage("");
    setSelectedProduct(product);
    try {
      const data = await apiFetch(`/products/${product.id}/variants`);
      setVariants(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const addToCart = (product, variant) => {
    if (variant.stock <= 0) {
      setError("Out of stock for this size/color.");
      return;
    }
    setError("");
    setCart((prev) => {
      const existing = prev.find((i) => i.variantId === variant.id);
      if (existing) {
        if (existing.quantity + 1 > variant.stock) return prev;
        return prev.map((i) =>
          i.variantId === variant.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          label: `${variant.color} · ${variant.size}`,
          price: Number(product.price),
          maxStock: variant.stock,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (variantId) =>
    setCart((prev) => prev.filter((i) => i.variantId !== variantId));

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setError("");
    setMessage("");
    try {
      await apiFetch("/pos/sale", {
        method: "POST",
        body: JSON.stringify({
          paymentMethod,
          items: cart.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      setMessage(`Sale completed (${paymentMethod}) — $${total.toFixed(2)}. Stock synced!`);
      setCart([]);
      setSelectedProduct(null);
      setVariants([]);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20 }}>
      {/* LEFT: Search & Product Grid */}
      <div>
        <h2 style={{ color: "#c9a24b", marginBottom: 14 }}>In-Store POS</h2>
        <input
          placeholder="Search product name or scan SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", padding: "12px 14px", borderRadius: 8, border: "1px solid #2c2c30", background: "#141416", color: "#fff", marginBottom: 16 }}
        />

        {error && <p style={{ color: "#f87171" }}>{error}</p>}
        {message && <p style={{ color: "#34d399", fontWeight: "bold" }}>{message}</p>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 12 }}>
          {filtered.map((p) => (
            <div
              key={p.id}
              onClick={() => openProduct(p)}
              style={{
                background: "#141416",
                border: selectedProduct?.id === p.id ? "1px solid #c9a24b" : "1px solid #26262a",
                borderRadius: 10,
                padding: 12,
                cursor: "pointer",
              }}
            >
              {p.imageUrl && (
                <img
                  src={p.imageUrl.startsWith("http") ? p.imageUrl : `${BASE_URL}${p.imageUrl}`}
                  alt=""
                  style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 6, marginBottom: 8 }}
                />
              )}
              <strong style={{ display: "block", fontSize: 14 }}>{p.name}</strong>
              <span style={{ color: "#9ca3af", fontSize: 12 }}>{p.sku}</span>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 13 }}>
                <span style={{ color: "#c9a24b", fontWeight: "bold" }}>${Number(p.price).toFixed(2)}</span>
                <span style={{ color: p.stockQty <= 5 ? "#f87171" : "#34d399" }}>{p.stockQty} left</span>
              </div>
            </div>
          ))}
        </div>

        {/* Variant Picker (Sizes & Colors) */}
        {selectedProduct && (
          <div style={{ marginTop: 18, background: "#141416", border: "1px solid #c9a24b", borderRadius: 10, padding: 16 }}>
            <h4 style={{ margin: "0 0 10px", color: "#c9a24b" }}>
              Select Size / Color for {selectedProduct.name}
            </h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {variants.map((v) => (
                <button
                  key={v.id}
                  disabled={v.stock <= 0}
                  onClick={() => addToCart(selectedProduct, v)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: "1px solid #2c2c30",
                    background: v.stock <= 0 ? "#1f1f22" : "#0b0b0c",
                    color: v.stock <= 0 ? "#6b7280" : "#fff",
                    cursor: v.stock <= 0 ? "not-allowed" : "pointer",
                  }}
                >
                  <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: v.colorHex || "#fff", marginRight: 6 }} />
                  {v.color} · {v.size} ({v.stock})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT: Cashier Cart */}
      <div style={{ background: "#141416", border: "1px solid #26262a", borderRadius: 12, padding: 20, height: "fit-content" }}>
        <h3 style={{ color: "#c9a24b", marginTop: 0 }}>Current Sale</h3>

        {cart.length === 0 ? (
          <p style={{ color: "#9ca3af" }}>No items added yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {cart.map((item) => (
              <div key={item.variantId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #26262a", paddingBottom: 8 }}>
                <div>
                  <strong style={{ fontSize: 14 }}>{item.name}</strong>
                  <div style={{ color: "#9ca3af", fontSize: 12 }}>
                    {item.label} × {item.quantity}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                  <button
                    onClick={() => removeFromCart(item.variantId)}
                    style={{ background: "transparent", color: "#f87171", border: "none", cursor: "pointer", fontSize: 16 }}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid #2c2c30" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: "bold", marginBottom: 14 }}>
            <span>Total</span>
            <span style={{ color: "#c9a24b" }}>${total.toFixed(2)}</span>
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            {["CASH", "CARD"].map((m) => (
              <button
                key={m}
                onClick={() => setPaymentMethod(m)}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: 8,
                  border: paymentMethod === m ? "1px solid #c9a24b" : "1px solid #2c2c30",
                  background: paymentMethod === m ? "#262115" : "#0b0b0c",
                  color: paymentMethod === m ? "#c9a24b" : "#d1d5db",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            disabled={cart.length === 0}
            onClick={handleCheckout}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: 8,
              border: "none",
              background: cart.length === 0 ? "#2c2c30" : "#c9a24b",
              color: "#0b0b0c",
              fontWeight: "bold",
              fontSize: 15,
              cursor: cart.length === 0 ? "not-allowed" : "pointer",
            }}
          >
            Complete Sale
          </button>
        </div>
      </div>
    </div>
  );
}