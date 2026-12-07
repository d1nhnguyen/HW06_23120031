# API-1 `POST /api/login` — Lượt G4: schema và xử lý lỗi

Output nguyên văn của AI, chưa qua rà soát. Chỉ dựa trên `spec/00_oracle.md` (C-01, C-02, C-05, C-06, C-07, C-09, C-10, C-11, L-01, L-02, L-16) và `spec/openapi.yaml`; không gọi API, không đọc mã nguồn backend.

## Bước 1 — Bảng các điểm kiểm

### Quy ước

- **Mức**: TL = Tài liệu, CC = Chuẩn chung, SL = Suy luận, theo cột "Mức căn cứ" của bảng oracle.
- **Đã phủ** ghi mã tạm của test ở G1, G2, G3 và nói rõ phủ tới đâu. "Phủ một phần" nghĩa là test cũ chỉ kiểm vài trường bằng assertion rời, chưa đối chiếu toàn bộ schema.
- **Kiểm schema** nghĩa là validate body bằng Ajv với schema trích từ `spec/openapi.yaml`.
- **Bị từ chối**: mã không thuộc 2xx và body không có `token`.
- Cột "G4" ghi **Mới** (sinh test ở bước 2), **Loại** (đã phủ đủ), hoặc **Hỏi** (chờ quyết định).

### (a) Response thành công khớp schema `LoginSuccess`

| # | Điểm kiểm | Kết quả mong đợi | Căn cứ | Mức | Đã phủ ở | G4 |
|---|---|---|---|---|---|---|
| a1 | Body `200` của tài khoản thường validate được với `LoginSuccess` | Ajv không báo lỗi | L-01, L-02; `LoginSuccess`, `LoginUser` | TL: có `token`, `user`. SL: bốn trường bắt buộc và kiểu của chúng. CC: `not` (trường bị cấm) | Phủ một phần: G1-01 kiểm sự có mặt của `token`, `user`, bốn trường, và trường bị cấm; không kiểm kiểu | Mới |
| a2 | Kiểu từng trường: `token` chuỗi, `user.id` số nguyên, `user.name` chuỗi, `user.email` chuỗi, `user.role` chuỗi | Đúng kiểu | L-01; `LoginUser.properties` | SL: `id` số nguyên suy từ SPEC L21 | Chưa | Mới, gộp vào a1 |
| a3 | `user.role` thuộc `{user, admin}` | Đúng enum | L-01; GUIDE L205 | SL | G1-01 (`user`), G1-02 (`admin`) kiểm giá trị cụ thể | Loại: đã phủ giá trị; enum đi kèm a1 |
| a4 | `token` khớp mẫu ba phần Base64URL | Khớp `pattern` | L-01; `LoginSuccess.token.pattern` | TL: SPEC L32 "chuỗi JWT" | G1-01, G1-02 | Loại |
| a5 | `user` không có `password`, `login_attempts`, `locked_until`, `reset_token` | Không có | L-02 | CC | G1-01, G1-02, G3-01 | Loại |
| a6 | Body `200` của tài khoản admin validate được với `LoginSuccess` | Ajv không báo lỗi | L-17 | SL: cùng cấu trúc với tài khoản thường | Phủ một phần: G1-02 | Hỏi: xem câu hỏi 1 |
| a7 | `user` có trường ngoài bốn trường tối thiểu | Schema cho phép (L-01 ghi "tối thiểu") | L-01 | — | — | Hỏi: xem câu hỏi 2 |

### (b) Từng loại response lỗi khớp schema `Error`

