# API-3 `PUT /api/admin/orders/:id/status` — Gộp G1 → G4

Output của AI, chưa qua rà soát. Bản gộp là `testcases/api3_status.csv`; nội dung từng test giữ nguyên như ở các file `testcases/raw/api3_status_G{1..4}_v1.md`, để sinh viên audit.

## Cách gộp

- Thứ tự: G1, G2, G3, G4, giữ thứ tự trong từng lượt. K7 (đơn do admin đặt) là test cuối của G2 ngay từ bản thô (TC-STATUS-G2-30), nên đứng cuối phần G2.
- Mã chính thức `TC-STATUS-NNN` đánh liên tục sau khi loại test trùng: G1 là 001 → 034, G2 là 035 → 064, G3 là 065 → 082, G4 là 083 → 102. Cột `#` đánh lại theo thứ tự mới.
- Cột **Mã tạm** giữ mã của từng lượt (`TC-STATUS-G1-03`, …). Cột **Người thêm** = AI ở cả 102 dòng; hai cột audit để trống.
- Tham chiếu chéo tới test **còn lại** trong bản gộp được đổi sang mã chính thức (20 chỗ, đều ở cột Remarks):

  | Test chứa tham chiếu | Mã tạm trong bản thô | Mã trong CSV |
  |---|---|---|
  | TC-STATUS-005 (G1-07) | TC-STATUS-G1-06 | TC-STATUS-004 |
  | TC-STATUS-012 (G1-14) | TC-STATUS-G1-13 | TC-STATUS-011 |
  | TC-STATUS-033 (G1-38) | TC-STATUS-G1-33 | TC-STATUS-029 |
  | TC-STATUS-035 (G2-01) | TC-STATUS-G2-03 | TC-STATUS-037 |
  | TC-STATUS-037 (G2-03) | TC-STATUS-G2-01 | TC-STATUS-035 |
  | TC-STATUS-047 → 050 (G2-13 → 16) | TC-STATUS-G2-27 | TC-STATUS-061 |
  | TC-STATUS-051 → 054 (G2-17 → 20) | TC-STATUS-G2-28 | TC-STATUS-062 |
  | TC-STATUS-060 (G2-26) | TC-STATUS-G2-09 | TC-STATUS-043 |
  | TC-STATUS-061 (G2-27) | TC-STATUS-G2-13 → 16 | TC-STATUS-047 → 050 |
  | TC-STATUS-062 (G2-28) | TC-STATUS-G2-17 → 20 | TC-STATUS-051 → 054 |
  | TC-STATUS-076 (G3-12) | TC-STATUS-G1-06, 07 | TC-STATUS-004, 005 |
  | TC-STATUS-093 (G4-11) | TC-STATUS-G1-16 | TC-STATUS-014 |
  | TC-STATUS-100 (G4-18) | TC-STATUS-G3-16 | TC-STATUS-080 |
  | TC-STATUS-102 (G4-20) | TC-STATUS-G1-28 | TC-STATUS-025 |

  Các dãy dạng `→` đã được kiểm bằng script: không dãy nào bao trùm test bị loại, và khoảng cách giữa hai đầu dãy không đổi sau khi đánh mã chính thức.

- Tham chiếu chéo tới test **đã bị loại** không có mã chính thức nên giữ mã tạm (11 chỗ, đều ở cột Remarks). Tra test thay thế ở bảng "Test đã loại vì trùng":

  | Test chứa tham chiếu | Mã tạm được giữ | Test thay thế |
  |---|---|---|
  | TC-STATUS-010 (G1-12) | TC-STATUS-G1-01 | TC-STATUS-083 |
  | TC-STATUS-065 (G3-01) | TC-STATUS-G1-36 | TC-STATUS-086 |
  | TC-STATUS-083 (G4-01) | TC-STATUS-G1-01 | chính nó |
  | TC-STATUS-084 (G4-02) | TC-STATUS-G1-21 (2 lần) | chính nó |
  | TC-STATUS-085 (G4-03) | TC-STATUS-G1-29 (2 lần) | chính nó |
  | TC-STATUS-086 (G4-04) | TC-STATUS-G1-36 (2 lần) | chính nó |
  | TC-STATUS-087 (G4-05) | TC-STATUS-G1-02 (2 lần) | chính nó |

