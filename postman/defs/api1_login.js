// Định nghĩa hiện thực cho các test của API-1 mà CSV không tự mô tả đủ.
// Mọi thứ khác (tên test, các bước, body, assertion) lấy thẳng từ testcases/api1_login.csv.

const PASSWORD = 'Rieng123!';
const QUERY_R = '?email=<R:url>&password=Rieng123!';

module.exports = {
  csv: 'testcases/api1_login.csv',
  parent: 'API-1 Login',

  // ---- Test một bước, chạy data-driven bằng một request ----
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

  // ---- Test nhiều bước: mỗi test một folder, mỗi bước một request ----
  multi: {
    from: 'TC-LOGIN-041',
    to: 'TC-LOGIN-118',

    // Quy ước chung của các lượt G2 → G4 (testcases/raw/api1_login_G2_v1.md, mục quy ước).
    password: PASSWORD,
    wrongPassword: 'SaiMatKhau9!',
    email: 'sv23120031.<lượt>.<số test>.<tên>.<hậu tố>@example.com',

    // Folder chạy. Test được xếp vào folder đầu tiên có `match` trả về true.
    //   luot: g2, g3, g4 hoặc sv (lấy từ cột Mã tạm); slow: Remarks có ghi "Chậm".
    folders: [
      { name: 'API-1 SV Race', match: (t) => t.tc === 'TC-LOGIN-116' },
      { name: 'API-1 G2 Slow', match: (t) => t.luot === 'g2' && t.slow },
      { name: 'API-1 G2 State', match: (t) => t.luot === 'g2' },
      { name: 'API-1 G3 Security', match: (t) => t.luot === 'g3' },
      { name: 'API-1 G4 Schema-Error', match: (t) => t.luot === 'g4' },
      { name: 'API-1 SV Extend', match: (t) => t.luot === 'sv' },
    ],

    // Tài khoản của các test không theo quy ước chung.
    accounts: {
      'TC-LOGIN-114': { R: { email: 'sv23120031.sv01.<hậu tố>@example.com', password: PASSWORD } },
      'TC-LOGIN-115': {
        A: { email: 'sv23120031.sv02a.<hậu tố>@example.com', password: 'RiengA123!' },
        B: { email: 'sv23120031.sv02b.<hậu tố>@example.com', password: 'RiengB456!' },
      },
      'TC-LOGIN-116': { R: { email: 'sv23120031.sv03.<hậu tố>@example.com', password: PASSWORD } },
      'TC-LOGIN-117': { R: { email: 'sv23120031.sv04.<hậu tố>@example.com', password: PASSWORD } },
    },

    // Bước mà cột Procedure mô tả bằng lời. `body: 'data'` nghĩa là lấy body ở cột Data.
    //   ct          giá trị header Content-Type của request (null: không đặt)
    //   noBody      request không có body
    //   disableCT   tắt header Content-Type do Postman tự sinh (disabledSystemHeaders)
    //   query       query string gắn vào URL
    //   repeat      gửi bước này n lần, mỗi lần một request
    //   concurrent  n request gửi cùng lúc bằng pm.sendRequest, phát ngay sau response của bước trước
    steps: {
      'TC-LOGIN-099': { B2: { ct: 'application/json', noBody: true } },
      'TC-LOGIN-105': { B2: { ct: 'text/plain', body: 'data' } },
      'TC-LOGIN-106': { B2: { ct: 'application/x-www-form-urlencoded', body: 'email=<R:url>&password=Rieng123!' } },
      'TC-LOGIN-107': { B2: { ct: null, disableCT: true, body: 'data' } },
      'TC-LOGIN-108': { B2: { ct: 'application/json; charset=utf-8', body: 'data' } },
      'TC-LOGIN-109': { B2: { method: 'GET', ct: null, noBody: true, query: QUERY_R } },
      'TC-LOGIN-110': { B2: { method: 'PUT', body: 'data' } },
      'TC-LOGIN-113': { B2: { query: QUERY_R, body: '{}' } },
      'TC-LOGIN-116': { B2: { concurrent: 3, body: 'data' } },
      'TC-LOGIN-117': { B3: { repeat: 3, body: 'data' } },
    },
  },
};
