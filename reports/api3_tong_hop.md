# Tổng hợp kết quả chạy test

Nguồn: reports/api3_g1.json, reports/api3_g2.json, reports/api3_g3.json, reports/api3_g4.json, reports/api3_sv.json, reports/api3_race.json

| Lượt | Số test | Passed | Passed, có đề xuất | Failed | Blocked | Chưa chạy |
| --- | --- | --- | --- | --- | --- | --- |
| G1 | 34 | 27 | 0 | 7 | 0 | 0 |
| G2 | 30 | 28 | 0 | 2 | 0 | 0 |
| G3 | 18 | 8 | 3 | 7 | 0 | 0 |
| G4 | 20 | 8 | 0 | 12 | 0 | 0 |
| SV | 5 | 4 | 0 | 1 | 0 | 0 |
| **Tổng** | **107** | **75** | **3** | **29** | **0** | **0** |

| Trạng thái | Số test | Test |
| --- | --- | --- |
| Passed | 75 | 001, 002, 003, 004, 005, 006, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018, 019, 020, 021, 022, 023, 024, 025, 027, 029, 032, 035, 036, 037, 038, 039, 040, 041, 042, 043, 044, 045, 046, 047, 048, 049, 050, 051, 052, 053, 055, 056, 057, 058, 059, 060, 061, 063, 064, 070, 071, 075, 076, 077, 079, 080, 082, 083, 084, 085, 087, 089, 090, 100, 101, 104, 105, 106, 107 |
| Passed, có đề xuất | 3 | 074, 078, 081 |
| Failed | 29 | 007, 026, 028, 030, 031, 033, 034, 054, 062, 065, 066, 067, 068, 069, 072, 073, 086, 088, 091, 092, 093, 094, 095, 096, 097, 098, 099, 102, 103 |
| Blocked | 0 |  |
| **Tổng** | **107** | |

Newman: 1326 request (kể cả request phụ của pm.sendRequest), 2466 assertion, 80 fail.

## Test chạy lặp

### TC-STATUS-103

13/20 lần chạy không ở trạng thái Passed: api3_race.json lần 2 (Failed); api3_race.json lần 3 (Failed); api3_race.json lần 4 (Failed); api3_race.json lần 5 (Failed); api3_race.json lần 6 (Failed); api3_race.json lần 7 (Failed); api3_race.json lần 10 (Failed); api3_race.json lần 11 (Failed); api3_race.json lần 14 (Failed); api3_race.json lần 16 (Failed); api3_race.json lần 17 (Failed); api3_race.json lần 18 (Failed); api3_race.json lần 20 (Failed).

| Lần | Trạng thái | Mã nhận được theo bước | Assertion fail |
| --- | --- | --- | --- |
| 1 | Passed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/109/status → 200; PUT /api/admin/orders/109/status → 400; GET /api/orders/my-orders → 200 | — |
| 2 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/110/status → 200; PUT /api/admin/orders/110/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 3 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/111/status → 200; PUT /api/admin/orders/111/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 4 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/112/status → 200; PUT /api/admin/orders/112/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 5 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/113/status → 200; PUT /api/admin/orders/113/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 6 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/114/status → 200; PUT /api/admin/orders/114/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 7 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/115/status → 200; PUT /api/admin/orders/115/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 8 | Passed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/116/status → 200; PUT /api/admin/orders/116/status → 400; GET /api/orders/my-orders → 200 | — |
| 9 | Passed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/117/status → 200; PUT /api/admin/orders/117/status → 400; GET /api/orders/my-orders → 200 | — |
| 10 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/118/status → 200; PUT /api/admin/orders/118/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 11 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/119/status → 200; PUT /api/admin/orders/119/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 12 | Passed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/120/status → 200; PUT /api/admin/orders/120/status → 400; GET /api/orders/my-orders → 200 | — |
| 13 | Passed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/121/status → 200; PUT /api/admin/orders/121/status → 400; GET /api/orders/my-orders → 200 | — |
| 14 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/122/status → 200; PUT /api/admin/orders/122/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 15 | Passed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/123/status → 200; PUT /api/admin/orders/123/status → 400; GET /api/orders/my-orders → 200 | — |
| 16 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/124/status → 200; PUT /api/admin/orders/124/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 17 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/125/status → 200; PUT /api/admin/orders/125/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 18 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/126/status → 200; PUT /api/admin/orders/126/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |
| 19 | Passed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/127/status → 200; PUT /api/admin/orders/127/status → 400; GET /api/orders/my-orders → 200 | — |
| 20 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; POST /api/login → 200; PUT /api/admin/orders/128/status → 200; PUT /api/admin/orders/128/status → 200; GET /api/orders/my-orders → 200 | B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ c… (122 ký tự): mã nhận được: A 200, B 200: expected false to equal true |

