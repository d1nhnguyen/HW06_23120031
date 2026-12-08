# [API] [BUG-85] [FR-10] Hai yêu cầu đổi trạng thái gửi đồng thời cho cùng một đơn confirmed (sang shipping và sang canceled) đều nhận 200; gửi lần lượt thì yêu cầu thứ hai bị từ chối

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#131](https://github.com/d1nhnguyen/eshop-sut/issues/131) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-08 · **Thành phần:** Backend – `PUT /api/admin/orders/:id/status` (kiểm tra chuyển trạng thái khi có request đồng thời) · **Mức độ / Ưu tiên:** Major / Cao · **Tái hiện được:** Thường xuyên (13/20 lần lặp của test, 20/20 lần tái hiện bằng curl)

**Loại:** Lỗi xử lý đồng thời (race condition, lost update) · **Yêu cầu liên quan:** FR-10, FR-18

## Môi trường

| | |
|---|---|
| SUT | EShop backend (`eshop-sut-main/backend`), bật bằng `node server.js`, cổng 3000 |
| Phiên bản SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Node.js | v22.23.4 |
| Hệ điều hành | Ubuntu 24.04.5 LTS |
| Dữ liệu | Dữ liệu seed và các tài khoản, đơn do lần chạy test để lại; tài khoản dùng để tái hiện được đăng ký ngay trong các bước, admin là tài khoản seed `admin@eshop.com` |
| Công cụ | `curl` trên chính máy chạy backend, hai request chạy nền bằng `&` rồi `wait`; test tự động: Postman collection `EShop API – 23120031` chạy bằng Newman 6.2.3, hai request gửi bằng `pm.sendRequest` |

## Các bước tái hiện

1. Lấy token admin `TAD`; đăng ký, đăng nhập tài khoản R lấy token `TR`:
   ```
   B=http://localhost:3000/api; J='Content-Type: application/json'
   TAD=$(curl -s -X POST $B/login -H "$J" -d '{"email":"admin@eshop.com","password":"Admin123!"}' \
     | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
   R="bug85.$(date +%s)@example.com"
   curl -s -X POST $B/register -H "$J" -d "{\"name\":\"Bug 85\",\"email\":\"$R\",\"password\":\"Rieng123!\"}"
   TR=$(curl -s -X POST $B/login -H "$J" -d "{\"email\":\"$R\",\"password\":\"Rieng123!\"}" \
     | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
   ```
2. Mỗi lần lặp: R đặt một đơn mới, admin chuyển đơn sang `confirmed`, rồi gửi **cùng lúc** hai request `shipping` và `canceled`; cuối cùng R đọc lại trạng thái đơn.
   ```
   for i in $(seq 1 10); do
     curl -s -X POST $B/cart -H "$J" -H "Authorization: Bearer $TR" \
       -d '{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":1}' >/dev/null
     curl -s -X POST $B/checkout -H "$J" -H "Authorization: Bearer $TR" \
       -d '{"total_amount":30000000,"shipping_address":"123 Le Loi, TP.HCM"}' >/dev/null
     ID=$(curl -s $B/orders/my-orders -H "Authorization: Bearer $TR" \
       | node -pe 'Math.max(...JSON.parse(require("fs").readFileSync(0)).map(o=>o.id))')
     curl -s -o /dev/null -X PUT $B/admin/orders/$ID/status -H "$J" -H "Authorization: Bearer $TAD" -d '{"status":"confirmed"}'
     curl -s -o a.txt -w '%{http_code}' -X PUT $B/admin/orders/$ID/status -H "$J" \
       -H "Authorization: Bearer $TAD" -d '{"status":"shipping"}' > ca.txt &
     curl -s -o b.txt -w '%{http_code}' -X PUT $B/admin/orders/$ID/status -H "$J" \
       -H "Authorization: Bearer $TAD" -d '{"status":"canceled"}' > cb.txt &
     wait
     ST=$(curl -s $B/orders/my-orders -H "Authorization: Bearer $TR" \
       | node -pe "JSON.parse(require('fs').readFileSync(0)).find(o=>o.id==$ID).status")
     echo "lần $i đơn $ID: shipping → $(cat ca.txt) $(cat a.txt) | canceled → $(cat cb.txt) $(cat b.txt) | cuối: $ST"
   done
   ```
3. Đối chứng: trên một đơn mới, gửi **lần lượt** `confirmed`, `shipping`, rồi `canceled`.
   ```
   # đặt đơn mới như ở bước 2, lấy ID
   for s in confirmed shipping canceled; do
     echo "$s: $(curl -s -w ' [HTTP %{http_code}]' -X PUT $B/admin/orders/$ID/status -H "$J" \
       -H "Authorization: Bearer $TAD" -d "{\"status\":\"$s\"}")"
   done
   ```

## Kết quả mong đợi

Ở bước 2, đúng một trong hai request thành công và request còn lại bị từ chối (`400` kèm JSON lỗi, như khi gửi lần lượt). Trạng thái cuối của đơn khớp với request thành công: `shipping` nếu request `shipping` thành công, `canceled` nếu request `canceled` thành công.

Căn cứ (`SRS` là `README.md` của SUT):

- Sơ đồ FR-10 (`SRS` L145–156) chỉ có cạnh hủy từ `pending` và `confirmed`. FR-20 (`SRS` L236) viết "chỉ được hủy khi `pending` hoặc `confirmed`". Vậy `shipping → canceled` không hợp lệ.
- `SRS` L160: "Trạng thái `delivered` và `canceled` là **trạng thái kết thúc** — không được phép chuyển sang bất kỳ trạng thái nào khác." Vậy `canceled → shipping` không hợp lệ.
- `SRS` L162: "Mọi chuyển đổi không hợp lệ phải trả về lỗi với thông báo phù hợp."

