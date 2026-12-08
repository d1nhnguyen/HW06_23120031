---
name: eshop-api-testgen
description: Sinh test case cho một endpoint REST từ đặc tả API, theo bốn lượt (phân hoạch và giá trị biên, chuyển trạng thái, bảo mật, schema và xử lý lỗi), có bảng oracle với mức căn cứ và điểm dừng chờ người duyệt. Dùng khi được yêu cầu sinh hoặc mở rộng bộ test API cho EShop hay một SUT có đặc tả tương tự.
---

# Sinh test API từ đặc tả

> **Nguồn:** SKILL.md này và `skill-design/pseudocode.md` do AI soạn theo quy trình đã chạy ba lần trong bài (login, checkout, admin order status), sinh viên rà soát và duyệt. Sơ đồ `skill-design/so_do.png` (file gốc `so_do.drawio`) do sinh viên vẽ bằng draw.io. Thiết kế đầy đủ ở `skill-design/pseudocode.md`.

Skill này sinh test case, không chạy test. Nó không gọi SUT và không đọc mã nguồn backend: kết quả mong đợi chỉ lấy từ tài liệu.

## Đầu vào

| Mục | Ví dụ | Thiếu thì |
|---|---|---|
| Endpoint | `PUT /api/admin/orders/:id/status` | Hỏi người dùng |
| Đặc tả | `spec/api_specification.md`, README của SUT | Dừng, báo thiếu |
| Tiền tố mã TC | `STATUS` | Lấy từ tên tài nguyên trong đường dẫn |
| Bảng oracle | `spec/00_oracle.md` | Lập mới ở bước 1 |
| Phát hiện audit cũ | `testcases/audit/*.md` | Bỏ qua bước đối chiếu |

## Các bước

Làm tuần tự. Ở mỗi dòng có chữ **Dừng**, trình bày kết quả, nêu các câu hỏi đã đánh số, và chờ người dùng trả lời trước khi làm tiếp.

1. **Oracle.** Trích nguyên văn mọi câu của đặc tả nói về endpoint, kèm tên file và số dòng. Lập bảng quyết định cho từng chỗ tài liệu thiếu, mơ hồ hoặc mâu thuẫn. Mỗi quyết định có mức căn cứ: Tài liệu (TL), Chuẩn chung (CC), Suy luận (SL). **Dừng.**
2. **Lượt G1, phân hoạch và giá trị biên.** Lập bảng lớp tương đương cho từng tham số, rồi **dừng**. Sau khi được duyệt, viết mỗi lớp một test vào `testcases/raw/<api>_G1_v1.md`.
3. **Lượt G2, chuyển trạng thái.** Lập ma trận trạng thái × sự kiện và bảng các chuỗi nhiều bước, rồi **dừng**. Viết test vào `…_G2_v1.md`.
4. **Lượt G3, bảo mật.** Lập bảng mối đe dọa theo OWASP API Security Top 10 và bảng những gì hộp đen không kiểm được, rồi **dừng**. Viết test vào `…_G3_v1.md`.
5. **Lượt G4, schema và xử lý lỗi.** Lập bảng trường hợp, đánh dấu chỗ trùng với ba lượt trước, rồi **dừng**. Viết test vào `…_G4_v1.md`.
6. **Gộp.** Nối bốn lượt thành `testcases/<api>.csv`. Hai test cùng request thì giữ test có nhiều assertion hơn. Đánh mã chính thức và sửa tham chiếu chéo. Ghi bảng ánh xạ và danh sách bị loại vào `testcases/<api>_gop.md`.
7. **Soát chéo.** Kiểm từng test theo danh sách ở mục dưới. Ghi bảng phát hiện và nhãn đề xuất vào `testcases/audit/<api>_audit.md`, với dòng nguồn nhãn "AI đề xuất; người duyệt". **Dừng.** Nếu người duyệt yêu cầu sửa: áp sửa vào CSV rồi soát lại và trình lại bảng phát hiện. Lặp tới khi người duyệt chấp nhận; chỉ khi đó mới điền cột nhãn và coi `testcases/<api>.csv` là bản chính thức.
8. **Phần để ngoài.** Gom những gì bốn lượt cố ý không phủ (liên API, đồng thời, tác dụng phụ không có trong tài liệu) thành danh sách gợi ý cho test do người viết thêm.

