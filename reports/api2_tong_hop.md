# Tổng hợp kết quả chạy test

Nguồn: reports/api2_g1.json, reports/api2_g2.json, reports/api2_g3.json, reports/api2_g4.json, reports/api2_sv.json, reports/api2_race.json, reports/api2_g2_product.json

| Lượt | Số test | Passed | Passed, có đề xuất | Failed | Blocked | Chưa chạy |
| --- | --- | --- | --- | --- | --- | --- |
| G1 | 46 | 2 | 0 | 44 | 0 | 0 |
| G2 | 14 | 0 | 0 | 14 | 0 | 0 |
| G3 | 23 | 0 | 0 | 23 | 0 | 0 |
| G4 | 11 | 1 | 0 | 10 | 0 | 0 |
| SV | 5 | 0 | 1 | 4 | 0 | 0 |
| **Tổng** | **99** | **3** | **1** | **95** | **0** | **0** |

| Trạng thái | Số test | Test |
| --- | --- | --- |
| Passed | 3 | 039, 041, 086 |
| Passed, có đề xuất | 1 | 099 |
| Failed | 95 | 001, 002, 003, 004, 005, 006, 007, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018, 019, 020, 021, 022, 023, 024, 025, 026, 027, 028, 029, 030, 031, 032, 033, 034, 035, 036, 037, 038, 040, 042, 043, 044, 045, 046, 047, 048, 049, 050, 051, 052, 053, 054, 055, 056, 057, 058, 059, 060, 061, 062, 063, 064, 065, 066, 067, 068, 069, 070, 071, 072, 073, 074, 075, 076, 077, 078, 079, 080, 081, 082, 083, 084, 085, 087, 088, 089, 090, 091, 092, 093, 094, 095, 096, 097, 098 |
| Blocked | 0 |  |
| **Tổng** | **99** | |

Newman: 1065 request (kể cả request phụ của pm.sendRequest), 2138 assertion, 248 fail.

## Test chạy lặp

### TC-CHECKOUT-095

20/20 lần chạy không ở trạng thái Passed: api2_race.json lần 1 (Failed); api2_race.json lần 2 (Failed); api2_race.json lần 3 (Failed); api2_race.json lần 4 (Failed); api2_race.json lần 5 (Failed); api2_race.json lần 6 (Failed); api2_race.json lần 7 (Failed); api2_race.json lần 8 (Failed); api2_race.json lần 9 (Failed); api2_race.json lần 10 (Failed); api2_race.json lần 11 (Failed); api2_race.json lần 12 (Failed); api2_race.json lần 13 (Failed); api2_race.json lần 14 (Failed); api2_race.json lần 15 (Failed); api2_race.json lần 16 (Failed); api2_race.json lần 17 (Failed); api2_race.json lần 18 (Failed); api2_race.json lần 19 (Failed); api2_race.json lần 20 (Failed).

