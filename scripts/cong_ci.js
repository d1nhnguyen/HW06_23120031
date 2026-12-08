#!/usr/bin/env node
// Cổng CI: đọc kết quả JSON của Newman (cùng logic phân loại với scripts/tong_hop.js, ở scripts/ket_qua.js)
// và so với postman/data/known_bugs.json.
//
//   Thoát mã 1 (pipeline đỏ) khi:
//     - có test Failed hoặc Blocked không nằm trong known_bugs.json;
//     - một file kết quả không tồn tại;
//     - một test có trong lần chạy chính thức của cùng folder (reports/<cùng tên file>) nhưng không chạy ở CI.
//   Chỉ cảnh báo (không làm đỏ):
//     - test nằm trong known_bugs.json nhưng nay Passed hoặc Passed, có đề xuất (bug có thể đã được sửa);
//     - test nằm trong known_bugs.json nhưng nay Blocked (lỗi đã biết, nhưng tiền điều kiện cũng hỏng).
//   Thông tin thêm: test có trạng thái khác lần chạy chính thức của cùng folder.
// Không sửa collection, không bỏ qua assertion: mọi assertion vẫn chạy và được tính như ở máy.
//
//   node scripts/cong_ci.js [--known postman/data/known_bugs.json] [--out reports/ci/cong_ci.md] <reports/ci/*.json>...
const fs = require('fs');
const path = require('path');
const { docKetQua } = require('./ket_qua');

const args = process.argv.slice(2);
const opt = { known: 'postman/data/known_bugs.json', files: [] };
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--known') opt.known = args[++i];
  else if (args[i] === '--out') opt.out = args[++i];
  else opt.files.push(args[i]);
}
if (!opt.files.length) {
  console.error('Cách dùng: node scripts/cong_ci.js [--known <known_bugs.json>] [--out <file .md>] <kết quả JSON của Newman>...');
  process.exit(2);
}

const known = JSON.parse(fs.readFileSync(opt.known, 'utf8')).tests;
const REPO = 'https://github.com/d1nhnguyen/eshop-sut/issues/';
const issues = (tc) => (known[tc] || []).map((n) => `[#${n}](${REPO}${n})`).join(', ');
const BAD = ['Failed', 'Blocked'];
const OK = ['Passed', 'Passed, có đề xuất'];

const out = [];
const red = [];

// Kết quả CI theo từng file, và lần chạy chính thức của cùng folder để đối chiếu
const perFile = opt.files.map((file) => {
  const ci = docKetQua([file], { log: () => {} });
  const offFile = path.join('reports', path.basename(file));
  const off = path.resolve(offFile) !== path.resolve(file) && fs.existsSync(offFile) ? docKetQua([offFile], { log: () => {} }) : null;
  return { file, offFile: off ? offFile : null, ci, off };
});

const missingFiles = perFile.filter((f) => f.ci.missing.length).map((f) => f.file);
missingFiles.forEach((f) => red.push(`không có file kết quả \`${f}\``));

const rows = [];
const moi = []; // Failed/Blocked không nằm trong danh sách
const khongChay = []; // có ở lần chạy chính thức, không chạy ở CI
const daSua = []; // trong danh sách, nay Passed
const blockedBiet = []; // trong danh sách, nay Blocked
const khac = []; // trạng thái khác lần chạy chính thức
const daBiet = new Map(); // số issue → [test]

