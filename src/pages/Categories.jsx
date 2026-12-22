import { useEffect, useState } from "react";
import { apiFetch } from "../api";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    apiFetch("/categories").then(setCategories).catch((e) => setError(e.message));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/categories", {
        method: "POST",
        body: JSON.stringify({ name, description }),
      });
      setName("");
      setDescription("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 style={{ color: "#c9a24b", marginBottom: 16 }}>Categories</h2>
      {error && <p style={{ color: "#f87171" }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <input
          placeholder="Category name (e.g. Boots)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ ...inputStyle, flex: 1 }}
        />
        <button type="submit" style={btnGold}>+ Add Category</button>
      </form>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
        {categories.map((c) => (
          <div key={c.id} style={cardStyle}>
            <strong style={{ color: "#fff" }}>{c.name}</strong>
            <p style={{ color: "#9ca3af", fontSize: 13, margin: "6px 0 0" }}>
              {c.description || "No description"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const inputStyle = { padding: "10px 12px", borderRadius: 8, border: "1px solid #2c2c30", background: "#141416", color: "#fff" };
const btnGold = { padding: "10px 16px", borderRadius: 8, border: "none", background: "#c9a24b", color: "#0b0b0c", fontWeight: "bold", cursor: "pointer" };
const cardStyle = { background: "#141416", border: "1px solid #26262a", borderRadius: 10, padding: 16 };