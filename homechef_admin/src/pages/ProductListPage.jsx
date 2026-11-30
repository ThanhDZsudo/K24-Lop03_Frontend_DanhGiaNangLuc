import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_SIZE = 10;

export default function ProductListPage({ showToast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = (searchParams.get('q') || '').trim();
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPageParam = searchParams.get('page');
  const parsedPage = Number(rawPageParam);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [setSearchInput] = useState(urlQ);
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  const [lastSubmittedQ, setLastSubmittedQ] = useState(null);

  const [categories, setCategories] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  if (urlQ !== prevUrlQ) {
    setPrevUrlQ(urlQ);
    if (urlQ === lastSubmittedQ) {
      setLastSubmittedQ(null);
    } else {
      setLastSubmittedQ(null);
      setSearchInput(urlQ);
    }
  }

  function updateUrl(overrides = {}, replace = false) {
    const nextQ = overrides.q !== undefined ? overrides.q.trim() : urlQ;
    const nextCategory =
      overrides.category !== undefined ? overrides.category : urlCategory;
    const nextStatus =
      overrides.status !== undefined ? overrides.status : urlStatus;
    const nextPage = overrides.page !== undefined ? overrides.page : page;

    const nextParams = {};
    if (nextQ) nextParams.q = nextQ;
    if (nextCategory) nextParams.category = nextCategory;
    if (nextStatus) nextParams.status = nextStatus;
    if (nextPage > 1) nextParams.page = String(nextPage);

    setSearchParams(nextParams, { replace });
  }

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/categories', { signal: controller.signal })
      .then((res) => setCategories(res.data))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (rawPageParam !== null && (!Number.isInteger(parsedPage) || parsedPage < 1)) {
      updateUrl({ page: 1 }, true);
    }
  }, [rawPageParam, parsedPage]);

  const {
    data: products,
    total,
    loading,
    error,
  } = useProductSearch(
    {
      q: urlQ,
      category: urlCategory,
      status: urlStatus,
      page,
      limit: PAGE_SIZE,
    },
    reloadKey,
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    if (loading || error) return;
    if (total > 0 && page > totalPages) {
      updateUrl({ page: totalPages }, true);
    } else if (total === 0 && page > 1) {
      updateUrl({ page: 1 }, true);
    }
  }, [loading, error, total, page, totalPages]);

  const categoryMap = {};
  for (const cat of categories) {
    categoryMap[cat.id] = cat.name;
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      if (products.length === 1 && page > 1) {
        updateUrl({ page: page - 1 }, true);
      } else {
        setReloadKey((k) => k + 1);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Xoá sản phẩm thất bại');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="state-box error-box">
          <p data-testid="error-message">{error}</p>
          <button
            type="button"
            className="btn-secondary"
            data-testid="retry-button"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onDelete={setDeleteTarget}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              className="btn-page"
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={() => updateUrl({ page: page - 1 })}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              className="btn-page"
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={() => updateUrl({ page: page + 1 })}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {deleteTarget && (
        <div className="dialog-backdrop">
          <div className="confirm-dialog" data-testid="confirm-dialog">
            <h3>Xác nhận xoá</h3>
            <p>
              Bạn có chắc chắn muốn xoá sản phẩm{' '}
              <strong>{deleteTarget.name}</strong> ({deleteTarget.sku})?
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-secondary"
                data-testid="confirm-no"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn-primary"
                data-testid="confirm-yes"
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                {deleting ? 'Đang xoá...' : 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
