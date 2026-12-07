# [API] [BUG-76] [FR-02] POST /api/login trả 500 kèm stack trace khi Content-Type không phải application/json hoặc không có Content-Type

**Nhãn:** `bug`, `HW06` · **Trạng thái:** nháp, chưa tạo issue

**Người báo:** 23120031 · **Ngày:** 2026-12-07 · **Thành phần:** Backend – `POST /api/login` · **Mức độ / Ưu tiên:** Major / Cao · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi lập trình (lỗi không được xử lý), lộ thông tin · **Yêu cầu liên quan:** FR-02; OWASP API8:2023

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

1. Gửi body JSON hợp lệ nhưng với `Content-Type: text/plain`:
   ```
   curl -s -i -X POST http://localhost:3000/api/login -H 'Content-Type: text/plain' \
     -d '{"email":"bug76@example.com","password":"Rieng123!"}'
   ```
2. Gửi cùng body, không có header `Content-Type`:
   ```
   curl -s -i -X POST http://localhost:3000/api/login -H 'Content-Type:' \
     -d '{"email":"bug76@example.com","password":"Rieng123!"}'
   ```

## Kết quả mong đợi

Server không trả `500` với bất kỳ input nào từ client; response lỗi là JSON và không chứa stack trace. Mã cụ thể (`400` hay `415`) tài liệu không quy định.

Căn cứ: tài liệu của SUT chỉ ghi "Body (JSON)" cho API này (`api_specification.md` L25), không nói gì về `Content-Type` khác. Kết quả mong đợi dựa trên chuẩn chung: slide API Testing, bảng mã trạng thái ("500 unhandled server fault") và mục Error Handling ("No leakage"); OWASP API8:2023. Mức căn cứ: **Chuẩn chung**.

## Kết quả thực tế

Cả hai request:

```
<pre>TypeError: Cannot destructure property 'email' of 'req.body' as it is undefined.<br>
 &nbsp; &nbsp;at <SUT>/backend/server.js:33:11<br>
 &nbsp; &nbsp;at Layer.handleRequest (<SUT>/backend/node_modules/router/lib/layer.js:152:17)<br> ...
[HTTP 500] [Content-Type: text/html; charset=utf-8]
```

Cùng kết quả với `Content-Type: application/x-www-form-urlencoded` và body `email=...&password=...`. Response lộ tên file và số dòng của mã nguồn backend (`server.js:33`) cùng đường dẫn cài đặt.

## Mức độ nghiêm trọng

**Major / Cao.** Một request không cần đăng nhập làm handler đăng nhập ném lỗi chưa xử lý và trả `500`; kèm theo là stack trace chỉ tới dòng mã cụ thể. Qua các lần chạy test, backend không dừng sau lỗi này (các request sau vẫn được phục vụ).

## Test phát hiện

TC-LOGIN-105, 106, 107 (G4). Assertion fail: `[CC]` mã không phải `500` và body không chứa `node_modules`, `.js:`, dòng `at `; `[CC]` response là JSON. TC-LOGIN-107 có assertion `[SETUP]` xác nhận request thực gửi đi không có header `Content-Type`.

## Bằng chứng

- Kết quả chạy chính thức ngày 07/12/2026: [`reports/api1_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_tong_hop.md), mục của các test nêu trên; báo cáo Newman của folder tương ứng trong `reports/`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 07/12/2026; đường dẫn thư mục cài SUT trên máy được viết gọn thành `<SUT>`.
