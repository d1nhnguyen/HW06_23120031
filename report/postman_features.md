# Các tính năng Postman dùng trong bài

> Bản nháp do AI soạn, chờ sinh viên duyệt. Ảnh minh chứng do sinh viên chụp và nhúng vào các chỗ để trống ở mục 2.

Collection `postman/collection.json` được sinh bằng `npm run build` (`scripts/build_collection.js`) từ CSV test case và `spec/openapi.yaml`; không sửa tay. Mọi request mang header `X-Student-Id: 23120031`.

## 1. Bảng tính năng

| # | Tính năng | Dùng vào việc gì trong bài | File liên quan | Ảnh minh chứng |
|---|---|---|---|---|
| 1 | Collection và folder | Gom toàn bộ request vào một collection. Mỗi API một folder cha (`API-1 Login`, `API-2 Checkout`, `API-3 Status`); bên trong chia theo lượt sinh test (G1 phân hoạch và giá trị biên, G2 chuyển trạng thái, G3 bảo mật, G4 schema và xử lý lỗi, SV test sinh viên thêm, SV Race chạy lặp). Thư viện assertion đặt ở script cấp folder cha. Thêm hai folder phụ: `00 Smoke` (gọi thử ba endpoint) và `00 Mock` (mock server, monitor) | `postman/collection.json`, `postman/defs/`, `scripts/build_collection.js` | `evidence/postman/23120031_collection_<ngày>.png` |
| 2 | Biến theo bốn phạm vi | **Global** `courseCode` (`postman/globals.json`). **Collection** `studentId` dùng cho header `X-Student-Id`. **Environment** `baseUrl`, tài khoản admin và user (`env_local.json` cho SUT, `env_mock.json` cho mock). **Data** là các trường của từng dòng trong file dữ liệu của `API-1 G1 Domain`. Khi chạy kèm `globals.json`, pre-request cấp collection in một dòng `[biến]` với giá trị của cả bốn phạm vi | `postman/globals.json`, `postman/env_local.json`, `postman/env_mock.json`, `postman/data/api1_login_domain.json`, `postman/defs/base_collection.json` | `evidence/console/23120031_bien_bon_pham_vi_<ngày>.png` |
| 3 | Pre-request script | Cấp collection: gắn `X-Student-Id` cho mọi request và in ra console. Cấp folder: nạp thư viện assertion. Cấp request: dựng body từ dòng dữ liệu, tạo email riêng cho từng test, dựng token giả mạo cho test bảo mật | `postman/defs/base_collection.json`, `postman/lib/checks.js` | đã có: `evidence/console/23120031_smoke_console_headers_20261206.png` |
| 4 | Test script | Mỗi dòng Expected Result của CSV thành một `pm.test`, tên có mã test, bước và mức căn cứ (`[SETUP]`, `[TL]`, `[CC]`, `[SL]`, `[INFO]`). Kiểm mã trạng thái, header, body, schema (ajv với schema trích từ `spec/openapi.yaml`) và trạng thái đọc lại qua API khác | `postman/lib/checks.js`, `postman/defs/assertion_rules.js`, `postman/schemas/schemas.json` | đã có: `evidence/newman/23120031_api1_login_newman_20261207.png`, `…api2_checkout…`, `…api3_status…` |
| 5 | Collection Runner với data file | Folder `API-1 G1 Domain` chạy một request với file dữ liệu 40 dòng; mỗi dòng là một test (TC-LOGIN-001 → 040). Trong Postman chạy bằng Collection Runner, ngoài máy bằng Newman `-d`. Các folder SV Race chạy lặp bằng `-n` | `postman/data/api1_login_domain.json`, `scripts/run_api1.sh` | đã có (Runner chạy `00 Smoke`): `evidence/postman/23120031_smoke_runner_20261206.png`; cần chụp thêm: `evidence/postman/23120031_runner_data_file_<ngày>.png` |
| 6 | Mock server | Tạo mock từ folder `00 Mock`. Mỗi request có hai example response (thành công, lỗi) lấy từ `examples.mock` trong `spec/openapi.yaml`; header `x-mock-response-code` chọn example lỗi. Dùng để có một endpoint công khai cho monitor và để kiểm hợp đồng (mã trạng thái, schema) khi không bật SUT. Kiểm ở máy bằng mock cục bộ: `npm run mock:local` rồi `npm run test:mock:local` | `postman/collection.json` (folder `00 Mock`), `scripts/build_mock.js`, `postman/env_mock.json`, `scripts/mock_cuc_bo.js` | `evidence/postman/23120031_mock_server_<ngày>.png` |
| 7 | Monitor | Chạy folder `00 Mock` theo lịch với environment `env_mock.json` (`baseUrl` là địa chỉ mock); báo lỗi khi mã trạng thái hoặc schema không còn khớp đặc tả. Trỏ vào mock, không trỏ vào SUT (mục 3) | `postman/env_mock.json`, `postman/globals.json` | `evidence/postman/23120031_monitor_<ngày>.png` |

