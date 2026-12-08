# [API] [BUG-79] [FR-08] POST /api/checkout trả 403 "Forbidden" thay vì 401 khi token sai định dạng, sai chữ ký hoặc bị giả mạo

**Nhãn:** `bug`, `HW06` · **Trạng thái:** nháp, chưa tạo issue

**Người báo:** 23120031 · **Ngày:** 2026-12-08 · **Thành phần:** Backend – xác thực token của `POST /api/checkout` · **Mức độ / Ưu tiên:** Minor / Thấp · **Tái hiện được:** Luôn luôn

**Loại:** Sai mã trạng thái (xác thực) · **Yêu cầu liên quan:** FR-08, SEC-02

## Môi trường

| | |
|---|---|
| SUT | EShop backend (`eshop-sut-main/backend`), bật bằng `node server.js`, cổng 3000 |
| Phiên bản SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Node.js | v22.23.4 |
| Hệ điều hành | Ubuntu 24.04.5 LTS |
| Dữ liệu | Dữ liệu seed và các tài khoản, đơn do lần chạy test để lại; tài khoản dùng để tái hiện được đăng ký ngay trong các bước |
| Công cụ | `curl` trên chính máy chạy backend; test tự động: Postman collection `EShop API – 23120031` chạy bằng Newman 6.2.3 |

## Các bước tái hiện

1. Đăng ký, đăng nhập lấy token `T`, thêm một sản phẩm vào giỏ:
   ```
   B=http://localhost:3000/api; E="bug79.$(date +%s)@example.com"
   curl -s -X POST $B/register -H 'Content-Type: application/json' \
     -d "{\"name\":\"Bug 79\",\"email\":\"$E\",\"password\":\"Rieng123!\"}"
   T=$(curl -s -X POST $B/login -H 'Content-Type: application/json' \
     -d "{\"email\":\"$E\",\"password\":\"Rieng123!\"}" | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
   curl -s -X POST $B/cart -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
     -d '{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}'
   ```
2. Checkout với token không phải JWT:
   ```
   curl -s -i -X POST $B/checkout -H 'Authorization: Bearer khongphaijwt' \
     -H 'Content-Type: application/json' -d '{"shipping_address":"123 Le Loi, TP.HCM"}'
   ```
3. Checkout với token `T` bị đổi ký tự cuối của chữ ký:
   ```
   curl -s -i -X POST $B/checkout -H "Authorization: Bearer ${T%?}x" \
     -H 'Content-Type: application/json' -d '{"shipping_address":"123 Le Loi, TP.HCM"}'
   ```
4. Để so sánh, checkout với header chỉ có `Bearer`, không có token:
   ```
   curl -s -i -X POST $B/checkout -H 'Authorization: Bearer' \
     -H 'Content-Type: application/json' -d '{"shipping_address":"123 Le Loi, TP.HCM"}'
   ```

## Kết quả mong đợi

Bước 2 và 3 trả `401 Unauthorized`, giống bước 4: cả ba đều là request chưa xác thực được. Không tạo đơn hàng.

Căn cứ: tài liệu của SUT chỉ yêu cầu "JWT Token hợp lệ" (`README.md` SEC-02, L279; `api_specification.md` L112), không ghi mã lỗi. Kết quả mong đợi dựa trên chuẩn chung: slide API Testing (ma trận xác thực, bảng mã "401 missing / invalid auth") và RFC 9110 §15.5.2, §15.5.4: `401` cho lỗi xác thực, `403` cho người dùng đã xác thực nhưng không đủ quyền. Mức căn cứ: **Chuẩn chung** (quyết định C-03 trong `spec/00_oracle.md`).

## Kết quả thực tế

```
Bước 2: [HTTP 403] {"error":"Forbidden"}
Bước 3: [HTTP 403] {"error":"Forbidden"}
Bước 4: [HTTP 401] {"error":"Unauthorized"}
```

`GET /api/orders/my-orders` bằng token `T` sau đó trả `[]`: không có đơn nào được tạo, phần chặn request vẫn đúng. Chỉ mã trạng thái sai.

Trong lần chạy test, mọi token có mặt nhưng không hợp lệ đều nhận `403`: header `Authorization` rỗng, scheme `Basic`, token dài 1 hoặc 4 000 ký tự, token bị sửa chữ ký, token bị sửa `id` hoặc `role` (giữ chữ ký cũ), token `alg: none`, token tự ký bằng 5 khóa dễ đoán (`secret`, `eshop`, `jwt_secret`, `your-secret-key`, `123456`). Không token nào trong số đó tạo được đơn. Thiếu tiền tố `Bearer` hoặc chỉ có `Bearer` thì nhận `401`.

## Mức độ nghiêm trọng

**Minor / Thấp.** Request giả mạo vẫn bị chặn. Ảnh hưởng: client nhận `403` sẽ hiểu là "đã đăng nhập nhưng không có quyền" thay vì "cần đăng nhập lại", nên không chuyển người dùng về màn hình đăng nhập khi token hỏng.

## Test phát hiện

TC-CHECKOUT-038, 040, 042, 043, 045, 046 (G1); 061, 062, 063, 064, 065 (G3). Assertion fail: `[CC]` mã `401`, thực tế `403`. Các assertion `[TL]` "không tạo đơn, giỏ còn nguyên" của những test này đều pass.

## Bằng chứng

- Kết quả chạy chính thức ngày 08/12/2026: [`reports/api2_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_tong_hop.md), mục của các test nêu trên; nhóm H5 trong [`reports/api2_phan_tich.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_phan_tich.md); báo cáo Newman `reports/api2_g1.html`, `reports/api2_g3.html`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 08/12/2026.
