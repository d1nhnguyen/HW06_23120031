# [API] [BUG-77] [FR-02] Gọi /api/login bằng GET hoặc PUT nhận trang HTML "Cannot GET /api/login" thay vì body lỗi JSON

**Nhãn:** `bug`, `HW06` · **Trạng thái:** nháp, chưa tạo issue

**Người báo:** 23120031 · **Ngày:** 2026-12-07 · **Thành phần:** Backend – định tuyến của backend (quan sát ở `/api/login`) · **Mức độ / Ưu tiên:** Minor / Thấp · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi xử lý lỗi (định dạng response) · **Yêu cầu liên quan:** FR-02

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

## Mức độ nghiêm trọng

**Minor / Thấp.** Chỉ là định dạng response lỗi không nhất quán: client phân giải JSON sẽ gặp lỗi khi nhận HTML.

## Test phát hiện

TC-LOGIN-109, 110 (G4). Assertion fail: `[CC]` body khớp schema `Error`; `[CC]` `Content-Type` của response là `application/json`.

## Bằng chứng

- Kết quả chạy chính thức ngày 07/12/2026: [`reports/api1_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_tong_hop.md), mục của các test nêu trên; báo cáo Newman của folder tương ứng trong `reports/`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 07/12/2026; đường dẫn thư mục cài SUT trên máy được viết gọn thành `<SUT>`.