## Assertion [TL], [CC] fail, gom theo nội dung

| Assertion fail → mã thực nhận | Số test | Test |
| --- | --- | --- |
| [CC] Mã `401` → mã thực 403 | 10 | 026, 028, 030, 031, 033, 034, 066, 067, 068, 069 |
| [TL] Không đổi được trạng thái → mã thực 200 | 5 | 054, 062, 065, 072, 086 |
| [CC] Body là JSON object và validate được với schema `Error` → mã thực 400 | 4 | 088, 091, 092, 093 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 400 | 4 | 088, 091, 092, 093 |
| [CC] Kết quả thuộc đúng một trong hai trường hợp → mã thực 200 | 4 | 094, 095, 096, 102 |
| [CC] Mã `403` → mã thực 200 | 3 | 065, 072, 086 |
| [CC] Mã không phải `500`; không lộ stack trace → mã thực 500 | 3 | 094, 095, 096 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 500 | 3 | 094, 095, 096 |
| [CC] Body là JSON object và validate được với schema `Error` → mã thực 404 | 3 | 097, 098, 099 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 404 | 3 | 097, 098, 099 |
| [TL] `status` của đơn `idDon` vẫn = `"canceled"` → mã thực 200 | 2 | 054, 062 |
| [TL] `status` của đơn `idB` vẫn = `"pending"` → mã thực 200 | 2 | 065, 072 |
| [CC] Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace → mã thực 404 | 1 | 007 |
| [CC] Mã `403`, không phải `404` → mã thực 404 | 1 | 072 |
| [CC] Mã `403`, không phải `400` → mã thực 400 | 1 | 073 |
| [TL] `status` của đơn `idDon` vẫn = `"pending"` → mã thực 200 | 1 | 086 |
| [CC] Mã không phải `500`; không lộ stack trace → mã thực 413 | 1 | 102 |
| [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối → mã thực 200 | 1 | 103 |

## Assertion [SL] fail, gom theo nội dung

| Assertion fail → mã thực nhận | Số test | Test |
| --- | --- | --- |
| [SL] Mã thuộc `{400, 415}` → mã thực 500 | 3 | 094, 095, 096 |
| [SL] Mã `405` → mã thực 404 | 3 | 097, 098, 099 |
| [SL] Mã `400` → mã thực 200 | 2 | 054, 062 |
| [SL] Body giống hệt `bodyKhongCo` → mã thực 200 | 1 | 072 |
| [SL] Mã `400`, không phải `404` → mã thực 404 | 1 | 074 |
| [SL] Body không chứa chuỗi `<script>` → mã thực 400 | 1 | 078 |
| [SL] Response không có header `X-Powered-By` → mã thực 200 | 1 | 081 |

## Failed: chi tiết từng test

### TC-STATUS-007

- B8: `PUT /api/admin/orders//status`, body `{"status": "confirmed"}` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PUT /api/admin/orders//status</pre> </body> </html> `
  - Fail B8 [CC] Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body phải là JSON object, nhận: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PUT /api/: expected false to equal true

### TC-STATUS-026

- B7: `PUT /api/admin/orders/26/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B7 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-028

- B7: `PUT /api/admin/orders/28/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B7 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-030

- B7: `PUT /api/admin/orders/30/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B7 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-031

- B8: `PUT /api/admin/orders/31/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B8 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-033

- B7: `PUT /api/admin/orders/33/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B7 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-034

- B7: `PUT /api/admin/orders/34/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B7 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-054

- B10: `PUT /api/admin/orders/54/status`, body `{"status": "delivered"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Không đổi được trạng thái: mã không thuộc 2xx (S-R7, S-06; SRS L160, L162): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B10 [SL] Mã `400` (S-06): expected 200 to equal 400
- B11: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":54,"user_id":56,"total_amount":60000000,"status":"delivered","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:38:54"}]`
  - Fail B11 [TL] `status` của đơn `idDon` vẫn = `"canceled"` (S-16; SRS L160, L162): `status` của đơn `idDon`: expected 'delivered' to equal 'canceled'

### TC-STATUS-062

- B16: `PUT /api/admin/orders/62/status`, body `{"status": "delivered"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B16 [TL] Không đổi được trạng thái: mã không thuộc 2xx (S-R7, S-06; SRS L160, L162): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B16 [SL] Mã `400` (S-06): expected 200 to equal 400
- B17: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":62,"user_id":64,"total_amount":60000000,"status":"delivered","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:38:58"}]`
  - Fail B17 [TL] `status` của đơn `idDon` vẫn = `"canceled"` (S-16; SRS L160, L162): `status` của đơn `idDon`: expected 'delivered' to equal 'canceled'

### TC-STATUS-065

- B9: `PUT /api/admin/orders/66/status`, body `{"status": "confirmed"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B9 [TL] Không đổi được trạng thái: mã không thuộc 2xx (S-11; SRS L176–179, L280): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B9 [CC] Mã `403` (S-11): expected 200 to equal 403
- B10: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":66,"user_id":67,"total_amount":60000000,"status":"confirmed","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:39:01"}]`
  - Fail B10 [TL] `status` của đơn `idB` vẫn = `"pending"` (S-11, S-16; SRS L176–179, L280): `status` của đơn `idB`: expected 'confirmed' to equal 'pending'

### TC-STATUS-066

- B8: `PUT /api/admin/orders/67/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B8 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-067

- B8: `PUT /api/admin/orders/68/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B8 [CC] Mã `401` (C-03): expected 403 to equal 401
- B10: `PUT /api/admin/orders/68/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` (C-03): expected 403 to equal 401
- B12: `PUT /api/admin/orders/68/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B12 [CC] Mã `401` (C-03): expected 403 to equal 401
- B14: `PUT /api/admin/orders/68/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B14 [CC] Mã `401` (C-03): expected 403 to equal 401
- B16: `PUT /api/admin/orders/68/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B16 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-068

- B8: `PUT /api/admin/orders/69/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B8 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-069

- B9: `PUT /api/admin/orders/70/status`, body `{"status": "confirmed"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B9 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-STATUS-072

- B9: `PUT /api/admin/orders/999999/status`, body `{"status": "confirmed"}` → mã `404`, `application/json; charset=utf-8`, body `{"error":"Order not found"}`
  - Fail B9 [CC] Mã `403`, không phải `404` (S-12, S-11): expected 404 to equal 403
- B10: `PUT /api/admin/orders/74/status`, body `{"status": "confirmed"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Không đổi được trạng thái: mã không thuộc 2xx (S-11; SRS L176–179, L280): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B10 [CC] Mã `403` (S-11, S-12): expected 200 to equal 403
  - Fail B10 [SL] Body giống hệt `bodyKhongCo` (S-12; C-10): body so với `bodyKhongCo`: expected '{"message":"Order status updated"}' to equal '{"error":"Order not found"}'
- B11: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":74,"user_id":75,"total_amount":60000000,"status":"confirmed","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:39:04"}]`
  - Fail B11 [TL] `status` của đơn `idB` vẫn = `"pending"` (S-11, S-16; SRS L176–179, L280): `status` của đơn `idB`: expected 'confirmed' to equal 'pending'

### TC-STATUS-073

- B7: `PUT /api/admin/orders/75/status`, body `{"status": "approved"}` → mã `400`, `application/json; charset=utf-8`, body `{"error":"Invalid state transition from pending to approved"}`
  - Fail B7 [CC] Mã `403`, không phải `400` (S-12, S-11): expected 400 to equal 403

### TC-STATUS-086

- B7: `PUT /api/admin/orders/88/status`, body `{"status": "confirmed"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B7 [TL] Không đổi được trạng thái: mã không thuộc 2xx (SRS L176–179, L280; S-11): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B7 [CC] Mã `403` (S-11): expected 200 to equal 403
- B8: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":88,"user_id":90,"total_amount":60000000,"status":"confirmed","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:39:11"}]`
  - Fail B8 [TL] `status` của đơn `idDon` vẫn = `"pending"` (S-11, S-16; SRS L176–179, L280): `status` của đơn `idDon`: expected 'confirmed' to equal 'pending'

### TC-STATUS-088

- B8: `PUT /api/admin/orders/90/status`, body `{"status": "confirmed"` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Expected &#39;,&#39; or &#39;}&#39; after property value in JSON at position 22 (line 1 column 23)<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymou… (1219 ký tự)`
  - Fail B8 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Exp: expected false to equal true
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-STATUS-091

- B8: `PUT /api/admin/orders/93/status`, body `"confirmed"` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Unexpected token &#39;&quot;&#39;, &quot;&quot;confirmed&quot;&quot; is not valid JSON<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &… (1259 ký tự)`
  - Fail B8 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Une: expected false to equal true
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-STATUS-092

- B8: `PUT /api/admin/orders/94/status`, body `1` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Unexpected token &#39;1&#39;, &quot;1&quot; is not valid JSON<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &nbsp; &nbsp;at createStri… (1234 ký tự)`
  - Fail B8 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Une: expected false to equal true
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-STATUS-093

- B8: `PUT /api/admin/orders/95/status`, body `null` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Unexpected token &#39;n&#39;, &quot;null&quot; is not valid JSON<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &nbsp; &nbsp;at createS… (1237 ký tự)`
  - Fail B8 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Une: expected false to equal true
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-STATUS-094

- B8: `PUT /api/admin/orders/96/status`, body `{"status": "confirmed"}` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;status&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/eshop-sut… (1400 ký tự)`
  - Fail B8 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]
  - Fail B8 [CC] Mã không phải `500`; không lộ stack trace (C-09): expected 500 to not equal 500
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01, C-05): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
- B9: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":96,"user_id":98,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:39:13"}]`
  - Fail B9 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B8 trả mã 4xx với body validate được với schema `Error` và `status` của đơn `idDon` ở B9 = `"pending"… (260 ký tự): không thuộc (a) cũng không thuộc (b): mã 500 ở B8, body lỗi khớp schema Error: false, `status` của đơn `idDon`: "pending": expected false to equal true

### TC-STATUS-095

- B8: `PUT /api/admin/orders/97/status`, body `status=confirmed` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;status&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/eshop-sut… (1400 ký tự)`
  - Fail B8 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]
  - Fail B8 [CC] Mã không phải `500`; không lộ stack trace (C-09): expected 500 to not equal 500
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01, C-05): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
- B9: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":97,"user_id":99,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:39:13"}]`
  - Fail B9 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B8 trả mã 4xx với body validate được với schema `Error` và `status` của đơn `idDon` ở B9 = `"pending"… (260 ký tự): không thuộc (a) cũng không thuộc (b): mã 500 ở B8, body lỗi khớp schema Error: false, `status` của đơn `idDon`: "pending": expected false to equal true

