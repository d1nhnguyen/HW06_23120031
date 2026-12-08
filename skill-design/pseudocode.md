# Bộ sinh test API bằng AI: pseudocode

> **Nguồn:** pseudocode này và `.claude/skills/eshop-api-testgen/SKILL.md` do AI soạn theo quy trình đã chạy ba lần trong bài (login, checkout, admin order status), sinh viên rà soát và duyệt. Sơ đồ `so_do.png` (file gốc `so_do.drawio`) do sinh viên vẽ bằng draw.io; luồng chính ở mục 2 theo sơ đồ đó.

Bộ sinh nhận đặc tả API và tên một endpoint, trả về bộ test case dạng CSV cùng các bảng trung gian. Nó không gọi SUT và không đọc mã nguồn backend: kết quả mong đợi chỉ được lấy từ tài liệu.

Thiết kế này rút từ quy trình đã chạy tay ba lần trong bài (login, checkout, admin order status). Mỗi quy tắc ở mục 4 ứng với một lỗi đã gặp thật; cột "Nguồn" ghi nơi lỗi đó được ghi lại.

## 1. Đầu vào và đầu ra

| | Tên | Nội dung |
|---|---|---|
| Vào | `spec` | Đặc tả API (`spec/api_specification.md`) và tài liệu yêu cầu (README của SUT) |
| Vào | `endpoint` | Method và đường dẫn, ví dụ `PUT /api/admin/orders/:id/status` |
| Vào | `quy_uoc` | Tiền tố mã TC, 19 cột của CSV, các nhãn `[SETUP]` `[TL]` `[CC]` `[SL]` `[INFO]` |
| Vào | `bai_hoc` | Danh sách phát hiện từ các lần audit trước (`testcases/audit/*.md`) |
| Ra | `oracle` | Bảng quyết định: chỗ tài liệu thiếu, mơ hồ, mâu thuẫn; kết quả chốt; mức căn cứ |
| Ra | `raw/Gk_v1.md` | Bảng trung gian và test thô của từng lượt, giữ nguyên văn |
| Ra | `api.csv` | Test case đã gộp, đánh mã chính thức |
| Ra | `audit.md` | Bảng phát hiện và nhãn đề xuất cho từng test |
| Ra | `de_ngoai.md` | Những gì bộ sinh cố ý không phủ, làm gợi ý cho test do người viết thêm |

## 2. Luồng chính

```text
HÀM sinh_test(spec, endpoint, quy_uoc, bai_hoc):

    # Pha 0: hiểu đề
    rang_buoc ← trich_nguyen_van(spec, endpoint)        # mỗi câu kèm tên file và số dòng
    oracle    ← lap_bang_oracle(rang_buoc)
    LẶP:
        CHỜ NGƯỜI DUYỆT(oracle)                         # người chốt cột Quyết định và Mức căn cứ
        NẾU đạt: THOÁT LẶP
        cap_nhat(oracle, gop_y)                         # chưa đạt: sửa rồi trình lại

    # Pha 1: sinh theo bốn lượt, mỗi lượt một kỹ thuật
    de_ngoai ← []
    VỚI k TRONG [G1 phân hoạch và giá trị biên,
                 G2 chuyển trạng thái,
                 G3 bảo mật,
                 G4 schema và xử lý lỗi]:

        LẶP:
            bang_k ← lap_bang_trung_gian(k, endpoint, oracle, bai_hoc, gop_y)
            cau_tra_loi, gop_y ← CHỜ NGƯỜI DUYỆT(bang_k, bang_k.cau_hoi)   # người trả lời và góp ý
            NẾU người duyệt bảng: THOÁT LẶP             # chưa đạt: lập lại bảng theo góp ý

        NẾU cau_tra_loi đổi oracle:
            cap_nhat(oracle); dong_bo(openapi)
        test_k ← viet_test(bang_k, oracle, quy_uoc)
        luu_nguyen_van("raw/" + k + "_v1.md", bang_k, test_k)

        kiem_dinh_dang(test_k, quy_uoc)                 # đủ cột, mỗi dòng Expected một nhãn
        de_ngoai += bang_k.phan_de_ngoai

    # Pha 2: gộp
    tat_ca ← noi(test_G1, test_G2, test_G3, test_G4)
    (giu, loai) ← loai_trung(tat_ca)                    # cùng request: giữ test có nhiều assertion hơn
    danh_ma_chinh_thuc(giu); sua_tham_chieu_cheo(giu, loai)
    ghi("api.csv", giu); ghi("gop.md", anh_xa_ma, loai)

    # Pha 3: tự soát, người chốt nhãn; lặp tới khi người duyệt
    LẶP:
        phat_hien ← soat_cheo(giu, oracle, bai_hoc)
        ghi("audit.md", phat_hien, nguon_nhan = "AI đề xuất; người duyệt")
        CHỜ NGƯỜI DUYỆT(phat_hien)
        NẾU đạt: THOÁT LẶP
        ap_sua(giu, phat_hien_can_sua); gom(de_ngoai)   # chưa đạt: sửa rồi soát lại

    # Đầu ra chỉ được xuất sau khi người duyệt nhãn audit
    ghi("api.csv", giu); ghi("de_ngoai.md", de_ngoai)
    TRẢ VỀ oracle, giu, phat_hien, de_ngoai

# Vòng phản hồi giữa các lần chạy: audit.md của lần này là bai_hoc của lần sau
bai_hoc_lan_sau ← bai_hoc + phat_hien
```

