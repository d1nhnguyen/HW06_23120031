# API-1 `POST /api/login` — Lượt G2: kiểm thử chuyển trạng thái

Output nguyên văn của AI, chưa qua rà soát. Chỉ dựa trên `spec/00_oracle.md` (SRS L41–42, các quyết định L-06 → L-12, L-16) và `spec/openapi.yaml`; không gọi API, không đọc mã nguồn backend.

## Bước 1 — Sơ đồ và bảng trạng thái × sự kiện

### Đối tượng mang trạng thái

Một tài khoản (L-12: bộ đếm gắn theo từng tài khoản). Trạng thái gồm hai thành phần: bộ đếm số lần đăng nhập sai liên tiếp và việc tài khoản có đang bị khóa hay không. Trạng thái không đọc trực tiếp được qua API; chỉ suy ra từ response của request kế tiếp.

| Trạng thái | Bộ đếm | Khóa | Cách nhận biết qua API |
|---|---|---|---|
| **S0** Bình thường | 0 | không | Cần 3 lần sai liên tiếp mới khóa |
| **S1** Sai một lần | 1 | không | Cần thêm 2 lần sai mới khóa |
| **S2** Sai hai lần | 2 | không | Thêm 1 lần sai là khóa |
| **SK** Đang khóa | 3 | có, trong 30 giây kể từ lần sai thứ 3 | Mật khẩu đúng cũng bị từ chối |

### Sự kiện

| Sự kiện | Nghĩa |
|---|---|
| **DUNG** | `POST /api/login` với email của tài khoản và mật khẩu đúng |
| **SAI** | `POST /api/login` với email của tài khoản và mật khẩu sai (chuỗi không rỗng) |
| **LOI400** | `POST /api/login` với email của tài khoản nhưng `password` thiếu, `null` hoặc rỗng (L-16) |
| **KHAC** | Đăng nhập sai trên một tài khoản khác, hoặc với email không tồn tại (L-12) |
| **T30** | Đủ 30 giây trôi qua kể từ lần sai thứ 3 (L-11) |

### Sơ đồ trạng thái

```mermaid
stateDiagram-v2
    [*] --> S0: đăng ký tài khoản
    S0 --> S0: DUNG / 200
    S0 --> S1: SAI / 401
    S1 --> S0: DUNG / 200
    S1 --> S2: SAI / 401
    S2 --> S0: DUNG / 200
    S2 --> SK: SAI / 401 hoặc 423 hoặc 429
    SK --> SK: DUNG / 423 hoặc 429, không cấp token
    SK --> SK: SAI / 423 hoặc 429, không gia hạn
    SK --> S0: T30 / bộ đếm về 0
    note right of S0
        LOI400 và KHAC không đổi
        trạng thái ở cả bốn trạng thái
    end note
```

### Bảng trạng thái × sự kiện

Mỗi ô ghi: trạng thái đích; response mong đợi; mã quyết định; mức căn cứ (TL = Tài liệu, CC = Chuẩn chung, SL = Suy luận). "=" nghĩa là không đổi trạng thái.

| Từ \ Sự kiện | DUNG | SAI | LOI400 | KHAC | T30 |
|---|---|---|---|---|---|
| **S0** | **A1** = S0; `200` + token. L-01. TL | **A2** → S1; `401`. SRS L41, L-06, L-03. TL: tăng 1. CC: mã `401` | **A3** = S0; `400`. L-16. CC: mã `400`. SL: không tăng bộ đếm | **A4** = S0; tài khoản này không bị ảnh hưởng. L-12. TL | **A5** không áp dụng: không có khóa để hết hạn |
| **S1** | **B1** → S0; `200` + token. L-10. TL | **B2** → S2; `401`. SRS L41, L-06. TL: tăng 1. CC: mã `401` | **B3** = S1; `400`. L-16. CC: mã. SL: không tăng | **B4** = S1. L-12. TL | **B5** không xác định: xem câu hỏi 1 |
| **S2** | **C1** → S0; `200` + token. L-10. TL | **C2** → SK; mã thuộc `{401, 423, 429}`, không có token. SRS L42, L-06. TL: sau request này tài khoản bị khóa. SL: mã cụ thể | **C3** = S2; `400`. L-16. CC: mã. SL: không tăng | **C4** = S2. L-12. TL | **C5** không xác định: xem câu hỏi 1 |
| **SK** | **D1** = SK; mã thuộc `{423, 429}`, không có token. L-07, L-05. TL: bị từ chối, không cấp token. SL: mã cụ thể | **D2** = SK; mã thuộc `{423, 429}`; thời điểm mở khóa không đổi. L-08, L-05. TL: bị chặn. SL: không gia hạn, mã cụ thể | **D3** = SK; mã thuộc `{400, 423, 429}`: xem câu hỏi 2. L-16, L-05. SL | **D4** = SK; thời điểm mở khóa không đổi. L-12. TL | **D5** → S0; sau đó DUNG trả `200`. L-11, L-09. TL: khóa kéo dài 30 giây. SL: bộ đếm về 0 |