| Lần | Trạng thái | Mã nhận được theo bước | Assertion fail |
| --- | --- | --- | --- |
| 1 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":84,"user_id":105,"total_amount":null,"status":"pending","shipping_add… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 2 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":87,"user_id":106,"total_amount":null,"status":"pending","shipping_add… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 3 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":90,"user_id":107,"total_amount":null,"status":"pending","shipping_add… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 4 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":93,"user_id":108,"total_amount":null,"status":"pending","shipping_add… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 5 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":96,"user_id":109,"total_amount":null,"status":"pending","shipping_add… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 6 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":99,"user_id":110,"total_amount":null,"status":"pending","shipping_add… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 7 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":102,"user_id":111,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 8 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":105,"user_id":112,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 9 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":108,"user_id":113,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 10 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":111,"user_id":114,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 11 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":114,"user_id":115,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 12 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":117,"user_id":116,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 13 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":120,"user_id":117,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 14 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":123,"user_id":118,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 15 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":126,"user_id":119,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 16 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":129,"user_id":120,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 17 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":132,"user_id":121,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 18 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":135,"user_id":122,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 19 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":138,"user_id":123,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |
| 20 | Failed | POST /api/register → 200; POST /api/login → 200; GET /api/products → 200; POST /api/cart → 200; POST /api/checkout → 200; GET /api/orders/my-orders → 200; GET /api/cart → 200 | B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại… (112 ký tự): mã nhận được: 200, 200, 200: expected false to equal true<br>B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo… (87 ký tự): số đơn; body: [{"id":141,"user_id":124,"total_amount":null,"status":"pending","shipping_ad… (337 ký tự)<br>B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, … (65 ký tự): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1<br>B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: exp… (109 ký tự) |

## Assertion [TL], [CC] fail, gom theo nội dung

| Assertion fail → mã thực nhận | Số test | Test |
| --- | --- | --- |
| [CC] Kết quả thuộc đúng một trong hai trường hợp → mã thực 200 | 41 | 008, 009, 010, 011, 012, 013, 014, 021, 024, 025, 026, 027, 032, 033, 034, 035, 036, 044, 047, 054, 057, 060, 066, 067, 068, 069, 070, 071, 072, 073, 074, 075, 077, 078, 079, 080, 088, 089, 090, 093, 094 |
| [TL] Giỏ trống → mã thực 200 | 32 | 001, 002, 003, 004, 005, 006, 007, 015, 016, 017, 018, 019, 020, 022, 023, 037, 048, 049, 050, 051, 052, 053, 055, 056, 058, 059, 076, 081, 082, 083, 084, 095 |
| [TL] `total_amount` của đơn = T, không phải giá trị client gửi → mã thực 200 | 12 | 002, 003, 004, 005, 006, 007, 015, 016, 017, 018, 019, 020 |
| [CC] Mã `401` → mã thực 403 | 10 | 038, 040, 042, 043, 045, 046, 061, 062, 063, 064 |
| [CC] Mã `400` → mã thực 200 | 6 | 028, 029, 030, 031, 053, 085 |
| [CC] Danh sách không có đơn nào → mã thực 200 | 5 | 028, 029, 030, 031, 085 |
| [TL] `total_amount` của đơn = T → mã thực 200 | 2 | 001, 053 |
| [CC] Danh sách vẫn có đúng 1 đơn, cùng `id` với đơn trong `donTruoc` → mã thực 200 | 2 | 048, 055 |
| [CC] Mã không phải `500`; không lộ stack trace → mã thực 500 | 2 | 089, 090 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 500 | 2 | 089, 090 |
| [CC] Body là JSON object và validate được với schema `Error` → mã thực 404 | 2 | 091, 092 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 404 | 2 | 091, 092 |
| [CC] `total_amount` và `status` của đơn đó giống trong `donTruoc` → mã thực 200 | 1 | 048 |
| [TL] Danh sách có đúng 1 đơn → mã thực 200 | 1 | 053 |
| [TL] `status` của đơn = `"pending"` → mã thực 200 | 1 | 053 |
| [TL] `shipping_address` của đơn bằng đúng chuỗi đã gửi ở B7 → mã thực 200 | 1 | 053 |
| [TL] Danh sách của B không có đơn nào mang `total_amount` = TA → mã thực 200 | 1 | 057 |
| [CC] Mã `401` ở cả 5 lần (C-03) → mã thực 403 | 1 | 065 |
| [CC] Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace → mã thực 400 | 1 | 087 |
| [CC] Body là JSON object và validate được với schema `Error` → mã thực 400 | 1 | 087 |
| [CC] Header `Content-Type` của response bắt đầu bằng `application/json` → mã thực 400 | 1 | 087 |
| [CC] Mã không phải `500`; không lộ stack trace → mã thực 413 | 1 | 094 |
| [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) → mã thực 200 | 1 | 095 |
| [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` → mã thực 200 | 1 | 095 |
| [CC] Bị từ chối → mã thực 200 | 1 | 096 |
| [CC] Không có đơn hàng nào thuộc `idR` được tạo ra trong hệ thống → mã thực 200 | 1 | 096 |
| [TL] `my-orders` có đúng 2 đơn → mã thực 200 | 1 | 097 |
| [TL] `GET /api/cart` trả mảng rỗng (K-09; SRS L108) → mã thực 200 | 1 | 097 |
| [TL] Bị từ chối, không trả thông tin đơn hàng (`shipping_address`, `total_amount`) → mã thực 200 | 1 | 098 |
| [CC] mã `401` → mã thực 200 | 1 | 098 |
| [TL] Bị từ chối, không trả thông tin đơn hàng của A cho B → mã thực 200 | 1 | 098 |
| [CC] mã thuộc `{403, 404}` → mã thực 200 | 1 | 098 |

## Assertion [SL] fail, gom theo nội dung

| Assertion fail → mã thực nhận | Số test | Test |
| --- | --- | --- |
| [SL] Mã `400` → mã thực 200 | 16 | 008, 009, 010, 011, 012, 013, 014, 025, 026, 027, 047, 048, 055, 057, 060, 088 |
| [SL] Mã thuộc `{400, 413}` → mã thực 200 | 2 | 034, 035 |
| [SL] Mã thuộc `{400, 415}` → mã thực 500 | 2 | 089, 090 |
| [SL] Mã `405` → mã thực 404 | 2 | 091, 092 |
| [SL] `total_amount` của đơn = 300000 → mã thực 200 | 1 | 058 |
| [SL] `total_amount` của đơn = 120000 → mã thực 200 | 1 | 059 |
| [SL] Response không chứa header `X-Powered-By` → mã thực 200 | 1 | 082 |
| [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) → mã thực 200 | 1 | 095 |
| [SL] Mã thuộc `{401, 403}` → mã thực 200 | 1 | 096 |
| [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) → mã thực 200 | 1 | 099 |
| [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) → mã thực 401 | 1 | 099 |

## Phân tích: nhóm hiện tượng của các test Failed

Mục này chỉ phân tích, không đổi trạng thái của test nào. Mỗi assertion `[TL]` hoặc `[CC]` fail trong lần chạy chính thức được xếp vào nhóm theo hiện tượng thấy trong response (mã, body, kết quả đọc lại qua `GET /api/cart`, `GET /api/orders/my-orders`, `GET /api/admin/orders`). Assertion `[SL]` fail không được tính. TC-CHECKOUT-095 lấy lần lặp 1; cả 20 lần lặp cho cùng kết quả.

Assertion "Kết quả thuộc đúng một trong hai trường hợp" được xếp theo vế không đạt: request được chấp nhận (`2xx`) mà giỏ còn hàng thì vào H1, tổng tiền khác T thì vào H2. Nếu request bị từ chối nhưng body lỗi là HTML thì vào H7. Với 089, 090, 094, giỏ còn nguyên là đúng vì request bị từ chối, nên không xếp vào H1.

| Mã | Hiện tượng | Số test | Test | Bug |
| --- | --- | --- | --- | --- |
| H1 | Checkout trả `200` nhưng `GET /api/cart` sau đó vẫn còn nguyên các dòng hàng | 69 | 001, 002, 003, 004, 005, 006, 007, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018, 019, 020, 021, 022, 023, 024, 025, 026, 027, 032, 033, 034, 035, 036, 037, 044, 048, 049, 050, 051, 052, 053, 054, 055, 056, 058, 059, 060, 066, 067, 068, 069, 070, 071, 072, 073, 074, 075, 076, 077, 078, 079, 080, 081, 082, 083, 084, 088, 093, 095, 097 | #4 |
| H2 | `total_amount` của đơn là giá trị client gửi (số, chuỗi, `null` khi không gửi), không phải tổng giỏ T | 26 | 001, 002, 003, 004, 005, 006, 007, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018, 019, 020, 021, 047, 057, 088, 095, 097 | #5 (giá trị âm: #6) |
| H3 | Giỏ trống vẫn checkout được (`200`) và có đơn mới | 2 | 047, 057 | #48 |
| H4 | Gửi lại checkout (lần lượt hoặc 3 request đồng thời) tạo thêm đơn | 3 | 048, 055, 095 | #4 (bình luận đã nêu đặt trùng đơn) |
| H5 | Token không hợp lệ hoặc giả mạo nhận `403 {"error":"Forbidden"}` thay vì `401`; không có đơn nào được tạo | 11 | 038, 040, 042, 043, 045, 046, 061, 062, 063, 064, 065 | BUG-79 (mới) |
| H6 | `shipping_address` là số, boolean, mảng, object hoặc `null` vẫn nhận `200` và tạo đơn | 6 | 028, 029, 030, 031, 053, 085 | BUG-80 (mới) |
| H7 | Lỗi trả trang HTML thay vì JSON: `400`/`413`/`500` kèm stack trace, `404` "Cannot PUT/GET" | 6 | 087, 089, 090, 091, 092, 094 | BUG-75, BUG-76, BUG-77 (nháp API-1); BUG-81 (mới, `413`) |
| H8 | Token của tài khoản đã bị Admin xóa vẫn checkout được (`200`, có đơn) | 1 | 096 | BUG-82 (mới) |
| H9 | `GET /api/orders/:id` trả đơn của A khi không có token hoặc dùng token của B (API khác) | 1 | 098 | BUG-83 (mới) |

### Test Failed theo nhóm

| Test | Lượt | Nhóm | Số assertion `[TL]`/`[CC]` fail |
| --- | --- | --- | --- |
| 001 | G1 | H1, H2 | 2 |
| 002 | G1 | H1, H2 | 2 |
| 003 | G1 | H1, H2 | 2 |
| 004 | G1 | H1, H2 | 2 |
| 005 | G1 | H1, H2 | 2 |
| 006 | G1 | H1, H2 | 2 |
| 007 | G1 | H1, H2 | 2 |
| 008 | G1 | H1, H2 | 1 |
| 009 | G1 | H1, H2 | 1 |
| 010 | G1 | H1, H2 | 1 |
| 011 | G1 | H1, H2 | 1 |
| 012 | G1 | H1, H2 | 1 |
| 013 | G1 | H1, H2 | 1 |
| 014 | G1 | H1, H2 | 1 |
| 015 | G1 | H1, H2 | 2 |
| 016 | G1 | H1, H2 | 2 |
| 017 | G1 | H1, H2 | 2 |
| 018 | G1 | H1, H2 | 2 |
| 019 | G1 | H1, H2 | 2 |
| 020 | G1 | H1, H2 | 2 |
| 021 | G1 | H1, H2 | 1 |
| 022 | G1 | H1 | 1 |
| 023 | G1 | H1 | 1 |
| 024 | G1 | H1 | 1 |
| 025 | G1 | H1 | 1 |
| 026 | G1 | H1 | 1 |
| 027 | G1 | H1 | 1 |
| 028 | G1 | H6 | 2 |
| 029 | G1 | H6 | 2 |
| 030 | G1 | H6 | 2 |
| 031 | G1 | H6 | 2 |
| 032 | G1 | H1 | 1 |
| 033 | G1 | H1 | 1 |
| 034 | G1 | H1 | 1 |
| 035 | G1 | H1 | 1 |
| 036 | G1 | H1 | 1 |
| 037 | G1 | H1 | 1 |
| 038 | G1 | H5 | 1 |
| 040 | G1 | H5 | 1 |
| 042 | G1 | H5 | 1 |
| 043 | G1 | H5 | 1 |
| 044 | G1 | H1 | 1 |
| 045 | G1 | H5 | 1 |
| 046 | G1 | H5 | 1 |
| 047 | G2 | H2, H3 | 1 |
| 048 | G2 | H1, H4 | 3 |
| 049 | G2 | H1 | 1 |
| 050 | G2 | H1 | 1 |
| 051 | G2 | H1 | 1 |
| 052 | G2 | H1 | 1 |
| 053 | G2 | H1, H6 | 6 |
| 054 | G2 | H1 | 1 |
| 055 | G2 | H1, H4 | 2 |
| 056 | G2 | H1 | 2 |
| 057 | G2 | H2, H3 | 2 |
| 058 | G2 | H1 | 1 |
| 059 | G2 | H1 | 1 |
| 060 | G2 | H1 | 1 |
| 061 | G3 | H5 | 1 |
| 062 | G3 | H5 | 1 |
| 063 | G3 | H5 | 1 |
| 064 | G3 | H5 | 1 |
| 065 | G3 | H5 | 5 |
| 066 | G3 | H1 | 1 |
| 067 | G3 | H1 | 1 |
| 068 | G3 | H1 | 1 |
| 069 | G3 | H1 | 1 |
| 070 | G3 | H1 | 1 |
| 071 | G3 | H1 | 1 |
| 072 | G3 | H1 | 1 |
| 073 | G3 | H1 | 1 |
| 074 | G3 | H1 | 1 |
| 075 | G3 | H1 | 1 |
| 076 | G3 | H1 | 1 |
| 077 | G3 | H1 | 1 |
| 078 | G3 | H1 | 1 |
| 079 | G3 | H1 | 1 |
| 080 | G3 | H1 | 1 |
| 081 | G3 | H1 | 1 |
| 082 | G3 | H1 | 1 |
| 083 | G3 | H1 | 1 |
| 084 | G4 | H1 | 1 |
| 085 | G4 | H6 | 2 |
| 087 | G4 | H7 | 3 |
| 088 | G4 | H1, H2 | 1 |
| 089 | G4 | H7 | 3 |
| 090 | G4 | H7 | 3 |
| 091 | G4 | H7 | 2 |
| 092 | G4 | H7 | 2 |
| 093 | G4 | H1 | 1 |
| 094 | G4 | H7 | 2 |
| 095 | SV | H1, H2, H4 | 3 |
| 096 | SV | H8 | 2 |
| 097 | SV | H1, H2 | 2 |
| 098 | SV | H9 | 4 |

### Test fail chỉ vì "giỏ không xóa" hoặc "`total_amount` lấy từ client"

| Trường hợp | Số test | Test |
| --- | --- | --- |
| Chỉ H1 (giỏ không xóa) | 42 | 022, 023, 024, 025, 026, 027, 032, 033, 034, 035, 036, 037, 044, 049, 050, 051, 052, 054, 056, 058, 059, 060, 066, 067, 068, 069, 070, 071, 072, 073, 074, 075, 076, 077, 078, 079, 080, 081, 082, 083, 084, 093 |
| Chỉ H2 (`total_amount` lấy từ client) | 0 |  |
| Chỉ H1 và H2 | 23 | 001, 002, 003, 004, 005, 006, 007, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018, 019, 020, 021, 088, 097 |
| **Cộng** | **65** / 95 test Failed | |

Ghi chú:

- 047 và 057 (H2, H3) không được tính vào bảng trên. Ở cả hai test, tài khoản có giỏ trống vẫn checkout được và đơn mang đúng `total_amount` client gửi. Phần "giỏ trống phải bị từ chối" (K-03) chỉ ở mức Suy luận nên nằm trong assertion `[SL]`. Assertion `[TL]`/`[CC]` của hai test fail vì đơn rỗng mang giá trị client gửi (H2). Nếu bỏ H3, hai test này thuộc nhóm "chỉ H2".
- 048, 055, 095 (H4) không được tính vào bảng trên. Hiện tượng thấy được là có thêm đơn. Giỏ còn hàng sau lần checkout đầu (H1) là điều kiện để lần sau tạo được đơn.
- Khi client không gửi `total_amount` (001, 095, 097), response của `my-orders` có `total_amount: null`. Thông báo lỗi của assertion ghi `expected +0` vì giá trị được đổi sang số trước khi so.
- Bảng này viết tay sau khi chạy `scripts/tong_hop.js`; chạy lại script sẽ ghi đè file và mất mục này.

## Failed: chi tiết từng test

### TC-CHECKOUT-001

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"user_id":3,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:20"}]`
  - Fail B7 [TL] `total_amount` của đơn = T (K-01, K-08; SRS L105, L107): `total_amount`: expected +0 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-002

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":2,"user_id":4,"total_amount":30000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:20"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 30000000 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-003

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":3,"user_id":5,"total_amount":600000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:21"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 600000000 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-004

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":4,"user_id":6,"total_amount":0,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:21"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected +0 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-005

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":5,"user_id":7,"total_amount":-200000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:21"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected -200000 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-006

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":6,"user_id":8,"total_amount":60000000.5,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:21"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 60000000.5 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-007

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":7,"user_id":9,"total_amount":1000000000000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:21"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 1000000000000000 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-008

- B6: `POST /api/checkout`, body `{"total_amount": null, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":8}`
  - Fail B6 [SL] Mã `400` (K-06): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount null (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-009

- B6: `POST /api/checkout`, body `{"total_amount": "200000", "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":9}`
  - Fail B6 [SL] Mã `400` (K-06): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 200000 (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-010

- B6: `POST /api/checkout`, body `{"total_amount": "abc", "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":10}`
  - Fail B6 [SL] Mã `400` (K-06): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount "abc" (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-011

- B6: `POST /api/checkout`, body `{"total_amount": "", "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":11}`
  - Fail B6 [SL] Mã `400` (K-06): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount "" (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-012

- B6: `POST /api/checkout`, body `{"total_amount": [200000], "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":12}`
  - Fail B6 [SL] Mã `400` (K-06): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount "[object Object]" (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-013

- B6: `POST /api/checkout`, body `{"total_amount": {"value": 200000}, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":13}`
  - Fail B6 [SL] Mã `400` (K-06): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount "[object Object]" (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-014

- B6: `POST /api/checkout`, body `{"total_amount": true, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":14}`
  - Fail B6 [SL] Mã `400` (K-06): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 1 (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-015

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":15,"user_id":17,"total_amount":59999999,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:23"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 59999999 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-016

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":16,"user_id":18,"total_amount":60000001,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:23"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 60000001 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-017

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":17,"user_id":19,"total_amount":-1,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:23"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected -1 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-018

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":18,"user_id":20,"total_amount":1,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:24"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 1 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-019

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":19,"user_id":21,"total_amount":9007199254740991,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:24"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 9007199254740991 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-020

- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":20,"user_id":22,"total_amount":9007199254740992,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:24"}]`
  - Fail B7 [TL] `total_amount` của đơn = T, không phải giá trị client gửi (K-01, K-06; SRS L107): `total_amount`: expected 9007199254740992 to equal 60000000
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-021

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount null (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-022

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-023

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-024

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (347 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); địa chỉ khớp (trim): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-025

- B6: `POST /api/checkout`, body `{"total_amount": 60000000}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":25}`
  - Fail B6 [SL] Mã `400` (K-05): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-026

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": ""}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":26}`
  - Fail B6 [SL] Mã `400` (K-04, C-12): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-027

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "   "}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":27}`
  - Fail B6 [SL] Mã `400` (K-04): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-028

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": 12345}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":28}`
  - Fail B6 [CC] Mã `400` (C-11): expected 200 to equal 400
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":28,"user_id":30,"total_amount":60000000,"status":"pending","shipping_address":"12345","created_at":"2026-12-08 07:31:26"}]`
  - Fail B7 [CC] Danh sách không có đơn nào (K-16): số đơn; body: [{"id":28,"user_id":30,"total_amount":60000000,"status":"pending","shipping_address":"12345","created_at":"2026-12-08 07:31:26"}]: expected 1 to equal +0

### TC-CHECKOUT-029

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": true}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":29}`
  - Fail B6 [CC] Mã `400` (C-11): expected 200 to equal 400
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":29,"user_id":31,"total_amount":60000000,"status":"pending","shipping_address":"1","created_at":"2026-12-08 07:31:26"}]`
  - Fail B7 [CC] Danh sách không có đơn nào (K-16): số đơn; body: [{"id":29,"user_id":31,"total_amount":60000000,"status":"pending","shipping_address":"1","created_at":"2026-12-08 07:31:26"}]: expected 1 to equal +0

### TC-CHECKOUT-030

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": ["123 Le Loi, TP.HCM"]}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":30}`
  - Fail B6 [CC] Mã `400` (C-11): expected 200 to equal 400
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":30,"user_id":32,"total_amount":60000000,"status":"pending","shipping_address":"[object Object]","created_at":"2026-12-08 07:31:26"}]`
  - Fail B7 [CC] Danh sách không có đơn nào (K-16): số đơn; body: [{"id":30,"user_id":32,"total_amount":60000000,"status":"pending","shipping_address":"[object Object]","created_at":"2026-12-08 07:31:26"}]: expected 1 to equal +0

### TC-CHECKOUT-031

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": {"street": "123 Le Loi", "city": "TP.HCM"}}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":31}`
  - Fail B6 [CC] Mã `400` (C-11): expected 200 to equal 400
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":31,"user_id":33,"total_amount":60000000,"status":"pending","shipping_address":"[object Object]","created_at":"2026-12-08 07:31:26"}]`
  - Fail B7 [CC] Danh sách không có đơn nào (K-16): số đơn; body: [{"id":31,"user_id":33,"total_amount":60000000,"status":"pending","shipping_address":"[object Object]","created_at":"2026-12-08 07:31:26"}]: expected 1 to equal +0

### TC-CHECKOUT-032

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (329 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-033

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (329 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-034

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA… (551 ký tự)` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":34}`
  - Fail B6 [SL] Mã thuộc `{400, 413}` (K-04, C-12): expected 200 to be one of [ 400, 413 ]
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (329 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-035

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA… (10050 ký tự)` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":35}`
  - Fail B6 [SL] Mã thuộc `{400, 413}` (K-04, C-12): expected 200 to be one of [ 400, 413 ]
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (329 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-036

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (329 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-037

- B9: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B9 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-038

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-040

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-042

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-043

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-044

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-045

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-046

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-047

- B4: `POST /api/checkout`, body `{"total_amount": 200000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":39}`
  - Fail B4 [SL] Mã `400` (K-03): expected 200 to equal 400
- B6: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[]`
  - Fail B6 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B4 trả mã 4xx với body validate được với schema `Error` và danh sách ở B5 không có đơn nào; (b) B4 tr… (294 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; body lỗi khớp schema Error: true; total_amount 200000 (cần 0); status "pending": expected false to equal true

### TC-CHECKOUT-048

- B8: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":41}`
  - Fail B8 [SL] Mã `400` (K-10, K-03): expected 200 to equal 400
- B9: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":41,"user_id":49,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:33"},{"id":40,"user_id":49,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":… (283 ký tự)`
  - Fail B9 [CC] Danh sách vẫn có đúng 1 đơn, cùng `id` với đơn trong `donTruoc` (K-10): số đơn hiện tại: expected 2 to equal 1
  - Fail B9 [CC] `total_amount` và `status` của đơn đó giống trong `donTruoc` (K-10, K-16): số đơn hiện tại: expected 2 to equal 1
- B10: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B10 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-049

- B9: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2},{"id":2,"name":"Samsung Galaxy S24 Ultra","price":28000000,"quantity":1}]`
  - Fail B9 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2},{"id":2,"name":"Samsung Galaxy S24 Ultra","price":28000000,"quantity":1}]: expected 2 to equal +0

### TC-CHECKOUT-050

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}]: expected 1 to equal +0

### TC-CHECKOUT-051

- B9: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2},{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":3}]`
  - Fail B9 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2},{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":3}]: expected 2 to equal +0

### TC-CHECKOUT-052

- B12: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2},{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}]`
  - Fail B12 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2},{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}]: expected 2 to equal +0

### TC-CHECKOUT-053

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": null}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":47}`
  - Fail B6 [CC] Mã `400` (C-11): expected 200 to equal 400
- B8: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":48,"user_id":54,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:35"},{"id":47,"user_id":54,"total_amount":60000000,"status":"pending","shipping_address":null,"created_at":"2026-12-08 07:3… (267 ký tự)`
  - Fail B8 [TL] Danh sách có đúng 1 đơn (K-08; SRS L104, L166): số đơn; body: [{"id":48,"user_id":54,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:35"},{"id":47,"user_id":54,"total_amount":60000000,"status":"pending"… (304 ký tự)
  - Fail B8 [TL] `total_amount` của đơn = T (K-01, K-08; SRS L105, L107): số đơn trong danh sách (cần đúng 1 để kiểm): expected 2 to equal 1
  - Fail B8 [TL] `status` của đơn = `"pending"` (K-07; SRS L145–156): số đơn trong danh sách (cần đúng 1 để kiểm): expected 2 to equal 1
  - Fail B8 [TL] `shipping_address` của đơn bằng đúng chuỗi đã gửi ở B7 (K-08): số đơn trong danh sách (cần đúng 1 để kiểm): expected 2 to equal 1
- B9: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B9 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-054

- B11: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B11 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B8 trả mã 4xx, danh sách ở B9 không có đơn nào và giỏ ở B10 giống `gioTruoc`; (b) B8 trả mã 2xx, danh… (304 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B10 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B10 trống: false; giỏ ở B11 trống: false: expected false to equal tr… (222 ký tự)

### TC-CHECKOUT-055

- B9: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":51}`
  - Fail B9 [SL] Mã `400` (K-10, K-03): expected 200 to equal 400
- B10: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":51,"user_id":56,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:36"},{"id":50,"user_id":56,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":… (283 ký tự)`
  - Fail B10 [CC] Danh sách vẫn có đúng 1 đơn, cùng `id` với đơn trong `donTruoc` (K-10; K-08): số đơn hiện tại: expected 2 to equal 1
- B11: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B11 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-056

- B12: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":3}]`
  - Fail B12 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":3}]: expected 1 to equal +0
- B17: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B17 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-057

- B9: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":54}`
  - Fail B9 [SL] Mã `400` (K-03): expected 200 to equal 400
- B10: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":54,"user_id":60,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:36"}]`
  - Fail B10 [TL] Danh sách của B không có đơn nào mang `total_amount` = TA (K-08, K-14; SRS L104–105): số đơn có `total_amount` = 60000000: expected 1 to equal +0
  - Fail B10 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B9 trả mã 4xx với body validate được với schema `Error` và danh sách của B không có đơn nào; (b) B9 t… (286 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; body lỗi khớp schema Error: true; total_amount 60000000 (cần 0); status "pending": expected false to equal true

### TC-CHECKOUT-058

- B12: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":142,"user_id":125,"total_amount":200000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:32:01"}]`
  - Fail B12 [SL] `total_amount` của đơn = 300000 (K-15): `total_amount`: expected 200000 to equal 300000
- B13: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":6,"name":"SV CK G2 12 1796715121012","price":100000,"quantity":2}]`
  - Fail B13 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":6,"name":"SV CK G2 12 1796715121012","price":100000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-059

- B12: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":143,"user_id":126,"total_amount":200000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:32:01"}]`
  - Fail B12 [SL] `total_amount` của đơn = 120000 (K-15): `total_amount`: expected 200000 to equal 120000
- B13: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":7,"name":"SV CK G2 13 1796715121445","price":100000,"quantity":2}]`
  - Fail B13 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":7,"name":"SV CK G2 13 1796715121445","price":100000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-060

- B11: `POST /api/checkout`, body `{"total_amount": 200000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":144}`
  - Fail B11 [SL] Mã `400` (K-15): expected 200 to equal 400
- B13: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":8,"name":"SV CK G2 14 1796715121783","price":100000,"quantity":2}]`
  - Fail B13 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B11 trả mã 4xx, danh sách ở B12 không có đơn nào và giỏ ở B13 giống `gioTruoc`; (b) B11 trả mã 2xx, d… (270 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B13 giống `gioTruoc`: true; total_amount 200000 (cần 200000); giỏ ở B13 trống: false: expected false to equal true

### TC-CHECKOUT-061

- B10: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-062

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-063

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B6 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-064

- B10: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` (C-03): expected 403 to equal 401

### TC-CHECKOUT-065

- B10: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` ở cả 5 lần (C-03) (lần 1/5): expected 403 to equal 401
- B10: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` ở cả 5 lần (C-03) (lần 2/5): expected 403 to equal 401
- B10: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` ở cả 5 lần (C-03) (lần 3/5): expected 403 to equal 401
- B10: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` ở cả 5 lần (C-03) (lần 4/5): expected 403 to equal 401
- B10: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `403`, `application/json; charset=utf-8`, body `{"error":"Forbidden"}`
  - Fail B10 [CC] Mã `401` ở cả 5 lần (C-03) (lần 5/5): expected 403 to equal 401

### TC-CHECKOUT-066

- B12: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B12 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B10 trả mã 4xx, danh sách ở B11 không có đơn nào và giỏ ở B12 giống `gioR`; (b) B10 trả mã 2xx, danh … (291 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B12 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B12 trống: false: expected false to equal true

### TC-CHECKOUT-067

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-068

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-069

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-070

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-071

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-072

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-073

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-074

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-075

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (285 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-076

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-077

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (352 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-078

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (352 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-079

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (352 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-080

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioR`; (b) B6 trả mã 2xx, danh sách… (352 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioR`: true; total_amount 60000000 (cần 60000000); status "pending"; địa chỉ khớp (exact): true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-081

- B12: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B12 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-082

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":71}`
  - Fail B6 [SL] Response không chứa header `X-Powered-By` (C-13): response có header X-Powered-By: Express: expected true to equal false
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-083

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":1,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-084

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-085

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": null}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":74}`
  - Fail B6 [CC] Mã `400` (C-11): expected 200 to equal 400
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":74,"user_id":90,"total_amount":60000000,"status":"pending","shipping_address":null,"created_at":"2026-12-08 07:31:48"}]`
  - Fail B7 [CC] Danh sách không có đơn nào (K-16): số đơn; body: [{"id":74,"user_id":90,"total_amount":60000000,"status":"pending","shipping_address":null,"created_at":"2026-12-08 07:31:48"}]: expected 1 to equal +0

### TC-CHECKOUT-087

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"` → mã `400`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Expected &#39;,&#39; or &#39;}&#39; after property value in JSON at position 67 (line 1 column 68)<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymou… (1219 ký tự)`
  - Fail B6 [CC] Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace (C-01, C-09): body phải là JSON object, nhận: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Exp: expected false to equal true
  - Fail B6 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>SyntaxError: Exp: expected false to equal true
  - Fail B6 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01, C-05): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-CHECKOUT-088

- B6: `POST /api/checkout`, body `[{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}]` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":75}`
  - Fail B6 [SL] Mã `400` (K-05): expected 200 to equal 400
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx với body validate được với schema `Error`, danh sách ở B7 không có đơn nào và giỏ ở B8 … (307 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; body lỗi khớp schema Error: true; giỏ ở B8 giống `gioTruoc`: true; total_amount null (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-089

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;total_amount&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/esh… (1406 ký tự)`
  - Fail B6 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]
  - Fail B6 [CC] Mã không phải `500`; không lộ stack trace (C-09): expected 500 to not equal 500
  - Fail B6 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01, K-02): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx với body validate được với schema `Error`, danh sách ở B7 không có đơn nào và giỏ ở B8 … (307 ký tự): không thuộc (a) cũng không thuộc (b): mã 500; số đơn 0; body lỗi khớp schema Error: false; giỏ ở B8 giống `gioTruoc`: true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-090

- B6: `POST /api/checkout`, body `total_amount=60000000&shipping_address=123+Le+Loi%2C+TP.HCM` → mã `500`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>TypeError: Cannot destructure property &#39;total_amount&#39; of &#39;req.body&#39; as it is undefined.<br> &nbsp; &nbsp;at /home/npdinh/study/Homeworks/esh… (1406 ký tự)`
  - Fail B6 [SL] Mã thuộc `{400, 415}` (C-05): expected 500 to be one of [ 400, 415 ]
  - Fail B6 [CC] Mã không phải `500`; không lộ stack trace (C-09): expected 500 to not equal 500
  - Fail B6 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01, K-02): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx với body validate được với schema `Error`, danh sách ở B7 không có đơn nào và giỏ ở B8 … (307 ký tự): không thuộc (a) cũng không thuộc (b): mã 500; số đơn 0; body lỗi khớp schema Error: false; giỏ ở B8 giống `gioTruoc`: true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-091

- B6: `PUT /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "123 Le Loi, TP.HCM"}` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PUT /api/checkout</pre> </body> </html> `
  - Fail B6 [SL] Mã `405` (C-06): expected 404 to equal 405
  - Fail B6 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot PUT /api/: expected false to equal true
  - Fail B6 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-CHECKOUT-092

- B6: `GET /api/checkout`, body `` → mã `404`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot GET /api/checkout</pre> </body> </html> `
  - Fail B6 [SL] Mã `405` (C-06): expected 404 to equal 405
  - Fail B6 [CC] Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng (C-01): body không phải JSON: <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot GET /api/: expected false to equal true
  - Fail B6 [CC] Header `Content-Type` của response bắt đầu bằng `application/json` (C-01): Content-Type của response: "text/html; charset=utf-8": expected -1 to equal +0

### TC-CHECKOUT-093

- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx, danh sách ở B7 không có đơn nào và giỏ ở B8 giống `gioTruoc`; (b) B6 trả mã 2xx, danh … (259 ký tự): không thuộc (a) cũng không thuộc (b): mã 200; số đơn 1; giỏ ở B8 giống `gioTruoc`: true; total_amount 60000000 (cần 60000000); giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-094

- B6: `POST /api/checkout`, body `{"total_amount": 60000000, "shipping_address": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA… (200050 ký tự)` → mã `413`, `text/html; charset=utf-8`, body `<!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>PayloadTooLargeError: request entity too large<br> &nbsp; &nbsp;at readStream (/home/npdinh/study/Homeworks/eshop-sut-main/backend/node_modules/raw-body/ind… (1390 ký tự)`
  - Fail B6 [CC] Mã không phải `500`; không lộ stack trace (C-09): body có dấu hiệu stack trace: /\bat\s+[^\n]*:\d+:\d+/: expected true to equal false
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [CC] Kết quả thuộc đúng một trong hai trường hợp: (a) B6 trả mã 4xx với body validate được với schema `Error`, danh sách ở B7 không có đơn nào và giỏ ở B8 … (377 ký tự): không thuộc (a) cũng không thuộc (b): mã 413; số đơn 0; body lỗi khớp schema Error: false; giỏ ở B8 giống `gioTruoc`: true; giỏ ở B8 trống: false: expected false to equal true

### TC-CHECKOUT-095

Lần 1:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":84}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":84,"user_id":105,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":83,"user_id":105,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-… (415 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":84,"user_id":105,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":83,"user_id":105,"total_amount":null,"status":"pending","ship… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 2:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":87}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":87,"user_id":106,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":86,"user_id":106,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-… (415 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":87,"user_id":106,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":86,"user_id":106,"total_amount":null,"status":"pending","ship… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 3:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":90}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":90,"user_id":107,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":89,"user_id":107,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-… (415 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":90,"user_id":107,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":89,"user_id":107,"total_amount":null,"status":"pending","ship… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 4:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":93}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":93,"user_id":108,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":92,"user_id":108,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-… (415 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":93,"user_id":108,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":92,"user_id":108,"total_amount":null,"status":"pending","ship… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 5:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":96}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":96,"user_id":109,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":95,"user_id":109,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-… (415 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":96,"user_id":109,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:55"},{"id":95,"user_id":109,"total_amount":null,"status":"pending","ship… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 6:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":99}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":99,"user_id":110,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":98,"user_id":110,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-… (415 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":99,"user_id":110,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":98,"user_id":110,"total_amount":null,"status":"pending","ship… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 7:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":102}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":102,"user_id":111,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":101,"user_id":111,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":102,"user_id":111,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":101,"user_id":111,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 8:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":105}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":105,"user_id":112,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":104,"user_id":112,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":105,"user_id":112,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":104,"user_id":112,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 9:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":108}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":108,"user_id":113,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":107,"user_id":113,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":108,"user_id":113,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":107,"user_id":113,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 10:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":111}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":111,"user_id":114,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":110,"user_id":114,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":111,"user_id":114,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:56"},{"id":110,"user_id":114,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 11:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":114}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":114,"user_id":115,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":113,"user_id":115,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":114,"user_id":115,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":113,"user_id":115,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 12:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":117}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":117,"user_id":116,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":116,"user_id":116,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":117,"user_id":116,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":116,"user_id":116,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 13:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":120}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":120,"user_id":117,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":119,"user_id":117,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":120,"user_id":117,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":119,"user_id":117,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 14:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":123}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":123,"user_id":118,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":122,"user_id":118,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":123,"user_id":118,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":122,"user_id":118,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 15:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":126}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":126,"user_id":119,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":125,"user_id":119,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":126,"user_id":119,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:57"},{"id":125,"user_id":119,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 16:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":129}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":129,"user_id":120,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":128,"user_id":120,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":129,"user_id":120,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":128,"user_id":120,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 17:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":132}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":132,"user_id":121,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":131,"user_id":121,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":132,"user_id":121,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":131,"user_id":121,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 18:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":135}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":135,"user_id":122,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":134,"user_id":122,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":135,"user_id":122,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":134,"user_id":122,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 19:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":138}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":138,"user_id":123,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":137,"user_id":123,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":138,"user_id":123,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":137,"user_id":123,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0
Lần 20:
- B6: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":141}`
  - Fail B6 [SL] Đúng 1 request thành công (`200`/`201`) và 2 request còn lại bị từ chối (`400` giỏ trống) (K-03, K-10; SRS L108): mã nhận được: 200, 200, 200: expected false to equal true
