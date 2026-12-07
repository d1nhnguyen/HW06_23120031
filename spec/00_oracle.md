# Phân tích yêu cầu và bảng oracle cho ba API

Tài liệu này là đầu vào cho mọi bước sinh test case. Kết quả mong đợi của test case phải dẫn về một dòng trong các bảng dưới đây.

## 0. Nguồn và cách đọc

| Ký hiệu | Tài liệu | Ghi chú |
|---|---|---|
| `SPEC` | `spec/api_specification.md` (bản sao từ SUT) | Số dòng tính theo file trong repo này |
| `SRS` | `README.md` của SUT ([ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut)), "Đặc tả Yêu cầu Hệ thống", phiên bản 2.0, cập nhật 2026-05-14 | Số dòng tính theo file `README.md` của SUT |

- Phân tích chỉ dựa trên hai tài liệu trên. Không đọc mã nguồn backend, không gọi API để xem hệ thống trả gì.
- `SRS` L5 nêu vai trò của chính nó: "Mô tả **yêu cầu nghiệp vụ đúng** của hệ thống EShop." Khi `SPEC` và `SRS` lệch nhau, đây là căn cứ để cân nhắc, nhưng quyết định vẫn thuộc mục 5.
- Cột "Bắt buộc" ghi "không nêu" khi tài liệu không nói rõ; không tự suy ra từ body mẫu.
- Cột **Quyết định** và **Lý do** ở mục 5 do sinh viên chốt làm oracle cho các bước thiết kế OpenAPI và sinh test case.

## 1. Yêu cầu dùng chung cho cả ba API

| # | Nội dung | Trích dẫn nguyên văn | Nguồn |
|---|---|---|---|
| G1 | Base URL | "**Base URL:** `http://localhost:3000`" | `SPEC` L5 |
| G2 | Cách gửi token | "Token được lưu phía client và gửi kèm tất cả các yêu cầu có xác thực qua header `Authorization: Bearer <token>`." | `SRS` L43 |
| G3 | Tài khoản có sẵn | "Admin: `admin@eshop.com` / `Admin123!`" và "User test: `test@eshop.com` / `Test1234!`" | `SRS` L23–24 |
| G4 | SEC-01 | "Mật khẩu **không** được lưu dưới dạng plaintext." | `SRS` L278 |
| G5 | SEC-02 | "Các API có tính bảo mật phải yêu cầu JWT Token hợp lệ." | `SRS` L279 |
| G6 | SEC-03 | "API Admin phải kiểm tra `role = 'admin'` trong Token, không chỉ kiểm tra sự tồn tại của Token." | `SRS` L280 |
| G7 | SEC-04 | "Mọi dữ liệu từ user nhập vào khi hiển thị trên UI phải được escape đúng cách, không dùng `innerHTML` trực tiếp." | `SRS` L281 |
| G8 | SEC-05 | "Truy vấn CSDL phải dùng Parameterized Query, không nối chuỗi trực tiếp." | `SRS` L282 |
| G9 | SEC-06 | "API cập nhật hồ sơ không được cho phép thay đổi trường `role` từ client." | `SRS` L283 |
| G10 | SEC-07 | "OTP đặt lại mật khẩu phải đủ entropy (tối thiểu 6 chữ số), có thời hạn và vô hiệu hóa sau khi dùng." | `SRS` L284 |

Phạm vi áp dụng của SEC-01 → SEC-07 theo câu chữ (chưa phải quyết định, xem C-08):

| Yêu cầu | Đối tượng mà câu chữ nhắc tới | API-1 Login | API-2 Checkout | API-3 Status |
|---|---|---|---|---|
| SEC-01 | Cách **lưu** mật khẩu | Liên quan gián tiếp (xem L-02) | Không nhắc | Không nhắc |
| SEC-02 | "API có tính bảo mật" | Không rõ (login là nơi cấp token) | Có: `SPEC` L112, `SRS` L104 | Có: `SPEC` L173 |
| SEC-03 | "API Admin" | Không | Không | Có: đường dẫn `/api/admin/*` |
| SEC-04 | Hiển thị trên UI | Không nhắc | Liên quan gián tiếp qua `shipping_address` (xem K-12) | Không nhắc |
| SEC-05 | Truy vấn CSDL | Có, nếu API truy vấn theo `email` | Có, nếu API ghi `shipping_address` | Có, nếu API truy vấn theo `:id`, `status` |
| SEC-06 | API cập nhật hồ sơ | Không | Không | Không |
| SEC-07 | OTP đặt lại mật khẩu | Không | Không | Không |

## 2. API-1 — `POST /api/login` (FR-02)

### 2.1 Tham số

| Tham số | Vị trí | Kiểu | Bắt buộc | Nguồn |
|---|---|---|---|---|
| `email` | body JSON | chuỗi (theo body mẫu `"test@domain.com"`) | không nêu | `SPEC` L25–31 |
| `password` | body JSON | chuỗi (theo body mẫu `"Password123!"`) | không nêu | `SPEC` L25–31 |
| `Authorization` | header | — | không yêu cầu: mục 1 của `SPEC` không có ghi chú token; ghi chú token đầu tiên nằm ở mục 2 ("Các API dưới đây…") | `SPEC` L9, L59 |
| `Content-Type` | header | không nêu; chỉ suy ra từ nhãn "Body (JSON)" | không nêu | `SPEC` L25 |

### 2.2 Ràng buộc nghiệp vụ

| # | Trích dẫn nguyên văn | Nguồn |
|---|---|---|
| L-R1 | "Người dùng nhập Email và Mật khẩu." | `SRS` L40 |
| L-R2 | "Sau mỗi lần đăng nhập sai, hệ thống tăng bộ đếm lên **đúng 1 đơn vị**." | `SRS` L41 |
| L-R3 | "Nếu đăng nhập sai từ **3 lần trở lên** liên tiếp, tài khoản bị tạm khóa **30 giây** (môi trường demo). Hệ thống trả về thông báo lỗi phù hợp; không để lộ chi tiết nguyên nhân." | `SRS` L42 |
| L-R4 | "Đăng nhập thành công trả về JWT Token. Token được lưu phía client và gửi kèm tất cả các yêu cầu có xác thực qua header `Authorization: Bearer <token>`." | `SRS` L43 |
| L-R5 | "Trường email phải dùng `type="email"` (có validate HTML5 format)." | `SRS` L44 |
| L-R6 | (FR-01, viết cho đăng ký) "Email phải có định dạng hợp lệ (`user@domain.com`) và là duy nhất trong hệ thống." | `SRS` L33 |
| L-R7 | (FR-01, viết cho đăng ký) "**Yêu cầu mật khẩu mạnh**: Tối thiểu 8 ký tự, có ít nhất 1 chữ hoa, 1 chữ thường, 1 chữ số và 1 ký tự đặc biệt (`@`, `$`, `!`, `%`, `*`, `?`, `&`)." | `SRS` L34 |

### 2.3 Response mà tài liệu mô tả

| Trường hợp | Mô tả | Nguồn |
|---|---|---|
| Thành công | "**Phản hồi thành công (200 OK):** Trả về chuỗi JWT `token` và thông tin `user`." | `SPEC` L32 |
| Sai thông tin đăng nhập | Không có mã trạng thái, không có body mẫu. Chỉ có "thông báo lỗi phù hợp". | `SRS` L42 |
| Tài khoản đang khóa | Không có mã trạng thái, không có body mẫu. | `SRS` L42 |