Tổng: 20 ô, chia theo loại:

| Loại ô | Ô | Số ô |
|---|---|---|
| Chuyển sang trạng thái khác | A2, B1, B2, C1, C2, D5 | 6 |
| Không đổi trạng thái | A1, A3, A4, B3, B4, C3, C4, D1, D2, D3, D4 | 11 |
| Không áp dụng | A5 | 1 |
| Không xác định, chờ quyết định | B5, C5 | 2 |

### Cách quan sát trạng thái đích

Vì trạng thái không đọc được trực tiếp, mỗi test ở bước 2 kết thúc bằng một chuỗi dò. Chuỗi dò làm đổi trạng thái nên mỗi test dùng một tài khoản riêng và chỉ dò một lần.

| Cần xác nhận | Chuỗi dò | Kết quả nếu đúng | Kết quả nếu sai |
|---|---|---|---|
| Đang ở S0 | SAI, SAI, DUNG | `401`, `401`, `200` | DUNG cuối bị từ chối: bộ đếm lúc đầu đã ≥ 1 |
| Đang ở S1 | SAI, DUNG | `401`, `200` | DUNG bị từ chối: bộ đếm lúc đầu đã ≥ 2 |
| Đang ở S1, phân biệt với S0 | SAI, SAI, DUNG | DUNG cuối bị từ chối (đã đủ 3 lần sai) | DUNG cuối `200`: bộ đếm lúc đầu là 0 |
| Đang ở S2 | DUNG | `200` | Bị từ chối: tài khoản đã khóa |
| Đang ở S2, phân biệt với S0, S1 | SAI, DUNG | DUNG bị từ chối | DUNG `200`: bộ đếm lúc đầu < 2 |
| Đang ở SK | DUNG | Mã thuộc `{423, 429}`, không có token | `200`: không khóa |

### Các ô phụ thuộc thời gian

Mốc `t = 0` là thời điểm lần sai thứ 3 (L-11). Trong test, mốc này lấy bằng thời điểm nhận response của request sai thứ 3.

| Ô | Điều kiện thời gian | Ghi chú |
|---|---|---|
| D1, D2, D3, D4 | Request phải tới trong lúc `t < 30 s` | Chuỗi tạo khóa và request kiểm phải chạy liền nhau, không chờ |
| D5 | Chờ tới `t ≥ 30 s` rồi mới gửi request kiểm | Test chậm |
| D2 (không gia hạn) | SAI tại `t ≈ 10 s`, rồi DUNG tại `t ≥ 30 s` tính theo mốc gốc phải trả `200` | Test chậm; nếu khóa bị gia hạn thì DUNG tại `t = 31 s` vẫn bị từ chối |
| D5 (bộ đếm về 0) | Sau `t ≥ 30 s`: SAI, SAI, DUNG phải trả `401`, `401`, `200` | Test chậm; nếu bộ đếm không về 0 thì SAI đầu tiên đã khóa lại |
| B5, C5 | Chờ ở S1 hoặc S2 mà không có khóa | Xem câu hỏi 1 |

### Giá trị biên của thời gian khóa (L-11: `< 30 s` còn khóa, `≥ 30 s` đã mở)

