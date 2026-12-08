# Báo cáo HW06 – API Testing

| Mục | Nội dung |
|---|---|
| Sinh viên | MSSV 23120031 |
| Repo bài làm | https://github.com/d1nhnguyen/HW06_23120031 |
| SUT | Backend REST của EShop, [ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut) commit `85af3ba`, chạy ở `http://localhost:3000`; issue báo trên bản fork [d1nhnguyen/eshop-sut](https://github.com/d1nhnguyen/eshop-sut/issues) |
| Công cụ | Postman 12 (thiết kế, Console, mock, monitor), Newman 6 + `newman-reporter-htmlextra` (chạy chính thức), GitHub Actions (CI) |
| AI | Claude Code; ai làm gì ở từng bước: [AI_Audit_Report](../ai/AI_Audit_Report.md) |

Mọi số liệu trong báo cáo nằm giữa dấu `<!-- so_lieu:… -->` (không hiện khi xem) và được điền bằng `python3 scripts/so_lieu.py` từ CSV test case, file JSON của Newman, `postman/data/known_bugs.json` và `bugs/00_danh_sach.md`. Chạy `python3 scripts/so_lieu.py --kiem` để kiểm số liệu còn khớp với các file nguồn.

## 1. Phạm vi và SUT

Bài chọn bộ 1 của bảng phân công nhóm, ba API thuộc ba pool:

| # | Endpoint | Yêu cầu | Vì sao đáng test |
|---|---|---|---|
| API-1 | `POST /api/login` | FR-02 | Cấp token cho mọi API khác; có bộ đếm sai và khóa tài khoản 30 giây (trạng thái) |
| API-2 | `POST /api/checkout` | FR-08 | Tạo đơn từ giỏ; tổng tiền phải do backend tính, giỏ phải được xóa |
| API-3 | `PUT /api/admin/orders/:id/status` | FR-18, FR-10 | API của Admin; máy trạng thái đơn hàng `pending → confirmed → shipping → delivered`, nhánh `canceled` |

Cách chạy SUT: `scripts/sut.sh reset` bật backend và nạp lại dữ liệu seed. Mỗi API chạy sau đúng một lần reset (`npm run test:api1`, `test:api2`, `test:api3`). Mọi request, kể cả request phụ gửi bằng `pm.sendRequest`, mang header `X-Student-Id: 23120031` do pre-request script cấp collection gắn vào.

Phiên thực thi (phiên AI sinh và hiện thực test) không đọc mã nguồn backend: kết quả mong đợi chỉ lấy từ `spec/api_specification.md` (bản sao từ SUT) và `README.md` của SUT. Phiên lập kế hoạch có đọc mã nguồn để soát kết quả; xem mục "Khai báo trung thực" của [AI_Audit_Report](../ai/AI_Audit_Report.md).

## 2. Bảng oracle và mức căn cứ

Tài liệu của SUT không nói mã lỗi, body lỗi, kiểu dữ liệu, cách xử lý giỏ trống, thứ tự kiểm tra… Trước khi sinh test, các điểm thiếu, mơ hồ và mâu thuẫn được liệt kê và chốt thành quyết định trong [`spec/00_oracle.md`](../spec/00_oracle.md) (mục 5). Mỗi quyết định ghi mức căn cứ:

| Mức | Nghĩa | Khi assertion fail |
|---|---|---|
| **Tài liệu** `[TL]` | `SPEC` hoặc `SRS` viết ra, hoặc hệ quả trực tiếp | Failed, log bug, dẫn số dòng |
| **Chuẩn chung** `[CC]` | Tài liệu SUT không nói, nhưng slide API Testing, RFC hoặc OWASP API Top 10 quy định | Failed, log bug, dẫn chuẩn |
| **Suy luận** `[SL]` | Oracle tự đặt để test có kết quả mong đợi | "Passed, có đề xuất": không log bug, ghi thành đề xuất cải thiện |
| `[SETUP]` | Điều kiện dựng dữ liệu | Blocked: test không đủ điều kiện để kết luận |

Quy tắc này được cài trong `scripts/ket_qua.js` và dùng chung cho bảng tổng hợp (`scripts/tong_hop.js`) lẫn cổng CI (`scripts/cong_ci.js`).

Số quyết định theo nhóm và mức (một quyết định có thể có nhiều phần ở các mức khác nhau):

<!-- so_lieu:oracle -->
| Nhóm | Quyết định | Có phần Tài liệu | Có phần Chuẩn chung | Có phần Suy luận | Chỉ Suy luận | Không áp dụng |
|---|---|---|---|---|---|---|
| Chung (C) | 13 | 4 | 9 | 9 | 1 | 1 |
| API-1 Login (L) | 19 | 11 | 4 | 11 | 5 | 0 |
| API-2 Checkout (K) | 17 | 6 | 8 | 9 | 3 | 1 |
| API-3 Status (S) | 17 | 11 | 7 | 5 | 1 | 1 |
| **Tổng** | **66** | **32** | **28** | **34** | **10** | **3** |
<!-- /so_lieu:oracle -->

Assertion theo mức trong lần chạy chính thức (tổng / số fail, đọc từ tên assertion trong file JSON của Newman; test chạy lặp tính mọi lần lặp):

<!-- so_lieu:muc_assertion -->
| API | [SETUP] | [TL] | [CC] | [SL] | [INFO] | Cộng |
|---|---|---|---|---|---|---|
| API-1 | 166 / 0 | 161 / 11 | 380 / 54 | 78 / 54 | 2 / 0 | 787 / 119 |
| API-2 | 1342 / 0 | 242 / 94 | 454 / 106 | 100 / 48 | 0 / 0 | 2138 / 248 |
| API-3 | 1936 / 0 | 178 / 23 | 270 / 45 | 78 / 12 | 4 / 0 | 2466 / 80 |
| **Tổng** | **3444 / 0** | **581 / 128** | **1104 / 205** | **256 / 114** | **6 / 0** | **5391 / 447** |
<!-- /so_lieu:muc_assertion -->

Không assertion `[SETUP]` nào fail, nên không có test Blocked. `spec/openapi.yaml` (OpenAPI 3.0, Spectral lint sạch) được đồng bộ với bảng oracle sau mỗi lần sửa quyết định; bản đầu của AI và kết quả audit nằm ở `spec/raw/openapi_v1.yaml` và [`spec/openapi_audit.md`](../spec/openapi_audit.md).

## 3. Quy trình chung cho mỗi API

| Bước | Làm gì | Sản phẩm |
|---|---|---|
| Generate | Bốn lượt, mỗi lượt một kỹ thuật: G1 phân hoạch tương đương và giá trị biên, G2 chuyển trạng thái, G3 bảo mật (SEC-01 → SEC-07, OWASP API Top 10), G4 schema và xử lý lỗi. Mỗi lượt hai bước: AI lập bảng lớp / ma trận / điểm kiểm rồi dừng; sinh viên duyệt kèm quyết định; AI viết test. Bản thô commit nguyên văn trước khi sửa. Bốn lượt được gộp thành một CSV 19 cột, loại test trùng | `testcases/raw/*_G{1..4}_v1.md`, `testcases/apiN_*_gop.md`, `testcases/apiN_*.csv` |
| Audit | Soát chéo từng test theo danh sách lỗi (oracle sai mức, `[SETUP]` dựa vào mã Suy luận, assertion "nếu… thì…", tiền điều kiện thừa, request Postman gửi khác mô tả…). Nhãn VALID / INVALID / INCOMPLETE, bản sửa áp thẳng vào CSV | Cột "Nhãn audit", "Lý do audit"; `testcases/audit/apiN_*_audit.md` |
| Extend | Sinh viên thêm 5 test vào cuối CSV (Người thêm = SV), cột Remarks ghi vì sao AI sót; AI chỉ hoàn thiện định dạng | 5 dòng SV mỗi API; quyết định oracle mới nếu cần |
| Execute | `scripts/build_collection.js` dựng `postman/collection.json` từ CSV: mỗi test một folder, mỗi bước một request, mỗi dòng Expected Result thành một assertion tên `TC-ID Bn [MỨC] nội dung` (luật đổi câu ở `postman/defs/assertion_rules.js`). Sinh viên chạy lần chính thức bằng Newman, `scripts/tong_hop.js` xếp trạng thái | `reports/apiN_*.html`, `.json`, `reports/apiN_tong_hop.md`; ảnh terminal và Postman Console |
| Bugs | Chỉ assertion `[TL]`/`[CC]` fail thành bug. Đối chiếu trùng với toàn bộ issue đã có trên `d1nhnguyen/eshop-sut`, soạn nháp, tạo issue sau khi sinh viên duyệt | [`bugs/00_danh_sach.md`](../bugs/00_danh_sach.md), `bugs/issues/BUG-NN.md`, [bugs/README.md](../bugs/README.md) |

Số test AI sinh qua bốn lượt và sau khi loại trùng:

<!-- so_lieu:generate -->
| API | G1 | G2 | G3 | G4 | Bản thô | Loại vì trùng | Còn lại |
|---|---|---|---|---|---|---|---|
| API-1 | 43 | 21 | 30 | 22 | 116 | 3 | 113 |
| API-2 | 49 | 14 | 23 | 11 | 97 | 3 | 94 |
| API-3 | 39 | 30 | 18 | 20 | 107 | 5 | 102 |
<!-- /so_lieu:generate -->

Nhãn audit của test do AI sinh:

<!-- so_lieu:audit -->
| API | VALID | INCOMPLETE | INVALID | Test của AI |
|---|---|---|---|---|
| API-1 | 86 | 17 | 10 | 113 |
| API-2 | 88 | 6 | 0 | 94 |
| API-3 | 85 | 17 | 0 | 102 |
| **Tổng** | **259** | **40** | **10** | **309** |
<!-- /so_lieu:audit -->

Toàn bộ test case, kèm kết quả và bug, ở [`report/23120031_HW06_testcases.xlsx`](23120031_HW06_testcases.xlsx) (sinh bằng `scripts/xuat_excel.py`; sheet Summary có số liệu theo lượt).

## 4. API-1 `POST /api/login`

### Generate

AI sinh <!--n:api1_ai_tho-->116<!--/n--> test thô qua bốn lượt; gộp còn <!--n:api1_ai-->113<!--/n--> sau khi loại <!--n:api1_loai_trung-->3<!--/n--> test trùng (bảng trong [`testcases/api1_login_gop.md`](../testcases/api1_login_gop.md)). G2 mô hình hóa trạng thái của một tài khoản: bộ đếm sai, khóa, hết khóa. Mọi test làm thay đổi bộ đếm dùng tài khoản đăng ký riêng trong chính test, không đụng tài khoản seed.

### Audit

Nhãn audit: <!--n:api1_invalid-->10<!--/n--> INVALID, <!--n:api1_incomplete-->17<!--/n--> INCOMPLETE, <!--n:api1_valid-->86<!--/n--> VALID ([`testcases/audit/api1_login_audit.md`](../testcases/audit/api1_login_audit.md)). Phát hiện chính:

- Toàn bộ test INVALID là test G2 dùng mã khóa cụ thể (mức Suy luận) làm điều kiện `[SETUP]` của lần sai thứ ba, trái ràng buộc đã giao cho AI ở chính lượt đó. Nếu SUT khóa đúng nhưng trả mã khác, các test này sẽ Blocked oan. Sửa: `[SETUP]` chỉ đòi "bị từ chối".
- Tiền điều kiện thừa (đăng ký tài khoản mà request không dùng tới), assertion có điều kiện ("nếu `200` thì…" pass mà không kiểm gì), và test body rỗng không ghi cách tắt header `Content-Type` mà Postman tự thêm.

### Extend

Thêm <!--n:api1_sv-->5<!--/n--> test của sinh viên và hai quyết định oracle mới, C-13 (header `X-Powered-By`) và L-19 (biến thể hoa/thường của email có cộng vào cùng bộ đếm):

<!-- so_lieu:extend_api1 -->
| Test | Tiêu đề | Kết quả | Bug/Issue |
|---|---|---|---|
| TC-LOGIN-114 | Kiểm tra đăng nhập sai 3 lần bằng các biến thể hoa/thường của cùng một email vẫn kích hoạt khóa tài khoản | Passed, có đề xuất | — |
| TC-LOGIN-115 | Kiểm tra đăng nhập bị từ chối khi ghép email của tài khoản A với mật khẩu đúng của tài khoản B | Passed | — |
| TC-LOGIN-116 | Kiểm tra tài khoản vẫn bị khóa khi gửi 3 request đăng nhập sai đồng thời thay vì tuần tự | Failed | BUG-78 (#124) |
| TC-LOGIN-117 | Kiểm tra JWT token đã cấp trước khi tài khoản bị khóa có bị từ chối khi gọi API xác thực trong lúc khóa không | Passed, có đề xuất | — |
| TC-LOGIN-118 | Kiểm tra response của `POST /api/login` không trả về header `X-Powered-By` làm lộ công nghệ server | Passed, có đề xuất | — |
<!-- /so_lieu:extend_api1 -->

TC-LOGIN-116 gửi ba request đăng nhập sai đồng thời rồi đăng nhập đúng. Ở lần chạy chính thức có <!--n:lap_116_api1-->1/5<!--/n--> lần lặp Failed; khảo sát riêng ở [`reports/api1_race_khao_sat.md`](../reports/api1_race_khao_sat.md). Đây là bug do test của sinh viên tìm ra (BUG-78).

### Execute

`npm run test:api1`: một lần reset, chạy các folder G1 (data-driven với `postman/data/api1_login_domain.json`), G2, G2 Slow (chờ mốc 28 và 32 giây), G3, G4, SV, Race; rồi tổng hợp vào [`reports/api1_tong_hop.md`](../reports/api1_tong_hop.md).

<!-- so_lieu:execute_api1 -->
| Lượt | Số test | Passed | Passed, có đề xuất | Failed | Blocked |
|---|---|---|---|---|---|
| G1 phân hoạch, giá trị biên | 40 | 16 | 10 | 14 | 0 |
| G2 chuyển trạng thái | 21 | 3 | 7 | 11 | 0 |
| G3 bảo mật | 30 | 19 | 10 | 1 | 0 |
| G4 schema, xử lý lỗi | 22 | 4 | 1 | 17 | 0 |
| SV sinh viên thêm | 5 | 1 | 3 | 1 | 0 |
| **Tổng** | **118** | **43** | **31** | **44** | **0** |

Newman (7 file JSON): 343 request (kể cả request phụ của `pm.sendRequest`), 787 assertion, 119 assertion fail.
<!-- /so_lieu:execute_api1 -->

![Terminal: kết quả Newman lần chạy chính thức API-1](../evidence/newman/23120031_api1_login_newman_20261207.png)

![Postman Console: request của API-1 mang X-Student-Id: 23120031](../evidence/console/23120031_api1_login_console_20261207.png)

### Bugs

Bug mới BUG-74 → BUG-78; gặp lại #33 (bộ đếm tăng 2 mỗi lần sai), #34/#94 (khóa 180 giây), #116 (response chứa `password`). Chi tiết ở mục API-1 của [`bugs/00_danh_sach.md`](../bugs/00_danh_sach.md), kể cả các đề xuất cải thiện từ assertion `[SL]`.

### Commit

<!-- so_lieu:commit_api1 -->
| Bước | Commit |
|---|---|
| Generate | `3bb417e` [API-1][generate] G1 phân hoạch tương đương và giá trị biên cho email, password: 44 lớp, 43 test case (output thô của AI)<br>`8d4e132` [API-1][generate] G2: chuyển trạng thái của bộ đếm sai và khóa tài khoản (21 TC, bản thô của AI)<br>`102f904` [API-1][generate] G3: bảo mật theo SEC-01 → SEC-07 và OWASP API Top 10 (30 TC, bản thô của AI)<br>`a1b94f1` [API-1][generate] G4: schema và xử lý lỗi (22 TC); gộp G1–G4 thành 113 TC, loại 3 test trùng (bản thô của AI, chưa audit) |
| Audit | `12af999` [API-1][audit] Sửa 27 test INVALID/INCOMPLETE, gán nhãn cho đủ 113 test và ghi tóm tắt audit<br>`7ab997a` [API-1][audit] Chỉnh lý do audit cho 001–003, 068, 070 cho khớp nội dung từng test |
| Extend | `d18b768` [API-1][extend] Thêm 5 test do sinh viên bổ sung (TC-LOGIN-114 → 118) và hai quyết định oracle C-13, L-19<br>`47e14cb` [API-1][extend] TC-LOGIN-114: thêm L-19 vào cột Nguồn oracle |
| Execute | `3af53a1` [API-1][execute] Hiện thực TC-LOGIN-001 → 040 (G1) thành một request data-driven<br>`096bde6` [API-1][execute] Hiện thực TC-LOGIN-041 → 118, lệnh chạy theo folder và tổng hợp 118 test<br>`3fcc7cc` [API-1][execute] Kết quả chạy chính thức API-1: 118 TC (43 Passed, 31 Passed có đề xuất, 44 Failed)<br>`3ff0c91` [API-1][execute] Khảo sát TC-LOGIN-116: 3 lượt × 20 lần lặp |
| Bugs | `8d1c11f` [bugs] Danh sách bug và nháp issue của API-1<br>`37419ea` [bugs] Tạo 12 issue BUG-74 → 85 và ảnh chụp |
<!-- /so_lieu:commit_api1 -->

## 5. API-2 `POST /api/checkout`

### Generate

AI sinh <!--n:api2_ai_tho-->97<!--/n--> test thô; gộp còn <!--n:api2_ai-->94<!--/n--> sau khi loại <!--n:api2_loai_trung-->3<!--/n--> test trùng ([`testcases/api2_checkout_gop.md`](../testcases/api2_checkout_gop.md)). Trong lúc sinh, bảng oracle được tách thêm K-14 (cô lập giữa các tài khoản) và K-15 (tổng tiền không phụ thuộc giá do client gửi) lên mức Chuẩn chung, và C-06 (sai method không được thực hiện nghiệp vụ) lên mức Tài liệu. Kiểm chứng "giỏ đã xóa" và "tổng do backend tính" bằng cách đọc lại qua `GET /api/cart` và `GET /api/orders/my-orders`.

### Audit

Nhãn audit: <!--n:api2_incomplete-->6<!--/n--> INCOMPLETE, <!--n:api2_valid-->88<!--/n--> VALID ([`testcases/audit/api2_checkout_audit.md`](../testcases/audit/api2_checkout_audit.md)). Phát hiện chính: lỗi cô lập giỏ giữa hai tài khoản còn ở mức `[SL]` sau khi K-14 đã nâng lên Chuẩn chung; một test đổi hai biến cùng lúc (giá giả ở giỏ và `total_amount`); mức căn cứ của sai `Content-Type` lệch với API-1.

Commit `39c7007` (bản thô G4 và bản gộp) lẫn 5 dòng test của sinh viên đã có sẵn trong file; lịch sử được giữ nguyên, ghi chú ở đầu file audit.

### Extend

Thêm <!--n:api2_sv-->5<!--/n--> test của sinh viên và quyết định K-17 (token của tài khoản đã bị Admin xóa):

<!-- so_lieu:extend_api2 -->
| Test | Tiêu đề | Kết quả | Bug/Issue |
|---|---|---|---|
| TC-CHECKOUT-095 | Kiểm tra chỉ tạo tối đa một đơn hàng khi gửi 3 request `POST /api/checkout` đồng thời trên cùng một giỏ hàng | Failed | #4, #5, #6 |
| TC-CHECKOUT-096 | Kiểm tra `POST /api/checkout` bị từ chối khi dùng JWT token của tài khoản đã bị Admin xóa | Failed | BUG-82 (#128) |
| TC-CHECKOUT-097 | Kiểm tra tài khoản vẫn đặt được đơn hàng mới sau khi đơn trước đó đã chuyển sang trạng thái kết thúc `canceled` | Failed | #4, #5, #6 |
| TC-CHECKOUT-098 | Kiểm tra đơn hàng vừa tạo qua `POST /api/checkout` không đọc được bằng `GET /api/orders/:id` khi thiếu token hoặc dùng token của người dùng khác | Failed | BUG-83 (#129) |
| TC-CHECKOUT-099 | Kiểm tra response của `POST /api/checkout` không trả về header `X-Powered-By` làm lộ công nghệ server | Passed, có đề xuất | — |
<!-- /so_lieu:extend_api2 -->

TC-CHECKOUT-095 (ba checkout đồng thời trên một giỏ) chạy lặp: <!--n:lap_095_api2-->20/20<!--/n--> lần lặp Failed vì tạo nhiều đơn. Theo [`reports/api2_phan_tich.md`](../reports/api2_phan_tich.md), gửi lần lượt cũng tạo thêm đơn, nên đây là hệ quả của #4 (giỏ không được xóa), không phải bug riêng về xử lý đồng thời. Khảo sát thêm ba lượt lặp ở [`reports/api2_race_tong_hop.md`](../reports/api2_race_tong_hop.md).

### Execute

`npm run test:api2`, tổng hợp ở [`reports/api2_tong_hop.md`](../reports/api2_tong_hop.md); nhóm hiện tượng của các test Failed ở [`reports/api2_phan_tich.md`](../reports/api2_phan_tich.md).

<!-- so_lieu:execute_api2 -->
| Lượt | Số test | Passed | Passed, có đề xuất | Failed | Blocked |
|---|---|---|---|---|---|
| G1 phân hoạch, giá trị biên | 46 | 2 | 0 | 44 | 0 |
| G2 chuyển trạng thái | 14 | 0 | 0 | 14 | 0 |
| G3 bảo mật | 23 | 0 | 0 | 23 | 0 |
| G4 schema, xử lý lỗi | 11 | 1 | 0 | 10 | 0 |
| SV sinh viên thêm | 5 | 0 | 1 | 4 | 0 |
| **Tổng** | **99** | **3** | **1** | **95** | **0** |

Newman (7 file JSON): 1065 request (kể cả request phụ của `pm.sendRequest`), 2138 assertion, 248 assertion fail.
<!-- /so_lieu:execute_api2 -->

Gần như mọi test tạo đơn thành công đều Failed vì hai issue đã có: giỏ không được xóa sau checkout (#4) và đơn lưu `total_amount` do client gửi (#5, #6). Bảng "Test fail chỉ vì…" trong file phân tích tách những test chỉ fail vì hai hiện tượng này khỏi các test có hiện tượng khác.

![Terminal: kết quả Newman lần chạy chính thức API-2](../evidence/newman/23120031_api2_checkout_newman_20261208.png)

![Postman Console: request của API-2 mang X-Student-Id: 23120031](../evidence/console/23120031_api2_checkout_console_20261208.png)

### Bugs

Bug mới BUG-79 → BUG-83; gặp lại #4, #5, #6, #48, và BUG-75, BUG-76, BUG-77 của API-1. BUG-83 thuộc `GET /api/orders/:id` (FR-11): test 098 dùng checkout để dựng đơn rồi kiểm quyền đọc đơn đó. Chi tiết ở mục API-2 của [`bugs/00_danh_sach.md`](../bugs/00_danh_sach.md).

### Commit

<!-- so_lieu:commit_api2 -->
| Bước | Commit |
|---|---|
| Generate | `5badfd7` [API-2][generate] G1: phân hoạch tương đương và giá trị biên cho total_amount, shipping_address, Authorization (49 TC, bản thô của AI)<br>`d628c27` [API-2][generate] G2: chuyển trạng thái của giỏ hàng và tập đơn hàng (14 TC, bản thô của AI)<br>`0edbd57` [API-2][generate] G3: bảo mật theo SEC-01 → SEC-07 và OWASP API Top 10 (23 TC, bản thô của AI)<br>`39c7007` [API-2][generate] G4: schema và xử lý lỗi (11 TC); gộp G1–G4 thành 94 TC, loại 3 test trùng (bản thô của AI, chưa audit) |
| Audit | `93ba6a7` [API-2][audit] Audit 94 TC: 6 INCOMPLETE đã sửa, 88 VALID |
| Extend | `7709488` [API-2][extend] Hoàn thiện 5 test do sinh viên bổ sung (TC-CHECKOUT-095 → 099) và quyết định oracle K-17<br>`ca8055b` [API-2][extend] 096: tách phần body lỗi lên [CC]<br>`f6f5701` [API-2][extend] 095–097: ghi vào CSV những gì collection đang dùng |
| Execute | `bb8ebcd` [API-2][execute] Hiện thực TC-CHECKOUT-001 → 099<br>`179b122` [API-2][execute] Kết quả chạy chính thức<br>`1aeeb9a` [API-2][execute] Tách bảng phân tích nhóm hiện tượng ra file riêng |
| Bugs | `5a59b65` [bugs] Danh sách bug và nháp issue của API-2 (BUG-79 → BUG-83)<br>`37419ea` [bugs] Tạo 12 issue BUG-74 → 85 và ảnh chụp |
<!-- /so_lieu:commit_api2 -->

## 6. API-3 `PUT /api/admin/orders/:id/status`

### Generate

AI sinh <!--n:api3_ai_tho-->107<!--/n--> test thô; gộp còn <!--n:api3_ai-->102<!--/n--> sau khi loại <!--n:api3_loai_trung-->5<!--/n--> test G1 trùng với test G4 ([`testcases/api3_status_gop.md`](../testcases/api3_status_gop.md)). G2 lập ma trận 5 × 5 (trạng thái hiện tại × giá trị `status` gửi lên) theo sơ đồ FR-10; mỗi phép chuyển bị từ chối được đọc lại qua `GET /api/orders/my-orders` bằng token của chủ đơn (S-16) để chắc trạng thái giữ nguyên.

### Audit

Nhãn audit: <!--n:api3_incomplete-->17<!--/n--> INCOMPLETE, <!--n:api3_valid-->85<!--/n--> VALID ([`testcases/audit/api3_status_audit.md`](../testcases/audit/api3_status_audit.md)). Phát hiện chính: tiền điều kiện đăng nhập admin thừa ở các test kiểm token sai; một biến dùng cho hai thứ (mã tài khoản và mã đơn); body kiểu Text của Postman tự sinh `Content-Type: text/plain` khác với header test khai báo. Các test này được thêm `[SETUP]` kiểm request thực gửi đi; kết quả đối chiếu với log của Newman ở [`reports/api3_kiem_request.md`](../reports/api3_kiem_request.md).

### Extend

Thêm <!--n:api3_sv-->5<!--/n--> test của sinh viên và quyết định S-17 (đơn do admin đặt, đơn của tài khoản đã bị xóa):

<!-- so_lieu:extend_api3 -->
| Test | Tiêu đề | Kết quả | Bug/Issue |
|---|---|---|---|
| TC-STATUS-103 | Kiểm tra tính nhất quán khi hai request của Admin đồng thời đổi cùng một đơn `confirmed` sang `shipping` và `canceled` | Failed | BUG-85 (#131) |
| TC-STATUS-104 | Kiểm tra Admin bị từ chối chuyển đơn sang `confirmed` sau khi User đã hủy đơn `pending` qua `PUT /api/orders/:id/cancel` | Passed | — |
| TC-STATUS-105 | Kiểm tra `PUT /api/admin/orders/:id/status` xử lý ổn định khi cập nhật đơn của tài khoản đã bị Admin xóa | Passed | — |
| TC-STATUS-106 | Kiểm tra trạng thái đơn sau khi Admin cập nhật khớp hoàn toàn giữa `GET /api/admin/orders` và `GET /api/orders/my-orders` | Passed | — |
| TC-STATUS-107 | Kiểm tra User đọc `GET /api/orders/:id` thấy đúng trạng thái mới nhất và các trường dữ liệu đơn không bị thay đổi sau nhiều lần Admin chuyển trạng thái | Passed | — |
<!-- /so_lieu:extend_api3 -->

TC-STATUS-103 gửi đồng thời hai yêu cầu đổi cùng một đơn `confirmed` sang `shipping` và `canceled`, chạy lặp: <!--n:lap_103_api3-->13/20<!--/n--> lần lặp Failed vì cả hai cùng được nhận. Gửi lần lượt thì request thứ hai bị từ chối đúng (G2), nên đây là lỗi xử lý đồng thời (BUG-85).

### Execute

`npm run test:api3`, tổng hợp ở [`reports/api3_tong_hop.md`](../reports/api3_tong_hop.md); nhóm hiện tượng ở [`reports/api3_phan_tich.md`](../reports/api3_phan_tich.md).

<!-- so_lieu:execute_api3 -->
| Lượt | Số test | Passed | Passed, có đề xuất | Failed | Blocked |
|---|---|---|---|---|---|
| G1 phân hoạch, giá trị biên | 34 | 27 | 0 | 7 | 0 |
| G2 chuyển trạng thái | 30 | 28 | 0 | 2 | 0 |
| G3 bảo mật | 18 | 8 | 3 | 7 | 0 |
| G4 schema, xử lý lỗi | 20 | 8 | 0 | 12 | 0 |
| SV sinh viên thêm | 5 | 4 | 0 | 1 | 0 |
| **Tổng** | **107** | **75** | **3** | **29** | **0** |

Newman (6 file JSON): 1326 request (kể cả request phụ của `pm.sendRequest`), 2466 assertion, 80 assertion fail.
<!-- /so_lieu:execute_api3 -->

![Terminal: kết quả Newman lần chạy chính thức API-3](../evidence/newman/23120031_api3_status_newman_20261208.png)

![Postman Console: request của API-3 mang X-Student-Id: 23120031](../evidence/console/23120031_api3_status_console_20261208.png)

### Bugs

Bug mới BUG-84 (token `role: user` đổi được trạng thái đơn của bất kỳ ai) và BUG-85; gặp lại #30 (đơn đã hủy chuyển được sang "Đã giao") và BUG-75, 76, 77, 79, 81 của hai API trước. Chi tiết ở mục API-3 của [`bugs/00_danh_sach.md`](../bugs/00_danh_sach.md).

### Commit

<!-- so_lieu:commit_api3 -->
| Bước | Commit |
|---|---|
| Generate | `d431adb` [API-3][generate] G1: phân hoạch tương đương và giá trị biên (bản thô)<br>`e98813e` [API-3][generate] G2: chuyển trạng thái (bản thô)<br>`7e70c02` [API-3][generate] G2: sửa số bước trong ghi chú thiết kế<br>`210332c` [API-3][generate] G3: bảo mật (bản thô)<br>`1e9041e` [API-3][generate] G3: ghi J6 vào bảng giới hạn<br>`e209dda` [API-3][generate] G4: schema và xử lý lỗi (bản thô)<br>`ed44c32` [API-3][generate] Gộp bốn lượt thành api3_status.csv |
| Audit | `a062de1` [API-3][audit] Audit 102 TC: 17 INCOMPLETE đã sửa, 85 VALID |
| Extend | `20585de` [API-3][extend] Hoàn thiện 5 test do sinh viên bổ sung (TC-STATUS-103 → 107) và bổ sung S-17<br>`5cb4956` [API-3][extend] TC-STATUS-105: hoàn chỉnh câu ở cột Purpose |
| Execute | `3a0e343` [API-3][execute] Hiện thực TC-STATUS-001 → 107<br>`7f447f4` [API-3][execute] Kết quả chạy chính thức |
| Bugs | `0d21014` [bugs] API-3: nháp BUG-84, BUG-85; bổ sung test API-3 vào BUG-75, 76, 77, 79, 81<br>`37419ea` [bugs] Tạo 12 issue BUG-74 → 85 và ảnh chụp |
<!-- /so_lieu:commit_api3 -->

## 7. Tổng hợp kết quả

<!-- so_lieu:execute_tong -->
| API | Số test | Passed | Passed, có đề xuất | Failed | Blocked | Request | Assertion | Assertion fail |
|---|---|---|---|---|---|---|---|---|
| API-1 | 118 | 43 | 31 | 44 | 0 | 343 | 787 | 119 |
| API-2 | 99 | 3 | 1 | 95 | 0 | 1065 | 2138 | 248 |
| API-3 | 107 | 75 | 3 | 29 | 0 | 1326 | 2466 | 80 |
| **Tổng** | **324** | **121** | **35** | **168** | **0** | **2734** | **5391** | **447** |
<!-- /so_lieu:execute_tong -->

<!-- so_lieu:bug_theo_api -->
| API | Bug mới | Mã | Issue có từ trước gặp lại (qua test Failed) | Bug mới của API khác gặp lại |
|---|---|---|---|---|
| API-1 | 5 | BUG-74, BUG-75, BUG-76, BUG-77, BUG-78 | #33, #34, #94, #116 | — |
| API-2 | 5 | BUG-79, BUG-80, BUG-81, BUG-82, BUG-83 | #4, #5, #6, #48 | BUG-75 (#121), BUG-76 (#122), BUG-77 (#123) |
| API-3 | 2 | BUG-84, BUG-85 | #30 | BUG-75 (#121), BUG-76 (#122), BUG-77 (#123), BUG-79 (#125), BUG-81 (#127) |
<!-- /so_lieu:bug_theo_api -->

Có <!--n:bug_moi-->12<!--/n--> bug mới đã tạo issue trên `d1nhnguyen/eshop-sut`, trong đó <!--n:bug_sv-->4<!--/n--> bug do test của sinh viên tìm ra. Bảng đầy đủ, mức nghiêm trọng và ảnh chụp từng issue ở [bugs/README.md](../bugs/README.md). "Issue có từ trước" là issue đã có trên repo trước HW06 và gắn với ít nhất một test Failed qua [`postman/data/known_bugs.json`](../postman/data/known_bugs.json).

## 8. Tính năng Postman và CI/CD

**Postman** ([report/postman_features.md](postman_features.md)): đủ bảy tính năng của đề.
- Workspace `HW06_23120031`.
- Collection dựng bằng script từ CSV.
- Biến ở bốn phạm vi: global `courseCode`, collection `studentId`, environment `baseUrl`, data file.
- Hai environment: `env_local` trỏ SUT, `env_mock` trỏ mock server.
- Data-driven run bằng Collection Runner với `api1_login_domain.json`.
- Mock server Postman dựng từ example của `spec/openapi.yaml`.
- Monitor chạy folder `00 Mock`.

Báo cáo cũng ghi vì sao monitor trỏ vào mock chứ không trỏ vào SUT (SUT chỉ chạy ở máy), các giới hạn của gói miễn phí, và việc Postman tự chuyển token trong example vào Vault.

**CI/CD** ([ci/README.md](../ci/README.md)): workflow `.github/workflows/api-tests.yml` checkout SUT ở commit `85af3ba`, chạy Newman cho cả ba API, rồi `scripts/cong_ci.js` so test Failed/Blocked với `known_bugs.json` (<!--n:known_bugs-->168<!--/n--> test, mỗi test gắn số issue, sinh bằng script).
- Pipeline xanh khi không có lỗi nào chưa được báo, đỏ khi có test Failed/Blocked mới.
- Không skip assertion, không nới assertion, không retry.
- Ba lần chạy mẫu: xanh, đỏ (bỏ TC-STATUS-086 khỏi danh sách), xanh lại.
- Ba test chạy đồng thời và nhóm G2 Slow của API-1 để ngoài cổng vì kết quả phụ thuộc thời điểm.

## 9. Agent Skill

Thiết kế bộ sinh test ở [`skill-design/`](../skill-design/README.md):
- Sơ đồ luồng `so_do.png`, file gốc `so_do.drawio`, do sinh viên vẽ bằng draw.io.
- `pseudocode.md`: đầu vào, đầu ra, luồng chính, các hàm con, quy tắc bắt buộc. Mỗi quy tắc ứng với một lỗi audit đã gặp thật trong bài.

Skill cài đặt thiết kế này cho Claude Code ở [`.claude/skills/eshop-api-testgen/SKILL.md`](../.claude/skills/eshop-api-testgen/SKILL.md). Skill sinh test theo bốn lượt, có điểm dừng chờ người duyệt và bước tự soát chéo theo danh sách lỗi đã gặp. Nó không gọi SUT và không đọc mã nguồn backend.

## 10. Giới hạn của bài

- **Oracle tự đặt.** <!--n:oracle_sl-->34<!--/n--> trên <!--n:oracle-->66<!--/n--> quyết định có ít nhất một phần là Suy luận. Assertion `[SL]` fail không được báo thành bug, nên một số hành vi đáng ngờ (mã khóa `403`, sai method trả `404` thay vì `405`…) chỉ nằm ở mục đề xuất cải thiện của `bugs/00_danh_sach.md`.
- **Test chạy đồng thời không ổn định.** Kết quả của TC-LOGIN-116 và TC-STATUS-103 thay đổi giữa các lần chạy; số trong báo cáo là của lần chạy chính thức, kèm khảo sát lặp. Hai test này và TC-CHECKOUT-095 không nằm trong cổng CI.
- **Mốc thời gian.** Test khóa tài khoản chỉ đo ở giây 28 và 32 quanh mốc 30 giây; không đo tới 180 giây của #34. Nhóm G2 Slow phụ thuộc độ trễ của máy nên cũng để ngoài CI.
- **API-2 bị hai issue đã có che phủ.** Phần lớn test tạo đơn thành công đều Failed vì #4 và #5. Trạng thái Failed không cho biết test đó còn hiện tượng nào khác; bảng phân tích trong `reports/api2_phan_tich.md` tách riêng phần này.
- **Schema của response thành công ở API-3 rất lỏng.** `UpdateStatusSuccess` chỉ yêu cầu là JSON object (tài liệu không mô tả body), nên test schema cho response thành công gần như không kiểm gì.
- **Một lần chạy chính thức cho mỗi API**, trên một máy, với dữ liệu seed và SUT ở một commit cố định. Không có test hiệu năng hay giới hạn tần suất.
- **Cổng CI "mọi test pass" nghĩa là không có lỗi chưa được báo**, không phải mọi assertion đều đạt; lý do ở mục 5 của [ci/README.md](../ci/README.md).
- **Postman gói miễn phí:** Collection Runner không cho chọn data file (lần chạy theo dữ liệu dùng Newman `-d`), mock viết bằng mã không triển khai được (bài dùng mock tạo từ collection); monitor đã tạm dừng sau lần chạy minh chứng. Chi tiết ở mục 4 của [postman_features.md](postman_features.md).
- **Ranh giới đọc mã nguồn.** Phiên thực thi không đọc mã nguồn backend; ở API-1 nó có đọc phần "những điều đã biết về SUT" trong file kế hoạch. Ảnh hưởng của việc này được khai ở [AI_Audit_Report](../ai/AI_Audit_Report.md).

## 11. Danh mục hồ sơ

| File | Nội dung |
|---|---|
| [README.md](../README.md) | Tổng quan repo, cách chạy, bảng tóm tắt, bảng tự chấm |
| [report/BAO_CAO.md](BAO_CAO.md) | Báo cáo này |
| [report/23120031_HW06_testcases.xlsx](23120031_HW06_testcases.xlsx) | Test case ba API kèm kết quả và bug, sheet Summary |
| [report/postman_features.md](postman_features.md) | Tính năng Postman |
| [ci/README.md](../ci/README.md) | Báo cáo CI/CD |
| [bugs/README.md](../bugs/README.md), [bugs/00_danh_sach.md](../bugs/00_danh_sach.md) | Bug report |
| [ai/AI_Audit_Report.md](../ai/AI_Audit_Report.md), [ai/prompt_log.md](../ai/prompt_log.md), [ai/AI_Critique.md](../ai/AI_Critique.md) | Phần AI |
| [skill-design/](../skill-design/README.md), [.claude/skills/eshop-api-testgen/](../.claude/skills/eshop-api-testgen/SKILL.md) | Thiết kế bộ sinh test và Agent Skill |
| [git_log.txt](../git_log.txt) | `git log --graph --all --stat` |