## 3. Các hàm con

### 3.1 Lập bảng oracle

```text
HÀM lap_bang_oracle(rang_buoc):
    VỚI mỗi khía cạnh TRONG [tham số vào, mã trạng thái, body trả về,
                              xác thực, phân quyền, tác dụng phụ, trạng thái]:
        NẾU tài liệu nói rõ:            loai ← "Có";        muc ← TL
        NẾU tài liệu không nói:         loai ← "Thiếu"
        NẾU đọc được nhiều cách:        loai ← "Mơ hồ"
        NẾU hai chỗ nói khác nhau:      loai ← "Mâu thuẫn"

        VỚI loai KHÁC "Có":
            de_xuat ← quyết định dựa trên chuẩn chung (slide, RFC, OWASP) → muc ← CC
                      hoặc suy ra từ ngữ cảnh                              → muc ← SL
            ghi cả cách đọc ngược lại, nếu có
    TRẢ VỀ bảng (mã quyết định, loại, câu hỏi, dòng dẫn, quyết định, lý do, mức)
```

Mức căn cứ quyết định cách xử lý khi assertion fail:

| Mức | Nghĩa | Khi fail |
|---|---|---|
| TL | Tài liệu của SUT nói rõ | Bug |
| CC | Chuẩn chung (slide môn học, RFC, OWASP) | Bug |
| SL | Suy luận của người kiểm thử | Đề xuất cải thiện |

### 3.2 Bảng trung gian của từng lượt

```text
HÀM lap_bang_trung_gian(k, endpoint, oracle, bai_hoc):
    CHỌN k:
      G1: VỚI mỗi tham số (path, body, header):
              lớp hợp lệ, lớp không hợp lệ (kiểu, định dạng, miền, thiếu, null, rỗng),
              lớp chưa có oracle, giá trị biên quanh từng mốc
      G2: ma trận trạng thái hiện tại × sự kiện; mỗi ô: hợp lệ hay bị từ chối
          các chuỗi nhiều bước; cách đưa đối tượng tới trạng thái xuất phát
      G3: mối đe dọa theo OWASP API Top 10 áp vào endpoint
          bảng riêng: những gì hộp đen không kiểm được
      G4: body hỏng, sai Content-Type, sai method, trường thừa, body lớn,
          đối chiếu response với schema trong openapi.yaml

    VỚI mỗi dòng:
        gắn mã quyết định oracle và mức của TỪNG VẾ (mã trạng thái; trạng thái sau khi đọc lại)
        NẾU dòng trùng với lượt trước: ghi "trùng", không sinh lại
        NẾU không có oracle về mã: dùng assertion nhất quán (liệt kê đủ các kết quả chấp nhận)
        NẾU dữ liệu thử có thể đụng dữ liệu của test khác: thu hẹp hoặc bỏ, ghi lý do

    cau_hoi ← mọi chỗ phải chọn mà oracle chưa quyết
    TRẢ VỀ (bảng, cau_hoi, phan_de_ngoai)
```

### 3.3 Viết test

```text
HÀM viet_test(bang, oracle, quy_uoc):
    VỚI mỗi dòng của bảng:
        tien_dieu_kien ← các bước [SETUP]: tài khoản riêng, dữ liệu riêng, đưa tới trạng thái xuất phát
        buoc_kiem      ← đúng một request đang kiểm (hoặc một chuỗi, với test chuỗi)
        doc_lai        ← đọc trạng thái sau request bằng một kênh không phụ thuộc vào thứ đang kiểm
        ket_qua        ← mỗi assertion một nhãn theo mức căn cứ
        ghi 19 cột, mã tạm TC-<API>-Gk-NN, Người thêm = AI
```