## 3. API-2 — `POST /api/checkout` (FR-08)

### 3.1 Tham số

| Tham số | Vị trí | Kiểu | Bắt buộc | Nguồn |
|---|---|---|---|---|
| `Authorization` | header | `Bearer <token>` | có | `SPEC` L112; `SRS` L104 |
| `total_amount` | body JSON | số (theo body mẫu `200000`) | không nêu; xem mâu thuẫn K-01 | `SPEC` L131–137 |
| `shipping_address` | body JSON | chuỗi (theo body mẫu `"123 Le Loi, TP.HCM"`) | không nêu | `SPEC` L131–137 |
| `Content-Type` | header | không nêu; chỉ suy ra từ nhãn "Body (JSON)" | không nêu | `SPEC` L131 |

Body mẫu không có trường nào cho danh sách sản phẩm hay mã giảm giá.

### 3.2 Ràng buộc nghiệp vụ

| # | Trích dẫn nguyên văn | Nguồn |
|---|---|---|
| K-R1 | "Chỉ người dùng **đã đăng nhập** mới tiến hành thanh toán được." | `SRS` L104 |
| K-R2 | "**Tổng tiền thanh toán** được tính tự động từ giỏ hàng và không cho phép người dùng chỉnh sửa trực tiếp." | `SRS` L105 |
| K-R3 | "Giao diện hiển thị đầy đủ danh sách sản phẩm đặt mua." | `SRS` L106 |
| K-R4 | "Backend phải tự tính lại tổng tiền; không chấp nhận giá trị `total_amount` do client gửi lên." | `SRS` L107 |
| K-R5 | "Sau thanh toán thành công, giỏ hàng được xóa." | `SRS` L108 |
| K-R6 | (FR-09) "Tại bước Checkout, người dùng có thể nhập mã giảm giá." và "`final_amount = total - discount_amount`" | `SRS` L112, L126 |
| K-R7 | (FR-10) "Đơn hàng có **5 trạng thái** và phải tuân theo sơ đồ chuyển đổi sau"; trong sơ đồ, `pending` là ô ngoài cùng bên trái và không có mũi tên nào đi vào. | `SRS` L143, L145–156 |
| K-R8 | (FR-04) Hồ sơ có "**Địa chỉ giao hàng mặc định**". | `SRS` L64 |
| K-R9 | (FR-18) "Địa chỉ giao hàng phải được hiển thị **an toàn** (không render HTML)." | `SRS` L222 |
| K-R10 | (FR-11) "Người dùng chỉ xem được đơn hàng của chính mình." và "Hiển thị: Mã đơn, Ngày đặt, Tổng tiền, Trạng thái hiện tại." | `SRS` L166–167 |

### 3.3 Response mà tài liệu mô tả

| Trường hợp | Mô tả | Nguồn |
|---|---|---|
| Thành công | Không mô tả: không có mã trạng thái, không có body mẫu. | `SPEC` L129–137 |
| Mọi trường hợp lỗi | Không mô tả. | — |

API liên quan có thể dùng để đọc lại trạng thái (tài liệu chỉ nêu endpoint, không nêu response): `GET /api/cart` (`SPEC` L114–115), `GET /api/orders/my-orders` (`SPEC` L139–140), `GET /api/orders/:id` (`SPEC` L142–143), `GET /api/admin/orders` (`SPEC` L180).

## 4. API-3 — `PUT /api/admin/orders/:id/status` (FR-18, FR-10)

### 4.1 Tham số

| Tham số | Vị trí | Kiểu | Bắt buộc | Nguồn |
|---|---|---|---|---|
| `Authorization` | header | `Bearer <token>`, tài khoản có quyền Admin | có | `SPEC` L173; `SRS` L176–179 |
| `id` | path | không nêu (mã đơn hàng) | có (thuộc đường dẫn) | `SPEC` L181 |
| `status` | body JSON | chuỗi, một trong `pending`, `confirmed`, `shipping`, `delivered`, `canceled` | không nêu | `SPEC` L182 |
| `Content-Type` | header | không nêu; chỉ suy ra từ nhãn "Body (JSON)" | không nêu | `SPEC` L182 |

### 4.2 Ràng buộc nghiệp vụ

| # | Trích dẫn nguyên văn | Nguồn |
|---|---|---|
| S-R1 | "*Tất cả API dưới đây yêu cầu `Authorization: Bearer <token>` và tài khoản phải có quyền Admin.*" | `SPEC` L173 |
| S-R2 | "**Cập nhật trạng thái đơn hàng:** `PUT /api/admin/orders/:id/status`" với "**Body (JSON):** `{"status": "confirmed"}` (Các trạng thái: `pending`, `confirmed`, `shipping`, `delivered`, `canceled`)." | `SPEC` L181–182 |
| S-R3 | "Admin có thể chuyển đổi trạng thái đơn hàng theo đúng State Machine đã định nghĩa ở FR-10." | `SRS` L221 |
| S-R4 | "Phân hệ Admin chỉ dành cho tài khoản có `role = 'admin'`." | `SRS` L176 |
| S-R5 | "**Tất cả** các API Admin (`/api/admin/*`) … đều phải yêu cầu: 1. Token JWT hợp lệ. 2. `role = 'admin'` trong Token." | `SRS` L177–179 |
| S-R6 | Sơ đồ FR-10: `pending` → `confirmed` "[Admin xác nhận]"; `confirmed` → `shipping` "[Admin giao hàng]"; `shipping` → `delivered` "[Admin hoàn tất]"; `pending` → `canceled` và `confirmed` → `canceled` "[User/Admin hủy]". | `SRS` L145–156 |
| S-R7 | "Trạng thái `delivered` và `canceled` là **trạng thái kết thúc** — không được phép chuyển sang bất kỳ trạng thái nào khác." | `SRS` L160 |
| S-R8 | "Khi đơn hàng đã ở trạng thái `shipping`, **User không được phép tự hủy** — chỉ Admin mới có thể thao tác." | `SRS` L161 |
| S-R9 | "Mọi chuyển đổi không hợp lệ phải trả về lỗi với thông báo phù hợp." | `SRS` L162 |
| S-R10 | (API hủy của user, để đối chiếu) "Chuyển trạng thái đơn hàng sang `canceled`. Chỉ được thực hiện khi đơn hàng chưa giao." | `SPEC` L145–147 |
| S-R11 | (FR-20, để đối chiếu) "Chức năng Hủy đơn hàng tuân theo đúng State Machine ở FR-10 (chỉ được hủy khi `pending` hoặc `confirmed`)." | `SRS` L236 |

Ma trận chuyển trạng thái đọc trực tiếp từ sơ đồ (S-R6) và ràng buộc trạng thái kết thúc (S-R7). "Có" là cạnh có trong sơ đồ; "Không" là cạnh bị S-R7 cấm rõ; "?" là ô tài liệu không vẽ và cũng không cấm bằng lời, xem mục 5.4.

| Từ \ Sang | `pending` | `confirmed` | `shipping` | `delivered` | `canceled` |
|---|---|---|---|---|---|---|
| `pending` | ? (S-03) | Có | ? (S-04) | ? (S-04) | Có |
| `confirmed` | ? (S-05) | ? (S-03) | Có | ? (S-04) | Có |
| `shipping` | ? (S-05) | ? (S-05) | ? (S-03) | Có | ? (S-02) |
| `delivered` | Không | Không | Không | ? (S-03) | Không |
| `canceled` | Không | Không | Không | Không | ? (S-03) |

