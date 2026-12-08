# [API] [BUG-77] [FR-02, FR-08, FR-18] Gọi API bằng sai method hoặc sai đường dẫn nhận trang HTML "Cannot <METHOD> <đường dẫn>" thay vì body lỗi JSON (/api/login, /api/checkout, /api/admin/orders/:id/status)

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#123](https://github.com/d1nhnguyen/eshop-sut/issues/123) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-07 · **Thành phần:** Backend – định tuyến, xử lý route không tồn tại (quan sát ở `/api/login`, `/api/checkout`, `/api/admin/orders/:id/status`) · **Mức độ / Ưu tiên:** Minor / Thấp · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi xử lý lỗi (định dạng response) · **Yêu cầu liên quan:** FR-02, FR-08, FR-18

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

1. Gọi bằng `GET`, thông tin đăng nhập ở query string:
   ```
   curl -s -i 'http://localhost:3000/api/login?email=bug77%40example.com&password=Rieng123!'
   ```
2. Gọi bằng `PUT` với body JSON:
   ```
   curl -s -i -X PUT http://localhost:3000/api/login -H 'Content-Type: application/json' \
     -d '{"email":"bug77@example.com","password":"Rieng123!"}'
   ```

## Kết quả mong đợi

Request bị từ chối bằng một response lỗi dạng JSON (`Content-Type: application/json`, có `message` hoặc `error`), như mọi lỗi khác của API.

Căn cứ: `api_specification.md` L24 ghi đăng nhập là `POST /api/login`; tài liệu không mô tả response khi sai method. Kết quả mong đợi dựa trên chuẩn chung: slide API Testing, mục Error Handling ("Standardized error body"). Mức căn cứ: **Chuẩn chung**. Mã `405` thay cho `404` chỉ là suy luận của người kiểm thử và không thuộc bug này.

## Kết quả thực tế

```
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Error</title></head>
<body><pre>Cannot GET /api/login</pre></body>
</html>
[HTTP 404] [Content-Type: text/html; charset=utf-8]
```

Với `PUT`: `Cannot PUT /api/login`, cùng mã và cùng `Content-Type`. Không có token nào được cấp; không có stack trace.

### Cùng hiện tượng ở các API khác

Kết quả chạy chính thức ngày 08/12/2026, mọi response dưới đây đều là `404`, `Content-Type: text/html; charset=utf-8`, body `<pre>Cannot <METHOD> <đường dẫn></pre>`, không có stack trace:

| API | Test | Request | Body nhận được |
| --- | --- | --- | --- |
| `/api/checkout` | TC-CHECKOUT-091, 092 | `PUT`, `GET` | `Cannot PUT /api/checkout`, `Cannot GET /api/checkout` |
| `/api/admin/orders/:id/status` | TC-STATUS-097, 098, 099 | `PATCH`, `POST`, `GET` | `Cannot PATCH /api/admin/orders/99/status`, `Cannot POST /api/admin/orders/100/status`, `Cannot GET /api/admin/orders/101/status` |
| `/api/admin/orders/:id/status` | TC-STATUS-007 | `PUT` với `:id` rỗng | `Cannot PUT /api/admin/orders//status` |

Không có đơn nào được tạo hay đổi trạng thái.

## Mức độ nghiêm trọng

**Minor / Thấp.** Chỉ là định dạng response lỗi không nhất quán: client phân giải JSON sẽ gặp lỗi khi nhận HTML.

## Test phát hiện

API-1: TC-LOGIN-109, 110 (G4). API-2: TC-CHECKOUT-091, 092 (G4). API-3: TC-STATUS-097, 098, 099 (G4) và 007 (G1; chỉ fail `[CC]` body là JSON object có `message` hoặc `error`). Assertion fail: `[CC]` body khớp schema `Error`; `[CC]` `Content-Type` của response là `application/json`.

## Bằng chứng

- Kết quả chạy chính thức ngày 07/12/2026: [`reports/api1_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_tong_hop.md), mục của các test nêu trên; báo cáo Newman của folder tương ứng trong `reports/`.
- Kết quả chạy chính thức API-2 và API-3 ngày 08/12/2026: [`reports/api2_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api2_tong_hop.md), mục TC-CHECKOUT-091, 092; [`reports/api3_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_tong_hop.md), mục của các test nêu trên, nhóm H6 trong [`reports/api3_phan_tich.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_phan_tich.md).
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 07/12/2026; đường dẫn thư mục cài SUT trên máy được viết gọn thành `<SUT>`.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-LOGIN-109 (`reports/api1_g4.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-77 · TC-LOGIN-109 · reports/api1_g4.html](../../evidence/bugs/23120031_BUG-77_bang_chung_20261208.png)
