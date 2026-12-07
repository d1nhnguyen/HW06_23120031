#!/usr/bin/env node
// Đọc kết quả JSON của Newman và xếp mỗi test vào một trong bốn trạng thái:
//   Blocked               có assertion [SETUP] fail (chưa dựng được tiền điều kiện)
//   Failed                có assertion [TL] hoặc [CC] fail
//   Passed, có đề xuất    chỉ assertion [SL] fail (không log thành bug)
//   Passed                không assertion nào fail
// Assertion [INFO] không ảnh hưởng trạng thái.
//
//   node scripts/tong_hop.js reports/api1_g1.json [reports/api1_g1_tong_hop.md]
const fs = require('fs');

const [, , input, output] = process.argv;
if (!input) {
  console.error('Cách dùng: node scripts/tong_hop.js <kết quả JSON của Newman> [file .md ghi ra]');
  process.exit(2);
}
const run = JSON.parse(fs.readFileSync(input, 'utf8')).run;
const NAME = /^(TC-[A-Z]+-\d+) (B\d+) \[(SETUP|TL|CC|SL|INFO)\] (.*)$/s;

function short(s, n) {
  s = String(s === undefined || s === null ? '' : s).replace(/[\r\n]+/g, ' ');
  return s.length > n ? s.slice(0, n) + `… (${s.length} ký tự)` : s;
}

function responseBody(res) {
  if (!res || !res.stream) return '';
  const d = res.stream.data || res.stream;
  return Buffer.from(d).toString('utf8');
}

const tests = new Map();
const unnamed = [];
// Reporter JSON ghi lặp một execution khi request có pm.sendRequest trong pre-request;
// mỗi request thực gửi đi chỉ được tính một lần.
const seen = new Set();
for (const ex of run.executions) {
  const key = ex.cursor ? `${ex.cursor.ref}|${ex.cursor.position}|${ex.cursor.httpRequestId}` : null;
  if (key && seen.has(key)) continue;
  if (key) seen.add(key);
  const req = ex.request || {};
  const res = ex.response;
  const step = {
    request: `${req.method || ''} ${req.url ? '/' + (req.url.path || []).join('/') : ''}`,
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
    if (!tests.has(tc)) tests.set(tc, []);
    tests.get(tc).push({ buoc, level, text, skipped: !!a.skipped, failed: !!a.error, message: a.error ? a.error.message : '', step });
  }
}

function classify(list) {
  const failed = (lv) => list.some((a) => a.failed && lv.includes(a.level));
  if (failed(['SETUP'])) return 'Blocked';
  if (failed(['TL', 'CC'])) return 'Failed';
  if (failed(['SL'])) return 'Passed, có đề xuất';
  if (list.some((a) => a.skipped)) return 'Blocked';
  return 'Passed';
}

const ORDER = ['Passed', 'Passed, có đề xuất', 'Failed', 'Blocked'];
const groups = Object.fromEntries(ORDER.map((s) => [s, []]));
for (const [tc, list] of [...tests.entries()].sort()) groups[classify(list)].push(tc);

const out = [];
out.push(`# Tổng hợp kết quả: ${input}`, '');
out.push('| Trạng thái | Số test | Test |', '| --- | --- | --- |');
for (const s of ORDER) out.push(`| ${s} | ${groups[s].length} | ${groups[s].map((t) => t.replace(/^TC-[A-Z]+-/, '')).join(', ')} |`);
out.push(`| **Tổng** | **${tests.size}** | |`, '');
const st = run.stats || {};
if (st.assertions) out.push(`Newman: ${st.requests.total} request (kể cả request phụ của pm.sendRequest), ${st.assertions.total} assertion, ${st.assertions.failed} fail.`, '');

function detail(title, states, levels) {
  const tcs = states.flatMap((s) => groups[s]).sort();
  if (!tcs.length) return;
  out.push(`## ${title}`, '');
  for (const tc of tcs) {
    const list = tests.get(tc);
    const bad = list.filter((a) => a.failed && levels.includes(a.level));
    const step = bad[0].step;
    out.push(`### ${tc}`, '');
    out.push(`- Request: \`${step.request}\`, body \`${short(step.requestBody, 200)}\``);
    out.push(`- Response thực: mã \`${step.code}\`${step.contentType ? `, \`${step.contentType}\`` : ''}, body \`${short(step.body, 300)}\`${step.error ? `, lỗi gửi: ${step.error}` : ''}`);
    for (const a of bad) out.push(`- Fail ${a.buoc} [${a.level}] ${a.text}: ${short(a.message, 200)}`);
    out.push('');
  }
}
detail('Failed: assertion [TL] hoặc [CC] không đạt', ['Failed'], ['TL', 'CC', 'SL']);
detail('Passed, có đề xuất: chỉ assertion [SL] không đạt', ['Passed, có đề xuất'], ['SL']);
detail('Blocked: [SETUP] không đạt', ['Blocked'], ['SETUP']);
if (unnamed.length) out.push('## Assertion không theo quy ước tên', '', ...[...new Set(unnamed)].map((n) => `- ${n}`), '');

const text = out.join('\n');
if (output) fs.writeFileSync(output, text + '\n');
console.log(text);
