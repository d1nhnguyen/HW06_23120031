# Bug report HW06

Bug tìm được khi chạy chính thức ba API trên EShop ([ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut) commit `85af3ba`). Issue tạo trên [d1nhnguyen/eshop-sut](https://github.com/d1nhnguyen/eshop-sut/issues) bằng tài khoản `d1nhnguyen`, nhãn `bug` và `HW06`.

- **Chỉ assertion mức Tài liệu `[TL]` hoặc Chuẩn chung `[CC]` fail mới thành bug.** Assertion Suy luận `[SL]` fail được ghi thành đề xuất cải thiện ở mục 3 của từng API trong [00_danh_sach.md](00_danh_sach.md).
- **Trước khi soạn, mọi hiện tượng được đối chiếu với toàn bộ issue đã có trên repo.** Hiện tượng đã có issue thì chỉ ghi tham chiếu, không mở issue mới và không bình luận vào issue của người khác.
- **Nội dung đầy đủ của từng bug nằm ở nháp `issues/BUG-NN.md`,** giống thân issue trên GitHub: bước tái hiện bằng curl, kết quả mong đợi kèm căn cứ, kết quả thực tế.
- **Bảng dưới đây được điền bằng `python3 scripts/so_lieu.py`** từ `00_danh_sach.md` và `postman/data/known_bugs.json`. Cột "Test Failed gắn với bug" gồm mọi test Failed của cả ba API mà `known_bugs.json` ghi số issue này, nên một bug chung của backend có test ở nhiều API.

## 1. Bug mới

<!-- so_lieu:bug_moi -->
| Mã | Issue | Soạn ở mục | Mức nghiêm trọng | Mức căn cứ | Test Failed gắn với bug (số test) | Test của sinh viên |
|---|---|---|---|---|---|---|
| [BUG-74](issues/BUG-74.md) | [#120](https://github.com/d1nhnguyen/eshop-sut/issues/120) | API-1 | Minor / Thấp | Chuẩn chung | TC-LOGIN-011–013, 015–018, 030, 031, 033–036, 047, 048, 094, 099, 100, 102, 104, 113 (21) | Không |
| [BUG-75](issues/BUG-75.md) | [#121](https://github.com/d1nhnguyen/eshop-sut/issues/121) | API-1 | Medium / Trung bình | Chuẩn chung | TC-CHECKOUT-087; TC-LOGIN-097, 098, 101, 103; TC-STATUS-088, 091–093 (9) | Không |
| [BUG-76](issues/BUG-76.md) | [#122](https://github.com/d1nhnguyen/eshop-sut/issues/122) | API-1 | Major / Cao | Chuẩn chung | TC-CHECKOUT-089, 090; TC-LOGIN-105–107; TC-STATUS-094–096 (8) | Không |
| [BUG-77](issues/BUG-77.md) | [#123](https://github.com/d1nhnguyen/eshop-sut/issues/123) | API-1 | Minor / Thấp | Chuẩn chung | TC-CHECKOUT-091, 092; TC-LOGIN-109, 110; TC-STATUS-007, 097–099 (8) | Không |
| [BUG-78](issues/BUG-78.md) | [#124](https://github.com/d1nhnguyen/eshop-sut/issues/124) | API-1 | Major / Cao | Tài liệu (FR-02, README L41–42) | TC-LOGIN-116 (1) | **TC-LOGIN-116** |
| [BUG-79](issues/BUG-79.md) | [#125](https://github.com/d1nhnguyen/eshop-sut/issues/125) | API-2 | Minor / Thấp | Chuẩn chung | TC-CHECKOUT-038, 040, 042, 043, 045, 046, 061–065; TC-STATUS-026, 028, 030, 031, 033, 034, 066–069 (21) | Không |
| [BUG-80](issues/BUG-80.md) | [#126](https://github.com/d1nhnguyen/eshop-sut/issues/126) | API-2 | Medium / Trung bình | Chuẩn chung | TC-CHECKOUT-028–031, 053, 085 (6) | Không |
| [BUG-81](issues/BUG-81.md) | [#127](https://github.com/d1nhnguyen/eshop-sut/issues/127) | API-2 | Medium / Trung bình | Chuẩn chung | TC-CHECKOUT-094; TC-STATUS-102 (2) | Không |
| [BUG-82](issues/BUG-82.md) | [#128](https://github.com/d1nhnguyen/eshop-sut/issues/128) | API-2 | Major / Cao | Chuẩn chung (K-17) | TC-CHECKOUT-096 (1) | **TC-CHECKOUT-096** |
| [BUG-83](issues/BUG-83.md) | [#129](https://github.com/d1nhnguyen/eshop-sut/issues/129) | API-2 | Critical / Cao | Tài liệu (`SPEC` L112, `SRS` L166, L279) | TC-CHECKOUT-098 (1) | **TC-CHECKOUT-098** |
| [BUG-84](issues/BUG-84.md) | [#130](https://github.com/d1nhnguyen/eshop-sut/issues/130) | API-3 | Critical / Cao | Tài liệu (`SRS` L176–179, L280; `SPEC` L173) | TC-STATUS-065, 072, 073, 086 (4) | Không |
| [BUG-85](issues/BUG-85.md) | [#131](https://github.com/d1nhnguyen/eshop-sut/issues/131) | API-3 | Major / Cao | Tài liệu (`SRS` L145–162, L236) | TC-STATUS-103 (1) | **TC-STATUS-103** |
<!-- /so_lieu:bug_moi -->

Mức nghiêm trọng ghi theo dạng `Severity / Priority`. Cột "Soạn ở mục" là API mà bug được soạn lần đầu. BUG-75, BUG-76, BUG-77 tìm ra ở API-1, nhưng lần chạy API-2 và API-3 cho thấy đó là hành vi chung của backend, nên tiêu đề nêu cả ba API. BUG-83 thuộc `GET /api/orders/:id` (FR-11); test 098 của API-2 dùng checkout để dựng đơn rồi kiểm quyền đọc đơn đó.

Theo API:

<!-- so_lieu:bug_theo_api -->
| API | Bug mới | Mã | Issue có từ trước gặp lại (qua test Failed) | Bug mới của API khác gặp lại |
|---|---|---|---|---|
| API-1 | 5 | BUG-74, BUG-75, BUG-76, BUG-77, BUG-78 | #33, #34, #94, #116 | — |
| API-2 | 5 | BUG-79, BUG-80, BUG-81, BUG-82, BUG-83 | #4, #5, #6, #48 | BUG-75 (#121), BUG-76 (#122), BUG-77 (#123) |
| API-3 | 2 | BUG-84, BUG-85 | #30 | BUG-75 (#121), BUG-76 (#122), BUG-77 (#123), BUG-79 (#125), BUG-81 (#127) |
<!-- /so_lieu:bug_theo_api -->

## 2. Issue có từ trước được gặp lại

Các issue này đã có trên repo trước HW06. Test của bài tái hiện chúng ở tầng API; điểm mới thấy được ghi ở cột cuối của mục 2 từng API trong [00_danh_sach.md](00_danh_sach.md). Cột "Test Failed gắn với issue" đếm theo `known_bugs.json`. #35 chỉ được gặp lại ở assertion `[SL]` (TC-LOGIN-002, 003), nên không có test Failed. #31 không có test nào gặp lại; nó được ghi để đối chiếu trùng với bug của API-3.

<!-- so_lieu:issue_da_co -->
| Issue | API gặp lại | Tiêu đề (rút gọn) | Test Failed gắn với issue |
|---|---|---|---|
| #33 `[BUG-33]` | API-1 | Mỗi lần đăng nhập sai bộ đếm tăng 2, tài khoản bị khóa ngay sau lần sai thứ 2 | 9 |
| #34 `[BUG-34]`, #94 `[GUI] [BUG-48]` | API-1 | Tài khoản bị khóa 180 giây thay vì 30 giây | 2 |
| #116 `[API] [BUG-70]` | API-1 | Response của `POST /api/login` chứa trường `password` dạng rõ | 4 |
| #35 `[BUG-35]` | API-1 | Đăng nhập thất bại khi email khác hoa/thường hoặc có khoảng trắng đầu/cuối | 0 |
| #4 `[BUG-04]` | API-2 | Thanh toán xong không xóa sản phẩm trong giỏ hàng | 69 |
| #5 `[BUG-05]`, #6 `[BUG-06]` | API-2 | Thanh toán dùng số tiền người dùng nhập; số tiền thanh toán âm | 26 |
| #48 `[GUI] [BUG-02]` | API-2 | Giỏ trống vẫn tạo được đơn hàng | 2 |
| #30 `[BUG-30]` | API-3 | Đơn đã hủy chuyển được sang "Đã giao" | 2 |
| #31 `[BUG-31]` | API-3 | User hủy được đơn đang giao | 0 |
<!-- /so_lieu:issue_da_co -->

## 3. Ảnh bằng chứng và ảnh chụp từng issue

Mỗi bug có hai ảnh:

- **Ảnh bằng chứng** (`evidence/bugs/`) chụp từ báo cáo Newman HTML của lần chạy chính thức bằng `scripts/chup_bang_chung.py`, với một test tiêu biểu của bug. Ảnh giữ tiêu đề folder và card của request có assertion `[TL]` hoặc `[CC]` fail: method, URL, mã trạng thái, header, body của request và response, bảng assertion. Dòng chú thích xám ở đầu ảnh do script thêm vào. Ảnh này được đính vào cuối mục "Bằng chứng" của issue ngày 08/12/2026; nội dung khác của issue không đổi.
- **Ảnh trang issue** (`evidence/issues/`) là ảnh toàn trang của issue trên GitHub, chụp lại bằng `scripts/chup_issue.py` sau khi đính ảnh bằng chứng.

<!-- so_lieu:anh_issue -->
### BUG-74 · [#120](https://github.com/d1nhnguyen/eshop-sut/issues/120)

\[API] \[BUG-74] \[FR-02] POST /api/login trả 401 "Invalid email or password" thay vì 400 khi thiếu trường, giá trị null, rỗng hoặc sai kiểu

Ảnh bằng chứng: báo cáo Newman [`reports/api1_g1.html`](../reports/api1_g1.html) của lần chạy chính thức, test TC-LOGIN-011 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-74, bằng chứng từ báo cáo Newman, TC-LOGIN-011](../evidence/bugs/23120031_BUG-74_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-74, issue #120](../evidence/issues/23120031_BUG-74_issue_20261208.png)

### BUG-75 · [#121](https://github.com/d1nhnguyen/eshop-sut/issues/121)

\[API] \[BUG-75] \[FR-02, FR-08, FR-18] Body JSON hỏng gửi tới backend (POST /api/login, POST /api/checkout, PUT /api/admin/orders/:id/status) nhận trang HTML chứa stack trace và đường dẫn file trên server

Ảnh bằng chứng: báo cáo Newman [`reports/api1_g4.html`](../reports/api1_g4.html) của lần chạy chính thức, test TC-LOGIN-097 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-75, bằng chứng từ báo cáo Newman, TC-LOGIN-097](../evidence/bugs/23120031_BUG-75_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-75, issue #121](../evidence/issues/23120031_BUG-75_issue_20261208.png)

### BUG-76 · [#122](https://github.com/d1nhnguyen/eshop-sut/issues/122)

\[API] \[BUG-76] \[FR-02, FR-08, FR-18] Backend trả 500 kèm stack trace khi Content-Type không phải application/json hoặc không có Content-Type (POST /api/login, POST /api/checkout, PUT /api/admin/orders/:id/status)

Ảnh bằng chứng: báo cáo Newman [`reports/api1_g4.html`](../reports/api1_g4.html) của lần chạy chính thức, test TC-LOGIN-105 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-76, bằng chứng từ báo cáo Newman, TC-LOGIN-105](../evidence/bugs/23120031_BUG-76_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-76, issue #122](../evidence/issues/23120031_BUG-76_issue_20261208.png)

### BUG-77 · [#123](https://github.com/d1nhnguyen/eshop-sut/issues/123)

\[API] \[BUG-77] \[FR-02, FR-08, FR-18] Gọi API bằng sai method hoặc sai đường dẫn nhận trang HTML "Cannot &lt;METHOD> &lt;đường dẫn>" thay vì body lỗi JSON (/api/login, /api/checkout, /api/admin/orders/:id/status)

Ảnh bằng chứng: báo cáo Newman [`reports/api1_g4.html`](../reports/api1_g4.html) của lần chạy chính thức, test TC-LOGIN-109 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-77, bằng chứng từ báo cáo Newman, TC-LOGIN-109](../evidence/bugs/23120031_BUG-77_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-77, issue #123](../evidence/issues/23120031_BUG-77_issue_20261208.png)

### BUG-78 · [#124](https://github.com/d1nhnguyen/eshop-sut/issues/124)

\[API] \[BUG-78] \[FR-02] Ba request đăng nhập sai gửi đồng thời không khóa được tài khoản: lần đăng nhập đúng ngay sau đó vẫn được cấp token

Ảnh bằng chứng: báo cáo Newman [`reports/api1_race.html`](../reports/api1_race.html) của lần chạy chính thức, test TC-LOGIN-116 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-78, bằng chứng từ báo cáo Newman, TC-LOGIN-116](../evidence/bugs/23120031_BUG-78_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-78, issue #124](../evidence/issues/23120031_BUG-78_issue_20261208.png)

### BUG-79 · [#125](https://github.com/d1nhnguyen/eshop-sut/issues/125)

\[API] \[BUG-79] \[SEC-02] Token sai định dạng, sai chữ ký hoặc bị giả mạo nhận 403 "Forbidden" thay vì 401 ở POST /api/checkout và PUT /api/admin/orders/:id/status

Ảnh bằng chứng: báo cáo Newman [`reports/api2_g1.html`](../reports/api2_g1.html) của lần chạy chính thức, test TC-CHECKOUT-038 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-79, bằng chứng từ báo cáo Newman, TC-CHECKOUT-038](../evidence/bugs/23120031_BUG-79_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-79, issue #125](../evidence/issues/23120031_BUG-79_issue_20261208.png)

### BUG-80 · [#126](https://github.com/d1nhnguyen/eshop-sut/issues/126)

\[API] \[BUG-80] \[FR-08] POST /api/checkout nhận shipping_address kiểu số, boolean, mảng, object hoặc null và tạo đơn với địa chỉ "12345", "1", "\[object Object]" hoặc null

Ảnh bằng chứng: báo cáo Newman [`reports/api2_g1.html`](../reports/api2_g1.html) của lần chạy chính thức, test TC-CHECKOUT-028 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-80, bằng chứng từ báo cáo Newman, TC-CHECKOUT-028](../evidence/bugs/23120031_BUG-80_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-80, issue #126](../evidence/issues/23120031_BUG-80_issue_20261208.png)

### BUG-81 · [#127](https://github.com/d1nhnguyen/eshop-sut/issues/127)

\[API] \[BUG-81] \[FR-08, FR-18] Body lớn hơn giới hạn gửi tới POST /api/checkout hoặc PUT /api/admin/orders/:id/status nhận 413 kèm trang HTML chứa stack trace và đường dẫn file trên server

Ảnh bằng chứng: báo cáo Newman [`reports/api2_g4.html`](../reports/api2_g4.html) của lần chạy chính thức, test TC-CHECKOUT-094 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-81, bằng chứng từ báo cáo Newman, TC-CHECKOUT-094](../evidence/bugs/23120031_BUG-81_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-81, issue #127](../evidence/issues/23120031_BUG-81_issue_20261208.png)

### BUG-82 · [#128](https://github.com/d1nhnguyen/eshop-sut/issues/128)

\[API] \[BUG-82] \[FR-08] Token của tài khoản đã bị Admin xóa vẫn dùng được: POST /api/checkout tạo đơn cho tài khoản không còn tồn tại

Ảnh bằng chứng: báo cáo Newman [`reports/api2_sv.html`](../reports/api2_sv.html) của lần chạy chính thức, test TC-CHECKOUT-096 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-82, bằng chứng từ báo cáo Newman, TC-CHECKOUT-096](../evidence/bugs/23120031_BUG-82_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-82, issue #128](../evidence/issues/23120031_BUG-82_issue_20261208.png)

### BUG-83 · [#129](https://github.com/d1nhnguyen/eshop-sut/issues/129)

\[API] \[BUG-83] \[FR-11] GET /api/orders/:id trả đơn hàng của người khác khi không gửi token hoặc dùng token của tài khoản khác

Ảnh bằng chứng: báo cáo Newman [`reports/api2_sv.html`](../reports/api2_sv.html) của lần chạy chính thức, test TC-CHECKOUT-098 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-83, bằng chứng từ báo cáo Newman, TC-CHECKOUT-098](../evidence/bugs/23120031_BUG-83_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-83, issue #129](../evidence/issues/23120031_BUG-83_issue_20261208.png)

### BUG-84 · [#130](https://github.com/d1nhnguyen/eshop-sut/issues/130)

\[API] \[BUG-84] \[SEC-03] Token của tài khoản role user gọi được PUT /api/admin/orders/:id/status và đổi được trạng thái đơn hàng của bất kỳ ai

Ảnh bằng chứng: báo cáo Newman [`reports/api3_g3.html`](../reports/api3_g3.html) của lần chạy chính thức, test TC-STATUS-065 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-84, bằng chứng từ báo cáo Newman, TC-STATUS-065](../evidence/bugs/23120031_BUG-84_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-84, issue #130](../evidence/issues/23120031_BUG-84_issue_20261208.png)

### BUG-85 · [#131](https://github.com/d1nhnguyen/eshop-sut/issues/131)

\[API] \[BUG-85] \[FR-10] Hai yêu cầu đổi trạng thái gửi đồng thời cho cùng một đơn confirmed (sang shipping và sang canceled) đều nhận 200; gửi lần lượt thì yêu cầu thứ hai bị từ chối

Ảnh bằng chứng: báo cáo Newman [`reports/api3_race.html`](../reports/api3_race.html) của lần chạy chính thức, test TC-STATUS-103 (request, mã trạng thái, body và assertion fail). Ảnh này đã được đính vào issue.

![BUG-85, bằng chứng từ báo cáo Newman, TC-STATUS-103](../evidence/bugs/23120031_BUG-85_bang_chung_20261208.png)

Ảnh trang issue:

![BUG-85, issue #131](../evidence/issues/23120031_BUG-85_issue_20261208.png)
<!-- /so_lieu:anh_issue -->
