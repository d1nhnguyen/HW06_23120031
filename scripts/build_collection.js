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
//   postman/defs/api1_login.js         phần CSV không tự mô tả được
//   spec/openapi.yaml                  schema, trích qua scripts/build_schemas.js
const fs = require('fs');
const path = require('path');
const { build: buildSchemas } = require('./build_schemas');

const ROOT = path.join(__dirname, '..');
const rel = (p) => path.join(ROOT, p);
const RULES = require(rel('postman/defs/assertion_rules.js'));
const API1 = require(rel('postman/defs/api1_login.js'));

function fail(msg) {
  console.error('build_collection: ' + msg);
  process.exit(1);
}

// ---- Đọc CSV (RFC 4180: trường trong ngoặc kép, "" là dấu ngoặc kép, có xuống dòng trong trường) ----
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift();
  return rows.filter((r) => r.length === header.length).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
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

// Một dòng Expected Result → { level, text, k, a }
function parseExpectedLine(tc, line) {
  const m = line.match(/^\[(SETUP|TL|CC|SL|INFO)\] (.+)$/);
  if (!m) fail(`${tc}: dòng Expected Result không bắt đầu bằng nhãn mức: "${line}"`);
  const [, level, text] = m;
  for (const rule of RULES) {
    const hit = text.match(rule.re);
    if (hit) return { level, text, ...rule.make(hit, text) };
  }
  return fail(`${tc}: chưa có luật cho dòng Expected Result: "${line}"`);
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
        // Email của R có độ dài tùy lần chạy; chỉ kiểm độ dài của trường được dựng bằng <rep>.
        if (String(parsed[k]).length !== n) fail(`${tc}: ${k} dài ${String(parsed[k]).length}, cần ${n}`);
      }
    }

    const lines = r['Expected Result'].split('\n').filter((l) => l.trim() !== '');
    const checks = lines.map((l) => {
      const c = parseExpectedLine(tc, l.trim());
      if (c.level === 'SETUP') fail(`${tc}: test một bước không có dòng [SETUP] trong Expected Result`);
      const out = { name: `${tc} B1 [${c.level}] ${c.text}`, k: c.k };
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

function main() {
  const schemas = buildSchemas();
  fs.writeFileSync(rel('postman/schemas/schemas.json'), JSON.stringify(schemas, null, 2) + '\n');

  const libSrc = fs.readFileSync(rel('postman/lib/checks.js'), 'utf8');
  if (!libSrc.includes('/*__SCHEMAS__*/ {}')) fail('không thấy chỗ nhúng schema trong postman/lib/checks.js');
  const lib = libSrc.replace('/*__SCHEMAS__*/ {}', JSON.stringify(schemas)).split('\n');

  const csvRows = parseCsv(fs.readFileSync(rel(API1.csv), 'utf8'));
  const domain = buildDomain(csvRows);

  const collection = JSON.parse(fs.readFileSync(rel('postman/defs/base_collection.json'), 'utf8'));
  collection.item.push({
    name: 'API-1 Login',
    description: 'POST /api/login (FR-02). Sinh bằng scripts/build_collection.js; không sửa tay.',
    // Thư viện được nạp ở cả hai sự kiện để request con dùng được trong pre-request lẫn test.
    event: [
      { listen: 'prerequest', script: script(lib) },
      { listen: 'test', script: script(lib) },
    ],
    item: [domain.folder],
  });
  fs.writeFileSync(rel('postman/collection.json'), JSON.stringify(collection, null, 2) + '\n');
  console.log(`collection: folder "${API1.domain.folder}" gồm ${domain.count} test, ${domain.assertions} assertion (chưa kể [SETUP])`);
  console.log(`dữ liệu: ${API1.domain.dataFile}`);
}

main();
