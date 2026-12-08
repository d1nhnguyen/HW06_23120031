# [API] [BUG-84] [SEC-03] Token của tài khoản role user gọi được PUT /api/admin/orders/:id/status và đổi được trạng thái đơn hàng của bất kỳ ai

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#130](https://github.com/d1nhnguyen/eshop-sut/issues/130) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-08 · **Thành phần:** Backend – phân quyền API Admin (quan sát ở `PUT /api/admin/orders/:id/status`) · **Mức độ / Ưu tiên:** Critical / Cao · **Tái hiện được:** Luôn luôn

**Loại:** Lỗi bảo mật (thiếu kiểm tra phân quyền, OWASP API5:2023 Broken Function Level Authorization) · **Yêu cầu liên quan:** SEC-03, FR-18, FR-10

## Môi trường

| | |
|---|---|
| SUT | EShop backend (`eshop-sut-main/backend`), bật bằng `node server.js`, cổng 3000 |
| Phiên bản SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Node.js | v22.23.4 |
| Hệ điều hành | Ubuntu 24.04.5 LTS |
| Dữ liệu | Dữ liệu seed và các tài khoản, đơn do lần chạy test để lại; hai tài khoản dùng để tái hiện được đăng ký ngay trong các bước |
| Công cụ | `curl` trên chính máy chạy backend; test tự động: Postman collection `EShop API – 23120031` chạy bằng Newman 6.2.3 |

## Các bước tái hiện

1. Đăng ký hai tài khoản thường: A (người mua) và U (người tấn công). A đặt một đơn hàng; ghi lại mã đơn `ID`.
   ```
   B=http://localhost:3000/api; J='Content-Type: application/json'; S=$(date +%s)
   A="bug84.a.$S@example.com"; U="bug84.u.$S@example.com"
   for e in $A $U; do curl -s -X POST $B/register -H "$J" \
     -d "{\"name\":\"Bug 84\",\"email\":\"$e\",\"password\":\"Rieng123!\"}"; done
   tok() { curl -s -X POST $B/login -H "$J" -d "{\"email\":\"$1\",\"password\":\"Rieng123!\"}" \
     | node -pe 'JSON.parse(require("fs").readFileSync(0)).token'; }
   TA=$(tok $A); TU=$(tok $U)
   curl -s -X POST $B/cart -H "$J" -H "Authorization: Bearer $TA" \
     -d '{"id":1,"name":"iPhone 15 Pro Max","price":30000000,"quantity":2}'
   curl -s -X POST $B/checkout -H "$J" -H "Authorization: Bearer $TA" \
     -d '{"total_amount":60000000,"shipping_address":"123 Le Loi, TP.HCM"}'
   ID=$(curl -s $B/orders/my-orders -H "Authorization: Bearer $TA" | node -pe 'JSON.parse(require("fs").readFileSync(0))[0].id')
   ```
2. Xem payload của token U (để chắc đây là tài khoản thường):
   ```
   echo $TU | cut -d. -f2 | base64 -d
   ```
3. Dùng token U đổi đơn của A sang `confirmed`, rồi sang `shipping`:
   ```
   curl -s -w ' [HTTP %{http_code}]\n' -X PUT $B/admin/orders/$ID/status -H "$J" \
     -H "Authorization: Bearer $TU" -d '{"status":"confirmed"}'
   curl -s -w ' [HTTP %{http_code}]\n' -X PUT $B/admin/orders/$ID/status -H "$J" \
     -H "Authorization: Bearer $TU" -d '{"status":"shipping"}'
   ```
4. A đọc lại đơn của mình:
   ```
   curl -s $B/orders/my-orders -H "Authorization: Bearer $TA"
   ```
5. Đối chứng: gửi request của bước 3 không kèm token.
   ```
   curl -s -w ' [HTTP %{http_code}]\n' -X PUT $B/admin/orders/$ID/status -H "$J" -d '{"status":"delivered"}'
   ```

## Kết quả mong đợi

Bước 3 bị từ chối vì U không phải admin (`403 Forbidden` kèm JSON lỗi). Ở bước 4, đơn của A vẫn `pending`.

Căn cứ (`SRS` là `README.md` của SUT):

- `SRS` L176: "Phân hệ Admin chỉ dành cho tài khoản có `role = 'admin'`."
- `SRS` L177–179: "Tất cả các API Admin (`/api/admin/*`) … đều phải yêu cầu: 1. Token JWT hợp lệ. 2. `role = 'admin'` trong Token."
- `SRS` L280, SEC-03: "API Admin phải kiểm tra `role = 'admin'` trong Token, không chỉ kiểm tra sự tồn tại của Token."
- `api_specification.md` L173: "Tất cả API dưới đây yêu cầu `Authorization: Bearer <token>` và tài khoản phải có quyền Admin."

