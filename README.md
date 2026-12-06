# HW06 – API Testing (23120031)

Kiểm thử API backend của EShop ([ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut)) bằng **Postman + Newman**.

**Repo bài làm (public):** https://github.com/d1nhnguyen/HW06_23120031

## Ba API được chọn (lựa chọn 1)

| # | Pool | Endpoint | Yêu cầu |
|---|---|---|---|
| API-1 | A | `POST /api/login` | FR-02 |
| API-2 | B | `POST /api/checkout` | FR-08 |
| API-3 | C | `PUT /api/admin/orders/:id/status` | FR-18, FR-10 |

## Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| `spec/` | Bản sao `api_specification.md` của SUT, `openapi.yaml`, bảng oracle |
| `testcases/` | Test case dạng CSV cho từng API; `raw/` giữ output đầu tiên của AI, `audit/` giữ kết quả rà soát |
| `postman/` | `collection.json`, environment, data file |
| `reports/` | Báo cáo Newman (HTML) theo từng lần chạy |
| `evidence/` | Ảnh chụp console `X-Student-Id`, Postman, CI, issue |
| `bugs/` | Danh sách bug và bản nháp issue |
| `ci/` | Báo cáo CI/CD (workflow ở `.github/workflows/`) |
| `skill-design/` | Sơ đồ và pseudocode của bộ sinh test (skill ở `.claude/skills/`) |
| `report/` | Báo cáo chính và báo cáo từng bước |
| `ai/` | AI Audit Report, AI Critique, prompt log |
| `scripts/` | Script điều khiển SUT và script phụ trợ |

## Chạy

Cần Node.js ≥ 18 và mã nguồn SUT ở `../../eshop-sut-main` (hoặc đặt biến `SUT_DIR`).

```bash
npm install
scripts/sut.sh reset     # bật backend cổng 3000, dữ liệu về seed
npm run smoke            # gọi thử ba endpoint, báo cáo ở reports/00_smoke.html
scripts/sut.sh stop
```

Mọi request mang header `X-Student-Id: 23120031`, gắn bởi pre-request script cấp collection (giá trị lấy từ biến collection `studentId`).
