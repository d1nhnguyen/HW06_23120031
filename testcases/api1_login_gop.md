# API-1 `POST /api/login` — Gộp G1 → G4

Output của AI, chưa qua rà soát. Bản gộp là `testcases/api1_login.csv`; nội dung từng test giữ nguyên như ở các file `testcases/raw/api1_login_G{1..4}_v1.md`, kể cả những chỗ đã biết là sai, để sinh viên audit.

## Cách gộp

- Thứ tự: G1, G2, G3, G4, giữ thứ tự trong từng lượt.
- Mã chính thức `TC-LOGIN-NNN` đánh liên tục. Dùng ba chữ số vì có 113 test, vượt quá hai chữ số của quy ước `TC-LOGIN-01`.
- Cột **Mã tạm** giữ mã của từng lượt (`TC-LOGIN-G1-01`, …). Các tham chiếu chéo trong cột Remarks và Expected Result vẫn dùng mã tạm.
- Thay đổi duy nhất về hình thức: `<br>` của bảng Markdown đổi thành xuống dòng trong ô CSV. Không sửa chữ nào trong nội dung test.
- CSV: UTF-8, mọi ô đặt trong nháy kép, 19 cột (18 cột của các lượt + Mã tạm).

## Test đã loại vì trùng

| Mã tạm bị loại | Tiêu đề | Trùng với | Lý do |
|---|---|---|---|
| TC-LOGIN-G1-02 | Kiểm tra đăng nhập thành công khi dùng email của tài khoản admin | TC-LOGIN-G4-02 = TC-LOGIN-093 | Cùng request (tài khoản seed admin, mật khẩu đúng). G4-02 có mọi assertion của G1-02 (mã `200`, `token` ba phần, `user`, `role = "admin"`, trường bị cấm) và thêm kiểm kiểu bằng schema, `Content-Type`. |
| TC-LOGIN-G1-25 | Kiểm tra đăng nhập bị từ chối khi mật khẩu khác hẳn mật khẩu đúng | TC-LOGIN-G4-04 = TC-LOGIN-095 | Cùng request (tài khoản riêng, mật khẩu sai `SaiMatKhau9!`). G4-04 có mọi assertion của G1-25 (mã `401`, không có token, không `500`, body lỗi JSON) và thêm validate schema `Error`, `Content-Type`. Lớp P-I1 vẫn được phủ bởi G4-04. |
| TC-LOGIN-G1-32 | Kiểm tra đăng nhập bị từ chối khi không gửi trường `password` | TC-LOGIN-G4-03 = TC-LOGIN-094 | Cùng request (tài khoản riêng, không gửi `password`). G4-03 có mọi assertion của G1-32 (mã `400`, không có token, không `500`, body lỗi JSON) và thêm validate schema `Error`, `Content-Type`. Lớp P-I8 vẫn được phủ bởi G4-03. |

Tiêu chí loại: cùng tiền điều kiện, cùng request, và mọi assertion của test bị loại đều có trong test được giữ. Test được giữ không bị sửa.

Các cặp gần trùng được **giữ cả hai** vì khác tài khoản, khác request hoặc khác mục tiêu:

| Cặp | Vì sao giữ |
|---|---|
| G1-01 và G4-01 | G1-01 dùng tài khoản seed `test@eshop.com` (lớp E-V1); G4-01 dùng tài khoản riêng và kiểm bằng schema |
| G1-05 và G3-28 | G1-05 kiểm một response của email không tồn tại; G3-28 so hai response với nhau |
| G2-06 và G2-13 | G2-06 kiểm chính lần sai thứ 3; G2-13 kiểm hai lần đăng nhập đúng liên tiếp trong lúc khóa |
| G2-13 và G4-05 | Cùng chuỗi dựng trạng thái khóa; G4-05 kiểm schema và `Content-Type` của response khóa |
| G1-12, G1-32 (đã loại) và G4-09 | G1-12 thiếu `email`, G4-03 thiếu `password`, G4-09 thiếu cả hai (`{}`) |
| G3-08, G3-09, G3-10 và G4-20, G4-21 | G3 kiểm trường thừa nhạy cảm; G4 kiểm trường thừa thông thường |

## Số lượng

| Lượt | Sinh ra | Loại | Còn lại |
|---|---|---|---|
| G1 phân hoạch tương đương và giá trị biên | 43 | 3 | 40 |
| G2 chuyển trạng thái | 21 | 0 | 21 |
| G3 bảo mật | 30 | 0 | 30 |
| G4 schema và xử lý lỗi | 22 | 0 | 22 |
| **Tổng** | **116** | **3** | **113** |

Theo cột Kỹ thuật của bản gộp:

| Kỹ thuật | Số test |
|---|---|
| EP (phân hoạch tương đương) | 29 |
| BVA (giá trị biên) | 11 |
| Chuyển trạng thái | 21 (trong đó 3 test kèm BVA thời gian) |
| Bảo mật | 30 |
| Schema | 5 |
| Xử lý lỗi | 17 |
| **Tổng** | **113** |

## Lỗi đã biết, cố ý chưa sửa

- 10 test G2 (G2-10, G2-13 → G2-21): `[SETUP]` của lần sai thứ 3 dùng tập mã `{401, 423, 429}` thay vì chỉ "bị từ chối".
- G2-21: sau khi chờ 32 giây không có bước nào chứng minh tài khoản đã mở khóa.
- Tham chiếu chéo giữa các test vẫn ghi mã tạm, chưa đổi sang mã chính thức.
