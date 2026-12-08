#!/usr/bin/env node
// Sinh postman/collection.json và file dữ liệu từ CSV test case + file định nghĩa.
// Sửa test ở một chỗ (CSV, postman/defs/, postman/lib/) rồi chạy lại script này;
// không sửa tay postman/collection.json.
//
//   node scripts/build_collection.js
//
// Nguồn:
//   postman/defs/base_collection.json  khung collection: biến, pre-request X-Student-Id, folder smoke
//   postman/lib/checks.js              thư viện assertion, chép vào script cấp folder
//   postman/defs/assertion_rules.js    luật đổi dòng Expected Result thành phép kiểm
//   postman/defs/api1_login.js         phần CSV không tự mô tả được (API-1)
//   postman/defs/api2_checkout.js      phần CSV không tự mô tả được (API-2); phần dựng test nằm ở scripts/build_api2.js
//   postman/defs/api3_status.js        phần CSV không tự mô tả được (API-3); phần dựng test nằm ở scripts/build_api3.js
//   spec/openapi.yaml                  schema, trích qua scripts/build_schemas.js; ví dụ request/response của folder 00 Mock
//   scripts/build_mock.js              folder 00 Mock (mock server, monitor), đặt ngay sau 00 Smoke
const fs = require('fs');
const path = require('path');
const { build: buildSchemas } = require('./build_schemas');
const { parseCsv } = require('./csv');

const ROOT = path.join(__dirname, '..');
const rel = (p) => path.join(ROOT, p);
const RULES = require(rel('postman/defs/assertion_rules.js'));
const API1 = require(rel('postman/defs/api1_login.js'));
const API2 = require(rel('postman/defs/api2_checkout.js'));
const { build: buildApi2 } = require('./build_api2');
const API3 = require(rel('postman/defs/api3_status.js'));
const { build: buildApi3 } = require('./build_api3');
const { build: buildMock } = require('./build_mock');
const LEVELS = 'SETUP|TL|CC|SL|INFO';

function fail(msg) {
  console.error('build_collection: ' + msg);
  process.exit(1);
}

// Cùng cách thay chỗ giữ chỗ với lib.expand, dùng để kiểm dữ liệu ngay lúc build.
function expand(tpl, ctx) {
  return String(tpl)
    .replace(/<rep:([^:>]+):(\d+)>/g, (_, s, n) => s.repeat(Number(n)))
    .split('<hậu tố>')
    .join(ctx.sfx)
    .split('<email của R>')
    .join(ctx.R || '');
}

// Nội dung một assertion (đã bỏ bước và nhãn mức) → { k, a, alias, once, register }
function applyRules(tc, text) {
  for (const rule of RULES) {
    const hit = text.match(rule.re);
    if (hit) return rule.make(hit, text);
  }
  return fail(`${tc}: chưa có luật cho nội dung Expected Result: "${text}"`);
}

function script(lines) {
  return { type: 'text/javascript', exec: lines };
}

