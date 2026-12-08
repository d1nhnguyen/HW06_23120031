# [API] [BUG-82] [FR-08] Token của tài khoản đã bị Admin xóa vẫn dùng được: POST /api/checkout tạo đơn cho tài khoản không còn tồn tại

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#128](https://github.com/d1nhnguyen/eshop-sut/issues/128) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-08 · **Thành phần:** Backend – xác thực token của `POST /api/checkout` · **Mức độ / Ưu tiên:** Major / Cao · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi xác thực (OWASP API2:2023 Broken Authentication) · **Yêu cầu liên quan:** FR-08, SEC-02

## Môi trường

| | |
|---|---|
| SUT | EShop backend (`eshop-sut-main/backend`), bật bằng `node server.js`, cổng 3000 |
| Phiên bản SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Node.js | v22.23.4 |
| Hệ điều hành | Ubuntu 24.04.5 LTS |
| Dữ liệu | Dữ liệu seed và các tài khoản, đơn do lần chạy test để lại; tài khoản R được đăng ký ngay trong các bước và chỉ tài khoản này bị xóa |
| Công cụ | `curl` trên chính máy chạy backend; test tự động: Postman collection `EShop API – 23120031` chạy bằng Newman 6.2.3 |

## Các bước tái hiện

1. Đăng ký tài khoản R (response trả `id` của R), đăng nhập lấy `T`, thêm một sản phẩm vào giỏ:
   ```
   B=http://localhost:3000/api; E="bug82.$(date +%s)@example.com"
   curl -s -X POST $B/register -H 'Content-Type: application/json' \
     -d "{\"name\":\"Bug 82\",\"email\":\"$E\",\"password\":\"Rieng123!\"}"
   # {"message":"User registered successfully","id":<idR>}
   T=$(curl -s -X POST $B/login -H 'Content-Type: application/json' \
     -d "{\"email\":\"$E\",\"password\":\"Rieng123!\"}" | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
   curl -s -X POST $B/cart -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
     -d '{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}'
   ```
2. Đăng nhập Admin, xóa R:
   ```
   TA=$(curl -s -X POST $B/login -H 'Content-Type: application/json' \
     -d '{"email":"admin@eshop.com","password":"Admin123!"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
   curl -s -i -X DELETE $B/admin/users/<idR> -H "Authorization: Bearer $TA"
   ```
3. Kiểm tra R đã bị xóa: đăng nhập lại bằng R.
   ```
   curl -s -i -X POST $B/login -H 'Content-Type: application/json' \
     -d "{\"email\":\"$E\",\"password\":\"Rieng123!\"}"
   ```
4. Checkout bằng token cũ `T` của R:
   ```
   curl -s -i -X POST $B/checkout -H "Authorization: Bearer $T" \
     -H 'Content-Type: application/json' -d '{"shipping_address":"123 Le Loi, TP.HCM"}'
   ```
5. Xem danh sách đơn bằng quyền Admin, lọc theo `user_id` = `idR`:
   ```
   curl -s $B/admin/orders -H "Authorization: Bearer $TA"
   ```

## Kết quả mong đợi

Bước 4 bị từ chối (`401` hoặc `403`) và không tạo đơn hàng. Bước 5 không có đơn nào mang `user_id` = `idR`.

Căn cứ: `README.md` SEC-02 (L279) yêu cầu các API nghiệp vụ phải có "JWT Token hợp lệ" nhưng không nói gì về hiệu lực của token sau khi tài khoản bị xóa. Kết quả mong đợi dựa trên chuẩn chung: token của tài khoản không còn tồn tại không đại diện cho người dùng nào nên không được dùng để thao tác nghiệp vụ (OWASP API2:2023 Broken Authentication). Mức căn cứ: **Chuẩn chung** cho "bị từ chối, không tạo đơn"; mã `401`/`403` chỉ ở mức Suy luận (quyết định K-17 trong `spec/00_oracle.md`).

## Kết quả thực tế

```
Bước 2: [HTTP 200] {"message":"User deleted"}
Bước 3: [HTTP 401] {"error":"Invalid email or password"}
Bước 4: [HTTP 200] {"message":"Checkout successful","orderId":<id>}
Bước 5: [{"id":<id>,"user_id":<idR>,"total_amount":null,"status":"pending",
          "shipping_address":"123 Le Loi, TP.HCM","created_at":"...","user_name":null}]
```

Tài khoản R không còn đăng nhập được (bước 3), nhưng token cấp trước đó vẫn tạo được đơn. Đơn mới mang `user_id` của một tài khoản đã bị xóa; danh sách đơn của Admin hiện `user_name: null` cho đơn này. (`total_amount: null` là hiện tượng của #5, không thuộc bug này.)

## Mức độ nghiêm trọng

**Major / Cao.** Xóa tài khoản không thu hồi được quyền truy cập: một tài khoản bị Admin xóa (ví dụ vì gian lận) vẫn tiếp tục đặt hàng bằng token cũ. Token hiện không có thời hạn (TC-LOGIN-067), nên quyền này kéo dài không giới hạn. Đơn tạo ra không gắn với người dùng nào, làm sai dữ liệu quản lý đơn của Admin.

## Test phát hiện

TC-CHECKOUT-096 (test do sinh viên bổ sung, `SV-02`). Assertion fail: `[CC]` bị từ chối, không tạo đơn (thực tế `200`); `[CC]` không có đơn nào thuộc `idR` ở `GET /api/admin/orders` (thực tế 1 đơn). Assertion `[SL]` mã thuộc `{401, 403}` cũng fail, là hệ quả của cùng hiện tượng.

## Bằng chứng

- Kết quả chạy chính thức ngày 08/12/2026: [`reports/api2_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_tong_hop.md), mục TC-CHECKOUT-096; báo cáo Newman `reports/api2_sv.html`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 08/12/2026; `id`, `user_id` và thời điểm được viết gọn thành `<id>`, `<idR>`, `...`.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-CHECKOUT-096 (`reports/api2_sv.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-82 · TC-CHECKOUT-096 · reports/api2_sv.html](../../evidence/bugs/23120031_BUG-82_bang_chung_20261208.png)