### 4.3 Response mà tài liệu mô tả

| Trường hợp | Mô tả | Nguồn |
|---|---|---|
| Thành công | Không mô tả: không có mã trạng thái, không có body mẫu. | `SPEC` L181–182 |
| Chuyển đổi không hợp lệ | "phải trả về lỗi với thông báo phù hợp"; không có mã trạng thái, không có body mẫu. | `SRS` L162 |
| Các lỗi khác | Không mô tả. | — |

## 5. Những điểm tài liệu không nói hoặc mâu thuẫn

Loại: **Thiếu** = tài liệu không nói; **Mơ hồ** = có nói nhưng đọc được nhiều cách; **Mâu thuẫn** = hai chỗ nói khác nhau.

Cột **Mức căn cứ** xếp từng quyết định (hoặc từng phần của quyết định) vào một trong ba mức:

| Mức | Nghĩa | Khi test fail |
|---|---|---|
| **Tài liệu** | `SPEC` hoặc `SRS` viết ra, hoặc là hệ quả trực tiếp của câu chữ trong đó | Log thành bug, dẫn số dòng |
| **Chuẩn chung** | Tài liệu SUT không nói, nhưng slide API Testing của môn học, RFC hoặc OWASP API Top 10 có quy định | Log thành bug, dẫn chuẩn |
| **Suy luận** | Oracle tự đặt để test có kết quả mong đợi; không tài liệu hay chuẩn nào bắt buộc | **Không** log bug; ghi vào báo cáo như đề xuất cải thiện |

Một quyết định có nhiều phần ở các mức khác nhau thì mỗi assertion theo mức của phần mà nó kiểm. Dòng ghi "Không áp dụng" là quy ước viết test hoặc quyết định về phạm vi, không sinh kết quả mong đợi.

### 5.1 Chung cho cả ba API

| # | Loại | Điểm cần quyết | Căn cứ | Quyết định | Lý do | Mức căn cứ |
|---|---|---|---|---|---|---|
| C-01 | Thiếu | Cấu trúc body lỗi. `SPEC` chỉ có ví dụ response thành công (L21, L38); không có ví dụ lỗi nào: tên trường (`message`? `error`?), kiểu, có bắt buộc là JSON không. | `SPEC` toàn văn | Body lỗi phải là JSON object (`Content-Type: application/json`), có ít nhất một trường chuỗi mô tả lỗi không rỗng (`message` hoặc `error`). | Đảm bảo nhất quán REST JSON; không khóa cứng một tên trường duy nhất vì `SPEC` không có mẫu lỗi. | **Chuẩn chung**: slide API Testing, mục Error Handling ("Standardized error body"). Tên trường cụ thể: **Suy luận**. |
| C-02 | Thiếu | Mã trạng thái cho từng loại lỗi. Cả `SPEC` và `SRS` không ghi mã 4xx nào cho ba API này. | `SPEC`, `SRS` | Dùng chuẩn HTTP: `400` (thiếu/sai kiểu/sai định dạng/vi phạm nghiệp vụ), `401` (chưa xác thực/sai thông tin đăng nhập), `403` (sai quyền), `404` (không tìm thấy tài nguyên), `405` (sai method). Không chấp nhận `500` cho lỗi đầu vào. | Theo chuẩn REST/RFC 9110 và quy ước slide API Testing. | **Chuẩn chung**: bảng mã trạng thái của slide (400, 401, 403, 404, 500). Riêng 405: **Suy luận**, xem C-06. |
| C-03 | Thiếu | Không gửi token, token sai định dạng, token sai chữ ký, thiếu tiền tố `Bearer`: mã trạng thái nào, có phân biệt giữa "thiếu" và "không hợp lệ" không. | `SRS` L279 chỉ nói "phải yêu cầu JWT Token hợp lệ" | Đều trả `401 Unauthorized` (không phân biệt mã giữa thiếu token, thiếu `Bearer`, sai định dạng, sai chữ ký). | Theo RFC 7235 và slide API Testing: `401` cho mọi lỗi xác thực (AuthN), `403` chỉ cho lỗi phân quyền (AuthZ). | **Chuẩn chung**: slide, ma trận auth ("no token → 401") và bảng mã ("401 missing / invalid auth"); RFC 9110 §15.5.2. |
| C-04 | Thiếu | Token có thời hạn không, hết hạn thì trả gì. Nội dung payload của token (ngoài `role`, được SEC-03 nhắc tới). | `SRS` L43, L280 | JWT payload tối thiểu chứa định danh user (`id`/`userId`) và `role`, không chứa `password`. Khuyến nghị có `exp` và token hết hạn trả `401` (ghi nhận giới hạn hộp đen nếu server không phát token có `exp`). | Suy từ `SRS` L43, L280 (SEC-03) và thực hành tốt về JWT. | **Tài liệu**: `role` nằm trong token (SRS L280). **Chuẩn chung**: token hết hạn → 401 (slide, ma trận auth). **Suy luận**: có `id`, phải có `exp`, không có `password`. |
| C-05 | Thiếu | Body không phải JSON hợp lệ, body rỗng, `Content-Type` khác `application/json`: mã trạng thái và nội dung lỗi. | `SPEC` chỉ ghi "Body (JSON)" | JSON hỏng hoặc body rỗng ở API cần body → `400`, trả JSON lỗi, không `500`, không lộ stack trace. Sai `Content-Type` → `400` hoặc `415`. | Client gửi payload không phân giải được là lỗi phía client, không được làm crash server. | **Chuẩn chung**: slide ("400 malformed / invalid input", "never return a stack trace"). Mã 415 là phương án thay thế được chấp nhận. |
| C-06 | Thiếu | Gọi đúng đường dẫn nhưng sai HTTP method (ví dụ `GET /api/login`): 404 hay 405. | — | Trả `405 Method Not Allowed` (không `2xx`, không `500`). | Theo chuẩn HTTP/REST, đường dẫn tồn tại nhưng sai phương thức nên trả `405`. | **Suy luận**. RFC 9110 §15.5.6 có định nghĩa 405, nhưng slide không có mã này và tài liệu SUT không yêu cầu; trả 404 cũng là cách làm phổ biến. |
| C-07 | Thiếu | Trường thừa trong body (ngoài các trường của body mẫu): bỏ qua hay từ chối. | — | Bỏ qua (ignore) trường thừa thông thường, không gây `500`; riêng trường nhạy cảm/bị cấm (`role`, `total_amount`) không được làm thay đổi quyền hoặc dữ liệu nghiệp vụ. | Phù hợp thông lệ REST JSON và phòng chống Mass Assignment (OWASP API3). | **Tài liệu**: `total_amount` của client không được lưu (SRS L107). **Chuẩn chung**: không đổi được `role` (OWASP API3:2023). **Suy luận**: bỏ qua trường thừa thông thường. |
| C-08 | Mơ hồ | Phạm vi SEC-01 → SEC-07 trên từng API (bảng ở mục 1). SEC-01 nói về **lưu** mật khẩu, SEC-04 nói về **hiển thị trên UI**: hai yêu cầu này có kiểm được qua API không, và nếu có thì bằng quan sát nào. | `SRS` L278, L281 | **SEC-01**: kiểm gián tiếp ở API-1 (cấm lộ `password` trong response). **SEC-02**: API-2, API-3. **SEC-03**: API-3. **SEC-04**: kiểm gián tiếp ở API-2 (`shipping_address` chứa HTML/script không gây `500`, trả `application/json`; phần render thuộc UI). **SEC-05**: cả 3 API. **SEC-06, SEC-07**: ngoài phạm vi 3 API. | Bám sát câu chữ từng yêu cầu SEC trong `SRS` L278–284 và khả năng quan sát ở tầng API. | **Tài liệu** cho phạm vi (bám câu chữ SRS L278–284). Cách quan sát gián tiếp SEC-01, SEC-04 qua API: **Suy luận**. |
| C-09 | Thiếu | Lỗi phía server: tài liệu không cấm trả 500, không nói gì về việc lộ stack trace hay thông tin nội bộ trong thông báo lỗi. | — | Không được trả `500` với mọi input từ client; response lỗi không được chứa stack trace, đường dẫn hệ thống, câu lệnh SQL hay thông tin nội bộ. | OWASP API8 (Security Misconfiguration) và chuẩn xử lý lỗi API. | **Chuẩn chung**: slide, mục Error Handling ("No leakage"), bảng mã ("500 unhandled server fault"); OWASP API8:2023. |
| C-10 | Thiếu | Ngôn ngữ và nội dung chính xác của `message`. Ví dụ trong `SPEC` lẫn tiếng Anh (L21) và tiếng Việt (L38). Có assert nguyên văn thông báo được không. | `SPEC` L21, L38 | Không assert nguyên văn chuỗi `message`; chỉ assert là chuỗi không rỗng, không lộ thông tin nhạy cảm/stack trace và đúng ngữ cảnh lỗi. | `SPEC` trộn tiếng Anh và tiếng Việt, không chuẩn hóa thông báo cố định. | Không áp dụng: quy ước viết assertion, không phải hành vi mong đợi. |
| C-11 | Thiếu | Kiểu dữ liệu chính thức của mọi tham số. Tài liệu chỉ có body mẫu, không có bảng kiểu; "kiểu" trong mục 2–4 là đọc từ ví dụ. Gửi sai kiểu (số thay cho chuỗi, mảng, object, `null`) thì trả gì. | `SPEC` L25–31, L131–137, L182 | Kiểu chính thức theo body mẫu (`email`, `password`, `shipping_address`, `status`: `string`; `total_amount`: `number`; `:id`: số nguyên dương). Sai kiểu hoặc `null` → `400`. | Phòng lỗi ép kiểu ngầm và đảm bảo kiểm tra đầu vào chặt chẽ ở backend. | **Chuẩn chung**: sai kiểu → 400 (slide "400 invalid input"), kiểu đọc từ body mẫu của SPEC. **Suy luận**: `:id` là số nguyên dương. |
| C-12 | Thiếu | Giới hạn độ dài của mọi trường chuỗi (`email`, `password`, `shipping_address`). | — | Chuỗi rỗng → `400`. Chuỗi quá dài (vd `email` > 254, `password` > 128, `shipping_address` > 500 ký tự) → từ chối gọn (`400`/`413`) hoặc xử lý ổn định, tuyệt đối không `500`. | Theo giới hạn chuẩn (RFC 5321 cho email) và kiểm thử biên chống DoS/crash. | **Chuẩn chung**: không được 500. **Suy luận**: chuỗi rỗng → 400 và các ngưỡng độ dài 254, 128, 500. |