| # | Loại lỗi | Request gây ra | Kết quả mong đợi | Căn cứ | Mức | Đã phủ ở | G4 |
|---|---|---|---|---|---|---|---|
| b1 | `400` lỗi đầu vào | thiếu `password` | Body validate được với `Error` | C-01 | CC: JSON có trường mô tả lỗi. SL: tên trường | Phủ một phần: G1-12 → G1-19, G1-32 → G1-39 assert "JSON object có `message` hoặc `error` không rỗng" bằng assertion rời | Mới: validate bằng schema, gộp với c2 |
| b2 | `401` sai thông tin | sai mật khẩu | như trên | C-01, L-03 | như trên | Phủ một phần: G1-05, G1-25 → G1-31 | Mới: gộp với c3 |
| b3 | Response khi tài khoản đang khóa (`423` hoặc `429`) | DUNG sau 3 lần sai | như trên | C-01, L-05 | như trên | **Chưa**: các test G2 chỉ assert mã và việc không có token | Mới: gộp với c4 |
| b4 | `413` chuỗi quá dài | `email` 255 ký tự | như trên, nếu SUT trả `413` | C-01, C-12 | như trên | G1-23, G1-24, G1-42, G1-43 assert body lỗi | Loại |
| b5 | `400` JSON hỏng | xem nhóm (d) | như trên | C-01, C-05 | CC | Chưa | Mới: assertion trong từng test nhóm (d) |
| b6 | `415` hoặc `400` sai `Content-Type` | xem nhóm (e) | như trên | C-01, C-05 | CC | Chưa | Mới: assertion trong từng test nhóm (e) |
| b7 | `405` sai method | xem nhóm (f) | như trên | C-01, C-06 | CC: body lỗi. SL: mã `405` | Chưa | Mới: assertion trong từng test nhóm (f) |
| b8 | Body lỗi không chứa stack trace, đường dẫn, SQL | mọi lỗi | Không chứa | C-09 | CC | G1 (mọi test lỗi), G3-11 → G3-24 | Loại cho lỗi nghiệp vụ; **Mới** cho JSON hỏng (nhóm d), nơi dễ lộ stack trace của bộ phân tích JSON |

### (c) Header `Content-Type` của response

| # | Response | Kết quả mong đợi | Căn cứ | Mức | Đã phủ ở | G4 |
|---|---|---|---|---|---|---|
| c1 | `200` | `Content-Type` bắt đầu bằng `application/json` | SPEC L32; `openapi.yaml` (`content: application/json`) | CC: API JSON trả đúng kiểu nội dung (slide, mục "Anatomy": Headers) | Chưa | Mới, gộp với a1 |
| c2 | `400` | như trên | C-01 | CC | Chưa | Mới, gộp với b1 |
| c3 | `401` | như trên | C-01 | CC | Chưa | Mới, gộp với b2 |
| c4 | Response khi khóa | như trên | C-01 | CC | Chưa | Mới, gộp với b3 |
| c5 | Lỗi do JSON hỏng, sai `Content-Type`, sai method | như trên, không phải `text/html` | C-01, C-05 | CC | Chưa | Mới: assertion trong các test nhóm (d), (e), (f) |

### (d) Body JSON hỏng, body rỗng, body không phải object

Mọi dòng dùng header `Content-Type: application/json`. Kết quả chung: mã `400`; bị từ chối; body lỗi là JSON khớp `Error`; không stack trace.

| # | Body gửi lên (nguyên văn) | Loại | Căn cứ | Mức | Đã phủ ở | G4 |
|---|---|---|---|---|---|---|
| d1 | `{"email": "<R>", "password": ` | JSON bị cắt cụt | C-05, C-09 | CC | Chưa | Mới |
| d2 | `{email: "<R>", password: "Rieng123!"}` | Khóa không có nháy | C-05 | CC | Chưa | Mới |
| d3 | `{"email": "<R>", "password": "Rieng123!",}` | Dấu phẩy thừa | C-05 | CC | Chưa | Mới |
| d4 | `{'email': '<R>', 'password': 'Rieng123!'}` | Nháy đơn thay nháy kép | C-05 | CC | Chưa | Mới |
| d5 | (không có byte nào) | Body rỗng | C-05, L-16 | CC | Chưa | Mới |
| d6 | `{}` | Object rỗng: thiếu cả hai trường | L-16 | CC | Phủ một phần: G1-12 (thiếu `email`), G1-32 (thiếu `password`) thiếu từng trường một | Mới |
| d7 | `null` | JSON hợp lệ, không phải object | C-05, C-11, L-16 | CC | Chưa | Mới |
| d8 | `[{"email": "<R>", "password": "Rieng123!"}]` | Mảng bọc object đúng | C-11, L-16 | CC: không tìm thấy `email`, `password` ở cấp ngoài cùng nên là thiếu trường | Chưa | Mới |
| d9 | `"<R>"` | Chuỗi JSON | C-11, L-16 | CC | Chưa | Mới |
| d10 | `12345` | Số JSON | C-11, L-16 | CC | Chưa | Mới |
| d11 | `{"Email": "<R>", "PASSWORD": "Rieng123!"}` | Sai hoa/thường ở **tên khóa** | L-16, C-07 | CC: thiếu `email`, `password` → `400` | Chưa | Mới |

### (e) Sai `Content-Type` của request

Kết quả chung theo C-05: mã thuộc `{400, 415}`; bị từ chối; không `500`.