| Điểm | `t` | Kết quả mong đợi của DUNG | Căn cứ | Mức | Ghi chú |
|---|---|---|---|---|---|
| T-B1 | 0 s (ngay sau lần sai thứ 3) | Bị từ chối, mã thuộc `{423, 429}` | L-07, L-11 | TL: bị từ chối. SL: mã | Biên dưới của khoảng khóa |
| T-B2 | 29 s | Bị từ chối | L-11 | TL | Ngay dưới ngưỡng |
| T-B3 | 30 s | `200` | L-11 | SL | Đúng ngưỡng; kết quả phụ thuộc độ trễ mạng và cách server làm tròn, dễ chập chờn |
| T-B4 | 31 s | `200` | L-11, SRS L42 | TL | Ngay trên ngưỡng |

### Điểm cần quyết trước bước 2

1. **B5, C5: bộ đếm có tự hết hạn theo thời gian khi chưa bị khóa không.** Oracle không nói. SRS L42 chỉ nói "liên tiếp", không có cửa sổ thời gian, nên cách đọc sát chữ nhất là bộ đếm giữ nguyên dù chờ bao lâu. Đề xuất: ghi "không đổi trạng thái" ở mức Suy luận và không sinh test (test phải chờ mà không có căn cứ để gọi là bug).
2. **D3: request lỗi đầu vào gửi trong lúc khóa.** L-16 nói lỗi đầu vào bị chặn trước bước xác thực (`400`), L-07 nói đang khóa thì bị từ chối bằng mã khóa. Oracle không nói kiểm tra nào đi trước. Đề xuất: chấp nhận tập `{400, 423, 429}`, phần chắc chắn là "không có token và sau đó tài khoản vẫn khóa".
3. **Điểm biên thời gian.** T-B3 (đúng 30 s) không ổn định khi chạy tự động. Đề xuất: test tự động dùng T-B1, T-B2 và T-B4; T-B3 không sinh test, chỉ ghi nhận. Nếu muốn giảm rủi ro chập chờn hơn nữa thì dùng 28 s và 32 s thay cho 29 s và 31 s.
4. **Lần sai thứ 3 (C2) nhận mã nào.** L-06 cho phép cả hai: `401` (khóa có hiệu lực từ request kế tiếp) hoặc mã khóa ngay. Test sẽ assert tập `{401, 423, 429}` cho chính request đó, và assert chắc ở request kế tiếp (D1).
5. **Số test chậm.** Mỗi test chạm T30 mất hơn 30 giây. Dự kiến 4 test chậm (T-B2, T-B4 gộp với D5, D2 không gia hạn, D5 bộ đếm về 0), tổng khoảng 2 phút rưỡi. Kế hoạch đã có folder riêng "Lockout-slow" cho nhóm này.

### Không thuộc lượt G2

- Đăng nhập sai bằng biến thể hoa/thường hoặc có khoảng trắng của email (L-14) có cộng vào cùng bộ đếm không: tổ hợp của G1 và G2, chưa có quyết định trong oracle.
- Khóa tài khoản như một cách tấn công từ chối dịch vụ, dò tài khoản qua khác biệt giữa "sai mật khẩu" và "bị khóa" (L-04): lượt G3.

## Bước 2 — Test case

Sinh sau khi sinh viên duyệt bảng ở bước 1 với các quyết định:

1. B5, C5 ghi "không đổi trạng thái", mức Suy luận, không sinh test.
2. D3 chấp nhận tập mã `{400, 423, 429}`.
3. Biên thời gian dùng 0 s, 28 s và 32 s; không test đúng 30 s.
4. C2 assert tập `{401, 423, 429}` ở chính request đó và assert chắc ở request kế tiếp.
5. Test chậm vào folder riêng.
6. "Bị từ chối" nghĩa là mã không thuộc 2xx **và** body không có `token`; không dựa vào mã khóa cụ thể.
7. Request dựng trạng thái nguồn có assertion riêng mang nhãn `[SETUP]`; `[SETUP]` fail thì test là Blocked.
8. Không test nào dùng tài khoản seed.

### Quy ước của bảng