- Ngoài hai việc trên, thay đổi duy nhất là hình thức: `<br>` của bảng Markdown đổi thành xuống dòng trong ô CSV. Không sửa chữ nào khác trong nội dung test.
- CSV: UTF-8, mọi ô đặt trong nháy kép, dòng kết thúc bằng CRLF, 19 cột (18 cột của các lượt + Mã tạm), cùng thứ tự cột với `testcases/api1_login.csv` và `testcases/api2_checkout.csv`.

## Bảng ánh xạ mã tạm sang mã chính thức

| Mã tạm | Mã chính thức | Mã tạm | Mã chính thức | Mã tạm | Mã chính thức |
|---|---|---|---|---|---|
| TC-STATUS-G1-01 | loại → TC-STATUS-083 | TC-STATUS-G1-37 | TC-STATUS-032 | TC-STATUS-G3-04 | TC-STATUS-068 |
| TC-STATUS-G1-02 | loại → TC-STATUS-087 | TC-STATUS-G1-38 | TC-STATUS-033 | TC-STATUS-G3-05 | TC-STATUS-069 |
| TC-STATUS-G1-03 | TC-STATUS-001 | TC-STATUS-G1-39 | TC-STATUS-034 | TC-STATUS-G3-06 | TC-STATUS-070 |
| TC-STATUS-G1-04 | TC-STATUS-002 | TC-STATUS-G2-01 | TC-STATUS-035 | TC-STATUS-G3-07 | TC-STATUS-071 |
| TC-STATUS-G1-05 | TC-STATUS-003 | TC-STATUS-G2-02 | TC-STATUS-036 | TC-STATUS-G3-08 | TC-STATUS-072 |
| TC-STATUS-G1-06 | TC-STATUS-004 | TC-STATUS-G2-03 | TC-STATUS-037 | TC-STATUS-G3-09 | TC-STATUS-073 |
| TC-STATUS-G1-07 | TC-STATUS-005 | TC-STATUS-G2-04 | TC-STATUS-038 | TC-STATUS-G3-10 | TC-STATUS-074 |
| TC-STATUS-G1-08 | TC-STATUS-006 | TC-STATUS-G2-05 | TC-STATUS-039 | TC-STATUS-G3-11 | TC-STATUS-075 |
| TC-STATUS-G1-09 | TC-STATUS-007 | TC-STATUS-G2-06 | TC-STATUS-040 | TC-STATUS-G3-12 | TC-STATUS-076 |
| TC-STATUS-G1-10 | TC-STATUS-008 | TC-STATUS-G2-07 | TC-STATUS-041 | TC-STATUS-G3-13 | TC-STATUS-077 |
| TC-STATUS-G1-11 | TC-STATUS-009 | TC-STATUS-G2-08 | TC-STATUS-042 | TC-STATUS-G3-14 | TC-STATUS-078 |
| TC-STATUS-G1-12 | TC-STATUS-010 | TC-STATUS-G2-09 | TC-STATUS-043 | TC-STATUS-G3-15 | TC-STATUS-079 |
| TC-STATUS-G1-13 | TC-STATUS-011 | TC-STATUS-G2-10 | TC-STATUS-044 | TC-STATUS-G3-16 | TC-STATUS-080 |
| TC-STATUS-G1-14 | TC-STATUS-012 | TC-STATUS-G2-11 | TC-STATUS-045 | TC-STATUS-G3-17 | TC-STATUS-081 |
| TC-STATUS-G1-15 | TC-STATUS-013 | TC-STATUS-G2-12 | TC-STATUS-046 | TC-STATUS-G3-18 | TC-STATUS-082 |
| TC-STATUS-G1-16 | TC-STATUS-014 | TC-STATUS-G2-13 | TC-STATUS-047 | TC-STATUS-G4-01 | TC-STATUS-083 |
| TC-STATUS-G1-17 | TC-STATUS-015 | TC-STATUS-G2-14 | TC-STATUS-048 | TC-STATUS-G4-02 | TC-STATUS-084 |
| TC-STATUS-G1-18 | TC-STATUS-016 | TC-STATUS-G2-15 | TC-STATUS-049 | TC-STATUS-G4-03 | TC-STATUS-085 |
| TC-STATUS-G1-19 | TC-STATUS-017 | TC-STATUS-G2-16 | TC-STATUS-050 | TC-STATUS-G4-04 | TC-STATUS-086 |
| TC-STATUS-G1-20 | TC-STATUS-018 | TC-STATUS-G2-17 | TC-STATUS-051 | TC-STATUS-G4-05 | TC-STATUS-087 |
| TC-STATUS-G1-21 | loại → TC-STATUS-084 | TC-STATUS-G2-18 | TC-STATUS-052 | TC-STATUS-G4-06 | TC-STATUS-088 |
| TC-STATUS-G1-22 | TC-STATUS-019 | TC-STATUS-G2-19 | TC-STATUS-053 | TC-STATUS-G4-07 | TC-STATUS-089 |
| TC-STATUS-G1-23 | TC-STATUS-020 | TC-STATUS-G2-20 | TC-STATUS-054 | TC-STATUS-G4-08 | TC-STATUS-090 |
| TC-STATUS-G1-24 | TC-STATUS-021 | TC-STATUS-G2-21 | TC-STATUS-055 | TC-STATUS-G4-09 | TC-STATUS-091 |
| TC-STATUS-G1-25 | TC-STATUS-022 | TC-STATUS-G2-22 | TC-STATUS-056 | TC-STATUS-G4-10 | TC-STATUS-092 |
| TC-STATUS-G1-26 | TC-STATUS-023 | TC-STATUS-G2-23 | TC-STATUS-057 | TC-STATUS-G4-11 | TC-STATUS-093 |
| TC-STATUS-G1-27 | TC-STATUS-024 | TC-STATUS-G2-24 | TC-STATUS-058 | TC-STATUS-G4-12 | TC-STATUS-094 |
| TC-STATUS-G1-28 | TC-STATUS-025 | TC-STATUS-G2-25 | TC-STATUS-059 | TC-STATUS-G4-13 | TC-STATUS-095 |
| TC-STATUS-G1-29 | loại → TC-STATUS-085 | TC-STATUS-G2-26 | TC-STATUS-060 | TC-STATUS-G4-14 | TC-STATUS-096 |
| TC-STATUS-G1-30 | TC-STATUS-026 | TC-STATUS-G2-27 | TC-STATUS-061 | TC-STATUS-G4-15 | TC-STATUS-097 |
| TC-STATUS-G1-31 | TC-STATUS-027 | TC-STATUS-G2-28 | TC-STATUS-062 | TC-STATUS-G4-16 | TC-STATUS-098 |
| TC-STATUS-G1-32 | TC-STATUS-028 | TC-STATUS-G2-29 | TC-STATUS-063 | TC-STATUS-G4-17 | TC-STATUS-099 |
| TC-STATUS-G1-33 | TC-STATUS-029 | TC-STATUS-G2-30 | TC-STATUS-064 | TC-STATUS-G4-18 | TC-STATUS-100 |
| TC-STATUS-G1-34 | TC-STATUS-030 | TC-STATUS-G3-01 | TC-STATUS-065 | TC-STATUS-G4-19 | TC-STATUS-101 |
| TC-STATUS-G1-35 | TC-STATUS-031 | TC-STATUS-G3-02 | TC-STATUS-066 | TC-STATUS-G4-20 | TC-STATUS-102 |
| TC-STATUS-G1-36 | loại → TC-STATUS-086 | TC-STATUS-G3-03 | TC-STATUS-067 |  |  |

