// Định nghĩa hiện thực cho các test của API-2 mà CSV không tự mô tả đủ.
// Mọi thứ khác (tên test, các bước, header, body, assertion) lấy thẳng từ testcases/api2_checkout.csv.

const PASSWORD = 'Rieng123!';
const ADDR = '{"shipping_address": "123 Le Loi, TP.HCM"}';
const ADMIN_LOGIN = 'Đăng nhập admin: `POST /api/login` với `{"email": "admin@eshop.com", "password": "Admin123!"}`; lưu `token` là `tokenAdmin`.';

// Các dòng chuẩn dùng lại khi tách một bước viết gộp của test do sinh viên thêm thành từng request.
const reg = (acct, name) => `Đăng ký ${acct}: \`POST /api/register\` với \`{"name": "${name}", "email": "<${acct}>", "password": "${PASSWORD}"}\`.`;
const login = (acct, token) => `Đăng nhập ${acct}: \`POST /api/login\` với email và mật khẩu đúng của ${acct}; lưu \`token\` là \`${token}\`.`;
const PRODUCTS = '`GET /api/products`; lấy phần tử đầu làm P; đặt T = 2 × `P.price`.';
const addCart = (token, qty) => `\`POST /api/cart\` với header \`Authorization: Bearer <${token}>\`, body \`{"id": <P.id>, "name": "<P.name>", "price": <P.price>, "quantity": ${qty}}\`.`;
const getCart = (token) => `\`GET /api/cart\` với header \`Authorization: Bearer <${token}>\`.`;
const CART_1 = '[SETUP] Giỏ là mảng JSON có đúng 1 dòng';

module.exports = {
  csv: 'testcases/api2_checkout.csv',
  parent: 'API-2 Checkout',
  password: PASSWORD,

  // Email tài khoản riêng theo cột Precondition: sv23120031.ck.g1.02.r.<hậu tố>@example.com, sv23120031.ck.sv01.r.<hậu tố>@example.com
  email: (luot, num, name) => `sv23120031.ck.${luot === 'sv' ? 'sv' + num : luot + '.' + num}.${name.toLowerCase()}.<hậu tố>@example.com`,

  // Folder chạy. Test được xếp vào folder đầu tiên có `match` trả về true.
  folders: [
    { name: 'API-2 SV Race', match: (t) => t.tc === 'TC-CHECKOUT-095' },
    // 058 → 060 tạo sản phẩm riêng và để lại trong danh sách sản phẩm: chạy sau cùng (ghi chú audit).
    { name: 'API-2 G2 Product', match: (t) => ['TC-CHECKOUT-058', 'TC-CHECKOUT-059', 'TC-CHECKOUT-060'].includes(t.tc) },
    { name: 'API-2 G1 Domain', match: (t) => t.luot === 'g1' },
    { name: 'API-2 G2 State', match: (t) => t.luot === 'g2' },
    { name: 'API-2 G3 Security', match: (t) => t.luot === 'g3' },
    { name: 'API-2 G4 Schema-Error', match: (t) => t.luot === 'g4' },
    { name: 'API-2 SV Extend', match: (t) => t.luot === 'sv' },
  ],

  // Bước mà cột Procedure viết gộp hoặc viết bằng lời. Mỗi phần tử của mảng là một request.
  //   line        dòng viết theo cách ghi chuẩn của các lượt G1 → G4, script build đọc như một bước thường
  //   extra       assertion mà cột Procedure nêu bằng lời ("kiểm tra giỏ có 1 dòng") nhưng Expected Result không có dòng riêng
  //   only        chỉ nhận các assertion của bước có nội dung khớp biểu thức này (bước gộp nhiều request khác loại)
  //   body        body của request khi cột Data không ghi
  //   saveOrderId lưu `orderId` (hoặc `id`) trong response vào biến mang tên này
  //   set         đặt biến = hệ số × `P.price`
  //   concurrent  n request gửi cùng lúc bằng pm.sendRequest, phát ngay sau response của bước trước
  steps: {
    'TC-CHECKOUT-095': {
      B5: [{ line: getCart('tokenR'), extra: [CART_1] }],
      B6: { concurrent: 3, method: 'POST', path: '/api/checkout' },
    },
    'TC-CHECKOUT-096': {
      B1: [{ line: reg('R', 'SV CK SV02') }, { line: login('R', 'tokenR') }],
      B2: [{ line: PRODUCTS }, { line: addCart('tokenR', 2) }, { line: getCart('tokenR'), extra: [CART_1] }],
      B3: [{ line: ADMIN_LOGIN }, { line: '`DELETE /api/admin/users/<idR>` với header `Authorization: Bearer <tokenAdmin>`.' }],
      B5: [{ line: '`GET /api/admin/orders` với header `Authorization: Bearer <tokenAdmin>`.' }],
    },
    'TC-CHECKOUT-097': {
      B1: [
        { line: reg('R', 'SV CK SV03') },
        { line: login('R', 'tokenR') },
        { line: PRODUCTS, set: { T2: 2 } },
        { line: addCart('tokenR', 1) },
        // Cột Data không ghi body của lần checkout tạo đơn 1: dùng địa chỉ mặc định của các lượt.
        { line: '`POST /api/checkout` với header `Authorization: Bearer <tokenR>`, body `' + ADDR + '`.', saveOrderId: 'orderId1' },
      ],
      B2: [{ line: ADMIN_LOGIN }, { line: '`PUT /api/admin/orders/<orderId1>/status` với header `Authorization: Bearer <tokenAdmin>`, body ở cột Data.' }],
      B3: [{ line: addCart('tokenR', 2) }],
      B4: [{ line: 'Gửi `POST /api/checkout`, header `Content-Type: application/json`, header `Authorization` ở cột Data, body ở cột Data.', saveOrderId: 'orderId2' }],
      B5: [
        { line: '`GET /api/orders/my-orders` với header `Authorization: Bearer <tokenR>`.', only: /^(Mã thuộc 2xx|mã không phải|`my-orders`)/ },
        { line: getCart('tokenR'), only: /^(Mã thuộc 2xx|mã không phải|`GET \/api\/cart`)/ },
      ],
    },
    'TC-CHECKOUT-098': {
      B1: [{ line: reg('A', 'SV CK SV04 A') }, { line: reg('B', 'SV CK SV04 B') }, { line: login('A', 'tokenA') }, { line: login('B', 'tokenB') }],
      B2: [
        { line: PRODUCTS },
        { line: addCart('tokenA', 2) },
        { line: '`POST /api/checkout` với header `Authorization: Bearer <tokenA>`, body ở cột Data.', saveOrderId: 'orderIdA' },
      ],
      B3: [{ line: '`GET /api/orders/<orderIdA>`.' }],
      B4: [{ line: '`GET /api/orders/<orderIdA>` với header `Authorization: Bearer <tokenB>`.' }],
    },
    'TC-CHECKOUT-099': {
      B1: [{ line: reg('R', 'SV CK SV05') }, { line: login('R', 'tokenR') }, { line: PRODUCTS }, { line: addCart('tokenR', 2) }],
      B2: [{ line: 'Gửi `POST /api/checkout`, header `Content-Type: application/json`, header `Authorization` ở cột Data, body ở cột Data.' }],
      B3: [{ line: 'Gửi `POST /api/checkout`, header `Content-Type: application/json`, body ở cột Data, không có header `Authorization`.' }],
    },
  },
};
