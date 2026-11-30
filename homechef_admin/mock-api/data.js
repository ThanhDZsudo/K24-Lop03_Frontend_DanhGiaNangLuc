// Dữ liệu mẫu của API mock (không sửa). Sinh cố định 120 sản phẩm, id 1 là cũ nhất.
export const categories = [
  { id: 'cookware', name: 'Nồi chảo' },
  { id: 'knife', name: 'Dao kéo' },
  { id: 'appliance', name: 'Đồ điện bếp' },
  { id: 'cup', name: 'Ly cốc' },
  { id: 'storage', name: 'Hộp đựng' },
];

const NAMES = {
  cookware: ["Nồi inox 3 đáy 24cm", "Nồi áp suất 5L", "Nồi lẩu 30cm", "Bộ nồi 3 chiếc", "Chảo chống dính 26cm", "Chảo gang 28cm"],
  knife: ["Dao thái thịt Nhật", "Dao chặt xương", "Dao gọt hoa quả", "Dao bào rau củ", "Dao cắt bánh mì", "Dao kéo đa năng"],
  appliance: ["Máy xay sinh tố", "Ấm siêu tốc 1.7L", "Lò vi sóng 20L", "Bếp từ đơn", "Máy chiên không dầu", "Máy ép chậm"],
  cup: ["Ly thủy tinh 350ml", "Cốc sứ in hoa", "Bình giữ nhiệt 500ml", "Ly sứ cặp", "Cốc đo lường", "Bộ ly 6 chiếc"],
  storage: ["Hộp thủy tinh 1L", "Hộp nhựa 3 ngăn", "Hũ gia vị", "Hộp cơm giữ nhiệt", "Túi zip thực phẩm", "Khay đá silicon"],
};
const VARIANTS = ['', ' Plus', ' Mini', ' Pro'];
const SKU_PREFIX = { cookware: 'NOC', knife: 'DAO', appliance: 'DIE', cup: 'LYC', storage: 'HOP' };
const BASE_PRICE = { cookware: 690000, knife: 250000, appliance: 1490000, cup: 90000, storage: 120000 };

function taoDuLieu() {
  let seed = 20261204;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const cats = categories.map((c) => c.id);
  const dem = { cookware: 0, knife: 0, appliance: 0, cup: 0, storage: 0 };
  const ds = [];
  for (let id = 1; id <= 120; id += 1) {
    const category = cats[(id - 1) % cats.length];
    const k = dem[category]++;
    const name = NAMES[category][k % 6] + VARIANTS[Math.floor(k / 6) % 4];
    const price = Math.round((BASE_PRICE[category] * (0.6 + rand() * 1.8)) / 10000) * 10000;
    const stock = rand() < 0.12 ? 0 : Math.floor(rand() * 80) + 1;
    const status = rand() < 0.2 ? 'inactive' : 'active';
    const createdAt = new Date(Date.UTC(2026, 6, 1) + id * 9 * 3600 * 1000).toISOString();
    ds.push({ id, name, sku: `${SKU_PREFIX[category]}${String(id).padStart(5, '0')}`, category, price, stock, status, createdAt });
  }
  // Cố định vài giá trị trong 8 sản phẩm đầu (dùng cho Mục 4.1).
  Object.assign(ds[0], { price: 890000, stock: 35, status: 'active' });
  Object.assign(ds[1], { stock: 12, status: 'active' });
  Object.assign(ds[2], { stock: 0, status: 'active' });
  Object.assign(ds[3], { stock: 6, status: 'active' });
  Object.assign(ds[4], { stock: 18, status: 'inactive' });
  Object.assign(ds[5], { stock: 40, status: 'active' });
  Object.assign(ds[6], { stock: 9, status: 'inactive' });
  Object.assign(ds[7], { stock: 3, status: 'active' });
  return ds;
}

export const allProducts = taoDuLieu();
