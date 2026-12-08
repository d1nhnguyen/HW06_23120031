#!/usr/bin/env bash
# Chạy test API-3 (PUT /api/admin/orders/:id/status) bằng Newman, theo từng folder của collection.
#   scripts/run_api3.sh g1      G1 phân hoạch tương đương và giá trị biên (TC-STATUS-001 → 034)
#   scripts/run_api3.sh g2      G2 chuyển trạng thái (035 → 064; 064 chạy cuối lượt)
#   scripts/run_api3.sh g3      G3 bảo mật (065 → 082; 082 gửi dồn 20 request, chạy cuối lượt)
#   scripts/run_api3.sh g4      G4 schema và xử lý lỗi (083 → 102)
#   scripts/run_api3.sh sv      test sinh viên bổ sung (104 → 107)
#   scripts/run_api3.sh race    TC-STATUS-103 (hai request đồng thời), chạy lặp 20 lần
#   scripts/run_api3.sh all     reset SUT một lần, chạy mọi folder trên theo đúng thứ tự đó, rồi tổng hợp
#   scripts/run_api3.sh report  chỉ tổng hợp lại từ các file JSON đang có
# Lệnh chạy từng folder KHÔNG reset SUT; reset trước bằng scripts/sut.sh reset nếu cần.
# Không dùng --bail và không chạy lại test fail: kết quả ghi đúng như SUT trả về.
set -u
cd "$(dirname "$0")/.."

NEWMAN="node_modules/.bin/newman"
ALL="g1 g2 g3 g4 sv race"
RACE_N=20

run_one() {
  local key="$1" folder extra=()
  case "$key" in
    g1)   folder="API-3 G1 Domain" ;;
    g2)   folder="API-3 G2 State" ;;
    g3)   folder="API-3 G3 Security" ;;
    g4)   folder="API-3 G4 Schema-Error" ;;
    sv)   folder="API-3 SV Extend" ;;
    race) folder="API-3 SV Race"; extra=(-n "$RACE_N") ;;
    *) echo "run_api3.sh: không có folder '$key'" >&2; return 2 ;;
  esac
  local name="api3_$key"
  "$NEWMAN" run postman/collection.json -e postman/env_local.json --folder "$folder" "${extra[@]}" \
    -r cli,htmlextra,json \
    --reporter-htmlextra-export "reports/$name.html" \
    --reporter-htmlextra-title "EShop API – 23120031 – $folder" \
    --reporter-json-export "reports/$name.json"
}

report() {
  local files=()
  for k in $ALL; do files+=("reports/api3_$k.json"); done
  node scripts/tong_hop.js --csv testcases/api3_status.csv --out reports/api3_tong_hop.md "${files[@]}"
  # Đối chiếu các assertion [SETUP] về request thực gửi đi với request mà Newman ghi lại
  node scripts/kiem_request.js --csv testcases/api3_status.csv --out reports/api3_kiem_request.md "${files[@]}"
}

case "${1:-}" in
  all)
    scripts/sut.sh reset || exit 1
    for k in $ALL; do run_one "$k"; done
    report
    ;;
  report) report ;;
  "") sed -n '2,12p' "$0"; exit 2 ;;
  *) run_one "$1" ;;
esac
