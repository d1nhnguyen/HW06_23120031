# [API] [BUG-81] [FR-08, FR-18] Body lớn hơn giới hạn gửi tới POST /api/checkout hoặc PUT /api/admin/orders/:id/status nhận 413 kèm trang HTML chứa stack trace và đường dẫn file trên server

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#127](https://github.com/d1nhnguyen/eshop-sut/issues/127) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-08 · **Thành phần:** Backend – xử lý lỗi khi đọc body, chung cho mọi API (quan sát ở `POST /api/checkout`, `PUT /api/admin/orders/:id/status`) · **Mức độ / Ưu tiên:** Medium / Trung bình · **Tái hiện được:** Luôn luôn

**Loại:** Lộ thông tin trong thông báo lỗi · **Yêu cầu liên quan:** FR-08, FR-18; OWASP API8:2023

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
   B=http://localhost:3000/api; E="bug81.$(date +%s)@example.com"
   curl -s -X POST $B/register -H 'Content-Type: application/json' \
     -d "{\"name\":\"Bug 81\",\"email\":\"$E\",\"password\":\"Rieng123!\"}"
   T=$(curl -s -X POST $B/login -H 'Content-Type: application/json' \
     -d "{\"email\":\"$E\",\"password\":\"Rieng123!\"}" | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
   curl -s -X POST $B/cart -H "Authorization: Bearer $T" -H 'Content-Type: application/json' \
     -d '{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}'
   ```
2. Tạo body khoảng 200 kB (`shipping_address` gồm 200 000 chữ `A`) và gửi checkout:
   ```
   printf '{"shipping_address":"%s"}' "$(head -c 200000 /dev/zero | tr '\0' A)" > big.json
   curl -s -i -X POST $B/checkout -H "Authorization: Bearer $T" \
     -H 'Content-Type: application/json' --data-binary @big.json
   ```

## Kết quả mong đợi

Request bị từ chối (mã `413` hoặc `400` đều được) với body lỗi là JSON. Response không chứa stack trace, tên file hay đường dẫn trên server.

Căn cứ: tài liệu của SUT không nói gì về kích thước body hay định dạng lỗi. Kết quả mong đợi dựa trên chuẩn chung: slide API Testing, mục Error Handling ("never return a stack trace", "No leakage"); OWASP API8:2023. Mức căn cứ: **Chuẩn chung** (quyết định C-01, C-09 trong `spec/00_oracle.md`).

## Kết quả thực tế

```
[HTTP 413] [Content-Type: text/html; charset=utf-8]
<pre>PayloadTooLargeError: request entity too large<br>
 &nbsp; &nbsp;at readStream (<SUT>/backend/node_modules/raw-body/index.js:163:17)<br>
 &nbsp; &nbsp;at getRawBody (<SUT>/backend/node_modules/raw-body/index.js:116:12)<br>
 &nbsp; &nbsp;at read (<SUT>/backend/node_modules/body-parser/lib/read.js:113:3)<br>
 &nbsp; &nbsp;at jsonParser (<SUT>/backend/node_modules/body-parser/lib/types/json.js:88:5)<br> ...
```

Mã `413` là hợp lý và không có đơn nào được tạo. Lỗi nằm ở body: trang HTML lộ tên thư viện, số dòng và đường dẫn cài đặt backend trên máy.

### Cùng hiện tượng ở `PUT /api/admin/orders/:id/status`

TC-STATUS-102 (lần chạy chính thức ngày 08/12/2026) gửi bằng token admin body `{"status": "confirmed", "pad": "AAA…"}` khoảng 200 kB tới một đơn `pending`. Response là `413`, `Content-Type: text/html; charset=utf-8`, trang HTML `PayloadTooLargeError: request entity too large`, kèm stack trace tới `node_modules/raw-body/index.js:163:17`, giống response của checkout ở trên. Đơn vẫn `pending`.

## Mức độ nghiêm trọng

**Medium / Trung bình.** Không cần quyền gì đặc biệt (chỉ cần một token thường) để làm lộ cấu trúc thư mục và thư viện của server, thông tin có ích cho kẻ tấn công.

## Liên quan

Hiện tượng cùng dạng với #121 (BUG-75, body JSON hỏng gửi tới backend nhận trang HTML có stack trace): lỗi phát sinh khi đọc body được trả bằng trang lỗi mặc định. BUG-75 nói về JSON sai cú pháp; bug này nói về body vượt giới hạn kích thước. Hai bug được báo riêng và dẫn chéo nhau; nếu sửa chung một chỗ (trả lỗi JSON cho mọi lỗi đọc body) thì có thể đóng cùng lúc.

## Test phát hiện

API-2: TC-CHECKOUT-094 (G4). API-3: TC-STATUS-102 (G4), cùng hai assertion. Assertion fail: `[CC]` mã không phải `500` và không lộ stack trace (fail ở vế stack trace); `[CC]` của assertion "kết quả thuộc đúng một trong hai trường hợp" (bị từ chối nhưng body lỗi không khớp schema `Error`).

## Bằng chứng

- Kết quả chạy chính thức ngày 08/12/2026: [`reports/api2_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_tong_hop.md), mục TC-CHECKOUT-094; báo cáo Newman `reports/api2_g4.html`.
- Kết quả chạy chính thức API-3 ngày 08/12/2026: [`reports/api3_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_tong_hop.md), mục TC-STATUS-102, nhóm H7 trong [`reports/api3_phan_tich.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_phan_tich.md); báo cáo Newman `reports/api3_g4.html`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 08/12/2026; đường dẫn thư mục cài SUT trên máy được viết gọn thành `<SUT>`.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-CHECKOUT-094 (`reports/api2_g4.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-81 · TC-CHECKOUT-094 · reports/api2_g4.html](../../evidence/bugs/23120031_BUG-81_bang_chung_20261208.png)