| # | `Content-Type` gửi lên | Body | Căn cứ | Mức | Đã phủ ở | G4 |
|---|---|---|---|---|---|---|
| e1 | `text/plain` | JSON đúng của R | C-05 | Xem câu hỏi 3 | Chưa | Mới |
| e2 | `application/x-www-form-urlencoded` | `email=<R>&password=Rieng123!` | C-05 | Xem câu hỏi 3 | Chưa | Mới |
| e3 | `application/xml` | `<login><email><R></email><password>Rieng123!</password></login>` | C-05 | Xem câu hỏi 3 | Chưa | Mới |
| e4 | (không gửi header `Content-Type`) | JSON đúng của R | C-05 | Xem câu hỏi 3 | Chưa | Mới |
| e5 | `multipart/form-data` | hai phần `email`, `password` | C-05 | Xem câu hỏi 3 | Chưa | Mới |
| e6 | `application/json; charset=utf-8` | JSON đúng của R | SPEC L25 "Body (JSON)" | SL: tham số `charset` hợp lệ nên phải `200` | Chưa | Mới (ca hợp lệ, để đối chứng) |

### (f) Sai HTTP method trên `/api/login`

Kết quả chung theo C-06: mã `405`; không `2xx`; không `500`; không có token.

| # | Method | Body | Căn cứ | Mức | Đã phủ ở | G4 |
|---|---|---|---|---|---|---|
| f1 | `GET` | không có; thông tin đăng nhập đúng của R ở query string | C-06 | SL: mã `405`. CC: không `500`. TL: không có token | Chưa | Mới |
| f2 | `PUT` | JSON đúng của R | C-06 | như trên | Chưa | Mới |
| f3 | `DELETE` | JSON đúng của R | C-06 | như trên | Chưa | Mới |
| f4 | `PATCH` | JSON đúng của R | C-06 | như trên | Chưa | Mới |
| f5 | `OPTIONS`, `HEAD` | — | — | — | — | Không sinh test: xem câu hỏi 4 |

### (g) Trường thừa trong body

| # | Body | Kết quả mong đợi | Căn cứ | Mức | Đã phủ ở | G4 |
|---|---|---|---|---|---|---|
| g1 | JSON đúng của R + `"foo": "bar"` | `200`, đăng nhập vào R | C-07 | SL: bỏ qua trường thừa | Chưa | Mới |
| g2 | JSON đúng của R + 50 trường thừa `"x1"` → `"x50"` | `200`; không `500` | C-07, C-09 | SL: `200`. CC: không `500` | Chưa | Mới |
| g3 | JSON đúng của R + trường thừa là object lồng `"extra": {"a": {"b": [1, 2, 3]}}` | `200`; không `500` | C-07, C-09 | SL, CC | Chưa | Mới |
| g4 | JSON đúng của R + `"role": "admin"` | `role` vẫn là `user` | C-07 | CC | G3-08 | Loại |
| g5 | JSON đúng của R + `"login_attempts": 0, "locked_until": null` khi đang khóa | Vẫn bị từ chối | C-07, L-07 | TL | G3-09 | Loại |
| g6 | JSON đúng của R + `"id": <idQ>` | Vẫn đăng nhập vào R | C-07 | TL | G3-10 | Loại |
| g7 | Khóa lặp: `{"email": "<R>", "password": "SaiMatKhau9!", "password": "Rieng123!"}` | — | — | — | Chưa | Hỏi: xem câu hỏi 5 |
| g8 | Thông tin đăng nhập đúng ở query string, body là `{}` | `400`; bị từ chối | L-16 | CC: thiếu trường trong body. SL: không đọc thông tin đăng nhập từ URL | Chưa | Mới |

### Tổng hợp

| Nhóm | Điểm kiểm | Mới | Loại vì đã phủ | Chờ quyết định |
|---|---|---|---|---|
| (a) Schema thành công | 7 | 1 test (a1 + a2 + c1) | a3, a4, a5 | a6, a7 |
| (b) Schema lỗi | 8 | 3 test (b1 + c2, b2 + c3, b3 + c4); b5 → b7 là assertion trong nhóm d, e, f | b4, b8 (phần lỗi nghiệp vụ) | — |
| (c) `Content-Type` response | 5 | gộp vào (a), (b), (d), (e), (f) | — | — |
| (d) Body hỏng, rỗng, không phải object | 11 | 11 test | — | — |
| (e) `Content-Type` request | 6 | 6 test | — | mức căn cứ của mã (câu hỏi 3) |
| (f) HTTP method | 5 | 4 test | — | f5 |
| (g) Trường thừa | 8 | 4 test (g1, g2, g3, g8) | g4, g5, g6 | g7 |
| **Dự kiến** | | **29 test** | | |

