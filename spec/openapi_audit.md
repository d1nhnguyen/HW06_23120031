# Audit bản OpenAPI do AI sinh

Người thực hiện: AI soát chéo và soạn; sinh viên rà soát, quyết định nhãn
| Mục | Nội dung |
|---|---|
| Đối tượng | `spec/openapi.yaml`, bản đầu lưu nguyên văn ở `spec/raw/openapi_v1.yaml` (commit `4522f74`), đã qua hai lần đồng bộ K-01 và K-06 (`2f1e78c`, `eb387b9`) |
| Đối chiếu với | `spec/api_specification.md`, `spec/00_oracle.md`, `README.md` và `PROJECT_GUIDE.md` của SUT |
| Kiểm tự động | Spectral 6.17.1, ruleset `spectral:oas`: không có kết quả ở mọi mức |
| **Nhãn** | **INCOMPLETE** |

Lý do gán INCOMPLETE: cấu trúc, ba endpoint, các mã response và schema khớp với spec và bảng oracle, lint sạch; nhưng có bốn điểm sai hoặc thiếu nguồn dưới đây. Không điểm nào làm đổi mã response hay endpoint, nên không gán INVALID.

## Các điểm phát hiện và bản sửa

Số dòng ở cột "Vị trí" tính theo bản trước khi sửa (commit `eb387b9`).

| #   | Vị trí                                              | Vấn đề                                                                                                                                                                                                                          | Bản sửa                                                                                                                                                                                     |
| --- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `info.description` dòng 23; mô tả checkout dòng 160 | Ghi "đều là suy luận" cho cả nhóm quy tắc, trong khi bảng oracle xếp C-09 là Chuẩn chung và K-01 là Tài liệu. Hai file nói ngược nhau.                                                                                          | Bỏ cụm "đều là suy luận"; ghi mức căn cứ sau từng mã quyết định. Thêm vào `info.description` câu nói rõ `x-inferred` chỉ có nghĩa "không nằm trong SPEC", còn mức căn cứ nằm ở bảng oracle. |
| 2   | `LoginUser` dòng 441–447; L-02 trong bảng oracle    | Tên ba trường bị cấm (`login_attempts`, `locked_until`, `reset_token`) không có trong README hay `api_specification.md`, hai nguồn duy nhất mà bảng oracle khai. Chúng có trong `PROJECT_GUIDE.md` L205 của SUT (bảng `users`). | Thêm nguồn `GUIDE` vào mục 0 của bảng oracle, giới hạn phạm vi dùng ở tên cột và giá trị `role`. Dẫn `GUIDE` L205 ở L-02 và ở `x-inferred-reason` của `LoginUser`.                          |
| 3   | `LoginUser.role` dòng 441                           | Ghi "giá trị của tài khoản thường không được tài liệu nêu". `PROJECT_GUIDE.md` L205 có nêu: `user` / `admin`.                                                                                                                   | Thêm `enum: [user, admin]`, đánh dấu `x-inferred` dẫn `GUIDE` L205. Bổ sung giá trị này vào L-01 và L-17 của bảng oracle.                                                                   |
| 4   | `LoginRequest.email` dòng 389                       | `format: email` sẽ loại `" test@eshop.com "`, trong khi L-14 nói khoảng trắng đầu cuối được cắt rồi mới kiểm định dạng.                                                                                                         | Bỏ `format: email`; dùng `pattern` cho phép khoảng trắng ở hai đầu và kiểm dạng `user@domain.tld` ở phần còn lại.                                                                           |

## Sau khi sửa

- Spectral: không có kết quả ở mọi mức.
- Các điểm oracle cho phép hai mã trạng thái (423/429, 200/201, 400/413, 400/415, 400/404) được giữ nguyên; test phải assert theo tập mã cho phép.
- Giới hạn đã biết: schema `UpdateStatusSuccess` chỉ yêu cầu response là JSON object, vì spec không có body mẫu và S-07 không ràng buộc trường nào. Test schema cho response thành công của API-3 vì vậy gần như không kiểm được gì; việc chuyển trạng thái đúng hay sai phải được kiểm bằng lời gọi đọc lại trạng thái đơn (S-07, S-16), không dựa vào schema.
- `PROJECT_GUIDE.md` mô tả hiện trạng cài đặt của SUT, nên chỉ được dùng cho tên trường. Kết quả mong đợi vẫn chỉ dẫn về `api_specification.md`, README và bảng oracle.