### 5.2 API-1 Login

| # | Loại | Điểm cần quyết | Căn cứ | Quyết định | Lý do | Mức căn cứ |
|---|---|---|---|---|---|---|
| L-01 | Thiếu | Các trường của object `user` trong response thành công. `SPEC` chỉ ghi "thông tin `user`". | `SPEC` L32 | `200 OK`, body JSON gồm `token` (chuỗi JWT 3 phần) và `user` (object chứa tối thiểu `id`, `name`, `email`, `role`). | Khớp `SPEC` L32 và các trường tối thiểu được nhắc ở FR-01, SEC-03. | **Tài liệu**: có `token` là chuỗi JWT và có `user` (SPEC L32). **Suy luận**: bốn trường tối thiểu của `user`. |
| L-02 | Thiếu | Response có được chứa mật khẩu (kể cả dạng băm) và các trường nội bộ của tài khoản không. SEC-01 chỉ nói về cách lưu, không nói về response. | `SRS` L278; `SPEC` L32 | Cấm trả về `password` (kể cả hash) và mọi trường nội bộ (`login_attempts`, `locked_until`, `reset_token`) trong response. | Tinh thần SEC-01 và OWASP API3 (Excessive Data Exposure). | **Chuẩn chung**: OWASP API3:2023 (slide liệt kê OWASP API Top 10). SEC-01 chỉ nói về lưu trữ nên không tính là Tài liệu. |
| L-03 | Thiếu | Mã trạng thái và body khi sai mật khẩu, khi email không tồn tại. | `SRS` L42 | Đều trả `401 Unauthorized` kèm JSON lỗi. | Chuẩn HTTP cho lỗi xác thực danh tính. | **Chuẩn chung**: slide ("401 missing / invalid auth"). |
| L-04 | Mơ hồ | "Hệ thống trả về thông báo lỗi phù hợp; không để lộ chi tiết nguyên nhân." Hai vế kéo về hai phía: thông báo cho "sai mật khẩu" và "email không tồn tại" có phải giống hệt nhau không; thông báo khi bị khóa có được nói là "bị khóa" và còn bao lâu không. | `SRS` L42 | Sai mật khẩu và email không tồn tại phải trả cùng mã `401` và thông báo giống hệt nhau. Khi bị khóa, được báo ngắn gọn là tài khoản đang bị tạm khóa (không lộ mật khẩu đúng/sai). | Cân bằng hai vế `SRS` L42: chống user enumeration nhưng vẫn có "thông báo lỗi phù hợp" khi khóa. | **Tài liệu**: "không để lộ chi tiết nguyên nhân" (SRS L42). |
| L-05 | Thiếu | Mã trạng thái khi tài khoản đang bị khóa. | `SRS` L42 | Trả `423 Locked` hoặc `429 Too Many Requests` (không `200`, không `401` lẫn với sai mật khẩu, không `500`). | Phân biệt trạng thái bị khóa tạm thời với lỗi sai thông tin thông thường. | **Tài liệu**: đang khóa thì bị từ chối và không cấp token (SRS L42). **Suy luận**: mã cụ thể 423 hoặc 429, và việc không được dùng 401. |
| L-06 | Mơ hồ | "sai từ **3 lần trở lên** liên tiếp": lần sai thứ 3 nhận response "sai thông tin" (khóa có hiệu lực từ request kế tiếp) hay nhận luôn response "bị khóa". | `SRS` L42 | Lần sai 1 và 2 trả `401`. Lần sai thứ 3 kích hoạt khóa (nhận mã khóa ngay ở lần 3 hoặc từ request kế tiếp, nhưng ngay sau lần sai thứ 3 tài khoản phải ở trạng thái khóa). | Bám sát "từ 3 lần trở lên liên tiếp" (`SRS` L42). | **Tài liệu**: SRS L41–42. |
| L-07 | Thiếu | Trong lúc khóa, gửi **đúng** mật khẩu thì kết quả là gì. "Tạm khóa" gợi ý là bị từ chối nhưng tài liệu không viết ra. | `SRS` L42 | Từ chối với mã khóa (L-05), không cấp token. | Bản chất của cơ chế tạm khóa tài khoản. | **Tài liệu**: hệ quả trực tiếp của "tạm khóa" (SRS L42). |
| L-08 | Thiếu | Trong lúc khóa, gửi sai tiếp: bộ đếm có tăng không, thời gian khóa có được gia hạn không. | `SRS` L41–42 | Chặn ngay khi còn trong hạn khóa; không gia hạn thời gian khóa (giữ nguyên 30 giây từ lúc bắt đầu khóa). | Tránh bị lợi dụng để khóa vĩnh viễn tài khoản người dùng. | **Tài liệu**: còn trong hạn khóa thì bị chặn (SRS L42). **Suy luận**: không gia hạn thời gian khóa. |
| L-09 | Thiếu | Sau khi hết 30 giây: bộ đếm về 0 hay giữ nguyên. Nếu giữ nguyên thì một lần sai nữa khóa lại ngay ("từ 3 lần trở lên"). | `SRS` L42 | Sau khi hết 30 giây, bộ đếm phải reset về `0`. | Nếu giữ nguyên ≥ 3 thì sai lại 1 lần đã khóa tiếp, trái yêu cầu "3 lần liên tiếp". | **Suy luận**. Cụm "từ 3 lần trở lên" (SRS L42) cũng đọc được theo hướng ngược lại. |
| L-10 | Mơ hồ | "liên tiếp": đăng nhập đúng xen giữa có đưa bộ đếm về 0 không. Chữ "liên tiếp" gợi ý là có nhưng không viết ra. | `SRS` L42 | Đăng nhập thành công xen giữa (sau 1–2 lần sai) phải reset bộ đếm về `0`. | Theo đúng nghĩa từ "liên tiếp" trong `SRS` L42. | **Tài liệu**: chữ "liên tiếp" (SRS L42). |
| L-11 | Thiếu | Mốc và biên của 30 giây: tính từ lần sai thứ 3 hay từ request bị từ chối gần nhất; đúng giây thứ 30 thì còn khóa hay đã mở. | `SRS` L42 | Tính từ thời điểm lần sai thứ 3; `< 30s` vẫn khóa, `≥ 30s` mở khóa và đăng nhập đúng trả `200`. | Rõ ràng mốc thời gian để kiểm thử giá trị biên. | **Tài liệu**: khóa 30 giây (SRS L42). **Suy luận**: mốc bắt đầu và biên đúng giây thứ 30. |
| L-12 | Thiếu | Bộ đếm gắn với tài khoản, với địa chỉ IP, hay cả hai. Email không tồn tại thì không có tài khoản để đếm: gửi sai nhiều lần với email đó thì sao. | `SRS` L41–42 | Bộ đếm gắn theo từng tài khoản (email tồn tại). Email không tồn tại luôn trả `401` giống nhau và không ảnh hưởng tài khoản khác. | `SRS` L42 ghi "tài khoản bị tạm khóa". | **Tài liệu**: "tài khoản bị tạm khóa" (SRS L42). **Chuẩn chung**: email không tồn tại → 401. |
| L-13 | Mơ hồ | Kiểm tra định dạng email ở tầng API. L-R5 là yêu cầu cho ô nhập của giao diện, L-R6 viết cho đăng ký. Email sai định dạng gửi thẳng vào API: lỗi dữ liệu đầu vào hay chỉ là "sai thông tin đăng nhập". | `SRS` L44, L33 | Email sai định dạng ở tầng API trả `400 Bad Request` và không tăng bộ đếm khóa. | Defense-in-depth: backend phải tự validate, không phó mặc cho HTML5 frontend (`SRS` L44). | **Suy luận**. SRS L44 chỉ yêu cầu ở ô nhập của giao diện. |
| L-14 | Thiếu | So khớp email: phân biệt hoa/thường không, có cắt khoảng trắng đầu/cuối không. | — | Email so khớp không phân biệt hoa/thường và trim khoảng trắng đầu/cuối. | Chuẩn RFC 5321 (domain case-insensitive) và thông lệ đăng nhập web. | **Suy luận**. Tài liệu không nói gì về cách so khớp email. |
| L-15 | Thiếu | Mật khẩu ở bước đăng nhập có bị kiểm tra theo quy tắc mật khẩu mạnh (L-R7) không, hay chỉ so khớp. So khớp có phân biệt hoa/thường, khoảng trắng đầu/cuối không. | `SRS` L34 | Không áp quy tắc mật khẩu mạnh (FR-01) khi login; chỉ so khớp chính xác, phân biệt hoa/thường và không trim khoảng trắng. | Chính sách độ mạnh chỉ áp lúc tạo/đổi mật khẩu; khoảng trắng có thể là ký tự hợp lệ của mật khẩu. | **Tài liệu**: mật khẩu khác hoa/thường hoặc thừa khoảng trắng là mật khẩu sai (SRS L40–42). **Suy luận**: không áp quy tắc mật khẩu mạnh khi đăng nhập. |
| L-16 | Thiếu | Thiếu `email` hoặc `password`, giá trị `null`, chuỗi rỗng: mã trạng thái; có tính là một "lần đăng nhập sai" và tăng bộ đếm không. | `SRS` L41 | Thiếu `email`/`password`, `null`, hoặc chuỗi rỗng → `400 Bad Request`, không tính là một lần đăng nhập sai (không tăng bộ đếm). | Lỗi thiếu dữ liệu đầu vào phải bị chặn trước bước xác thực. | **Chuẩn chung**: thiếu trường → 400 (slide "400 invalid input"). **Suy luận**: không tăng bộ đếm. |
| L-17 | Thiếu | Tài khoản admin đăng nhập qua cùng endpoint: response có khác gì tài khoản thường ngoài giá trị `role` không. | `SPEC` L23–32 | Giống hệt tài khoản thường, chỉ khác `user.role = "admin"` và token mang quyền admin. | Cùng một endpoint `POST /api/login`, không có mô tả khác biệt cấu trúc. | **Suy luận**. |
| L-18 | Mâu thuẫn | `SPEC` mục 1.2 không nhắc gì tới bộ đếm và khóa tài khoản; toàn bộ quy tắc khóa chỉ có trong `SRS`. Người chỉ đọc `SPEC` sẽ không biết API có trạng thái. Cần xác nhận `SRS` là nguồn quyết định cho hành vi khóa. | `SPEC` L23–32; `SRS` L41–42 | Chọn `SRS` làm nguồn quyết định cho cơ chế đếm sai và khóa tài khoản. | `SRS` L5 khẳng định đây là đặc tả yêu cầu nghiệp vụ đúng; `SPEC` chỉ tóm tắt endpoint. | **Tài liệu**: SRS L5. |

