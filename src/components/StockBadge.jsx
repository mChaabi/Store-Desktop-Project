export default function StockBadge({ stock }) {
  if (stock <= 0) return <span className="badge out">Out</span>;
  if (stock <= 3) return <span className="badge low">Low</span>;
  return <span className="badge ok">OK</span>;
}