- **Cột** và **ENV-LOCAL** như lượt G1. **TC ID** là mã tạm của lượt G2.
- **Tài khoản riêng**: R (và Q khi cần tài khoản thứ hai) được đăng ký ngay trong test bằng `POST /api/register` với `{"name": "SV G2 <số test>", "email": "sv23120031.g2.<số test>.<r hoặc q>.<hậu tố>@example.com", "password": "Rieng123!"}`; `<hậu tố>` là dấu thời gian mili giây lúc chạy. Không tài khoản nào dùng lại ở test khác.
- **Ký hiệu request**, đều là `POST /api/login` với header `Content-Type: application/json`:
  - `DUNG(R)`: `{"email": "<email của R>", "password": "Rieng123!"}`
  - `SAI(R)`: `{"email": "<email của R>", "password": "SaiMatKhau9!"}`
  - `LOI400(R)`: body có email của R, còn `password` thiếu, `null` hoặc rỗng như ghi ở từng bước
  - `SAI(X)`: email X chưa đăng ký, `password` = `"SaiMatKhau9!"`
- **"Gửi ngay"**: gửi liền sau response của bước trước, không chèn thời gian chờ. Cả chuỗi phải xong trong vài giây, tức còn trong 30 giây khóa.
- **Mốc thời gian** của test chậm là thời điểm nhận response của lần sai thứ 3 (L-11).
- **Bị từ chối**: mã không thuộc 2xx và body không có `token`.
- **Nhãn assertion**: `[SETUP]` cho bước dựng trạng thái nguồn (fail thì test Blocked); `[TL]`, `[CC]` fail thì log bug; `[SL]` fail thì ghi là đề xuất cải thiện.
- Cột Expected Result ghi theo số bước `B1`, `B2`, … của cột Procedure / Step.

### Bảng test case (21 test, trong đó 5 test chậm)

