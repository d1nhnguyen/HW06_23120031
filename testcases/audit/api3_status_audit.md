# Audit test case API-3 `PUT /api/admin/orders/:id/status`

AI soát chéo và đề xuất nhãn; sinh viên duyệt. Ngày duyệt: 08/12/2026

| Mục                | Nội dung                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Đối tượng          | `testcases/api3_status.csv`, 102 test do AI sinh (TC-STATUS-001 → 102, bản gộp G1 → G4, commit `ed44c32`)                   |
| Bản thô giữ nguyên | `testcases/raw/api3_status_G1_v1.md` → `G4_v1.md`, và CSV ở commit `ed44c32`                                                 |
| Nhãn               | Điểm nghi vấn và nhãn gợi ý do AI soát chéo; sinh viên rà soát, quyết định nhãn; phiên AI chỉ áp bản sửa vào CSV và ghi lại |
| Cách ghi           | Cột "Nhãn audit" và "Lý do audit" của CSV; file này tóm tắt                                                                 |
| Đối chiếu          | Các loại lỗi đã gặp ở `api1_login_audit.md` và `api2_checkout_audit.md`                                                       |
| Điều kiện chạy     | API-3 chạy sau một lần reset SUT; không reset riêng trước TC-STATUS-064                                                      |

## Số lượng theo nhãn

| Nhãn              | Số test | Test                                                        |
| ----------------- | ------- | ----------------------------------------------------------- |
| INVALID           | 0       | —                                                           |
| INCOMPLETE        | 17      | 026, 028 → 030, 033, 034, 065, 072, 085, 086, 088 → 093, 095 |
| VALID, có ghi chú | 6       | 010, 064, 082, 083, 084, 087                                |
| VALID             | 79      | các test còn lại (bảng "Nhãn VALID theo nhóm")              |
| **Tổng**          | **102** |                                                             |

TC-STATUS-026 có hai phát hiện (1 và 5), cùng nhãn INCOMPLETE. Cột "Nhãn audit" của CSV ghi 17 INCOMPLETE và 85 VALID (gồm 6 test có ghi chú).

## Nhãn VALID theo nhóm

| Nhóm | Số test | Test | Lý do |
| ---- | ------- | ---- | ----- |
| G1 | 27 | 001 → 009, 011 → 025, 027, 031, 032 | Lớp tương đương và giá trị đại diện khớp bảng bước 1 đã duyệt; mỗi test chỉ sai một tham số; mã ở mức đúng quyết định duyệt; lớp chưa có oracle dùng assertion nhất quán; đọc lại bằng `tokenR`. |
| G2 | 29 | 035 → 063 | Trạng thái nguồn dựng bằng phép chuyển hợp lệ, mỗi phép là cặp `[SETUP]` 2xx và đọc lại; ô ⚠ ghi đủ hai cách đọc và dòng căn cứ; từ chối ở mức TL tách khỏi mã `400` mức SL. |
| G3 | 15 | 066 → 071, 073 → 081 | Payload ghi nguyên văn, không payload nào đổi được đơn ngoài đơn của test; nạn nhân là tài khoản riêng; giới hạn hộp đen và `[INFO]` đúng quyết định duyệt. Đã bỏ bước lưu `idR` không dùng (077 bỏ thêm `tongR`); không đổi nội dung test. |
| G4 | 8 | 094, 096 → 102 | Schema dẫn đúng tên trong `openapi.yaml`; mã chưa có oracle ở mức SL kèm assertion nhất quán; response lỗi kiểm cả body lẫn `Content-Type`. 097 → 099 thêm S-16 vào Nguồn oracle; không đổi nội dung test. |
| **Tổng** | **79** | | |

## Các phát hiện và bản sửa

