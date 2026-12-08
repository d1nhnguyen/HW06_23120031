#!/usr/bin/env bash
# Chạy test của ba API cho CI (.github/workflows/api-tests.yml), báo cáo ghi vào reports/ci/,
# không ghi đè các file của lần chạy chính thức trong reports/.
#   scripts/ci_run.sh run     với từng API: reset SUT một lần, chạy các folder của cổng CI theo đúng thứ tự
#                             của lần chạy chính thức, rồi tổng hợp ra reports/ci/apiN_tong_hop.md
#   scripts/ci_run.sh files   in danh sách file JSON mà cổng CI (scripts/cong_ci.js) phải đọc
#
# Newman chạy với --suppress-exit-code: test fail không dừng script; việc quyết định pipeline đỏ hay xanh
# thuộc về scripts/cong_ci.js. Không --bail, không chạy lại test fail.
#
# Để ngoài cổng CI (vẫn chạy được bằng scripts/run_apiN.sh ở máy):
#   API-1 race (TC-LOGIN-116), API-2 race (TC-CHECKOUT-095), API-3 race (TC-STATUS-103):
#     gửi request đồng thời và chạy lặp; kết quả phụ thuộc thứ tự SUT xử lý các request
#     (116: 1/5 lần fail ở lần chạy chính thức, 38/60 ở khảo sát; 103: 13/20). Các test này đo tần suất,
#     không cho kết quả pass/fail ổn định giữa hai lần chạy, nên đưa vào cổng sẽ làm pipeline đỏ/xanh ngẫu nhiên.
#   API-1 g2-slow: các test chờ 28–32 giây quanh mốc mở khóa 30 giây; tổng khoảng 160 giây. Độ trễ của
#     máy chạy CI dùng chung có thể đẩy request qua mốc 30 giây, làm kết quả không ổn định.
# Biến môi trường: SUT_DIR (thư mục eshop-sut), như scripts/sut.sh.
set -u
cd "$(dirname "$0")/.."

NEWMAN="node_modules/.bin/newman"
OUT="reports/ci"

# API: key → folder của collection. Thứ tự = thứ tự của lần chạy chính thức, đã bỏ các folder ngoài cổng.
API1="g1:API-1 G1 Domain|g2:API-1 G2 State|g3:API-1 G3 Security|g4:API-1 G4 Schema-Error|sv:API-1 SV Extend"
API2="g1:API-2 G1 Domain|g2:API-2 G2 State|g3:API-2 G3 Security|g4:API-2 G4 Schema-Error|sv:API-2 SV Extend|g2_product:API-2 G2 Product"
API3="g1:API-3 G1 Domain|g2:API-3 G2 State|g3:API-3 G3 Security|g4:API-3 G4 Schema-Error|sv:API-3 SV Extend"
CSV1="testcases/api1_login.csv"
CSV2="testcases/api2_checkout.csv"
CSV3="testcases/api3_status.csv"

entries() { local v="API$1"; tr '|' '\n' <<< "${!v}"; }

files() {
  local n e
  for n in 1 2 3; do
    while IFS= read -r e; do echo "$OUT/api${n}_${e%%:*}.json"; done < <(entries "$n")
  done
}

run_api() {
  local n="$1" e key folder extra list=() csv="CSV$1"
  scripts/sut.sh reset || return 1
  while IFS= read -r e; do
    key="${e%%:*}"; folder="${e#*:}"; extra=()
    [ "$n$key" = "1g1" ] && extra=(-d postman/data/api1_login_domain.json)
    "$NEWMAN" run postman/collection.json -e postman/env_local.json --folder "$folder" "${extra[@]}" \
      --suppress-exit-code \
      -r cli,htmlextra,json \
      --reporter-htmlextra-export "$OUT/api${n}_$key.html" \
      --reporter-htmlextra-title "EShop API – 23120031 – CI – $folder" \
      --reporter-json-export "$OUT/api${n}_$key.json"
    list+=("$OUT/api${n}_$key.json")
  done < <(entries "$n")
  node scripts/tong_hop.js --csv "${!csv}" --out "$OUT/api${n}_tong_hop.md" "${list[@]}"
}

case "${1:-}" in
  run)
    mkdir -p "$OUT"
    for n in 1 2 3; do run_api "$n" || exit 1; done
    ;;
  files) files ;;
  *) sed -n '2,20p' "$0"; exit 2 ;;
esac
