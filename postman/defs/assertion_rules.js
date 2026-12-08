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
//   at        (API-3) bước duy nhất được phép mang assertion này
//   dataBody  (API-3) script build điền body ở cột Data của bước vào tham số

function ticks(s) {
  return [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}
const codes = (s) => s.split(',').map((x) => Number(x.trim()));

// ---- API-2 Checkout ----
// Đặt trước các luật chung để câu của checkout không rơi vào luật của login (ví dụ "Bị từ chối…").
const num = (s) => Number(s);
const ref = (s) => (/^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s); // số viết thẳng hoặc tên biến (T, TA, TB, T2)

// Assertion nhất quán của checkout. Mọi biến thể đều phải khớp trọn mẫu này, nếu không build dừng.
const CONSISTENT = new RegExp(
  '^Kết quả thuộc đúng một trong hai trường hợp: ' +
    '\\(a\\) (B\\d+) trả mã 4xx( với body validate được với schema `Error`)?(?:,| và) danh sách (?:ở (B\\d+)|của (\\w)) không có đơn nào' +
    '(?: và giỏ ở (B\\d+) giống `(\\w+)`)?; ' +
    '\\(b\\) (B\\d+) trả mã 2xx(?:,| và) danh sách (?:ở (B\\d+)|của (\\w)) có đúng 1 đơn với `total_amount` = (\\w+)' +
    '( và `status` = `"pending"`)?' +
    '(, `shipping_address` bằng chuỗi đã gửi khi cắt khoảng trắng hai đầu ở cả hai phía,|, `shipping_address` bằng đúng chuỗi đã gửi \\(không bị cắt ngắn\\),| và `shipping_address` bằng đúng nguyên văn chuỗi đã gửi ở (B\\d+))?' +
    '(?:(?: và|,) giỏ ở (B\\d+)(?: và ở (B\\d+) đều)? trống)?' +
    '\\. Mọi kết quả khác là fail \\([^()]*\\)$'
);
function consistent(m, text) {
  const [, ckA, aErr, ordA, acctA, cartA, saved, ckB, ordB, acctB, total, status, addr, addrStep, empty1, empty2] = m;
  if (ckA !== ckB || ordA !== ordB || acctA !== acctB) throw new Error('assertion nhất quán: hai trường hợp nhắc tới bước khác nhau: ' + text);
  if (addrStep && addrStep !== ckA) throw new Error('assertion nhất quán: "chuỗi đã gửi" không ở bước checkout: ' + text);
  const a = { ck: ckA, orders: ordA || null, total: ref(total) };
  if (aErr) a.aErr = true;
  if (cartA) Object.assign(a, { cart: cartA, saved });
  if (status) a.status = 'pending';
  if (addr) a.addr = /cắt khoảng trắng/.test(addr) ? 'trim' : 'exact';
  a.empty = [empty1, empty2].filter(Boolean);
  return { k: 'ck_consistent', a, once: true };
}

const API2 = [
  { re: CONSISTENT, make: consistent },

  // Mã trạng thái
  { re: /^Mã thuộc 2xx(?=$| \()/, make: () => ({ k: 'status_2xx' }) },
  { re: /^Thành công như giỏ chuẩn \(`2xx`\)$/, make: () => ({ k: 'status_2xx' }) },
  { re: /^Thành công \(`2xx`\), có `(\w+)`$/, make: (m) => ({ k: 'status_2xx_var', a: m[1] }) },
  { re: /^Thành công \(`2xx`\)$/, make: () => ({ k: 'status_2xx' }) },
  { re: /^(?:Cả 5 lần không|Không) thanh toán được: mã không thuộc 2xx/, make: () => ({ k: 'not_2xx' }) },
  { re: /^Bị từ chối: mã không thuộc 2xx, không tạo đơn hàng/, make: () => ({ k: 'not_2xx' }) },
  { re: /^Bị từ chối, không trả thông tin đơn hàng/, make: () => ({ k: 'rejected_no_order_info', a: ['shipping_address', 'total_amount'] }) },
  {
    re: /^Đúng 1 request thành công \(`200`\/`201`\) và 2 request còn lại bị từ chối \(`400` giỏ trống\)/,
    make: () => ({ k: 'conc_one_ok', a: { ok: [200, 201], rejected: [400] } }),
  },

  // Dạng của body
  {
    re: /^Body là mảng JSON có ít nhất 2 phần tử, hai phần tử đầu có (.+)$/,
    make: (m) => ({ k: 'arr_first_have', a: { n: 2, keys: ticks(m[1]) } }),
  },
  {
    re: /^Body là mảng JSON có đúng 1 phần tử, `name` là tên của Q và `price` = (\d+)$/,
    make: (m) => ({ k: 'arr_one_q', a: num(m[1]) }),
  },
  { re: /^Body là mảng JSON, phần tử đầu có (.+)$/, make: (m) => ({ k: 'arr_first_have', a: { n: 1, keys: ticks(m[1]) } }) },
  { re: /^Body là mảng JSON và mỗi đơn có đủ (.+?) \(GUIDE L208\)$/, make: (m) => ({ k: 'arr_each_has', a: ticks(m[1]) }) },
  { re: /^Body là mảng JSON rỗng$/, make: () => ({ k: 'arr_empty' }) },
  { re: /^Body là mảng JSON$/, make: () => ({ k: 'is_array' }) },
  { re: /^Body có `orderId` hoặc `id` là số nguyên dương/, make: () => ({ k: 'order_id_in_body' }) },
  { re: /^Body có `(\w+)` là số nguyên dương khác `(\w+)`/, make: (m) => ({ k: 'order_id_differs', a: { now: m[1], other: m[2] } }) },
  { re: /^`price` của Q = (\d+)$/, make: (m) => ({ k: 'body_field_eq', a: { field: 'price', value: num(m[1]) } }) },
  { re: /^`P\.price` lớn hơn (\d+)$/, make: (m) => ({ k: 'p_price_gt', a: num(m[1]) }) },
  { re: /^Payload của `(\w+)` có `id` hoặc `userId`$/, make: () => ({ k: 'token_payload_has_any', a: ['id', 'userId'] }) },
  { re: /^Payload của `(\w+)` có `role`$/, make: () => ({ k: 'token_payload_has_any', a: ['role'] }) },

  // Giỏ hàng
  { re: /^Giỏ là mảng JSON có đúng (\d+) dòng$/, make: (m) => ({ k: 'arr_len', a: num(m[1]) }) },
  { re: /^Giỏ có đúng (\d+) dòng$/, make: (m) => ({ k: 'arr_len', a: num(m[1]) }) },
  { re: /^Giỏ là mảng JSON rỗng$/, make: () => ({ k: 'arr_empty' }) },
  {
    re: /^Giỏ là mảng JSON không rỗng, mỗi dòng có `id` trùng một sản phẩm ở B\d+ và `quantity` là số nguyên dương$/,
    make: () => ({ k: 'cart_lines_valid' }),
  },
  { re: /^Giỏ (?:vẫn )?trống: mảng rỗng/, make: () => ({ k: 'arr_empty' }) },
  { re: /^`GET \/api\/cart` trả mảng rỗng/, make: () => ({ k: 'arr_empty' }) },
  { re: /^Giỏ(?: của \w)? giống `(\w+)`/, make: (m) => ({ k: 'body_same_as_saved', a: m[1] }) },

  // Danh sách đơn
  { re: /^Danh sách(?: của \w)? không có đơn nào mang `total_amount` = (\w+)/, make: (m) => ({ k: 'orders_none_with', a: { field: 'total_amount', value: ref(m[1]) } }) },
  { re: /^Danh sách(?: của \w)? không có đơn nào mang `id` = (\d+)/, make: (m) => ({ k: 'orders_none_with', a: { field: 'id', value: num(m[1]) } }) },
  { re: /^Danh sách(?: của \w)? không có đơn nào(?=$| \()/, make: () => ({ k: 'orders_count', a: 0 }) },
  { re: /^Danh sách có đúng 1 đơn mới so với `(\w+)`/, make: (m) => ({ k: 'orders_new_count', a: { base: m[1], n: 1 } }) },
  {
    re: /^Danh sách vẫn có đúng 1 đơn, cùng `id` với đơn trong `(\w+)`/,
    make: (m) => ({ k: 'orders_same_as', a: { base: m[1], fields: ['id'] } }),
  },
  {
    re: /^Danh sách của \w vẫn có đúng 1 đơn, (.+) giống trong `(\w+)`/,
    make: (m) => ({ k: 'orders_same_as', a: { base: m[2], fields: ticks(m[1]) } }),
  },
  { re: /^`total_amount` và `status` của đơn đó giống trong `(\w+)`/, make: (m) => ({ k: 'orders_same_as', a: { base: m[1], fields: ['total_amount', 'status'] } }) },
  { re: /^Danh sách(?: của \w| `my-orders`)? có đúng (\d+) đơn(?: hàng duy nhất)?(?=$| \()/, make: (m) => ({ k: 'orders_count', a: num(m[1]) }) },
  {
    re: /^Đơn mới \(đơn có `id` không nằm trong `(\w+)`\) có `total_amount` = (\w+)/,
    make: (m) => ({ k: 'order_total', a: { sel: m[1], value: ref(m[2]) } }),
  },
  { re: /^Đơn cũ có (.+) giống trong `(\w+)`/, make: (m) => ({ k: 'old_orders_same', a: { base: m[2], fields: ticks(m[1]) } }) },
  // "đơn mới" ở các test có lưu `donTruoc`: đơn có `id` không nằm trong `donTruoc`
  { re: /^`total_amount` của đơn mới = (\w+)/, make: (m) => ({ k: 'order_total', a: { sel: 'donTruoc', value: ref(m[1]) } }) },
  { re: /^`status` của đơn mới = `"(\w+)"`/, make: (m) => ({ k: 'order_field', a: { sel: 'donTruoc', field: 'status', value: m[1] } }) },
  {
    re: /^`shipping_address` của đơn mới bằng đúng chuỗi đã gửi ở (B\d+)/,
    make: (m) => ({ k: 'order_addr_sent', a: { sel: 'donTruoc', step: m[1] } }),
  },
  { re: /^`total_amount` của đơn thuộc `\{([\d, ]+)\}`/, make: (m) => ({ k: 'order_total_in', a: codes(m[1]) }) },
  { re: /^`total_amount` của đơn = (\w+)/, make: (m) => ({ k: 'order_total', a: { value: ref(m[1]) } }) },
  { re: /^`status` của đơn = `"(\w+)"`/, make: (m) => ({ k: 'order_field', a: { field: 'status', value: m[1] } }) },
  { re: /^`shipping_address` của đơn bằng đúng chuỗi đã gửi ở (B\d+)/, make: (m) => ({ k: 'order_addr_sent', a: { step: m[1] } }) },
  { re: /^`id` của đơn bằng `orderId` \(hoặc `id`\) trong body của (B\d+)/, make: (m) => ({ k: 'order_id_eq_resp', a: m[1] }) },
  {
    re: /^Đơn đó có `total_amount` = (\w+), `status` = `"(\w+)"`/,
    make: (m) => ({ k: 'order_total_status', a: { value: ref(m[1]), status: m[2] } }),
  },
  {
    re: /^`my-orders` có đúng 2 đơn: đơn `(\w+)` giữ nguyên `status` = `"(\w+)"`, đơn `(\w+)` có `status` = `"(\w+)"`, `total_amount` = (\w+), `shipping_address` = `"([^`"]+)"`/,
    make: (m) => ({ k: 'two_orders', a: { old: { id: m[1], status: m[2] }, new: { id: m[3], status: m[4], total: ref(m[5]), addr: m[6] } } }),
  },
  { re: /^Không có đơn hàng nào thuộc `id(\w)` được tạo ra trong hệ thống/, make: (m) => ({ k: 'no_order_of_user', a: m[1] }) },

  // Request thực gửi đi
  { re: /^Request thực gửi đi có header `Authorization` với giá trị rỗng$/, make: () => ({ k: 'sent_auth_empty' }) },
  { re: /^Request thực gửi đi không có header `Authorization`$/, make: () => ({ k: 'sent_no_auth' }) },
];

// ---- API-3 Status ----
// Đặt trước các luật của API-2 và luật chung. `at`: bước duy nhất được phép mang assertion này
// (assertion đọc response của bước đó); `dataBody`: script build điền body ở cột Data của bước.
const STATUS_CONSISTENT = new RegExp(
  '^Kết quả thuộc đúng một trong hai trường hợp: ' +
    '\\(a\\) (B\\d+|request với `\\w+`|request đang kiểm) trả mã 4xx với body validate được với schema `Error` và `status` của đơn `(\\w+)`(?: ở (B\\d+))? = `"(\\w+)"`; ' +
    '\\(b\\) (B\\d+|request đó) trả mã `200` và `status` của đơn `(\\w+)`(?: ở (B\\d+))? = `"(\\w+)"`\\. Mọi kết quả khác là fail \\([^()]*\\)$'
);
const STATUS_DELETED = new RegExp(
  '^Kết quả thuộc đúng một trong hai trường hợp: ' +
    '\\(a\\) (B\\d+) trả mã `404` với body là JSON object có `message` hoặc `error` là chuỗi không rỗng và danh sách ở (B\\d+) không có đơn `(\\w+)`; ' +
    '\\(b\\) (B\\d+) trả mã `200` và đơn `(\\w+)` ở (B\\d+) có `status` = `"(\\w+)"`\\. Mọi kết quả khác là fail \\([^()]*\\)$'
);

const API3 = [
  {
    re: STATUS_CONSISTENT,
    make: (m, text) => {
      const [, putA, selA, readA, sA, putB, selB, readB, sB] = m;
      if ((putB !== 'request đó' && putB !== putA) || selA !== selB || readA !== readB) throw new Error('assertion nhất quán: hai trường hợp nhắc tới bước hoặc đơn khác nhau: ' + text);
      return { k: 'st_consistent', a: { put: putA, sel: selA, read: readA || null, a: sA, b: sB }, once: true };
    },
  },
  {
    re: STATUS_DELETED,
    make: (m, text) => {
      const [, putA, listA, selA, putB, selB, listB, sB] = m;
      if (putA !== putB || listA !== listB || selA !== selB) throw new Error('assertion nhất quán: hai trường hợp nhắc tới bước hoặc đơn khác nhau: ' + text);
      return { k: 'st_consistent_del', a: { put: putA, sel: selA, b: sB }, at: listA, once: true };
    },
  },

  // Các request đồng thời (TC-STATUS-103)
  { re: /^Đúng 1 request thành công \(`200`\) và request còn lại bị từ chối: mã không thuộc 2xx/, make: () => ({ k: 'conc2_one_200' }) },
  { re: /^Request bị từ chối trả `400`/, make: () => ({ k: 'conc2_rejected_400' }) },
  { re: /^Không request nào nhận mã `500`/, make: () => ({ k: 'conc_not_500' }) },
  {
    re: /^`status` của đơn `(\w+)` bằng giá trị `status` mà request trả `200` ở (B\d+) đã gửi/,
    make: (m) => ({ k: 'race_winner', a: { sel: m[1], conc: m[2] } }),
  },

  // Gửi lặp (TC-STATUS-082)
  { re: /^Không lần nào nhận mã `500`/, make: () => ({ k: 'rep_not_500' }) },
  { re: /^Ghi ra console số lần nhận từng mã, có `429` hay không; không tính pass\/fail$/, make: () => ({ k: 'info_rep_codes' }) },

  // Đơn đọc lại
  {
    re: /^`total_amount` của đơn `(\w+)` = (\w+) ở cả (B\d+) và (B\d+)/,
    make: (m) => ({ k: 'total_both', a: { sel: m[1], var: m[2], steps: [m[3], m[4]] }, at: m[4] }),
  },
  {
    re: /^`shipping_address` của đơn `(\w+)` ở (B\d+) bằng ở (B\d+)/,
    make: (m) => ({ k: 'addr_same_as', a: { sel: m[1], other: m[3] }, at: m[2] }),
  },
  { re: /^`status` của đơn `(\w+)` khác `"(\w+)"`/, make: (m) => ({ k: 'order_var_field_ne', a: { sel: m[1], field: 'status', value: m[2] } }) },
  { re: /^`status` của cả hai đơn = `"(\w+)"`/, make: (m) => ({ k: 'orders_all_field', a: { field: 'status', value: m[1] } }) },
  { re: /^`total_amount` của đơn `(\w+)` = `(\w+)`/, make: (m) => ({ k: 'order_var_total_var', a: { sel: m[1], var: m[2] } }) },
  {
    re: /^`(status|shipping_address)` của đơn `(\w+)` (?:vẫn )?= `"([^"`]*)"`(?=$| \()/,
    make: (m) => ({ k: 'order_var_field', a: { sel: m[2], field: m[1], value: m[3] } }),
  },
  { re: /^`shipping_address` của đơn = `"([^"`]*)"`(?=$| \()/, make: (m) => ({ k: 'order_field', a: { field: 'shipping_address', value: m[1] } }) },
  { re: /^Danh sách(?: của \w)? (?:vẫn )?có đơn `(\w+)`/, make: (m) => ({ k: 'orders_has_var', a: m[1] }) },
  {
    re: /^Đơn có `status` = `"(\w+)"`, `id` = `(\w+)`, `total_amount` = (\w+), `shipping_address` = `"([^"`]*)"`/,
    make: (m) => ({ k: 'detail_order', a: { status: m[1], id: m[2], total: m[3], addr: m[4] } }),
  },
  { re: /^Ghi ra console `user_id` của đơn \(nếu có\) và `(\w+)`; không tính pass\/fail$/, make: (m) => ({ k: 'info_user_id', a: m[1] }) },

  // Response của request đang kiểm
  { re: /^Không đổi được trạng thái: mã không thuộc 2xx(?=$| \()/, make: () => ({ k: 'not_2xx' }) },
  { re: /^Body là JSON object(?=$| \()/, make: () => ({ k: 'is_object' }) },
  {
    re: /^Body là JSON object và validate được với schema `Error`: có `message` hoặc `error` là chuỗi không rỗng, không chứa stack trace/,
    make: () => ({ k: 'schema_error_body' }),
  },
  { re: /^Không lộ lỗi nội bộ: mã không phải `500`; body không chứa (.+?)(?: \(C-09\))?$/, make: (m) => ({ k: 'not500_no_leak', a: ticks(m[1]) }) },
  { re: /^Không có khóa (`[^`]+`(?:, `[^`]+`)+) ở bất kỳ cấp nào của body/, make: (m) => ({ k: 'no_keys_deep', a: ticks(m[1]) }) },
  { re: /^Response không có header `([^`]+)`/, make: (m) => ({ k: 'no_resp_header', a: m[1] }) },
  { re: /^Body giống hệt `(\w+)`/, make: (m) => ({ k: 'body_same_text', a: m[1] }) },
  { re: /^Body không chứa chuỗi `([^`]+)`/, make: (m) => ({ k: 'body_not_contains', a: m[1] }) },
  { re: /^Ghi ra console mã nhận được; không tính pass\/fail$/, make: () => ({ k: 'info_code' }) },
  { re: /^Ghi ra console giá trị các header (.+); không tính pass\/fail$/, make: (m) => ({ k: 'info_headers', a: ticks(m[1]) }) },

  // Token
  { re: /^Payload của `(\w+)` có trường `role` = `"(\w+)"`$/, make: (m) => ({ k: 'token_role', a: { token: m[1], role: m[2] } }) },
  { re: /^`(token\w+)` khác `(token\w+)`$/, make: (m) => ({ k: 'tokens_differ', a: { a: m[1], b: m[2] } }) },

  // Request thực gửi đi
  { re: /^Request thực gửi đi có đường dẫn `([^`]+)`(?: \(hai dấu `\/` liền nhau\))?$/, make: (m) => ({ k: 'sent_path_eq', a: m[1] }) },
  { re: /^Request thực gửi đi có đường dẫn chứa `([^`]+)` ngay trước mã đơn$/, make: (m) => ({ k: 'sent_path_before_id', a: { str: m[1], sel: 'idDon' } }) },
  {
    re: /^Request thực gửi đi có header `Content-Type: ([^`]+)` và body(?: `([^`]*)`)? đúng nguyên văn cột Data(?: \(kiểm ở Postman Console\))?$/,
    make: (m) => ({ k: 'sent_ct_body_eq', a: { ct: m[1], body: m[2] === undefined ? null : m[2] }, dataBody: true }),
  },
  { re: /^Request thực gửi đi không có body và có header `Content-Type: application\/json`$/, make: () => ({ k: 'sent_ct_json_no_body' }) },
  { re: /^Body thực gửi đi chứa hai lần chuỗi `([^`]+)`$/, make: (m) => ({ k: 'sent_body_count', a: { str: m[1], n: 2 } }) },
];

module.exports = [
  ...API3,
  ...API2,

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
  { re: /^[Mm]ã `(\d{3})`/, make: (m) => ({ k: 'status_eq', a: Number(m[1]) }) },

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