### 3.4 Soát chéo

```text
HÀM soat_cheo(tests, oracle, bai_hoc):
    VỚI mỗi test, kiểm lần lượt:
        1. Mã oracle được dẫn có tồn tại, mức căn cứ có khớp bảng oracle
        2. [SETUP] có dùng mã ở mức SL
        3. Có assertion dạng "nếu… thì…"
        4. Tiền điều kiện thừa (bước dựng mà request đang kiểm không dùng) hoặc thiếu
        5. Bước và dữ liệu đủ để người khác chạy lại
        6. Trùng với test khác
        7. Tham chiếu chéo còn đúng sau khi gộp
        8. Có thể làm hỏng dữ liệu của test khác
        9. Request thực gửi đi có đúng như mô tả (công cụ có thể tự sửa header, đường dẫn, body)
       10. Từng phát hiện trong bai_hoc có lặp lại ở test này
    nhan_de_xuat ← VALID | INCOMPLETE (sửa được) | INVALID (kết quả mong đợi sai hoặc không kiểm được)
    TRẢ VỀ bảng (test, vấn đề, nhãn đề xuất, cách sửa)
```

## 4. Quy tắc bắt buộc

| # | Quy tắc | Nguồn |
|---|---|---|
| 1 | Không gọi SUT, không đọc mã nguồn khi sinh test. Kết quả mong đợi chỉ từ tài liệu và bảng oracle. | Quy ước của bài |
| 2 | Bước `[SETUP]` chỉ đòi điều tài liệu nói rõ (mã thuộc 2xx, trường có trong tài liệu). `[SETUP]` fail thì test là Blocked, không phải Failed. | Audit API-1: 10 test INVALID |
| 3 | Không viết assertion có điều kiện. Khi có nhiều kết quả chấp nhận được, liệt kê đủ và coi mọi kết quả khác là fail. | Audit API-1 |
| 4 | Mỗi vế của kết quả mong đợi mang mức căn cứ riêng. Mã trạng thái cụ thể thường ở mức thấp hơn việc "bị từ chối". | Oracle C-06, K-14, K-17 |
| 5 | Mỗi test tự dựng tài khoản và dữ liệu riêng, không dùng chung với test khác. | Thiết kế bộ test |
| 6 | Request có thay đổi dữ liệu phải có bước đọc lại. Kênh đọc lại không phụ thuộc vào thứ đang kiểm. | G1 API-3, quyết định S-16 |
| 7 | Dữ liệu thử mà trường hợp xấu nhất đụng tới dữ liệu của test khác thì thu hẹp hoặc bỏ, và ghi thành giới hạn. | G3 API-3: payload injection |
| 8 | Hành vi của công cụ gửi request (tự thêm `Content-Type`, chuẩn hóa đường dẫn, gộp khóa trùng) phải được kiểm bằng `[SETUP]` trên request thực gửi đi. | Audit API-1 phát hiện 6, audit API-3 phát hiện 4 |
| 9 | Ô tài liệu mâu thuẫn hoặc có cách đọc ngược: ghi cả hai cách đọc kèm dòng dẫn vào Remarks. | Oracle S-01, S-02 |
| 10 | Giữ nguyên văn output đầu tiên của từng lượt. Mọi sửa đổi đi qua bước audit. | Yêu cầu của đề về human review |
| 11 | Bộ sinh dừng ở mỗi điểm `CHỜ NGƯỜI DUYỆT`. Nó không tự gán nhãn audit và không tự chốt mức căn cứ. | Lỗi ở API-2: nhãn VALID được gán khi chưa có người duyệt |

## 5. Giới hạn của thiết kế

- Bộ sinh bỏ sót có hệ thống các test **liên API** và **đồng thời**. Cả bốn bug do test của sinh viên tìm ra đều thuộc hai nhóm này: BUG-78 và BUG-85 (đồng thời), BUG-82 và BUG-83 (liên API). File `de_ngoai.md` liệt kê các hướng đó để người viết thêm, nhưng không thay được bước Extend.
- Chất lượng test phụ thuộc bảng oracle. Một quyết định sai mức căn cứ sẽ lan sang mọi test dùng nó.
- Bộ sinh không chạy test, nên không biết test nào tìm ra bug. Việc hiện thực thành collection và chạy Newman là bước riêng (`scripts/build_collection.js`).