## Test đã loại vì trùng

Năm test G1 bị loại theo quyết định 1 khi duyệt bước 1 của G4: test G4 tương ứng dùng cùng request và là tập lớn hơn về assertion.

| Mã tạm bị loại | Tiêu đề | Trùng với | Lý do |
|---|---|---|---|
| TC-STATUS-G1-01 | Kiểm tra admin chuyển đơn `pending` sang `confirmed` thành công với mọi tham số hợp lệ | TC-STATUS-G4-01 = TC-STATUS-083 | Cùng request (đơn `pending` của R, `tokenAdmin`, body `{"status": "confirmed"}`). G4-01 có `[CC]` mã `200`, `[TL]` đọc lại thấy `confirmed`, và thay `[SL]` "body là JSON object" bằng `[SL]` "body là JSON object và validate được với `UpdateStatusSuccess`"; thêm `[CC]` `Content-Type`. Lớp I-V1, S-V1, H-V1 vẫn được phủ bởi G4-01 |
| TC-STATUS-G1-02 | Kiểm tra cập nhật trạng thái với mã đơn đúng định dạng nhưng không tồn tại | TC-STATUS-G4-05 = TC-STATUS-087 | Cùng request (`PUT …/999999/status`, `tokenAdmin`, body gốc). G4-05 có `[CC]` mã `404` và `[CC]` đơn của R vẫn `pending`; body lỗi viết dạng schema `Error`; thêm `[CC]` `Content-Type`. Lớp I-I1 vẫn được phủ |
| TC-STATUS-G1-21 | Kiểm tra cập nhật trạng thái với `status` ngoài tập 5 trạng thái | TC-STATUS-G4-02 = TC-STATUS-084 | Cùng request (`{"status": "approved"}`, `tokenAdmin`). G4-02 có `[CC]` mã `400`, `[TL]` đơn vẫn `pending`; body lỗi dạng schema; thêm `Content-Type`. Lớp S-I7 vẫn được phủ |
| TC-STATUS-G1-29 | Kiểm tra cập nhật trạng thái khi không gửi header `Authorization` | TC-STATUS-G4-03 = TC-STATUS-085 | Cùng request (không header `Authorization`). G4-03 có `[SETUP]` request thực gửi không có header, `[TL]` không đổi được trạng thái, `[CC]` mã `401`, `[TL]` đơn vẫn `pending`; body lỗi dạng schema; thêm `Content-Type`. Lớp H-I1 vẫn được phủ |
| TC-STATUS-G1-36 | Kiểm tra tài khoản thường, kể cả chủ đơn, không cập nhật được trạng thái đơn | TC-STATUS-G4-04 = TC-STATUS-086 | Cùng request (`tokenR`, đơn của chính R). G4-04 có `[TL]` không đổi được trạng thái, `[CC]` mã `403`, `[TL]` đơn vẫn `pending`; body lỗi dạng schema; thêm `Content-Type`. Lớp H-I8 vẫn được phủ |

