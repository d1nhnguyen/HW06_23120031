#!/usr/bin/env node
// Sinh postman/data/known_bugs.json: mỗi test Failed hoặc Blocked ở lần chạy chính thức của ba API
// → danh sách số issue trên d1nhnguyen/eshop-sut giải thích lỗi đó. Không gõ tay file JSON.
//
// Nguồn:
//   reports/api{1,2,3}_tong_hop.md   dòng "| Failed |" và "| Blocked |" (do scripts/tong_hop.js sinh)
//   bugs/00_danh_sach.md             mỗi phần "# Danh sách bug của API-n":
//       mục "## 1." cột "Test phát hiện" → số issue ở cột "Nháp · Issue"
//       mục "## 2." cột "Test của HW06 gặp lại" → số issue ở cột "Issue / nháp"
//   reports/api{2,3}_phan_tich.md    bảng nhóm hiện tượng, khi ô test ghi "H1", "H4"… thay cho danh sách test
//
// Cách đọc ô test: bỏ phần trong `…`; bỏ đoạn (ngăn bởi ";") mở đầu bằng "API-k:" của API khác;
// lấy số 3 chữ số, khoảng "015–018" và nhóm "Hn". Test không tìm được issue nào → dừng, không ghi file.
//
//   node scripts/sinh_known_bugs.js [--out postman/data/known_bugs.json]
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const rel = (p) => path.join(ROOT, p);
const args = process.argv.slice(2);
const OUT = args[0] === '--out' ? args[1] : 'postman/data/known_bugs.json';

const APIS = [
  { n: 1, prefix: 'TC-LOGIN', tongHop: 'reports/api1_tong_hop.md', phanTich: null },
  { n: 2, prefix: 'TC-CHECKOUT', tongHop: 'reports/api2_tong_hop.md', phanTich: 'reports/api2_phan_tich.md' },
  { n: 3, prefix: 'TC-STATUS', tongHop: 'reports/api3_tong_hop.md', phanTich: 'reports/api3_phan_tich.md' },
];
const DANH_SACH = 'bugs/00_danh_sach.md';

const pad = (x) => String(x).padStart(3, '0');

// Tách một dòng bảng markdown thành các ô (bỏ ô rỗng hai đầu)
function cells(line) {
  return line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
}

// Các bảng nằm dưới một tiêu đề "## " có tên bắt đầu bằng `heading` trong đoạn văn bản `text`
function tableUnder(text, heading) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => l.startsWith('## ' + heading));
  if (i < 0) throw new Error(`không thấy mục "## ${heading}"`);
  const rows = [];
  let header = null;
  for (let j = i + 1; j < lines.length && !lines[j].startsWith('## ') && !lines[j].startsWith('# '); j++) {
    if (!lines[j].startsWith('|')) {
      if (header && rows.length) break;
      continue;
    }
    if (/^\|\s*-+/.test(lines[j])) continue;
    if (!header) header = cells(lines[j]);
    else rows.push(Object.fromEntries(cells(lines[j]).map((c, k) => [header[k], c])));
  }
  return rows;
}

// Bảng nhóm hiện tượng của phan_tich: "H1" → [số test]
function groups(file) {
  const map = new Map();
  if (!file) return map;
  for (const line of fs.readFileSync(rel(file), 'utf8').split('\n')) {
    const m = line.match(/^\| (H\d+) \|/);
    if (!m) continue;
    const c = cells(line);
    map.set(m[1], (c[3].match(/\b\d{3}\b/g) || []).map(Number));
  }
  return map;
}

