# AI Audit Report – HW06 API Testing (23120031)

> **I use AI tools for the following tasks,** as listed in section 3 below: analysing the API specification and drafting the oracle table, generating test cases technique by technique, cross-checking test cases during audit, drafting the extended test cases from my ideas, implementing the Postman collection and helper scripts, analysing Newman results and drafting bug reports, building the CI/CD pipeline, drafting the pseudocode and Agent Skill, and drafting the reports. Every interaction with Claude Code (tool, date and time, prompt, output) is in [prompt_log.md](prompt_log.md).

## Thông tin sinh viên

Báo cáo theo template **AI-02 – AI Audit Report** của môn. Đối chiếu: mục 1 của template là bảng dưới đây; mục 3 (bảng audit theo artifact) là [mục 7](#7-bảng-audit-theo-artifact); mục 4 là [mục 8](#8-tổng-kết-độ-chính-xác-của-ai); mục 5 là [mục 9](#9-kết-luận-khi-nào-nên-và-không-nên-dùng-ai); mục 6 là [mục 10](#10-khai-báo-bắt-buộc). Các mục 1–6 bên dưới là phần khai báo chi tiết của bài.

| Trường | Giá trị |
|---|---|
| Họ tên sinh viên | *(sinh viên điền)* |
| MSSV | 23120031 |
| Lớp | *(sinh viên điền)* |
| Mã bài | HW06 – AI-assisted API Testing |
| Ngày làm bài | 06/12/2026 – 08/12/2026 |
| Công cụ AI đã dùng | Claude Code (`claude-fable-5-2`, `claude-opus-5-5`); Gemini Neon; AI tích hợp trong Postman 12 (một đề xuất, bị từ chối) |
| Có dùng AI | [x] Có  [ ] Không |

## 1. Công cụ AI

| Công cụ | Model | Dùng ở đâu |
|---|---|---|
| Claude Code, chạy qua ứng dụng T3 Code | `claude-fable-5-2` | Phiên lập kế hoạch và soát kết quả |
| Claude Code, VS Code extension | `claude-fable-5-2`; từ giữa phiên thực thi API-2 trở đi là `claude-opus-5-5` | Các phiên thực thi |
| AI tích hợp trong Postman 12 (khung "AI" bên phải) | không rõ | Tự đề xuất sửa test một lần khi mock lỗi; sinh viên không dùng đề xuất (mục 4) |
| Gemini Neon (tên do sinh viên cung cấp) | không rõ | Dùng ngày 07–08/12/2026: soạn phần quyết định và lý do của bảng oracle; soạn các dòng test Extend theo ý tưởng của sinh viên (mục 3). Các lượt này không có trong log Claude Code |

Không dùng công cụ kiểm thử LLM (Promptfoo, DeepEval, Ragas).

## 2. Các phiên và nhật ký

Bài dùng hai vai:

- **Phiên lập kế hoạch và soát kết quả** (nhãn "Kế hoạch" trong nhật ký):
  - đọc đề;
  - lập file kế hoạch `HW06/HW06_Ke_hoach.md`, nằm ngoài repo, không nộp;
  - soạn prompt cho phiên thực thi;
  - soát kết quả từng bước và hướng dẫn sinh viên các thao tác thủ công.
- **Các phiên thực thi** (nhãn "Thực thi API-1", "Thực thi API-2", "Thực thi API-3"): làm việc trong repo theo prompt sinh viên dán vào. Mỗi API dùng một phiên mới. Phiên thứ ba làm tiếp phần tạo issue, CI/CD, Agent Skill, Postman và hồ sơ nộp bài.

Phần lớn prompt của phiên thực thi do phiên lập kế hoạch soạn, kể cả các câu "Duyệt bảng với các quyết định…" ở điểm dừng của từng lượt sinh test. Sinh viên đọc rồi chuyển sang phiên thực thi, có khi sửa hoặc thêm ý. Vì vậy nhật ký của phiên lập kế hoạch là nơi xem prompt được soạn ra sao, còn nhật ký phiên thực thi là nơi xem prompt thực gửi đi.

Nhật ký [prompt_log.md](prompt_log.md) xuất tự động bằng `python3 scripts/xuat_prompt_log.py` từ log `.jsonl` của Claude Code, gồm năm phiên: bốn phiên trên và một phiên hỏi đề ngày 26/11/2026 (hỏi yêu cầu HW05, HW06 và nên chọn bộ API nào). Mỗi lượt có:
- công cụ, model, ngày giờ;
- prompt nguyên văn;
- câu trả lời văn bản cuối cùng của AI, cắt ở 1500 ký tự.

Mọi dòng chứa địa chỉ email đã bị bỏ.

### 2.1 Các lượt dùng Gemini Neon

Gemini Neon được dùng ngày 07–08/12/2026 cho hai việc: soạn phần quyết định và lý do của bảng oracle (trước commit `a14686e`) và soạn các dòng test Extend theo ý tưởng của sinh viên. Prompt và output của các lượt này **không có** trong [prompt_log.md](prompt_log.md), vì nhật ký chỉ được xuất từ log của Claude Code. Repo cũng không giữ bản output gốc của Gemini; chỉ có bản đã qua sinh viên rà soát, sửa (bảng oracle) và qua phiên thực thi hoàn thiện định dạng (test Extend). Hiện bài không có nhật ký riêng cho các lượt Gemini.

## 3. Ai làm gì ở từng bước

"KH" là phiên lập kế hoạch, "TH" là phiên thực thi, "SV" là sinh viên.

| Bước | AI làm | Sinh viên làm | Bằng chứng |
|---|---|---|---|
| Chọn API | Phiên hỏi đề phân tích các bộ API và gợi ý bộ 1 | Chốt bộ 1 với nhóm, điền bảng phân công | Nhật ký phiên "Hỏi đề" |
| Dựng repo, smoke | TH: cấu trúc repo, `sut.sh`, collection khung gắn `X-Student-Id`, smoke ba endpoint | Chạy smoke trong Postman, chụp Console và Runner | `460b4b2`, `09a3baf`; `evidence/console/23120031_smoke_console_*.png` |
| Phân tích yêu cầu, bảng oracle | TH: bản thô liệt kê tham số, ràng buộc, các điểm thiếu, mơ hồ, mâu thuẫn (lưu nguyên ở `spec/raw/00_oracle_v1.md`). Phần quyết định và lý do: Gemini Neon soạn. KH: hướng dẫn cách điền, cho ví dụ bốn dòng, đề xuất thêm cột Mức căn cứ và soát các lần sửa | Sửa và chốt quyết định, lý do, mức căn cứ; quyết định mọi lần tách hoặc nâng mức sau đó | `8386fbf` (bản thô), `a14686e` (quyết định), `fdf74ed` (cột Mức căn cứ) và các commit `[setup] Bảng oracle…` |
| OpenAPI | TH: sinh `spec/openapi.yaml`, đồng bộ sau mỗi lần sửa oracle, chạy Spectral, soạn file audit. KH: soát chéo, nêu bốn điểm sai và nhãn gợi ý | Quyết định nhãn INCOMPLETE và các bản sửa | `4522f74`, `b66ce9e`; [`spec/openapi_audit.md`](../spec/openapi_audit.md) |
| Generate (ba API) | TH: mỗi lượt lập bảng lớp / ma trận / điểm kiểm, dừng; sau khi được duyệt thì viết test, gộp bốn lượt, loại trùng. KH: soạn prompt từng lượt và soạn câu trả lời duyệt, kèm nhận xét lỗi của bản thô | Đọc bảng của từng lượt và câu trả lời duyệt do KH soạn, quyết định rồi gửi; chọn commit bản thô trước khi sửa | Commit `[API-n][generate]`; `testcases/raw/` |
| Audit API-1 | KH: soát chéo, nêu điểm nghi vấn và nhãn gợi ý. TH: áp bản sửa vào CSV, viết file audit | Quyết định nhãn từng test; lý do theo nhóm cho các test VALID dùng câu gợi ý của KH, sinh viên chỉnh ở vài test | `12af999`, `7ab997a`; [`api1_login_audit.md`](../testcases/audit/api1_login_audit.md) |
| Audit API-2 | KH soát chéo và đề xuất nhãn. TH **gán nhãn vào CSV trước khi sinh viên duyệt** (mục 4) | Duyệt nhãn sau đó ("tôi đồng ý với quyết định duyệt valid các cases đó") | `93ba6a7`; [`api2_checkout_audit.md`](../testcases/audit/api2_checkout_audit.md) |
| Audit API-3 | TH soát chéo theo danh sách lỗi đã gặp ở hai API trước, đề xuất nhãn; KH soát lại | Duyệt bảng phát hiện kèm điều chỉnh (ngày duyệt 08/12/2026) | `a062de1`; [`api3_status_audit.md`](../testcases/audit/api3_status_audit.md) |
| Extend (15 test) | KH: trước mỗi bước Extend liệt kê những chỗ AI đã tự để ngoài khi sinh test; sau đó soát mức căn cứ của test sinh viên. Gemini Neon: soạn các dòng test theo ý tưởng của sinh viên. TH: hoàn thiện định dạng (đủ 19 cột, đúng quy ước `[SETUP]`/`[TL]`/`[CC]`/`[SL]`), không đổi ý tưởng | Chọn ý tưởng cho 5 test mỗi API; rà soát các dòng AI soạn; chốt quyết định oracle mới C-13, L-19, K-17, S-17 (câu chữ của C-13, L-19 do TH viết, sinh viên chấp nhận) | `d18b768`, `7709488`, `20585de` và các commit `[API-n][extend]` khác |
| Execute | TH: hạ tầng dựng collection từ CSV (`scripts/build_collection.js`, `postman/defs/`, luật đổi câu thành assertion), script tổng hợp, chạy thử sau reset | **Chạy lần chính thức** của cả ba API bằng `npm run test:apiN`; **chụp ảnh terminal Newman và Postman Console** | Commit `[API-n][execute]` "Kết quả chạy chính thức"; `evidence/newman/`, `evidence/console/` |
| Phân tích kết quả, bug | TH: gom nhóm hiện tượng (`reports/api2_phan_tich.md`, `api3_phan_tich.md`), đối chiếu trùng với mọi issue đã có, soạn danh sách bug và 12 nháp issue, đề xuất mức nghiêm trọng. KH: soát | Đọc 12 nháp và đồng ý tạo issue | `8d1c11f`, `5a59b65`, `0d21014`; [`bugs/00_danh_sach.md`](../bugs/00_danh_sach.md) |
| Tạo issue | TH: tạo 12 issue bằng `gh issue create` (tài khoản `d1nhnguyen`), **chụp ảnh 12 issue bằng script** `scripts/chup_issue.py` | Cho phép tạo issue | `37419ea`; `evidence/issues/` |
| CI/CD | TH: workflow, `scripts/ci_run.sh`, cổng `scripts/cong_ci.js`, `scripts/sinh_known_bugs.js`, ba commit mẫu, báo cáo `ci/README.md` | Đặt yêu cầu thiết kế (danh sách lỗi đã biết sinh bằng script, không nới assertion, không retry); **chụp hai ảnh trang Actions khi đã đăng nhập và ảnh mục "Lý do không đạt"** | `cff21cb`, `3af7887`, `7a6e56d`, `f167db4`, `c193e8b`; `evidence/ci/` |
| Tính năng Postman | TH: folder `00 Mock` dựng bằng script, `env_mock.json`, `globals.json`, mock cục bộ, báo cáo `report/postman_features.md`. KH: hướng dẫn thao tác trên giao diện | Thao tác trên Postman: workspace, import, environment, Runner, mock server, monitor; **chụp mọi ảnh trong `evidence/postman/`** | `0c67460` → `8801d2d` |
| Agent Skill | KH: ví dụ cách vẽ (mermaid) và nhận xét các bản sơ đồ; **soạn `skill-design/pseudocode.md` và `.claude/skills/eshop-api-testgen/SKILL.md`**. TH: `skill-design/README.md`, đổi tên file | **Vẽ sơ đồ bằng draw.io** (`so_do.drawio`, `so_do.png`); rà soát và duyệt pseudocode, SKILL.md | `95b2e39`; [`skill-design/`](../skill-design/README.md) |
| Hồ sơ nộp bài | TH: script số liệu, Excel, `report/BAO_CAO.md`, `bugs/README.md`, báo cáo này, `scripts/xuat_prompt_log.py`, README. KH: soạn yêu cầu cho lượt này | Rà soát; trả lời các chỗ AI không chắc ai làm; điền điểm tự chấm | Commit `[docs]` |
| AI Critique | KH soạn lúc 20:21 ngày 08/12/2026 | Đọc và duyệt, không sửa nội dung | [`AI_Critique.md`](AI_Critique.md) |

## 4. Khai báo trung thực

1. **Hai vai, và ai soạn prompt.** Bài dùng một phiên lập kế hoạch và soát kết quả cùng các phiên thực thi. Phần lớn prompt của phiên thực thi do phiên lập kế hoạch soạn; sinh viên đọc rồi chuyển. Các quyết định ở điểm dừng của từng lượt sinh test cũng thường do phiên lập kế hoạch soạn thành câu trả lời mẫu, sinh viên đọc, chọn rồi gửi.
2. **Đọc mã nguồn backend.** Phiên lập kế hoạch có đọc `backend/server.js` và `database.js` của SUT để soát kết quả. Nó ghi lại "những điều đã biết về SUT" vào file kế hoạch và dùng các điều này khi soát bản AI sinh, khi gợi ý chỗ AI để ngoài và khi soát bug. Các phiên thực thi không đọc mã nguồn backend; kết quả mong đợi của test chỉ lấy từ `api_specification.md`, `README.md` của SUT và bảng oracle.
3. **Phiên thực thi API-1 có đọc phần "những điều đã biết về SUT".** Phiên này đọc toàn bộ file kế hoạch, kể cả phần ghi các điều đã biết về SUT, rồi tự khai với sinh viên. Phiên lập kế hoạch soát lại G1, G2 và không thấy kết quả mong đợi nào chép theo hành vi thật của SUT. Dấu vết duy nhất là tên ba trường nội bộ ở L-02, đã được dẫn nguồn lại về `PROJECT_GUIDE.md`. Phiên này cũng thấy header response của SUT trong ảnh Console smoke mà sinh viên chụp. Từ API-2, mỗi API dùng một phiên thực thi mới, không đọc file kế hoạch.
4. **Commit `39c7007` lẫn 5 dòng test của sinh viên.** Message ghi "94 TC, bản thô của AI", nhưng commit có cả 5 dòng TC-CHECKOUT-095 → 099. Sinh viên đã thêm các dòng này vào file trước khi phiên thực thi commit bản gộp, và lệnh commit lấy cả file. Lịch sử được giữ nguyên, không force-push; ghi chú nằm ở đầu `testcases/audit/api2_checkout_audit.md` và `testcases/api2_checkout_gop.md`.
5. **Ở API-2, nhãn audit do AI gán trước khi sinh viên duyệt.** Phiên thực thi điền nhãn VALID vào CSV khi sinh viên chưa đọc các test đó. Sinh viên duyệt sau, ở lượt tiếp theo. Ở API-1 và API-3, nhãn chỉ được ghi sau khi sinh viên quyết định.
6. **Test Extend.** Ý tưởng của 15 test là của sinh viên. Trước mỗi bước Extend, phiên lập kế hoạch đã liệt kê những chỗ AI tự để ngoài khi sinh test, và nhiều test của sinh viên nằm trong các hướng đó:
   - API-1: biến thể hoa/thường của email, header `X-Powered-By`;
   - API-2: checkout đồng thời, token của tài khoản đã xóa, đơn mới sau đơn `canceled`, đọc đơn của người khác;
   - API-3: cả năm hướng.

   Các dòng test do Gemini Neon soạn theo ý tưởng của sinh viên, sinh viên rà soát. Phiên thực thi chỉ hoàn thiện định dạng. Phần lý do "vì sao AI sót" ở cột Remarks của API-1 và API-2 gần với lời gợi ý của phiên lập kế hoạch.
7. **Pseudocode, SKILL.md, báo cáo và AI Critique do AI soạn.**
   - Sơ đồ bộ sinh test do sinh viên tự vẽ bằng draw.io. Phiên lập kế hoạch chỉ cho ví dụ ký hiệu và nhận xét các bản vẽ.
   - `pseudocode.md` và `SKILL.md` do phiên lập kế hoạch soạn, sinh viên rà soát và duyệt.
   - `ai/AI_Critique.md` do phiên lập kế hoạch soạn lúc 20:21 ngày 08/12/2026; sinh viên đọc và duyệt, không sửa nội dung.
   - Các báo cáo do phiên thực thi soạn, sinh viên rà soát: báo cáo chính, `report/postman_features.md`, `ci/README.md`, bug report, nháp issue, file phân tích và báo cáo này.
8. **Ảnh và lần chạy.**
   - Sinh viên chụp: ảnh Postman Console có `X-Student-Id`, ảnh terminal Newman, ảnh Postman, ảnh trang Actions.
   - Lần chạy chính thức của ba API do sinh viên chạy trên máy của mình (`localhost`).
   - Ảnh 12 issue được chụp tự động bằng script của phiên thực thi ngay sau khi tạo issue.
9. **AI của Postman đề xuất sửa test để pass lỗi của mock.** Khi mock cũ mất liên kết và trả `400`, khung AI của Postman đề xuất "Fix failing tests for 400 response: Add 400 status code and schema to tests". Phiên lập kế hoạch khuyên không chấp nhận vì đó là nới assertion. Sinh viên bấm Decline, đóng khung AI, rồi tạo lại mock. Không test nào bị sửa theo đề xuất này.
10. **Đổi model giữa chừng.** Phiên thực thi API-2 chạy `claude-fable-5-2` tới lượt viết collection, rồi chuyển sang `claude-opus-5-5` (lệnh `/model opus`). Phiên thực thi API-3 dùng `claude-opus-5-5`.

## 5. Bằng chứng không do AI tạo (mục 11 của đề)

| Yêu cầu | File | Ai làm |
|---|---|---|
| Header `X-Student-Id: 23120031`, ảnh Console của pre-request script | `evidence/console/23120031_smoke_console_20261206.png`, `…_smoke_console_headers_…`, `…_api1_login_console_…`, `…_api2_checkout_console_…`, `…_api3_status_console_…` | Sinh viên chạy và chụp trong Postman |
| Output Newman, hostname `localhost` | `evidence/newman/23120031_api{1,2,3}_*_newman_*.png`, `reports/*.html`, `reports/*.json` | Sinh viên chạy lần chính thức trên máy của mình |
| Sơ đồ bộ sinh test tự vẽ | `skill-design/so_do.drawio`, `skill-design/so_do.png` | Sinh viên vẽ bằng draw.io |

## 6. Lỗi của AI được phát hiện khi rà soát

Chi tiết ở ba file audit và [`spec/openapi_audit.md`](../spec/openapi_audit.md). Các loại lỗi lặp lại:

- **Giữ sai ràng buộc vừa được giao.** Ở API-1, các test G2 lấy mã khóa tài khoản mức Suy luận làm điều kiện `[SETUP]`, trái lời dặn trong chính lượt đó.
- **Mức căn cứ lệch bảng oracle.** Ở OpenAPI và ở API-2, AI ghi `[SL]` cho phần đã được nâng lên Chuẩn chung. Ngược lại, ở sai `Content-Type`, AI ghi Chuẩn chung cho phần mà API-1 đã chốt là Suy luận.
- **Chép khuôn tiền điều kiện.** AI đăng ký tài khoản hoặc đăng nhập admin ở những test không dùng tới.
- **Bỏ qua cách Postman thực gửi request.** Body kiểu Text làm Postman tự đổi `Content-Type`; body rỗng làm Postman tự thêm header.
- **Assertion có điều kiện.** Dạng "nếu `200` thì…" pass mà không kiểm gì khi điều kiện không xảy ra.
- **Trích dẫn sai số dòng** trong bảng oracle bản đầu.
- **Không phủ test đồng thời và test liên API.** Bốn lượt sinh test không có test nào gửi request đồng thời hay phối hợp nhiều API. Bốn bug do test của sinh viên tìm ra (BUG-78, BUG-82, BUG-83, BUG-85) đều thuộc hai nhóm này.

## 7. Bảng audit theo artifact

Mỗi dòng là một artifact do AI sinh, theo năm cột của template AI-02.

- **Cột (1):** prompt nguyên văn rút từ [prompt_log.md](prompt_log.md). Prompt dài được cắt, chỗ cắt ghi "…"; bản đầy đủ ở lượt được dẫn. Xuống dòng trong prompt hiển thị bằng ngắt dòng.
- **Cột (3), dòng A04 → A15:** nhãn của từng lượt sinh test, điền bằng `python3 scripts/so_lieu.py` từ nhãn của các test thuộc lượt đó trong CSV. Lượt có test INVALID hoặc INCOMPLETE thì cả lượt là INCOMPLETE, vì vẫn dùng được sau khi sửa; số test của từng nhãn ghi ngay dưới.
- **Cột (4):** căn cứ theo cột Mức căn cứ của [bảng oracle](../spec/00_oracle.md): slide môn học, ISTQB CTFL v4.0, RFC 9110, OWASP API Security Top 10 (2023).
- **Cột (5):** commit chứa bản sửa. Bản thô của AI ở commit `[generate]` hoặc `spec/raw/`, `testcases/raw/`.

| # | Artifact | (1) Prompt + công cụ | (2) Output của AI | (3) Nhãn | (4) Lý do (căn cứ) | (5) Sinh viên sửa |
|---|---|---|---|---|---|---|
| A01 | Phân tích yêu cầu ba API (bản thô của bảng oracle) | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-06 23:54 · [Lượt 19](prompt_log.md#lượt-19)<br>“…đọc `spec/api_specification.md` và các mục FR-02, FR-08, FR-10, FR-18, SEC-01 → SEC-07 trong README của SUT. Với từng API trong ba API của tôi, lập bảng: tham số (vị trí, kiểu, bắt buộc), ràng buộc nghiệp vụ kèm trích dẫn nguyên văn và số dòng, response mà spec mô tả. Sau đó liệt kê mọi điểm spec **không nói** hoặc nói mâu thuẫn mà người viết test phải tự quyết kết quả mong đợi. Không đọc mã nguồn backend, không gọi…” | Bảng tham số, ràng buộc kèm trích dẫn và số dòng, 63 điểm spec thiếu, mơ hồ hoặc mâu thuẫn; cột quyết định để trống: [`spec/raw/00_oracle_v1.md`](../spec/raw/00_oracle_v1.md) (`8386fbf`) | **INCOMPLETE** | Một số trích dẫn sai số dòng (`SPEC` L38 thay vì L42). Oracle phải truy được về đúng dòng của tài liệu (ISTQB CTFL v4.0 §1.4.4, truy vết giữa cơ sở kiểm thử và testware); dẫn sai dòng làm kết quả mong đợi không kiểm chứng được | Sinh viên sửa số dòng trích dẫn (`19916b5`); điền quyết định ở A02 |
| A02 | Quyết định và lý do cho 63 điểm của bảng oracle | Gemini Neon · 07/12/2026<br>Prompt và output **không có** trong nhật ký (mục 2.1) | Cột Quyết định và Lý do của [`spec/00_oracle.md`](../spec/00_oracle.md). Bản output gốc của Gemini không được lưu; repo chỉ có bản sau khi sinh viên sửa (`a14686e`) | **INCOMPLETE** | Quyết định tự đặt ngoài tài liệu cần ghi rõ căn cứ để test fail không bị tính nhầm là bug: các mức Tài liệu / Chuẩn chung (slide API Testing: bảng mã trạng thái, Error Handling; RFC 9110; OWASP API Security Top 10 2023) / Suy luận được thêm sau (`fdf74ed`). Một số điểm phải tách mức: K-14 cô lập giữa tài khoản (OWASP API1:2023), K-15 giá do client gửi (OWASP API3, API6:2023), C-06 mã `405` (RFC 9110 §15.5.6 nhưng slide không có) | Sinh viên sửa và chốt trước khi commit `a14686e`; thêm cột Mức căn cứ `fdf74ed`; tách và nâng mức `550cd49` (K-14), `cceeb81` (K-15), `1524835` (C-06), `f49587b` (K-06) |
| A03 | OpenAPI 3.0 cho ba endpoint | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 11:06 · [Lượt 25](prompt_log.md#lượt-25)<br>“Từ `spec/api_specification.md` và bảng oracle tôi đã chốt trong `spec/00_oracle.md`, viết `spec/openapi.yaml` (OpenAPI 3.0) cho đúng ba endpoint của tôi: request body, tham số, mọi mã response, schema thành công và schema lỗi, security scheme bearer. Mỗi chỗ bạn phải suy luận ngoài spec thì đánh dấu `x-inferred: true` kèm lý do. Lưu bản đầu vào `spec/raw/`. Sau đó lint bằng Spectral và báo kết quả.” | [`spec/raw/openapi_v1.yaml`](../spec/raw/openapi_v1.yaml) (`4522f74`); Spectral lint sạch | **INCOMPLETE** | Bốn điểm ([`spec/openapi_audit.md`](../spec/openapi_audit.md)): ghi "đều là suy luận" cho C-09 (Chuẩn chung, OWASP API8:2023) và K-01 (Tài liệu, SRS L105, L107); tên trường bị cấm và enum `role` thiếu nguồn `PROJECT_GUIDE.md` L205; `format: email` mâu thuẫn L-14 (cắt khoảng trắng trước khi kiểm định dạng) | Sinh viên gán INCOMPLETE và quyết định bốn bản sửa (`b66ce9e`, `1483e9a`) |
| A04 | API-1 G1: phân hoạch tương đương, giá trị biên (`email`, `password`) | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 11:43 · [Lượt 38](prompt_log.md#lượt-38)<br>“…API: `POST /api/login` (FR-02). Áp dụng phân hoạch tương đương và phân tích giá trị biên cho từng tham số: `email`, `password`.<br>Bước 1: với mỗi tham số, lập bảng lớp tương đương hợp lệ và không hợp lệ (kiểu, định dạng, độ dài, thiếu, `null`, rỗng). Mỗi lớp ghi mã quyết định trong…”<br>Duyệt bước 1: [Lượt 40](prompt_log.md#lượt-40) | Bảng trung gian (bước 1) và <!--n:tho_api1_G1-->43<!--/n--> test thô ở [`testcases/raw/api1_login_G1_v1.md`](../testcases/raw/api1_login_G1_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api1_G1-->40<!--/n--> test | **<!--n:nhan_api1_G1-->INCOMPLETE<!--/n-->**<br><!--n:dem_api1_G1-->33 VALID · 7 INCOMPLETE · 0 INVALID<!--/n--> | 006, 011 → 016 đăng ký tài khoản R nhưng request không dùng R: tiền điều kiện thừa (slide Test Case: setup phải cần cho test và tự dọn). Lớp và giá trị biên đủ theo ISTQB CTFL v4.0 §4.2.1–4.2.2 | Bỏ bước đăng ký thừa trong Precondition (`12af999`); nhãn từng test ở [`api1_login_audit.md`](../testcases/audit/api1_login_audit.md) |
| A05 | API-1 G2: chuyển trạng thái bộ đếm sai và khóa tài khoản | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 12:00 · [Lượt 42](prompt_log.md#lượt-42)<br>“…API: `POST /api/login`. Áp dụng kiểm thử chuyển trạng thái cho trạng thái của một tài khoản, gồm bộ đếm số lần đăng nhập sai và trạng thái khóa (SRS L41–42, các quyết định L-06 → L-12, L-16 trong `spec/00_oracle.md`).<br>Bước 1: vẽ sơ đồ trạng thái dạng Mermaid và bảng trạng thái × sự kiện đầy đủ,…”<br>Duyệt bước 1: [Lượt 44](prompt_log.md#lượt-44) | Bảng trung gian (bước 1) và <!--n:tho_api1_G2-->21<!--/n--> test thô ở [`testcases/raw/api1_login_G2_v1.md`](../testcases/raw/api1_login_G2_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api1_G2-->21<!--/n--> test | **<!--n:nhan_api1_G2-->INCOMPLETE<!--/n-->**<br><!--n:dem_api1_G2-->11 VALID · 0 INCOMPLETE · 10 INVALID<!--/n--> | 10 test (050, 053 → 061) dùng mã khóa `{401, 423, 429}` làm điều kiện `[SETUP]`, trong khi L-05 chỉ chốt "bị từ chối" ở mức Tài liệu (SRS L42), mã cụ thể là Suy luận; SUT khóa đúng nhưng trả mã khác thì test Blocked oan, trái lời dặn trong chính prompt. 061 không có bước chứng minh đã mở khóa (L-07). Kỹ thuật: ISTQB CTFL v4.0 §4.2.4 | Viết lại `[SETUP]` theo định nghĩa mức Tài liệu, thêm bước B5 cho 061 (`12af999`) |
| A06 | API-1 G3: bảo mật (SEC-01 → SEC-07, OWASP API Top 10) | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 12:43 · [Lượt 48](prompt_log.md#lượt-48)<br>“push lên rồi làm G3 theo prompt ở cuối bản rà soát”<br>Prompt G3 do phiên Kế hoạch soạn, nằm ở cuối [Lượt 47](prompt_log.md#lượt-47) (“API: `POST /api/login`. Lập ma trận SEC-01 → SEC-07…”). Câu duyệt ma trận (lượt 50) bị bỏ khỏi nhật ký vì chứa địa chỉ email của tài khoản seed | Bảng trung gian (bước 1) và <!--n:tho_api1_G3-->30<!--/n--> test thô ở [`testcases/raw/api1_login_G3_v1.md`](../testcases/raw/api1_login_G3_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api1_G3-->30<!--/n--> test | **<!--n:nhan_api1_G3-->INCOMPLETE<!--/n-->**<br><!--n:dem_api1_G3-->24 VALID · 6 INCOMPLETE · 0 INVALID<!--/n--> | 069, 071 dùng assertion có điều kiện ("nếu `200` thì…"): điều kiện không xảy ra thì pass mà không kiểm gì, nên không phải oracle xác định. 072, 073, 077, 078 có tiền điều kiện thừa và Remarks nhắm sai tài khoản. Căn cứ: C-03 (RFC 9110 §15.5.2, `401` cho lỗi xác thực), OWASP API2:2023 | Thay bằng assertion liệt kê đủ các kết quả được phép; bỏ bước `[SETUP]` thừa (`12af999`) |
| A07 | API-1 G4: schema và xử lý lỗi | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 12:56 · [Lượt 52](prompt_log.md#lượt-52)<br>“…API: `POST /api/login`. Lượt G4: schema và xử lý lỗi.<br>Bước 1: lập bảng các điểm kiểm, mỗi dòng ghi mã quyết định và mức căn cứ: (a) response thành công khớp schema `LoginSuccess` trong `spec/openapi.yaml`; (b) từng loại response lỗi khớp schema `Error`; (c) header `Content-Type` của response; (d)…”<br>Duyệt bước 1: [Lượt 54](prompt_log.md#lượt-54) | Bảng trung gian (bước 1) và <!--n:tho_api1_G4-->22<!--/n--> test thô ở [`testcases/raw/api1_login_G4_v1.md`](../testcases/raw/api1_login_G4_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api1_G4-->22<!--/n--> test | **<!--n:nhan_api1_G4-->INCOMPLETE<!--/n-->**<br><!--n:dem_api1_G4-->18 VALID · 4 INCOMPLETE · 0 INVALID<!--/n--> | 099, 107 (body rỗng, không gửi `Content-Type`): Postman tự thêm header khi có body nên request thực gửi khác mô tả; 111, 112 dùng assertion có điều kiện. Căn cứ: C-05 (slide "400 malformed / invalid input", `415` chấp nhận), RFC 9110 §8.3 | Ghi cách dựng request trong Postman và kiểm request thực gửi bằng `[SETUP]`; thay assertion có điều kiện (`12af999`) |
| A08 | API-2 G1: phân hoạch tương đương, giá trị biên (`total_amount`, `shipping_address`, `Authorization`) | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 15:29 · [Lượt 80](prompt_log.md#lượt-80)<br>“API: `POST /api/checkout` (FR-08). Áp dụng phân hoạch tương đương và phân tích giá trị biên cho từng tham số: `total_amount`, `shipping_address`, và header `Authorization`.<br>Bước 1: với mỗi tham số, lập bảng lớp tương đương hợp lệ và không hợp lệ (kiểu, định dạng, độ dài, miền giá trị, thiếu,…”<br>Duyệt bước 1: [Lượt 82](prompt_log.md#lượt-82) | Bảng trung gian (bước 1) và <!--n:tho_api2_G1-->49<!--/n--> test thô ở [`testcases/raw/api2_checkout_G1_v1.md`](../testcases/raw/api2_checkout_G1_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api2_G1-->46<!--/n--> test | **<!--n:nhan_api2_G1-->VALID<!--/n-->**<br><!--n:dem_api2_G1-->46 VALID · 0 INCOMPLETE · 0 INVALID<!--/n--> | Mỗi lớp một test, lớp không hợp lệ sai một tham số mỗi lần, mức căn cứ khớp K-01 (SRS L105, L107), K-06 và C-03; đúng ISTQB CTFL v4.0 §4.2.1–4.2.2 | Không sửa nội dung; khi gộp loại G1-01, G1-27, G1-40 trùng với test của lượt khác (`39c7007`) |
| A09 | API-2 G2: chuyển trạng thái của giỏ hàng và tập đơn | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 15:42 · [Lượt 85](prompt_log.md#lượt-85)<br>“…Lượt G2 cho `POST /api/checkout`: kiểm thử chuyển trạng thái. Đối tượng mang trạng thái là giỏ hàng và tập đơn hàng của một tài khoản (các quyết định K-03, K-07 → K-10, K-14 → K-16 trong `spec/00_oracle.md`).<br>Bước 1: xác định các trạng thái và sự kiện, vẽ sơ đồ Mermaid và lập bảng trạng thái × sự…”<br>Duyệt bước 1: [Lượt 87](prompt_log.md#lượt-87) | Bảng trung gian (bước 1) và <!--n:tho_api2_G2-->14<!--/n--> test thô ở [`testcases/raw/api2_checkout_G2_v1.md`](../testcases/raw/api2_checkout_G2_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api2_G2-->14<!--/n--> test | **<!--n:nhan_api2_G2-->INCOMPLETE<!--/n-->**<br><!--n:dem_api2_G2-->11 VALID · 3 INCOMPLETE · 0 INVALID<!--/n--> | 056, 057: "giỏ của A còn nguyên sau khi B checkout" ghi `[SL]`, trong khi K-14 đã tách phần cô lập giữa tài khoản lên Chuẩn chung (OWASP API1:2023; slide API Testing, mục Security). 047, 057 chưa kiểm body lỗi dạng `Error` (C-01, slide Error Handling) | Nâng hai dòng lên `[CC]`, thêm assertion body lỗi (`93ba6a7`); xem [`api2_checkout_audit.md`](../testcases/audit/api2_checkout_audit.md) |
| A10 | API-2 G3: bảo mật | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 16:08 · [Lượt 91](prompt_log.md#lượt-91)<br>“…API: `POST /api/checkout`. Lượt G3: bảo mật.<br>Bước 1: lập ma trận SEC-01 → SEC-07 × API này theo C-08 trong `spec/00_oracle.md`, và ma trận OWASP API Security Top 10 (2023). Mỗi dòng ghi có áp dụng không, vì sao, kiểm bằng request nào, kết quả mong đợi, mã quyết định (gồm K-01, K-08, K-12, K-13,…”<br>Duyệt bước 1: [Lượt 93](prompt_log.md#lượt-93) | Bảng trung gian (bước 1) và <!--n:tho_api2_G3-->23<!--/n--> test thô ở [`testcases/raw/api2_checkout_G3_v1.md`](../testcases/raw/api2_checkout_G3_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api2_G3-->23<!--/n--> test | **<!--n:nhan_api2_G3-->INCOMPLETE<!--/n-->**<br><!--n:dem_api2_G3-->22 VALID · 1 INCOMPLETE · 0 INVALID<!--/n--> | 083 đổi hai thứ cùng lúc (giá giả ở `POST /api/cart` và `total_amount` ở checkout): khi đơn sai tổng không biết do K-15 hay K-01, vi phạm nguyên tắc mỗi test một biến (OWASP API3, API6:2023 cho K-15) | Tách thành một biến mỗi test (`93ba6a7`) |
| A11 | API-2 G4: schema và xử lý lỗi | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 16:25 · [Lượt 95](prompt_log.md#lượt-95)<br>“…> Lượt G4 cho `POST /api/checkout`: schema và xử lý lỗi.<br>><br>> Bước 1: lập bảng các điểm kiểm, mỗi dòng ghi mã quyết định và mức căn cứ: (a) response thành công khớp schema `CheckoutSuccess`; (b) response lỗi `400` và `401` khớp schema `Error`; (c) `Content-Type` của response; (d) body JSON hỏng,…”<br>Duyệt bước 1: [Lượt 97](prompt_log.md#lượt-97) | Bảng trung gian (bước 1) và <!--n:tho_api2_G4-->11<!--/n--> test thô ở [`testcases/raw/api2_checkout_G4_v1.md`](../testcases/raw/api2_checkout_G4_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api2_G4-->11<!--/n--> test | **<!--n:nhan_api2_G4-->INCOMPLETE<!--/n-->**<br><!--n:dem_api2_G4-->9 VALID · 2 INCOMPLETE · 0 INVALID<!--/n--> | 089, 090: tập mã `{400, 415}` và việc bị từ chối ghi mức Chuẩn chung, trong khi API-1 đã chốt cả hai ở mức Suy luận cho sai `Content-Type` (C-05); chỉ "không `500`, không stack trace" là Chuẩn chung (C-09, OWASP API8:2023) | Hạ mức về `[SL]`, giữ `[CC]` cho C-09 (`93ba6a7`). Nhãn của API-2 do AI điền trước khi sinh viên duyệt (mục 4, điểm 5) |
| A12 | API-3 G1: phân hoạch tương đương, giá trị biên (`:id`, `status`, `Authorization`) | Claude Code (VS Code extension), claude-opus-5-5 · 2026-12-08 15:00 · [Lượt 116](prompt_log.md#lượt-116)<br>“API: `PUT /api/admin/orders/:id/status` (FR-18, FR-10). Áp dụng phân hoạch tương đương và phân tích giá trị biên cho từng tham số: path `:id`, trường `status` trong body, và header `Authorization`.<br>Bước 1: với mỗi tham số, lập bảng lớp tương đương hợp lệ và không hợp lệ (kiểu, định dạng, miền giá…”<br>Duyệt bước 1: [Lượt 118](prompt_log.md#lượt-118) | Bảng trung gian (bước 1) và <!--n:tho_api3_G1-->39<!--/n--> test thô ở [`testcases/raw/api3_status_G1_v1.md`](../testcases/raw/api3_status_G1_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api3_G1-->34<!--/n--> test | **<!--n:nhan_api3_G1-->INCOMPLETE<!--/n-->**<br><!--n:dem_api3_G1-->28 VALID · 6 INCOMPLETE · 0 INVALID<!--/n--> | 026, 028 → 030, 033, 034 đăng nhập admin và lưu `tokenAdmin` nhưng request đang kiểm không dùng token đó: tiền điều kiện thừa, lặp lỗi đã gặp ở API-1 (slide Test Case: setup tối thiểu) | Bỏ bước đăng nhập thừa (`a062de1`); xem [`api3_status_audit.md`](../testcases/audit/api3_status_audit.md) |
| A13 | API-3 G2: chuyển trạng thái đơn hàng (ma trận 5 × 5) | Claude Code (VS Code extension), claude-opus-5-5 · 2026-12-08 15:18 · [Lượt 120](prompt_log.md#lượt-120)<br>“…Lượt G2, kiểm thử chuyển trạng thái cho `PUT /api/admin/orders/:id/status`.<br>Bước 1: lập ma trận 5 × 5 (trạng thái hiện tại × giá trị `status` gửi lên) cho `pending`, `confirmed`, `shipping`, `delivered`, `canceled`. Mỗi ô ghi: hợp lệ hay bị từ chối, mã quyết định trong `spec/00_oracle.md` (S-01 →…”<br>Duyệt bước 1: [Lượt 122](prompt_log.md#lượt-122) | Bảng trung gian (bước 1) và <!--n:tho_api3_G2-->30<!--/n--> test thô ở [`testcases/raw/api3_status_G2_v1.md`](../testcases/raw/api3_status_G2_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api3_G2-->30<!--/n--> test | **<!--n:nhan_api3_G2-->VALID<!--/n-->**<br><!--n:dem_api3_G2-->30 VALID · 0 INCOMPLETE · 0 INVALID<!--/n--> | Ma trận phủ đủ chuyển hợp lệ và không hợp lệ theo SRS L145–162; chuyển không hợp lệ kiểm cả việc đơn không đổi (S-16, SRS L160, L162). Đúng ISTQB CTFL v4.0 §4.2.4 | Không sửa |
| A14 | API-3 G3: bảo mật | Claude Code (VS Code extension), claude-opus-5-5 · 2026-12-08 15:26 · [Lượt 122](prompt_log.md#lượt-122)<br>“…Sau đó làm lượt G3, kiểm thử bảo mật, bước 1: lập bảng các mối đe dọa theo OWASP API Security Top 10 (2023) áp vào API này. Mỗi dòng ghi kịch bản, mã quyết định oracle (C-03, C-04, S-11, S-12, SEC-xx) và mức căn cứ của từng vế. Tối thiểu gồm:<br>- tài khoản thường gọi API admin trên đơn của mình và…”<br>Duyệt bước 1: [Lượt 124](prompt_log.md#lượt-124) | Bảng trung gian (bước 1) và <!--n:tho_api3_G3-->18<!--/n--> test thô ở [`testcases/raw/api3_status_G3_v1.md`](../testcases/raw/api3_status_G3_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api3_G3-->18<!--/n--> test | **<!--n:nhan_api3_G3-->INCOMPLETE<!--/n-->**<br><!--n:dem_api3_G3-->16 VALID · 2 INCOMPLETE · 0 INVALID<!--/n--> | 065, 072: biến `idB` gán hai lần (mã tài khoản ở B3, mã đơn ở B8), dễ dùng nhầm mã tài khoản làm mã đơn ở request đang kiểm phân quyền (S-11: SRS L177–179, L280; OWASP API5:2023) | Đổi tên biến, tách hai giá trị (`a062de1`) |
| A15 | API-3 G4: schema và xử lý lỗi | Claude Code (VS Code extension), claude-opus-5-5 · 2026-12-08 15:39 · [Lượt 124](prompt_log.md#lượt-124)<br>“…> Sau đó làm lượt G4, schema và xử lý lỗi, bước 1: bảng các trường hợp gồm<br>><br>> - body JSON sai cú pháp, body rỗng, body không phải object (mảng, chuỗi, số, `null`);<br>> - sai hoặc thiếu `Content-Type`;<br>> - sai HTTP method trên cùng đường dẫn;<br>> - trường thừa không nhắm vào thuộc tính của đơn (C-07),…”<br>Duyệt bước 1: [Lượt 126](prompt_log.md#lượt-126) | Bảng trung gian (bước 1) và <!--n:tho_api3_G4-->20<!--/n--> test thô ở [`testcases/raw/api3_status_G4_v1.md`](../testcases/raw/api3_status_G4_v1.md); sau khi gộp và loại trùng còn <!--n:sau_gop_api3_G4-->20<!--/n--> test | **<!--n:nhan_api3_G4-->INCOMPLETE<!--/n-->**<br><!--n:dem_api3_G4-->11 VALID · 9 INCOMPLETE · 0 INVALID<!--/n--> | 088, 090 → 093, 095: Postman Body kiểu Text tự sinh `Content-Type: text/plain` trong khi test khai `application/json`, không có `[SETUP]` kiểm request thực gửi (C-05, RFC 9110 §8.3); 089 Procedure và Remarks mâu thuẫn; 085, 086 có tiền điều kiện thừa | Sửa kiểu body, thêm `[SETUP]` kiểm request thực gửi, thống nhất mô tả (`a062de1`) |
| A16 | Postman collection và script (dựng collection từ CSV, luật đổi câu thành assertion, tổng hợp kết quả) | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 14:29 · [Lượt 66](prompt_log.md#lượt-66)<br>“commit các thay đổi [API-1][audit] và bắt đầu hiện thực `testcases/api1_login.csv` vào `postman/collection.json`. Chặng này chỉ làm phần dùng chung và các test 001–040; dừng lại báo kết quả trước khi làm tiếp.<br>Cách tổ chức:<br>- Test một bước (001–040): một request chạy data-driven, dữ liệu ở…”<br>Tiếp theo: [Lượt 69](prompt_log.md#lượt-69), [Lượt 71](prompt_log.md#lượt-71) (API-1), [Lượt 103](prompt_log.md#lượt-103) (API-2), [Lượt 132](prompt_log.md#lượt-132) (API-3) | [`postman/collection.json`](../postman/collection.json), `scripts/build_collection.js`, `postman/defs/`, `scripts/tong_hop.js`, `scripts/ket_qua.js` (`3af53a1`, `096bde6`, `bb8ebcd`, `3a0e343`) | **INCOMPLETE** | Phép kiểm yếu hơn câu chữ của test: "`200`, có `token` của R/Q" chỉ xét có token mà không xét token thuộc về ai (C-04); kiểm trường bị cấm (L-02, OWASP API3:2023) dừng ở trường vi phạm đầu tiên. Không nới hay siết oracle khi sửa | Sinh viên yêu cầu sửa trước lần chạy chính thức: duyệt hết trường bị cấm, kiểm `user.email` của token ([Lượt 69](prompt_log.md#lượt-69), [Lượt 71](prompt_log.md#lượt-71); `096bde6`) |
| A17 | Danh sách bug và 12 nháp issue (BUG-74 → 85) | Claude Code (VS Code extension), claude-fable-5-2 · 2026-12-07 15:19 · [Lượt 76](prompt_log.md#lượt-76)<br>“…Lập danh sách bug của API-1 từ 9 nhóm hiện tượng đã báo và các assertion \[TL\], \[CC\] fail trong `reports/api1_tong_hop.md`. Trước khi soạn, chạy `gh issue list -R d1nhnguyen/eshop-sut --state all --limit 300` bằng tài khoản d1nhnguyen, đọc thân các issue có khả năng trùng (ít nhất #33, #94,…”<br>Tiếp theo: [Lượt 111](prompt_log.md#lượt-111) (API-2), [Lượt 136](prompt_log.md#lượt-136) (API-3) | [`bugs/00_danh_sach.md`](../bugs/00_danh_sach.md), `bugs/issues/BUG-74.md` → `BUG-85.md` (`8d1c11f`, `5a59b65`, `0d21014`) | **VALID** | Mỗi nháp có bước tái hiện bằng curl, kết quả mong đợi dẫn dòng tài liệu, kết quả thực, commit SUT và mức nghiêm trọng, đủ các cột của sheet Bug report trong template Test report của môn; trùng với issue đã có thì chỉ ghi tham chiếu | Không sửa; sinh viên đọc 12 nháp và đồng ý tạo issue ([Lượt 138](prompt_log.md#lượt-138); `37419ea`) |
| A18 | Pseudocode và Agent Skill (`skill-design/pseudocode.md`, `.claude/skills/eshop-api-testgen/SKILL.md`) | Claude Code (qua ứng dụng T3 Code), claude-fable-5-2 · 2026-12-08 17:16 · [Lượt 141](prompt_log.md#lượt-141)<br>“bạn draft giúp tôi B10, tôi sẽ xem và duyệt” | Hai file viết lúc 17:17 ngày 08/12/2026; bản trong repo ở `95b2e39` | **INCOMPLETE** | Bản nháp chỉ có một lần "chờ người duyệt" ở mỗi điểm dừng, thiếu vòng sửa và trình lại có trong sơ đồ sinh viên vẽ (`so_do.drawio`); quy trình review phải lặp tới khi người duyệt chấp nhận (ISTQB CTFL v4.0 §3.2) | Bản commit `95b2e39` khác bản nháp 39 dòng ở `pseudocode.md`, 4 dòng ở `SKILL.md`: thêm vòng lặp duyệt, đổi dòng nguồn |
| A19 | AI Critique | Claude Code (qua ứng dụng T3 Code), claude-fable-5-2 · 2026-12-08 20:19 · [Lượt 189](prompt_log.md#lượt-189)<br>“[assistant-quote-1] bạn draft các thứ này cho tôi, tôi sẽ duyệt [kèm đoạn trích câu trả lời trước của AI]” | [`ai/AI_Critique.md`](AI_Critique.md), 295 từ | **VALID** | Nội dung khớp sự việc và số liệu của bài (309 test, BUG-78, 82, 83, 85, nhãn API-2 gán trước khi duyệt, đề xuất của AI Postman); độ dài trong khoảng 200–300 từ theo đề | Không sửa nội dung; chỉ thay dòng nguồn (`961816b`) |

## 8. Tổng kết độ chính xác của AI

Theo artifact, đếm từ cột (3) của bảng ở mục 7:

<!-- so_lieu:tong_ket_artifact -->
| Chỉ số | Số artifact | Tỉ lệ |
|---|---|---|
| Tổng số artifact do AI sinh đã audit | 19 | 100 % |
| VALID (đúng, giữ nguyên) | 4 | 21,1 % |
| INVALID (sai, bị loại) | 0 | 0,0 % |
| INCOMPLETE (dùng được sau khi sửa) | 15 | 78,9 % |
<!-- /so_lieu:tong_ket_artifact -->

Theo test case: các test do AI sinh sau khi gộp bốn lượt và loại trùng, không tính <!--n:sv-->15<!--/n--> test của sinh viên. Chi tiết theo API ở [report/BAO_CAO.md](../report/BAO_CAO.md), mục 3.

<!-- so_lieu:do_chinh_xac -->
| Chỉ số | Số test | Tỉ lệ |
|---|---|---|
| Tổng số test do AI sinh đã audit (sau khi loại trùng) | 309 | 100 % |
| VALID (đúng, giữ nguyên) | 259 | 83,8 % |
| INVALID (sai, phải viết lại phần kết quả mong đợi) | 10 | 3,2 % |
| INCOMPLETE (dùng được sau khi sửa) | 40 | 12,9 % |
<!-- /so_lieu:do_chinh_xac -->

## 9. Kết luận: khi nào nên và không nên dùng AI

> **Bản nháp do AI soạn (Claude Code, phiên thực thi API-3), chờ sinh viên duyệt.**

AI làm tốt phần có khuôn rõ: liệt kê lớp tương đương, giá trị biên, ma trận chuyển trạng thái và kịch bản OWASP từ đặc tả, viết collection và script tổng hợp. Phần lớn test giữ nguyên sau audit (<!--n:audit_valid-->259<!--/n--> trên <!--n:ai-->309<!--/n-->). AI làm kém ở ba chỗ: gán mức căn cứ lệch bảng oracle, chép khuôn tiền điều kiện thừa, và bỏ qua cách Postman thực gửi request. Cả bốn lượt đều không sinh test đồng thời hay test phối hợp nhiều API; bốn bug do test của sinh viên tìm ra nằm đúng ở hai nhóm này. Khuyến nghị: chốt oracle và mức căn cứ trước khi cho AI sinh test, bắt AI dừng chờ duyệt sau mỗi lượt, không để AI tự gán nhãn audit, và để người viết các test về đồng thời và phân quyền chéo.

## 10. Khai báo bắt buộc

Theo mẫu ở mục 6 của template AI-02, điền theo bảng "ai làm gì" ở mục 3:

> *"Test cases (<!--n:ai-->309<!--/n--> of <!--n:tong_test-->324<!--/n-->), the OpenAPI specification, the Postman collection and helper scripts, the bug reports and the written reports were initially generated by Claude Code (claude-fable-5-2, claude-opus-5-5); the oracle decisions and the wording of the <!--n:sv-->15<!--/n--> extended test cases were drafted by Gemini Neon from my ideas. I reviewed and modified the oracle decisions (spec/00_oracle.md), the <!--n:audit_sua-->50<!--/n--> test cases labelled INVALID or INCOMPLETE (corrections applied by the AI on my decisions), the OpenAPI specification and the test-generator pseudocode; added edge cases TC-LOGIN-114 → 118, TC-CHECKOUT-095 → 099 and TC-STATUS-103 → 107 (concurrent requests, tokens of deleted accounts, cross-API reads); the test-generator diagram (skill-design/so_do.drawio) was drawn entirely by me, and the official Newman runs and all Postman, Console, Newman and CI screenshots were done by me. The detailed AI Audit Report is attached as Appendix A. I confirm I did not use AI to generate any artifact listed in the prohibited category."*

Appendix A là chính file này cùng [prompt_log.md](prompt_log.md).

## Chữ ký

| Trường | Giá trị |
|---|---|
| Họ tên sinh viên | *(sinh viên điền)* |
| MSSV | 23120031 |
| Lớp | *(sinh viên điền)* |
| Môn học | CS423 / CSC13003 – Software Testing |
| Giảng viên | *(sinh viên điền)* |
| Ngày | *(sinh viên điền)* |
| Chữ ký | *(sinh viên ký)* |
