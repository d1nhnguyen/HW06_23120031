# API-2: nhóm hiện tượng của các test Failed

> Viết tay từ lần chạy chính thức ngày 08/12/2026 (kết quả ở commit `179b122`): `reports/api2_*.json` và bảng do script sinh ở `reports/api2_tong_hop.md`. File này không do `scripts/tong_hop.js` sinh ra, nên chạy lại script không làm thay đổi file. Các bug và issue ở cột "Bug" nằm trong `bugs/00_danh_sach.md`.

Bảng này chỉ phân tích, không đổi trạng thái của test nào. Mỗi assertion `[TL]` hoặc `[CC]` fail trong lần chạy chính thức được xếp vào nhóm theo hiện tượng thấy trong response (mã, body, kết quả đọc lại qua `GET /api/cart`, `GET /api/orders/my-orders`, `GET /api/admin/orders`). Assertion `[SL]` fail không được tính. TC-CHECKOUT-095 lấy lần lặp 1; cả 20 lần lặp cho cùng kết quả.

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

## Test Failed theo nhóm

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

## Test fail chỉ vì "giỏ không xóa" hoặc "`total_amount` lấy từ client"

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
