// Đọc file kết quả JSON của Newman và xếp mỗi test vào một trong bốn trạng thái.
// Dùng chung cho scripts/tong_hop.js (bảng tổng hợp) và scripts/cong_ci.js (cổng CI),
// để hai nơi luôn phân loại test theo cùng một quy tắc:
//   Blocked               có assertion [SETUP] fail (chưa dựng được tiền điều kiện)
//   Failed                có assertion [TL] hoặc [CC] fail
//   Passed, có đề xuất    chỉ assertion [SL] fail (không log thành bug)
//   Passed                không assertion nào fail
// Assertion [INFO] và assertion bị Skipped không ảnh hưởng trạng thái.
// Test chạy lặp nhiều lần (newman -n) được giữ từng lần; trạng thái chung là trạng thái nặng nhất.
const fs = require('fs');

const NAME = /^(TC-[A-Z]+-\d+) (B\d+) \[(SETUP|TL|CC|SL|INFO)\] (.*)$/s;
const ORDER = ['Passed', 'Passed, có đề xuất', 'Failed', 'Blocked'];

function responseBody(res) {
  if (!res || !res.stream) return '';
  return Buffer.from(res.stream.data || res.stream).toString('utf8');
}

function classify(list) {
  const failed = (lv) => list.some((a) => a.failed && lv.includes(a.level));
  if (failed(['SETUP'])) return 'Blocked';
  if (failed(['TL', 'CC'])) return 'Failed';
  if (failed(['SL'])) return 'Passed, có đề xuất';
  return 'Passed';
}

// Trả về:
//   tests    mã TC → Map(lần chạy "<file>#<lần lặp>" → danh sách assertion)
//   status   mã TC → { overall, runs: [trạng thái từng lần] }
//   totals   tổng request, assertion, assertion fail theo thống kê của Newman
//   unnamed  tên assertion không theo quy ước
//   missing  file không tồn tại
function docKetQua(files, { log = console.error } = {}) {
  const tests = new Map();
  const unnamed = [];
  const missing = [];
  const totals = { requests: 0, assertions: 0, failed: 0 };
  for (const file of files) {
    if (!fs.existsSync(file)) {
      log('tong_hop: không có file ' + file + ', bỏ qua');
      missing.push(file);
      continue;
    }
    const run = JSON.parse(fs.readFileSync(file, 'utf8')).run;
    const st = run.stats || {};
    if (st.assertions) {
      totals.requests += st.requests.total;
      totals.assertions += st.assertions.total;
      totals.failed += st.assertions.failed;
    }
    // Reporter JSON ghi lặp một execution khi script của request có pm.sendRequest;
    // mỗi request thực gửi đi chỉ được tính một lần.
    const seen = new Set();
    for (const ex of run.executions) {
      const cur = ex.cursor || {};
      const key = `${cur.ref}|${cur.position}|${cur.iteration}|${cur.httpRequestId}`;
      if (ex.cursor && seen.has(key)) continue;
      seen.add(key);
      const req = ex.request || {};
      const res = ex.response;
      const step = {
        request: `${req.method || ''} /${req.url ? (req.url.path || []).join('/') : ''}`,
        requestBody: req.body && req.body.raw,
        code: res ? res.code : null,
        contentType: res && res.header ? (res.header.find((h) => /^content-type$/i.test(h.key)) || {}).value : undefined,
        body: responseBody(res),
        error: ex.requestError ? String(ex.requestError.message || ex.requestError) : '',
      };
      for (const a of ex.assertions || []) {
        const m = a.assertion.match(NAME);
        if (!m) {
          unnamed.push(a.assertion);
          continue;
        }
        const [, tc, buoc, level, text] = m;
        const iter = `${file}#${cur.iteration || 0}`;
        if (!tests.has(tc)) tests.set(tc, new Map());
        if (!tests.get(tc).has(iter)) tests.get(tc).set(iter, []);
        tests.get(tc).get(iter).push({ buoc, level, text, skipped: !!a.skipped, failed: !!a.error, message: a.error ? a.error.message : '', step });
      }
    }
  }

  const status = new Map();
  for (const [tc, runs] of tests) {
    const each = [...runs.values()].map(classify);
    const overall = ORDER[Math.max(...each.map((s) => ORDER.indexOf(s)))];
    status.set(tc, { overall, runs: each });
  }
  return { tests, status, totals, unnamed, missing };
}

module.exports = { NAME, ORDER, classify, docKetQua };
