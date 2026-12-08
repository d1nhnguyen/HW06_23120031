# Danh sách bug của API-1 `POST /api/login`

| Mục | Nội dung |
| --- | --- |
| Nguồn | Lần chạy chính thức ngày 07/12/2026 (`reports/api1_tong_hop.md`, commit `3fcc7cc`): 118 test, 44 Failed; khảo sát TC-LOGIN-116 (`reports/api1_race_khao_sat.md`) |
| SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Đối chiếu trùng | `gh issue list -R d1nhnguyen/eshop-sut --state all --limit 300` ngày 07/12/2026: 119 issue (số BUG cao nhất là BUG-73). Đã đọc thân #33, #34, #35, #94, #116 và tìm từ khóa trong tiêu đề, thân, bình luận của cả 119 issue |
| Quy tắc | Chỉ assertion `[TL]` hoặc `[CC]` fail mới thành bug; assertion `[SL]` fail là đề xuất cải thiện (mục 3) |
| Trạng thái | Đã tạo issue ngày 08/12/2026 (tài khoản `d1nhnguyen`, nhãn `bug`, `HW06`), số issue ở cột "Nháp · Issue". Không bình luận vào issue đã có |

Từ khóa đã tìm và không có issue nào trùng với bug mới: `stack`, `text/html`, `destructure`, `syntaxerror`, `x-powered-by`, `race`, `users/me`, `sai kiểu`, `mảng`. Các từ `500`, `404`, `405`, `content-type`, `đồng thời`, `null` có kết quả nhưng thuộc chức năng khác (sản phẩm, mã giảm giá, giao diện, hiệu năng), không phải `POST /api/login`.

## 1. Bug mới

