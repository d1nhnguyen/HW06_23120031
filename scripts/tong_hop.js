#!/usr/bin/env node
// Đọc một hay nhiều file kết quả JSON của Newman và xếp mỗi test vào một trong bốn trạng thái:
//   Blocked               có assertion [SETUP] fail (chưa dựng được tiền điều kiện)
//   Failed                có assertion [TL] hoặc [CC] fail
//   Passed, có đề xuất    chỉ assertion [SL] fail (không log thành bug)
//   Passed                không assertion nào fail
// Assertion [INFO] và assertion bị Skipped không ảnh hưởng trạng thái.
// Test chạy lặp nhiều lần (newman -n) được báo từng lần; trạng thái chung là trạng thái nặng nhất.
//
//   node scripts/tong_hop.js [--csv testcases/api1_login.csv] [--out reports/x.md] <file.json>...
const fs = require('fs');
const { parseCsv } = require('./csv');

const args = process.argv.slice(2);
const opt = { files: [] };
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--csv') opt.csv = args[++i];
  else if (args[i] === '--out') opt.out = args[++i];
  else opt.files.push(args[i]);
}
if (!opt.files.length) {
  console.error('Cách dùng: node scripts/tong_hop.js [--csv <CSV test case>] [--out <file .md>] <kết quả JSON của Newman>...');
  process.exit(2);
}

const NAME = /^(TC-[A-Z]+-\d+) (B\d+) \[(SETUP|TL|CC|SL|INFO)\] (.*)$/s;
const ORDER = ['Passed', 'Passed, có đề xuất', 'Failed', 'Blocked'];
const num = (tc) => tc.replace(/^TC-[A-Z]+-/, '');

function short(s, n) {
  s = String(s === undefined || s === null ? '' : s).replace(/[\r\n]+/g, ' ');
  return s.length > n ? s.slice(0, n) + `… (${s.length} ký tự)` : s;
}

function responseBody(res) {
  if (!res || !res.stream) return '';
  return Buffer.from(res.stream.data || res.stream).toString('utf8');
}

