#!/usr/bin/env node
// Đối chiếu các assertion [SETUP] về request thực gửi đi ("Request thực gửi đi …", "Body thực gửi đi …")
// với request mà Newman ghi lại trong file kết quả JSON, độc lập với script của request.
// Header Newman ghi kèm `"disabled": true` (header tự sinh đã tắt bằng disabledSystemHeaders) không được gửi đi.
// Kiểm thêm: mọi bản ghi request trong JSON đều có X-Student-Id.
// Giới hạn của reporter JSON: request phụ của pm.sendRequest không có bản ghi riêng. Reporter ghi đè bản ghi của
// request chứa pm.sendRequest bằng request phụ về sau cùng và lặp lại cùng bản ghi đó; script khử trùng theo cursor
// nên số bản ghi riêng ít hơn số request Newman đếm (run.stats.requests.total).
//
//   node scripts/kiem_request.js --csv testcases/api3_status.csv [--out reports/x.md] <file.json>...
// Thoát với mã 1 nếu có chỗ không khớp hoặc có câu chưa có cách đối chiếu.
const fs = require('fs');
const { parseCsv } = require('./csv');

const args = process.argv.slice(2);
const opt = { files: [] };
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--csv') opt.csv = args[++i];
  else if (args[i] === '--out') opt.out = args[++i];
  else opt.files.push(args[i]);
}
if (!opt.csv || !opt.files.length) {
  console.error('Cách dùng: node scripts/kiem_request.js --csv <CSV test case> [--out <file .md>] <kết quả JSON của Newman>...');
  process.exit(2);
}
const STUDENT_ID = '23120031';
const LEVELS = 'SETUP|TL|CC|SL|INFO';

// Câu cần đối chiếu: [SETUP] nói về request thực gửi đi, kèm body ở cột Data của test.
const wanted = [];
for (const r of parseCsv(fs.readFileSync(opt.csv, 'utf8'))) {
  const dataBody = {};
  for (const line of r['Data'].split('\n')) {
    let m;
    if ((m = line.match(/^Body(?: thô)?: `([^`]*)`/))) dataBody['*'] = m[1];
    else if ((m = line.match(/^Body của (B\d+): `([^`]*)`/))) dataBody[m[1]] = m[2];
  }
  for (const line of r['Expected Result'].split('\n')) {
    const m = line.trim().match(new RegExp(`^(B\\d+) (\\[(?:${LEVELS})\\] .+)$`));
    if (!m) continue;
    for (const seg of m[2].split(new RegExp(`; (?=\\[(?:${LEVELS})\\] )`))) {
      const s = seg.match(/^\[SETUP\] ((?:Request|Body) thực gửi đi .+)$/);
      if (s) wanted.push({ tc: r['TC ID'], step: m[1], text: s[1], body: dataBody[m[1]] !== undefined ? dataBody[m[1]] : dataBody['*'] });
    }
  }
}

function sent(ex) {
  const req = ex.request || {};
  const headers = (req.header || []).filter((h) => !h.disabled);
  const get = (k) => headers.filter((h) => h.key.toLowerCase() === k.toLowerCase());
  const raw = req.body && req.body.mode === 'raw' ? String(req.body.raw || '') : '';
  return { path: '/' + ((req.url && req.url.path) || []).join('/'), get, raw, hasBody: !!(req.body && req.body.mode && raw.length) };
}

