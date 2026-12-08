# [API] [BUG-83] [FR-11] GET /api/orders/:id trả đơn hàng của người khác khi không gửi token hoặc dùng token của tài khoản khác

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#129](https://github.com/d1nhnguyen/eshop-sut/issues/129) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-08 · **Thành phần:** Backend – `GET /api/orders/:id` · **Mức độ / Ưu tiên:** Critical / Cao · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi phân quyền (OWASP API1:2023 Broken Object Level Authorization) và thiếu xác thực · **Yêu cầu liên quan:** FR-11, SEC-02

> API bị lỗi là `GET /api/orders/:id` (xem đơn hàng, FR-11), **không phải** `POST /api/checkout`. Lỗi được tìm ra khi kiểm đơn vừa tạo bằng checkout ở API-2; checkout chỉ là bước dựng đơn.

## Môi trường

| | |
|---|---|
| SUT | EShop backend (`eshop-sut-main/backend`), bật bằng `node server.js`, cổng 3000 |
| Phiên bản SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Node.js | v22.23.4 |
| Hệ điều hành | Ubuntu 24.04.5 LTS |
| Dữ liệu | Dữ liệu seed và các tài khoản, đơn do lần chạy test để lại; tài khoản A, B được đăng ký ngay trong các bước |
| Công cụ | `curl` trên chính máy chạy backend; test tự động: Postman collection `EShop API – 23120031` chạy bằng Newman 6.2.3 |

## Các bước tái hiện

1. Đăng ký và đăng nhập hai tài khoản A, B; lấy token `TA`, `TB`:
   ```
   B=http://localhost:3000/api; S=$(date +%s)
   for x in a b; do curl -s -X POST $B/register -H 'Content-Type: application/json' \
     -d "{\"name\":\"Bug 83 $x\",\"email\":\"bug83$x.$S@example.com\",\"password\":\"Rieng123!\"}"; done
   tok(){ curl -s -X POST $B/login -H 'Content-Type: application/json' \
     -d "{\"email\":\"bug83$1.$S@example.com\",\"password\":\"Rieng123!\"}" | node -pe 'JSON.parse(require("fs").readFileSync(0)).token'; }
   TA=$(tok a); TB=$(tok b)
   ```
2. A thêm một sản phẩm vào giỏ và đặt hàng; ghi lại `orderId`:
   ```
   curl -s -X POST $B/cart -H "Authorization: Bearer $TA" -H 'Content-Type: application/json' \
     -d '{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}'
   curl -s -X POST $B/checkout -H "Authorization: Bearer $TA" -H 'Content-Type: application/json' \
     -d '{"shipping_address":"123 Le Loi, TP.HCM"}'
   ```
3. Đọc đơn đó **không gửi token**:
   ```
   curl -s -i $B/orders/<orderId>
   ```
4. Đọc đơn đó bằng token của B:
   ```
   curl -s -i $B/orders/<orderId> -H "Authorization: Bearer $TB"
   ```

## Kết quả mong đợi

- Bước 3 bị từ chối bằng `401`, không trả thông tin đơn hàng.
- Bước 4 bị từ chối bằng `403` hoặc `404`, không trả thông tin đơn của A cho B.

Căn cứ:
- `api_specification.md` L112 ghi mọi API của mục 4 "Giỏ hàng & Đơn hàng", gồm `GET /api/orders/:id` (L142–143), yêu cầu header `Authorization: Bearer <token>`.
- `README.md` SEC-02 (L279) yêu cầu các API có tính bảo mật phải có token hợp lệ.
- `README.md` FR-11 (L166) ghi: "Người dùng chỉ xem được đơn hàng của chính mình."

Mức căn cứ: **Tài liệu** cho việc từ chối và không trả thông tin đơn. Mã cụ thể (`401`, `403`/`404`) là **Chuẩn chung** (quyết định C-02, C-03 trong `spec/00_oracle.md`; OWASP API1:2023).

## Kết quả thực tế

Bước 3 và bước 4 cho cùng một response:

```
[HTTP 200] [Content-Type: application/json; charset=utf-8]
{"id":<orderId>,"user_id":<idA>,"total_amount":null,"status":"pending",
 "shipping_address":"123 Le Loi, TP.HCM","created_at":"..."}
```

Không cần đăng nhập vẫn đọc được `user_id`, địa chỉ giao hàng, tổng tiền và trạng thái của bất kỳ đơn nào chỉ bằng `id`. `id` là số nguyên tăng dần: lần tái hiện đọc được cả đơn `id` = 1 (của một tài khoản khác) mà không gửi token.

## Mức độ nghiêm trọng

**Critical / Cao.** Bất kỳ ai gọi được tới API, kể cả không có tài khoản, đều duyệt được toàn bộ đơn hàng bằng cách tăng dần `id` và thu thập địa chỉ giao hàng (thông tin cá nhân) của mọi khách hàng. Vi phạm trực tiếp yêu cầu FR-11 và SEC-02 của tài liệu.

## Test phát hiện

TC-CHECKOUT-098 (test do sinh viên bổ sung, `SV-04`). Assertion fail:
- B3: `[TL]` bị từ chối, không trả thông tin đơn (thực tế `200` kèm đơn); `[CC]` mã `401`.
- B4: `[TL]` bị từ chối, không trả đơn của A cho B (thực tế `200` kèm đơn); `[CC]` mã thuộc `{403, 404}`.

## Bằng chứng

- Kết quả chạy chính thức ngày 08/12/2026: [`reports/api2_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_tong_hop.md), mục TC-CHECKOUT-098; báo cáo Newman `reports/api2_sv.html`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 08/12/2026; `id`, `user_id` và thời điểm được viết gọn.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-CHECKOUT-098 (`reports/api2_sv.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-83 · TC-CHECKOUT-098 · reports/api2_sv.html](../../evidence/bugs/23120031_BUG-83_bang_chung_20261208.png)