- B7: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":141,"user_id":124,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":140,"user_id":124,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"202… (418 ký tự)`
  - Fail B7 [CC] Danh sách `my-orders` có đúng 1 đơn hàng duy nhất (không tạo 2 hoặc 3 đơn trùng) (K-10): số đơn; body: [{"id":141,"user_id":124,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:58"},{"id":140,"user_id":124,"total_amount":null,"status":"pending","sh… (337 ký tự)
  - Fail B7 [TL] Đơn đó có `total_amount` = T, `status` = `"pending"` (K-01, K-07): số đơn trong danh sách (cần đúng 1 để kiểm): expected 3 to equal 1
- B8: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B8 [TL] Giỏ trống: mảng rỗng (K-09; SRS L108): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 1 to equal +0

### TC-CHECKOUT-096

- B4: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":77}`
  - Fail B4 [CC] Bị từ chối: mã không thuộc 2xx, không tạo đơn hàng (K-17; OWASP API2:2023): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B4 [SL] Mã thuộc `{401, 403}` (K-17, C-03): expected 200 to be one of [ 401, 403 ]
- B5: `GET /api/admin/orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":77,"user_id":100,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:52","user_name":null},{"id":76,"user_id":98,"total_amount":60000000,"status":"pending","shipping_address":"123 Le Loi, TP.HCM"… (24316 ký tự)`
  - Fail B5 [CC] Không có đơn hàng nào thuộc `idR` được tạo ra trong hệ thống (K-16, K-17): số đơn có `user_id` = 100: expected 1 to equal +0

### TC-CHECKOUT-097

- B5: `GET /api/orders/my-orders`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":79,"user_id":101,"total_amount":null,"status":"pending","shipping_address":"456 Nguyen Hue, TP.HCM","created_at":"2026-12-08 07:31:53"},{"id":78,"user_id":101,"total_amount":null,"status":"canceled","shipping_address":"123 Le Loi, TP.HCM","created_at":"… (282 ký tự)`
  - Fail B5 [TL] `my-orders` có đúng 2 đơn: đơn `orderId1` giữ nguyên `status` = `"canceled"`, đơn `orderId2` có `status` = `"pending"`, `total_amount` = T2, `shipping… (221 ký tự): `total_amount` của đơn `orderId2`: expected +0 to equal 60000000
- B5: `GET /api/cart`, body `` → mã `200`, `application/json; charset=utf-8`, body `[{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1},{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]`
  - Fail B5 [TL] `GET /api/cart` trả mảng rỗng (K-09; SRS L108) (request 2/2): số phần tử; body: [{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1},{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}]: expected 2 to equal +0

### TC-CHECKOUT-098

- B3: `GET /api/orders/80`, body `` → mã `200`, `application/json; charset=utf-8`, body `{"id":80,"user_id":102,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:53"}`
  - Fail B3 [TL] Bị từ chối, không trả thông tin đơn hàng (`shipping_address`, `total_amount`) (SPEC L112, SEC-02): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B3 [CC] mã `401` (C-03): expected 200 to equal 401
- B4: `GET /api/orders/80`, body `` → mã `200`, `application/json; charset=utf-8`, body `{"id":80,"user_id":102,"total_amount":null,"status":"pending","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 07:31:53"}`
  - Fail B4 [TL] Bị từ chối, không trả thông tin đơn hàng của A cho B (SRS L166, OWASP API1): mã phải ngoài 2xx: expected 200 to not be within 200..299
  - Fail B4 [CC] mã thuộc `{403, 404}` (C-02): expected 200 to be one of [ 403, 404 ]

## Passed, có đề xuất: chi tiết từng test

### TC-CHECKOUT-099

- B2: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `200`, `application/json; charset=utf-8`, body `{"message":"Checkout successful","orderId":81}`
  - Fail B2 [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) (C-13): response có header X-Powered-By: Express: expected true to equal false
- B3: `POST /api/checkout`, body `{"shipping_address": "123 Le Loi, TP.HCM"}` → mã `401`, `application/json; charset=utf-8`, body `{"error":"Unauthorized"}`
  - Fail B3 [SL] Response không chứa header `X-Powered-By` (không phân biệt hoa/thường) (C-13): response có header X-Powered-By: Express: expected true to equal false

