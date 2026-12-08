# API-3: nhóm hiện tượng của các test Failed

> Viết tay từ lần chạy chính thức ngày 08/12/2026, bắt đầu lúc 16:39 (`npm run test:api3`, một lần reset SUT, collection ở commit `3a0e343`): `reports/api3_*.json` và bảng do script sinh ở `reports/api3_tong_hop.md`. File này không do `scripts/tong_hop.js` sinh ra, nên chạy lại script không làm thay đổi file. Các bug và issue ở cột "Bug" nằm trong `bugs/00_danh_sach.md`.

Kết quả chung: 107 test, 75 Passed, 3 Passed có đề xuất (074, 078, 081), 29 Failed, 0 Blocked.

Bảng này chỉ phân tích, không đổi trạng thái của test nào. Mỗi assertion `[TL]` hoặc `[CC]` fail được xếp vào nhóm theo hiện tượng thấy trong response (mã, `Content-Type`, body, kết quả đọc lại qua `GET /api/orders/my-orders`). Assertion `[SL]` fail không được tính. TC-STATUS-103 xem riêng ở mục cuối.

Assertion "Kết quả thuộc đúng một trong hai trường hợp" của 094, 095, 096, 102 fail vì request bị từ chối nhưng body lỗi không phải JSON khớp schema `Error`; đơn vẫn `pending` ở cả bốn test. Vì vậy các test này được xếp theo dạng body lỗi (H5, H7), không phải theo trạng thái đơn.

| Mã | Hiện tượng | Số test | Test | Bug |
| --- | --- | --- | --- | --- |
| H1 | Token có mặt nhưng không hợp lệ hoặc giả mạo nhận `403 {"error":"Forbidden"}` thay vì `401`; đơn không đổi | 10 | 026, 028, 030, 031, 033, 034, 066, 067, 068, 069 | BUG-79 (nháp, mở rộng từ API-2) |
| H2 | Token của tài khoản `role: user` gọi được API Admin: đổi được trạng thái đơn của người khác (`200`, đọc lại thấy đơn đã đổi); với đơn không tồn tại hoặc `status` sai thì nhận `404`/`400` như admin thay vì `403` | 4 | 065, 072, 073, 086 | BUG-84 (mới) |
| H3 | Đơn `canceled` chuyển được sang `delivered` (`200`) | 2 | 054, 062 | #30 |
| H4 | Body không phân giải được thành JSON object nhận `400` kèm trang HTML có stack trace (`SyntaxError`, `node_modules/body-parser`) | 4 | 088, 091, 092, 093 | BUG-75 (nháp API-1) |
| H5 | `Content-Type` không phải JSON hoặc không có `Content-Type` nhận `500` kèm trang HTML có stack trace (`TypeError: Cannot destructure property 'status' of 'req.body'`, `server.js:526`) | 3 | 094, 095, 096 | BUG-76 (nháp API-1) |
| H6 | Đường dẫn hoặc method không có route nhận `404` trang HTML "Cannot PUT/PATCH/POST/GET …" | 4 | 007, 097, 098, 099 | BUG-77 (nháp API-1) |
| H7 | Body khoảng 200 kB nhận `413` kèm trang HTML có stack trace (`PayloadTooLargeError`, `node_modules/raw-body`) | 1 | 102 | BUG-81 (nháp API-2) |
| H8 | Hai request đổi trạng thái gửi đồng thời cho cùng một đơn `confirmed` (`shipping` và `canceled`) đều nhận `200` | 1 | 103 | BUG-85 (mới) |

## Test Failed theo nhóm

| Test | Lượt | Nhóm | Số assertion `[TL]`/`[CC]` fail | Ghi chú |
| --- | --- | --- | --- | --- |
| 007 | G1 | H6 | 1 | `PUT /api/admin/orders//status` |
| 026 | G1 | H1 | 1 | header `Authorization` rỗng |
| 028 | G1 | H1 | 1 | scheme `Basic` với thông tin đăng nhập đúng của admin |
| 030 | G1 | H1 | 1 | `Bearer khongphaijwt` |
| 031 | G1 | H1 | 1 | token admin bị sửa chữ ký |
| 033 | G1 | H1 | 1 | `Bearer a` |
| 034 | G1 | H1 | 1 | token dài 4 000 ký tự |
| 054 | G2 | H3 | 2 | `canceled → delivered` |
| 062 | G2 | H3 | 2 | chuỗi từ `canceled`, bước `→ delivered`; ba cạnh còn lại bị từ chối đúng |
| 065 | G3 | H2 | 3 | R đổi đơn của B sang `confirmed` |
| 066 | G3 | H1 | 1 | `role` sửa thành `admin`, giữ chữ ký cũ |
| 067 | G3 | H1 | 5 | 5 token tự ký bằng khóa dễ đoán, cả 5 nhận `403` |
| 068 | G3 | H1 | 1 | `alg: none`, `role: admin` |
| 069 | G3 | H1 | 1 | `alg: none`, payload nguyên văn của admin |
| 072 | G3 | H2 | 4 | token user: đơn không tồn tại nhận `404`, đơn của B nhận `200` và bị đổi |
| 073 | G3 | H2 | 1 | token user kèm `status` sai nhận `400` "Invalid state transition" thay vì `403` |
| 086 | G4 | H2 | 3 | token user đổi được đơn của chính R |
| 088 | G4 | H4 | 2 | JSON thiếu `}` |
| 091 | G4 | H4 | 2 | body là chuỗi JSON |
| 092 | G4 | H4 | 2 | body là số |
| 093 | G4 | H4 | 2 | body là `null` |
| 094 | G4 | H5 | 3 | `text/plain` |
| 095 | G4 | H5 | 3 | `application/x-www-form-urlencoded` |
| 096 | G4 | H5 | 3 | không có `Content-Type` (log Newman xác nhận header không được gửi) |
| 097 | G4 | H6 | 2 | `PATCH` |
| 098 | G4 | H6 | 2 | `POST` |
| 099 | G4 | H6 | 2 | `GET` |
| 102 | G4 | H7 | 2 | body khoảng 200 kB |
| 103 | SV | H8 | 1 | 13/20 lần lặp (bảng dưới); đếm ở lần 1 là 0, ở lần 2 là 1 |

