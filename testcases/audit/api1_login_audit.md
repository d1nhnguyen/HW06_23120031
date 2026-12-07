# Audit test case API-1 `POST /api/login`

| Mục                | Nội dung                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Đối tượng          | `testcases/api1_login.csv`, bản gộp G1 → G4 do AI sinh (113 test, commit `a1b94f1`)                                         |
| Bản thô giữ nguyên | `testcases/raw/api1_login_G1_v1.md` → `G4_v1.md`, và CSV ở commit `a1b94f1`                                                 |
| Nhãn               | Điểm nghi vấn và nhãn gợi ý do AI soát chéo; sinh viên rà soát, quyết định nhãn; phiên AI chỉ áp bản sửa vào CSV và ghi lại |
| Cách ghi           | Cột "Nhãn audit" và "Lý do audit" của CSV; file này tóm tắt                                                                 |

## Số lượng theo nhãn

| Nhãn                    | Số test | Test                                                             |
| ----------------------- | ------- | ---------------------------------------------------------------- |
| INVALID                 | 10      | 050, 053 → 061                                                   |
| INCOMPLETE              | 17      | 006, 011 → 016, 069, 071, 072, 073, 077, 078, 099, 107, 111, 112 |
| VALID, có ghi chú       | 3       | 029, 051, 090                                                    |
| VALID                   | 83      | các test còn lại (bảng "Nhãn VALID theo nhóm")                   |
| **Tổng**                | **113** |                                                                  |

TC-LOGIN-061 có hai phát hiện (một INVALID, một INCOMPLETE) và được ghi nhãn nặng hơn là INVALID.

83 test còn lại không có phát hiện nào trong bản rà soát. Sinh viên xác nhận nhãn VALID cho cả 83 test; lý do ghi theo nhóm lượt sinh, chép nguyên văn vào cột "Lý do audit" của CSV.

## Nhãn VALID theo nhóm

| Nhóm | Số test | Test | Lý do |
| ---- | ------- | ---- | ----- |
| G1 (lớp hợp lệ) | 3 | 001 → 003 | Lớp hợp lệ, giá trị đại diện khớp bảng bước 1 đã duyệt; kết quả mong đợi dẫn đúng quyết định oracle; assertion tách đúng mức. |
| G1 (lớp không hợp lệ và biên) | 29 | 004, 005, 007 → 010, 017 → 028, 030 → 040 | Lớp tương đương và giá trị đại diện khớp bảng bước 1 đã duyệt; mỗi test chỉ sai một tham số; kết quả mong đợi dẫn đúng quyết định oracle; assertion tách đúng mức. |
| G2 | 10 | 041 → 049, 052 | Chuỗi dựng trạng thái nguồn đúng với bảng trạng thái × sự kiện; trạng thái đích được xác nhận bằng chuỗi dò; `[SETUP]` không dùng mã cụ thể. |
| G3 | 21 | 062 → 067, 074 → 076, 079 → 089, 091 | Payload ghi nguyên văn, không phá dữ liệu; assertion "bị từ chối" ở mức Tài liệu tách khỏi mã cụ thể; dùng tài khoản riêng. |
| G3 (068, tài khoản seed) | 1 | 068 | Payload ghi nguyên văn, không phá dữ liệu; assertion "bị từ chối" ở mức Tài liệu tách khỏi mã cụ thể; dùng tài khoản seed với mật khẩu đúng theo quyết định duyệt bước 1, không đụng bộ đếm sai. |
| G3 (070, có đổi tham chiếu) | 1 | 070 | Payload ghi nguyên văn, không phá dữ liệu; assertion "bị từ chối" ở mức Tài liệu tách khỏi mã cụ thể; dùng tài khoản riêng. Chỉ đổi mã tham chiếu chéo, không đổi nội dung test. |
| G4 | 18 | 092 → 098, 100 → 106, 108 → 110, 113 | Schema dẫn đúng tên trong `openapi.yaml`; response lỗi được kiểm cả body lẫn `Content-Type`; không trùng test của G1–G3. |
| **Tổng** | **83** | | |

## Các phát hiện và bản sửa

