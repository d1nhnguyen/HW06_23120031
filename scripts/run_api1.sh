#!/usr/bin/env bash
# Chạy test API-1 (POST /api/login) bằng Newman, theo từng folder của collection.
#   scripts/run_api1.sh g1        TC-LOGIN-001 → 040 (data-driven)
#   scripts/run_api1.sh g2        G2 chuyển trạng thái, các test không phải chờ
#   scripts/run_api1.sh g2-slow   G2, các test phải chờ 28–32 giây
#   scripts/run_api1.sh g3        G3 bảo mật
#   scripts/run_api1.sh g4        G4 schema và xử lý lỗi
#   scripts/run_api1.sh sv        test sinh viên bổ sung (trừ 116)
#   scripts/run_api1.sh race      TC-LOGIN-116, chạy lặp 5 lần
#   scripts/run_api1.sh all       reset SUT một lần, chạy mọi folder trên, rồi tổng hợp
#   scripts/run_api1.sh report    chỉ tổng hợp lại từ các file JSON đang có
# Lệnh chạy từng folder KHÔNG reset SUT; reset trước bằng scripts/sut.sh reset nếu cần.
# Không dùng --bail và không chạy lại test fail: kết quả ghi đúng như SUT trả về.
set -u
cd "$(dirname "$0")/.."

NEWMAN="node_modules/.bin/newman"
ALL="g1 g2 g3 g4 sv race g2-slow"

run_one() {
  local key="$1" folder extra=()
  case "$key" in
    g1)      folder="API-1 G1 Domain"; extra=(-d postman/data/api1_login_domain.json) ;;
    g2)      folder="API-1 G2 State" ;;
    g2-slow) folder="API-1 G2 Slow" ;;
    g3)      folder="API-1 G3 Security" ;;
    g4)      folder="API-1 G4 Schema-Error" ;;
    sv)      folder="API-1 SV Extend" ;;
    race)    folder="API-1 SV Race"; extra=(-n 5) ;;
    *) echo "run_api1.sh: không có folder '$key'" >&2; return 2 ;;
  esac
  local name="api1_${key//-/_}"
  "$NEWMAN" run postman/collection.json -e postman/env_local.json --folder "$folder" "${extra[@]}" \
    -r cli,htmlextra,json \
    --reporter-htmlextra-export "reports/$name.html" \
    --reporter-htmlextra-title "EShop API – 23120031 – $folder" \
    --reporter-json-export "reports/$name.json"
}

report() {
  local files=()
  for k in $ALL; do files+=("reports/api1_${k//-/_}.json"); done
  node scripts/tong_hop.js --csv testcases/api1_login.csv --out reports/api1_tong_hop.md "${files[@]}"
}

case "${1:-}" in
  all)
    scripts/sut.sh reset || exit 1
    for k in $ALL; do run_one "$k"; done
    report
    ;;
  report) report ;;
  "") sed -n '2,13p' "$0"; exit 2 ;;
  *) run_one "$1" ;;
esac
