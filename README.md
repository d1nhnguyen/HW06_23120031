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

## CI/CD (GitHub Actions)

Workflow [`.github/workflows/api-tests.yml`](.github/workflows/api-tests.yml) chạy khi push và khi có pull request:

1. Checkout repo này và SUT [`ttbhanh/eshop-sut`](https://github.com/ttbhanh/eshop-sut) tại commit `85af3ba` vào thư mục riêng; cài Newman và backend.
2. `scripts/ci_run.sh run`: với từng API, reset SUT một lần (`scripts/sut.sh reset`, đặt `SUT_DIR`) rồi chạy các folder của cổng CI bằng Newman với `--suppress-exit-code`. Báo cáo ghi vào `reports/ci/`, không ghi đè kết quả của lần chạy chính thức trong `reports/`.
3. `scripts/cong_ci.js`: xếp trạng thái test bằng cùng logic với `scripts/tong_hop.js` (`scripts/ket_qua.js`) rồi so với [`postman/data/known_bugs.json`](postman/data/known_bugs.json).
   - **Đỏ** khi có test Failed hoặc Blocked không nằm trong danh sách, khi thiếu file kết quả, hoặc khi một test có ở lần chạy chính thức mà không chạy ở CI.
   - **Cảnh báo** (không đỏ) khi test trong danh sách nay Passed: bug có thể đã được sửa.
   - Collection không bị sửa, không assertion nào bị bỏ qua.
4. Bảng kết quả của cổng và phần đầu của `reports/ci/apiN_tong_hop.md` được ghi vào job summary; báo cáo HTML và các bảng `.md` được tải lên làm artifact `bao-cao-ci`.

`postman/data/known_bugs.json` ánh xạ mỗi test Failed ở lần chạy chính thức của ba API tới số issue trên [`d1nhnguyen/eshop-sut`](https://github.com/d1nhnguyen/eshop-sut/issues). File được sinh bằng `node scripts/sinh_known_bugs.js` từ `reports/apiN_tong_hop.md`, `bugs/00_danh_sach.md` và bảng nhóm hiện tượng trong `reports/apiN_phan_tich.md`; script dừng nếu có test không tìm được issue. Không sửa tay file này.

### Để ngoài cổng CI

| Folder | Test | Lý do |
|---|---|---|
| `API-1 SV Race` | TC-LOGIN-116 | Ba request đăng nhập sai gửi đồng thời; kết quả phụ thuộc thứ tự SUT xử lý (fail 1/5 lần ở lần chạy chính thức, 38/60 lần ở khảo sát). Cổng sẽ đỏ/xanh ngẫu nhiên |
| `API-2 SV Race` | TC-CHECKOUT-095 | Ba request checkout đồng thời, chạy lặp 20 lần; là phép đo tần suất lỗi xử lý đồng thời, kết quả phụ thuộc thời điểm request đến |
| `API-3 SV Race` | TC-STATUS-103 | Hai request đổi trạng thái đồng thời, chạy lặp 20 lần; fail 13/20 lần ở lần chạy chính thức, số lần thay đổi giữa các lần chạy |
| `API-1 G2 Slow` | Các test chờ 28–32 giây | Kiểm mốc mở khóa tài khoản 30 giây (khoảng 160 giây chờ). Độ trễ của máy chạy CI dùng chung có thể đẩy request qua mốc, làm kết quả không ổn định |

Các folder này vẫn chạy được ở máy bằng `npm run test:api1:race`, `test:api2:race`, `test:api3:race`, `test:api1:g2-slow`; kết quả của chúng nằm trong lần chạy chính thức.

Chạy thử chuỗi lệnh của CI ở máy:

```bash
npm ci
SUT_DIR=<thư mục eshop-sut> scripts/ci_run.sh run
node scripts/cong_ci.js --out reports/ci/cong_ci.md $(scripts/ci_run.sh files)
```
