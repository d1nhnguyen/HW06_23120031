# [API] [BUG-80] [FR-08] POST /api/checkout nhận shipping_address kiểu số, boolean, mảng, object hoặc null và tạo đơn với địa chỉ "12345", "1", "[object Object]" hoặc null

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#126](https://github.com/d1nhnguyen/eshop-sut/issues/126) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-08 · **Thành phần:** Backend – `POST /api/checkout` · **Mức độ / Ưu tiên:** Medium / Trung bình · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi kiểm tra dữ liệu đầu vào · **Yêu cầu liên quan:** FR-08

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

1. Đăng ký, đăng nhập lấy token `T`:
   ```
   B=http://localhost:3000/api; E="bug80.$(date +%s)@example.com"
   curl -s -X POST $B/register -H 'Content-Type: application/json' \
     -d "{\"name\":\"Bug 80\",\"email\":\"$E\",\"password\":\"Rieng123!\"}"
   T=$(curl -s -X POST $B/login -H 'Content-Type: application/json' \
     -d "{\"email\":\"$E\",\"password\":\"Rieng123!\"}" | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
   ```
2. Với mỗi giá trị `V` trong `12345`, `true`, `{"street":"123 Le Loi","city":"TP.HCM"}`, `null`: thêm một sản phẩm vào giỏ rồi checkout với `shipping_address` = `V`:
   ```
   curl -s -X POST $B/cart -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
     -d '{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}'
   curl -s -i -X POST $B/checkout -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
     -d '{"shipping_address":12345}'
   ```
3. Xem các đơn vừa tạo:
   ```
   curl -s $B/orders/my-orders -H "Authorization: Bearer $T"
   ```

## Kết quả mong đợi

Cả bốn request ở bước 2 bị từ chối bằng `400 Bad Request`, không tạo đơn hàng. Giỏ hàng còn nguyên.

Căn cứ: body mẫu của `api_specification.md` (mục 4.3) cho `shipping_address` là chuỗi. Tài liệu không có bảng kiểu dữ liệu và không ghi mã lỗi. Kết quả mong đợi dựa trên chuẩn chung: slide API Testing ("400 invalid input") và nguyên tắc request lỗi không được để lại tác dụng phụ (slide, mục Reliability). Mức căn cứ: **Chuẩn chung** (quyết định C-11 và K-16 trong `spec/00_oracle.md`).

## Kết quả thực tế

Cả bốn request:

```
[HTTP 200] {"message":"Checkout successful","orderId":<id>}
```

Bước 3 cho thấy bốn đơn mới ở trạng thái `pending`, địa chỉ lần lượt là:

```
"shipping_address":"12345"
"shipping_address":"1"                  (gửi true)
"shipping_address":"[object Object]"   (gửi object)
"shipping_address":null
```

Trong lần chạy test, mảng `["123 Le Loi, TP.HCM"]` cũng được nhận và lưu thành `"[object Object]"`. Dữ liệu gốc của client bị mất: một object địa chỉ đầy đủ chỉ còn chuỗi `"[object Object]"`.

## Mức độ nghiêm trọng

**Medium / Trung bình.** Tạo ra đơn hàng không có địa chỉ giao hàng dùng được. Client gửi sai kiểu không nhận được lỗi nào, nên người dùng tưởng đã đặt hàng thành công.

## Test phát hiện

TC-CHECKOUT-028, 029, 030, 031 (G1); 053 (G2, lần checkout đầu với `shipping_address: null`); 085 (G4). Assertion fail: `[CC]` mã `400`, thực tế `200`; `[CC]` không có đơn mới. Ở 053, đơn thừa này làm `my-orders` có 2 đơn thay vì 1.

Không gửi `shipping_address`, gửi chuỗi rỗng hoặc chỉ khoảng trắng (025, 026, 027) cũng được nhận. Các trường hợp đó chỉ ở mức Suy luận (K-04), nên được ghi là đề xuất, không thuộc bug này.

## Bằng chứng

- Kết quả chạy chính thức ngày 08/12/2026: [`reports/api2_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_tong_hop.md), mục của các test nêu trên; nhóm H6 trong [`reports/api2_phan_tich.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_phan_tich.md); báo cáo Newman `reports/api2_g1.html`, `reports/api2_g2.html`, `reports/api2_g4.html`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 08/12/2026.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-CHECKOUT-028 (`reports/api2_g1.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-80 · TC-CHECKOUT-028 · reports/api2_g1.html](../../evidence/bugs/23120031_BUG-80_bang_chung_20261208.png)
