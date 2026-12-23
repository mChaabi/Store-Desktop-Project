import { useCallback, useEffect, useMemo, useState } from 'react';
import { get, post, put, BASE_URL } from '../../api/client';
import StockBadge from '../../components/StockBadge';
import { useStockLive } from '../../hooks/useStockLive';

const photo = url => (!url ? '' : url.startsWith('http') ? url : BASE_URL + url);

export default function InventoryPage() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [flash, setFlash] = useState({});

  const load = useCallback(() => get('/inventory').then(setRows).catch(e => setError(e.message)), []);

  // a sale on the website or in the shop: this row changes at once and flashes
  const live = useStockLive(e => {
    setRows(prev => prev.map(r => (r.variantId === e.variantId ? { ...r, stock: e.stock } : r)));
    setFlash(f => ({ ...f, [e.variantId]: Date.now() }));
  });
  useEffect(() => { load(); }, [load, live]);          // at start, and again after every reconnection

  const groups = useMemo(() => {
    const text = q.trim().toLowerCase();
    const map = new Map();
    for (const r of rows) {
      const match = !text || [r.product, r.sku, r.color, r.category].some(s => s.toLowerCase().includes(text));
      const state = filter === 'all' || (filter === 'low' && r.stock > 0 && r.stock <= 3) || (filter === 'out' && r.stock <= 0);
      if (!match || !state) continue;
      if (!map.has(r.productId)) map.set(r.productId, { head: r, items: [] });
      map.get(r.productId).items.push(r);
    }
    return [...map.values()];
  }, [rows, q, filter]);

  const counts = useMemo(() => ({
    all: rows.length,
    low: rows.filter(r => r.stock > 0 && r.stock <= 3).length,
    out: rows.filter(r => r.stock <= 0).length
  }), [rows]);

  async function run(promise) {
    setError('');
    try { await promise; if (!live) load(); }
    catch (e) { setError(e.message); }
  }
  const adjust = (r, delta) => run(post('/variants/' + r.variantId + '/adjust', { delta, reason: 'Adjusted in the inventory app' }));
  const count = (r, value) => run(put('/variants/' + r.variantId + '/stock', { stock: Number(value), reason: 'Stock count' }));

  return (
    <>
      <div className="page-head">
        <h1>Inventory</h1>
        <div className="tools">
          <input className="search" placeholder="Search product, reference or colour" value={q} onChange={e => setQ(e.target.value)} />
          <button className="btn" onClick={load}>Refresh</button>
        </div>
      </div>

      <div className="chips">
        {[['all', 'All'], ['low', 'Low stock'], ['out', 'Out of stock']].map(([id, label]) => (
          <button key={id} className={'chip' + (filter === id ? ' on' : '')} onClick={() => setFilter(id)}>
            {label} <b>{counts[id]}</b>
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {groups.length === 0 && <p className="muted">Nothing to show.</p>}

      {groups.map(({ head, items }) => (
        <section className="card product" key={head.productId}>
          <div className="p-head">
            {head.imageUrl ? <img src={photo(head.imageUrl)} alt="" /> : <span className="noimg" />}
            <div>
              <h2>{head.product}</h2>
              <small>{head.category} &middot; {head.sku}{!head.active && ' (hidden in the shop)'}</small>
            </div>
            <b className="total">{items.reduce((sum, r) => sum + r.stock, 0)} <small>in total</small></b>
          </div>
          <table>
            <thead>
              <tr><th>Colour</th><th>Size</th><th className="r">Stock</th><th>Status</th><th>Change</th><th>Count</th></tr>
            </thead>
            <tbody>
              {items.map(r => (
                <tr key={r.variantId}>
                  <td><i className="dot" style={{ background: r.colorHex || '#888' }} />{r.color}</td>
                  <td>{r.size}</td>
                  <td className="r">
                    <span key={flash[r.variantId] || 0} className={'num' + (flash[r.variantId] ? ' flash' : '')}>{r.stock}</span>
                  </td>
                  <td><StockBadge stock={r.stock} /></td>
                  <td className="steps">
                    <button className="btn sm" onClick={() => adjust(r, -1)} disabled={r.stock <= 0}>-1</button>
                    <button className="btn sm" onClick={() => adjust(r, 1)}>+1</button>
                    <button className="btn sm" onClick={() => adjust(r, 10)}>+10</button>
                  </td>
                  <td><CountBox current={r.stock} onSave={value => count(r, value)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}

function CountBox({ current, onSave }) {
  const [value, setValue] = useState('');
  function submit(e) {
    e.preventDefault();
    if (value !== '' && Number(value) >= 0) { onSave(value); setValue(''); }
  }
  return (
    <form className="count" onSubmit={submit}>
      <input type="number" min="0" max="100000" placeholder={String(current)} value={value} onChange={e => setValue(e.target.value)} />
      <button className="btn sm">Set</button>
    </form>
  );
}