for (const { file, offFile, ci, off } of perFile) {
  const tcs = [...ci.status.keys()].sort();
  const count = (pred) => tcs.filter(pred).length;
  const st = (tc) => ci.status.get(tc).overall;
  rows.push(
    `| \`${path.basename(file)}\` | ${tcs.length} | ${count((t) => st(t) === 'Passed')} | ${count((t) => st(t) === 'Passed, có đề xuất')} | ` +
      `${count((t) => st(t) === 'Failed' && known[t])} | ${count((t) => st(t) === 'Failed' && !known[t])} | ${count((t) => st(t) === 'Blocked')} |`
  );
  if (!tcs.length && !ci.missing.length) red.push(`\`${file}\` không có test nào chạy`);
  for (const tc of tcs) {
    const s = st(tc);
    if (BAD.includes(s) && !known[tc]) moi.push({ tc, s, file, list: ci.tests.get(tc) });
    if (BAD.includes(s) && known[tc]) known[tc].forEach((n) => daBiet.set(n, [...(daBiet.get(n) || []), tc]));
    if (OK.includes(s) && known[tc]) daSua.push({ tc, s });
    if (s === 'Blocked' && known[tc]) blockedBiet.push(tc);
    if (off && off.status.has(tc) && off.status.get(tc).overall !== s) khac.push({ tc, ci: s, off: off.status.get(tc).overall, file: offFile });
  }
  if (off) for (const tc of off.status.keys()) if (!ci.status.has(tc)) khongChay.push({ tc, file: offFile });
}
moi.forEach((m) => red.push(`${m.tc} ${m.s}, không có trong \`${opt.known}\``));
khongChay.forEach((k) => red.push(`${k.tc} có trong \`${k.file}\` nhưng không chạy ở CI`));

const pass = red.length === 0;
out.push('# Cổng CI: so với known_bugs.json', '');
out.push(pass ? '**Kết quả: ĐẠT.** Mọi test Failed hoặc Blocked đều là lỗi đã có issue.' : `**Kết quả: KHÔNG ĐẠT** (${red.length} lý do).`, '');
out.push(`Danh sách lỗi đã biết: \`${opt.known}\` (${Object.keys(known).length} test).`, '');
out.push('| File | Số test | Passed | Passed, có đề xuất | Failed đã biết | Failed mới | Blocked |', '| --- | --- | --- | --- | --- | --- | --- |', ...rows, '');

if (!pass) {
  out.push('## Lý do không đạt', '', ...red.map((r) => `- ${r}`), '');
  for (const m of moi) {
    out.push(`### ${m.tc} (${m.s}, \`${path.basename(m.file)}\`)`, '');
    for (const list of m.list.values())
      for (const a of list.filter((x) => x.failed && ['SETUP', 'TL', 'CC'].includes(x.level)))
        out.push(`- ${a.buoc} [${a.level}] ${a.text.slice(0, 150)}: \`${a.step.request}\` → mã ${a.step.code}; ${String(a.message).slice(0, 200)}`);
    out.push('');
  }
}

out.push('## Cảnh báo: test trong danh sách nhưng nay Passed', '');
out.push(daSua.length ? daSua.map((d) => `- ${d.tc}: ${d.s} (issue ${issues(d.tc)}). Kiểm tra bug đã được sửa chưa rồi sinh lại danh sách.`).join('\n') : 'Không có.', '');
if (blockedBiet.length) out.push('## Cảnh báo: test trong danh sách nhưng nay Blocked', '', ...blockedBiet.map((t) => `- ${t} (issue ${issues(t)})`), '');

out.push('## Khác với lần chạy chính thức', '');
out.push(
  khac.length
    ? ['| Test | Chính thức | CI | File chính thức |', '| --- | --- | --- | --- |', ...khac.map((k) => `| ${k.tc} | ${k.off} | ${k.ci} | \`${k.file}\` |`)].join('\n')
    : 'Không có test nào khác trạng thái so với file cùng tên trong `reports/`.',
  ''
);

out.push('## Test Failed đã biết, theo issue', '', '| Issue | Số test | Test |', '| --- | --- | --- |');
for (const [n, t] of [...daBiet.entries()].sort((a, b) => a[0] - b[0])) out.push(`| [#${n}](${REPO}${n}) | ${t.length} | ${t.join(', ')} |`);
out.push('');

const text = out.join('\n');
if (opt.out) {
  fs.mkdirSync(path.dirname(opt.out), { recursive: true });
  fs.writeFileSync(opt.out, text + '\n');
}
console.log(text.split('\n## Test Failed đã biết')[0]);
process.exit(pass ? 0 : 1);
