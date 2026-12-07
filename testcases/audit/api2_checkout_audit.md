# Audit test case API-2 `POST /api/checkout`

| Mục                | Nội dung                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Đối tượng          | `testcases/api2_checkout.csv`, 94 test do AI sinh (TC-CHECKOUT-001 → 094, bản gộp G1 → G4, commit `39c7007`)                      |
| Ngoài phạm vi      | 5 test do sinh viên thêm (TC-CHECKOUT-095 → 099, cột "Người thêm" = SV): không audit, hai cột audit để trống. Năm dòng này đã có mặt trong CSV từ commit `39c7007` do đưa vào nhầm: sinh viên thêm vào file trước khi phiên AI commit bản gộp, và commit đó lấy cả file. Message của `39c7007` ("94 TC, bản thô của AI") chỉ đúng cho 94 dòng đầu; lịch sử được giữ nguyên, không force-push |
| Bản thô giữ nguyên | `testcases/raw/api2_checkout_G1_v1.md` → `G4_v1.md`, và CSV ở commit `39c7007`                                                    |
| Nhãn               | Điểm nghi vấn và nhãn gợi ý do AI soát chéo; sinh viên rà soát, quyết định nhãn; phiên AI chỉ áp bản sửa vào CSV và ghi lại       |
| Cách ghi           | Cột "Nhãn audit" và "Lý do audit" của CSV; file này tóm tắt                                                                       |

## Số lượng theo nhãn

| Nhãn              | Số test | Test                                      |
| ----------------- | ------- | ----------------------------------------- |
| INVALID           | 0       | —                                         |
| INCOMPLETE        | 6       | 047, 056, 057, 083, 089, 090              |
| VALID, có ghi chú | 9       | 048, 053, 058 → 060, 084 → 087            |
| VALID             | 79      | các test còn lại (bảng "Nhãn VALID theo nhóm") |
| **Tổng**          | **94**  |                                           |

TC-CHECKOUT-057 có hai phát hiện (1 và 4), cùng nhãn INCOMPLETE.

79 test còn lại không có phát hiện nào trong bản rà soát. Sinh viên xác nhận nhãn VALID cho cả 79 test; lý do ghi theo nhóm lượt sinh, chép nguyên văn vào cột "Lý do audit" của CSV.

## Nhãn VALID theo nhóm

| Nhóm | Số test | Test | Lý do |
| ---- | ------- | ---- | ----- |
| G1 (mong đợi tạo đơn) | 16 | 001 → 007, 015 → 020, 022, 023, 037 | Giá trị đại diện khớp bảng bước 1 đã duyệt; kết quả mong đợi dẫn đúng quyết định oracle; đơn được đọc lại và kiểm riêng tổng tiền, trạng thái, địa chỉ và giỏ bị xóa; assertion tách đúng mức. |
| G1 (lớp không hợp lệ, biên, assertion nhất quán) | 30 | 008 → 014, 021, 024 → 036, 038 → 046 | Lớp tương đương và giá trị đại diện khớp bảng bước 1 đã duyệt; mỗi test chỉ sai một tham số; mã ở mức Suy luận đi kèm assertion nhất quán; có đọc lại đơn và giỏ sau request; `[SETUP]` không dùng mã ở mức Suy luận. |
| G2 | 6 | 049 → 052, 054, 055 | Chuỗi dựng trạng thái nguồn đúng với bảng trạng thái × sự kiện đã duyệt; trạng thái đích được xác nhận bằng đọc lại đơn và giỏ; `[SETUP]` không dùng mã ở mức Suy luận. |
| G3 | 22 | 061 → 082 | Payload ghi nguyên văn, không phá dữ liệu; không dùng endpoint admin để kiểm quyền sở hữu; tác dụng phụ được đọc lại bằng token của tài khoản riêng; assertion tách đúng mức. |
| G4 | 5 | 088, 091 → 094 | Schema dẫn đúng tên trong `openapi.yaml`; response lỗi được kiểm cả body lẫn `Content-Type`; có đọc lại đơn và giỏ sau request; không trùng test còn lại của G1–G3. |
| **Tổng** | **79** | | |

## Các phát hiện và bản sửa