Nếu câu trả lời của người dùng làm đổi một quyết định oracle, cập nhật bảng oracle và `spec/openapi.yaml` trước khi viết test.

## Định dạng test

CSV 19 cột: `#`, `TC ID`, `Mã tạm`, `TC Title`, `Purpose / Objective`, `TC Area`, `Platform / Configuration`, `Precondition`, `Procedure / Step`, `Data`, `Expected Result`, `Test Type`, `Kỹ thuật`, `Nguồn oracle`, `Mức căn cứ`, `Remarks`, `Người thêm`, `Nhãn audit`, `Lý do audit`.

Mỗi dòng của Expected Result bắt đầu bằng số bước và mang đúng một nhãn:

| Nhãn | Dùng cho | Khi fail |
|---|---|---|
| `[SETUP]` | Bước dựng tiền điều kiện | Test là Blocked |
| `[TL]` | Điều tài liệu của SUT nói rõ | Bug |
| `[CC]` | Chuẩn chung: slide môn học, RFC, OWASP | Bug |
| `[SL]` | Suy luận của người kiểm thử | Đề xuất cải thiện |
| `[INFO]` | Ghi nhận ra console | Không tính |

## Quy tắc khi viết test

- `[SETUP]` chỉ đòi điều tài liệu nói rõ. Không dùng mã trạng thái ở mức SL trong `[SETUP]`.
- Không viết assertion "nếu… thì…". Khi có nhiều kết quả chấp nhận được, liệt kê đủ và coi mọi kết quả khác là fail.
- Mã trạng thái và trạng thái sau khi đọc lại là hai vế, mỗi vế có mức căn cứ riêng.
- Mỗi test tự đăng ký tài khoản và tự dựng dữ liệu. Không dùng chung dữ liệu giữa các test.
- Request có thay đổi dữ liệu phải có bước đọc lại, qua kênh không phụ thuộc vào thứ đang kiểm.
- Dữ liệu thử mà trường hợp xấu nhất đụng tới dữ liệu của test khác thì thu hẹp hoặc bỏ, và ghi thành giới hạn.
- Request có header rỗng, đường dẫn bất thường, body thô hoặc `Content-Type` lạ cần một `[SETUP]` kiểm request thực gửi đi.
- Ô tài liệu mâu thuẫn: ghi cả hai cách đọc kèm dòng dẫn vào Remarks.
- Giữ nguyên văn output đầu tiên của từng lượt trong `testcases/raw/`. Mọi sửa đổi đi qua bước soát chéo.

## Danh sách soát chéo

1. Mã oracle được dẫn có tồn tại, mức căn cứ khớp bảng oracle.
2. `[SETUP]` không dùng mã ở mức SL.
3. Không có assertion có điều kiện.
4. Tiền điều kiện không thừa, không thiếu.
5. Bước và dữ liệu đủ để người khác chạy lại.
6. Không trùng test khác.
7. Tham chiếu chéo đúng sau khi gộp.
8. Không làm hỏng dữ liệu của test khác.
9. Request thực gửi đi đúng như mô tả.
10. Không lặp lại phát hiện của các lần audit trước.

Nhãn đề xuất: `VALID`, `INCOMPLETE` (sửa được), `INVALID` (kết quả mong đợi sai hoặc không kiểm được).

## Điều skill không làm

- Không tự gán nhãn audit và không tự chốt mức căn cứ: đó là việc của người duyệt.
- Không thay được test do người viết thêm. Qua ba API của bài này, bốn lượt đều bỏ sót test liên API và test đồng thời.
- Không hiện thực collection và không chạy Newman. Việc đó do `scripts/build_collection.js` và các lệnh `npm run test:api*` đảm nhận.
