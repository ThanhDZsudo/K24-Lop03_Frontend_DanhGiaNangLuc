import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import api from '../api/axiosClient.js';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

export default function ProductFormPage({ showToast }) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadInitial() {
      setErrors({});
      setFormError('');
      setNotFound(false);

      if (!isEdit) {
        setForm(EMPTY_FORM);
        setLoading(false);
      } else {
        setLoading(true);
      }

      try {
        if (isEdit) {
          const [catRes, prodRes] = await Promise.all([
            api.get('/categories', { signal: controller.signal }),
            api.get(`/products/${id}`, { signal: controller.signal }),
          ]);
          setCategories(catRes.data);
          const p = prodRes.data;
          setForm({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: p.price !== undefined && p.price !== null ? String(p.price) : '',
            stock: p.stock !== undefined && p.stock !== null ? String(p.stock) : '',
            status: p.status ?? 'active',
          });
        } else {
          const catRes = await api.get('/categories', { signal: controller.signal });
          setCategories(catRes.data);
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setFormError(
            err.response?.data?.message || err.message || 'Không thể tải dữ liệu',
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadInitial();
    return () => controller.abort();
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function validate() {
    const nextErrors = {};
    const trimmedName = form.name.trim();

    if (trimmedName.length < 3 || trimmedName.length > 100) {
      nextErrors.name = 'Tên sản phẩm từ 3 đến 100 ký tự';
    }
    if (!/^[A-Z]{3}\d{5}$/.test(form.sku)) {
      nextErrors.sku = 'SKU phải đúng dạng ABC12345 (3 chữ in hoa viết liền 5 chữ số)';
    }
    if (!form.category) {
      nextErrors.category = 'Vui lòng chọn danh mục';
    }

    const priceRaw = String(form.price).trim();
    const priceNum = Number(priceRaw);
    if (priceRaw === '' || !Number.isFinite(priceNum) || priceNum <= 0) {
      nextErrors.price = 'Giá phải lớn hơn 0';
    }

    const stockRaw = String(form.stock).trim();
    const stockNum = Number(stockRaw);
    if (stockRaw === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      nextErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    if (!['active', 'inactive'].includes(form.status)) {
      nextErrors.status = 'Trạng thái không hợp lệ';
    }

    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setFormError('');

    const payload = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 409) {
        const field = data?.field || 'sku';
        setErrors((prev) => ({
          ...prev,
          [field]: data?.message || 'SKU đã tồn tại',
        }));
      } else if (status === 400 && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else if (status === 404) {
        setNotFound(true);
      } else {
        setFormError(data?.message || err.message || 'Có lỗi xảy ra, vui lòng thử lại');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="state-box" data-testid="loading">
          Đang tải thông tin sản phẩm...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>Sửa sản phẩm</h1>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/products')}
          >
            Quay lại
          </button>
        </div>
        <div className="state-box error-box">
          <p data-testid="error-message">Không tìm thấy sản phẩm</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/products')}
          >
            Về danh sách
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => navigate('/products')}
        >
          Quay lại
        </button>
      </div>

      <form
        className="product-form"
        data-testid="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {formError && <p className="form-error-banner">{formError}</p>}

        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            placeholder="VD: NOC00001"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-row-two">
          <div className="form-group">
            <label htmlFor="price">Giá</label>
            <input
              id="price"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
            />
            {errors.price && (
              <p className="field-error" data-testid="field-error-price">
                {errors.price}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="stock">Tồn kho</label>
            <input
              id="stock"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
            />
            {errors.stock && (
              <p className="field-error" data-testid="field-error-stock">
                {errors.stock}
              </p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bày bán</option>
            <option value="inactive">Tạm ngưng bán</option>
          </select>
          {errors.status && (
            <p className="field-error" data-testid="field-error-status">
              {errors.status}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/products')}
          >
            Huỷ
          </button>
          <button
            type="submit"
            className="btn-primary"
            data-testid="submit-button"
            disabled={submitting}
          >
            {submitting ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </div>
  );
}
