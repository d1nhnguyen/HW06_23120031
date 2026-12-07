// Luật đổi một dòng "Expected Result" của CSV thành một phép kiểm trong postman/lib/checks.js.
// Dòng nào không khớp luật nào thì build_collection.js dừng với lỗi: không có assertion nào
// bị bỏ sót âm thầm. Luật được thử theo thứ tự, luật khớp đầu tiên được dùng.
// `text` là dòng Expected Result đã bỏ phần bước và nhãn mức ở đầu.
//
// Kết quả của `make`:
//   k, a      tên phép kiểm và tham số
//   alias     tên response đã lưu ("A"); script build đổi thành mã bước theo cột Procedure
//   once      dòng ghi nhiều bước nhưng chỉ kiểm một lần, ở bước cuối được liệt kê
//   register  phép kiểm thay thế khi bước là đăng ký tài khoản (response đăng ký không có token)

function ticks(s) {
  return [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}
const codes = (s) => s.split(',').map((x) => Number(x.trim()));

module.exports = [
  // ---- Trạng thái kèm điều kiện về token / id ----
  { re: /^Không đăng nhập được: mã không thuộc 2xx và body không có `token`/, make: () => ({ k: 'rejected' }) },
  { re: /^Mã `200` và có `token`/, make: () => ({ k: 'status_200_token' }) },
  // "`200`, nhận `tokenTruocKhoa`": dòng ghi chung cho bước đăng ký và bước đăng nhập
  { re: /^`200`, nhận `tokenTruocKhoa`/, make: () => ({ k: 'status_200_token', register: { k: 'status_eq', a: 200 } }) },
  { re: /^`200`, có `id`/, make: () => ({ k: 'status_200_id' }) },
  { re: /^`200`, có `token`, `user\.email` là `<(\w)>`/, make: (m) => ({ k: 'login_ok_as', a: m[1] }) },
  // "`200`, có `token` của R": token phải thuộc đúng tài khoản đó, kiểm qua `user.email`
  { re: /^`200`, có `token` của (\w)\b/, make: (m) => ({ k: 'login_ok_as', a: m[1] }) },
  { re: /^`200`; có `token` là chuỗi và `user` là object/, make: () => ({ k: 'status_200_token_user' }) },
  { re: /^`200`, có `token`/, make: () => ({ k: 'status_200_token' }) },
  { re: /^`(\d{3})`, không có (?:`token`|token)/, make: (m) => ({ k: 'status_no_token', a: Number(m[1]) }) },
  { re: /^`A` và `B` cùng mã `(\d{3})`/, make: (m) => ({ k: 'status_eq', a: Number(m[1]) }) },
  { re: /^`A` và `B` cùng mã trạng thái/, make: () => ({ k: 'same_status_as', alias: 'A' }) },
  // "`401` (L-03)", "`400`: body thiếu …", "`401` (không phải mã khóa): …"
  { re: /^`(\d{3})`(?=$| \(|:)/, make: (m) => ({ k: 'status_eq', a: Number(m[1]) }) },

  // ---- Bị từ chối ----
  { re: /^[Bb]ị từ chối \((`\d{3}`(?: hoặc `\d{3}`)+)\)/, make: (m) => ({ k: 'status_in', a: ticks(m[1]).map(Number) }) },
  { re: /^Cả 3 request đều bị từ chối/, make: () => ({ k: 'conc_all_rejected' }) },
  { re: /^Cả 3 lần bị từ chối/, make: () => ({ k: 'rejected' }) },
  { re: /^[Bb]ị từ chối/, make: () => ({ k: 'rejected' }) },
  { re: /^không có token/, make: () => ({ k: 'no_token' }) },
  { re: /^Body không có `token`/, make: () => ({ k: 'no_token' }) },

  // ---- Mã trạng thái ----
  { re: /^[Mm]ã thuộc tập `\{([\d, ]+)\}`/, make: (m) => ({ k: 'status_in', a: codes(m[1]) }) },
  { re: /^[Mm]ã thuộc `\{([\d, ]+)\}`/, make: (m) => ({ k: 'status_in', a: codes(m[1]) }) },
  { re: /^Mã thuộc 4xx: không `2xx`, không `5xx`/, make: () => ({ k: 'status_4xx' }) },
  { re: /^Mã thuộc 2xx, không phải `401` hay `403`/, make: () => ({ k: 'status_2xx' }) },
  // "Mã không phải `500`; body không chứa `SQLITE_`, …, `.js:` hay dòng bắt đầu bằng `at `"
  {
    re: /^[Mm]ã không phải `500`; body không chứa (.+?)(?: \(C-09\))?$/,
    make: (m) => ({ k: 'not500_no_leak', a: ticks(m[1]) }),
  },
  { re: /^[Mm]ã không phải `500`; không lộ stack trace/, make: () => ({ k: 'not500_no_stack' }) },
  { re: /^[Mm]ã không phải `500`/, make: () => ({ k: 'status_not_500' }) },
  { re: /^Mã đúng `(\d{3})`, không phải /, make: (m) => ({ k: 'status_eq', a: Number(m[1]) }) },
  {
    re: /^Mã `(\d{3})`; body là JSON object có `message` hoặc `error` không rỗng, không lộ stack trace/,
    make: (m) => ({ k: 'status_eq_error_body', a: Number(m[1]) }),
  },
  // "Mã `401` (L-03)", "Mã `401`: đây là một mật khẩu sai", "Mã `401` ở cả bốn lần"
  { re: /^Mã `(\d{3})`/, make: (m) => ({ k: 'status_eq', a: Number(m[1]) }) },

  // ---- Body lỗi, schema, header ----
  {
    re: /^Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace/,
    make: () => ({ k: 'error_body' }),
  },
  { re: /^Body là JSON object và validate được với schema `(\w+)`/, make: (m) => ({ k: 'schema', a: m[1] }) },
  { re: /^Body validate được với schema `(\w+)` bằng Ajv/, make: (m) => ({ k: 'schema', a: m[1] }) },
  { re: /^Header `Content-Type` của response bắt đầu bằng `application\/json`/, make: () => ({ k: 'resp_ct_json' }) },
  {
    re: /^Response là JSON: header `Content-Type` bắt đầu bằng `application\/json` và body phân giải được/,
    make: () => ({ k: 'resp_is_json' }),
  },
  { re: /^Response không chứa header `([^`]+)`/, make: (m) => ({ k: 'no_resp_header', a: m[1] }) },
  {
    re: /^Request thực gửi đi .*có header `Content-Type: application\/json` và không có body/,
    make: () => ({ k: 'sent_ct_json_no_body' }),
  },
  { re: /^Request thực gửi đi .*không có header `Content-Type`/, make: () => ({ k: 'sent_no_ct' }) },
  { re: /^Chuỗi `([^`]+)` không xuất hiện (?:ở bất kỳ đâu trong body|trong body lỗi)/, make: (m) => ({ k: 'body_not_contains', a: m[1] }) },
  { re: /^Không có khóa `(\w+)` ở bất kỳ cấp nào của body/, make: (m) => ({ k: 'no_key_deep', a: m[1] }) },
  { re: /^Chuỗi `message` \(hoặc `error`\) của `A` và `B` giống hệt nhau/, make: () => ({ k: 'same_message_as', alias: 'A' }) },
  { re: /^Chuỗi `message` \(hoặc `error`\) ở B\d+ giống hệt ở (B\d+)/, make: (m) => ({ k: 'same_message_as', a: m[1] }) },
  { re: /^`A` và `B` có cùng tập khóa ở body/, make: () => ({ k: 'same_keys_as', alias: 'A' }) },

  // ---- Token ----
  { re: /^`token` là chuỗi JWT gồm ba phần/, make: () => ({ k: 'jwt_token' }) },
  { re: /^Payload có `role` = `"(\w+)"`/, make: (m) => ({ k: 'jwt_role', a: m[1] }) },
  { re: /^Payload có `id` hoặc `userId`, bằng `id` nhận ở B1/, make: () => ({ k: 'jwt_id_eq_acct', a: 'R' }) },
  { re: /^Payload không có khóa `password`, không chứa chuỗi `([^`]+)`/, make: (m) => ({ k: 'jwt_no_password', a: m[1] }) },
  { re: /^Header có `alg` khác `none`/, make: () => ({ k: 'jwt_alg' }) },
  { re: /^Payload có `exp` là số, lớn hơn thời điểm hiện tại/, make: () => ({ k: 'jwt_exp' }) },
  { re: /^Phần chữ ký \(phần thứ ba\) không rỗng/, make: () => ({ k: 'jwt_sig' }) },

  // ---- Kết quả hai trường hợp ----
  {
    re: /^Kết quả thuộc đúng một trong hai trường hợp.*`user\.role` = `"user"` và `role` trong payload của token = `"user"`/,
    make: () => ({ k: 'either_role_user', once: true }),
  },
  {
    re: /^Kết quả thuộc đúng một trong hai trường hợp.*`200`, có `token` và `user\.email` là email của (\w)/,
    make: (m) => ({ k: 'either_email_acct', a: m[1], once: true }),
  },
  {
    re: /^Ở trường hợp \(b\): `user\.id` = `id(\w)` và `id`\/`userId` trong payload của token = `id\w`/,
    make: (m) => ({ k: 'caseb_id_acct', a: m[1], once: true }),
  },

  // ---- Object user ----
  { re: /^Có object `user`/, make: () => ({ k: 'user_object' }) },
  { re: /^`user` có đủ (.+?)(?: \(|$)/, make: (m) => ({ k: 'user_has', a: ticks(m[1]) }) },
  { re: /^`user` không có (.+?)(?: \(|$)/, make: (m) => ({ k: 'user_lacks', a: ticks(m[1]) }) },
  { re: /^Trong `user` không có giá trị dạng băm/, make: () => ({ k: 'user_no_hash' }) },
  {
    re: /^`user\.id` = `id(\w)`, `user\.email` = email của \w, `user\.role` = `"(\w+)"`/,
    make: (m) => ({ k: 'user_is_acct', a: { acct: m[1], role: m[2] } }),
  },
  {
    re: /^`user\.email` = `([^`]+)` và `user\.role` = `"([^`"]+)"`/,
    make: (m) => ({ k: 'user_email_role', a: { email: m[1], role: m[2] } }),
  },
  { re: /^`user\.role` = `"(\w+)"`/, make: (m) => ({ k: 'user_role', a: m[1] }) },
  { re: /^`user\.email` bằng email của R khi so sánh không phân biệt hoa\/thường/, make: () => ({ k: 'user_email_ci_R' }) },
  { re: /^`user\.email` bằng email của R, không có khoảng trắng/, make: () => ({ k: 'user_email_eq_R' }) },
  {
    re: /^Ghi ra console danh sách khóa của `user` ngoài (.+?);/,
    make: (m) => ({ k: 'info_user_extra_keys', a: ticks(m[1]) }),
  },
];