Năm cặp đã được so bằng script: Precondition và B1 → B7 của Procedure giống hệt sau khi bỏ số thứ tự test trong tên và email tài khoản (riêng G1-02 và G4-05 khác một câu cùng nghĩa ở cuối Precondition: "SUT vừa reset, có ít hơn 999999 đơn" và "SUT có ít hơn 999999 đơn"). Về assertion, test G4 có mọi assertion của test G1, với hai khác biệt về cách viết:

- Body lỗi: G1 viết "Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace"; G4 viết "Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace". Cùng nội dung, cùng mức CC (quyết định 1 của G4, theo phát hiện 6 của audit API-2).
- G1-01 dẫn `(S-R3, S-R6; SRS L145–156, L221)` cho trạng thái `confirmed`, G4-01 dẫn `(S-R6; SRS L145–156, L221)`. Cùng mức TL, chỉ thiếu mã S-R3 trong ngoặc.

Các cặp gần trùng được **giữ cả hai** vì khác request, khác trạng thái trước request, hoặc khác mục tiêu:

| Cặp | Vì sao giữ |
|---|---|
| G4-01 (083) và G3-17 (081) | Cùng request thành công. G3-17 kiểm không lộ trường nhạy cảm và header; G4-01 kiểm schema và `Content-Type` |
| G2-21 (055) và G4-01 (083) | G2-21 cũng có bước `pending → confirmed` làm bước đang kiểm, nhưng mục tiêu là gửi lặp lần hai (ô CC, gộp K3) |
| G2-09 (043) và G2-26 (060) | Cùng bước `confirmed → delivered` bị từ chối; G2-26 (K4) kiểm thêm phép chuyển hợp lệ sau đó |
| G2-13 → 20 (047 → 054) và G2-27, 28 (061, 062) | Từng request trùng nhau; ô đơn lẻ cô lập lỗi, chuỗi kiểm thêm việc lần từ chối trước không làm lần sau khác đi (quyết định 4 của G2) |
| G1-15 (013) và G4-07 (089) | G1-15 gửi object rỗng `{}`; G4-07 không có body |
| G1-16 (014) và G4-11 (093) | G1-16 gửi `{"status": null}`; G4-11 gửi body là `null` |
| G1-28 (025) và G4-20 (102) | G1-28 kiểm `status` dài 10 000 ký tự ở tầng nghiệp vụ; G4-20 gửi body khoảng 200 kB để chạm giới hạn của tầng phân giải |
| G3-16 (080) và G4-18 (100) | G3-16 kiểm trường thừa nhắm vào thuộc tính của đơn; G4-18 kiểm trường thừa vô hại |
| G3-07 (071) và G4-03 (085) | Cùng không có token; G3-07 nhắm đơn không tồn tại để kiểm thứ tự `401` trước `404` (S-12) |
| G3-09 (073) và G4-04 (086) | Cùng `tokenR` trên đơn của R; G3-09 gửi `status` không hợp lệ để kiểm `403` trước `400` (S-12) |
| G3-10 (074) và G4-05 (087) | Cùng đơn không tồn tại với `tokenAdmin`; G3-10 gửi `status` không hợp lệ để kiểm `400` trước `404` (S-12) |
| G3-14, 15 (078, 079) và các test `Content-Type` của G4 | G3 kiểm phản chiếu payload; G4 kiểm schema và `Content-Type` cho từng loại lỗi |