// Mỗi câu → hàm trả về [đạt?, mô tả những gì log ghi]
function judge(w, s) {
  let m;
  const ct = s.get('Content-Type').map((h) => h.value);
  const auth = s.get('Authorization').map((h) => h.value);
  const desc = `đường dẫn ${s.path}; Content-Type: ${ct.length ? ct.join(' | ') : '(không có)'}; Authorization: ${auth.length ? auth.map((v) => (v === '' ? '(rỗng)' : v.slice(0, 16) + '…')).join(' | ') : '(không có)'}; body: ${s.hasBody ? JSON.stringify(s.raw.length > 60 ? s.raw.slice(0, 60) + '…' : s.raw) : '(không có)'}`;
  const t = w.text.replace(/ \(kiểm ở Postman Console\)$/, '').replace(/ \(hai dấu `\/` liền nhau\)$/, '');
  if ((m = t.match(/^Request thực gửi đi có đường dẫn chứa `([^`]+)` ngay trước mã đơn$/))) return [new RegExp(m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\d+(/|$)').test(s.path), desc];
  if ((m = t.match(/^Request thực gửi đi có đường dẫn `([^`]+)`$/))) return [s.path === m[1], desc];
  if (/^Request thực gửi đi có header `Authorization` với giá trị rỗng$/.test(t)) return [auth.length === 1 && auth[0] === '', desc];
  if (/^Request thực gửi đi không có header `Authorization`$/.test(t)) return [auth.length === 0, desc];
  if (/^Request thực gửi đi không có header `Content-Type`$/.test(t)) return [ct.length === 0, desc];
  if (/^Request thực gửi đi không có body và có header `Content-Type: application\/json`$/.test(t)) return [!s.hasBody && ct.length === 1 && ct[0] === 'application/json', desc];
  if ((m = t.match(/^Request thực gửi đi có header `Content-Type: ([^`]+)` và body(?: `([^`]*)`)? đúng nguyên văn cột Data$/))) {
    if (w.body === undefined) return [null, 'cột Data không có body để so'];
    return [ct.length === 1 && ct[0] === m[1] && s.raw === w.body, desc];
  }
  if ((m = t.match(/^Body thực gửi đi chứa hai lần chuỗi `([^`]+)`$/))) return [s.raw.split(m[1]).length - 1 === 2, desc];
  return [null, 'chưa có cách đối chiếu câu này với log'];
}

const rows = [];
let bad = 0;
const noId = [];
let total = 0;
let counted = 0;
for (const file of opt.files) {
  if (!fs.existsSync(file)) {
    console.error('kiem_request: không có file ' + file + ', bỏ qua');
    continue;
  }
  const run = JSON.parse(fs.readFileSync(file, 'utf8')).run;
  counted += (run.stats && run.stats.requests && run.stats.requests.total) || 0;
  const seen = new Set();
  for (const ex of run.executions) {
    const cur = ex.cursor || {};
    const key = `${cur.ref}|${cur.position}|${cur.iteration}|${cur.httpRequestId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!ex.request) continue;
    total++;
    const s = sent(ex);
    const id = s.get('X-Student-Id').map((h) => h.value);
    if (id.length !== 1 || id[0] !== STUDENT_ID) noId.push(`${file}: ${ex.request.method} ${s.path} (X-Student-Id: ${id.join(' | ') || 'không có'})`);
    for (const w of wanted) {
      const name = `${w.tc} ${w.step} [SETUP] ${w.text}`;
      const a = (ex.assertions || []).find((x) => x.assertion === name);
      if (!a) continue;
      const [ok, desc] = judge(w, s);
      const script = a.skipped ? 'Skipped' : a.error ? 'fail' : 'đạt';
      const verdict = ok === null ? 'Chưa đối chiếu được' : ok ? 'Khớp' : 'Không khớp';
      if (ok !== true) bad++;
      if (ok !== null && (ok ? 'đạt' : 'fail') !== script && script !== 'Skipped') bad++;
      rows.push({ tc: w.tc, step: w.step, text: w.text, file: `${file}#${cur.iteration || 0}`, verdict, script, desc });
    }
  }
}
const found = new Set(rows.map((r) => `${r.tc} ${r.step} ${r.text}`));
const missing = wanted.filter((w) => !found.has(`${w.tc} ${w.step} ${w.text}`));
bad += missing.length + noId.length;

const out = [];
out.push('# Đối chiếu request thực gửi đi với log của Newman', '', 'Nguồn: ' + opt.files.join(', '), '');
out.push(`Các assertion [SETUP] về request thực gửi đi được kiểm lại bằng request mà Newman ghi trong file JSON (header có cờ \`disabled\` không tính là đã gửi). Cột "Script" là kết quả của chính assertion đó trong lần chạy.`, '');
out.push('| Test | Bước | Nội dung | Lần chạy | Theo log | Script | Log ghi |', '| --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) out.push(`| ${r.tc} | ${r.step} | ${r.text.replace(/\|/g, '\\|')} | ${r.file} | ${r.verdict} | ${r.script} | ${r.desc.replace(/\|/g, '\\|')} |`);
out.push('');
if (missing.length) out.push('Không tìm thấy trong log (test chưa chạy?):', '', ...missing.map((w) => `- ${w.tc} ${w.step}: ${w.text}`), '');
out.push(`X-Student-Id: ${total - noId.length}/${total} bản ghi request riêng trong JSON có \`X-Student-Id: ${STUDENT_ID}\`. Newman đếm ${counted} request; ${counted - total} request không có bản ghi riêng: reporter JSON ghi đè bản ghi của request chứa \`pm.sendRequest\` bằng request phụ về sau cùng, nên với mỗi request như vậy log chỉ còn request phụ cuối cùng.`);
if (noId.length) out.push('', 'Request thiếu hoặc sai X-Student-Id:', '', ...noId.map((x) => '- ' + x));
out.push('');
const text = out.join('\n');
if (opt.out) fs.writeFileSync(opt.out, text);
console.log(`kiem_request: ${rows.length} assertion đối chiếu, ${rows.filter((r) => r.verdict === 'Khớp').length} khớp log; ${missing.length} không thấy trong log; X-Student-Id ${total - noId.length}/${total} bản ghi riêng (Newman đếm ${counted} request)` + (opt.out ? `; ghi ${opt.out}` : ''));
process.exit(bad ? 1 : 0);