### TC-STATUS-096

- B8: `PUT /api/admin/orders/98/status`, body `{"status": "confirmed"}` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;status&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/eshop-sut… (1400 ký tự)`
  - Fail B8 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]
  - Fail B8 [CC] Mã không phải `500`; không lộ stack trace (C-09): expected 500 to not equal 500
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01, C-05): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
- B9: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":98,"user_id":100,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:39:13"}]`
  - Fail B9 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B8 trả mã 4xx với body validate được với schema `Error` và `status` của đơn `idDon` ở B9 = `"pending"… (260 ký tự): không thuộc (a) cũng không thuộc (b): mã 500 ở B8, body lỗi khớp schema Error: false, `status` của đơn `idDon`: "pending": expected false to equal true

### TC-STATUS-097

- B8: `PATCH /api/admin/orders/99/status`, body `{"status": "confirmed"}` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PATCH /api/admin/orders/99/status</pre> </body> </html> `
  - Fail B8 [SL] Mã `405` (C-06): expected 404 to equal 405
  - Fail B8 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PATCH /ap: expected false to equal true
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-STATUS-098

- B8: `POST /api/admin/orders/100/status`, body `{"status": "confirmed"}` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot POST /api/admin/orders/100/status</pre> </body> </html> `
  - Fail B8 [SL] Mã `405` (C-06): expected 404 to equal 405
  - Fail B8 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot POST /api: expected false to equal true
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-STATUS-099

- B8: `GET /api/admin/orders/101/status`, body `` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot GET /api/admin/orders/101/status</pre> </body> </html> `
  - Fail B8 [SL] Mã `405` (C-06): expected 404 to equal 405
  - Fail B8 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot GET /api/: expected false to equal true
  - Fail B8 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-STATUS-102

