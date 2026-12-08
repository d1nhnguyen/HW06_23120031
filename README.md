# HW06 – API Testing (23120031)

Kiểm thử API backend của EShop ([ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut), commit `85af3ba`) bằng **Postman + Newman**, tích hợp CI trên GitHub Actions.

- **Repo bài làm (public):** https://github.com/d1nhnguyen/HW06_23120031
- **Issue:** https://github.com/d1nhnguyen/eshop-sut/issues (nhãn `HW06`)
- **Báo cáo chính:** [report/BAO_CAO.md](report/BAO_CAO.md)

## Ba API được chọn (bộ 1)

| # | Pool | Endpoint | Yêu cầu |
|---|---|---|---|
| API-1 | A | `POST /api/login` | FR-02 |
| API-2 | B | `POST /api/checkout` | FR-08 |
| API-3 | C | `PUT /api/admin/orders/:id/status` | FR-18, FR-10 |

## Test summary

Số API: <!--n:so_api-->3<!--/n-->. Số liệu của lần chạy chính thức, điền bằng `python3 scripts/so_lieu.py`:

<!-- so_lieu:tom_tat -->
| API | AI sinh (bản thô) | AI, sau khi loại trùng | Sinh viên thêm | Đã chạy | Passed | Passed, có đề xuất | Failed | Blocked | Bug mới | Issue có từ trước gặp lại |
|---|---|---|---|---|---|---|---|---|---|---|
| API-1 `POST /api/login` | 116 | 113 | 5 | 118 | 43 | 31 | 44 | 0 | 5 | 4 |
| API-2 `POST /api/checkout` | 97 | 94 | 5 | 99 | 3 | 1 | 95 | 0 | 5 | 4 |
| API-3 `PUT /api/admin/orders/:id/status` | 107 | 102 | 5 | 107 | 75 | 3 | 29 | 0 | 2 | 1 |
| **Tổng (3 API)** | **320** | **309** | **15** | **324** | **121** | **35** | **168** | **0** | **12** | **9** |
<!-- /so_lieu:tom_tat -->

- **AI sinh (bản thô):** test do AI sinh qua bốn lượt G1 → G4. Cột kế bên là số còn lại sau khi loại test trùng lúc gộp.
- **Sinh viên thêm:** test của bước Extend.
- **Đã chạy:** số test chạy bằng Newman.
- **Kết quả:**
  - **Failed:** có assertion mức Tài liệu hoặc Chuẩn chung fail.
  - **Passed, có đề xuất:** chỉ assertion mức Suy luận fail. Không tính là bug.
  - **Blocked:** điều kiện dựng dữ liệu fail.
- **Bug mới:** issue tạo trên `d1nhnguyen/eshop-sut`.
- **Issue có từ trước gặp lại:** issue đã có trên repo trước HW06, gắn với test Failed của bài.

Chi tiết từng test ở [report/23120031_HW06_testcases.xlsx](report/23120031_HW06_testcases.xlsx); bug ở [bugs/README.md](bugs/README.md).

## Bảng tự chấm

Theo mục 15 "Assessment Template" của đề.

| No. | Criteria | Grade | Self-Assessed Grade |
|---|---|---|---|
| 1 | API 1 — full pipeline (generate + audit + extend + execute + bugs) | 30 | 27 |
| 2 | API 2 — full pipeline (same criteria) | 30 | 26 |
| 3 | API 3 — full pipeline (same criteria) | 30 | 28 |
| 4 | Agent Skills (AI-driven test generator) | 10 | 7 |
| | **Total** | **100** | **88** |

Không có video demo; Agent Skill chưa được chạy thử trên một endpoint mới.

## Hồ sơ theo yêu cầu nộp bài

| Yêu cầu | File |
|---|---|
| Báo cáo chính (API testing và AI audit) | [report/BAO_CAO.md](report/BAO_CAO.md), [ai/AI_Audit_Report.md](ai/AI_Audit_Report.md) |
| Postman collection, Newman report, danh sách tính năng Postman | [postman/collection.json](postman/collection.json), `reports/*.html`, [report/postman_features.md](report/postman_features.md) |
| Báo cáo CI/CD | [ci/README.md](ci/README.md), workflow [.github/workflows/api-tests.yml](.github/workflows/api-tests.yml) |
| Excel test case và test summary | [report/23120031_HW06_testcases.xlsx](report/23120031_HW06_testcases.xlsx) |
| Sơ đồ và pseudocode của bộ sinh test | [skill-design/](skill-design/README.md); Agent Skill ở [.claude/skills/eshop-api-testgen/](.claude/skills/eshop-api-testgen/SKILL.md) |
| OpenAPI (AI sinh, đã audit) | [spec/openapi.yaml](spec/openapi.yaml), [spec/openapi_audit.md](spec/openapi_audit.md) |
| Bug report kèm ảnh bằng chứng và ảnh issue | [bugs/README.md](bugs/README.md), [bugs/00_danh_sach.md](bugs/00_danh_sach.md); sheet Bug report trong file Excel |
| AI Critique, AI Audit Report, nhật ký prompt | [ai/AI_Critique.md](ai/AI_Critique.md), [ai/AI_Audit_Report.md](ai/AI_Audit_Report.md), [ai/prompt_log.md](ai/prompt_log.md) |
| Git commit log | [git_log.txt](git_log.txt) |