function testsInCell(cell, apiN, groupMap, where) {
  const found = new Set();
  for (let seg of cell.split(';')) {
    const other = seg.match(/^\s*API-(\d)\s*:/);
    if (other && Number(other[1]) !== apiN) continue;
    seg = seg.replace(/`[^`]*`/g, ' ');
    for (const [, a, b] of seg.matchAll(/\b(\d{3})\s*[–-]\s*(\d{3})\b/g)) {
      for (let x = Number(a); x <= Number(b); x++) found.add(x);
    }
    for (const [x] of seg.matchAll(/\b\d{3}\b/g)) found.add(Number(x));
    for (const [, h] of seg.matchAll(/\b(H\d+)\b/g)) {
      if (!groupMap.has(h)) throw new Error(`${where}: không thấy nhóm ${h} trong phan_tich`);
      groupMap.get(h).forEach((x) => found.add(x));
    }
  }
  return found;
}

const issuesIn = (s) => [...s.matchAll(/#(\d+)/g)].map((m) => Number(m[1]));

const danhSach = fs.readFileSync(rel(DANH_SACH), 'utf8');
const parts = danhSach.split(/^# Danh sách bug của /m).slice(1);
const known = {};
const missing = [];
const summary = [];

for (const api of APIS) {
  const part = parts.find((p) => p.startsWith(`API-${api.n} `));
  if (!part) throw new Error(`${DANH_SACH}: không thấy phần API-${api.n}`);
  const groupMap = groups(api.phanTich);

  // số test → tập số issue
  const map = new Map();
  const add = (tests, issues, where) => {
    if (!issues.length) throw new Error(`${where}: dòng có test nhưng không có số issue`);
    for (const t of tests) {
      if (!map.has(t)) map.set(t, new Set());
      issues.forEach((i) => map.get(t).add(i));
    }
  };
  for (const r of tableUnder(part, '1.')) {
    const where = `API-${api.n} mục 1, ${r['Mã']}`;
    add(testsInCell(r['Test phát hiện'], api.n, groupMap, where), issuesIn(r['Nháp · Issue'] || ''), where);
  }
  for (const r of tableUnder(part, '2.')) {
    const where = `API-${api.n} mục 2, ${r['Issue / nháp'] || r['Issue']}`;
    const tests = testsInCell(r['Test của HW06 gặp lại'], api.n, groupMap, where);
    if (tests.size) add(tests, issuesIn(r['Issue / nháp'] || r['Issue']), where);
  }

  // Test Failed hoặc Blocked của lần chạy chính thức
  const th = fs.readFileSync(rel(api.tongHop), 'utf8');
  const notPassed = [];
  for (const state of ['Failed', 'Blocked']) {
    const line = th.split('\n').find((l) => l.startsWith(`| ${state} |`));
    if (!line) throw new Error(`${api.tongHop}: không thấy dòng "| ${state} |"`);
    notPassed.push(...(cells(line)[2].match(/\b\d{3}\b/g) || []).map(Number));
  }
  let ok = 0;
  for (const t of notPassed) {
    const tc = `${api.prefix}-${pad(t)}`;
    if (!map.has(t)) {
      missing.push(tc);
      continue;
    }
    known[tc] = [...map.get(t)].sort((a, b) => a - b);
    ok++;
  }
  summary.push(`API-${api.n}: ${notPassed.length} test Failed/Blocked, ${ok} ánh xạ được tới issue`);
}

summary.forEach((s) => console.log(s));
if (missing.length) {
  console.error(`DỪNG: ${missing.length} test không tìm được issue trong ${DANH_SACH}: ${missing.join(', ')}`);
  process.exit(1);
}

const out = {
  _ghi_chu:
    'Sinh bởi scripts/sinh_known_bugs.js từ reports/api{1,2,3}_tong_hop.md (lần chạy chính thức), ' +
    'bugs/00_danh_sach.md và reports/api{2,3}_phan_tich.md. Không sửa tay. ' +
    'Mỗi khóa là một test Failed hoặc Blocked ở lần chạy chính thức; giá trị là số issue trên d1nhnguyen/eshop-sut.',
  repo_issue: 'd1nhnguyen/eshop-sut',
  tests: Object.fromEntries(Object.entries(known).sort(([a], [b]) => a.localeCompare(b))),
};
fs.writeFileSync(rel(OUT), JSON.stringify(out, null, 2) + '\n');
console.log(`Đã ghi ${OUT}: ${Object.keys(known).length} test`);
