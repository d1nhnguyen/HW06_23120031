# API-2 `POST /api/checkout` — Gộp G1 → G4

Output của AI, chưa qua rà soát. Bản gộp là `testcases/api2_checkout.csv`; nội dung từng test giữ nguyên như ở các file `testcases/raw/api2_checkout_G{1..4}_v1.md`, kể cả những chỗ đã biết là sai, để sinh viên audit.

## Cách gộp

- Thứ tự: G1, G2, G3, G4, giữ thứ tự trong từng lượt.
- Mã chính thức `TC-CHECKOUT-NNN` đánh liên tục sau khi loại test trùng: G1 là 001 → 046, G2 là 047 → 060, G3 là 061 → 083, G4 là 084 → 094. Cột `#` đánh lại theo thứ tự mới.
- Cột **Mã tạm** giữ mã của từng lượt (`TC-CHECKOUT-G1-02`, …).
- Tham chiếu chéo tới test **còn lại** trong bản gộp được đổi sang mã chính thức (3 chỗ, đều ở cột Remarks):

  | Test chứa tham chiếu | Mã tạm trong bản thô | Mã trong CSV |
  |---|---|---|
  | TC-CHECKOUT-055 (G2-09) | TC-CHECKOUT-G2-02 | TC-CHECKOUT-048 |
  | TC-CHECKOUT-081 (G3-21) | TC-CHECKOUT-G2-10 | TC-CHECKOUT-056 |
  | TC-CHECKOUT-094 (G4-11) | TC-CHECKOUT-G1-37 | TC-CHECKOUT-035 |

- Tham chiếu chéo tới test **đã bị loại** không có mã chính thức nên giữ mã tạm (5 chỗ, đều ở cột Remarks). Tra test thay thế ở bảng "Test đã loại vì trùng":

  | Test chứa tham chiếu | Mã tạm được giữ | Test thay thế |
  |---|---|---|
  | TC-CHECKOUT-048 (G2-02) | TC-CHECKOUT-G1-01 | TC-CHECKOUT-084 |
  | TC-CHECKOUT-053 (G2-07) | TC-CHECKOUT-G1-27 | TC-CHECKOUT-085 |
  | TC-CHECKOUT-084 (G4-01) | TC-CHECKOUT-G1-01 | chính nó |
  | TC-CHECKOUT-085 (G4-02) | TC-CHECKOUT-G1-27 | chính nó |
  | TC-CHECKOUT-086 (G4-03) | TC-CHECKOUT-G1-40 | chính nó |

- Ngoài hai việc trên, thay đổi duy nhất là hình thức: `<br>` của bảng Markdown đổi thành xuống dòng trong ô CSV. Không sửa chữ nào khác trong nội dung test.
- CSV: UTF-8, mọi ô đặt trong nháy kép, 19 cột (18 cột của các lượt + Mã tạm), cùng thứ tự cột với `testcases/api1_login.csv`.

## Test đã loại vì trùng

| Mã tạm bị loại | Tiêu đề | Trùng với | Lý do |
|---|---|---|---|
| TC-CHECKOUT-G1-01 | Kiểm tra đặt hàng thành công khi token, `total_amount` bằng tổng giỏ và `shipping_address` đều hợp lệ | TC-CHECKOUT-G4-01 = TC-CHECKOUT-084 | Cùng request (tài khoản riêng, giỏ chuẩn, body gốc, token hợp lệ). G4-01 có mọi assertion của G1-01 (mã thuộc `{200, 201}`, định danh đơn trong body, đúng 1 đơn, tổng = T, `status = "pending"`, địa chỉ khớp, giỏ trống) và thêm validate schema `CheckoutSuccess`, `Content-Type`, đối chiếu `id` của đơn với body. Lớp T-V1, A-V1, H-V1 vẫn được phủ bởi G4-01. AI loại theo tiêu chí bên dưới; sinh viên đồng ý khi rà bản gộp. |
| TC-CHECKOUT-G1-27 | Kiểm tra đặt hàng bị từ chối khi `shipping_address` là `null` | TC-CHECKOUT-G4-02 = TC-CHECKOUT-085 | Cùng request (`shipping_address: null`). G4-02 có mọi assertion của G1-27 (mã `400`, body lỗi JSON, không có đơn, giỏ giống `gioTruoc`) và thêm validate schema `Error`, `Content-Type`. Lớp A-I2 vẫn được phủ bởi G4-02. Loại theo quyết định 1 của sinh viên khi duyệt bước 1 của G4. |
| TC-CHECKOUT-G1-40 | Kiểm tra đặt hàng bị từ chối khi không gửi header `Authorization` | TC-CHECKOUT-G4-03 = TC-CHECKOUT-086 | Cùng request (không có header `Authorization`). G4-03 có mọi assertion của G1-40 (`[SETUP]` request thực gửi không có header, không thanh toán được, mã `401`, body lỗi JSON, không có đơn, giỏ giống `gioTruoc`) và thêm validate schema `Error`, `Content-Type`. Lớp H-I1 vẫn được phủ bởi G4-03. Loại theo quyết định 1 của sinh viên khi duyệt bước 1 của G4. |

Tiêu chí loại, như API-1: cùng tiền điều kiện, cùng request, và mọi assertion của test bị loại đều có trong test được giữ. Ba cặp trên đã được so bằng script: cột Data giống hệt; Precondition và Procedure giống hệt sau khi bỏ số thứ tự test trong tên và email tài khoản; tập assertion của test G1 là tập con của test G4. Test được giữ không bị sửa.