| #   | Test | Phát hiện | Đối chiếu audit trước | Nhãn | Đã sửa gì trong CSV |
| --- | ---- | --------- | --------------------- | ---- | ------------------- |
| 1 | 026, 028, 029, 030, 033, 034, 085, 086 (8 test) | B7 đăng nhập admin và lưu `tokenAdmin`, nhưng request đang kiểm không dùng token đó: 026 gửi header rỗng, 028 gửi `Basic` (dựng từ mật khẩu), 029/030/033/034 gửi token giả, 085 không gửi `Authorization`, 086 gửi `tokenR`. Tiền điều kiện thừa. | API-1 phát hiện 3, 4 | INCOMPLETE | Precondition: "đăng nhập admin ở B7" → "không đăng nhập admin". Bỏ B7 và assertion `[SETUP]` của nó; đánh lại B8 → B7, B9 → B8 ở Procedure, Data, Expected Result. 027, 031, 032 giữ nguyên vì có gửi `tokenAdmin`. |
| 2 | 065, 072 | Biến `idB` gán hai lần: B3 lưu `id` tài khoản B, B8 lưu `id` đơn. Dễ dùng nhầm mã tài khoản làm mã đơn ở request đang kiểm, làm đổi đơn của người khác. | Mới | INCOMPLETE | B3 bỏ "lưu `id` là `idB`". |
| 3 | 089 | Procedure ghi Body = raw kiểu Text, Remarks ghi Body = none. | API-1 phát hiện 6 | INCOMPLETE | Procedure: không có body (Postman: Body = none, khai `Content-Type: application/json` ở tab Headers). Data: "Body: không có (0 byte)". `[SETUP]` B8 kiểm thêm header `Content-Type: application/json` thực gửi. Remarks bỏ câu Postman đã chuyển lên Procedure. |
| 4 | 088, 090, 091, 092, 093, 095 | Postman Body = raw kiểu Text tự sinh `Content-Type: text/plain`, trong khi test khai `application/json` (095: `application/x-www-form-urlencoded`). Không có `[SETUP]` kiểm request thực gửi đi; gửi nhầm kiểu nội dung thì test pass sai lý do. | API-1 phát hiện 6 | INCOMPLETE | Thêm vào đầu dòng B8 của Expected Result: `[SETUP]` request thực gửi đi có header `Content-Type` như khai và body đúng nguyên văn cột Data (kiểm ở Postman Console). |
| 5 | 026 | Remarks ghi "lớp này bị bỏ" khi Postman không gửi được header rỗng, khác cách ghi "test là Blocked" của các test còn lại. | Mới | INCOMPLETE (gộp với phát hiện 1) | Remarks: "… `[SETUP]` fail và test là Blocked; khi đó lớp H-I2 bị bỏ (quyết định duyệt 9)". |
| 6 | 010, 065, 083 → 087 | Remarks còn mã tạm của năm test G1 đã loại khi gộp. | API-2 phát hiện 7 | VALID, ghi chú (065, 085, 086 theo nhãn của phát hiện khác) | 010: `TC-STATUS-G1-01` → `TC-STATUS-083`. 065: `TC-STATUS-G1-36` → `TC-STATUS-086`. 083 → 087 giữ nguyên mã tạm của test mà chính nó thay. |
| 7 | 010 và 087 | Cùng lớp "đơn không tồn tại, mong đợi `404`"; 010 là giá trị biên, 087 là giá trị đại diện kèm kiểm schema. | API-1 phát hiện 8 | VALID, ghi chú trùng một phần | Không sửa. |
| 8 | 064 | Để lại một đơn `confirmed` và giỏ trống trên tài khoản seed `admin@eshop.com`. Precondition cũ đòi "SUT phải vừa reset". | API-2, dữ liệu và thứ tự chạy | VALID, ghi chú | Precondition: "SUT phải vừa reset" → "API-3 chạy sau một lần reset SUT; không reset riêng trước test này". Điều kiện giỏ admin trống (kiểm ở B2, không trống thì Blocked) giữ nguyên. |
| 9 | 082 | Gửi dồn 20 request. Nếu SUT giới hạn tần suất, TC-STATUS-083 chạy ngay sau có thể gặp `429` ở `[SETUP]`. | API-2, thứ tự chạy | VALID, ghi chú | Không thêm bước chờ. Gặp `429` thì 083 là Blocked (ghi ở Lý do audit của 082 và 083). |
| 10 | 083 | Không có lỗi về `[SETUP]`, assertion, mức căn cứ. Test chỉ dẫn `(S-R6; SRS L145–156, L221)`, không có mã S-R3 như G1-01, nhưng L221 là căn cứ của S-R3 và mọi test chuyển trạng thái thành công khác cũng ghi như vậy. Test Type đang là `Schema` trong khi CSV không có test `Positive` nào. | — | VALID, ghi chú | Test Type: `Schema` → `Positive / Schema`. |
| 11 | 065 → 082, 077, 085, 097 → 099 | Ghi chú nhỏ: G3 lưu `idR` mà không dùng; 077 lưu `tongR` mà không dùng; 085 ghi "response `Unauthorized`" trong khi các test `401` khác ghi "response `401`"; 097 → 099 đọc lại ở mức TL nhưng Nguồn oracle thiếu S-16. | — | Không đổi nhãn | Bỏ "lưu `id` là `idR`" ở B1 của 065 → 082. 077 bỏ `tongR` ở B6 và bỏ `total_amount` khỏi danh sách trường bắt buộc ở `[SETUP]` của B6, B9. 085: "response `Unauthorized`" → "response `401`". 097 → 099: thêm S-16 vào Nguồn oracle. |

## Sửa theo từng test

