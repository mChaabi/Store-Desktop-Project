const LABEL = { WEB: 'Web sale', POS: 'In-store sale', CANCEL: 'Order cancelled', ADMIN: 'Web admin', DESKTOP: 'This app' };

export default function Toasts({ items }) {
  return (
    <div className="toasts">
      {items.map(({ id, e }) => (
        <div key={id} className="toast">
          <b>{LABEL[e.source] || e.source}</b>
          <span>{e.product}{e.label ? ' (' + e.label + ')' : ''}</span>
          <span>{e.delta > 0 ? '+' : ''}{e.delta} &rarr; {e.stock} left</span>
        </div>
      ))}
    </div>
  );
}