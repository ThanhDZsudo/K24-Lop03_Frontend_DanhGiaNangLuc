# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Nguyễn Tiến Thành
- **Lớp:** K24-CNTT03
- **Link repository:** https://github.com/ThanhDZsudo/K24-Lop03_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** fbd4e19
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Dùng hook trong src/ai/useProductSearch_ai.js cho ProductListPage.jsx và chạy API bằng lệnh npm run api:cham (từ khoá bắt đầu bằng "noi" trễ 2,5 giây, các request khác trễ 0,1 giây).
2. Mở trang http://localhost:5173/products và chờ bảng sản phẩm tải xong.
3. Gõ "noi" vào ô tìm kiếm (search-input) và đợi quá 450 ms để request GET /api/products?page=1&limit=15&q=noi được gửi đi.
4. Ngay sau đó (trước khi đủ 2,5 giây), xoá nhanh "noi" rồi gõ "dao", đợi quá 450 ms để request GET /api/products?page=1&limit=15&q=dao được gửi đi và trả về sau 0,1 giây; tiếp tục chờ thêm khoảng 2 giây để request "noi" hoàn tất.
```

Kết quả hiển thị:

```text
Sau 0,1 giây khi request q=dao trả về, bảng hiển thị đúng danh sách Dao (24 sản phẩm, các dòng đầu là Dao kéo đa năng Pro, Dao cắt bánh mì Pro...). Khoảng 2 giây sau, khi request q=noi hoàn tất muộn hơn, bảng tự động bị thay thế thành danh sách Nồi (16 sản phẩm, các dòng đầu là Bộ nồi 3 chiếc Pro, Nồi lẩu 30cm Pro...) mặc dù ô tìm kiếm và URL đang là q=dao.
```

Kết quả đúng:

```text
Khi ô tìm kiếm và URL đang là q=dao, danh sách phải giữ nguyên kết quả của từ khoá "dao" (24 sản phẩm Dao). Request cũ q=noi phải bị huỷ hoặc bỏ qua, không được ghi đè kết quả mới.
```

#### b) Vì sao hook hiển thị sai

`useProductSearch_ai.js` không sử dụng `AbortController` hay hàm dọn dẹp (`cleanup`) trong `useEffect` để huỷ hoặc bỏ qua request cũ khi `params` thay đổi. Khi mạng chậm làm request gửi trước (`q=noi`, trễ 2,5 giây) trả về sau request gửi sau (`q=dao`, trễ 0,1 giây), phản hồi cũ vẫn gọi `setData` và `setTotal`, gây lỗi race condition làm dữ liệu cũ ghi đè lên dữ liệu mới nhất.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Hoàn thiện tìm kiếm debounce 450ms, bộ lọc danh mục/trạng thái và đồng bộ URL cho trang danh sách sản phẩm | Tạo hook `useDebounce` trong `src/hooks/useDebounce.js` và cập nhật `src/pages/ProductListPage.jsx` với `search-input`, `category-filter`, `status-filter`, `useSearchParams`, kèm `isSearchDirty` và `lastSubmittedQ` | Sửa phần lỗi state cũ trong `ProductListPage.jsx` và giữ giải pháp tách `useDebounce` | Tránh lỗi runtime từ code cũ (`setSearchInput`), gõ liên tiếp chỉ gửi 1 request sau 450 ms và bấm Back/Forward giữ đúng trạng thái ô tìm kiếm theo URL | Kiểm tra unit/integration test với Vitest (debounce 450 ms, lọc, đồng bộ URL) và `vite build` đều pass |
| 2 | Hoàn thiện hook tìm kiếm huỷ request bằng `AbortController` và xử lý các trường hợp biên | Hook `useProductSearch` dùng `AbortController` + cờ `cancelled` trong `src/hooks/useProductSearch.js` và chuẩn hoá `q`/`page` trong `src/pages/ProductListPage.jsx` | Giữ | Huỷ được request cũ khi tham số đổi trong `useEffect` cleanup, bỏ qua lỗi huỷ `axios.isCancel`, đồng thời xử lý gọn `q` chỉ gồm khoảng trắng và `page` không hợp lệ | Kiểm tra `useProductSearch` với Vitest (xác nhận `signal.aborted` và response cũ không ghi đè) và kiểm tra `npm run tu-kiem-tra` (3/3 pass) |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng** (nhập `"   "` hoặc mở URL `/products?q=%20%20%20`): chuẩn hoá bằng `.trim()` trước khi gửi API nên không truyền tham số `q` rỗng, đồng thời dùng `setSearchParams(..., { replace: true })` để xoá `q` rỗng khỏi URL.
- **Số trang không hợp lệ (`page=-3`, `page=0`, `page=abc`)**: kiểm tra `Number.isInteger(parsedPage) && parsedPage >= 1`, mặc định dùng `page = 1` khi gọi API và chuẩn hoá URL về hợp lệ bằng `replace: true`.
- **Số trang vượt quá tổng số trang (`page=999`)**: sau khi nhận `total` từ API, tính `totalPages = Math.max(1, Math.ceil(total / 15))` và tự động đưa về `totalPages` bằng `replace: true` (hoặc trang `1` nếu `total === 0`).