| # | TC ID | TC Title | Purpose / Objective | TC Area | Platform / Configuration | Precondition | Procedure / Step | Data | Expected Result | Test Type | Kỹ thuật | Nguồn oracle | Mức căn cứ | Remarks | Người thêm | Nhãn audit | Lý do audit |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TC-LOGIN-G2-01 | Kiểm tra tài khoản vẫn ở trạng thái bình thường sau một lần đăng nhập đúng | A1: đăng nhập đúng ở S0 trả token và không làm tăng bộ đếm | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. DUNG(R)<br>B3. SAI(R)<br>B4. SAI(R)<br>B5. DUNG(R) | R | B1 [SETUP] `200`<br>B2 [TL] `200`, có `token` (SPEC L32)<br>B3, B4 [CC] `401` (L-03); [TL] không có token<br>B5 [TL] `200`, có `token`: hai lần sai sau một lần đúng chưa đủ để khóa (SRS L42)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-01, L-06; SRS L42 | TL, CC | Ô A1. | AI |  |  |
| 2 | TC-LOGIN-G2-02 | Kiểm tra đăng nhập đúng vẫn thành công sau một lần đăng nhập sai | A2: một lần sai trả `401` và chưa khóa tài khoản | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. SAI(R)<br>B3. DUNG(R) | R | B1 [SETUP] `200`<br>B2 [CC] `401` (L-03); [TL] không có token<br>B3 [TL] `200`, có `token`: một lần sai chưa khóa (SRS L42, L-06)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-03, L-06; SRS L41–42 | CC, TL | Ô A2, B1. | AI |  |  |
| 3 | TC-LOGIN-G2-03 | Kiểm tra bộ đếm về 0 khi đăng nhập đúng sau một lần sai | B1: đăng nhập đúng ở S1 đưa bộ đếm về 0 (chữ "liên tiếp") | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. DUNG(R)<br>B4. SAI(R)<br>B5. SAI(R)<br>B6. DUNG(R) | R | B1 [SETUP] `200`<br>B2 [SETUP] `401`, không có token<br>B3 [TL] `200`, có `token`<br>B4, B5 [CC] `401`; [TL] không có token<br>B6 [TL] `200`, có `token`: tổng cộng 3 lần sai nhưng không liên tiếp nên không khóa (SRS L42, L-10)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-10; SRS L42 | TL, CC | Ô B1, A2, B2. | AI |  |  |
| 4 | TC-LOGIN-G2-04 | Kiểm tra đăng nhập đúng vẫn thành công sau hai lần đăng nhập sai liên tiếp | B2, C1: lần sai thứ hai trả `401` và chưa khóa; đăng nhập đúng ở S2 thành công | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. SAI(R)<br>B4. DUNG(R) | R | B1 [SETUP] `200`<br>B2 [SETUP] `401`, không có token<br>B3 [CC] `401` (L-03); [TL] không có token<br>B4 [TL] `200`, có `token`: hai lần sai chưa khóa, mỗi lần sai chỉ tăng bộ đếm đúng 1 (SRS L41–42, L-06)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-06; SRS L41–42 | CC, TL | Ô B2, C1. | AI |  |  |
| 5 | TC-LOGIN-G2-05 | Kiểm tra bộ đếm về 0 khi đăng nhập đúng sau hai lần sai | C1: đăng nhập đúng ở S2 đưa bộ đếm về 0 | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. DUNG(R)<br>B5. SAI(R)<br>B6. SAI(R)<br>B7. DUNG(R) | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [TL] `200`, có `token`<br>B5, B6 [CC] `401`; [TL] không có token<br>B7 [TL] `200`, có `token`: 4 lần sai nhưng không quá 2 lần liên tiếp nên không khóa (SRS L42, L-10)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-10; SRS L42 | TL, CC | Ô C1, A2, B2. | AI |  |  |
| 6 | TC-LOGIN-G2-06 | Kiểm tra tài khoản bị khóa ngay sau lần đăng nhập sai thứ ba liên tiếp | C2 và biên thời gian 0 s: lần sai thứ 3 đưa tài khoản sang trạng thái khóa; mật khẩu đúng gửi ngay sau đó bị từ chối | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. SAI(R)<br>B5. DUNG(R), gửi ngay | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [TL] bị từ chối (SRS L42); [SL] mã thuộc `{401, 423, 429}` (L-06)<br>B5 [TL] bị từ chối: tài khoản đã khóa sau 3 lần sai liên tiếp (SRS L42, L-06, L-07); [SL] mã thuộc `{423, 429}` (L-05)<br>Mọi bước: [CC] mã không phải `500` (C-09) | Boundary | Chuyển trạng thái; BVA thời gian (0 s) | L-05, L-06, L-07, L-11; SRS L42 | TL, SL | Ô C2, D1; T-B1. | AI |  |  |
| 7 | TC-LOGIN-G2-07 | Kiểm tra request thiếu `password` không làm tăng bộ đếm ở trạng thái bình thường | A3: lỗi đầu vào ở S0 trả `400` và không tính là một lần đăng nhập sai | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. LOI400(R): không gửi trường `password`<br>B3. SAI(R)<br>B4. SAI(R)<br>B5. DUNG(R) | R | B1 [SETUP] `200`<br>B2 [CC] `400` (L-16); [TL] không có token<br>B3, B4 [CC] `401`; [TL] không có token<br>B5 [SL] `200`, có `token`: request `400` không được tính vào bộ đếm (L-16)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-16 | CC, TL, SL | Ô A3. | AI |  |  |
| 8 | TC-LOGIN-G2-08 | Kiểm tra request có `password` là `null` không làm tăng bộ đếm sau một lần sai | B3: lỗi đầu vào ở S1 trả `400` và không tính là một lần đăng nhập sai | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. LOI400(R): `password` = `null`<br>B4. SAI(R)<br>B5. DUNG(R) | R | B1 [SETUP] `200`<br>B2 [SETUP] `401`, không có token<br>B3 [CC] `400` (L-16); [TL] không có token<br>B4 [CC] `401`; [TL] không có token<br>B5 [SL] `200`, có `token`: request `400` không được tính vào bộ đếm (L-16)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-16 | CC, TL, SL | Ô B3. | AI |  |  |
| 9 | TC-LOGIN-G2-09 | Kiểm tra request có `password` rỗng không làm khóa tài khoản sau hai lần sai | C3: lỗi đầu vào ở S2 trả `400` và không tính là lần sai thứ ba | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. LOI400(R): `password` = `""`<br>B5. DUNG(R) | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [CC] `400` (L-16); [TL] không có token<br>B5 [SL] `200`, có `token`: request `400` không được tính là lần sai thứ ba (L-16)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-16 | CC, TL, SL | Ô C3. | AI |  |  |
| 10 | TC-LOGIN-G2-10 | Kiểm tra tài khoản không bị ảnh hưởng khi một tài khoản khác bị khóa | A4: bộ đếm gắn theo từng tài khoản; khóa tài khoản Q không khóa tài khoản R | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R và Q, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] Đăng ký Q<br>B3. SAI(Q)<br>B4. SAI(Q)<br>B5. SAI(Q)<br>B6. DUNG(R) | R, Q | B1, B2 [SETUP] `200`<br>B3, B4 [SETUP] `401`, không có token<br>B5 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B6 [TL] `200`, có `token` của R (SRS L42 "tài khoản bị tạm khóa", L-12)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-12; SRS L42 | TL | Ô A4. | AI |  |  |
| 11 | TC-LOGIN-G2-11 | Kiểm tra bộ đếm của tài khoản không tăng khi đăng nhập sai bằng email không tồn tại | B4: ba lần đăng nhập sai với email không tồn tại không cộng vào bộ đếm của R đang ở S1 | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. SAI(X) với email không tồn tại<br>B4. SAI(X)<br>B5. SAI(X)<br>B6. SAI(R)<br>B7. DUNG(R) | R; X = `sv23120031.g2.khongco.<hậu tố>@example.com`, chưa đăng ký | B1 [SETUP] `200`<br>B2 [SETUP] `401`, không có token<br>B3, B4, B5 [CC] `401` (L-03, L-12); [TL] không có token<br>B6 [CC] `401`; [TL] không có token<br>B7 [TL] `200`, có `token`: R mới sai 2 lần nên chưa khóa (L-12)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-12, L-03 | CC, TL | Ô B4. | AI |  |  |
| 12 | TC-LOGIN-G2-12 | Kiểm tra tài khoản đã sai hai lần không bị khóa bởi lần đăng nhập sai trên tài khoản khác | C4: lần sai trên tài khoản Q không phải là lần sai thứ ba của R | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R và Q, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] Đăng ký Q<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. SAI(Q)<br>B6. DUNG(R) | R, Q | B1, B2 [SETUP] `200`<br>B3, B4 [SETUP] `401`, không có token<br>B5 [CC] `401`; [TL] không có token<br>B6 [TL] `200`, có `token` của R (L-12)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-12 | CC, TL | Ô C4. | AI |  |  |
| 13 | TC-LOGIN-G2-13 | Kiểm tra tài khoản vẫn khóa khi gửi mật khẩu đúng nhiều lần trong lúc khóa | D1: mật khẩu đúng gửi trong lúc khóa bị từ chối, không cấp token và không mở khóa | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. DUNG(R), gửi ngay<br>B6. DUNG(R), gửi ngay | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5 [TL] bị từ chối (L-07); [SL] mã thuộc `{423, 429}` (L-05)<br>B6 [TL] bị từ chối: request đúng ở B5 không mở khóa (L-07); [SL] mã thuộc `{423, 429}`<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-05, L-07 | TL, SL | Ô D1. | AI |  |  |
| 14 | TC-LOGIN-G2-14 | Kiểm tra đăng nhập sai trong lúc khóa bị chặn và tài khoản vẫn khóa | D2: mật khẩu sai gửi trong lúc khóa bị chặn; tài khoản vẫn ở trạng thái khóa | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. SAI(R), gửi ngay<br>B6. DUNG(R), gửi ngay | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5 [TL] bị từ chối (L-08); [SL] mã thuộc `{423, 429}` (L-05)<br>B6 [TL] bị từ chối: tài khoản vẫn khóa (L-07)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-05, L-07, L-08 | TL, SL | Ô D2. | AI |  |  |
| 15 | TC-LOGIN-G2-15 | Kiểm tra đăng nhập sai trong lúc khóa không gia hạn thời gian khóa | D2: lần sai gửi ở giây thứ 10 không dời thời điểm mở khóa; giây thứ 32 tính từ lần sai thứ 3 đã đăng nhập được | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. Chờ tới 10 s kể từ response của B4, rồi SAI(R)<br>B6. Chờ tới 32 s kể từ response của B4, rồi DUNG(R) | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5 [TL] bị từ chối (L-08)<br>B6 [SL] `200`, có `token`: thời gian khóa không bị gia hạn (L-08)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-08, L-11 | TL, SL | Ô D2, D5. **Chậm**: chờ 32 s. | AI |  |  |
| 16 | TC-LOGIN-G2-16 | Kiểm tra request thiếu `password` trong lúc khóa không cấp token và không mở khóa | D3: lỗi đầu vào gửi trong lúc khóa bị từ chối; tài khoản vẫn khóa | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. LOI400(R): không gửi trường `password`, gửi ngay<br>B6. DUNG(R), gửi ngay | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5 [TL] bị từ chối; [SL] mã thuộc `{400, 423, 429}` (L-16, L-05; quyết định duyệt bước 1)<br>B6 [TL] bị từ chối: tài khoản vẫn khóa (L-07)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-05, L-07, L-16 | TL, SL | Ô D3. | AI |  |  |
| 17 | TC-LOGIN-G2-17 | Kiểm tra tài khoản đang khóa không được mở bởi hoạt động trên tài khoản khác | D4: đăng nhập trên tài khoản Q không ảnh hưởng tới khóa của R, và khóa của R không ảnh hưởng tới Q | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R và Q, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] Đăng ký Q<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. [SETUP] SAI(R)<br>B6. DUNG(Q), gửi ngay<br>B7. DUNG(R), gửi ngay | R, Q | B1, B2 [SETUP] `200`<br>B3, B4 [SETUP] `401`, không có token<br>B5 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B6 [TL] `200`, có `token` của Q: khóa của R không lan sang Q (L-12)<br>B7 [TL] bị từ chối: R vẫn khóa (L-07, L-12)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-07, L-12 | TL | Ô D4. | AI |  |  |
| 18 | TC-LOGIN-G2-18 | Kiểm tra tài khoản còn khóa ở giây thứ 28 kể từ lần sai thứ ba | Biên thời gian 28 s (dưới ngưỡng 30 s): mật khẩu đúng vẫn bị từ chối | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. Chờ tới 28 s kể từ response của B4, rồi DUNG(R) | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5 [TL] bị từ chối: chưa đủ 30 giây (SRS L42, L-11); [SL] mã thuộc `{423, 429}` (L-05)<br>Mọi bước: [CC] mã không phải `500` (C-09) | Boundary | Chuyển trạng thái; BVA thời gian (28 s) | L-05, L-07, L-11; SRS L42 | TL, SL | Ô D1; T-B2. **Chậm**: chờ 28 s. | AI |  |  |
| 19 | TC-LOGIN-G2-19 | Kiểm tra tài khoản được mở khóa ở giây thứ 32 kể từ lần sai thứ ba | D5 và biên thời gian 32 s (trên ngưỡng 30 s): mật khẩu đúng đăng nhập được | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. Chờ tới 32 s kể từ response của B4, rồi DUNG(R) | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5 [TL] `200`, có `token`: khóa chỉ kéo dài 30 giây (SRS L42, L-11)<br>Mọi bước: [CC] mã không phải `500` (C-09) | Boundary | Chuyển trạng thái; BVA thời gian (32 s) | L-11; SRS L42 | TL | Ô D5; T-B4. **Chậm**: chờ 32 s. | AI |  |  |
| 20 | TC-LOGIN-G2-20 | Kiểm tra bộ đếm về 0 sau khi hết thời gian khóa | D5: sau khi mở khóa, hai lần sai tiếp theo không khóa lại tài khoản | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. Chờ tới 32 s kể từ response của B4, rồi SAI(R)<br>B6. SAI(R)<br>B7. DUNG(R) | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5 [SL] `401` (không phải mã khóa): bộ đếm đã về 0 (L-09); [TL] không có token<br>B6 [SL] `401` (không phải mã khóa) (L-09); [TL] không có token<br>B7 [SL] `200`, có `token`: hai lần sai sau khi mở khóa chưa đủ để khóa lại (L-09)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-09, L-11 | SL, TL | Ô D5, A2, B2. **Chậm**: chờ 32 s. | AI |  |  |
| 21 | TC-LOGIN-G2-21 | Kiểm tra tài khoản bị khóa lại khi sai ba lần liên tiếp sau khi đã được mở khóa | Vòng S0 → SK → S0 → SK: cơ chế khóa vẫn hoạt động sau một chu kỳ khóa và mở | API-1 Login / khóa tài khoản | ENV-LOCAL | Đã reset SUT. Tài khoản riêng R, đăng ký trong chính test (bước [SETUP]). | B1. [SETUP] Đăng ký R<br>B2. [SETUP] SAI(R)<br>B3. [SETUP] SAI(R)<br>B4. [SETUP] SAI(R)<br>B5. Chờ tới 32 s kể từ response của B4, rồi SAI(R)<br>B6. SAI(R)<br>B7. SAI(R)<br>B8. DUNG(R), gửi ngay | R | B1 [SETUP] `200`<br>B2, B3 [SETUP] `401`, không có token<br>B4 [SETUP] bị từ chối, mã thuộc `{401, 423, 429}`<br>B5, B6, B7 [TL] bị từ chối<br>B8 [TL] bị từ chối: ba lần sai liên tiếp sau khi mở khóa lại khóa tài khoản (SRS L42)<br>Mọi bước: [CC] mã không phải `500` (C-09) | State transition | Chuyển trạng thái | L-06, L-11; SRS L42 | TL | Ô D5, C2. **Chậm**: chờ 32 s. Kết quả ở B8 đúng với cả hai cách đọc L-09 (bộ đếm về 0 hay giữ nguyên). | AI |  |  |

