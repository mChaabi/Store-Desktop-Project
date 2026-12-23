import { useState } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext';
import LoginPage from './auth/LoginPage';
import Layout from './components/Layout';
import Toasts from './components/Toasts';
import { useStockLive } from './hooks/useStockLive';
import InventoryPage from './features/inventory/InventoryPage';
import ActivityPage from './features/activity/ActivityPage';
import PosPage from './features/pos/PosPage';
import ProductsPage from './features/products/ProductsPage';
import CategoriesPage from './features/categories/CategoriesPage';
import DashboardPage from './features/dashboard/DashboardPage';

const PAGES = [
  { id: 'inventory', label: 'Inventory', view: InventoryPage },
  { id: 'activity', label: 'Activity', view: ActivityPage },
  { id: 'pos', label: 'In-store sale', view: PosPage },
  { id: 'products', label: 'Products', view: ProductsPage },
  { id: 'categories', label: 'Categories', view: CategoriesPage },
  { id: 'dashboard', label: 'Dashboard', view: DashboardPage }
];

function Shell() {
  const { user } = useAuth();
  const [page, setPage] = useState('inventory');
  const [toasts, setToasts] = useState([]);

  const live = useStockLive(e => {
    if (e.source === 'DESKTOP') return;                  // this app made that change itself
    const id = Date.now() + Math.random();
    setToasts(list => [...list.slice(-3), { id, e }]);
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), 7000);
  });

  if (!user) return <LoginPage />;
  const Page = PAGES.find(p => p.id === page).view;

  return (
    <Layout pages={PAGES} page={page} onPage={setPage} live={live}>
      <Page />
      <Toasts items={toasts} />
    </Layout>
  );
}

export default function App() {
  return <AuthProvider><Shell /></AuthProvider>;
}