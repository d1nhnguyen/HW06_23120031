#!/usr/bin/env bash
# Chạy test API-2 (POST /api/checkout) bằng Newman, theo từng folder của collection.
#   scripts/run_api2.sh g1          G1 phân hoạch tương đương và giá trị biên (TC-CHECKOUT-001 → 046)
#   scripts/run_api2.sh g2          G2 chuyển trạng thái, trừ 058 → 060
#   scripts/run_api2.sh g3          G3 bảo mật
#   scripts/run_api2.sh g4          G4 schema và xử lý lỗi
#   scripts/run_api2.sh sv          test sinh viên bổ sung (trừ 095)
#   scripts/run_api2.sh race        TC-CHECKOUT-095, chạy lặp 20 lần, KHÔNG reset
#   scripts/run_api2.sh g2-product  TC-CHECKOUT-058 → 060 (tạo sản phẩm riêng): chạy sau cùng
#   scripts/run_api2.sh all         reset SUT một lần, chạy mọi folder trên theo đúng thứ tự đó, rồi tổng hợp
#   scripts/run_api2.sh race3       TC-CHECKOUT-095 ở ba lượt, mỗi lượt reset SUT rồi chạy lặp 20 lần; rồi tổng hợp riêng
#   scripts/run_api2.sh report      chỉ tổng hợp lại từ các file JSON đang có
# Lệnh chạy từng folder KHÔNG reset SUT; reset trước bằng scripts/sut.sh reset nếu cần.
# Không dùng --bail và không chạy lại test fail: kết quả ghi đúng như SUT trả về.
set -u
cd "$(dirname "$0")/.."

NEWMAN="node_modules/.bin/newman"
# 058 → 060 để lại sản phẩm riêng trong danh sách sản phẩm nên chạy sau mọi folder khác.
ALL="g1 g2 g3 g4 sv race g2-product"
RACE_N=20

run_one() {
  local key="$1" name="${2:-}" folder extra=()
  case "$key" in
    g1)         folder="API-2 G1 Domain" ;;
    g2)         folder="API-2 G2 State" ;;
    g3)         folder="API-2 G3 Security" ;;
    g4)         folder="API-2 G4 Schema-Error" ;;
    sv)         folder="API-2 SV Extend" ;;
    race)       folder="API-2 SV Race"; extra=(-n "$RACE_N") ;;
    g2-product) folder="API-2 G2 Product" ;;
    *) echo "run_api2.sh: không có folder '$key'" >&2; return 2 ;;
  esac
  [ -n "$name" ] || name="api2_${key//-/_}"
  "$NEWMAN" run postman/collection.json -e postman/env_local.json --folder "$folder" "${extra[@]}" \
    -r cli,htmlextra,json \
    --reporter-htmlextra-export "reports/$name.html" \
    --reporter-htmlextra-title "EShop API – 23120031 – $folder" \
    --reporter-json-export "reports/$name.json"
}

report() {
  local files=()
  for k in $ALL; do files+=("reports/api2_${k//-/_}.json"); done
  node scripts/tong_hop.js --csv testcases/api2_checkout.csv --out reports/api2_tong_hop.md "${files[@]}"
}

case "${1:-}" in
  all)
    scripts/sut.sh reset || exit 1
    for k in $ALL; do run_one "$k"; done
    report
    ;;
  race3)
    for i in 1 2 3; do
      scripts/sut.sh reset || exit 1
      run_one race "api2_race_luot$i"
    done
    node scripts/tong_hop.js --out reports/api2_race_tong_hop.md reports/api2_race_luot1.json reports/api2_race_luot2.json reports/api2_race_luot3.json
    ;;
  report) report ;;
  "") sed -n '2,14p' "$0"; exit 2 ;;
  *) run_one "$1" ;;
esac