Ngoài bảy tính năng trên, bài dùng Newman (kèm reporter `htmlextra`) để chạy collection từ dòng lệnh và trong GitHub Actions (`.github/workflows/api-tests.yml`).

## 2. Ảnh minh chứng

### 2.1 Collection và folder

<!-- nhúng ảnh: ../evidence/postman/23120031_collection_<ngày>.png -->

### 2.2 Biến theo bốn phạm vi

<!-- nhúng ảnh: ../evidence/console/23120031_bien_bon_pham_vi_<ngày>.png -->

### 2.3 Pre-request script

<!-- nhúng ảnh: ../evidence/console/23120031_smoke_console_headers_20261206.png -->

### 2.4 Test script

<!-- nhúng ảnh: ../evidence/newman/23120031_api1_login_newman_20261207.png -->

### 2.5 Collection Runner với data file

<!-- nhúng ảnh: ../evidence/postman/23120031_runner_data_file_<ngày>.png -->

### 2.6 Mock server

<!-- nhúng ảnh: ../evidence/postman/23120031_mock_server_<ngày>.png -->

### 2.7 Monitor

<!-- nhúng ảnh: ../evidence/postman/23120031_monitor_<ngày>.png -->

## 3. Vì sao monitor trỏ vào mock, không trỏ vào SUT

- **Monitor chạy trên máy chủ của Postman, không gọi được `localhost`.** SUT chỉ chạy ở máy sinh viên (`http://localhost:3000`) và trong máy ảo tạm thời của GitHub Actions. Không có bản triển khai công khai nào của SUT.
- **Mở SUT ra Internet để monitor gọi là không an toàn.** Bài đã báo các lỗi nghiêm trọng còn mở: tài khoản thường gọi được API Admin (#130), SQL injection đọc được mật khẩu (#117), API sản phẩm không cần token (#118).
- **Chạy test thật theo lịch làm bẩn dữ liệu.** Mỗi lượt tạo tài khoản và đơn hàng, làm khóa tài khoản qua các lần đăng nhập sai. SUT chỉ về dữ liệu gốc khi khởi động lại, nên các lượt sau không còn chạy trên cùng tiền điều kiện.
- **Kết quả trên SUT đã biết trước là đỏ.** 168 test fail vì bug đã có issue. Monitor trên SUT sẽ báo lỗi ở mọi lượt, không phân biệt được lỗi mới với lỗi cũ. Việc chạy lại test thật và so với danh sách lỗi đã biết do CI đảm nhận (`scripts/cong_ci.js`, `postman/data/known_bugs.json`).
- **Mock cho một endpoint công khai, ổn định.** Monitor trên mock minh họa đúng phần tính năng (lịch chạy, environment, thông báo khi fail), và kiểm rằng hợp đồng mô tả trong `spec/openapi.yaml` vẫn nhất quán với test script.

## 4. Cách chạy lại

```bash
npm run build                 # sinh lại collection, gồm folder 00 Mock
npm run mock:local            # mock cục bộ ở cổng 4010 (một terminal khác)
npm run test:mock:local       # chạy 00 Mock bằng Newman trên mock cục bộ, kèm globals.json
npm run test:mock             # chạy 00 Mock trên Postman mock (điền baseUrl trong env_mock.json trước)
```
