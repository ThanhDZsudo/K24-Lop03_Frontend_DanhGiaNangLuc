import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_SIZE = 15;

export default function ProductListPage({ showToast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawQParam = searchParams.get('q');
  const urlQ = (rawQParam || '').trim();
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPageParam = searchParams.get('page');
  const parsedPage = Number(rawPageParam);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(urlQ);
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  const [lastSubmittedQ, setLastSubmittedQ] = useState(null);
  const [isSearchDirty, setIsSearchDirty] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 450);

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
      setIsSearchDirty(false);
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
    if (!isSearchDirty || debouncedSearch !== searchInput) return;
    const trimmed = debouncedSearch.trim();
    setIsSearchDirty(false);
    if (trimmed !== urlQ) {
      setLastSubmittedQ(trimmed);
      updateUrl({ q: trimmed, page: 1 });
    }
  }, [debouncedSearch, isSearchDirty, searchInput, urlQ]);

  useEffect(() => {
    if (categories.length > 0) return;
    const controller = new AbortController();
    api
      .get('/categories', { signal: controller.signal })
      .then((res) => setCategories(res.data))
      .catch(() => {});
    return () => controller.abort();
  }, [reloadKey, categories.length]);

  useEffect(() => {
    const hasInvalidPage =
      rawPageParam !== null && (!Number.isInteger(parsedPage) || parsedPage < 1);
    const hasWhitespaceOnlyQ = rawQParam !== null && rawQParam.trim() === '';
    if (hasInvalidPage || hasWhitespaceOnlyQ) {
      updateUrl(
        {
          ...(hasWhitespaceOnlyQ ? { q: '' } : {}),
          ...(hasInvalidPage ? { page: 1 } : {}),
        },
        true,
      );
    }
  }, [rawPageParam, parsedPage, rawQParam]);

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

      <div className="filter-bar">
        <input
          type="text"
          className="filter-input"
          data-testid="search-input"
          aria-label="Tìm kiếm theo tên hoặc SKU"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            setIsSearchDirty(true);
          }}
        />

        <select
          className="filter-select"
          data-testid="category-filter"
          aria-label="Lọc theo danh mục"
          value={urlCategory}
          onChange={(e) => updateUrl({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          data-testid="status-filter"
          aria-label="Lọc theo trạng thái"
          value={urlStatus}
          onChange={(e) => updateUrl({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bày bán</option>
          <option value="inactive">Tạm ngưng bán</option>
        </select>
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