// ---- Folder data-driven cho các test một bước ----
function buildDomain(csvRows) {
  const d = API1.domain;
  const rows = csvRows.filter((r) => r['TC ID'] >= d.from && r['TC ID'] <= d.to);
  const sample = { sfx: '1700000000000', R: '' };
  const data = rows.map((r) => {
    const tc = r['TC ID'];

    // Bước đăng ký tài khoản riêng: lấy body từ cột Precondition.
    let register = null;
    const reg = r['Precondition'].match(/`POST \/api\/register` với `(\{.*?\})`/);
    if (reg) register = reg[1];
    else if (/\/api\/register/.test(r['Precondition'])) fail(`${tc}: Precondition nhắc tới đăng ký nhưng không đọc được body`);
    const ctx = { ...sample };
    if (register) {
      try {
        ctx.R = JSON.parse(expand(register, ctx)).email;
      } catch (e) {
        fail(`${tc}: body đăng ký không phải JSON hợp lệ: ${register}`);
      }
    }

    // Body đăng nhập: cột Data nếu là JSON, nếu không thì lấy từ file định nghĩa.
    let body;
    const override = d.bodies[tc];
    const lit = r['Data'].match(/^`(\{.*\})`$/s);
    if (override) body = JSON.stringify(override.body);
    else if (lit) body = lit[1];
    else fail(`${tc}: cột Data không phải JSON và không có định nghĩa trong postman/defs/api1_login.js`);
    let parsed;
    try {
      parsed = JSON.parse(expand(body, ctx));
    } catch (e) {
      fail(`${tc}: body đăng nhập không phải JSON hợp lệ sau khi dựng: ${body}`);
    }
    if (/<email của R>/.test(body) && !register) fail(`${tc}: body dùng email của R nhưng test không đăng ký R`);
    if (override && override.len) {
      for (const [k, n] of Object.entries(override.len)) {
        if (String(parsed[k]).length !== n) fail(`${tc}: ${k} dài ${String(parsed[k]).length}, cần ${n}`);
      }
    }

    const lines = r['Expected Result'].split('\n').filter((l) => l.trim() !== '');
    const checks = lines.map((l) => {
      const m = l.trim().match(new RegExp(`^\\[(${LEVELS})\\] (.+)$`));
      if (!m) fail(`${tc}: dòng Expected Result không bắt đầu bằng nhãn mức: "${l}"`);
      if (m[1] === 'SETUP') fail(`${tc}: test một bước không có dòng [SETUP] trong Expected Result`);
      const c = applyRules(tc, m[2]);
      const out = { name: `${tc} B1 [${m[1]}] ${m[2]}`, k: c.k };
      if (c.a !== undefined) out.a = c.a;
      return out;
    });
    return { tc, title: r['TC Title'], register, body, checks };
  });

  fs.mkdirSync(path.dirname(rel(d.dataFile)), { recursive: true });
  fs.writeFileSync(rel(d.dataFile), JSON.stringify(data, null, 2) + '\n');

  const folder = {
    name: d.folder,
    description:
      'Test một bước của API-1 (EP, BVA), sinh từ ' + API1.csv + '. Chạy với file dữ liệu ' + d.dataFile + ': mỗi dòng dữ liệu là một test.',
    item: [
      {
        name: d.request,
        event: [
          { listen: 'prerequest', script: script(['lib.domainPrepare(pm);']) },
          { listen: 'test', script: script(['lib.domainTest(pm);']) },
        ],
        request: {
          method: 'POST',
          header: [{ key: 'Content-Type', value: 'application/json' }],
          body: { mode: 'raw', raw: '{{loginBody}}' },
          url: { raw: '{{baseUrl}}/api/login', host: ['{{baseUrl}}'], path: ['api', 'login'] },
          description: 'Body lấy từ biến `loginBody` do pre-request dựng từ dòng dữ liệu của test đang chạy.',
        },
      },
    ],
  };
  return { folder, count: data.length, assertions: data.reduce((n, t) => n + t.checks.length, 0) };
}

// ---- Test nhiều bước ----