## Số lượng

| Lượt | Sinh ra | Loại | Còn lại | Mã chính thức |
|---|---|---|---|---|
| G1 phân hoạch tương đương và giá trị biên | 39 | 5 | 34 | 001 → 034 |
| G2 chuyển trạng thái | 30 | 0 | 30 | 035 → 064 |
| G3 bảo mật | 18 | 0 | 18 | 065 → 082 |
| G4 schema và xử lý lỗi | 20 | 0 | 20 | 083 → 102 |
| **Tổng** | **107** | **5** | **102** | |

Theo cột Kỹ thuật của bản gộp:

| Kỹ thuật | Số test |
|---|---|
| EP (phân hoạch tương đương) | 26 |
| BVA (giá trị biên) | 8 |
| Chuyển trạng thái | 30 |
| Bảo mật | 18 (OWASP API2 3, API2 + API5 2, API5 3, API1 + API5 1, API3 + API8 1, API8 3, API4 1, SQL injection 3, mass assignment 1) |
| Schema | 5 (response thành công 1, response lỗi 4) |
| Xử lý lỗi | 15 (body hỏng hoặc không phải object 6, `Content-Type` của request 3, HTTP method 3, trường thừa 1, khóa trùng 1, kích thước body 1) |
| **Tổng** | **102** |

Theo cột Test Type: 40 Negative, 9 Boundary, 30 State transition, 18 Security, 5 Schema. Không còn test Positive nào: test Positive duy nhất (G1-01) đã được thay bằng G4-01, mang Test Type là Schema.

## Lưu ý cho bước Execute và audit

- TC-STATUS-010 (G1-12, mã `idDon + 1`) cần chạy tuần tự: không request nào được tạo đơn giữa bước checkout và request đang kiểm.
- TC-STATUS-064 (G2-30, K7) để lại một đơn `confirmed` của tài khoản seed admin và cần SUT vừa reset (giỏ admin trống); chạy cuối phần G2.
- TC-STATUS-070 (G3-06, J5) có bước chờ 1 giây; TC-STATUS-082 (G3-18, B1) gửi 20 request liên tiếp, nên chạy cuối phần G3.
- Các câu Expected Result chưa có luật trong `postman/defs/assertion_rules.js` được liệt kê ở cuối từng file bản thô.
- Tham chiếu tới năm test đã loại vẫn ghi mã tạm (xem "Cách gộp").

## Extend: 5 test do sinh viên bổ sung

Sinh viên viết ý tưởng và cột Remarks; AI chỉ hoàn thiện định dạng theo mẫu G1 → G4 (tách bước `[SETUP]`, mỗi bước một dòng Expected Result, mỗi assertion một nhãn). Cột "Người thêm" = SV.

