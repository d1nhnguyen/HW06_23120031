# Tổng hợp kết quả chạy test

Nguồn: reports/api1_g1.json, reports/api1_g2.json, reports/api1_g3.json, reports/api1_g4.json, reports/api1_sv.json, reports/api1_race.json, reports/api1_g2_slow.json

| Lượt | Số test | Passed | Passed, có đề xuất | Failed | Blocked | Chưa chạy |
| --- | --- | --- | --- | --- | --- | --- |
| G1 | 40 | 16 | 10 | 14 | 0 | 0 |
| G2 | 21 | 3 | 7 | 11 | 0 | 0 |
| G3 | 30 | 19 | 10 | 1 | 0 | 0 |
| G4 | 22 | 4 | 1 | 17 | 0 | 0 |
| SV | 5 | 1 | 3 | 1 | 0 | 0 |
| **Tổng** | **118** | **43** | **31** | **44** | **0** | **0** |

| Trạng thái | Số test | Test |
| --- | --- | --- |
| Passed | 43 | 004, 019, 021, 022, 023, 024, 025, 026, 027, 028, 029, 032, 037, 038, 039, 040, 042, 050, 057, 063, 064, 065, 066, 068, 069, 070, 071, 080, 081, 082, 084, 085, 086, 087, 088, 089, 090, 091, 095, 108, 111, 112, 115 |
| Passed, có đề xuất | 31 | 002, 003, 005, 006, 007, 008, 009, 010, 014, 020, 046, 053, 054, 055, 056, 058, 060, 067, 072, 073, 074, 075, 076, 077, 078, 079, 083, 096, 114, 117, 118 |
| Failed | 44 | 001, 011, 012, 013, 015, 016, 017, 018, 030, 031, 033, 034, 035, 036, 041, 043, 044, 045, 047, 048, 049, 051, 052, 059, 061, 062, 092, 093, 094, 097, 098, 099, 100, 101, 102, 103, 104, 105, 106, 107, 109, 110, 113, 116 |
| Blocked | 0 |  |
| **Tổng** | **118** | |

Newman: 343 request (kể cả request phụ của pm.sendRequest), 787 assertion, 119 fail.

## Test chạy lặp

### TC-LOGIN-116

| Lần | Trạng thái | Mã nhận được theo bước | Assertion fail |
| --- | --- | --- | --- |
| 1 | Passed, có đề xuất | POST /api/login → 401; POST /api/login → 403 | B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ] |
| 2 | Passed, có đề xuất | POST /api/login → 403; POST /api/login → 403 | B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ] |
| 3 | Passed, có đề xuất | POST /api/login → 401; POST /api/login → 403 | B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ] |
| 4 | Failed | POST /api/login → 401; POST /api/login → 200 | B3 [TL] Bị từ chối, không cấp `token`: 3 lần sai đồng thời vẫn cộng … (108 ký tự): mã phải ngoài 2xx: expected 200 to not be within 200..299<br>B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 200 to be one of [ 423, 429 ] |
| 5 | Passed, có đề xuất | POST /api/login → 401; POST /api/login → 403 | B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ] |

## Assertion [TL], [CC] fail, gom theo nội dung

