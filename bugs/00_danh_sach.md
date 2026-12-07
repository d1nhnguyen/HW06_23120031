# Danh sách bug của API-1 `POST /api/login`

| Mục | Nội dung |
| --- | --- |
| Nguồn | Lần chạy chính thức ngày 07/12/2026 (`reports/api1_tong_hop.md`, commit `3fcc7cc`): 118 test, 44 Failed; khảo sát TC-LOGIN-116 (`reports/api1_race_khao_sat.md`) |
| SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Đối chiếu trùng | `gh issue list -R d1nhnguyen/eshop-sut --state all --limit 300` ngày 07/12/2026: 119 issue (số BUG cao nhất là BUG-73). Đã đọc thân #33, #34, #35, #94, #116 và tìm từ khóa trong tiêu đề, thân, bình luận của cả 119 issue |
| Quy tắc | Chỉ assertion `[TL]` hoặc `[CC]` fail mới thành bug; assertion `[SL]` fail là đề xuất cải thiện (mục 3) |
| Trạng thái | Nháp. Chưa tạo issue và chưa bình luận trên GitHub |

Từ khóa đã tìm và không có issue nào trùng với bug mới: `stack`, `text/html`, `destructure`, `syntaxerror`, `x-powered-by`, `race`, `users/me`, `sai kiểu`, `mảng`. Các từ `500`, `404`, `405`, `content-type`, `đồng thời`, `null` có kết quả nhưng thuộc chức năng khác (sản phẩm, mã giảm giá, giao diện, hiệu năng), không phải `POST /api/login`.

## 1. Bug mới

| Mã | Tiêu đề issue | Test phát hiện | Mức căn cứ | Mức nghiêm trọng | Test của sinh viên? | Nháp |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-74 | `[API] [BUG-74] [FR-02] POST /api/login trả 401 "Invalid email or password" thay vì 400 khi thiếu trường, giá trị null, rỗng hoặc sai kiểu` | 011, 012, 013, 015–018, 030, 031, 033–036, 047, 048, 094, 099, 100, 102, 104, 113 (21 test) | Chuẩn chung | Minor / Thấp | Không | [BUG-74](issues/BUG-74.md) |
| BUG-75 | `[API] [BUG-75] [FR-02] Body JSON hỏng gửi tới POST /api/login nhận trang HTML chứa stack trace và đường dẫn file trên server` | 097, 098, 101, 103 | Chuẩn chung | Medium / Trung bình | Không | [BUG-75](issues/BUG-75.md) |
| BUG-76 | `[API] [BUG-76] [FR-02] POST /api/login trả 500 kèm stack trace khi Content-Type không phải application/json hoặc không có Content-Type` | 105, 106, 107 | Chuẩn chung | Major / Cao | Không | [BUG-76](issues/BUG-76.md) |
| BUG-77 | `[API] [BUG-77] [FR-02] Gọi /api/login bằng GET hoặc PUT nhận trang HTML "Cannot GET /api/login" thay vì body lỗi JSON` | 109, 110 | Chuẩn chung | Minor / Thấp | Không | [BUG-77](issues/BUG-77.md) |
| BUG-78 | `[API] [BUG-78] [FR-02] Ba request đăng nhập sai gửi đồng thời không khóa được tài khoản: lần đăng nhập đúng ngay sau đó vẫn được cấp token` | 116 | Tài liệu (FR-02, README L41–42) | Major / Cao | **Có** (TC-LOGIN-116, `SV-03`) | [BUG-78](issues/BUG-78.md) |

Ghi chú:

- Trong các test 114–118 của sinh viên, chỉ 116 có assertion `[TL]`/`[CC]` fail nên chỉ BUG-78 là bug do test của sinh viên tìm ra. 114, 117, 118 chỉ fail ở mức `[SL]` (mục 3); 115 pass.
- BUG-78 không ổn định: 38/60 lần lặp trong khảo sát, 1/5 trong lần chạy chính thức.
- BUG-74 đến BUG-77 không có dòng tài liệu nào của SUT quy định trực tiếp; kết quả mong đợi dựa trên slide API Testing và OWASP API8:2023, đã ghi rõ trong từng nháp.
- Bốn bug đều gắn `[FR-02]` vì được tìm ở API đăng nhập. BUG-75 và BUG-77 nhiều khả năng là hành vi chung của backend với mọi endpoint; việc đó chưa được kiểm ở API-1.

## 2. Bug đã có issue