| Mã tạm | Mã chính thức | Tên | Kỹ thuật | Test Type | Mức căn cứ |
|---|---|---|---|---|---|
| TC-STATUS-SV-01 | TC-STATUS-103 | Kiểm tra tính nhất quán khi hai request của Admin đồng thời đổi cùng một đơn `confirmed` sang `shipping` và `canceled` | Chuyển trạng thái × kiểm thử đồng thời (race condition) | State transition | TL, SL, CC |
| TC-STATUS-SV-02 | TC-STATUS-104 | Kiểm tra Admin bị từ chối chuyển đơn sang `confirmed` sau khi User đã hủy đơn `pending` qua `PUT /api/orders/:id/cancel` | Chuyển trạng thái liên API (User Cancel × Admin Status) | State transition | TL, SL, CC |
| TC-STATUS-SV-03 | TC-STATUS-105 | Kiểm tra `PUT /api/admin/orders/:id/status` xử lý ổn định khi cập nhật đơn của tài khoản đã bị Admin xóa | Kiểm thử toàn vẹn dữ liệu liên API (Delete User × Admin Status) | Negative | CC, SL |
| TC-STATUS-SV-04 | TC-STATUS-106 | Kiểm tra trạng thái đơn sau khi Admin cập nhật khớp hoàn toàn giữa `GET /api/admin/orders` và `GET /api/orders/my-orders` | Đối chiếu chéo tác dụng phụ liên API | Positive | TL, CC |
| TC-STATUS-SV-05 | TC-STATUS-107 | Kiểm tra User đọc `GET /api/orders/:id` thấy đúng trạng thái mới nhất và các trường dữ liệu đơn không bị thay đổi sau nhiều lần Admin chuyển trạng thái | Kiểm chứng tác dụng phụ đầu-cuối (Admin Status × Get Order Detail) | Positive | TL, CC |

Cột Remarks của sinh viên (nguyên văn, trước khi AI bổ sung ghi chú ở 103):

- **TC-STATUS-103**: Vì sao AI bỏ sót: Ma trận 5×5 và các chuỗi ở lượt G2 chỉ mô hình hóa chuyển đổi tuần tự từng sự kiện một, không xét hai chuyển đổi xung đột gửi đồng thời lên cùng một đơn hàng.
- **TC-STATUS-104**: Vì sao AI bỏ sót: Lượt G2 chỉ dùng chính `PUT /api/admin/orders/:id/status` để đưa đơn tới trạng thái nguồn, không phối hợp với endpoint hủy của User (`PUT /api/orders/:id/cancel`) do nằm ngoài phạm vi prompt của API-3.
- **TC-STATUS-105**: Vì sao AI bỏ sót: Mục S-17 trong bảng oracle ban đầu loại trường hợp đơn của user đã xóa ra khỏi phạm vi vì SPEC không quy định hành vi cascade delete, nên AI không sinh test cho kịch bản này.
- **TC-STATUS-106**: Vì sao AI bỏ sót: Ở các lượt G1–G4, AI chọn cố định một endpoint đọc lại duy nhất (`GET /api/orders/my-orders`) cho toàn bộ test, không đối chiếu chéo tính đồng nhất dữ liệu giữa góc nhìn Admin (`GET /api/admin/orders`) và góc nhìn User.
- **TC-STATUS-107**: Vì sao AI bỏ sót: AI chỉ dùng `GET /api/orders/my-orders` làm kênh đọc lại mặc định trong G1–G4, không kiểm tra endpoint chi tiết `GET /api/orders/:id` xem trạng thái mới và các thuộc tính bất biến của đơn có được phản ánh đúng hay không.

Ghi chú AI thêm vào cuối Remarks của TC-STATUS-103: nhánh `shipping` thắng phụ thuộc S-02 và cách đọc ngược của SRS L161; B11 chỉ kiểm được khi B10 có đúng một request `200`, nếu không thì đánh dấu Skipped; test chạy lặp 20 lần.

TC-STATUS-105 dựa trên quyết định S-17 đã bổ sung trong `spec/00_oracle.md`: tài liệu không cho kết quả mong đợi với đơn của tài khoản đã bị xóa, nên test chỉ assert không `500` (Chuẩn chung) và tính nhất quán (Suy luận).

Tổng sau Extend: 107 test (102 AI + 5 SV).