// Cột Data: một giá trị trong dấu ` cho cả test, hoặc từng dòng "B2: `…`" cho từng bước.
function parseData(data) {
  const out = { whole: null, steps: {}, X: null };
  const whole = data.match(/^`(.*)`$/s);
  if (whole && !/`/.test(whole[1])) out.whole = whole[1];
  for (const line of data.split('\n')) {
    const m = line.match(/^(B\d+)(?: \([^)]*\))?: `([^`]*)`/);
    if (m) out.steps[m[1]] = m[2];
  }
  const x = data.match(/X = `([^`]+)`/);
  if (x) out.X = x[1];
  return out;
}

// Một dòng của cột Procedure → mô tả bước.
function parseStep(t, id, text, data, M) {
  const step = { id, text, method: 'POST', path: '/api/login', ct: 'application/json', headers: [] };
  const body = text.replace(/^\[SETUP\] /, '');
  const override = (M.steps[t.tc] || {})[id];
  const dataBody = () => {
    const b = data.steps[id] !== undefined ? data.steps[id] : data.whole;
    if (b === null || b === undefined) fail(`${t.tc} ${id}: bước cần body ở cột Data nhưng không đọc được`);
    return b;
  };
  let m;

  if (override) {
    Object.assign(step, override);
    if (step.body === 'data') step.body = dataBody();
    if (step.concurrent) step.kind = 'concurrent';
    else step.kind = 'login';
    return step;
  }
  if ((m = body.match(/^Đăng ký (\w)\b(.*)$/))) {
    step.kind = 'register';
    step.acct = m[1];
    step.path = '/api/register';
    const pw = m[2].match(/với mật khẩu `([^`]+)`/);
    if (pw) step.password = pw[1];
    return step;
  }
  if ((m = body.match(/^(?:Chờ tới (\d+) s kể từ response của (B\d+), rồi )?(DUNG|SAI|LOI400)\((\w)\)(.*)$/))) {
    const [, waitS, waitFrom, ev, acct, rest] = m;
    step.kind = 'login';
    step.acct = acct;
    if (waitS) step.wait = { s: Number(waitS), from: waitFrom };
    if (ev === 'DUNG') step.body = `{"email": "<${acct}>", "password": ${JSON.stringify(t.passwords[acct] || M.password)}}`;
    else if (ev === 'SAI') step.body = `{"email": "<${acct}>", "password": ${JSON.stringify(M.wrongPassword)}}`;
    else if (/không gửi trường `password`/.test(rest)) step.body = `{"email": "<${acct}>"}`;
    else if (/`password` = `null`/.test(rest)) step.body = `{"email": "<${acct}>", "password": null}`;
    else if (/`password` = `""`/.test(rest)) step.body = `{"email": "<${acct}>", "password": ""}`;
    else fail(`${t.tc} ${id}: không đọc được biến thể của LOI400: "${rest}"`);
    const h = rest.match(/kèm header `([^:`]+): ([^`]+)`/);
    if (h) step.headers.push({ key: h[1], value: h[2] });
    const alias = rest.match(/lưu response là `(\w+)`/);
    if (alias) step.alias = alias[1];
    return step;
  }
  if (/^Giải mã /.test(body)) {
    step.kind = 'virtual';
    return step;
  }
  if (/`GET \/api\/users\/me` với header `Authorization: Bearer <\w+>`/.test(body)) {
    step.kind = 'get';
    step.method = 'GET';
    step.path = '/api/users/me';
    step.ct = null;
    step.noBody = true;
    step.headers.push({ key: 'Authorization', value: 'Bearer {{stepToken}}' });
    return step;
  }
  if (/`POST \/api\/login`/.test(body)) {
    step.kind = 'login';
    step.body = dataBody();
    return step;
  }
  return fail(`${t.tc} ${id}: không hiểu bước "${text}"; thêm định nghĩa vào postman/defs/api1_login.js`);
}