Ở H1, không token nào đổi được trạng thái đơn: các assertion `[TL]` "Không đổi được trạng thái" và "đơn vẫn `pending`" đều pass. Thiếu token (085, 071) nhận đúng `401`; header chỉ có `Bearer` (029) và token không có tiền tố `Bearer` (027) cũng nhận `401`.

Ở H2, đối chiếu với H1 cho thấy token được kiểm chữ ký (token có `role: admin` nhưng chữ ký sai bị từ chối), còn `role` trong token hợp lệ thì không được kiểm. Request không có token nhận `401` (085).

## TC-STATUS-103: hai request đồng thời, 20 lần lặp

Mỗi lần lặp dựng một đơn `confirmed` mới, rồi gửi cùng lúc request A `{"status": "shipping"}` và request B `{"status": "canceled"}` bằng token admin. "Trạng thái cuối" là `status` của đơn ở `GET /api/orders/my-orders` ngay sau đó (B11).

| Lần | Mã đơn | A `shipping` | B `canceled` | Trạng thái cuối | Trạng thái test |
| --- | --- | --- | --- | --- | --- |
| 1 | 109 | `200` | `400` | `shipping` | Passed |
| 2 | 110 | `200` | `200` | `canceled` | Failed |
| 3 | 111 | `200` | `200` | `canceled` | Failed |
| 4 | 112 | `200` | `200` | `canceled` | Failed |
| 5 | 113 | `200` | `200` | `canceled` | Failed |
| 6 | 114 | `200` | `200` | `canceled` | Failed |
| 7 | 115 | `200` | `200` | `canceled` | Failed |
| 8 | 116 | `200` | `400` | `shipping` | Passed |
| 9 | 117 | `200` | `400` | `shipping` | Passed |
| 10 | 118 | `200` | `200` | `canceled` | Failed |
| 11 | 119 | `200` | `200` | `canceled` | Failed |
| 12 | 120 | `200` | `400` | `shipping` | Passed |
| 13 | 121 | `200` | `400` | `shipping` | Passed |
| 14 | 122 | `200` | `200` | `canceled` | Failed |
| 15 | 123 | `200` | `400` | `shipping` | Passed |
| 16 | 124 | `200` | `200` | `canceled` | Failed |
| 17 | 125 | `200` | `200` | `canceled` | Failed |
| 18 | 126 | `200` | `200` | `canceled` | Failed |
| 19 | 127 | `200` | `400` | `shipping` | Passed |
| 20 | 128 | `200` | `200` | `canceled` | Failed |

Tổng: 13 lần cả hai cùng `200` và đơn thành `canceled`; 7 lần A `200`, B `400` và đơn `shipping`. Không lần nào nhận `500`, không lần nào A bị từ chối.

Nguồn của từng ô: reporter JSON của Newman không ghi riêng hai request phụ của `pm.sendRequest` (xem `reports/api3_kiem_request.md`); log chỉ còn request về sau cùng, ở cả 20 lần đều là B. Mã của B lấy từ bản ghi đó. Mã của A lấy từ assertion B10 `[TL]`: khi fail, thông báo ghi "mã nhận được: A 200, B 200"; khi pass, đúng một request nhận `200` mà B nhận `400` nên A nhận `200`. Mã đơn lấy từ B6, trạng thái cuối từ body của B11.

Ở 13 lần Failed, assertion B10 `[SL]` "request bị từ chối trả `400`" và B11 `[TL]` được đánh dấu Skipped vì không có request nào bị từ chối, đúng như Remarks của test.

### So với kết quả tuần tự ở G2 (cùng lần chạy)

| Test | Chuỗi gửi lần lượt | Mã của bước cuối | Body |
| --- | --- | --- | --- |
| 036 | `confirmed`, rồi `shipping` | `200` | `{"message":"Order status updated"}` |
| 037 | `confirmed`, rồi `canceled` | `200` | `{"message":"Order status updated"}` |
| 046 | `confirmed`, `shipping`, rồi `canceled` | `400` | `{"error":"Invalid state transition from shipping to canceled"}` |
| 053 | `canceled`, rồi `shipping` | `400` | `{"error":"Invalid state transition from canceled to shipping"}` |

Gửi lần lượt, SUT chỉ cho một trong hai chuyển đổi xảy ra: request thứ hai luôn bị từ chối `400`, theo cả hai thứ tự. Gửi đồng thời, cả hai cùng nhận `200` ở 13/20 lần, và đơn kết thúc ở `canceled` dù request `shipping` cũng báo thành công. Đây là lỗi chỉ xuất hiện khi gửi đồng thời; phép kiểm cạnh chuyển trạng thái của SUT vẫn đúng khi các request đến lần lượt.

Kết quả tuần tự cũng cho thấy SUT tự hiểu `shipping → canceled` là không hợp lệ (046), tức cách đọc (1) của S-02. Vì vậy nhánh "cả hai `200`, đơn `canceled`" không được giải thích bằng cách đọc ngược của SRS L161 mà Remarks của 103 nêu.