| #   | Test                     | Phát hiện                                                                                                                                                                                                                                   | Nhãn                                | Đã sửa gì trong CSV                                                                                                                                                                                                                               |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 050, 053 → 061 (10 test) | `[SETUP]` của lần sai thứ 3 đòi mã thuộc `{401, 423, 429}`, là mức Suy luận. SUT khóa đúng nhưng trả mã khác thì cả 10 test thành Blocked oan. Trái với ràng buộc "bị từ chối không dựa vào mã khóa cụ thể" đã giao cho AI ở chính lượt G2. | INVALID                             | Cột Expected Result: `[SETUP] bị từ chối, mã thuộc {401, 423, 429}` → `[SETUP] bị từ chối`.                                                                                                                                                       |
| 2   | 061                      | Sau khi chờ 32 giây, không bước nào chứng minh tài khoản đã mở khóa; test pass cả khi SUT khóa quá 30 giây.                                                                                                                                 | INCOMPLETE (gộp vào INVALID ở trên) | Thêm bước B5: đăng nhập đúng ở giây 32, mong đợi `[TL] 200`, có `token`. Ba lần sai và lần kiểm cuối dời thành B6 → B9. Sửa Remarks: kết quả không còn phụ thuộc cách đọc L-09.                                                                   |
| 3   | 006, 011 → 016 (7 test)  | Đăng ký tài khoản R nhưng request không gửi email của R; tiền điều kiện thừa.                                                                                                                                                               | INCOMPLETE                          | Precondition: bỏ bước đăng ký, ghi "không dùng tài khoản nào". Remarks: ghi rõ `Rieng123!` trong Data không thuộc tài khoản nào; ở 006 bỏ câu "email của R bị làm hỏng".                                                                          |
| 4   | 072, 073, 077, 078       | Như phát hiện 3, và Remarks ghi "mật khẩu sai của R" trong khi request không nhắm vào R.                                                                                                                                                    | INCOMPLETE                          | Bỏ bước `[SETUP]` đăng ký và dòng assertion của nó; đánh lại số bước (B2 → B1). Remarks: "mật khẩu sai của R" → "một chuỗi bất kỳ, không phải mật khẩu của tài khoản nào".                                                                        |
| 5   | 069, 071, 111, 112       | Assertion có điều kiện ("nếu `200` thì…"); điều kiện không xảy ra thì pass mà không kiểm gì.                                                                                                                                                | INCOMPLETE                          | Thay bằng assertion liệt kê đủ hai kết quả được chấp nhận: (a) bị từ chối với mã 4xx và không có token; (b) `200` kèm điều kiện cụ thể của từng test. Mọi kết quả khác là fail. Ở 071, phần `[SL]` về `id` được đánh dấu Skipped khi rơi vào (a). |
| 6   | 099, 107                 | Body rỗng và không gửi `Content-Type`: Postman tự thêm header khi có body, nên test phải ghi cách tắt hành vi đó, nếu không request gửi đi sẽ khác mô tả.                                                                                   | INCOMPLETE                          | Procedure ghi cách dựng request trong Postman: 099 dùng Body = none và tự thêm `Content-Type`; 107 tắt header tự sinh (`protocolProfileBehavior.disabledSystemHeaders`). Thêm assertion `[SETUP]` kiểm request thực gửi đi qua Postman Console.   |
| 7   | 029                      | `abc` cùng lớp tương đương với "mật khẩu sai, không rỗng"; không kiểm thêm gì.                                                                                                                                                              | VALID, ghi chú trùng lớp            | Không sửa.                                                                                                                                                                                                                                        |
| 8   | 051 và 090               | Cùng kiểm "sai nhiều lần với email không tồn tại".                                                                                                                                                                                          | VALID, ghi chú trùng một phần       | Không sửa.                                                                                                                                                                                                                                        |
| 9   | Mọi test                 | Tham chiếu chéo trong Remarks còn dùng mã tạm.                                                                                                                                                                                              | —                                   | Rà toàn bộ CSV (trừ cột "Mã tạm"): chỉ có 1 tham chiếu, `G2-06` ở Remarks của TC-LOGIN-070, đã đổi thành `TC-LOGIN-046`.                                                                                                                          |

## Sửa theo từng test