function buildMultiTest(r, M) {
  const tc = r['TC ID'];
  const tmp = r['Mã tạm'].match(/-(G\d|SV)-(\d+)$/);
  if (!tmp) fail(`${tc}: không đọc được lượt từ Mã tạm "${r['Mã tạm']}"`);
  const t = { tc, title: r['TC Title'], luot: tmp[1].toLowerCase(), num: tmp[2], slow: /\*\*Chậm\*\*/.test(r['Remarks']), passwords: {} };
  const data = parseData(r['Data']);

  // Các bước
  const lines = r['Procedure / Step'].split('\n').filter((l) => l.trim() !== '');
  // Mật khẩu riêng ghi ở bước đăng ký phải biết trước khi dựng body của DUNG(...).
  for (const l of lines) {
    const pw = l.match(/Đăng ký (\w) với mật khẩu `([^`]+)`/);
    if (pw) t.passwords[pw[1]] = pw[2];
  }
  const steps = lines.map((l) => {
    const m = l.match(/^(B\d+)\. (.+)$/);
    if (!m) fail(`${tc}: dòng Procedure không có dạng "Bn. …": "${l}"`);
    return parseStep(t, m[1], m[2], data, M);
  });
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));

  // Bước ảo (giải mã token) và nhóm request đồng thời không có request riêng: gắn vào request đứng trước.
  let host = null;
  for (const s of steps) {
    if (s.kind === 'virtual' || s.kind === 'concurrent') {
      if (!host) fail(`${tc} ${s.id}: bước không có request đứng trước để gắn vào`);
      s.host = host.id;
    } else host = s;
  }

  // Tài khoản
  const accounts = {};
  const custom = M.accounts[tc] || {};
  const names = new Set(steps.filter((s) => s.acct).map((s) => s.acct));
  for (const s of steps) for (const m of String(s.body || '').matchAll(/<(?:id)?([A-Z])(?::url)?>/g)) names.add(m[1]);
  for (const s of steps) for (const m of String(s.query || '').matchAll(/<([A-Z])(?::url)?>/g)) names.add(m[1]);
  for (const name of names) {
    if (custom[name]) accounts[name] = custom[name];
    else if (name === 'X') {
      if (!data.X) fail(`${tc}: bước dùng email X nhưng cột Data không định nghĩa X`);
      accounts.X = { email: data.X };
    } else if (t.luot === 'sv') fail(`${tc}: tài khoản ${name} chưa có trong postman/defs/api1_login.js`);
    else accounts[name] = { email: M.email.replace('<lượt>', t.luot).replace('<tên>', name.toLowerCase()), password: t.passwords[name] || M.password };
  }
  for (const s of steps) {
    if (s.kind !== 'register') continue;
    if (!accounts[s.acct] || !accounts[s.acct].password) fail(`${tc} ${s.id}: không có định nghĩa tài khoản ${s.acct}`);
    const name = t.luot === 'sv' ? `SV ${r['Mã tạm'].replace(/^TC-LOGIN-/, '')}` : `SV ${t.luot.toUpperCase()} ${t.num}`;
    s.body = `{"name": ${JSON.stringify(name)}, "email": "<${s.acct}>", "password": ${JSON.stringify(accounts[s.acct].password)}}`;
  }
  const aliases = Object.fromEntries(steps.filter((s) => s.alias).map((s) => [s.alias, s.id]));

  // Assertion: mỗi dòng Expected Result có dạng "<các bước> [mức] nội dung; [mức] nội dung".
  for (const s of steps) s.checks = [];
  const realIds = steps.filter((s) => s.kind !== 'virtual').map((s) => s.id);
  let count = 0;
  for (const raw of r['Expected Result'].split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(new RegExp(`^(Mọi bước:|B\\d+(?:(?:, | → )B\\d+)*) (\\[(?:${LEVELS})\\] .+)$`));
    if (!m) fail(`${tc}: không đọc được dòng Expected Result: "${line}"`);
    let ids;
    if (m[1] === 'Mọi bước:') ids = realIds;
    else if (m[1].includes('→')) {
      const [a, b] = m[1].split(' → ').map((x) => Number(x.slice(1)));
      ids = [];
      for (let i = a; i <= b; i++) ids.push('B' + i);
    } else ids = m[1].split(', ');
    for (const id of ids) if (!byId[id]) fail(`${tc}: Expected Result nhắc ${id} nhưng Procedure không có bước này`);

    for (const seg of m[2].split(new RegExp(`; (?=\\[(?:${LEVELS})\\] )`))) {
      const sm = seg.match(new RegExp(`^\\[(${LEVELS})\\] (.+)$`));
      const [, level, text] = sm;
      const rule = applyRules(tc, text);
      const targets = rule.once ? [ids[ids.length - 1]] : ids;
      for (const id of targets) {
        const s = byId[id];
        let k = rule.k;
        let a = rule.a;
        if (rule.alias) {
          a = aliases[rule.alias];
          if (!a) fail(`${tc}: Expected Result nhắc response \`${rule.alias}\` nhưng Procedure không lưu response nào với tên đó`);
        }
        if (s.kind === 'register' && rule.register) ({ k, a } = rule.register);
        if (s.kind === 'concurrent') {
          if (k === 'status_not_500') k = 'conc_not_500';
          else if (k !== 'conc_all_rejected') fail(`${tc} ${id}: phép kiểm ${k} chưa áp dụng được cho nhóm request đồng thời`);
        } else if (k.startsWith('conc_')) fail(`${tc} ${id}: phép kiểm ${k} chỉ dùng cho nhóm request đồng thời`);
        const check = { name: `${tc} ${id} [${level}] ${text}`, k };
        if (a !== undefined) check.a = a;
        if (level === 'SETUP') check.setup = true;
        s.checks.push(check);
        count++;
      }
    }
  }

  // Request của từng bước
  const items = [];
  let first = true;
  const requestSteps = steps.filter((s) => !s.host);
  for (const s of requestSteps) {
    const attached = steps.filter((x) => x.host === s.id);
    const virtual = attached.filter((x) => x.kind === 'virtual');
    const conc = attached.find((x) => x.kind === 'concurrent');
    const reps = s.repeat || 1;
    for (let i = 1; i <= reps; i++) {
      const suffix = reps > 1 ? ` (lần ${i}/${reps})` : '';
      // [SETUP] chạy trước để quyết định Blocked trước khi kiểm phần còn lại.
      const all = [...s.checks, ...virtual.flatMap((v) => v.checks)].map((c) => ({ ...c, name: c.name + suffix }));
      const checks = [...all.filter((c) => c.setup), ...all.filter((c) => !c.setup)];
      const pre = { tc, step: s.id, num: t.num };
      if (first) {
        pre.first = true;
        pre.accounts = accounts;
      }
      if (!s.noBody) pre.body = s.body;
      if (s.query) pre.query = s.query;
      if (s.wait && i === 1) pre.wait = s.wait;
      const post = { tc, step: s.id, checks };
      if (s.wait && i === 1) post.wait = s.wait;
      if (s.kind === 'register') post.register = s.acct;
      if (s.kind === 'login') post.saveToken = true;
      if (conc && i === reps) post.concurrent = { step: conc.id, n: conc.concurrent, body: conc.body, checks: conc.checks };

      const header = [];
      if (s.ct) header.push({ key: 'Content-Type', value: s.ct });
      header.push(...s.headers);
      const request = { method: s.method, header, url: `{{baseUrl}}${s.path}${s.query ? '{{stepQuery}}' : ''}` };
      if (!s.noBody) request.body = { mode: 'raw', raw: '{{stepBody}}' };
      const label = [s, ...attached].map((x) => `${x.id}. ${x.text}`).join(' | ');
      const item = {
        name: (label.length > 150 ? label.slice(0, 147) + '…' : label) + suffix,
        event: [
          {
            listen: 'prerequest',
            script: script(
              pre.wait
                ? [`var waitMs = lib.stepPre(pm, ${JSON.stringify(pre)});`, 'if (waitMs > 0) setTimeout(function () {}, waitMs);']
                : [`lib.stepPre(pm, ${JSON.stringify(pre)});`]
            ),
          },
          { listen: 'test', script: script([`lib.stepTest(pm, ${JSON.stringify(post)});`]) },
        ],
        request,
      };
      if (s.disableCT) item.protocolProfileBehavior = { disabledSystemHeaders: { 'content-type': true } };
      items.push(item);
      first = false;
    }
  }
  return { t, folder: { name: `${tc} ${t.title}`, item: items }, assertions: count, requests: items.length };
}