| Test | Mã tạm | Nhãn | Đã sửa |
| ---- | ------ | ---- | ------ |
| TC-STATUS-010 | G1-12 | VALID | Remarks: `TC-STATUS-G1-01` → `TC-STATUS-083`. |
| TC-STATUS-026 | G1-30 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước; Remarks ghi "test là Blocked". |
| TC-STATUS-028 | G1-32 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước. |
| TC-STATUS-029 | G1-33 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước. |
| TC-STATUS-030 | G1-34 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước. |
| TC-STATUS-033 | G1-38 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước. |
| TC-STATUS-034 | G1-39 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước. |
| TC-STATUS-064 | G2-30 | VALID | Precondition ghi "API-3 chạy sau một lần reset SUT; không reset riêng trước test này". |
| TC-STATUS-065 | G3-01 | INCOMPLETE | B3 bỏ lưu `idB`; B1 bỏ lưu `idR`; Remarks: `TC-STATUS-G1-36` → `TC-STATUS-086`. |
| TC-STATUS-066 → 071, 073 → 076, 078 → 081 | G3-02 → 07, G3-09 → 12, G3-14 → 17 | VALID | B1 bỏ lưu `idR`. |
| TC-STATUS-072 | G3-08 | INCOMPLETE | B3 bỏ lưu `idB`; B1 bỏ lưu `idR`. |
| TC-STATUS-077 | G3-13 | VALID | B1 bỏ lưu `idR`; B6 bỏ lưu `tongR`; bỏ `total_amount` khỏi danh sách trường ở `[SETUP]` của B6, B9. |
| TC-STATUS-082 | G3-18 | VALID | B1 bỏ lưu `idR`. |
| TC-STATUS-083 | G4-01 | VALID | Test Type: `Schema` → `Positive / Schema`. |
| TC-STATUS-084 | G4-02 | VALID | Không sửa nội dung. |
| TC-STATUS-085 | G4-03 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước; Nguồn oracle ghi "response `401`". |
| TC-STATUS-086 | G4-04 | INCOMPLETE | Bỏ đăng nhập admin (B7); đánh lại bước. |
| TC-STATUS-087 | G4-05 | VALID | Không sửa nội dung. |
| TC-STATUS-088 | G4-06 | INCOMPLETE | Thêm `[SETUP]` kiểm `Content-Type: application/json` và body thực gửi đi. |
| TC-STATUS-089 | G4-07 | INCOMPLETE | Procedure ghi Body = none và khai `Content-Type`; Data ghi không có body; `[SETUP]` kiểm thêm header; Remarks bỏ câu trùng. |
| TC-STATUS-090 | G4-08 | INCOMPLETE | Thêm `[SETUP]` kiểm `Content-Type: application/json` và body thực gửi đi. |
| TC-STATUS-091 | G4-09 | INCOMPLETE | Thêm `[SETUP]` kiểm `Content-Type: application/json` và body thực gửi đi. |
| TC-STATUS-092 | G4-10 | INCOMPLETE | Thêm `[SETUP]` kiểm `Content-Type: application/json` và body thực gửi đi. |
| TC-STATUS-093 | G4-11 | INCOMPLETE | Thêm `[SETUP]` kiểm `Content-Type: application/json` và body thực gửi đi. |
| TC-STATUS-095 | G4-13 | INCOMPLETE | Thêm `[SETUP]` kiểm `Content-Type: application/x-www-form-urlencoded` và body `status=confirmed` thực gửi đi. |
| TC-STATUS-097 → 099 | G4-15 → 17 | VALID | Thêm S-16 vào Nguồn oracle. |

## Đã kiểm, không có phát hiện

| Mục kiểm | Cách kiểm | Kết quả |
| -------- | --------- | ------- |
| `[SETUP]` dùng mã mức SL | Quét mọi dòng có `[SETUP]` trong Expected Result | Không có. |
| Assertion "nếu… thì…" | Quét chữ "nếu" ở Procedure, Expected Result, Precondition, Remarks | Không có trong assertion; các lần xuất hiện đều ở Remarks, giải thích Blocked hoặc lý do chọn giá trị. |
| Cột "Mức căn cứ" khớp nhãn trong Expected Result | So bằng script cho cả 102 test | Khớp hết. |
| Mã oracle được dẫn có trong `spec/00_oracle.md` | So bằng script | Có đủ. |
| Đọc lại đơn không phải đích của request (001 → 003, 006, 007, 011, 012, 071, 074, 087) | Đọc từng test | Không thừa: bước đọc lại chặn lỗi cập nhật không có điều kiện `WHERE`. |
| 080 đổi nhiều thuộc tính cùng lúc | Đọc test | Cố ý (mass assignment, quyết định duyệt 5); từng thuộc tính có assertion riêng. |
| Trùng giữa chuỗi và ô | 059 với 035 → 038, 060 với 043, 061 với 047 → 050, 062 với 051 → 054 | Đã duyệt giữ (quyết định duyệt 4 của G2). |
| Phá dữ liệu test khác | Đọc từng test | Mọi request chỉ nhắm vào đơn do chính test tạo, trừ 064 (phát hiện 8). |

