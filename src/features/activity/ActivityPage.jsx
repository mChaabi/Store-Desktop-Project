import { useCallback, useEffect, useState } from 'react';
import { get } from '../../api/client';
import { useStockLive } from '../../hooks/useStockLive';

const SOURCE = { WEB: 'Website', POS: 'In store', CANCEL: 'Cancelled order', ADMIN: 'Web admin', DESKTOP: 'This app' };
const when = iso => new Date(iso).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function ActivityPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(() => get('/stock/movements?limit=150').then(setItems).catch(e => setError(e.message)), []);
  useStockLive(() => load());
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <div className="page-head"><h1>Activity</h1><button className="btn" onClick={load}>Refresh</button></div>
      {error && <p className="error">{error}</p>}
      <section className="card">
        <table>
          <thead><tr><th>When</th><th>From</th><th>Product</th><th className="r">Change</th><th className="r">Stock after</th><th>Reason</th></tr></thead>
          <tbody>
            {items.map(m => (
              <tr key={m.id}>
                <td>{when(m.at)}</td>
                <td><span className={'src ' + m.source}>{SOURCE[m.source] || m.source}</span></td>
                <td>{m.product}{m.label ? ' (' + m.label + ')' : ''}</td>
                <td className={'r delta ' + (m.delta < 0 ? 'neg' : 'pos')}>{m.delta > 0 ? '+' : ''}{m.delta}</td>
                <td className="r">{m.stockAfter}</td>
                <td className="muted">{m.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="muted pad">No movement yet.</p>}
      </section>
    </>
  );
}