// tests: mã TC → Map(lần chạy → danh sách assertion)
const tests = new Map();
const unnamed = [];
const totals = { requests: 0, assertions: 0, failed: 0 };
for (const file of opt.files) {
  if (!fs.existsSync(file)) {
    console.error('tong_hop: không có file ' + file + ', bỏ qua');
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

function classify(list) {
  const failed = (lv) => list.some((a) => a.failed && lv.includes(a.level));
  if (failed(['SETUP'])) return 'Blocked';
  if (failed(['TL', 'CC'])) return 'Failed';
  if (failed(['SL'])) return 'Passed, có đề xuất';
  return 'Passed';
}

const status = new Map(); // mã TC → { overall, runs: [trạng thái từng lần] }
for (const [tc, runs] of tests) {
  const each = [...runs.values()].map(classify);
  const overall = ORDER[Math.max(...each.map((s) => ORDER.indexOf(s)))];
  status.set(tc, { overall, runs: each });
}
const allTc = [...status.keys()].sort();
const inState = (s, list) => list.filter((tc) => status.get(tc).overall === s);

const out = [];
out.push('# Tổng hợp kết quả chạy test', '', 'Nguồn: ' + opt.files.join(', '), '');

// Bảng theo lượt (cần CSV để biết test thuộc lượt nào và test nào chưa chạy)
let notRun = [];
if (opt.csv) {
  const rows = parseCsv(fs.readFileSync(opt.csv, 'utf8'));
  const luotOf = (r) => (r['Mã tạm'].match(/-(G\d|SV)-\d+$/) || [])[1] || '?';
  const luots = [...new Set(rows.map(luotOf))];
  out.push('| Lượt | Số test | Passed | Passed, có đề xuất | Failed | Blocked | Chưa chạy |', '| --- | --- | --- | --- | --- | --- | --- |');
  const sum = [0, 0, 0, 0, 0, 0];
  for (const l of luots) {
    const ids = rows.filter((r) => luotOf(r) === l).map((r) => r['TC ID']);
    const ran = ids.filter((tc) => status.has(tc));
    const miss = ids.filter((tc) => !status.has(tc));
    notRun.push(...miss);
    const c = ORDER.map((s) => inState(s, ran).length);
    const row = [ids.length, ...c, miss.length];
    row.forEach((v, i) => (sum[i] += v));
    out.push(`| ${l} | ${row.join(' | ')} |`);
  }
  out.push(`| **Tổng** | ${sum.map((v) => `**${v}**`).join(' | ')} |`, '');
}

out.push('| Trạng thái | Số test | Test |', '| --- | --- | --- |');
for (const s of ORDER) out.push(`| ${s} | ${inState(s, allTc).length} | ${inState(s, allTc).map(num).join(', ')} |`);
if (notRun.length) out.push(`| Chưa chạy | ${notRun.length} | ${notRun.map(num).join(', ')} |`);
out.push(`| **Tổng** | **${allTc.length + notRun.length}** | |`, '');
out.push(`Newman: ${totals.requests} request (kể cả request phụ của pm.sendRequest), ${totals.assertions} assertion, ${totals.failed} fail.`, '');

// Test chạy lặp
const repeated = allTc.filter((tc) => status.get(tc).runs.length > 1);
if (repeated.length) {
  out.push('## Test chạy lặp', '');
  for (const tc of repeated) {
    // Số lần không Passed và vị trí (file kết quả, lần lặp tính từ 1)
    const where = [];
    for (const [iter, list] of tests.get(tc)) {
      const st = classify(list);
      if (st === 'Passed') continue;
      const [file, n] = iter.split('#');
      where.push(`${file.replace(/^.*\//, '')} lần ${Number(n) + 1} (${st})`);
    }
    out.push(`### ${tc}`, '', `${where.length}/${tests.get(tc).size} lần chạy không ở trạng thái Passed${where.length ? ': ' + where.join('; ') : ''}.`, '');
    out.push('| Lần | Trạng thái | Mã nhận được theo bước | Assertion fail |', '| --- | --- | --- | --- |');
    let i = 0;
    for (const list of tests.get(tc).values()) {
      i++;
      const codes = [...new Map(list.map((a) => [a.step, a.step])).values()].map((s) => `${s.request} → ${s.code}`).join('; ');
      const bad = list.filter((a) => a.failed).map((a) => `${a.buoc} [${a.level}] ${short(a.text, 60)}: ${short(a.message, 90)}`);
      out.push(`| ${i} | ${classify(list)} | ${codes} | ${bad.join('<br>') || '—'} |`);
    }
    out.push('');
  }
}

// Gom assertion fail theo nội dung và mã thực nhận, để thấy nguyên nhân chung
function grouped(title, levels, states) {
  const groups = new Map();
  for (const tc of allTc) {
    if (!states.includes(status.get(tc).overall)) continue;
    for (const list of tests.get(tc).values())
      for (const a of list) {
        if (!a.failed || !levels.includes(a.level)) continue;
        const key = `[${a.level}] ${a.text.replace(/ \([^()]*\)$/, '').replace(/: .*$/, '')} → mã thực ${a.step.code}`;
        if (!groups.has(key)) groups.set(key, new Set());
        groups.get(key).add(num(tc));
      }
  }
  if (!groups.size) return;
  out.push(`## ${title}`, '', '| Assertion fail → mã thực nhận | Số test | Test |', '| --- | --- | --- |');
  for (const [k, v] of [...groups.entries()].sort((a, b) => b[1].size - a[1].size)) out.push(`| ${short(k, 170).replace(/\|/g, '\\|')} | ${v.size} | ${[...v].join(', ')} |`);
  out.push('');
}
grouped('Assertion [TL], [CC] fail, gom theo nội dung', ['TL', 'CC'], ['Failed']);
grouped('Assertion [SL] fail, gom theo nội dung', ['SL'], ['Failed', 'Passed, có đề xuất']);
grouped('Assertion [SETUP] fail, gom theo nội dung', ['SETUP'], ['Blocked']);

function detail(title, state, levels) {
  const tcs = inState(state, allTc);
  if (!tcs.length) return;
  out.push(`## ${title}`, '');
  for (const tc of tcs) {
    out.push(`### ${tc}`, '');
    let i = 0;
    for (const list of tests.get(tc).values()) {
      i++;
      const bad = list.filter((a) => a.failed && levels.includes(a.level));
      if (!bad.length) continue;
      if (tests.get(tc).size > 1) out.push(`Lần ${i}:`);
      for (const step of new Set(bad.map((a) => a.step))) {
        const bs = [...new Set(bad.filter((a) => a.step === step).map((a) => a.buoc))].join(', ');
        out.push(`- ${bs}: \`${step.request}\`, body \`${short(step.requestBody, 160)}\` → mã \`${step.code}\`${step.contentType ? `, \`${step.contentType}\`` : ''}, body \`${short(step.body, 260)}\`${step.error ? `, lỗi gửi: ${step.error}` : ''}`);
        for (const a of bad.filter((x) => x.step === step)) out.push(`  - Fail ${a.buoc} [${a.level}] ${short(a.text, 150)}: ${short(a.message, 220)}`);
      }
    }
    out.push('');
  }
}
detail('Failed: chi tiết từng test', 'Failed', ['TL', 'CC', 'SL']);
detail('Blocked: chi tiết từng test', 'Blocked', ['SETUP']);
detail('Passed, có đề xuất: chi tiết từng test', 'Passed, có đề xuất', ['SL']);
if (unnamed.length) out.push('## Assertion không theo quy ước tên', '', ...[...new Set(unnamed)].map((n) => `- ${n}`), '');

const text = out.join('\n');
if (opt.out) fs.writeFileSync(opt.out, text + '\n');
console.log(opt.out ? text.split('\n## ')[0] + `\n(Chi tiết: ${opt.out})` : text);