function buildMulti(csvRows) {
  const M = API1.multi;
  const groups = M.folders.map((f) => ({ ...f, item: [], tests: 0, assertions: 0 }));
  for (const r of csvRows.filter((x) => x['TC ID'] >= M.from && x['TC ID'] <= M.to)) {
    const built = buildMultiTest(r, M);
    const g = groups.find((x) => x.match(built.t));
    if (!g) fail(`${built.t.tc}: không folder nào nhận test này`);
    g.item.push(built.folder);
    g.tests++;
    g.assertions += built.assertions;
  }
  return groups;
}

function main() {
  const schemas = buildSchemas();
  fs.writeFileSync(rel('postman/schemas/schemas.json'), JSON.stringify(schemas, null, 2) + '\n');

  const libSrc = fs.readFileSync(rel('postman/lib/checks.js'), 'utf8');
  if (!libSrc.includes('/*__SCHEMAS__*/ {}')) fail('không thấy chỗ nhúng schema trong postman/lib/checks.js');
  const lib = libSrc.replace('/*__SCHEMAS__*/ {}', JSON.stringify(schemas)).split('\n');

  const csvRows = parseCsv(fs.readFileSync(rel(API1.csv), 'utf8'));
  const domain = buildDomain(csvRows);
  const groups = buildMulti(csvRows);

  const collection = JSON.parse(fs.readFileSync(rel('postman/defs/base_collection.json'), 'utf8'));
  // Folder 00 Mock: đứng sau 00 Smoke, trước các folder test của ba API
  const mock = buildMock({ schemas, fail, script });
  collection.item.splice(1, 0, mock);
  collection.item.push({
    name: API1.parent,
    description: 'POST /api/login (FR-02). Sinh bằng scripts/build_collection.js; không sửa tay.',
    // Thư viện được nạp ở cả hai sự kiện để request con dùng được trong pre-request lẫn test.
    event: [
      { listen: 'prerequest', script: script(lib) },
      { listen: 'test', script: script(lib) },
    ],
    item: [domain.folder, ...groups.map((g) => ({ name: g.name, item: g.item }))],
  });

  // API-2: mỗi test một folder, mỗi bước một request
  const groups2 = buildApi2({ csvRows: parseCsv(fs.readFileSync(rel(API2.csv), 'utf8')), DEF: API2, applyRules, fail, script });
  collection.item.push({
    name: API2.parent,
    description: 'POST /api/checkout (FR-08). Sinh bằng scripts/build_collection.js; không sửa tay.',
    event: [
      { listen: 'prerequest', script: script(lib) },
      { listen: 'test', script: script(lib) },
    ],
    item: groups2.map((g) => ({ name: g.name, item: g.item })),
  });
  // API-3: mỗi test một folder, mỗi bước một request. Folder chạy lặp (SV Race) đặt cuối.
  const groups3 = buildApi3({ csvRows: parseCsv(fs.readFileSync(rel(API3.csv), 'utf8')), DEF: API3, applyRules, fail, script });
  const ordered3 = [...groups3.filter((g) => g.key !== 'race'), ...groups3.filter((g) => g.key === 'race')];
  collection.item.push({
    name: API3.parent,
    description: 'PUT /api/admin/orders/:id/status (FR-18, FR-10). Sinh bằng scripts/build_collection.js; không sửa tay.',
    event: [
      { listen: 'prerequest', script: script(lib) },
      { listen: 'test', script: script(lib) },
    ],
    item: ordered3.map((g) => ({ name: g.name, item: g.item })),
  });
  fs.writeFileSync(rel('postman/collection.json'), JSON.stringify(collection, null, 2) + '\n');
  console.log(`"${API1.domain.folder}": ${domain.count} test, ${domain.assertions} assertion (chưa kể [SETUP]); dữ liệu ở ${API1.domain.dataFile}`);
  let total = domain.count;
  for (const g of groups) {
    console.log(`"${g.name}": ${g.tests} test, ${g.assertions} assertion`);
    total += g.tests;
  }
  console.log(`Tổng API-1: ${total} test`);
  let total2 = 0;
  for (const g of groups2) {
    console.log(`"${g.name}": ${g.tests} test, ${g.requests} request, ${g.assertions} assertion`);
    total2 += g.tests;
  }
  console.log(`Tổng API-2: ${total2} test`);
  let total3 = 0;
  for (const g of ordered3) {
    console.log(`"${g.name}": ${g.tests} test, ${g.requests} request, ${g.assertions} assertion`);
    total3 += g.tests;
  }
  console.log(`Tổng API-3: ${total3} test`);
  console.log(`"${mock.name}": ${mock.item.length} request, ${mock.item.reduce((n, i) => n + i.response.length, 0)} example response`);
}

main();