Các cặp gần trùng được **giữ cả hai** vì khác request, khác trạng thái trước request hoặc khác mục tiêu:

| Cặp | Vì sao giữ |
|---|---|
| G4-01 (084) và G3-22 (082) | Cùng request thành công. G3-22 kiểm không lộ `password` và header `X-Powered-By`; G4-01 kiểm schema, `Content-Type` và định danh đơn. Không test nào là tập con của test kia |
| G1-01 (đã loại) và G3-22 (082) | G3-22 có nội dung của mọi assertion trong G1-01 nhưng một câu viết khác ("Danh sách của R có đúng 1 đơn") và Procedure khác (lưu `<idR>`, `gioR`), nên không dùng làm test thay thế; G1-01 được thay bằng G4-01 |
| G2-10 (056) và G3-21 (081) | Cùng dựng hai tài khoản có giỏ. G2-10 kiểm chuyển trạng thái của từng tài khoản (18 bước); G3-21 kiểm đơn thuộc đúng tài khoản qua `my-orders` của người đặt và của nạn nhân |
| G2-02 (048) và G2-09 (055) | Cùng là checkout lặp lại sau khi giỏ đã trống; G2-09 gửi lần hai bằng token thứ hai của cùng tài khoản |
| G1-26 (025) và G4-05 (088) | G1-26 gửi object thiếu `shipping_address`; G4-05 gửi mảng bọc object đủ trường |
| G1-35 (033), G1-36 (034), G1-37 (035) và G4-11 (094) | G1 kiểm ngưỡng nghiệp vụ 500 ký tự (500, 501, 10 000 ký tự); G4-11 gửi 200 000 ký tự để chạm giới hạn kích thước body của tầng phân giải |
| G3-06 → G3-11 (066 → 071) và G4-10 (093) | G3 kiểm trường thừa nhạy cảm; G4 kiểm trường thừa thông thường |
| G3-12 → G3-15 (072 → 075) và các test `Content-Type` của G4 | G3 kiểm `Content-Type` của response cho payload HTML; G4 kiểm cho response thành công và response lỗi |
| G2-07 (053) và G4-02 (085) | G2-07 dùng request `shipping_address: null` làm bước bị từ chối rồi checkout lại thành công; G4-02 chỉ kiểm chính response bị từ chối |

## Số lượng

| Lượt | Sinh ra | Loại | Còn lại | Mã chính thức |
|---|---|---|---|---|
| G1 phân hoạch tương đương và giá trị biên | 49 | 3 | 46 | 001 → 046 |
| G2 chuyển trạng thái | 14 | 0 | 14 | 047 → 060 |
| G3 bảo mật | 23 | 0 | 23 | 061 → 083 |
| G4 schema và xử lý lỗi | 11 | 0 | 11 | 084 → 094 |
| **Tổng** | **97** | **3** | **94** | |

Theo cột Kỹ thuật của bản gộp:

| Kỹ thuật | Số test |
|---|---|
| EP (phân hoạch tương đương) | 32 |
| BVA (giá trị biên) | 14 |
| Chuyển trạng thái | 14 |
| Bảo mật | 23 (giả mạo token 5, mass assignment 6, XSS lưu trữ 4, SQL injection 5, BOLA 1, lộ dữ liệu 1, thao túng giá 1) |
| Schema | 3 |
| Xử lý lỗi | 8 (body hỏng hoặc không phải object 2, `Content-Type` của request 2, HTTP method 2, trường thừa 1, kích thước body 1) |
| **Tổng** | **94** |

Theo cột Test Type: 12 Positive, 28 Negative, 14 Boundary, 14 State transition, 23 Security, 3 Schema.

## Ghi chú về commit của bản gộp

Bản gộp do AI sinh gồm 94 test (TC-CHECKOUT-001 → 094). File `testcases/api2_checkout.csv` ở commit `39c7007` có thêm 5 dòng TC-CHECKOUT-095 → 099 (Mã tạm `TC-CHECKOUT-SV-01` → `SV-05`, cột "Người thêm" = SV) do sinh viên bổ sung ở bước Extend. Năm dòng này bị đưa vào commit đó do nhầm: sinh viên thêm vào file trước khi phiên AI commit, và commit lấy cả file. Chúng không thuộc bản thô của AI và không nằm trong các số liệu của file này. Lịch sử được giữ nguyên, không force-push.

## Lỗi đã biết, cố ý chưa sửa

- G2-10 (056), bước B14, và G2-11 (057), bước B12: "Giỏ của A giống `gioA`" đang là `[SL]`. Sau khi K-14 được tách, việc thao tác của B không làm đổi giỏ của A ở mức Chuẩn chung; hai dòng này cần lên `[CC]`.
- G2-01 (047), checkout khi giỏ trống: chưa kiểm body lỗi có dạng `Error` (điểm b4 của G4).
- G4-06 (089) và G4-07 (090) đặt tập mã `{400, 415}` ở mức Chuẩn chung theo C-05; test tương ứng của API-1 (TC-LOGIN-G4-14) đặt ở mức Suy luận. Hai API đang lệch nhau.
- Các test G4 02, 03, 04, 06, 07 (085, 086, 087, 089, 090) có hai assertion trùng nội dung về body lỗi (dạng viết của G1 và dạng validate schema `Error`).
- G2-12, G2-13, G2-14 (058 → 060) tạo sản phẩm riêng Q bằng token admin; Q còn lại sau test có thể thành phần tử đầu của `GET /api/products` ở các test chạy sau. Thứ tự chạy cần xét ở bước Execute.
- Tham chiếu tới ba test đã loại vẫn ghi mã tạm (xem "Cách gộp").