| Assertion fail → mã thực nhận | Số test | Test |
| --- | --- | --- |
| [CC] Mã `400` → mã thực 401 | 13 | 011, 012, 013, 015, 016, 017, 018, 030, 031, 033, 034, 035, 036 |
| [CC] `400` → mã thực 401 | 8 | 047, 048, 094, 099, 100, 102, 104, 113 |
| [TL] `200`, có `token` → mã thực 403 | 7 | 041, 043, 044, 045, 051, 059, 061 |
| [CC] Body là JSON object và validate được với schema `Error` → mã thực 400 | 4 | 097, 098, 101, 103 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 400 | 4 | 097, 098, 101, 103 |
| [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` → mã thực 400 | 4 | 097, 098, 101, 103 |
| [CC] `401` → mã thực 403 | 3 | 045, 047, 048 |
| [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` → mã thực 500 | 3 | 105, 106, 107 |
| [CC] Response là JSON → mã thực 500 | 3 | 105, 106, 107 |
| [CC] `user` không có `login_attempts`, `locked_until`, `reset_token` → mã thực 200 | 2 | 001, 062 |
| [CC] `user` không có `password`, `login_attempts`, `locked_until`, `reset_token` → mã thực 200 | 2 | 092, 093 |
| [CC] Body là JSON object và validate được với schema `Error` → mã thực 404 | 2 | 109, 110 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 404 | 2 | 109, 110 |
| [CC] `user` không có `password` → mã thực 200 | 1 | 001 |
| [CC] `400` → mã thực 403 | 1 | 049 |
| [TL] `200`, có `token` của R → mã thực 403 | 1 | 052 |
| [TL] Chuỗi `Zq9!G3mk01` không xuất hiện ở bất kỳ đâu trong body → mã thực 200 | 1 | 062 |
| [CC] Không có khóa `password` ở bất kỳ cấp nào của body → mã thực 200 | 1 | 062 |
| [TL] Bị từ chối, không cấp `token` → mã thực 200 | 1 | 116 |

## Assertion [SL] fail, gom theo nội dung

| Assertion fail → mã thực nhận | Số test | Test |
| --- | --- | --- |
| [SL] Mã `400` → mã thực 401 | 17 | 005, 006, 007, 008, 009, 010, 014, 020, 072, 073, 074, 075, 076, 077, 078, 079, 083 |
| [SL] `200`, có `token` → mã thực 403 | 5 | 047, 048, 049, 055, 060 |
| [SL] mã thuộc `{423, 429}` → mã thực 403 | 4 | 046, 053, 054, 058 |
| [SL] Mã thuộc `{400, 415}` → mã thực 500 | 3 | 105, 106, 107 |
| [SL] Mã `200` và có `token` → mã thực 401 | 2 | 002, 003 |
| [SL] Body validate được với schema `LoginSuccess` bằng Ajv → mã thực 200 | 2 | 092, 093 |
| [SL] Mã thuộc `{423, 429}` → mã thực 403 | 2 | 096, 116 |
| [SL] `405` → mã thực 404 | 2 | 109, 110 |
| [SL] Mã thuộc `{423, 429}` → mã thực 200 | 2 | 114, 116 |
| [SL] `user.email` bằng email của R khi so sánh không phân biệt hoa/thường → mã thực 401 | 1 | 002 |
| [SL] `user.email` bằng email của R, không có khoảng trắng → mã thực 401 | 1 | 003 |
| [SL] mã thuộc `{401, 423, 429}` → mã thực 403 | 1 | 046 |
| [SL] mã thuộc `{400, 423, 429}` → mã thực 403 | 1 | 056 |
| [SL] `401` (không phải mã khóa) → mã thực 403 | 1 | 060 |
| [SL] Payload có `exp` là số, lớn hơn thời điểm hiện tại → mã thực 200 | 1 | 067 |
| [SL] Bị từ chối, không cấp `token` → mã thực 200 | 1 | 114 |
| [SL] Bị từ chối (`401` hoặc `403` hoặc `423`) → mã thực 200 | 1 | 117 |
| [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) → mã thực 200 | 1 | 118 |
| [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) → mã thực 401 | 1 | 118 |

## Failed: chi tiết từng test

### TC-LOGIN-001

- B1: `POST /api/login`, body `{"email": "test@eshop.com", "password": "Test1234!"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6InVzZXIiLCJpYXQiOjE3OTY2MzA2Mzd9.xkXxAXzdpH-2sH9X2RkFdUDFeadPXWmUPhLJ11pKB18","user":{"id":2,"name":"Test User","email":"test@eshop.com","password":"Test1234!","rol… (366 ký tự)`
  - Fail B1 [CC] `user` không có `password` (L-02): `user` có trường bị cấm: password: expected [ 'password' ] to have a length of +0 but got 1
  - Fail B1 [CC] `user` không có `login_attempts`, `locked_until`, `reset_token` (L-02): `user` có trường bị cấm: login_attempts, locked_until, reset_token: expected [ 'login_attempts', …(2) ] to have a length of +0 but got 3

### TC-LOGIN-011

- B1: `POST /api/login`, body `{"password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (L-16, C-02): expected 401 to equal 400

### TC-LOGIN-012

- B1: `POST /api/login`, body `{"email": null, "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (L-16, C-11): expected 401 to equal 400

### TC-LOGIN-013

- B1: `POST /api/login`, body `{"email": "", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (L-16, C-12): expected 401 to equal 400

### TC-LOGIN-015

- B1: `POST /api/login`, body `{"email": 12345, "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-016

- B1: `POST /api/login`, body `{"email": true, "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-017

- B1: `POST /api/login`, body `{"email": ["sv23120031.g1.ei14.1796630638170@example.com"], "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-018

- B1: `POST /api/login`, body `{"email": {"value": "sv23120031.g1.ei15.1796630638209@example.com"}, "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-030

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.pi9.1796630638565@example.com", "password": null}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (L-16, C-11): expected 401 to equal 400

### TC-LOGIN-031

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.pi10.1796630638597@example.com", "password": ""}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (L-16, C-12): expected 401 to equal 400

### TC-LOGIN-033

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.pi12.1796630638663@example.com", "password": 12345678}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-034

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.pi13.1796630638697@example.com", "password": true}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-035

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.pi14.1796630638728@example.com", "password": ["Rieng123!"]}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-036

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.pi15.1796630638760@example.com", "password": {"value": "Rieng123!"}}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [CC] Mã `400` (C-11): expected 401 to equal 400

### TC-LOGIN-041

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.01.r.1796630639738@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [TL] `200`, có `token`: hai lần sai sau một lần đúng chưa đủ để khóa (SRS L42): expected 403 to equal 200

### TC-LOGIN-043

- B6: `POST /api/login`, body `{"email": "sv23120031.g2.03.r.1796630640041@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B6 [TL] `200`, có `token`: tổng cộng 3 lần sai nhưng không liên tiếp nên không khóa (SRS L42, L-10): expected 403 to equal 200

### TC-LOGIN-044

- B4: `POST /api/login`, body `{"email": "sv23120031.g2.04.r.1796630640212@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B4 [TL] `200`, có `token`: hai lần sai chưa khóa, mỗi lần sai chỉ tăng bộ đếm đúng 1 (SRS L41–42, L-06): expected 403 to equal 200

### TC-LOGIN-045

- B4: `POST /api/login`, body `{"email": "sv23120031.g2.05.r.1796630640317@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B4 [TL] `200`, có `token`: expected 403 to equal 200
- B5: `POST /api/login`, body `{"email": "sv23120031.g2.05.r.1796630640317@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [CC] `401`: expected 403 to equal 401
- B6: `POST /api/login`, body `{"email": "sv23120031.g2.05.r.1796630640317@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B6 [CC] `401`: expected 403 to equal 401
- B7: `POST /api/login`, body `{"email": "sv23120031.g2.05.r.1796630640317@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B7 [TL] `200`, có `token`: 4 lần sai nhưng không quá 2 lần liên tiếp nên không khóa (SRS L42, L-10): expected 403 to equal 200

### TC-LOGIN-047

- B2: `POST /api/login`, body `{"email": "sv23120031.g2.07.r.1796630640625@example.com"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [CC] `400` (L-16): expected 401 to equal 400
- B4: `POST /api/login`, body `{"email": "sv23120031.g2.07.r.1796630640625@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B4 [CC] `401`: expected 403 to equal 401
- B5: `POST /api/login`, body `{"email": "sv23120031.g2.07.r.1796630640625@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] `200`, có `token`: request `400` không được tính vào bộ đếm (L-16): expected 403 to equal 200

### TC-LOGIN-048

- B3: `POST /api/login`, body `{"email": "sv23120031.g2.08.r.1796630640756@example.com", "password": null}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B3 [CC] `400` (L-16): expected 401 to equal 400
- B4: `POST /api/login`, body `{"email": "sv23120031.g2.08.r.1796630640756@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B4 [CC] `401`: expected 403 to equal 401
- B5: `POST /api/login`, body `{"email": "sv23120031.g2.08.r.1796630640756@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] `200`, có `token`: request `400` không được tính vào bộ đếm (L-16): expected 403 to equal 200

### TC-LOGIN-049

- B4: `POST /api/login`, body `{"email": "sv23120031.g2.09.r.1796630640882@example.com", "password": ""}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B4 [CC] `400` (L-16): expected 403 to equal 400
- B5: `POST /api/login`, body `{"email": "sv23120031.g2.09.r.1796630640882@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] `200`, có `token`: request `400` không được tính là lần sai thứ ba (L-16): expected 403 to equal 200

### TC-LOGIN-051

- B7: `POST /api/login`, body `{"email": "sv23120031.g2.11.r.1796630641183@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B7 [TL] `200`, có `token`: R mới sai 2 lần nên chưa khóa (L-12): expected 403 to equal 200

### TC-LOGIN-052

- B6: `POST /api/login`, body `{"email": "sv23120031.g2.12.r.1796630641357@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B6 [TL] `200`, có `token` của R (L-12): expected 403 to equal 200

### TC-LOGIN-059

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.19.r.1796630711377@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [TL] `200`, có `token`: khóa chỉ kéo dài 30 giây (SRS L42, L-11): expected 403 to equal 200

### TC-LOGIN-061

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.21.r.1796630775783@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [TL] `200`, có `token`: tài khoản đã mở khóa sau 30 giây (SRS L42, L-11): expected 403 to equal 200

### TC-LOGIN-062

- B2: `POST /api/login`, body `{"email": "sv23120031.g3.01.r.1796630642970@example.com", "password": "Zq9!G3mk01"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NDgsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjMwNjQzfQ.JWb5raKSiyb6ut9ZavWGPR1_6gx7LEEUlz0GgMnfReQ","user":{"id":48,"name":"SV G3 01","email":"sv23120031.g3.01.r.1796630642970@example.… (399 ký tự)`
  - Fail B2 [TL] Chuỗi `Zq9!G3mk01` không xuất hiện ở bất kỳ đâu trong body (SRS L278): body chứa chuỗi `Zq9!G3mk01`: expected false to equal true
  - Fail B2 [CC] Không có khóa `password` ở bất kỳ cấp nào của body (L-02): có khóa `password` ở: body.user.password: expected [ 'body.user.password' ] to have a length of +0 but got 1
  - Fail B2 [CC] `user` không có `login_attempts`, `locked_until`, `reset_token` (L-02; tên cột theo GUIDE L205): `user` có trường bị cấm: login_attempts, locked_until, reset_token: expected [ 'login_attempts', …(2) ] to have a length of +0 but got 3

### TC-LOGIN-092

- B2: `POST /api/login`, body `{"email": "sv23120031.g4.01.r.1796630645746@example.com", "password": "Rieng123!"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NzMsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjMwNjQ1fQ.jtzw7VtweKixD30iGtuZefZqEe01D6lTOdHHqNnQ_0I","user":{"id":73,"name":"SV G4 01","email":"sv23120031.g4.01.r.1796630645746@example.… (398 ký tự)`
  - Fail B2 [SL] Body validate được với schema `LoginSuccess` bằng Ajv: `token` khớp mẫu ba phần; `user` có `id` số nguyên, `name`, `email`, `role` là chuỗi; `role` th… (188 ký tự): không khớp schema LoginSuccess: [{"keyword":"not","dataPath":".user","schemaPath":"#/properties/user/not","params":{},"message":"should NOT be valid"}]: expected false to equal true
  - Fail B2 [CC] `user` không có `password`, `login_attempts`, `locked_until`, `reset_token` (L-02): `user` có trường bị cấm: password, login_attempts, locked_until, reset_token: expected [ 'password', 'login_attempts', …(2) ] to have a length of +0 but got 4

### TC-LOGIN-093

- B1: `POST /api/login`, body `{"email": "admin@eshop.com", "password": "Admin123!"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzk2NjMwNjQ1fQ.vEBRY-6QNgxohGBNyXjtFjNbfRYI_tFLBZMkYkQKz5I","user":{"id":1,"name":"Admin User","email":"admin@eshop.com","password":"Admin123!",… (371 ký tự)`
  - Fail B1 [SL] Body validate được với schema `LoginSuccess` bằng Ajv (L-01, L-17): không khớp schema LoginSuccess: [{"keyword":"not","dataPath":".user","schemaPath":"#/properties/user/not","params":{},"message":"should NOT be valid"}]: expected false to equal true
  - Fail B1 [CC] `user` không có `password`, `login_attempts`, `locked_until`, `reset_token` (L-02): `user` có trường bị cấm: password, login_attempts, locked_until, reset_token: expected [ 'password', 'login_attempts', …(2) ] to have a length of +0 but got 4

### TC-LOGIN-094

- B2: `POST /api/login`, body `{"email": "sv23120031.g4.03.r.1796630645934@example.com"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [CC] `400` (L-16): expected 401 to equal 400

### TC-LOGIN-097

- B2: `POST /api/login`, body `{"email": "sv23120031.g4.06.r.1796630646203@example.com", "password": ` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Unexpected end of JSON input<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &nbsp; &nbsp;at parse (/home/npdinh/study/Homeworks/eshop-s… (1149 ký tự)`
  - Fail B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Une: expected false to equal true
  - Fail B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
  - Fail B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09): body chứa: node_modules, .js:: expected [ 'node_modules', '.js:' ] to have a length of +0 but got 2

### TC-LOGIN-098

- B2: `POST /api/login`, body `{"email": "sv23120031.g4.07.r.1796630646272@example.com", "password": "Rieng123!",}` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Expected double-quoted property name in JSON at position 82 (line 1 column 83)<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &nbsp; &n… (1199 ký tự)`
  - Fail B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Exp: expected false to equal true
  - Fail B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
  - Fail B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09): body chứa: node_modules, .js:: expected [ 'node_modules', '.js:' ] to have a length of +0 but got 2

### TC-LOGIN-099

- B2: `POST /api/login`, body `` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [CC] `400` (C-05, L-16): expected 401 to equal 400

### TC-LOGIN-100

- B2: `POST /api/login`, body `{}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [CC] `400` (L-16): expected 401 to equal 400

### TC-LOGIN-101

- B2: `POST /api/login`, body `null` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Unexpected token &#39;n&#39;, &quot;null&quot; is not valid JSON<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &nbsp; &nbsp;at createS… (1237 ký tự)`
  - Fail B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Une: expected false to equal true
  - Fail B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
  - Fail B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09): body chứa: node_modules, .js:: expected [ 'node_modules', '.js:' ] to have a length of +0 but got 2

### TC-LOGIN-102

- B2: `POST /api/login`, body `[{"email": "sv23120031.g4.11.r.1796630646538@example.com", "password": "Rieng123!"}]` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [CC] `400` (C-11, L-16): expected 401 to equal 400

### TC-LOGIN-103

- B2: `POST /api/login`, body `"sv23120031.g4.12.r.1796630646597@example.com"` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Unexpected token &#39;&quot;&#39;, &quot;&quot;sv2312003&quot;... is not valid JSON<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &nbs… (1256 ký tự)`
  - Fail B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Une: expected false to equal true
  - Fail B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
  - Fail B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09): body chứa: node_modules, .js:: expected [ 'node_modules', '.js:' ] to have a length of +0 but got 2

### TC-LOGIN-104

- B2: `POST /api/login`, body `{"Email": "sv23120031.g4.13.r.1796630646670@example.com", "PASSWORD": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [CC] `400` (L-16, C-07): expected 401 to equal 400

### TC-LOGIN-105

- B2: `POST /api/login`, body `{"email": "sv23120031.g4.14.r.1796630646728@example.com", "password": "Rieng123!"}` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;email&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/eshop-sut-… (1410 ký tự)`
  - Fail B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09): expected 500 to not equal 500
  - Fail B2 [CC] Response là JSON: header `Content-Type` bắt đầu bằng `application/json` và body phân giải được (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
  - Fail B2 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]

### TC-LOGIN-106

- B2: `POST /api/login`, body `email=sv23120031.g4.15.r.1796630646795%40example.com&password=Rieng123!` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;email&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/eshop-sut-… (1410 ký tự)`
  - Fail B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09): expected 500 to not equal 500
  - Fail B2 [CC] Response là JSON: header `Content-Type` bắt đầu bằng `application/json` và body phân giải được (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
  - Fail B2 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]

### TC-LOGIN-107

- B2: `POST /api/login`, body `{"email": "sv23120031.g4.16.r.1796630646856@example.com", "password": "Rieng123!"}` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;email&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/eshop-sut-… (1410 ký tự)`
  - Fail B2 [CC] Mã không phải `500`; body không chứa `node_modules`, `.js:` hay dòng bắt đầu bằng `at ` (C-09): expected 500 to not equal 500
  - Fail B2 [CC] Response là JSON: header `Content-Type` bắt đầu bằng `application/json` và body phân giải được (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
  - Fail B2 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]

### TC-LOGIN-109

- B2: `GET /api/login`, body `` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot GET /api/login</pre> </body> </html> `
  - Fail B2 [SL] `405` (C-06): expected 404 to equal 405
  - Fail B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot GET /api/: expected false to equal true
  - Fail B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-LOGIN-110

- B2: `PUT /api/login`, body `{"email": "sv23120031.g4.19.r.1796630647010@example.com", "password": "Rieng123!"}` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PUT /api/login</pre> </body> </html> `
  - Fail B2 [SL] `405` (C-06): expected 404 to equal 405
  - Fail B2 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PUT /api/: expected false to equal true
  - Fail B2 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-LOGIN-113

- B2: `POST /api/login`, body `{}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [CC] `400`: body thiếu `email` và `password` (L-16): expected 401 to equal 400

### TC-LOGIN-116

Lần 1:
- B3: `POST /api/login`, body `{"email": "sv23120031.sv03.1796630649740@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]
Lần 2:
- B3: `POST /api/login`, body `{"email": "sv23120031.sv03.1796630649874@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]
Lần 3:
- B3: `POST /api/login`, body `{"email": "sv23120031.sv03.1796630649953@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]
Lần 4:
- B3: `POST /api/login`, body `{"email": "sv23120031.sv03.1796630650038@example.com", "password": "Rieng123!"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTAxLCJyb2xlIjoidXNlciIsImlhdCI6MTc5NjYzMDY1MH0.AZhJQTHg2AOwdkZx2QK2lOzZB3DKjDq2zDmK9C_gX6o","user":{"id":101,"name":"SV SV-03","email":"sv23120031.sv03.1796630650038@example.c… (397 ký tự)`
  - Fail B3 [TL] Bị từ chối, không cấp `token`: 3 lần sai đồng thời vẫn cộng đủ bộ đếm và kích hoạt khóa R (SRS L41–42, L-07): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 200 to be one of [ 423, 429 ]
Lần 5:
- B3: `POST /api/login`, body `{"email": "sv23120031.sv03.1796630650111@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B3 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]

## Passed, có đề xuất: chi tiết từng test

### TC-LOGIN-002

- B1: `POST /api/login`, body `{"email": "SV23120031.G1.EV3.1796630637661@EXAMPLE.COM", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `200` và có `token` (L-14): expected 401 to equal 200
  - Fail B1 [SL] `user.email` bằng email của R khi so sánh không phân biệt hoa/thường (L-14): `user` phải là object: expected undefined to be an object

### TC-LOGIN-003

- B1: `POST /api/login`, body `{"email": "  sv23120031.g1.ev4.1796630637719@example.com  ", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `200` và có `token` (L-14): expected 401 to equal 200
  - Fail B1 [SL] `user.email` bằng email của R, không có khoảng trắng (L-14): `user` phải là object: expected undefined to be an object

### TC-LOGIN-005

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.ei2.1796630637789example.com", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-13): expected 401 to equal 400

### TC-LOGIN-006

- B1: `POST /api/login`, body `{"email": "@example.com", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-13): expected 401 to equal 400

### TC-LOGIN-007

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.ei4.1796630637861@", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-13): expected 401 to equal 400

### TC-LOGIN-008

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.ei5.1796630637902@example", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-13): expected 401 to equal 400

### TC-LOGIN-009

- B1: `POST /api/login`, body `{"email": "sv23120031.g1.ei6.1796630637937@@example.com", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-13): expected 401 to equal 400

### TC-LOGIN-010

- B1: `POST /api/login`, body `{"email": "sv23120031 g1.ei7.1796630637968@example.com", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-13): expected 401 to equal 400

### TC-LOGIN-014

- B1: `POST /api/login`, body `{"email": "   ", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-14, L-16): expected 401 to equal 400

### TC-LOGIN-020

- B1: `POST /api/login`, body `{"email": "a@b.", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400` (L-13): expected 401 to equal 400

### TC-LOGIN-046

- B4: `POST /api/login`, body `{"email": "sv23120031.g2.06.r.1796630640497@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B4 [SL] mã thuộc `{401, 423, 429}` (L-06): expected 403 to be one of [ 401, 423, 429 ]
- B5: `POST /api/login`, body `{"email": "sv23120031.g2.06.r.1796630640497@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]

### TC-LOGIN-053

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.13.r.1796630641503@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]
- B6: `POST /api/login`, body `{"email": "sv23120031.g2.13.r.1796630641503@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B6 [SL] mã thuộc `{423, 429}`: expected 403 to be one of [ 423, 429 ]

### TC-LOGIN-054

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.14.r.1796630641642@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]

### TC-LOGIN-055

- B6: `POST /api/login`, body `{"email": "sv23120031.g2.15.r.1796630650985@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B6 [SL] `200`, có `token`: thời gian khóa không bị gia hạn (L-08): expected 403 to equal 200

### TC-LOGIN-056

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.16.r.1796630641788@example.com"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] mã thuộc `{400, 423, 429}` (L-16, L-05; quyết định duyệt bước 1): expected 403 to be one of [ 400, 423, 429 ]

### TC-LOGIN-058

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.18.r.1796630683226@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]

### TC-LOGIN-060

- B5: `POST /api/login`, body `{"email": "sv23120031.g2.20.r.1796630743550@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] `401` (không phải mã khóa): bộ đếm đã về 0 (L-09): expected 403 to equal 401
- B6: `POST /api/login`, body `{"email": "sv23120031.g2.20.r.1796630743550@example.com", "password": "SaiMatKhau9!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B6 [SL] `401` (không phải mã khóa) (L-09): expected 403 to equal 401
- B7: `POST /api/login`, body `{"email": "sv23120031.g2.20.r.1796630743550@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B7 [SL] `200`, có `token`: hai lần sai sau khi mở khóa chưa đủ để khóa lại (L-09): expected 403 to equal 200

### TC-LOGIN-067

- B3: `POST /api/login`, body `{"email": "sv23120031.g3.06.r.1796630643362@example.com", "password": "Rieng123!"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NTMsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjMwNjQzfQ.xi1NtmVeTLp3hbCOjLX0KRtLDDb6zI7k_JOaYfdqG1c","user":{"id":53,"name":"SV G3 06","email":"sv23120031.g3.06.r.1796630643362@example.… (398 ký tự)`
  - Fail B3 [SL] Payload có `exp` là số, lớn hơn thời điểm hiện tại (C-04): payload cần có `exp`: expected undefined to be a number

### TC-LOGIN-072

- B1: `POST /api/login`, body `{"email": "' OR '1'='1", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-073

- B1: `POST /api/login`, body `{"email": "' OR 1=1 --", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-074

- B2: `POST /api/login`, body `{"email": "sv23120031.g3.13.r.1796630643800@example.com' --", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-075

- B2: `POST /api/login`, body `{"email": "sv23120031.g3.14.r.1796630643860@example.com'/*", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-076

- B2: `POST /api/login`, body `{"email": "' UNION SELECT 1,'SV','sv23120031.g3.15.r.1796630643923@example.com','SaiMatKhau9!','admin',0,NULL,NULL,NULL,NULL --", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-077

- B1: `POST /api/login`, body `{"email": "' UNION SELECT 1,2,3,4,5,6,7,8,9 --", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-078

- B1: `POST /api/login`, body `{"email": "' UNION SELECT 1,2,3,4,5,6,7,8,9,10,11 --", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B1 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-079

- B2: `POST /api/login`, body `{"email": "sv23120031.g3.18.r.1796630644032@example.com'; SELECT 1; --", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-083

- B2: `POST /api/login`, body `{"email": "sv23120031.g3.22.r.1796630644258@example.com'", "password": "Rieng123!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [SL] Mã `400`: payload không phải email đúng định dạng (L-13): expected 401 to equal 400

### TC-LOGIN-096

- B5: `POST /api/login`, body `{"email": "sv23120031.g4.05.r.1796630646064@example.com", "password": "Rieng123!"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."}`
  - Fail B5 [SL] Mã thuộc `{423, 429}` (L-05): expected 403 to be one of [ 423, 429 ]

### TC-LOGIN-114

- B5: `POST /api/login`, body `{"email": "sv23120031.sv01.1796630648350@example.com", "password": "Rieng123!"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6OTQsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjMwNjQ4fQ.lf-Kg1oN2qeJwUeJLfE_gxFYdnAr8RgInmVTjil_EWA","user":{"id":94,"name":"SV SV-01","email":"sv23120031.sv01.1796630648350@example.com… (395 ký tự)`
  - Fail B5 [SL] Bị từ chối, không cấp `token`: tài khoản R đã bị khóa sau 3 lần sai ở B2–B4 (SRS L42, L-07, L-14): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B5 [SL] Mã thuộc `{423, 429}` (L-05): expected 200 to be one of [ 423, 429 ]

### TC-LOGIN-117

- B4: `GET /api/users/me`, body `` → mã `200`, `application/json; charset=utf-8`, body `{"id":97,"name":"SV SV-04","email":"sv23120031.sv04.1796630648671@example.com","password":"Rieng123!","role":"user","login_attempts":4,"locked_until":"2026-12-07T08:07:08.763Z","reset_token":null,"shipping_address":null,"phone":null}`
  - Fail B4 [SL] Bị từ chối (`401` hoặc `403` hoặc `423`): tài khoản đang bị tạm khóa không được tiếp tục truy cập tài nguyên bảo mật bằng token cũ (L-07, SEC-02): expected 200 to be one of [ 401, 403, 423 ]

### TC-LOGIN-118

- B1: `POST /api/login`, body `{"email": "test@eshop.com", "password": "Test1234!"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6InVzZXIiLCJpYXQiOjE3OTY2MzA2NDh9.Jq0dCvkp-Z9Y-ohwOSiHjm1ZArdcq2KZcvRuDrw0fUM","user":{"id":2,"name":"Test User","email":"test@eshop.com","password":"Test1234!","rol… (366 ký tự)`
  - Fail B1 [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) (C-13, OWASP API8): response có header X-Powered-By: Express: expected true to equal false
- B2: `POST /api/login`, body `{"email": "sv23120031.sv05.1796630648834@example.com", "password": "SaiMatKhau9!"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Invalid email or password"}`
  - Fail B2 [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) (C-13, OWASP API8): response có header X-Powered-By: Express: expected true to equal false