Mỗi file Markdown trong bảng trên (trừ các file dữ liệu) có bản PDF cùng tên, cùng thư mục: README, `report/BAO_CAO`, `report/postman_features`, `ci/README`, `bugs/README`, `skill-design/pseudocode`, `ai/AI_Audit_Report`, `ai/AI_Critique`, `ai/prompt_log`.

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `spec/` | Bản sao `api_specification.md` của SUT; bảng oracle `00_oracle.md`; `openapi.yaml` và file audit; `raw/` giữ bản đầu của AI |
| `testcases/` | CSV 19 cột cho từng API; `apiN_*_gop.md` ghi cách gộp bốn lượt; `raw/` giữ output thô của từng lượt; `audit/` giữ kết quả rà soát |
| `postman/` | `collection.json` (dựng bằng script từ CSV), `defs/` (định nghĩa test và luật đổi câu thành assertion), `lib/`, `schemas/`, hai environment, `globals.json`, `data/` (data file của G1 API-1, `known_bugs.json`) |
| `reports/` | Kết quả lần chạy chính thức: báo cáo HTML và JSON của Newman, `apiN_tong_hop.md` (do script sinh), `apiN_phan_tich.md`, khảo sát các test chạy lặp. `reports/ci/` là kết quả chạy CI ở máy, không vào git |
| `evidence/` | Ảnh: `console/` (Postman Console có `X-Student-Id`), `newman/` (terminal), `postman/`, `ci/`, `issues/` (trang issue), `bugs/` (bằng chứng của 12 bug, chụp từ báo cáo Newman HTML) |
| `bugs/` | Bug report, danh sách bug theo API, `issues/BUG-NN.md` (nội dung từng issue) |
| `ci/` | Báo cáo CI/CD |
| `skill-design/` | Sơ đồ (draw.io, PNG) và pseudocode của bộ sinh test |
| `.claude/skills/` | Agent Skill `eshop-api-testgen` |
| `report/` | Báo cáo chính, Excel, báo cáo tính năng Postman |
| `ai/` | AI Audit Report, AI Critique, nhật ký prompt |
| `scripts/` | Điều khiển SUT, dựng collection, chạy và tổng hợp, cổng CI, chụp ảnh, sinh số liệu và hồ sơ |

## Chạy

Cần Node.js ≥ 18 và mã nguồn SUT ở `../../eshop-sut-main` (hoặc đặt biến `SUT_DIR`).

```bash
npm install
scripts/sut.sh reset       # bật backend cổng 3000, dữ liệu về seed
npm run smoke              # gọi thử ba endpoint, báo cáo ở reports/00_smoke.html

npm run test:api1          # mỗi lệnh: reset SUT một lần, chạy mọi folder của API, tổng hợp vào reports/apiN_tong_hop.md
npm run test:api2
npm run test:api3
npm run test:api1:g3       # chạy một folder (g1, g2, g2-slow, g3, g4, sv, race; API-2 có thêm g2-product)
scripts/sut.sh stop
```

- **Header `X-Student-Id`.** Mọi request mang `X-Student-Id: 23120031`, gắn bởi pre-request script cấp collection; giá trị lấy từ biến collection `studentId`. Request phụ gửi bằng `pm.sendRequest` cũng mang header này.
- **Dựng lại collection** sau khi sửa CSV hoặc `postman/defs/`: `npm run build`.
- **Mock:** `npm run test:mock` chạy folder `00 Mock` trên mock server Postman. Bản cục bộ: `npm run mock:local` rồi `npm run test:mock:local`.
- **CI ở máy:** `SUT_DIR=<thư mục eshop-sut> scripts/ci_run.sh run`, rồi `node scripts/cong_ci.js --out reports/ci/cong_ci.md $(scripts/ci_run.sh files)`. Chi tiết ở [ci/README.md](ci/README.md).

Sinh lại hồ sơ:

```bash
python3 scripts/so_lieu.py            # điền số liệu vào README.md, report/BAO_CAO.md, bugs/README.md (--kiem: chỉ kiểm)
python3 scripts/xuat_excel.py         # report/23120031_HW06_testcases.xlsx (cần openpyxl)
python3 scripts/xuat_prompt_log.py    # ai/prompt_log.md từ log Claude Code trên máy sinh viên
<python có selenium> scripts/chup_bang_chung.py 20261208   # evidence/bugs/: ảnh bằng chứng từ báo cáo Newman HTML
python3 scripts/dong_goi.py pdf       # PDF của các file Markdown chính (cần pandoc, Google Chrome)
git log --graph --all --stat > git_log.txt
python3 scripts/dong_goi.py zip       # nop/ và 23120031_HW06_AI_API_088.zip, chạy sau commit cuối
```

## CI/CD

Workflow [`.github/workflows/api-tests.yml`](.github/workflows/api-tests.yml) chạy khi push và khi có pull request:
1. Checkout SUT ở commit `85af3ba`.
2. Chạy Newman cho ba API.
3. So test Failed/Blocked với [`postman/data/known_bugs.json`](postman/data/known_bugs.json). File này sinh bằng `scripts/sinh_known_bugs.js`; mỗi test Failed của lần chạy chính thức gắn với một số issue.

Pipeline đỏ khi có test Failed/Blocked chưa có issue, khi thiếu file kết quả, hoặc khi có test của lần chạy chính thức không chạy ở CI. Collection không bị sửa và không assertion nào bị bỏ qua. Ba test chạy đồng thời và nhóm G2 Slow của API-1 để ngoài cổng vì kết quả phụ thuộc thời điểm.

Cấu hình, ba lần chạy mẫu (xanh, đỏ, xanh) và ảnh ở [ci/README.md](ci/README.md).