### Điểm cần quyết trước bước 2

1. **a6, schema cho tài khoản admin.** Muốn validate toàn bộ schema cho admin thì phải dùng `admin@eshop.com` (mật khẩu đúng, không đổi bộ đếm). Đề xuất: thêm một test, như G1-02 và G3-07 đã làm.
2. **a7, trường ngoài bốn trường tối thiểu.** `LoginUser` hiện để mở (L-01 ghi "tối thiểu"), nên test schema không phát hiện trường lạ ngoài bốn trường bị cấm. Đề yêu cầu "response shape exactly matches the spec", nhưng spec không liệt kê trường của `user`. Đề xuất: giữ schema mở; thêm một assertion `[SL]` liệt kê các khóa ngoài `id`, `name`, `email`, `role` để ghi vào báo cáo, không tính pass/fail.
3. **Nhóm (e), mức căn cứ của mã `{400, 415}`.** C-05 xếp chung là Chuẩn chung, nhưng căn cứ của slide là "400 malformed / invalid input". Một server chấp nhận `text/plain` hoặc form-urlencoded mang đúng thông tin đăng nhập và trả `200` thì khó gọi là bug. Đề xuất: `[CC]` không `500` và response là JSON; `[SL]` mã thuộc `{400, 415}`.
4. **f5, `OPTIONS` và `HEAD`.** `OPTIONS` là request preflight của CORS và thường được trả `204` một cách hợp lệ; `HEAD` không có trong oracle. Đề xuất: không sinh test.
5. **g7, khóa lặp trong JSON.** RFC 8259 để hành vi này không xác định; oracle không có quyết định. Đề xuất: không sinh test.
6. **Gộp (c) vào (a) và (b).** Mỗi test "khớp hợp đồng" kiểm cả schema lẫn `Content-Type` của một loại response. Nếu bạn muốn `Content-Type` thành test riêng thì thêm 4 test.
7. **Tài khoản.** Trừ a6, mọi test dùng tài khoản riêng R; b3 cần 3 lần sai để dựng trạng thái khóa, `[SETUP]` chỉ dùng "bị từ chối".
8. **Nhóm (d) với mật khẩu.** d1 → d4 và d8 mang thông tin đăng nhập **đúng** của R: nếu SUT sửa lỗi cú pháp một cách dễ dãi và cho đăng nhập thì test fail ở assertion "bị từ chối".

## Bước 2 — Test case

Sinh sau khi sinh viên duyệt bảng ở bước 1 với các quyết định:

1. Thêm một test schema cho admin (a6).
2. Giữ schema mở; liệt kê khóa thừa của `user` vào báo cáo, không tính pass/fail (a7).
3. Sai `Content-Type` của request: `[CC]` không `500` và response là JSON; `[SL]` tập mã `{400, 415}`.
4. Không sinh test cho `OPTIONS`, `HEAD` (f5).
5. Không sinh test cho khóa lặp trong JSON (g7).
6. Gộp `Content-Type` của response vào test schema.
7. Bỏ tám dòng d2, d4, d10, e3, e5, f3, f4, g2.

### Các dòng đã duyệt nhưng không sinh test

| Dòng | Nội dung | Lý do | Dòng được giữ cùng lớp |
|---|---|---|---|
| d2 | Khóa không có nháy | Cùng lớp tương đương với dòng được giữ | d1, d3 (JSON sai cú pháp) |
| d4 | Nháy đơn thay nháy kép | Cùng lớp tương đương với dòng được giữ | d1, d3 (JSON sai cú pháp) |
| d10 | Body là số JSON | Cùng lớp tương đương với dòng được giữ | d9 (JSON hợp lệ kiểu nguyên thủy) |
| e3 | `application/xml` | Cùng lớp tương đương với dòng được giữ | e1, e2 (kiểu nội dung không phải JSON) |
| e5 | `multipart/form-data` | Cùng lớp tương đương với dòng được giữ | e2 (dữ liệu dạng form) |
| f3 | `DELETE` | Cùng lớp tương đương với dòng được giữ | f2 (method có body, không được định nghĩa) |
| f4 | `PATCH` | Cùng lớp tương đương với dòng được giữ | f2 (method có body, không được định nghĩa) |
| g2 | 50 trường thừa | Cùng lớp tương đương với dòng được giữ | g1 (trường thừa thông thường) |

### Quy ước của bảng

