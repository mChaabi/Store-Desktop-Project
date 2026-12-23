import { useAuth } from '../auth/AuthContext';

export default function Layout({ pages, page, onPage, live, children }) {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">Veloura<small>Inventory</small></div>
        <nav>
          {pages.map(p => (
            <button key={p.id} className={p.id === page ? 'on' : ''} onClick={() => onPage(p.id)}>{p.label}</button>
          ))}
        </nav>
        <div className="side-foot">
          <span className={'live ' + (live ? 'on' : 'off')}>{live ? 'Live' : 'Offline, reconnecting'}</span>
          <small>{user.email}</small>
          <button className="link" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}