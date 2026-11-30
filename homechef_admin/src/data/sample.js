// 8 sản phẩm mẫu cho Mục 4.1 (không sửa). Trường category là id danh mục; tên hiển thị lấy trong categoryNames.
export const categoryNames = {
  cookware: 'Nồi chảo',
  knife: 'Dao kéo',
  appliance: 'Đồ điện bếp',
  cup: 'Ly cốc',
  storage: 'Hộp đựng',
};

const sampleProducts = [
  { id: 1, name: 'Nồi inox 3 đáy 24cm', sku: 'NOC00001', category: 'cookware', price: 890000, stock: 35, status: 'active', createdAt: '2026-07-01T09:00:00.000Z' },
  { id: 2, name: 'Dao thái thịt Nhật', sku: 'DAO00002', category: 'knife', price: 550000, stock: 12, status: 'active', createdAt: '2026-07-01T18:00:00.000Z' },
  { id: 3, name: 'Máy xay sinh tố', sku: 'DIE00003', category: 'appliance', price: 2760000, stock: 0, status: 'active', createdAt: '2026-07-02T03:00:00.000Z' },
  { id: 4, name: 'Ly thủy tinh 350ml', sku: 'LYC00004', category: 'cup', price: 110000, stock: 6, status: 'active', createdAt: '2026-07-02T12:00:00.000Z' },
  { id: 5, name: 'Hộp thủy tinh 1L', sku: 'HOP00005', category: 'storage', price: 260000, stock: 18, status: 'inactive', createdAt: '2026-07-02T21:00:00.000Z' },
  { id: 6, name: 'Nồi áp suất 5L', sku: 'NOC00006', category: 'cookware', price: 620000, stock: 40, status: 'active', createdAt: '2026-07-03T06:00:00.000Z' },
  { id: 7, name: 'Dao chặt xương', sku: 'DAO00007', category: 'knife', price: 580000, stock: 9, status: 'inactive', createdAt: '2026-07-03T15:00:00.000Z' },
  { id: 8, name: 'Ấm siêu tốc 1.7L', sku: 'DIE00008', category: 'appliance', price: 3140000, stock: 3, status: 'active', createdAt: '2026-07-04T00:00:00.000Z' },
];

export default sampleProducts;
