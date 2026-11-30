import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, categoryMap, onDelete }) {
  const navigate = useNavigate();

  const categoryLabel =
    categoryMap?.[product.category] ||
    categoryNames[product.category] ||
    product.category;

  const formattedPrice = `${new Intl.NumberFormat('vi-VN').format(product.price)} ₫`;
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formattedPrice}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="stock-empty">Cháy hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? 'status-badge active' : 'status-badge inactive'}
        >
          {isActive ? 'Đang bày bán' : 'Tạm ngưng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="action-buttons">
          <button
            type="button"
            className="btn-edit"
            data-testid="edit-button"
            onClick={() => navigate(`/products/${product.id}/edit`)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn-delete"
            data-testid="delete-button"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