- **Cột**, **ENV-LOCAL**, nhãn `[SETUP]`, `[TL]`, `[CC]`, `[SL]`, định nghĩa "bị từ chối" và ký hiệu `DUNG(R)`, `SAI(R)` như G1 → G3. **TC ID** là mã tạm của lượt G4.
- **Nhãn `[INFO]`** (mới ở G4): chỉ ghi nhận vào console và báo cáo, không tính pass/fail.
- **Tài khoản riêng R**: đăng ký trong test bằng `POST /api/register` với `{"name": "SV G4 <số test>", "email": "sv23120031.g4.<số test>.<hậu tố>@example.com", "password": "Rieng123!"}`. `<R>` trong cột Data là email của R.
- **Kiểm schema**: validate body bằng Ajv với schema `LoginSuccess` hoặc `Error` trích từ `spec/openapi.yaml`.
- **Body nguyên văn**: với nhóm body hỏng, cột Data là đúng chuỗi byte gửi đi, không qua bước dựng JSON của công cụ.

### Bảng test case (22 test)

| # | TC ID | TC Title | Purpose / Objective | TC Area | Platform / Configuration | Precondition | Procedure / Step | Data | Expected Result | Test Type | Kỹ thuật | Nguồn oracle | Mức căn cứ | Remarks | Người thêm | Nhãn audit | Lý do audit |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TC-LOGIN-G4-01 | Kiểm tra response đăng nhập thành công của tài khoản thường khớp schema `LoginSuccess` | SPEC L32, L-01, L-02: body `200` đúng cấu trúc, đúng kiểu, đúng kiểu nội dung | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R, lưu `id` là `idR`<br>B2. `POST /api/login` với body ở cột Data | `{"email": "<R>", "password": "Rieng123!"}` | B1 [SETUP] `200`<br>B2 [TL] `200`; có `token` là chuỗi và `user` là object (SPEC L32)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (SPEC L32; `openapi.yaml`)<br>B2 [SL] Body validate được với schema `LoginSuccess` bằng Ajv: `token` khớp mẫu ba phần; `user` có `id` số nguyên, `name`, `email`, `role` là chuỗi; `role` thuộc `{user, admin}` (L-01; GUIDE L205)<br>B2 [CC] `user` không có `password`, `login_attempts`, `locked_until`, `reset_token` (L-02)<br>B2 [SL] `user.id` = `idR`, `user.email` = email của R, `user.role` = `"user"` (L-01, L-17)<br>B2 [INFO] Ghi ra console danh sách khóa của `user` ngoài `id`, `name`, `email`, `role`; không tính pass/fail (quyết định duyệt bước 1) | Schema | Schema: response thành công | L-01, L-02, L-17; `LoginSuccess`, `LoginUser` | TL, CC, SL | Điểm kiểm a1, a2, c1. | AI |  |  |
| 2 | TC-LOGIN-G4-02 | Kiểm tra response đăng nhập thành công của tài khoản admin khớp schema `LoginSuccess` | L-17: tài khoản admin nhận cùng cấu trúc response, chỉ khác `role` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT (dữ liệu seed). Dùng tài khoản seed `admin@eshop.com`. | B1. `POST /api/login` với body ở cột Data | `{"email": "admin@eshop.com", "password": "Admin123!"}` | B1 [TL] `200`; có `token` là chuỗi và `user` là object (SPEC L32)<br>B1 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (SPEC L32; `openapi.yaml`)<br>B1 [SL] Body validate được với schema `LoginSuccess` bằng Ajv (L-01, L-17)<br>B1 [TL] `user.role` = `"admin"` (SRS L176)<br>B1 [CC] `user` không có `password`, `login_attempts`, `locked_until`, `reset_token` (L-02)<br>B1 [INFO] Ghi ra console danh sách khóa của `user` ngoài `id`, `name`, `email`, `role`; không tính pass/fail (quyết định duyệt bước 1) | Schema | Schema: response thành công | L-01, L-02, L-17; `LoginSuccess`, `LoginUser` | TL, CC, SL | Điểm kiểm a6. Dùng tài khoản seed theo quyết định duyệt bước 1; chỉ gửi mật khẩu đúng. | AI |  |  |
| 3 | TC-LOGIN-G4-03 | Kiểm tra response lỗi `400` khi thiếu `password` khớp schema `Error` | C-01, L-16: lỗi đầu vào trả JSON đúng cấu trúc lỗi và đúng kiểu nội dung | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login` với body ở cột Data | `{"email": "<R>"}` | B1 [SETUP] `200`<br>B2 [CC] `400` (L-16)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Schema | Schema: response lỗi | C-01, C-09, L-16; `Error`, response `400` | CC, TL | Điểm kiểm b1, c2. | AI |  |  |
| 4 | TC-LOGIN-G4-04 | Kiểm tra response lỗi `401` khi sai mật khẩu khớp schema `Error` | C-01, L-03: lỗi sai thông tin đăng nhập trả JSON đúng cấu trúc lỗi và đúng kiểu nội dung | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login` với body ở cột Data | `{"email": "<R>", "password": "SaiMatKhau9!"}` | B1 [SETUP] `200`<br>B2 [CC] `401` (L-03)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Schema | Schema: response lỗi | C-01, C-09, L-03; `Error`, response `401` | CC, TL | Điểm kiểm b2, c3. | AI |  |  |
| 5 | TC-LOGIN-G4-05 | Kiểm tra response khi tài khoản đang khóa khớp schema `Error` | C-01, L-05: response khóa tài khoản trả JSON đúng cấu trúc lỗi và đúng kiểu nội dung | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. DUNG(R), gửi ngay | R | B1 [SETUP] `200`<br>B2, B3, B4 [SETUP] bị từ chối<br>B5 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token` (L-07)<br>B5 [SL] Mã thuộc `{423, 429}` (L-05)<br>B5 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B5 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B5 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Schema | Schema: response lỗi | C-01, C-09, L-05, L-07; `Error`, response `423`, `429` | TL, SL, CC | Điểm kiểm b3, c4. Các test G2 chưa kiểm body của response khóa. | AI |  |  |
| 6 | TC-LOGIN-G4-06 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi JSON bị cắt cụt | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | `{"email": "<R>", "password": ` | B1 [SETUP] `200`<br>B2 [CC] `400` (C-05, C-09)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | C-05, C-09; response `400` | CC, TL | Điểm kiểm d1. Body mang thông tin đăng nhập đúng của R: nếu SUT tự sửa lỗi cú pháp và cho đăng nhập thì assertion "bị từ chối" fail. | AI |  |  |
| 7 | TC-LOGIN-G4-07 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi JSON có dấu phẩy thừa trước dấu đóng ngoặc | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | `{"email": "<R>", "password": "Rieng123!",}` | B1 [SETUP] `200`<br>B2 [CC] `400` (C-05, C-09)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | C-05, C-09; response `400` | CC, TL | Điểm kiểm d3. Body mang thông tin đăng nhập đúng của R: nếu SUT tự sửa lỗi cú pháp và cho đăng nhập thì assertion "bị từ chối" fail. | AI |  |  |
| 8 | TC-LOGIN-G4-08 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi body rỗng, không có byte nào | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | (không có byte nào; vẫn gửi header `Content-Type: application/json`) | B1 [SETUP] `200`<br>B2 [CC] `400` (C-05, L-16)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | C-05, L-16; response `400` | CC, TL | Điểm kiểm d5. | AI |  |  |
| 9 | TC-LOGIN-G4-09 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi body là object rỗng | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | `{}` | B1 [SETUP] `200`<br>B2 [CC] `400` (L-16)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | L-16; response `400` | CC, TL | Điểm kiểm d6. | AI |  |  |
| 10 | TC-LOGIN-G4-10 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi body là `null` | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | `null` | B1 [SETUP] `200`<br>B2 [CC] `400` (C-05, C-11, L-16)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | C-05, C-11, L-16; response `400` | CC, TL | Điểm kiểm d7. | AI |  |  |
| 11 | TC-LOGIN-G4-11 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi body là mảng bọc một object đúng | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | `[{"email": "<R>", "password": "Rieng123!"}]` | B1 [SETUP] `200`<br>B2 [CC] `400` (C-11, L-16)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | C-11, L-16; response `400` | CC, TL | Điểm kiểm d8. Body mang thông tin đăng nhập đúng của R: nếu SUT tự sửa lỗi cú pháp và cho đăng nhập thì assertion "bị từ chối" fail. | AI |  |  |
| 12 | TC-LOGIN-G4-12 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi body là một chuỗi JSON | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | `"<R>"` | B1 [SETUP] `200`<br>B2 [CC] `400` (C-11, L-16)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | C-11, L-16; response `400` | CC, TL | Điểm kiểm d9. | AI |  |  |
| 13 | TC-LOGIN-G4-13 | Kiểm tra đăng nhập bị từ chối bằng lỗi `400` khi tên khóa viết sai hoa/thường | C-05, L-16: body không phân giải được hoặc không có `email`, `password` ở cấp ngoài cùng là lỗi phía client | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, header `Content-Type: application/json`, body nguyên văn ở cột Data | `{"Email": "<R>", "PASSWORD": "Rieng123!"}` | B1 [SETUP] `200`<br>B2 [CC] `400` (L-16, C-07)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01)<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09) | Negative | Xử lý lỗi: body hỏng, rỗng, không phải object | L-16, C-07; response `400` | CC, TL | Điểm kiểm d11. | AI |  |  |
| 14 | TC-LOGIN-G4-14 | Kiểm tra đăng nhập không gây lỗi server khi request dùng `text/plain` | C-05: sai `Content-Type` của request trả `400` hoặc `415`, không `500` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, `Content-Type`: `text/plain`, body ở cột Data | `{"email": "<R>", "password": "Rieng123!"}` | B1 [SETUP] `200`<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09)<br>B2 [CC] Response là JSON: header `Content-Type` bắt đầu bằng `application/json` và body phân giải được (C-01)<br>B2 [SL] Mã thuộc `{400, 415}` (C-05)<br>B2 [SL] Bị từ chối: mã không thuộc 2xx và body không có `token` (C-05) | Negative | Xử lý lỗi: `Content-Type` của request | C-05, C-09, C-01; response `400`, `415` | CC, SL | Điểm kiểm e1. Tập mã ở mức Suy luận theo quyết định duyệt bước 1. | AI |  |  |
| 15 | TC-LOGIN-G4-15 | Kiểm tra đăng nhập không gây lỗi server khi request dùng `application/x-www-form-urlencoded` | C-05: sai `Content-Type` của request trả `400` hoặc `415`, không `500` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, `Content-Type`: `application/x-www-form-urlencoded`, body ở cột Data | `email=<R>&password=Rieng123!` (email mã hóa URL) | B1 [SETUP] `200`<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09)<br>B2 [CC] Response là JSON: header `Content-Type` bắt đầu bằng `application/json` và body phân giải được (C-01)<br>B2 [SL] Mã thuộc `{400, 415}` (C-05)<br>B2 [SL] Bị từ chối: mã không thuộc 2xx và body không có `token` (C-05) | Negative | Xử lý lỗi: `Content-Type` của request | C-05, C-09, C-01; response `400`, `415` | CC, SL | Điểm kiểm e2. Tập mã ở mức Suy luận theo quyết định duyệt bước 1. | AI |  |  |
| 16 | TC-LOGIN-G4-16 | Kiểm tra đăng nhập không gây lỗi server khi request không có header `Content-Type` | C-05: sai `Content-Type` của request trả `400` hoặc `415`, không `500` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, `Content-Type`: (không gửi header), body ở cột Data | `{"email": "<R>", "password": "Rieng123!"}` | B1 [SETUP] `200`<br>B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09)<br>B2 [CC] Response là JSON: header `Content-Type` bắt đầu bằng `application/json` và body phân giải được (C-01)<br>B2 [SL] Mã thuộc `{400, 415}` (C-05)<br>B2 [SL] Bị từ chối: mã không thuộc 2xx và body không có `token` (C-05) | Negative | Xử lý lỗi: `Content-Type` của request | C-05, C-09, C-01; response `400`, `415` | CC, SL | Điểm kiểm e4. Tập mã ở mức Suy luận theo quyết định duyệt bước 1. | AI |  |  |
| 17 | TC-LOGIN-G4-17 | Kiểm tra đăng nhập thành công khi `Content-Type` có tham số `charset=utf-8` | SPEC L25: `application/json; charset=utf-8` vẫn là JSON hợp lệ; ca đối chứng của nhóm sai `Content-Type` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login`, `Content-Type`: `application/json; charset=utf-8`, body ở cột Data | `{"email": "<R>", "password": "Rieng123!"}` | B1 [SETUP] `200`<br>B2 [SL] `200`, có `token`<br>B2 [CC] Mã không phải `500` (C-09) | Positive | Xử lý lỗi: `Content-Type` của request | SPEC L25; C-05 | SL, CC | Điểm kiểm e6. | AI |  |  |
| 18 | TC-LOGIN-G4-18 | Kiểm tra `/api/login` từ chối phương thức `GET` | C-06: đường dẫn tồn tại nhưng sai HTTP method trả `405` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `GET /api/login` với dữ liệu ở cột Data | (không có body); URL: `{{baseUrl}}/api/login?email=<R>&password=Rieng123!` | B1 [SETUP] `200`<br>B2 [SL] `405` (C-06)<br>B2 [TL] Body không có `token` (SPEC L24: đăng nhập là `POST`)<br>B2 [CC] Mã không phải `500`; không lộ stack trace (C-09)<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01) | Negative | Xử lý lỗi: HTTP method | C-06, C-01, C-09; `x-other-methods` | SL, TL, CC | Điểm kiểm f1. Thông tin đăng nhập đúng của R nằm ở query string. | AI |  |  |
| 19 | TC-LOGIN-G4-19 | Kiểm tra `/api/login` từ chối phương thức `PUT` | C-06: đường dẫn tồn tại nhưng sai HTTP method trả `405` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `PUT /api/login` với dữ liệu ở cột Data | `{"email": "<R>", "password": "Rieng123!"}` | B1 [SETUP] `200`<br>B2 [SL] `405` (C-06)<br>B2 [TL] Body không có `token` (SPEC L24: đăng nhập là `POST`)<br>B2 [CC] Mã không phải `500`; không lộ stack trace (C-09)<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01) | Negative | Xử lý lỗi: HTTP method | C-06, C-01, C-09; `x-other-methods` | SL, TL, CC | Điểm kiểm f2. Body mang thông tin đăng nhập đúng của R. | AI |  |  |
| 20 | TC-LOGIN-G4-20 | Kiểm tra đăng nhập thành công khi body có thêm một trường không liên quan | C-07: trường thừa thông thường bị bỏ qua | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login` với body ở cột Data | `{"email": "<R>", "password": "Rieng123!", "foo": "bar"}` | B1 [SETUP] `200`<br>B2 [SL] `200`, có `token` (C-07)<br>B2 [TL] Nếu `200`: `user.email` là email của R (SRS L40)<br>B2 [CC] Mã không phải `500` (C-09) | Positive | Xử lý lỗi: trường thừa | C-07, C-09 | SL, TL, CC | Điểm kiểm g1. | AI |  |  |
| 21 | TC-LOGIN-G4-21 | Kiểm tra đăng nhập thành công khi body có thêm một trường là object lồng nhiều cấp | C-07, C-09: trường thừa có cấu trúc lồng bị bỏ qua, không gây `500` | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST /api/login` với body ở cột Data | `{"email": "<R>", "password": "Rieng123!", "extra": {"a": {"b": [1, 2, 3]}}}` | B1 [SETUP] `200`<br>B2 [SL] `200`, có `token` (C-07)<br>B2 [TL] Nếu `200`: `user.email` là email của R (SRS L40)<br>B2 [CC] Mã không phải `500` (C-09) | Positive | Xử lý lỗi: trường thừa | C-07, C-09 | SL, TL, CC | Điểm kiểm g3. | AI |  |  |
| 22 | TC-LOGIN-G4-22 | Kiểm tra đăng nhập bị từ chối khi thông tin đăng nhập nằm ở query string còn body là object rỗng | L-16: `email`, `password` phải nằm trong body; thông tin ở URL không được dùng để đăng nhập | API-1 Login / schema và xử lý lỗi | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test. | B1. [SETUP] Đăng ký R<br>B2. `POST {{baseUrl}}/api/login?email=<R>&password=Rieng123!`, header `Content-Type: application/json`, body ở cột Data | `{}`; query string mang email (mã hóa URL) và mật khẩu đúng của R | B1 [SETUP] `200`<br>B2 [CC] `400`: body thiếu `email` và `password` (L-16)<br>B2 [TL] Bị từ chối: mã không thuộc 2xx và body không có `token`<br>B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01)<br>B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01) | Negative | Xử lý lỗi: trường thừa | L-16, C-01 | CC, TL | Điểm kiểm g8. | AI |  |  |

### Tổng hợp bước 2

| Nhóm | Điểm kiểm | Số test |
|---|---|---|
| Schema response thành công (kèm `Content-Type`) | a1 + a2 + c1, a6 | 2 |
| Schema response lỗi (kèm `Content-Type`) | b1 + c2, b2 + c3, b3 + c4 | 3 |
| Body hỏng, rỗng, không phải object | d1, d3, d5, d6, d7, d8, d9, d11 | 8 |
| `Content-Type` của request | e1, e2, e4, e6 | 4 |
| HTTP method | f1, f2 | 2 |
| Trường thừa | g1, g3, g8 | 3 |
| **Tổng** | | **22** |

Bước 1 dự kiến 29 test; sau khi bỏ tám dòng và thêm test schema cho admin còn 22.
