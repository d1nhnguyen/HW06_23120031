# AI Audit Report – HW06 API Testing (23120031)

> **I use AI tools for the following tasks,** as listed in section 3 below: analysing the API specification and drafting the oracle table, generating test cases technique by technique, cross-checking test cases during audit, drafting the extended test cases from my ideas, implementing the Postman collection and helper scripts, analysing Newman results and drafting bug reports, building the CI/CD pipeline, drafting the pseudocode and Agent Skill, and drafting the reports. Every interaction with Claude Code (tool, date and time, prompt, output) is in [prompt_log.md](prompt_log.md).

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