### 5.3 API-2 Checkout

| # | Loại | Điểm cần quyết | Căn cứ | Quyết định | Lý do | Mức căn cứ |
|---|---|---|---|---|---|---|
| K-01 | Mâu thuẫn | `SPEC` đưa `total_amount` vào body request, trong khi `SRS` viết "không chấp nhận giá trị `total_amount` do client gửi lên". Khi client gửi `total_amount` **khác** tổng giỏ hàng: từ chối request, hay bỏ qua giá trị đó và ghi tổng do backend tính. Khi gửi **đúng bằng** tổng giỏ hàng thì sao. Khi không gửi trường này thì sao. | `SPEC` L134; `SRS` L105, L107 | Chọn `SRS` làm nguồn quyết định: backend tự tính tổng tiền từ giỏ hàng. `total_amount` không bắt buộc. Nếu client gửi `total_amount` là số hợp lệ, dù bằng hay lệch tổng giỏ, backend **bỏ qua** giá trị đó: vẫn tạo đơn (2xx), tổng tiền của đơn là tổng do backend tính, giỏ được xóa. Tuyệt đối không lưu giá trị client gửi. | Giải quyết mâu thuẫn `SPEC` L134 và `SRS` L105, L107 theo nguyên tắc `SRS` L5. `SPEC` vẫn để `total_amount` trong body mẫu nên client hợp lệ luôn gửi trường này; chọn một hành vi duy nhất để tác dụng phụ kiểm được. Chống sửa giá (OWASP API6). | **Tài liệu**: SRS L105, L107. |
| K-02 | Thiếu | Response thành công: mã trạng thái (200 hay 201) và các trường trong body (mã đơn, tổng tiền, trạng thái, thông báo). | `SPEC` L129–137 | Mã trạng thái `200 OK` hoặc `201 Created`; body JSON tối thiểu có định danh đơn hàng (`orderId` hoặc `id`). | `SPEC` không có mẫu response checkout và dùng `200` cho `POST /api/register`; chỉ assert phần suy ra được. | **Chuẩn chung**: mã 2xx khi thành công. **Suy luận**: body có định danh đơn. |
| K-03 | Thiếu | Giỏ hàng trống: tạo đơn tổng 0 hay từ chối, mã trạng thái nào. | `SRS` L105 | Từ chối bằng `400 Bad Request`, không tạo đơn hàng. | Không hợp lệ nghiệp vụ khi thanh toán giỏ hàng rỗng. | **Suy luận**. Tài liệu không nói về giỏ trống. |
| K-04 | Thiếu | `shipping_address`: có bắt buộc không; chuỗi rỗng, toàn khoảng trắng; độ dài tối thiểu và tối đa. | `SPEC` L135 | `shipping_address` bắt buộc là chuỗi không rỗng, không toàn khoảng trắng, dài tối đa 500 ký tự. Vi phạm → `400`. | Đơn hàng cần địa chỉ giao hàng hợp lệ; tránh dữ liệu rác/quá dài. | **Suy luận**: cả tính bắt buộc lẫn ngưỡng 500 ký tự. |
| K-05 | Thiếu | Không gửi `shipping_address`: có lấy "Địa chỉ giao hàng mặc định" của hồ sơ (K-R8) không, hay từ chối. | `SRS` L64 | Thiếu `shipping_address` → `400 Bad Request` (không tự lấy địa chỉ mặc định từ hồ sơ). | `SPEC` không mô tả cơ chế fallback sang hồ sơ ở API checkout; giữ oracle tường minh. | **Suy luận**. |
| K-06 | Thiếu | Miền giá trị của `total_amount`, nếu trường này vẫn được đọc (phụ thuộc K-01): số âm, 0, số thập phân, số rất lớn, chuỗi số. | `SPEC` L134 | Nếu client có gửi `total_amount`: số âm, `0`, `null`, chuỗi, mảng/object → từ chối `400 Bad Request`. | Đầu vào sai kiểu/miền giá trị vô nghĩa phải bị từ chối thay vì chấp nhận ngầm. | **Suy luận**. Theo K-01 trường này không được dùng, nên việc từ chối giá trị vô nghĩa là lựa chọn của oracle. |
| K-07 | Thiếu | Trạng thái ban đầu của đơn vừa tạo. Sơ đồ FR-10 đặt `pending` ở đầu nhưng không có câu nào viết "đơn mới ở trạng thái `pending`". | `SRS` L143–156 | Đơn hàng mới tạo luôn ở trạng thái `pending`. | `pending` là trạng thái khởi đầu duy nhất trong sơ đồ FR-10 (`SRS` L145–156). | **Tài liệu**: sơ đồ FR-10 (SRS L145–156). |
| K-08 | Thiếu | Đơn hàng lưu những gì: người đặt, danh sách sản phẩm, đơn giá tại thời điểm đặt. Body request không mang danh sách sản phẩm nên phải lấy từ giỏ phía server; tài liệu không nói đơn có giữ chi tiết sản phẩm không. | `SPEC` L131–137; `SRS` L106 | Đơn hàng lưu tối thiểu: gắn đúng user trong token, `status = "pending"`, `total_amount` bằng tổng giỏ hàng, `shipping_address` khớp đầu vào. | Chỉ kiểm chứng các thuộc tính suy ra được từ FR-08, FR-10, FR-11. | **Tài liệu**: SRS L104–107, L166–167. |
| K-09 | Thiếu | Cách kiểm chứng "giỏ hàng được xóa" và "tổng tiền do backend tính": đọc lại qua API nào, response của các API đó có trường gì. `SPEC` chỉ nêu endpoint. | `SRS` L108; `SPEC` L114–115, L139–143 | Kiểm tra giỏ đã xóa qua `GET /api/cart` (mảng rỗng); kiểm tra thông tin đơn mới qua `GET /api/orders/:id` hoặc `GET /api/orders/my-orders`. | Dùng các endpoint đọc lại đã khai báo trong `SPEC` L114–143. | **Tài liệu**: giỏ được xóa (SRS L108). Cách đọc lại là phương pháp kiểm, không phải hành vi mong đợi. |
| K-10 | Thiếu | Gửi cùng một request checkout hai lần liên tiếp: lần hai là "giỏ trống" (quay về K-03) hay tạo đơn trùng. Tài liệu không có cơ chế chống gửi lặp. | `SRS` L108 | Lần 1 thành công và xóa giỏ; lần 2 giỏ đã trống nên phải trả `400 Bad Request` (theo K-03), không tạo đơn trùng. | Hệ quả trực tiếp của `SRS` L108 ("Sau thanh toán thành công, giỏ hàng được xóa"). | **Chuẩn chung**: gửi lặp không tạo đơn trùng (slide, mục Reliability: idempotency). **Suy luận**: mã 400 ở lần hai, phụ thuộc K-03. |
| K-11 | Thiếu | Mã giảm giá ở bước checkout. FR-09 nói người dùng nhập mã "tại bước Checkout", nhưng body của `POST /api/checkout` không có trường mã; `POST /api/apply-coupon` là API riêng. Tổng tiền của đơn là trước hay sau giảm giá, và backend biết mã nào đã áp dụng bằng cách nào. Lượt dùng mã (điều kiện C5) được tính ở lúc nào. | `SRS` L112, L120, L126; `SPEC` L131–137, L153–162 | Áp dụng mã giảm giá nằm ngoài phạm vi trực tiếp của `POST /api/checkout` (do body không có trường mã và `apply-coupon` là API riêng). | Tránh suy diễn cơ chế gắn kết không được tài liệu mô tả. | Không áp dụng: quyết định về phạm vi. |
| K-12 | Mơ hồ | `shipping_address` chứa HTML hoặc script. SEC-04 và FR-18 đặt yêu cầu ở khâu **hiển thị**. Ở tầng API: chấp nhận và lưu nguyên văn, lưu sau khi làm sạch, hay từ chối. | `SRS` L222, L281 | Tầng API không được trả `500` khi `shipping_address` chứa HTML/script; chấp nhận lưu nguyên văn hoặc sanitize với response `application/json`. Ghi chú việc escape khi hiển thị thuộc phạm vi UI. | `SRS` L222, L281 (SEC-04) đặt yêu cầu escape ở tầng hiển thị UI. | **Chuẩn chung**: không được 500 (C-09). Cách lưu (nguyên văn hay làm sạch) không bị ràng buộc. |
| K-13 | Thiếu | Tài khoản admin có được gọi checkout không. FR-08 chỉ yêu cầu "đã đăng nhập". | `SRS` L104 | Admin được phép gọi checkout giống user thường. | `SRS` L104 chỉ yêu cầu người dùng đã đăng nhập, không cấm role `admin`. | **Tài liệu**: SRS L104. |
| K-14 | Thiếu | Giỏ hàng gắn với cái gì (tài khoản, token, phiên): đăng nhập lại có còn giỏ không; hai token của cùng một tài khoản có chung giỏ không. Ảnh hưởng trực tiếp tới tiền điều kiện của mọi test checkout. | `SPEC` L110–127 | Giỏ hàng gắn với tài khoản (`user_id`) phía server. Mỗi test tự thêm sản phẩm vào giỏ làm tiền điều kiện độc lập. | Phù hợp mô hình xác thực JWT không lưu session trên token; đảm bảo test độc lập. | **Suy luận**. Chủ yếu là quy ước dựng tiền điều kiện cho test. |
| K-15 | Thiếu | Sản phẩm trong giỏ đã bị admin xóa hoặc đổi giá trước lúc checkout: tổng tiền tính theo giá nào, có từ chối không. `POST /api/cart` nhận `price` từ client (`SPEC` L120–126): "tự tính lại tổng tiền" dùng giá trong giỏ hay giá trong bảng sản phẩm. | `SRS` L107; `SPEC` L117–127 | Tổng tiền tính từ giá sản phẩm trong DB (không tin `price` gửi lên); nếu sản phẩm không còn tồn tại → `400`. | Nhất quán với tinh thần `SRS` L107 (chống thao túng giá từ client). | **Suy luận**. SRS L105, L107 nói backend tự tính từ giỏ nhưng không nói dùng giá nào, cũng không nói về sản phẩm đã bị xóa. |
| K-16 | Thiếu | Khi checkout thất bại (bất kỳ lý do nào): giỏ hàng phải còn nguyên và không có đơn nào được tạo. Hợp lý nhưng tài liệu không viết. | — | Khi checkout thất bại (4xx), không tạo đơn mới và giỏ hàng phải còn nguyên. | Đảm bảo tính toàn vẹn giao dịch (atomicity) cơ bản. | **Chuẩn chung**: slide, mục Reliability ("Consistency after failure — no half-applied transactions"). |