## Việc còn lại

- Cách dựng request ở 088 → 093 và 095 dựa trên hành vi của Postman; cần kiểm lại bằng Postman Console khi hiện thực collection.
- `Positive / Schema` là giá trị Test Type ghép, chưa dùng ở API-1, API-2; thống kê theo Test Type phải tìm theo chuỗi con `Positive`.
- 010 và 087, cùng các cặp chuỗi và ô của G2, được giữ dù trùng một phần.
- Không test nào bị xóa; số test vẫn là 102.

## Extend

Năm test TC-STATUS-103 → 107 do sinh viên bổ sung sau audit (cột "Người thêm" = SV). AI không gắn nhãn audit cho các test này; cột "Nhãn audit" và "Lý do audit" để trống, như năm test SV của API-2.

| Mã | Mã tạm | Ghi chú |
|---|---|---|
| TC-STATUS-103 | TC-STATUS-SV-01 | Kiểm tra tính nhất quán khi hai request của Admin đồng thời đổi cùng một đơn `confirmed` sang `shipping` và `canceled` |
| TC-STATUS-104 | TC-STATUS-SV-02 | Kiểm tra Admin bị từ chối chuyển đơn sang `confirmed` sau khi User đã hủy đơn `pending` qua `PUT /api/orders/:id/cancel` |
| TC-STATUS-105 | TC-STATUS-SV-03 | Kiểm tra `PUT /api/admin/orders/:id/status` xử lý ổn định khi cập nhật đơn của tài khoản đã bị Admin xóa |
| TC-STATUS-106 | TC-STATUS-SV-04 | Kiểm tra trạng thái đơn sau khi Admin cập nhật khớp hoàn toàn giữa `GET /api/admin/orders` và `GET /api/orders/my-orders` |
| TC-STATUS-107 | TC-STATUS-SV-05 | Kiểm tra User đọc `GET /api/orders/:id` thấy đúng trạng thái mới nhất và các trường dữ liệu đơn không bị thay đổi sau nhiều lần Admin chuyển trạng thái |

AI chỉ hoàn thiện định dạng, không đổi ý tưởng: tách bước dựng dữ liệu theo mẫu `[SETUP]` của G1 → G4, mỗi bước một dòng Expected Result, mỗi assertion một nhãn. Các dòng dẫn `SPEC`/`SRS` trong Nguồn oracle đã kiểm lại với tài liệu, không dòng nào sai. TC-STATUS-105 kéo theo việc sửa S-17 trong `spec/00_oracle.md` và đồng bộ `spec/openapi.yaml`.

Cột Remarks của sinh viên (nguyên văn):

- **TC-STATUS-103**: Vì sao AI bỏ sót: Ma trận 5×5 và các chuỗi ở lượt G2 chỉ mô hình hóa chuyển đổi tuần tự từng sự kiện một, không xét hai chuyển đổi xung đột gửi đồng thời lên cùng một đơn hàng.
- **TC-STATUS-104**: Vì sao AI bỏ sót: Lượt G2 chỉ dùng chính `PUT /api/admin/orders/:id/status` để đưa đơn tới trạng thái nguồn, không phối hợp với endpoint hủy của User (`PUT /api/orders/:id/cancel`) do nằm ngoài phạm vi prompt của API-3.
- **TC-STATUS-105**: Vì sao AI bỏ sót: Mục S-17 trong bảng oracle ban đầu loại trường hợp đơn của user đã xóa ra khỏi phạm vi vì SPEC không quy định hành vi cascade delete, nên AI không sinh test cho kịch bản này.
- **TC-STATUS-106**: Vì sao AI bỏ sót: Ở các lượt G1–G4, AI chọn cố định một endpoint đọc lại duy nhất (`GET /api/orders/my-orders`) cho toàn bộ test, không đối chiếu chéo tính đồng nhất dữ liệu giữa góc nhìn Admin (`GET /api/admin/orders`) và góc nhìn User.
- **TC-STATUS-107**: Vì sao AI bỏ sót: AI chỉ dùng `GET /api/orders/my-orders` làm kênh đọc lại mặc định trong G1–G4, không kiểm tra endpoint chi tiết `GET /api/orders/:id` xem trạng thái mới và các thuộc tính bất biến của đơn có được phản ánh đúng hay không.