### Độ phủ ô của bảng trạng thái × sự kiện

| Ô hoặc điểm biên | Test phủ |
|---|---|
| A1 | G2-01 |
| A2 | G2-02, G2-03, G2-05, G2-20 |
| A3 | G2-07 |
| A4 | G2-10 |
| B1 | G2-02, G2-03 |
| B2 | G2-03, G2-04, G2-05, G2-20 |
| B3 | G2-08 |
| B4 | G2-11 |
| C1 | G2-04, G2-05 |
| C2 | G2-06, G2-21 |
| C3 | G2-09 |
| C4 | G2-12 |
| D1 | G2-06, G2-13, G2-18 |
| D2 | G2-14, G2-15 |
| D3 | G2-16 |
| D4 | G2-17 |
| D5 | G2-15, G2-19, G2-20, G2-21 |
| T-B1 | G2-06 |
| T-B2 | G2-18 |
| T-B4 | G2-19 |

Không sinh test: A5 (không áp dụng), B5 và C5 (quyết định 1), T-B3 đúng 30 s (quyết định 3).

### Tổng hợp bước 2

- 21 test: 16 test nhanh, 5 test chậm (G2-15, G2-18, G2-19, G2-20, G2-21), tổng thời gian chờ khoảng 156 giây.
- Cả 17 ô có hành vi xác định và ba điểm biên thời gian đều có ít nhất một test.

### Ghi chú thiết kế

- **A2 và B2 không dò trực tiếp được.** Không có request nào chỉ ra "bộ đếm đúng bằng 1". Hai ô này được xác nhận gián tiếp bằng ba test: sai 1 lần rồi đăng nhập đúng được (G2-02), sai 2 lần rồi đăng nhập đúng được (G2-04), sai 3 lần thì khóa (G2-06). Ba kết quả cùng đúng thì mỗi lần sai tăng bộ đếm đúng 1.
- **Nếu SUT khóa sớm hơn 3 lần sai**, các bước `[SETUP] SAI(R)` thứ hai sẽ không trả `401` và những test dựng trạng thái S2 hoặc SK thành Blocked. Khi đó G2-04 là test Fail chỉ ra lỗi; các test Blocked không được tính là Fail.
- **G2-15, G2-18, G2-19** dựa vào đồng hồ của máy chạy test. Sai số do độ trễ mạng nhỏ hơn nhiều so với khoảng đệm 2 giây ở mỗi phía của ngưỡng 30 giây.
- **G2-21** thêm ngoài bảng ô: nó đi hết một vòng khóa, mở, khóa lại. Bảng ô chỉ yêu cầu phủ từng cạnh riêng lẻ.
