# Báo cáo CI/CD

Pipeline GitHub Actions chạy lại test của ba API (`POST /api/login`, `POST /api/checkout`, `PUT /api/admin/orders/:id/status`) bằng Newman trên SUT dựng mới ở mỗi lần push hoặc pull request, rồi so kết quả với danh sách lỗi đã biết. Pipeline đỏ khi xuất hiện lỗi mới, xanh khi mọi test fail đều là bug đã có issue.

| | |
|---|---|
| Workflow | [`.github/workflows/api-tests.yml`](../.github/workflows/api-tests.yml) |
| Trang Actions | https://github.com/d1nhnguyen/HW06_23120031/actions/workflows/api-tests.yml |
| SUT | [`ttbhanh/eshop-sut`](https://github.com/ttbhanh/eshop-sut), commit `85af3ba` |
| Script | `scripts/ci_run.sh` (chạy test), `scripts/cong_ci.js` (cổng), `scripts/ket_qua.js` (phân loại test, dùng chung với `scripts/tong_hop.js`), `scripts/sinh_known_bugs.js` (sinh danh sách lỗi đã biết) |
| Danh sách lỗi đã biết | [`postman/data/known_bugs.json`](../postman/data/known_bugs.json): 168 test → số issue trên [`d1nhnguyen/eshop-sut`](https://github.com/d1nhnguyen/eshop-sut/issues) |

## 1. Cấu hình pipeline

Một job `api-tests` trên `ubuntu-24.04`, giới hạn 20 phút, quyền `contents: read`. Repo bài làm và SUT được checkout vào hai thư mục riêng (`hw06/`, `eshop-sut/`); biến `SUT_DIR` trỏ `scripts/sut.sh` vào bản SUT vừa checkout.

```yaml
on:
  push:
  pull_request:

jobs:
  api-tests:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    env:
      SUT_DIR: ${{ github.workspace }}/eshop-sut
    defaults:
      run:
        working-directory: hw06
    steps:
      - name: Checkout repo bài làm
        uses: actions/checkout@v4
        with:
          path: hw06
      - name: Checkout SUT ttbhanh/eshop-sut @ 85af3ba
        uses: actions/checkout@v4
        with:
          repository: ttbhanh/eshop-sut
          ref: 85af3ba875c88283615e22cb108f13e2fccaf0e9
          path: eshop-sut
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: hw06/package-lock.json
      - name: Cài Newman và reporter
        run: npm ci
      - name: Cài backend của SUT
        working-directory: eshop-sut/backend
        run: |
          if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi
      - name: Chạy ba API (mỗi API sau một lần reset SUT)
        run: scripts/ci_run.sh run
      - name: Cổng CI so với known_bugs.json
        run: node scripts/cong_ci.js --out reports/ci/cong_ci.md $(scripts/ci_run.sh files)
      - name: Ghi bảng tổng hợp vào job summary
        if: always()
        run: ...            # cong_ci.md và phần đầu của reports/ci/apiN_tong_hop.md
      - name: Tải báo cáo lên làm artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: bao-cao-ci
          path: |
            hw06/reports/ci/*.html
            hw06/reports/ci/*.md
      - name: Dừng SUT
        if: always()
        run: scripts/sut.sh stop
```

| Bước | Việc làm | Vì sao |
|---|---|---|
| Checkout repo bài làm | Lấy collection, environment, data file và script | |
| Checkout SUT | `ttbhanh/eshop-sut` đúng commit `85af3ba` (SHA đầy đủ) | Mọi lần chạy dùng cùng một phiên bản SUT với lần chạy chính thức ở máy, nên so sánh được |
| `setup-node` | Node.js 22, cache npm theo `package-lock.json` | Cùng nhánh Node với máy chạy chính thức; cache rút ngắn bước cài |
| Cài Newman và reporter | `npm ci` theo `package-lock.json` | Cố định phiên bản Newman 6.2.3 và `newman-reporter-htmlextra` |
| Cài backend của SUT | `npm ci` trong `eshop-sut/backend` | SUT có `package-lock.json`, cài đúng phiên bản phụ thuộc |
| Chạy ba API | `scripts/ci_run.sh run`: với từng API, `scripts/sut.sh reset` một lần (backend nạp lại dữ liệu seed), rồi chạy các folder của cổng bằng Newman với `--suppress-exit-code`; cuối mỗi API sinh `reports/ci/apiN_tong_hop.md` | Mỗi API bắt đầu từ dữ liệu gốc, giống lần chạy chính thức. `--suppress-exit-code` để Newman chạy hết mọi folder dù có test fail; quyết định đỏ/xanh thuộc bước sau. Báo cáo ghi vào `reports/ci/`, không ghi đè kết quả chính thức trong `reports/` |
| Cổng CI | `scripts/cong_ci.js` đọc 16 file JSON của Newman, so với `known_bugs.json`, thoát mã 1 nếu không đạt | Đây là bước duy nhất làm pipeline đỏ (mục 2) |
| Job summary | Ghi `reports/ci/cong_ci.md` và phần đầu của ba bảng tổng hợp vào trang tổng quan của lần chạy | Đọc kết quả ngay trên GitHub, không cần tải artifact |
| Artifact `bao-cao-ci` | Báo cáo HTML (`htmlextra`) của 16 folder và các bảng `.md` | Xem chi tiết từng request, response, assertion |
| Dừng SUT | `scripts/sut.sh stop` | Dọn tiến trình backend |

Ba bước cuối chạy với `if: always()`, nên vẫn có job summary và artifact khi cổng đỏ.

## 2. Cổng `cong_ci.js` và `known_bugs.json`

**Phân loại test.** `cong_ci.js` dùng `scripts/ket_qua.js`, cùng module mà `scripts/tong_hop.js` dùng để làm bảng tổng hợp của lần chạy chính thức, nên một test được xếp trạng thái theo cùng quy tắc ở máy và ở CI:

| Trạng thái | Điều kiện |
|---|---|
| Blocked | Có assertion `[SETUP]` fail |
| Failed | Có assertion `[TL]` hoặc `[CC]` fail |
| Passed, có đề xuất | Chỉ assertion `[SL]` fail |
| Passed | Không assertion nào fail |

**Danh sách lỗi đã biết.** `postman/data/known_bugs.json` ánh xạ mỗi test Failed ở lần chạy chính thức của ba API (44 + 95 + 29 = 168 test) tới số issue. File được sinh bằng `node scripts/sinh_known_bugs.js` từ `reports/apiN_tong_hop.md`, `bugs/00_danh_sach.md` và bảng nhóm hiện tượng trong `reports/apiN_phan_tich.md`. Script dừng nếu có test không tìm được issue; không sửa tay file này.

**Quy tắc của cổng.**

| Kết quả | Khi nào |
|---|---|
| Đỏ (thoát mã 1) | Có test Failed hoặc Blocked không nằm trong `known_bugs.json` |
| Đỏ | Thiếu một file kết quả của Newman |
| Đỏ | Một test có trong lần chạy chính thức của cùng folder (`reports/<cùng tên file>`) nhưng không chạy ở CI, ví dụ do đổi tên folder |
| Cảnh báo, không đỏ | Test nằm trong danh sách nhưng nay Passed: bug có thể đã được sửa, cần sinh lại danh sách |
| Cảnh báo, không đỏ | Test nằm trong danh sách nhưng nay Blocked |
| Thông tin | Test có trạng thái khác lần chạy chính thức của cùng folder |

**Vì sao không skip assertion.** Cách làm thường gặp là tắt test hoặc assertion của bug đã biết để pipeline xanh. Bài không làm vậy:

- Collection ở CI là đúng collection của lần chạy chính thức; mọi assertion vẫn chạy và vẫn fail như ở máy. Báo cáo HTML trong artifact vì vậy vẫn cho thấy đủ các bug.
- Cổng chỉ đối chiếu kết quả sau khi chạy. Nếu một bug đã biết lộ ra theo cách khác (một test trước đây pass nay fail), test đó không có trong danh sách và pipeline đỏ.
- Khi bug được sửa, test chuyển sang Passed và cổng cảnh báo. Nếu assertion đã bị tắt thì không ai biết bug đã được sửa.
- Ràng buộc của bài: không nới assertion, không retry, không sửa kết quả mong đợi.

## 3. Các folder để ngoài cổng CI

| Folder | Test | Lý do |
|---|---|---|
| `API-1 SV Race` | TC-LOGIN-116 | Ba request đăng nhập sai gửi đồng thời; kết quả phụ thuộc thứ tự SUT xử lý (fail 1/5 lần ở lần chạy chính thức, 38/60 lần ở khảo sát). Cổng sẽ đỏ/xanh ngẫu nhiên |
| `API-2 SV Race` | TC-CHECKOUT-095 | Ba request checkout đồng thời, chạy lặp 20 lần; là phép đo tần suất lỗi xử lý đồng thời, kết quả phụ thuộc thời điểm request đến |
| `API-3 SV Race` | TC-STATUS-103 | Hai request đổi trạng thái đồng thời, chạy lặp 20 lần; fail 13/20 lần ở lần chạy chính thức, số lần thay đổi giữa các lần chạy |
| `API-1 G2 Slow` | TC-LOGIN-055, 058 → 061 | Kiểm mốc mở khóa tài khoản 30 giây (khoảng 160 giây chờ). Độ trễ của máy chạy CI dùng chung có thể đẩy request qua mốc, làm kết quả không ổn định |

CI chạy 316 trên 324 test của ba API. Tám test trên vẫn có kết quả trong lần chạy chính thức (`reports/`) và chạy được ở máy bằng `npm run test:api1:race`, `test:api2:race`, `test:api3:race`, `test:api1:g2-slow`.

## 4. Ba lần chạy mẫu

Ba commit liên tiếp minh họa cổng: xanh, đỏ do một thao tác cố ý, rồi xanh lại.

| Commit | Lần chạy | Kết quả | Thời gian (tổng / job / bước chạy test) | Passed | Passed, có đề xuất | Failed đã biết | Failed mới | Blocked |
|---|---|---|---|---|---|---|---|---|
| `cff21cb` Workflow chạy Newman cho ba API và cổng so với known_bugs.json | [#1](https://github.com/d1nhnguyen/HW06_23120031/actions/runs/48039074397) | Xanh | 1 phút 44 giây / 1 phút 40 giây / 83 giây | 121 | 32 | 163 | 0 | 0 |
| `3af7887` Minh họa pipeline đỏ: bỏ TC-STATUS-086 khỏi known_bugs.json | [#2](https://github.com/d1nhnguyen/HW06_23120031/actions/runs/48039445795) | Đỏ | 1 phút 44 giây / 1 phút 41 giây / 80 giây | 121 | 32 | 162 | **1** | 0 |
| `7a6e56d` Khôi phục known_bugs.json | [#3](https://github.com/d1nhnguyen/HW06_23120031/actions/runs/48039808612) | Xanh | 2 phút 23 giây / 2 phút 19 giây / 111 giây | 121 | 32 | 163 | 0 | 0 |

Mỗi lần chạy 316 test. Ở cả ba lần, không test nào có trạng thái khác lần chạy chính thức ở máy.

**Lần chạy #2 (đỏ).** Commit `3af7887` cố ý xóa dòng `TC-STATUS-086` khỏi `known_bugs.json`. Cổng đỏ với đúng một lý do: "TC-STATUS-086 Failed, không có trong `postman/data/known_bugs.json`". Ba assertion fail là dấu hiệu của BUG-84 ([#130](https://github.com/d1nhnguyen/eshop-sut/issues/130), tài khoản `role: user` đổi được trạng thái đơn):

- B7 `[TL]` "Không đổi được trạng thái": `PUT /api/admin/orders/88/status` bằng token `role: user` nhận `200`;
- B7 `[CC]` "Mã `403`": nhận `200`;
- B8 `[TL]` "`status` của đơn vẫn = `pending`": đọc lại thấy `confirmed`.

Chỉ bước "Cổng CI so với known_bugs.json" đỏ; các bước chạy test, ghi job summary, tải artifact vẫn xanh.

**Lần chạy #3.** Commit `7a6e56d` khôi phục danh sách bằng cách chạy lại `node scripts/sinh_known_bugs.js`; file thu được giống hệt bản ở commit `cff21cb`.

### Ảnh trang tổng quan

Ảnh chụp khi đã đăng nhập GitHub, nên có job summary của cổng ở dưới sơ đồ job (mục 5 chỉ rõ chỗ cần xem).

Lần chạy #1 (xanh):

![Lần chạy xanh](../evidence/ci/23120031_ci_pass_20261208.png)

Lần chạy #2 (đỏ):

![Lần chạy đỏ](../evidence/ci/23120031_ci_fail_20261208.png)

Lần chạy #2, trang thu nhỏ để thấy đủ 16 dòng của bảng và các mục dưới bảng:

![Lần chạy đỏ: đủ 16 dòng và mục Lý do không đạt](../evidence/ci/23120031_ci_fail_ly_do_20261208.png)

## 5. Đối chiếu với yêu cầu của đề

Đề yêu cầu hai lần chạy: một lần mọi test pass, một lần có một test fail. Pipeline này hiểu hai yêu cầu đó theo cổng, không theo từng assertion:

| Yêu cầu của đề | Lần chạy | Trong pipeline này |
|---|---|---|
| Mọi test pass | #1 (`cff21cb`), lặp lại ở #3 (`7a6e56d`) | Cổng **ĐẠT**: không có test Failed hoặc Blocked nào ngoài `known_bugs.json` (Failed mới: 0). Lần xanh vẫn chứa **163 test Failed** đã có issue; chúng là các bug thật của SUT đã báo trên `d1nhnguyen/eshop-sut` |
| Một test fail | #2 (`3af7887`) | Cổng **KHÔNG ĐẠT** với đúng một test ngoài danh sách: TC-STATUS-086 (Failed mới: 1), do BUG-84 ([#130](https://github.com/d1nhnguyen/eshop-sut/issues/130)). Test này fail ở mọi lần chạy; lần #2 chỉ khác ở chỗ dòng của nó bị bỏ khỏi `known_bugs.json` |

**Vì sao không làm cho mọi test pass thật.** SUT có 168 test fail vì bug đã có issue; muốn mọi assertion pass thì chỉ có ba cách, và bài không dùng cách nào:

- **Skip test hoặc assertion của bug đã biết.** Pipeline xanh nhưng không còn kiểm các bug đó: báo cáo HTML không còn cho thấy bug, và khi bug được sửa (hoặc lộ ra theo cách khác) không ai biết.
- **Nới assertion hoặc sửa kết quả mong đợi theo hành vi của SUT.** Biến bug thành "đúng", trái với oracle lấy từ đặc tả (`spec/00_oracle.md`) và ràng buộc của bài.
- **Retry đến khi pass.** Che các lỗi không ổn định; ràng buộc của bài cũng cấm.

Vì vậy collection ở CI giữ nguyên, mọi assertion vẫn chạy; danh sách `known_bugs.json` (sinh tự động, mỗi test gắn số issue) là thứ duy nhất phân biệt "lỗi đã biết" với "lỗi mới". Một lần chạy "mọi test pass" theo nghĩa của pipeline là: không có lỗi nào chưa được báo.

**Chỗ cần xem trong ảnh.** Trên trang tổng quan của lần chạy, job summary nằm dưới sơ đồ job, bắt đầu bằng tiêu đề "Cổng CI: so với known_bugs.json":

| Ảnh | Dòng kết quả | Bảng theo file | Mục dưới bảng |
|---|---|---|---|
| `23120031_ci_pass_20261208.png` (#1) | "**Kết quả: ĐẠT.** Mọi test Failed hoặc Blocked đều là lỗi đã có issue."; danh sách 168 test | Chỉ thấy tới dòng `api2_sv.json` (10 dòng đầu); cột "Failed mới" bằng `0` ở mọi dòng thấy được | Nằm ngoài ảnh |
| `23120031_ci_fail_20261208.png` (#2) | "**Kết quả: KHÔNG ĐẠT** (1 lý do)."; danh sách 167 test | Chỉ thấy tới dòng `api2_sv.json`; cột "Failed mới" bằng `0` ở mọi dòng thấy được | Nằm ngoài ảnh |
| `23120031_ci_fail_ly_do_20261208.png` (#2, thu nhỏ) | Như ảnh trên | Đủ 16 dòng; dòng `api3_g4.json` có "Failed mới" bằng `1` (20 test: 8 Passed, 11 Failed đã biết, 1 Failed mới), 15 dòng còn lại bằng `0` | "Lý do không đạt": "TC-STATUS-086 Failed, không có trong `postman/data/known_bugs.json`"; mục "TC-STATUS-086 (Failed, `api3_g4.json`)" liệt kê ba assertion fail của BUG-84: B7 [TL] không đổi được trạng thái (nhận 200), B7 [CC] mã 403 (nhận 200), B8 [TL] status vẫn `pending` (nhận `confirmed`); "Cảnh báo: test trong danh sách nhưng nay Passed": không có; "Khác với lần chạy chính thức": không có test nào |

Với lần #1, bảng đủ 16 dòng (Failed mới `0` ở mọi dòng, Failed đã biết cộng lại 163) có trong job summary trên trang và trong file `cong_ci.md` của artifact, nhưng không nằm trong ảnh.

Ngoài job summary, biểu tượng trạng thái (xanh/đỏ) cạnh tên lần chạy và job `api-tests` cho cùng kết luận; ở #2, mục Annotations trên trang (ngoài ảnh) có "Process completed with exit code 1" của bước cổng.

## 6. Chạy thử chuỗi lệnh của CI ở máy

```bash
npm ci
SUT_DIR=<thư mục eshop-sut ở commit 85af3ba> scripts/ci_run.sh run
node scripts/cong_ci.js --out reports/ci/cong_ci.md $(scripts/ci_run.sh files)
```

Trước khi push commit `cff21cb`, chuỗi lệnh này đã chạy ở máy trên một bản SUT clone mới ở commit `85af3ba` và cho kết quả ĐẠT, giống lần chạy #1.