| Mã | Tiêu đề issue | Test phát hiện | Mức căn cứ | Mức nghiêm trọng | Test của sinh viên? | Nháp · Issue |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-74 | `[API] [BUG-74] [FR-02] POST /api/login trả 401 "Invalid email or password" thay vì 400 khi thiếu trường, giá trị null, rỗng hoặc sai kiểu` | 011, 012, 013, 015–018, 030, 031, 033–036, 047, 048, 094, 099, 100, 102, 104, 113 (21 test) | Chuẩn chung | Minor / Thấp | Không | [BUG-74](issues/BUG-74.md) · [#120](https://github.com/d1nhnguyen/eshop-sut/issues/120) |
| BUG-75 | `[API] [BUG-75] [FR-02, FR-08, FR-18] Body JSON hỏng gửi tới backend (POST /api/login, POST /api/checkout, PUT /api/admin/orders/:id/status) nhận trang HTML chứa stack trace và đường dẫn file trên server` | 097, 098, 101, 103 | Chuẩn chung | Medium / Trung bình | Không | [BUG-75](issues/BUG-75.md) · [#121](https://github.com/d1nhnguyen/eshop-sut/issues/121) |
| BUG-76 | `[API] [BUG-76] [FR-02, FR-08, FR-18] Backend trả 500 kèm stack trace khi Content-Type không phải application/json hoặc không có Content-Type (POST /api/login, POST /api/checkout, PUT /api/admin/orders/:id/status)` | 105, 106, 107 | Chuẩn chung | Major / Cao | Không | [BUG-76](issues/BUG-76.md) · [#122](https://github.com/d1nhnguyen/eshop-sut/issues/122) |
| BUG-77 | `[API] [BUG-77] [FR-02, FR-08, FR-18] Gọi API bằng sai method hoặc sai đường dẫn nhận trang HTML "Cannot <METHOD> <đường dẫn>" thay vì body lỗi JSON (/api/login, /api/checkout, /api/admin/orders/:id/status)` | 109, 110 | Chuẩn chung | Minor / Thấp | Không | [BUG-77](issues/BUG-77.md) · [#123](https://github.com/d1nhnguyen/eshop-sut/issues/123) |
| BUG-78 | `[API] [BUG-78] [FR-02] Ba request đăng nhập sai gửi đồng thời không khóa được tài khoản: lần đăng nhập đúng ngay sau đó vẫn được cấp token` | 116 | Tài liệu (FR-02, README L41–42) | Major / Cao | **Có** (TC-LOGIN-116, `SV-03`) | [BUG-78](issues/BUG-78.md) · [#124](https://github.com/d1nhnguyen/eshop-sut/issues/124) |

Ghi chú:

- Trong các test 114–118 của sinh viên, chỉ 116 có assertion `[TL]`/`[CC]` fail nên chỉ BUG-78 là bug do test của sinh viên tìm ra. 114, 117, 118 chỉ fail ở mức `[SL]` (mục 3); 115 pass.
- BUG-78 không ổn định: 38/60 lần lặp trong khảo sát, 1/5 trong lần chạy chính thức.
- BUG-74 đến BUG-77 không có dòng tài liệu nào của SUT quy định trực tiếp; kết quả mong đợi dựa trên slide API Testing và OWASP API8:2023, đã ghi rõ trong từng nháp.
- Bốn bug được tìm ở API đăng nhập nên lúc đầu đều gắn `[FR-02]`. Lần chạy API-2 và API-3 cho thấy BUG-75, BUG-76, BUG-77 là hành vi chung của backend; tiêu đề ba nháp đã đổi thành `[FR-02, FR-08, FR-18]` (xem mục 2 của API-2 và API-3).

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

---

# Danh sách bug của API-2 `POST /api/checkout`

| Mục | Nội dung |
| --- | --- |
| Nguồn | Lần chạy chính thức ngày 08/12/2026 (`reports/api2_tong_hop.md`, commit `179b122`): 99 test, 95 Failed. Bảng nhóm hiện tượng H1–H9: `reports/api2_phan_tich.md` (viết tay từ lần chạy này). Khảo sát TC-CHECKOUT-095: `reports/api2_race_tong_hop.md` |
| SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Đối chiếu trùng | `gh issue list -R d1nhnguyen/eshop-sut --state all --limit 300` ngày 08/12/2026: 119 issue (số BUG cao nhất trên GitHub là BUG-73). Đã đọc thân và bình luận của #4, #5, #6, #48, và tìm từ khóa trong tiêu đề, thân, bình luận của cả 119 issue. Đã đối chiếu thêm với các nháp BUG-74 → BUG-78 của API-1 (mục trên, chưa tạo issue) |
| Quy tắc | Chỉ assertion `[TL]` hoặc `[CC]` fail mới thành bug; assertion `[SL]` fail là đề xuất cải thiện (mục 3). Hiện tượng đã có issue hoặc đã có nháp thì chỉ ghi tham chiếu (mục 2) |
| Trạng thái | Đã tạo issue ngày 08/12/2026 (tài khoản `d1nhnguyen`, nhãn `bug`, `HW06`), số issue ở cột "Nháp · Issue". Không bình luận vào issue đã có |

Từ khóa đã tìm và không có issue nào trùng với bug mới: `403`, `401`, `token`, `jwt`, `orders/`, `my-orders`, `IDOR`, `xóa tài khoản`, `bị xóa`, `shipping`, `địa chỉ`, `stack`, `413`, `payload`, `text/html`. Các kết quả có được đều thuộc chức năng khác: #117 SQL injection, #118 API sản phẩm không cần token, #30 và #31 chuyển trạng thái đơn, #116 response đăng nhập, #50 màn hình Thanh toán thiếu thông tin nhận hàng (GUI). Từ `trùng đơn` chỉ khớp bình luận của #4 (xem mục 2).

## 1. Bug mới

| Mã | Tiêu đề issue | Test phát hiện | Mức căn cứ | Mức nghiêm trọng | Test của sinh viên? | Nháp · Issue |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-79 | `[API] [BUG-79] [SEC-02] Token sai định dạng, sai chữ ký hoặc bị giả mạo nhận 403 "Forbidden" thay vì 401 ở POST /api/checkout và PUT /api/admin/orders/:id/status` | 038, 040, 042, 043, 045, 046, 061–065 (11 test) | Chuẩn chung | Minor / Thấp | Không | [BUG-79](issues/BUG-79.md) · [#125](https://github.com/d1nhnguyen/eshop-sut/issues/125) |
| BUG-80 | `[API] [BUG-80] [FR-08] POST /api/checkout nhận shipping_address kiểu số, boolean, mảng, object hoặc null và tạo đơn với địa chỉ "12345", "1", "[object Object]" hoặc null` | 028, 029, 030, 031, 053, 085 | Chuẩn chung | Medium / Trung bình | Không | [BUG-80](issues/BUG-80.md) · [#126](https://github.com/d1nhnguyen/eshop-sut/issues/126) |
| BUG-81 | `[API] [BUG-81] [FR-08, FR-18] Body lớn hơn giới hạn gửi tới POST /api/checkout hoặc PUT /api/admin/orders/:id/status nhận 413 kèm trang HTML chứa stack trace và đường dẫn file trên server` | 094 | Chuẩn chung | Medium / Trung bình | Không | [BUG-81](issues/BUG-81.md) · [#127](https://github.com/d1nhnguyen/eshop-sut/issues/127) |
| BUG-82 | `[API] [BUG-82] [FR-08] Token của tài khoản đã bị Admin xóa vẫn dùng được: POST /api/checkout tạo đơn cho tài khoản không còn tồn tại` | 096 | Chuẩn chung (K-17) | Major / Cao | **Có** (TC-CHECKOUT-096, `SV-02`) | [BUG-82](issues/BUG-82.md) · [#128](https://github.com/d1nhnguyen/eshop-sut/issues/128) |
| BUG-83 | `[API] [BUG-83] [FR-11] GET /api/orders/:id trả đơn hàng của người khác khi không gửi token hoặc dùng token của tài khoản khác` | 098 | Tài liệu (`SPEC` L112, `SRS` L166, L279) | Critical / Cao | **Có** (TC-CHECKOUT-098, `SV-04`) | [BUG-83](issues/BUG-83.md) · [#129](https://github.com/d1nhnguyen/eshop-sut/issues/129) |

Ghi chú:

- **BUG-83 thuộc API khác.** API bị lỗi là `GET /api/orders/:id` (FR-11), không phải `POST /api/checkout`. Test 098 dùng checkout để dựng đơn rồi kiểm quyền đọc đơn đó.
- Trong các test 095–099 của sinh viên:
  - 096 và 098 có assertion `[TL]`/`[CC]` fail ở hiện tượng chưa có issue, nên tìm ra BUG-82, BUG-83.
  - 095 và 097 chỉ fail ở hiện tượng đã có issue (#4, #5; mục 2).
  - 099 là Passed, có đề xuất (mục 3).
- BUG-79 không làm lọt request: không token giả mạo nào tạo được đơn, các assertion `[TL]` "không tạo đơn, giỏ còn nguyên" đều pass. Chỉ mã trạng thái sai. Thiếu tiền tố `Bearer` (039) hoặc chỉ có `Bearer` (041) nhận đúng `401`; hai test này pass.
- BUG-81 cùng dạng với BUG-75 (trang lỗi HTML có stack trace khi đọc body thất bại) nhưng khác nguyên nhân (body quá lớn, không phải JSON hỏng). Hai bug được báo thành hai issue riêng, dẫn chéo nhau ở mục "Liên quan" (#121 và #127).
- Các nháp này không ghi phần `total_amount: null` của đơn (thấy trong BUG-82, BUG-83) vì đó là hiện tượng của #5.

## 2. Bug đã có issue hoặc đã có nháp

| Issue / nháp | Tiêu đề (rút gọn) | Test của HW06 gặp lại | Điểm mới từ tầng API có thể bình luận thêm |
| --- | --- | --- | --- |
| #4 `[BUG-04]` | Thanh toán xong không xóa sản phẩm trong giỏ hàng | H1, 69 test: checkout trả `200` mà `GET /api/cart` sau đó vẫn còn hàng (danh sách ở bảng H1 của `reports/api2_phan_tich.md`). H4: 048, 055, 095 | Tái hiện hoàn toàn qua API, không cần giao diện. Giỏ không được xóa ở mọi biến thể: tài khoản admin (037), giỏ nhiều sản phẩm (049), cùng sản phẩm thêm hai lần (051), hai lần đặt liên tiếp (052, 097: giỏ của lần đặt thứ hai còn cả dòng của lần thứ nhất). **Hệ quả đặt trùng đơn** (bình luận của #4 đã nêu ở giao diện): gửi lại đúng request checkout ngay sau lần thành công tạo đơn thứ hai, cả khi gửi bằng cùng token (048) và bằng token khác của cùng tài khoản (055). Ba request gửi đồng thời trên một giỏ (095) tạo 3 đơn ở 20/20 lần lặp chính thức và 60/60 lần khảo sát. **Đây không phải lỗi xử lý đồng thời**: gửi lần lượt cũng tạo thêm đơn, nên 095 cùng gốc với 048, 055 |
| #5 `[BUG-05]`, #6 `[BUG-06]` | Thanh toán dùng số tiền người dùng nhập; số tiền thanh toán âm | H2, 26 test: 001–021, 047, 057, 088, 095, 097 | Đơn lưu nguyên giá trị client gửi với mọi kiểu: số lệch tổng giỏ (002, 003, 015, 016, 018), `0` (004), số âm (005, 017; #6), số thập phân (006), số rất lớn tới `9007199254740992` (007, 019, 020), chuỗi số (009, lưu thành số), chuỗi `"abc"` và `""` (010, 011), mảng hoặc object lưu thành `"[object Object]"` (012, 013), `true` lưu thành `1` (014). **Không gửi `total_amount` thì đơn có `total_amount: null`** (001, 095, 097), dù SRS L105 yêu cầu backend tự tính; giá trị `null` hoặc `1e309` (008, 021) cũng cho `null`. Body là mảng bọc một object đúng (088) vẫn tạo đơn với tổng `null` |
| #48 `[GUI] [BUG-02]` | Giỏ trống vẫn tạo được đơn hàng | H3: 047, 057 | Ở tầng API, tài khoản chưa từng đặt hàng, giỏ trống vẫn checkout được (`200`) và đơn mang đúng `total_amount` client gửi (047: `200000` cho giỏ rỗng). **057 không phải lỗi lộ giỏ giữa hai tài khoản:** B có giỏ trống gửi `total_amount` bằng tổng giỏ của A (TA) và nhận đơn tổng TA. Giỏ của A không bị đọc hay xóa; đơn của B chỉ mang con số B tự gửi. Đây là hệ quả của #5 cộng #48. Riêng phần "giỏ trống phải bị từ chối" chỉ ở mức Suy luận (K-03), là đề xuất ở mục 3 |
| BUG-75 ([#121](https://github.com/d1nhnguyen/eshop-sut/issues/121)) | Body JSON hỏng nhận trang HTML có stack trace | 087 | Xảy ra cả ở `POST /api/checkout`: JSON thiếu `}` cuối nhận `400` kèm trang HTML `SyntaxError` có stack trace. Khi tạo issue nên ghi đây là hành vi chung của backend, không riêng `/api/login` |
| BUG-76 ([#122](https://github.com/d1nhnguyen/eshop-sut/issues/122)) | `Content-Type` không phải JSON làm server trả `500` có stack trace | 089, 090 | Xảy ra cả ở `POST /api/checkout` với `text/plain` và `application/x-www-form-urlencoded`: `500`, trang HTML `TypeError: Cannot destructure property 'total_amount' of 'req.body'` chỉ tới `server.js:299`. Giỏ còn nguyên, không có đơn mới |
| BUG-77 ([#123](https://github.com/d1nhnguyen/eshop-sut/issues/123)) | Sai HTTP method nhận trang HTML "Cannot GET" | 091, 092 | `PUT /api/checkout` và `GET /api/checkout` nhận `404` HTML "Cannot PUT/GET /api/checkout". Không tạo đơn, giỏ còn nguyên |

Không soạn issue mới cho các hiện tượng trên.

## 3. Đề xuất cải thiện (assertion `[SL]` fail, không tính là bug)

| # | Hiện tượng | Test | Quyết định oracle | Đề xuất |
| --- | --- | --- | --- | --- |
| 1 | `total_amount` sai kiểu (`null`, chuỗi, mảng, object, boolean) vẫn nhận `200` thay vì `400` | 008–014 | K-06 | Kiểm kiểu của `total_amount` nếu còn đọc trường này (phần lưu giá trị client gửi là #5) |
| 2 | Không gửi `shipping_address`, gửi chuỗi rỗng hoặc chỉ khoảng trắng vẫn tạo đơn | 025, 026, 027 | K-04, K-05, C-12 | Bắt buộc địa chỉ không rỗng, hoặc lấy địa chỉ mặc định của hồ sơ khi không gửi |
| 3 | `shipping_address` dài 501 và 10 000 ký tự vẫn nhận `200` | 034, 035 | K-04, C-12 | Giới hạn độ dài, trả `400` hoặc `413` |
| 4 | Giỏ trống checkout nhận `200` thay vì `400` (kể cả lần gửi lại sau khi giỏ đáng lẽ đã trống) | 047, 048, 055, 057 | K-03, K-10 | Từ chối giỏ trống bằng `400` (xem #48, #4) |
| 5 | Body là mảng nhận `200` thay vì `400` | 088 | K-05 | Kiểm body là JSON object |
| 6 | Sản phẩm trong giỏ đã bị admin xóa vẫn checkout được | 060 | K-15 | Từ chối hoặc loại sản phẩm không còn tồn tại khỏi đơn |
| 7 | Giá sản phẩm bị admin đổi sau lúc thêm giỏ: đơn không mang tổng theo giá mới | 058, 059 | K-15 | Tính tổng theo giá hiện tại trong bảng sản phẩm |
| 8 | Sai `Content-Type` không trả `{400, 415}` | 089, 090 | C-05 | Trả `415` hoặc `400` (phần `500` là BUG-76) |
| 9 | Sai HTTP method trả `404` thay vì `405` | 091, 092 | C-06 | Trả `405` kèm header `Allow` (phần body HTML là BUG-77) |
| 10 | Response có header `X-Powered-By` | 082, 099 (SV) | C-13 | Tắt header này |
| 11 | Ba request đồng thời đều nhận `200` thay vì 1 thành công, 2 bị từ chối | 095 (SV) | K-03, K-10 | Như mục 4; nguyên nhân là #4 |
| 12 | Token của tài khoản đã xóa nhận `200`, không thuộc `{401, 403}` | 096 (SV) | K-17, C-03 | Xem BUG-82 |

---

# Danh sách bug của API-3 `PUT /api/admin/orders/:id/status`

| Mục | Nội dung |
| --- | --- |
| Nguồn | Lần chạy chính thức ngày 08/12/2026 (`reports/api3_tong_hop.md`; collection ở commit `3a0e343`, kết quả ở commit `7f447f4`): 107 test, 29 Failed. Bảng nhóm hiện tượng H1–H8 và bảng 20 lần lặp của TC-STATUS-103: `reports/api3_phan_tich.md` (viết tay từ lần chạy này) |
| SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Đối chiếu trùng | `gh issue list -R d1nhnguyen/eshop-sut --state all --limit 300` ngày 08/12/2026: 119 issue (số BUG cao nhất trên GitHub là BUG-73). Đã đọc thân và bình luận của #30, #31, #118, và tìm từ khóa trong tiêu đề, thân, bình luận của cả 119 issue. Đã đối chiếu thêm với các nháp BUG-74 → BUG-83 của API-1 và API-2 (chưa tạo issue) |
| Quy tắc | Chỉ assertion `[TL]` hoặc `[CC]` fail mới thành bug; assertion `[SL]` fail là đề xuất cải thiện (mục 3). Hiện tượng đã có issue hoặc đã có nháp thì chỉ ghi tham chiếu, và bổ sung test vào nháp (mục 2) |
| Trạng thái | Đã tạo issue ngày 08/12/2026 (tài khoản `d1nhnguyen`, nhãn `bug`, `HW06`), số issue ở cột "Nháp · Issue". Không bình luận vào issue đã có |

Từ khóa không có kết quả nào: `phân quyền`, `race`, `lost update`, `forbidden`, `text/html`, `stack`, `destructure`, `syntaxerror`. Các từ sau có kết quả nhưng không trùng bug mới:

- `role`: #116, #117, #118 nhắc tới trường `role` trong dữ liệu người dùng; #108 nói về thuộc tính `role="alert"` của giao diện.
- `quyền admin`: #117, SQL injection lộ mật khẩu admin.
- `admin/orders`, `orders/:id/status`: chỉ #30.
- `403`, `401`, `405`, `413`: thuộc chức năng khác (đăng nhập, sản phẩm, mã giảm giá, giao diện, hiệu năng).

Kết quả gần nhất:

- #118: API sản phẩm không cần token. Cùng loại lỗi kiểm soát truy cập với BUG-84 nhưng khác endpoint và khác cơ chế.
- #119: hiệu năng, khớp từ `đồng thời` nhưng không liên quan tới trạng thái đơn.
- #30, #31: chuyển trạng thái đơn (mục 2).

## 1. Bug mới

| Mã | Tiêu đề issue | Test phát hiện | Mức căn cứ | Mức nghiêm trọng | Test của sinh viên? | Nháp · Issue |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-84 | `[API] [BUG-84] [SEC-03] Token của tài khoản role user gọi được PUT /api/admin/orders/:id/status và đổi được trạng thái đơn hàng của bất kỳ ai` | 065, 086; hệ quả: 072, 073 | Tài liệu (`SRS` L176–179, L280; `SPEC` L173) | Critical / Cao | Không | [BUG-84](issues/BUG-84.md) · [#130](https://github.com/d1nhnguyen/eshop-sut/issues/130) |
| BUG-85 | `[API] [BUG-85] [FR-10] Hai yêu cầu đổi trạng thái gửi đồng thời cho cùng một đơn confirmed (sang shipping và sang canceled) đều nhận 200; gửi lần lượt thì yêu cầu thứ hai bị từ chối` | 103 (13/20 lần lặp) | Tài liệu (`SRS` L145–162, L236) | Major / Cao | **Có** (TC-STATUS-103, `SV-01`) | [BUG-85](issues/BUG-85.md) · [#131](https://github.com/d1nhnguyen/eshop-sut/issues/131) |

Ghi chú:

- **072 và 073 không tách bug.** Hai test dùng token `role: user` như 065, 086. Với đơn không tồn tại, 072 nhận `404`; với `status` sai, 073 nhận `400`. Admin nhận đúng các mã này, nên chúng là hệ quả của việc API không kiểm tra `role`. Nháp BUG-84 ghi cả hai test ở mục "Test phát hiện".
- **BUG-84: chữ ký token vẫn được kiểm.** Mọi token giả mạo có `role: admin` đều bị từ chối (031, 066–069). Chỉ `role` trong token hợp lệ là không được kiểm. Khi tái hiện bằng curl còn thấy `GET /api/admin/orders` trả `200` kèm danh sách đơn của mọi tài khoản cho token `role: user`. HW06 không có test cho endpoint này, nên nháp chỉ ghi đây là quan sát.
- **BUG-85 chỉ xuất hiện khi gửi đồng thời.** Gửi lần lượt trong cùng lần chạy (G2), SUT từ chối request thứ hai theo cả hai thứ tự: 046 `shipping → canceled` nhận `400`, 053 `canceled → shipping` nhận `400`. Hai lần tái hiện bằng curl (mỗi lần 10 vòng) cho 20/20 vòng cả hai cùng `200`. Trạng thái cuối khác nhau giữa các vòng (`shipping` 15 lần, `canceled` 5 lần). Khi đơn kết thúc ở `shipping` sau khi request `canceled` đã nhận `200`, kết quả sai với mọi cách đọc `SRS` L161 (Remarks của 103 yêu cầu nêu cách đọc này).
- Trong các test 103–107 của sinh viên, chỉ 103 Failed. 104, 105, 106, 107 Passed.

## 2. Bug đã có issue hoặc đã có nháp

| Issue / nháp | Tiêu đề (rút gọn) | Test của HW06 gặp lại | Điểm mới từ tầng API có thể bình luận thêm |
| --- | --- | --- | --- |
| #30 `[BUG-30]` | Đơn đã hủy chuyển được sang "Đã giao" | H3: 054, 062 (`[TL]` "không đổi được trạng thái" nhận `200`; `[TL]` đọc lại thấy `delivered`) | Tái hiện qua API bằng token admin, không cần Web Admin. Ở 062, từ `canceled` lần lượt thử bốn trạng thái còn lại: `pending`, `confirmed`, `shipping` đều bị từ chối đúng, chỉ `delivered` được nhận. Như vậy lỗi chỉ nằm ở một cạnh `canceled → delivered` |
| #31 `[BUG-31]` | User hủy được đơn đang giao | Không test nào của API-3 gặp lại | API-3 là API của admin; #31 thuộc API hủy của user. Ghi để đối chiếu trùng |
| BUG-79 ([#125](https://github.com/d1nhnguyen/eshop-sut/issues/125)) | Token sai định dạng, sai chữ ký hoặc giả mạo nhận `403` thay vì `401` | H1: 026, 028, 030, 031, 033, 034, 066, 067, 068, 069 | Cùng `403 {"error":"Forbidden"}` ở API Admin; không token nào đổi được trạng thái đơn. Đã bổ sung test vào nháp và đổi tiêu đề thành `[SEC-02]`, nêu cả hai API |
| BUG-75 ([#121](https://github.com/d1nhnguyen/eshop-sut/issues/121)) | Body JSON hỏng nhận trang HTML có stack trace | H4: 088, 091, 092, 093; API-2: 087 | Xảy ra ở cả ba API: JSON thiếu `}`, chuỗi JSON, số, `null` đều nhận `400` HTML `SyntaxError` có stack trace tới `node_modules/body-parser`. Đã bổ sung test vào nháp và đổi tiêu đề thành `[FR-02, FR-08, FR-18]` |
| BUG-76 ([#122](https://github.com/d1nhnguyen/eshop-sut/issues/122)) | `Content-Type` không phải JSON làm server trả `500` có stack trace | H5: 094, 095, 096; API-2: 089, 090 | `500` HTML `TypeError: Cannot destructure property 'status' of 'req.body'` tại `server.js:526`. Đơn vẫn `pending`. Đã bổ sung test vào nháp và đổi tiêu đề thành `[FR-02, FR-08, FR-18]` |
| BUG-77 ([#123](https://github.com/d1nhnguyen/eshop-sut/issues/123)) | Sai method hoặc đường dẫn nhận trang HTML "Cannot …" | H6: 007, 097, 098, 099; API-2: 091, 092 | `PATCH`, `POST`, `GET` tới `/api/admin/orders/:id/status`, và `PUT` với `:id` rỗng, nhận `404` HTML "Cannot …". Đã bổ sung test vào nháp và đổi tiêu đề thành `[FR-02, FR-08, FR-18]` |
| BUG-81 ([#127](https://github.com/d1nhnguyen/eshop-sut/issues/127)) | Body vượt giới hạn nhận `413` kèm trang HTML có stack trace | H7: 102 | Cùng `413` HTML `PayloadTooLargeError` ở API Admin; đơn vẫn `pending`. Đã bổ sung test vào nháp và đổi tiêu đề thành `[FR-08, FR-18]` |

Không soạn issue mới cho các hiện tượng trên.

## 3. Đề xuất cải thiện (assertion `[SL]` fail, không tính là bug)

| # | Hiện tượng | Test | Quyết định oracle | Đề xuất |
| --- | --- | --- | --- | --- |
| 1 | Đơn không tồn tại kèm `status` sai (`"approved"`) nhận `404` thay vì `400` | 074 | S-12 | Kiểm body trước khi tra cứu đơn |
| 2 | Giá trị `status` được chép nguyên vào thông báo lỗi: `"Invalid state transition from pending to <script>alert(1)</script>"` | 078 | S-10 | Không lặp lại input của client trong thông báo lỗi, hoặc chỉ nêu danh sách giá trị hợp lệ. Response là JSON nên không chạy được script ở API; rủi ro chỉ có khi giao diện hiển thị thông báo bằng HTML |
| 3 | Response có header `X-Powered-By: Express` | 081 | C-13 | Tắt header này |
| 4 | Sai `Content-Type` không trả `{400, 415}` | 094, 095, 096 | C-05 | Trả `415` hoặc `400` (phần `500` là BUG-76) |
| 5 | Sai HTTP method trả `404` thay vì `405` | 097, 098, 099 | C-06 | Trả `405` kèm header `Allow` (phần body HTML là BUG-77) |
| 6 | Chuyển `canceled → delivered` nhận `200` thay vì `400` | 054, 062 | S-06 | Xem #30 |
| 7 | Token `role: user` gửi tới đơn của người khác nhận `{"message":"Order status updated"}`, khác body khi gửi tới đơn không tồn tại | 072 | S-12, C-10 | Xem BUG-84: khi đã kiểm `role`, cả hai trường hợp phải nhận cùng một response `403` |
