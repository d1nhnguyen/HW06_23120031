# [API] [BUG-75] [FR-02, FR-08, FR-18] Body JSON hỏng gửi tới backend (POST /api/login, POST /api/checkout, PUT /api/admin/orders/:id/status) nhận trang HTML chứa stack trace và đường dẫn file trên server

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#121](https://github.com/d1nhnguyen/eshop-sut/issues/121) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-07 · **Thành phần:** Backend – xử lý lỗi phân tích body JSON, chung cho mọi API (quan sát ở `POST /api/login`, `POST /api/checkout`, `PUT /api/admin/orders/:id/status`) · **Mức độ / Ưu tiên:** Medium / Trung bình · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi bảo mật (lộ thông tin trong thông báo lỗi) · **Yêu cầu liên quan:** FR-02, FR-08, FR-18; OWASP API8:2023

## Môi trường

| | |
|---|---|
| SUT | EShop backend (`eshop-sut-main/backend`), bật bằng `node server.js`, cổng 3000 |
| Phiên bản SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Node.js | v22.23.4 |
| Hệ điều hành | Ubuntu 24.04.5 LTS |
| Dữ liệu | Backend vừa khởi động lại (dữ liệu seed); tài khoản dùng để tái hiện được đăng ký ngay trong các bước |
| Công cụ | `curl` trên chính máy chạy backend; test tự động: Postman collection `EShop API – 23120031` chạy bằng Newman 6.2.3 |

## Các bước tái hiện

1. Gửi body JSON bị cắt cụt:
   ```
   curl -s -i -X POST http://localhost:3000/api/login -H 'Content-Type: application/json' \
     -d '{"email":"bug75@example.com","password":'
   ```
2. Gửi body là `null`:
   ```
   curl -s -i -X POST http://localhost:3000/api/login -H 'Content-Type: application/json' -d 'null'
   ```

## Kết quả mong đợi

Mã `400` với body lỗi dạng JSON (ví dụ `{"error": "..."}`), không chứa stack trace, đường dẫn file hay tên thư viện phía server.

Căn cứ: tài liệu của SUT không mô tả response lỗi (`api_specification.md` chỉ có ví dụ thành công, L21, L32). Kết quả mong đợi dựa trên chuẩn chung: slide API Testing, mục Error Handling ("Standardized error body", "No leakage") và OWASP API8:2023 Security Misconfiguration. Mức căn cứ: **Chuẩn chung**.

## Kết quả thực tế

Mã `400` đúng, nhưng body là trang HTML in nguyên stack trace:

```
<pre>SyntaxError: Unexpected end of JSON input<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br>
 &nbsp; &nbsp;at parse (<SUT>/backend/node_modules/body-parser/lib/types/json.js:72:19)<br>
 &nbsp; &nbsp;at <SUT>/backend/node_modules/body-parser/lib/read.js:162:18<br> ...
[HTTP 400] [Content-Type: text/html; charset=utf-8]
```

Với body `null`: `SyntaxError: Unexpected token 'n', "null" is not valid JSON`, cùng dạng stack trace. Response lộ đường dẫn tuyệt đối của thư mục cài backend, tên và cấu trúc thư viện (`body-parser`, `raw-body`), và cho biết server chạy Node.js. Cùng kết quả với JSON có dấu phẩy thừa (`{"email": "...", "password": "...",}`) và body là một chuỗi JSON (`"abc@example.com"`).

### Cùng hiện tượng ở các API khác

Kết quả chạy chính thức ngày 08/12/2026 cho thấy đây là hành vi chung của backend, không riêng `/api/login`:

| API | Test | Body gửi | Response |
| --- | --- | --- | --- |
| `POST /api/checkout` | TC-CHECKOUT-087 | JSON thiếu `}` cuối | `400`, `text/html`, `SyntaxError: Expected ',' or '}' after property value in JSON at position 67` kèm stack trace |
| `PUT /api/admin/orders/:id/status` | TC-STATUS-088 | `{"status": "confirmed"` (thiếu `}`) | `400`, `text/html`, `SyntaxError: Expected ',' or '}' after property value in JSON at position 22`, stack trace tới `node_modules/body-parser/lib/types/json.js:72:19` |
| `PUT /api/admin/orders/:id/status` | TC-STATUS-091 | `"confirmed"` (chuỗi JSON) | `400`, `text/html`, `SyntaxError: Unexpected token '"', ""confirmed"" is not valid JSON`, stack trace qua `createStrictSyntaxError` (`json.js:109:10`) |
| `PUT /api/admin/orders/:id/status` | TC-STATUS-092 | `1` | `400`, `text/html`, `SyntaxError: Unexpected token '1', "1" is not valid JSON`, cùng dạng stack trace |
| `PUT /api/admin/orders/:id/status` | TC-STATUS-093 | `null` | `400`, `text/html`, `SyntaxError: Unexpected token 'n', "null" is not valid JSON`, cùng dạng stack trace |

Ở cả bốn test API-3, đơn hàng vẫn `pending` sau request; ở 087, không có đơn mới. Chỉ body lỗi sai.

## Mức độ nghiêm trọng

**Medium / Trung bình.** Không vượt được xác thực, nhưng người chưa đăng nhập lấy được thông tin nội bộ của server chỉ bằng một request sai cú pháp; client chờ JSON thì nhận HTML.

## Liên quan

Hiện tượng cùng dạng với #127 (BUG-81, body lớn hơn giới hạn nhận `413` kèm trang HTML có stack trace và đường dẫn file): lỗi phát sinh khi đọc body được trả bằng trang lỗi mặc định. Bug này nói về JSON sai cú pháp; BUG-81 nói về body vượt giới hạn kích thước. Hai bug được báo riêng và dẫn chéo nhau; nếu sửa chung một chỗ (trả lỗi JSON cho mọi lỗi đọc body) thì có thể đóng cùng lúc.

## Test phát hiện

API-1: TC-LOGIN-097, 098, 101, 103 (G4). API-2: TC-CHECKOUT-087 (G4). API-3: TC-STATUS-088, 091, 092, 093 (G4). Assertion fail: `[CC]` body khớp schema `Error`; `[CC]` `Content-Type` của response là `application/json`; `[CC]` body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at `.

## Bằng chứng

- Kết quả chạy chính thức ngày 07/12/2026: [`reports/api1_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_tong_hop.md), mục của các test nêu trên; báo cáo Newman của folder tương ứng trong `reports/`.
- Kết quả chạy chính thức API-2 và API-3 ngày 08/12/2026: [`reports/api2_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_tong_hop.md), mục TC-CHECKOUT-087; [`reports/api3_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_tong_hop.md), mục của các test nêu trên, nhóm H4 trong [`reports/api3_phan_tich.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_phan_tich.md).
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 07/12/2026; đường dẫn thư mục cài SUT trên máy được viết gọn thành `<SUT>`.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-LOGIN-097 (`reports/api1_g4.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-75 · TC-LOGIN-097 · reports/api1_g4.html](../../evidence/bugs/23120031_BUG-75_bang_chung_20261208.png)