Mức căn cứ: **Tài liệu** cho việc phải từ chối. Mã `403` cụ thể dựa trên RFC 9110 §15.5.4 và quyết định S-11 trong `spec/00_oracle.md`.

## Kết quả thực tế

Lần tái hiện bằng curl ngày 08/12/2026:

```
Bước 2: {"id":137,"role":"user","iat":1796723506}
Bước 3: {"message":"Order status updated"} [HTTP 200]
        {"message":"Order status updated"} [HTTP 200]
Bước 4: [{"id":142,"user_id":136,"total_amount":60000000,"status":"shipping","shipping_address":"123 Le Loi, TP.HCM","created_at":"2026-12-08 09:51:46"}]
Bước 5: {"error":"Unauthorized"} [HTTP 401]
```

Tài khoản U có `role: user` đổi được trạng thái đơn của A qua hai bước. API chỉ kiểm tra request có token hợp lệ, không kiểm tra `role`.

Một token giả mạo có `role: admin` thì bị từ chối: chữ ký bị sửa, chữ ký cũ giữ nguyên nhưng `role` sửa thành `admin`, `alg: none`, hoặc tự ký bằng khóa dễ đoán (TC-STATUS-031, 066–069). Như vậy chữ ký của token được kiểm tra, chỉ `role` thì không.

Quan sát thêm:

- Với token U, đơn không tồn tại (`999999`) nhận `404 {"error":"Order not found"}`. `status` sai (`"approved"`) nhận `400 {"error":"Invalid state transition from pending to approved"}`. Đây đúng là các response mà admin nhận được. Người dùng thường vì thế dò được đơn nào tồn tại và ở trạng thái nào (TC-STATUS-072, 073).
- `GET /api/admin/orders` bằng token U trả `200` kèm danh sách đơn của mọi tài khoản. HW06 không có test cho endpoint này; output chỉ thấy khi tái hiện bằng curl, nên đây là ghi nhận, chưa phải kết quả test.

## Mức độ nghiêm trọng

**Critical / Cao.** Bất kỳ ai có tài khoản thường đều có thể chuyển đơn của người khác sang `confirmed`, `shipping`, `delivered` hoặc `canceled`, tức là tự hủy đơn của người khác hay đánh dấu đơn là đã giao. Người dùng thường không có cách nào khác để làm những việc này. Tài khoản dùng để tấn công chỉ cần đăng ký là có, không cần thêm quyền gì.

## Liên quan

- #118 (API sản phẩm không cần token): cùng loại lỗi kiểm soát truy cập, khác endpoint và khác cơ chế. Ở #118 không cần token; ở bug này token phải hợp lệ nhưng `role` không được kiểm.
- #125 (BUG-79): token giả mạo nhận `403` thay vì `401`. Như #125 cho thấy, API này trả `403` cho token không hợp lệ, nhưng lại trả `200` cho token hợp lệ của người dùng thường. Thứ tự này ngược với ý nghĩa của hai mã.

## Test phát hiện

TC-STATUS-065 (G3) và TC-STATUS-086 (G4). Assertion fail:

- `[TL]` "Không đổi được trạng thái: mã không thuộc 2xx": nhận `200`.
- `[CC]` "Mã `403`".
- `[TL]` "`status` của đơn vẫn = `"pending"`": đọc lại thấy `confirmed`.

065 đổi đơn của một tài khoản khác. 086 đổi đơn của chính tài khoản R.

TC-STATUS-072 và 073 (G3) fail vì cùng nguyên nhân, nên không tách thành bug riêng:

- 072: đơn không tồn tại nhận `404` thay vì `403`; đơn của người khác nhận `200` và bị đổi.
- 073: `status` sai nhận `400` thay vì `403`.

## Bằng chứng

- Kết quả chạy chính thức ngày 08/12/2026: [`reports/api3_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_tong_hop.md), mục của các test nêu trên. Xem nhóm H2 trong [`reports/api3_phan_tich.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api3_phan_tich.md), và các báo cáo Newman `reports/api3_g3.html`, `reports/api3_g4.html`.
- Output ở mục "Kết quả thực tế" là của lần tái hiện bằng curl ngày 08/12/2026.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-STATUS-065 (`reports/api3_g3.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-84 · TC-STATUS-065 · reports/api3_g3.html](../../evidence/bugs/23120031_BUG-84_bang_chung_20261208.png)
