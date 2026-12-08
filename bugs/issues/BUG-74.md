# [API] [BUG-74] [FR-02] POST /api/login trả 401 "Invalid email or password" thay vì 400 khi thiếu trường, giá trị null, rỗng hoặc sai kiểu

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#120](https://github.com/d1nhnguyen/eshop-sut/issues/120) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-07 · **Thành phần:** Backend – `POST /api/login` · **Mức độ / Ưu tiên:** Minor / Thấp · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi kiểm tra dữ liệu đầu vào · **Yêu cầu liên quan:** FR-02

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

1. Đăng ký một tài khoản:
   ```
   curl -s -X POST http://localhost:3000/api/register -H 'Content-Type: application/json' \
     -d '{"name":"Bug 74","email":"bug74@example.com","password":"Rieng123!"}'
   ```
2. Gửi đăng nhập thiếu trường `password`:
   ```
   curl -s -i -X POST http://localhost:3000/api/login -H 'Content-Type: application/json' \
     -d '{"email":"bug74@example.com"}'
   ```
3. Gửi `email` kiểu số:
   ```
   curl -s -i -X POST http://localhost:3000/api/login -H 'Content-Type: application/json' \
     -d '{"email":12345,"password":"Rieng123!"}'
   ```
4. Gửi body là object rỗng:
   ```
   curl -s -i -X POST http://localhost:3000/api/login -H 'Content-Type: application/json' -d '{}'
   ```

## Kết quả mong đợi

Cả ba request ở bước 2–4 trả `400 Bad Request` kèm thông báo lỗi dữ liệu đầu vào.

Căn cứ: tài liệu của SUT (`README.md` FR-02, L38–44; `api_specification.md` mục 1.2) không ghi mã lỗi nào cho API này. Kết quả mong đợi dựa trên chuẩn chung: slide API Testing của môn học, bảng mã trạng thái ("400 invalid input", "401 unauthenticated"). Mức căn cứ: **Chuẩn chung**. Body mẫu của `api_specification.md` (L25–31) cho thấy `email` và `password` là chuỗi.

## Kết quả thực tế

Cả ba request trả cùng một response, giống hệt trường hợp sai mật khẩu:

```
{"error":"Invalid email or password"}
[HTTP 401] [Content-Type: application/json; charset=utf-8]
```

Client không phân biệt được "request sai cấu trúc" với "sai thông tin đăng nhập". Các biến thể khác cho cùng kết quả: `email` là `null`, chuỗi rỗng, boolean, mảng, object; `password` là `null`, chuỗi rỗng, số, boolean, mảng, object; tên khóa viết sai hoa/thường (`Email`, `PASSWORD`); body là mảng bọc một object đúng; thông tin đăng nhập nằm ở query string còn body là `{}`.

Quan sát thêm, chưa tính là bug riêng: request thiếu hoặc `null` mật khẩu gửi kèm email của một tài khoản có vẻ được tính như một lần đăng nhập sai của tài khoản đó (TC-LOGIN-047, 048: sau request này chỉ cần thêm một lần sai là tài khoản nhận `403` khóa).

## Mức độ nghiêm trọng

**Minor / Thấp.** Không cấp token cho request sai; ảnh hưởng là mã trạng thái không đúng loại lỗi, gây khó cho client và cho việc giám sát.

## Test phát hiện

TC-LOGIN-011, 012, 013, 015, 016, 017, 018, 030, 031, 033, 034, 035, 036 (G1); 047, 048 (G2); 094, 099, 100, 102, 104, 113 (G4). Assertion fail: `[CC]` mã `400`, thực tế `401`.

## Bằng chứng

- Kết quả chạy chính thức ngày 07/12/2026: [`reports/api1_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_tong_hop.md), mục của các test nêu trên; báo cáo Newman của folder tương ứng trong `reports/`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 07/12/2026; đường dẫn thư mục cài SUT trên máy được viết gọn thành `<SUT>`.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-LOGIN-011 (`reports/api1_g1.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-74 · TC-LOGIN-011 · reports/api1_g1.html](../../evidence/bugs/23120031_BUG-74_bang_chung_20261208.png)
