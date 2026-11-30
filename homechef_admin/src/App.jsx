// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';

export default function App() {
  const [toast, setToast] = useState(null);

  function showToast(message) {
    setToast({ id: Date.now(), message });
  }

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <>
      <header className="header">HomeChef Admin</header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductListPage showToast={showToast} />} />
          <Route path="/products/new" element={<ProductFormPage showToast={showToast} />} />
          <Route path="/products/:id/edit" element={<ProductFormPage showToast={showToast} />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </main>
      <footer className="foot"></footer>
      {toast && (
        <div className="toast" data-testid="toast">
          {toast.message}
        </div>
      )}
    </>
  );
}
