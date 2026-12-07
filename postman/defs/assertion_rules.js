// Luật đổi một dòng "Expected Result" của CSV thành một phép kiểm trong postman/lib/checks.js.
// Dòng nào không khớp luật nào thì build_collection.js dừng với lỗi: không có assertion nào
// bị bỏ sót âm thầm. Luật được thử theo thứ tự, luật khớp đầu tiên được dùng.
// `text` là dòng Expected Result đã bỏ nhãn mức ở đầu.

function ticks(s) {
  return [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

module.exports = [
  // "Không đăng nhập được: mã không thuộc 2xx và body không có `token`"
  { re: /^Không đăng nhập được: mã không thuộc 2xx và body không có `token`/, make: () => ({ k: 'rejected' }) },
  // "Mã `200` và có `token`"
  { re: /^Mã `200` và có `token`/, make: () => ({ k: 'status_200_token' }) },
  // "Mã thuộc tập `{400, 413, 401}`"
  {
    re: /^Mã thuộc tập `\{([\d, ]+)\}`/,
    make: (m) => ({ k: 'status_in', a: m[1].split(',').map((x) => Number(x.trim())) }),
  },
  // "Mã thuộc 4xx: không `2xx`, không `5xx`"
  { re: /^Mã thuộc 4xx: không `2xx`, không `5xx`/, make: () => ({ k: 'status_4xx' }) },
  // "Mã không phải `500`"
  { re: /^Mã không phải `500`/, make: () => ({ k: 'status_not_500' }) },
  // "Mã đúng `401`, không phải `400`" / "… hay `413`"
  { re: /^Mã đúng `(\d{3})`, không phải /, make: (m) => ({ k: 'status_eq', a: Number(m[1]) }) },
  // "Mã `401` (L-03)"
  { re: /^Mã `(\d{3})`(?: \(|$)/, make: (m) => ({ k: 'status_eq', a: Number(m[1]) }) },
  // "Body không có `token`"
  { re: /^Body không có `token`/, make: () => ({ k: 'no_token' }) },
  // "Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace"
  {
    re: /^Body là JSON object có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace/,
    make: () => ({ k: 'error_body' }),
  },
  // "`token` là chuỗi JWT gồm ba phần ngăn bởi dấu chấm"
  { re: /^`token` là chuỗi JWT gồm ba phần/, make: () => ({ k: 'jwt_token' }) },
  // "Có object `user`"
  { re: /^Có object `user`/, make: () => ({ k: 'user_object' }) },
  // "`user` có đủ `id`, `name`, `email`, `role`"
  {
    re: /^`user` có đủ (.+?)(?: \(|$)/,
    make: (m) => ({ k: 'user_has', a: ticks(m[1]) }),
  },
  // "`user` không có `password`"
  {
    re: /^`user` không có (.+?)(?: \(|$)/,
    make: (m) => ({ k: 'user_lacks', a: ticks(m[1]) }),
  },
  // "`user.email` = `test@eshop.com` và `user.role` = `"user"`"
  {
    re: /^`user\.email` = `([^`]+)` và `user\.role` = `"([^`"]+)"`/,
    make: (m) => ({ k: 'user_email_role', a: { email: m[1], role: m[2] } }),
  },
  // "`user.email` bằng email của R khi so sánh không phân biệt hoa/thường"
  { re: /^`user\.email` bằng email của R khi so sánh không phân biệt hoa\/thường/, make: () => ({ k: 'user_email_ci_R' }) },
  // "`user.email` bằng email của R, không có khoảng trắng"
  { re: /^`user\.email` bằng email của R, không có khoảng trắng/, make: () => ({ k: 'user_email_eq_R' }) },
];