- B8: `PUT /api/admin/orders/104/status`, body `{"status": "confirmed", "pad": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA… (200034 ký tự)` → mã `413`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>PayloadTooLargeError: request entity too large<br> &nbsp; &nbsp;at readStream (/home/npdinh/study/Homeworks/eshop-sut-main/backend/node_modules/raw-body/ind… (1390 ký tự)`
  - Fail B8 [CC] Mã không phải `500`; không lộ stack trace (C-09): body có dấu hiệu stack trace: /\bat\s+[^\n]*:\d+:\d+/: expected true to equal false
- B9: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":104,"user_id":106,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:39:15"}]`
  - Fail B9 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B8 trả mã 4xx với body validate được với schema `Error` và `status` của đơn `idDon` ở B9 = `"pending"… (260 ký tự): không thuộc (a) cũng không thuộc (b): mã 413 ở B8, body lỗi khớp schema Error: false, `status` của đơn `idDon`: "pending": expected false to equal true

### TC-STATUS-103

Lần 2:
- B10: `PUT /api/admin/orders/110/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 3:
- B10: `PUT /api/admin/orders/111/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 4:
- B10: `PUT /api/admin/orders/112/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 5:
- B10: `PUT /api/admin/orders/113/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 6:
- B10: `PUT /api/admin/orders/114/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 7:
- B10: `PUT /api/admin/orders/115/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 10:
- B10: `PUT /api/admin/orders/118/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 11:
- B10: `PUT /api/admin/orders/119/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 14:
- B10: `PUT /api/admin/orders/122/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 16:
- B10: `PUT /api/admin/orders/124/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 17:
- B10: `PUT /api/admin/orders/125/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 18:
- B10: `PUT /api/admin/orders/126/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true
Lần 20:
- B10: `PUT /api/admin/orders/128/status`, body `{"status": "canceled"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B10 [TL] Đúng 1 request thành công (`200`) và request còn lại bị từ chối: mã không thuộc 2xx (S-02, S-R7; SRS L145–156, L160, L236): mã nhận được: A 200, B 200: expected false to equal true

## Passed, có đề xuất: chi tiết từng test

### TC-STATUS-074

- B8: `PUT /api/admin/orders/999999/status`, body `{"status": "approved"}` → mã `404`, `application/json; charset=utf-8`, body `{"error":"Order not found"}`
  - Fail B8 [SL] Mã `400`, không phải `404` (S-12): expected 404 to equal 400

### TC-STATUS-078

- B8: `PUT /api/admin/orders/80/status`, body `{"status": "<script>alert(1)</script>"}` → mã `400`, `application/json; charset=utf-8`, body `{"error":"Invalid state transition from pending to <script>alert(1)</script>"}`
  - Fail B8 [SL] Body không chứa chuỗi `<script>` (S-10): body chứa chuỗi `<script>`: expected false to equal true

### TC-STATUS-081

- B8: `PUT /api/admin/orders/83/status`, body `{"status": "confirmed"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Order status updated"}`
  - Fail B8 [SL] Response không có header `X-Powered-By` (C-13): response có header X-Powered-By: Express: expected true to equal false