### 5.4 API-3 Cập nhật trạng thái đơn

| # | Loại | Điểm cần quyết | Căn cứ | Quyết định | Lý do | Mức căn cứ |
|---|---|---|---|---|---|---|
| S-01 | Mâu thuẫn | `SPEC` liệt kê `pending` là một giá trị `status` gửi lên được, nhưng sơ đồ FR-10 không có cạnh nào đi **vào** `pending`. Gửi `status = "pending"` có khi nào hợp lệ không. | `SPEC` L182; `SRS` L145–156 | `status = "pending"` luôn không hợp lệ (`400`) từ mọi trạng thái. | Sơ đồ FR-10 không có cạnh nào đi vào `pending`; `SPEC` L182 chỉ liệt kê tập 5 trạng thái của hệ thống. | **Tài liệu**: sơ đồ FR-10 (SRS L145–156). SPEC L182 nói khác, khi log bug phải nêu mâu thuẫn này. |
| S-02 | Mâu thuẫn | `shipping` → `canceled` do admin thực hiện. Sơ đồ chỉ vẽ cạnh hủy từ `pending` và `confirmed`; FR-20 ghi "chỉ được hủy khi `pending` hoặc `confirmed`". Nhưng S-R8 viết "User không được phép tự hủy — chỉ Admin mới có thể thao tác", đọc được là admin hủy được đơn `shipping`, hoặc chỉ là admin mới được chuyển tiếp sang `delivered`. | `SRS` L145–156, L161, L236 | `shipping → canceled` là **không hợp lệ (`400`)**, kể cả với Admin. | Theo sơ đồ FR-10 và FR-20 ("chỉ được hủy khi `pending` hoặc `confirmed`"); `SRS` L161 hiểu là chỉ Admin được thao tác chuyển tiếp đơn `shipping` sang `delivered`. | **Tài liệu**: sơ đồ FR-10 và SRS L236. SRS L161 đọc được theo hướng ngược lại, khi log bug phải nêu rõ. |
| S-03 | Thiếu | Chuyển về chính trạng thái hiện tại (5 ô trên đường chéo). Với `delivered` và `canceled`, S-R7 chỉ cấm chuyển sang trạng thái "khác". Là lỗi, hay thành công mà không đổi gì. | `SRS` L160 | Chuyển về chính trạng thái hiện tại (5 ô đường chéo) là **không hợp lệ (`400`)**. | Sơ đồ FR-10 không có self-loop; tuân thủ chặt state machine. | **Suy luận**. Sơ đồ không vẽ, SRS L160 chỉ cấm chuyển sang trạng thái "khác". |
| S-04 | Mơ hồ | Nhảy cóc theo chiều tiến (`pending` → `shipping`, `pending` → `delivered`, `confirmed` → `delivered`). Sơ đồ không vẽ; câu "phải tuân theo sơ đồ" gợi ý là không hợp lệ nhưng không có câu cấm riêng. | `SRS` L143, L162 | Nhảy cóc chiều tiến (`pending→shipping`, `pending→delivered`, `confirmed→delivered`) là **không hợp lệ (`400`)**. | Không có cạnh tương ứng trong sơ đồ FR-10 (`SRS` L143, L162). | **Tài liệu**: SRS L143, L162. |
| S-05 | Mơ hồ | Đi lùi từ trạng thái chưa kết thúc (`confirmed` → `pending`, `shipping` → `confirmed`, `shipping` → `pending`). Như S-04. | `SRS` L143, L162 | Đi lùi (`confirmed→pending`, `shipping→confirmed`, `shipping→pending`) là **không hợp lệ (`400`)**. | Sơ đồ FR-10 là đồ thị một chiều, không có cạnh đi lùi. | **Tài liệu**: SRS L143, L162. |
| S-06 | Thiếu | Mã trạng thái cho "chuyển đổi không hợp lệ" (400, 409 hay 422) và nội dung "thông báo phù hợp". | `SRS` L162 | Trả `400 Bad Request` kèm JSON thông báo lỗi không rỗng. | Nhất quán với quy ước C-02 và `SRS` L162. | **Tài liệu**: phải trả về lỗi kèm thông báo (SRS L162). **Suy luận**: đúng mã 400 chứ không phải 409 hay 422. |
| S-07 | Thiếu | Response thành công: mã trạng thái và body (chỉ thông báo, hay trả lại đơn hàng với trạng thái mới). | `SPEC` L181–182 | Trả `200 OK` kèm JSON body (thông báo thành công hoặc thông tin đơn với trạng thái mới); xác minh trạng thái mới bằng API đọc lại. | `SPEC` không quy định mẫu body; chỉ assert phần suy ra được. | **Chuẩn chung**: 200 khi thành công. Nội dung body không bị ràng buộc. |
| S-08 | Thiếu | `:id` không tồn tại: mã trạng thái. | — | Trả `404 Not Found` kèm JSON lỗi. | Chuẩn REST khi tài nguyên `:id` không tồn tại. | **Chuẩn chung**: slide ("unknown id → 404"). |
| S-09 | Thiếu | `:id` không phải số nguyên dương (chữ, 0, số âm, số thập phân, số rất lớn): lỗi dữ liệu đầu vào hay "không tìm thấy". Kiểu của `id` không được nêu. | `SPEC` L181 | `:id` sai định dạng (chữ, số âm, `0`, thập phân, quá lớn) → `400 Bad Request` (hoặc `404`, tuyệt đối không `500`). | Validate tham số path trước khi truy vấn DB, tránh lỗi kiểu dữ liệu. | **Chuẩn chung**: 400 hoặc 404, không được 500 (slide). |
| S-10 | Thiếu | `status` thiếu, `null`, chuỗi rỗng, giá trị ngoài 5 giá trị, khác hoa/thường (`Confirmed`), có khoảng trắng, sai kiểu: mã trạng thái; có phân biệt với lỗi "chuyển đổi không hợp lệ" (S-06) không. | `SPEC` L182 | `status` thiếu, `null`, rỗng, ngoài 5 giá trị, sai hoa/thường (`Confirmed`), có khoảng trắng, sai kiểu → `400 Bad Request`. Không cần tách mã HTTP với S-06; thông báo không phản chiếu payload nguy hiểm. | `SPEC` L182 định nghĩa 5 giá trị chữ thường cố định. | **Tài liệu**: chỉ 5 giá trị của SPEC L182 hợp lệ. **Chuẩn chung**: giá trị không hợp lệ → 400. **Suy luận**: thông báo không phản chiếu payload. |
| S-11 | Thiếu | Token hợp lệ nhưng `role` không phải admin: mã trạng thái. Tài liệu chỉ nói "phải kiểm tra". | `SRS` L177–179, L280 | Trả `403 Forbidden`. | Chuẩn HTTP cho lỗi phân quyền và SEC-03 (`SRS` L177–179, L280). | **Tài liệu**: SRS L177–179, L280. **Chuẩn chung**: slide ("wrong role → 403"). |
| S-12 | Thiếu | Thứ tự kiểm tra khi một request sai nhiều thứ cùng lúc (ví dụ user thường + `:id` không tồn tại + `status` sai): lỗi nào được trả. Ảnh hưởng tới việc response có để lộ sự tồn tại của đơn hàng cho người không có quyền. | — | Thứ tự ưu tiên: AuthN (`401`) → AuthZ (`403`) → Validate body/path (`400`) → Tồn tại tài nguyên (`404`) → Hợp lệ chuyển trạng thái (`400`). | Nguyên tắc bảo mật: không để người chưa có quyền dò xem đơn `:id` có tồn tại hay không. | **Chuẩn chung**: xác thực và phân quyền đi trước (slide, ma trận auth; OWASP API5:2023). **Suy luận**: thứ tự giữa 400 và 404. |
| S-13 | Thiếu | Admin hủy đơn qua API này (`status = "canceled"`) so với API hủy của user (`PUT /api/orders/:id/cancel`): cả hai đường đều hợp lệ cho admin không. Sơ đồ ghi "[User/Admin hủy]" nhưng không nói admin dùng endpoint nào. | `SRS` L151; `SPEC` L145–147, L181 | Trong phạm vi API-3, Admin hủy đơn `pending`/`confirmed` bằng `PUT /api/admin/orders/:id/status` với `{"status": "canceled"}` là hợp lệ. Endpoint hủy của user nằm ngoài phạm vi. | Khớp sơ đồ FR-10 ("[User/Admin hủy]") và `SPEC` L181–182. | **Tài liệu**: sơ đồ FR-10 ("[User/Admin hủy]"), SPEC L181–182. |
| S-14 | Mơ hồ | `SPEC` L147: "Chỉ được thực hiện khi đơn hàng chưa giao". "Chưa giao" là trước `shipping` hay trước `delivered`. Câu này viết cho API hủy của user nhưng ảnh hưởng tới cách đọc S-02. | `SPEC` L147 | "Chưa giao" nghĩa là trước trạng thái `shipping` (tức `pending` hoặc `confirmed`). | Nhất quán với sơ đồ FR-10, FR-20 và quyết định S-02. | **Tài liệu**: SRS L236. Là cách đọc, không trực tiếp sinh kết quả mong đợi. |
| S-15 | Thiếu | Tác dụng phụ của việc đổi trạng thái: thời điểm cập nhật, lịch sử trạng thái, hoàn lượt dùng mã giảm giá khi hủy. Tài liệu không nêu gì. | — | Không assert các tác dụng phụ không được nêu (timestamp, lịch sử, hoàn coupon); chỉ kiểm chứng trạng thái đơn hàng. | Tránh tạo yêu cầu ngoài đặc tả. | Không áp dụng: quyết định về phạm vi. |
| S-16 | Thiếu | Sau một lần chuyển đổi bị từ chối, trạng thái đơn phải giữ nguyên. Hợp lý nhưng không viết ra. Đọc lại bằng API nào: `GET /api/orders/:id` (không nói admin có xem được đơn của người khác qua đường này không) hay `GET /api/admin/orders`. | `SPEC` L142–143, L180 | Khi bị từ chối (4xx), trạng thái đơn phải giữ nguyên. Đọc lại qua `GET /api/admin/orders` (token admin) hoặc `GET /api/orders/:id`. | Đảm bảo yêu cầu không hợp lệ không làm biến đổi dữ liệu. | **Tài liệu**: chuyển đổi không hợp lệ thì không được thực hiện (SRS L160, L162). |
| S-17 | Thiếu | Admin đổi trạng thái đơn do chính admin đặt, và đơn của user đã bị xóa (`DELETE /api/admin/users/:id`): có gì khác không. | `SPEC` L177 | Đơn do chính admin đặt tuân theo đúng state machine như đơn thường. Trường hợp đơn của user đã bị xóa ngoài phạm vi do `SPEC` không quy định hành vi cascade. | Giữ phạm vi test bám sát đặc tả hiện có. | **Tài liệu** cho đơn của admin (SRS L221). Phần còn lại là quyết định về phạm vi. |

## 6. Tổng hợp

| Nhóm | Thiếu | Mơ hồ | Mâu thuẫn | Tổng |
|---|---|---|---|---|
| Chung (C) | 11 | 1 | 0 | 12 |
| API-1 Login (L) | 13 | 4 | 1 | 18 |
| API-2 Checkout (K) | 14 | 1 | 1 | 16 |
| API-3 Status (S) | 12 | 3 | 2 | 17 |
| **Tổng** | **50** | **9** | **4** | **63** |

Theo mức căn cứ (mục 5): 33 quyết định chỉ dựa trên Tài liệu, Chuẩn chung hoặc không áp dụng; 30 quyết định có ít nhất một phần là Suy luận, trong đó 12 quyết định hoàn toàn là Suy luận (C-06, L-09, L-13, L-14, L-17, K-03, K-04, K-05, K-06, K-14, K-15, S-03). Test fail ở phần Suy luận không được log thành bug.
