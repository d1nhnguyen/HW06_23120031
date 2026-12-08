// Định nghĩa hiện thực cho các test của API-3 mà CSV không tự mô tả đủ.
// Mọi thứ khác (tên test, các bước, header, body, assertion) lấy thẳng từ testcases/api3_status.csv.

const PASSWORD = 'Rieng123!';

module.exports = {
  csv: 'testcases/api3_status.csv',
  parent: 'API-3 Status',
  password: PASSWORD,

  // Email tài khoản riêng theo cột Precondition: sv23120031.st.g1.03.r.<hậu tố>@example.com, sv23120031.st.sv01.r.<hậu tố>@example.com
  email: (luot, num, name) => `sv23120031.st.${luot === 'sv' ? 'sv' + num : luot + '.' + num}.${name.toLowerCase()}.<hậu tố>@example.com`,

  // Folder chạy, theo thứ tự chạy. Test được xếp vào folder đầu tiên có `match` trả về true.
  // Trong mỗi folder, test giữ thứ tự của CSV: TC-STATUS-064 cuối G2, TC-STATUS-082 cuối G3 (ghi chú của bản gộp).
  folders: [
    { name: 'API-3 SV Race', key: 'race', match: (t) => t.tc === 'TC-STATUS-103' },
    { name: 'API-3 G1 Domain', key: 'g1', match: (t) => t.luot === 'g1' },
    { name: 'API-3 G2 State', key: 'g2', match: (t) => t.luot === 'g2' },
    { name: 'API-3 G3 Security', key: 'g3', match: (t) => t.luot === 'g3' },
    { name: 'API-3 G4 Schema-Error', key: 'g4', match: (t) => t.luot === 'g4' },
    { name: 'API-3 SV Extend', key: 'sv', match: (t) => t.luot === 'sv' },
  ],

  // Assertion nhất quán gọi request đang kiểm bằng lời thay cho mã bước.
  alias: {
    'TC-STATUS-070': { 'request với `tokenAdmin1`': 'B11' },
    'TC-STATUS-080': { 'request đang kiểm': 'B10' },
  },
};