| # | Test | Phát hiện | Nhãn | Đã sửa gì trong CSV |
| - | ---- | --------- | ---- | ------------------- |
| 1 | 056 (B14), 057 (B12) | "Giỏ của A còn nguyên sau khi B checkout" ghi `[SL]`. Theo K-14 đã tách, việc thao tác của một tài khoản không làm đổi giỏ hay đơn của tài khoản khác ở mức Chuẩn chung; để `[SL]` thì lỗi cô lập chỉ thành đề xuất cải thiện. | INCOMPLETE | Cột Expected Result: `[SL] Giỏ của A giống gioA (K-14)` → `[CC] Giỏ của A giống gioA (K-14; OWASP API1:2023)`. |
| 2 | 083 | Đổi hai thứ cùng lúc: giá giả `price` = 1 ở `POST /api/cart` và `total_amount` = 2 ở checkout. Khi đơn mang tổng 2 không biết do backend tin giá ở giỏ (K-15) hay tin `total_amount` (K-01). | INCOMPLETE | Cột Data: B6 gửi `total_amount` = `<T>` (tổng đúng theo giá thật) thay cho 2; chỉ còn giá ở giỏ là giả. Sửa Remarks cho khớp. Assertion giữ nguyên. |
| 3 | 089, 090 | Tập mã `{400, 415}` và việc bị từ chối (không có đơn, giỏ còn nguyên) ghi ở mức Chuẩn chung. API-1 đã chốt cả hai ở mức Suy luận cho sai `Content-Type` (TC-LOGIN-105); chỉ "không `500`, response là JSON" là Chuẩn chung. Hai API phải thống nhất. Nguyên nhân: bảng bước 1 của G4 ghi Chuẩn chung và đã được duyệt nhầm. | INCOMPLETE | B6: mã thành `[SL]`, thêm `[CC]` không `500`, giữ `[CC]` `Content-Type` JSON. Hai assertion chắc ở B7, B8 thay bằng assertion nhất quán ở B8; trường hợp (a) đòi body khớp schema `Error`. Hai assertion trùng nội dung về body lỗi (phát hiện 6) được gộp vào đó. Sửa tiêu đề (bỏ "bị từ chối"), Purpose, Nguồn oracle, Mức căn cứ (`CC` → `SL, CC, TL`), Remarks. |
| 4 | 047, 057 | Checkout khi giỏ trống (047: tài khoản chưa thêm gì; 057: B có giỏ trống trong khi A có hàng) chưa kiểm body lỗi có dạng `Error` (C-01). Không test nào khác kiểm response lỗi của ca này. | INCOMPLETE (057 gộp với phát hiện 1) | Trường hợp (a) của assertion nhất quán: "trả mã 4xx" → "trả mã 4xx với body validate được với schema `Error`" (047 ở B6, 057 ở B10). Thêm C-01 và `Error` vào Nguồn oracle. |
| 5 | 058, 059, 060 | Tạo sản phẩm riêng Q bằng token admin và để lại trong danh sách; Q có thể thành phần tử đầu của `GET /api/products` ở test chạy sau. | VALID, ghi chú thứ tự chạy | Không sửa. Ba test phải chạy sau cùng trong lượt chạy API-2. |
| 6 | 085, 086, 087 (và 089, 090 trước khi sửa) | Hai assertion ở B6 trùng nội dung về body lỗi: dạng viết của G1 và dạng validate schema `Error`. | VALID, ghi chú | Không sửa ở 085, 086, 087. Ở 089, 090 đã gộp khi sửa phát hiện 3. |
| 7 | 048, 053, 084, 085, 086 | Remarks còn tham chiếu mã tạm của ba test đã loại khi gộp (G1-01, G1-27, G1-40), vì các test đó không có mã chính thức. | VALID, ghi chú | Không sửa. Test thay thế: G1-01 → 084, G1-27 → 085, G1-40 → 086. |

## Sửa theo từng test

| Test | Mã tạm | Nhãn | Đã sửa |
| ---- | ------ | ---- | ------ |
| TC-CHECKOUT-047 | G2-01 | INCOMPLETE | Trường hợp (a) của assertion nhất quán đòi thêm body validate được với schema `Error`; thêm C-01 vào Nguồn oracle. |
| TC-CHECKOUT-048 | G2-02 | VALID | Không sửa nội dung. Ghi chú tham chiếu mã tạm G1-01 (nay là 084). |
| TC-CHECKOUT-053 | G2-07 | VALID | Không sửa nội dung. Ghi chú tham chiếu mã tạm G1-27 (nay là 085). |
| TC-CHECKOUT-056 | G2-10 | INCOMPLETE | B14: `[SL]` → `[CC]`, dẫn thêm OWASP API1:2023. |
| TC-CHECKOUT-057 | G2-11 | INCOMPLETE | B12: `[SL]` → `[CC]`, dẫn thêm OWASP API1:2023. B10: trường hợp (a) của assertion nhất quán đòi thêm body validate được với schema `Error`; thêm C-01 vào Nguồn oracle. |
| TC-CHECKOUT-058 | G2-12 | VALID | Không sửa nội dung. Ghi chú thứ tự chạy. |
| TC-CHECKOUT-059 | G2-13 | VALID | Không sửa nội dung. Ghi chú thứ tự chạy. |
| TC-CHECKOUT-060 | G2-14 | VALID | Không sửa nội dung. Ghi chú thứ tự chạy. |
| TC-CHECKOUT-083 | G3-23 | INCOMPLETE | B6 gửi `total_amount` = `<T>` thay cho 2; sửa Remarks. |
| TC-CHECKOUT-084 | G4-01 | VALID | Không sửa nội dung. Ghi chú tham chiếu mã tạm G1-01 (test này thay cho nó). |
| TC-CHECKOUT-085 | G4-02 | VALID | Không sửa nội dung. Ghi chú hai assertion trùng nội dung và tham chiếu mã tạm G1-27. |
| TC-CHECKOUT-086 | G4-03 | VALID | Không sửa nội dung. Ghi chú hai assertion trùng nội dung và tham chiếu mã tạm G1-40. |
| TC-CHECKOUT-087 | G4-04 | VALID | Không sửa nội dung. Ghi chú hai assertion trùng nội dung. |
| TC-CHECKOUT-089 | G4-06 | INCOMPLETE | Mã `{400, 415}` thành `[SL]`; thêm `[CC]` không `500`; assertion chắc về đơn và giỏ thay bằng assertion nhất quán có đòi schema `Error` ở trường hợp (a); sửa tiêu đề, Purpose, Nguồn oracle, Mức căn cứ, Remarks. |
| TC-CHECKOUT-090 | G4-07 | INCOMPLETE | Như TC-CHECKOUT-089. |

## Việc còn lại

- 058 → 060 phải được xếp chạy sau cùng khi hiện thực collection ở bước Execute.
- Sau khi sửa 089 và 090, câu assertion nhất quán có vế "với body validate được với schema `Error`" được dùng ở 047, 057, 088, 089, 090, 094; cần một luật chung trong `postman/defs/assertion_rules.js`.
- Không test nào bị xóa; số test do AI sinh vẫn là 94.
