#!/usr/bin/env node
// Trích components.schemas từ spec/openapi.yaml thành JSON Schema (draft-07) để test dùng.
// Không chép tay schema vào collection: build_collection.js nhúng file kết quả vào thư viện assertion.
//   node scripts/build_schemas.js   → postman/schemas/schemas.json
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'spec/openapi.yaml');
const OUT = path.join(ROOT, 'postman/schemas/schemas.json');

function build() {
  const doc = YAML.parse(fs.readFileSync(SRC, 'utf8'));
  const all = (doc.components && doc.components.schemas) || {};

  function convert(node, trail) {
    if (Array.isArray(node)) return node.map((n) => convert(n, trail));
    if (node === null || typeof node !== 'object') return node;
    if (node.$ref) {
      const name = node.$ref.replace('#/components/schemas/', '');
      if (!all[name]) throw new Error('Không tìm thấy schema ' + node.$ref);
      if (trail.includes(name)) throw new Error('Schema tham chiếu vòng: ' + trail.concat(name).join(' → '));
      return convert(all[name], trail.concat(name));
    }
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      // Bỏ phần chỉ để đọc; từ khóa của OpenAPI không có trong JSON Schema thì chuyển đổi.
      if (k.startsWith('x-') || k === 'description' || k === 'example' || k === 'nullable') continue;
      if (k === 'properties') {
        out[k] = {};
        for (const [p, s] of Object.entries(v)) out[k][p] = convert(s, trail);
      } else out[k] = convert(v, trail);
    }
    if (node.nullable === true && typeof out.type === 'string') out.type = [out.type, 'null'];
    return out;
  }

  const result = {};
  for (const name of Object.keys(all)) result[name] = convert(all[name], [name]);
  return result;
}

if (require.main === module) {
  const result = build();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
  console.log('schemas: ' + Object.keys(result).join(', ') + ' → ' + path.relative(ROOT, OUT));
}
module.exports = { build };