| Test         | Mã tạm | Nhãn       | Đã sửa                                                                                                                                                                                       |
| ------------ | ------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-LOGIN-006 | G1-07  | INCOMPLETE | Bỏ bước đăng ký tài khoản khỏi Precondition; Remarks ghi rõ mật khẩu trong Data không thuộc tài khoản nào.                                                                                   |
| TC-LOGIN-011 | G1-12  | INCOMPLETE | Bỏ bước đăng ký tài khoản khỏi Precondition; Remarks ghi rõ mật khẩu trong Data không thuộc tài khoản nào.                                                                                   |
| TC-LOGIN-012 | G1-13  | INCOMPLETE | Bỏ bước đăng ký tài khoản khỏi Precondition; Remarks ghi rõ mật khẩu trong Data không thuộc tài khoản nào.                                                                                   |
| TC-LOGIN-013 | G1-14  | INCOMPLETE | Bỏ bước đăng ký tài khoản khỏi Precondition; Remarks ghi rõ mật khẩu trong Data không thuộc tài khoản nào.                                                                                   |
| TC-LOGIN-014 | G1-15  | INCOMPLETE | Bỏ bước đăng ký tài khoản khỏi Precondition; Remarks ghi rõ mật khẩu trong Data không thuộc tài khoản nào.                                                                                   |
| TC-LOGIN-015 | G1-16  | INCOMPLETE | Bỏ bước đăng ký tài khoản khỏi Precondition; Remarks ghi rõ mật khẩu trong Data không thuộc tài khoản nào.                                                                                   |
| TC-LOGIN-016 | G1-17  | INCOMPLETE | Bỏ bước đăng ký tài khoản khỏi Precondition; Remarks ghi rõ mật khẩu trong Data không thuộc tài khoản nào.                                                                                   |
| TC-LOGIN-029 | G1-31  | VALID      | Không sửa nội dung.                                                                                                                                                                          |
| TC-LOGIN-050 | G2-10  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-051 | G2-11  | VALID      | Không sửa nội dung.                                                                                                                                                                          |
| TC-LOGIN-053 | G2-13  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-054 | G2-14  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-055 | G2-15  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-056 | G2-16  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-057 | G2-17  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-058 | G2-18  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-059 | G2-19  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-060 | G2-20  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token).                                                                                                       |
| TC-LOGIN-061 | G2-21  | INVALID    | `[SETUP]` của lần sai thứ 3 chỉ còn "bị từ chối" (mã không thuộc 2xx, không có token). Thêm bước B5: đăng nhập đúng ở giây 32 phải trả `200`; ba lần sai và lần kiểm cuối dời thành B6 → B9. |
| TC-LOGIN-069 | G3-08  | INCOMPLETE | Thay assertion có điều kiện bằng assertion liệt kê đủ hai kết quả được chấp nhận; mọi kết quả khác là fail.                                                                                  |
| TC-LOGIN-070 | G3-09  | VALID      | Tham chiếu chéo `G2-06` đổi thành mã chính thức `TC-LOGIN-046`.                                                                                                                              |
| TC-LOGIN-071 | G3-10  | INCOMPLETE | Thay assertion có điều kiện bằng assertion liệt kê đủ hai kết quả được chấp nhận; mọi kết quả khác là fail. Phần `[SL]` về `id` được đánh dấu Skipped khi request bị từ chối.                |
| TC-LOGIN-072 | G3-11  | INCOMPLETE | Bỏ bước `[SETUP]` đăng ký và dòng assertion của nó; đánh lại số bước; sửa Remarks.                                                                                                           |
| TC-LOGIN-073 | G3-12  | INCOMPLETE | Bỏ bước `[SETUP]` đăng ký và dòng assertion của nó; đánh lại số bước; sửa Remarks.                                                                                                           |
| TC-LOGIN-077 | G3-16  | INCOMPLETE | Bỏ bước `[SETUP]` đăng ký và dòng assertion của nó; đánh lại số bước; sửa Remarks.                                                                                                           |
| TC-LOGIN-078 | G3-17  | INCOMPLETE | Bỏ bước `[SETUP]` đăng ký và dòng assertion của nó; đánh lại số bước; sửa Remarks.                                                                                                           |
| TC-LOGIN-090 | G3-29  | VALID      | Không sửa nội dung.                                                                                                                                                                          |
| TC-LOGIN-099 | G4-08  | INCOMPLETE | Procedure ghi cách dựng request trong Postman (Body = none, tự thêm `Content-Type`); thêm assertion `[SETUP]` kiểm request thực gửi đi.                                                      |
| TC-LOGIN-107 | G4-16  | INCOMPLETE | Procedure ghi cách tắt header tự sinh của Postman; thêm assertion `[SETUP]` kiểm request thực gửi đi.                                                                                        |
| TC-LOGIN-111 | G4-20  | INCOMPLETE | Thay assertion có điều kiện bằng assertion liệt kê đủ hai kết quả được chấp nhận; mọi kết quả khác là fail.                                                                                  |
| TC-LOGIN-112 | G4-21  | INCOMPLETE | Thay assertion có điều kiện bằng assertion liệt kê đủ hai kết quả được chấp nhận; mọi kết quả khác là fail.                                                                                  |

## Việc còn lại

- Cách dựng request ở 099 và 107 dựa trên hành vi của Postman; cần kiểm lại bằng Postman Console khi hiện thực collection, trước khi tin vào kết quả của hai test này.
- 029, 051, 090 được giữ nguyên dù trùng lớp hoặc trùng một phần.
- Không test nào bị xóa; số test vẫn là 113.