Dù request nào đến trước, request đến sau luôn là một chuyển đổi không hợp lệ, nên phải bị từ chối. Mức căn cứ: **Tài liệu** (quyết định S-02, S-R7 trong `spec/00_oracle.md`).

Về cách đọc `SRS` L161: câu "Khi đơn hàng đã ở trạng thái `shipping`, User không được phép tự hủy — chỉ Admin mới có thể thao tác" có thể hiểu ngược lại, rằng Admin được hủy đơn `shipping`. Bug này không phụ thuộc cách đọc đó, vì hai lẽ:

- Khi gửi lần lượt, chính SUT từ chối `shipping → canceled` của admin (bước 3; TC-STATUS-046), tức SUT cũng áp dụng cách đọc theo sơ đồ.
- Ở lần tái hiện bằng curl, đơn kết thúc ở `shipping` trong khi request `canceled` đã nhận `200`. Kết quả này sai với mọi cách đọc: hoặc đơn đã `canceled` rồi bị chuyển sang `shipping` (vi phạm L160), hoặc request `canceled` báo thành công mà không có tác dụng.

## Kết quả thực tế

Lần tái hiện bằng curl ngày 08/12/2026, bước 2:

```
lần 1 đơn 143: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
lần 2 đơn 144: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
lần 3 đơn 145: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
lần 4 đơn 146: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
lần 5 đơn 147: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
lần 6 đơn 148: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: canceled
lần 7 đơn 149: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
lần 8 đơn 150: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
lần 9 đơn 151: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: canceled
lần 10 đơn 152: shipping → 200 {"message":"Order status updated"} | canceled → 200 {"message":"Order status updated"} | cuối: shipping
```

Bước 3:

```
confirmed: {"message":"Order status updated"} [HTTP 200]
shipping: {"message":"Order status updated"} [HTTP 200]
canceled: {"error":"Invalid state transition from shipping to canceled"} [HTTP 400]
```

Cả 10 lần gửi đồng thời, hai request đều nhận `200`. Trạng thái cuối không cố định: `shipping` 8 lần, `canceled` 2 lần. Một lần tái hiện khác cùng ngày cũng cho 10/10 lần cả hai nhận `200`, với `shipping` 7 lần và `canceled` 3 lần.

Trong lần chạy test chính thức (TC-STATUS-103, 20 lần lặp, đơn 109–128), các request do `pm.sendRequest` của Newman gửi:

- 13/20 lần, cả hai request nhận `200` và đơn kết thúc ở `canceled`.
- 7/20 lần, request `shipping` nhận `200`, request `canceled` nhận `400` và đơn kết thúc ở `shipping`. Đây là kết quả đúng.
- Không lần nào nhận `500`.

Kết quả gửi lần lượt trong cùng lần chạy (G2):

| Test | Chuỗi gửi lần lượt | Mã của bước cuối |
| --- | --- | --- |
| TC-STATUS-036 | `confirmed`, rồi `shipping` | `200` |
| TC-STATUS-037 | `confirmed`, rồi `canceled` | `200` |
| TC-STATUS-046 | `confirmed`, `shipping`, rồi `canceled` | `400` "Invalid state transition from shipping to canceled" |
| TC-STATUS-053 | `canceled`, rồi `shipping` | `400` "Invalid state transition from canceled to shipping" |

Gửi lần lượt, SUT luôn từ chối request thứ hai, theo cả hai thứ tự. Lỗi chỉ xuất hiện khi hai request đến cùng lúc. Có vẻ cả hai request đều kiểm tra cạnh chuyển trạng thái dựa trên trạng thái `confirmed` cũ, trước khi request kia ghi kết quả. Đây là suy đoán từ hành vi hộp đen; người kiểm thử không đọc mã nguồn.

## Mức độ nghiêm trọng

**Major / Cao.** Hai admin (hoặc một admin bấm hai nút gần như cùng lúc) đều nhận thông báo thành công, trong khi trạng thái cuối của đơn phụ thuộc vào thứ tự ghi. Đơn có thể đang được giao (`shipping`) dù admin hủy đã được báo là hủy thành công, hoặc ngược lại. Không cần quyền gì ngoài quyền admin, nhưng hệ quả là dữ liệu đơn hàng sai mà không ai được báo lỗi.

## Test phát hiện

TC-STATUS-103 (lượt SV, mã tạm `TC-STATUS-SV-01`, test do sinh viên thêm), chạy lặp 20 lần, Failed ở 13 lần. Assertion fail: `[TL]` "Đúng 1 request thành công (`200`) và request còn lại bị từ chối", với thông báo "mã nhận được: A 200, B 200". Ở những lần này, `[SL]` "request bị từ chối trả `400`" và `[TL]` kiểm trạng thái cuối được đánh dấu Skipped vì không có request nào bị từ chối.

## Bằng chứng

- Kết quả chạy chính thức ngày 08/12/2026: [`reports/api3_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_tong_hop.md), mục "Test chạy lặp" của TC-STATUS-103. Xem bảng 20 lần lặp và phần so sánh với kết quả tuần tự trong [`reports/api3_phan_tich.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_phan_tich.md), và báo cáo Newman `reports/api3_race.html`, `reports/api3_g2.html`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 08/12/2026.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-STATUS-103 (`reports/api3_race.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-85 · TC-STATUS-103 · reports/api3_race.html](../../evidence/bugs/23120031_BUG-85_bang_chung_20261208.png)
