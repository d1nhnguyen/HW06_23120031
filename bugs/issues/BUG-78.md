# [API] [BUG-78] [FR-02] Ba request đăng nhập sai gửi đồng thời không khóa được tài khoản: lần đăng nhập đúng ngay sau đó vẫn được cấp token

**Nhãn:** `bug`, `HW06` · **Trạng thái:** đã tạo issue [#124](https://github.com/d1nhnguyen/eshop-sut/issues/124) ngày 08/12/2026

**Người báo:** 23120031 · **Ngày:** 2026-12-07 · **Thành phần:** Backend – `POST /api/login` (bộ đếm đăng nhập sai và khóa tài khoản) · **Mức độ / Ưu tiên:** Major / Cao · **Tái hiện được:** Không ổn định: 38/60 lần lặp (xem dưới)

**Loại:** Lỗi lập trình (xử lý đồng thời) · **Yêu cầu liên quan:** FR-02

## Môi trường

| | |
|---|---|
| SUT | EShop backend (`eshop-sut-main/backend`), bật bằng `node server.js`, cổng 3000 |
| Phiên bản SUT | `d1nhnguyen/eshop-sut`, commit `85af3ba` |
| Node.js | v22.23.4 |
| Hệ điều hành | Ubuntu 24.04.5 LTS |
| Dữ liệu | Backend vừa khởi động lại (dữ liệu seed); tài khoản dùng để tái hiện được đăng ký ngay trong các bước |
| Công cụ | `curl` trên chính máy chạy backend; test tự động: Postman collection `EShop API – 23120031` chạy bằng Newman 6.2.3 |

## Các bước tái hiện

Chạy đoạn sau; mỗi vòng đăng ký một tài khoản mới, gửi 3 request sai mật khẩu cùng lúc, chờ cả ba xong rồi đăng nhập đúng:

```
B=http://localhost:3000/api
for i in 1 2 3 4 5 6; do
  E="bug78.$(date +%s%N)@example.com"
  curl -s -o /dev/null -X POST $B/register -H 'Content-Type: application/json' \
    -d "{\"name\":\"Bug 78\",\"email\":\"$E\",\"password\":\"Rieng123!\"}"
  for k in 1 2 3; do
    curl -s -o /dev/null -w '%{http_code} ' -X POST $B/login -H 'Content-Type: application/json' \
      -d "{\"email\":\"$E\",\"password\":\"SaiMatKhau9!\"}" &
  done; wait
  curl -s -w ' [HTTP %{http_code}]\n' -X POST $B/login -H 'Content-Type: application/json' \
    -d "{\"email\":\"$E\",\"password\":\"Rieng123!\"}"
done
```

## Kết quả mong đợi

Trích `README.md` của SUT, FR-02 (L41–42):

> - Sau mỗi lần đăng nhập sai, hệ thống tăng bộ đếm lên **đúng 1 đơn vị**.
> - Nếu đăng nhập sai từ **3 lần trở lên** liên tiếp, tài khoản bị tạm khóa **30 giây** (môi trường demo).

Sau 3 lần đăng nhập sai, lần đăng nhập ngay sau đó phải bị từ chối dù mật khẩu đúng, bất kể ba lần sai đến tuần tự hay cùng lúc. Mức căn cứ: **Tài liệu**.

## Kết quả thực tế

Lần tái hiện bằng curl ngày 07/12/2026: 1 trong 6 vòng, lần đăng nhập đúng nhận token.

```
401 401 401 {"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."} [HTTP 403]
401 401 401 {"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."} [HTTP 403]
401 401 401 {"message":"Login successful","token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","user":{...}} [HTTP 200]
401 401 401 {"error":"Tài khoản đã bị khóa. Vui lòng thử lại sau."} [HTTP 403]
...
```

Khảo sát bằng test tự động TC-LOGIN-116 (3 request phát cùng lúc bằng `pm.sendRequest`), 3 lượt × 20 lần lặp, reset SUT trước mỗi lượt:

| Lượt | Số lần đăng nhập đúng vẫn được cấp token | Vị trí |
| --- | --- | --- |
| 1 | 12 / 20 | 2, 4, 7, 8, 9, 10, 12, 13, 14, 16, 19, 20 |
| 2 | 11 / 20 | 2, 3, 5, 7, 9, 11, 13, 15, 16, 18, 20 |
| 3 | 15 / 20 | 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 16, 17, 19, 20 |

Trong lần chạy chính thức (5 lần lặp, sau khi các folder khác đã chạy) lỗi xuất hiện 1/5 lần. Tần suất thay đổi theo điều kiện chạy.

Liên quan tới issue #33 (`[BUG-33]`, mỗi lần sai bộ đếm tăng 2, khóa sau lần sai thứ 2): khi gửi tuần tự, tài khoản bị khóa còn sớm hơn đặc tả; khi gửi đồng thời thì có lúc không khóa. Đây là hiện tượng khác, chỉ xuất hiện khi các request sai chồng thời gian lên nhau. Nguyên nhân chưa được xác định (kiểm thử hộp đen).

## Mức độ nghiêm trọng

**Major / Cao.** Cơ chế khóa là biện pháp chống dò mật khẩu của FR-02. Kẻ tấn công gửi các lần thử song song có thể thử nhiều mật khẩu hơn giới hạn mà tài khoản không bị khóa.

## Test phát hiện

TC-LOGIN-116 (test do sinh viên bổ sung, `TC-LOGIN-SV-03`). Assertion fail: `[TL]` B3 "Bị từ chối, không cấp `token`", thực tế `200` có token.

## Bằng chứng

- Khảo sát 60 lần lặp: [`reports/api1_race_khao_sat.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_race_khao_sat.md).
- Lần chạy chính thức ngày 07/12/2026: [`reports/api1_tong_hop.md`](https://github.com/d1nhnguyen/HW06_23120031/blob/main/reports/api1_tong_hop.md), mục "Test chạy lặp"; báo cáo Newman `reports/api1_race.html`.
- Ảnh báo cáo Newman HTML của lần chạy chính thức, test tiêu biểu TC-LOGIN-116 (`reports/api1_race.html`): request, mã trạng thái, body và assertion fail.

  ![BUG-78 · TC-LOGIN-116 · reports/api1_race.html](../../evidence/bugs/23120031_BUG-78_bang_chung_20261208.png)
