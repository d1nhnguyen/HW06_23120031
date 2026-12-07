# [API] [BUG-75] [FR-02] Body JSON hỏng gửi tới POST /api/login nhận trang HTML chứa stack trace và đường dẫn file trên server

**Nhãn:** `bug`, `HW06` · **Trạng thái:** nháp, chưa tạo issue

**Người báo:** 23120031 · **Ngày:** 2026-12-07 · **Thành phần:** Backend – xử lý lỗi phân tích body (quan sát ở `POST /api/login`) · **Mức độ / Ưu tiên:** Medium / Trung bình · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi bảo mật (lộ thông tin trong thông báo lỗi) · **Yêu cầu liên quan:** FR-02; OWASP API8:2023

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

## Mức độ nghiêm trọng

**Medium / Trung bình.** Không vượt được xác thực, nhưng người chưa đăng nhập lấy được thông tin nội bộ của server chỉ bằng một request sai cú pháp; client chờ JSON thì nhận HTML.

## Test phát hiện

TC-LOGIN-097, 098, 101, 103 (G4). Assertion fail: `[CC]` body khớp schema `Error`; `[CC]` `Content-Type` của response là `application/json`; `[CC]` body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at `.

## Bằng chứng

- Kết quả chạy chính thức ngày 07/12/2026: [`reports/api1_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_tong_hop.md), mục của các test nêu trên; báo cáo Newman của folder tương ứng trong `reports/`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 07/12/2026; đường dẫn thư mục cài SUT trên máy được viết gọn thành `<SUT>`.