| Issue | Tiêu đề (rút gọn) | Test của HW06 gặp lại | Điểm mới từ tầng API có thể bình luận thêm |
| --- | --- | --- | --- |
| #33 `[BUG-33]` | Mỗi lần đăng nhập sai bộ đếm tăng 2, tài khoản bị khóa ngay sau lần sai thứ 2 | 041, 043, 044, 045, 051, 052 (`[TL]` "`200`, có token" nhận `403`); 045, 047, 048, 049 (`[CC]` nhận `403` thay cho `401`/`400`) | Tái hiện hoàn toàn hộp đen trên tài khoản mới đăng ký, không cần đọc `login_attempts`: chuỗi SAI, SAI, ĐÚNG cho `401, 401, 403`. Đăng nhập đúng xen giữa có đưa bộ đếm về 0 (043: SAI, ĐÚNG `200`, SAI, SAI, ĐÚNG `403`). Khóa của một tài khoản không lan sang tài khoản khác (050, 057 pass). Request thiếu hoặc `null` mật khẩu cũng làm tài khoản tiến tới khóa (047, 048) |
| #34 `[BUG-34]`, #94 `[GUI] [BUG-48]` | Tài khoản bị khóa 180 giây thay vì 30 giây | 059, 061 (`[TL]`: giây thứ 32 vẫn `403`); 055, 060 (`[SL]`, cùng hiện tượng) | Đo từ response của lần sai gây khóa: ở giây 28 còn khóa (058, đúng đặc tả), ở giây 32 vẫn khóa. HW06 không đo tới 180 giây. Do #33, "lần sai thứ ba" trong test thực chất đã nhận `403` |
| #116 `[API] [BUG-70]` | Response của `POST /api/login` chứa trường `password` dạng rõ | 001, 062, 092, 093 (`[CC]` `user` không có `password`, `login_attempts`, `locked_until`, `reset_token`; `[TL]` mật khẩu không xuất hiện trong body) | Xảy ra cả với tài khoản admin seed (093). Response không khớp schema `LoginSuccess` của `spec/openapi.yaml` (phần `not` cấm bốn trường). Ngoài bốn trường đó, `user` còn có `shipping_address`, `phone` (ghi nhận, không tính lỗi). Payload của token không chứa mật khẩu (066 pass) |
| #35 `[BUG-35]` | Đăng nhập thất bại khi email khác hoa/thường hoặc có khoảng trắng đầu/cuối | 002, 003 (chỉ `[SL]`) | Hệ quả ở cơ chế khóa (114): ba lần sai gửi bằng ba biến thể hoa/thường của cùng một email đều nhận `401` và tài khoản không bị khóa, vì mỗi biến thể được coi là một email không tồn tại. Ở HW06 đây là mức Suy luận (L-14, L-19) |

Không soạn issue mới cho bốn hiện tượng trên.

## 3. Đề xuất cải thiện (assertion `[SL]` fail, không tính là bug)

| # | Hiện tượng | Test | Quyết định oracle | Đề xuất |
| --- | --- | --- | --- | --- |
| 1 | Tài khoản đang khóa trả `403`, không thuộc `{423, 429}` | 046, 053, 054, 056, 058, 096, 116 | L-05 | Dùng `423 Locked` hoặc `429`; `403` dễ lẫn với lỗi phân quyền |
| 2 | Email sai định dạng (kể cả payload SQL injection ở `email`) trả `401` thay vì `400` | 005–010, 014, 020, 072–079, 083 | L-13 | Kiểm định dạng email ở backend trước bước xác thực. Không payload nào đăng nhập được |
| 3 | Email khác hoa/thường hoặc có khoảng trắng hai đầu không đăng nhập được | 002, 003 | L-14 | Xem #35 |
| 4 | Biến thể hoa/thường của email không cộng vào cùng bộ đếm, tài khoản không bị khóa | 114 (SV) | L-19 | Chuẩn hóa email trước khi tra cứu và đếm |
| 5 | Token cấp trước khi khóa vẫn gọi được `GET /api/users/me` (`200`) trong lúc tài khoản bị khóa | 117 (SV) | L-07, SEC-02 | Cân nhắc kiểm trạng thái khóa ở các API có xác thực |
| 6 | Response có header `X-Powered-By` | 118 (SV) | C-13 | Tắt header này |
| 7 | Token không có `exp` | 067 | C-04 | Đặt thời hạn cho token |
| 8 | Sai HTTP method trả `404` thay vì `405` | 109, 110 | C-06 | Trả `405` kèm header `Allow` (phần body HTML là BUG-77) |
| 9 | Sai `Content-Type` không trả `{400, 415}` | 105, 106, 107 | C-05 | Trả `415` hoặc `400` (phần `500` là BUG-76) |
| 10 | Request thiếu, `null` hoặc rỗng mật khẩu trong lúc đếm sai bị tính như một lần sai; sau đó đăng nhập đúng nhận `403` | 047, 048, 049 | L-16 | Không tính request sai cấu trúc vào bộ đếm (phần mã `400` là BUG-74) |
| 11 | Sau 32 giây đăng nhập vẫn bị từ chối; bộ đếm chưa về 0 | 055, 060 | L-08, L-09 | Xem #34 |
| 12 | Response thành công không khớp schema `LoginSuccess` | 092, 093 | L-01, L-02 | Xem #116 |
