// Định nghĩa hiện thực cho các test của API-1 mà CSV không tự mô tả đủ bằng JSON.
// Mọi thứ khác (tên test, body, bước đăng ký, assertion) lấy thẳng từ testcases/api1_login.csv.

const PASSWORD = 'Rieng123!';

module.exports = {
  csv: 'testcases/api1_login.csv',

  // Test một bước, chạy data-driven bằng một request.
  domain: {
    folder: 'API-1 G1 Domain',
    request: 'TC-LOGIN-001 → 040: POST /api/login (data-driven, mỗi dòng dữ liệu một test)',
    from: 'TC-LOGIN-001',
    to: 'TC-LOGIN-040',
    dataFile: 'postman/data/api1_login_domain.json',

    // Body của các test mà cột Data mô tả bằng lời (giá trị biên độ dài).
    // `<rep:X:N>` là chuỗi X lặp N lần; `len` là độ dài phải có sau khi dựng, script build kiểm lại.
    bodies: {
      'TC-LOGIN-021': {
        body: { email: '<rep:a:64>@<rep:b:63>.<rep:c:63>.<rep:d:57>.com', password: PASSWORD },
        len: { email: 254 },
      },
      'TC-LOGIN-022': {
        body: { email: '<rep:a:64>@<rep:b:63>.<rep:c:63>.<rep:d:58>.com', password: PASSWORD },
        len: { email: 255 },
      },
      'TC-LOGIN-023': {
        body: { email: '<rep:a:9990>@eshop.com', password: PASSWORD },
        len: { email: 10000 },
      },
      'TC-LOGIN-038': {
        body: { email: '<email của R>', password: '<rep:Aa1!:32>' },
        len: { password: 128 },
      },
      'TC-LOGIN-039': {
        body: { email: '<email của R>', password: '<rep:Aa1!:32>x' },
        len: { password: 129 },
      },
      'TC-LOGIN-040': {
        body: { email: '<email của R>', password: '<rep:Aa1!:2500>' },
        len: { password: 10000 },
      },
    },
  },
};
