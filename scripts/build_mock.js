// Dựng folder "00 Mock" của collection (gọi từ scripts/build_collection.js).
// Mỗi API một request; mỗi request có hai example response lấy từ `examples.mock` của spec/openapi.yaml
// (một thành công, một lỗi), để tạo Postman mock server từ collection.
// Test script chỉ kiểm mã trạng thái và schema, nên chạy được trên mock server lẫn trên SUT;
// folder này không phải test case và không thuộc API-1 → API-3.
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const Ajv = require('ajv');

const ROOT = path.join(__dirname, '..');

const ENDPOINTS = [
  { name: 'MOCK-1 POST /api/login', method: 'POST', specPath: '/api/login', path: ['api', 'login'], ok: '200', err: '401' },
  { name: 'MOCK-2 POST /api/checkout', method: 'POST', specPath: '/api/checkout', path: ['api', 'checkout'], ok: '200', err: '401', auth: true },
  {
    name: 'MOCK-3 PUT /api/admin/orders/:id/status',
    method: 'PUT',
    specPath: '/api/admin/orders/{id}/status',
    path: ['api', 'admin', 'orders', '1', 'status'],
    ok: '200',
    err: '403',
    auth: true,
  },
];

function build({ schemas, fail, script }) {
  const doc = YAML.parse(fs.readFileSync(path.join(ROOT, 'spec/openapi.yaml'), 'utf8'));
  const ajv = new Ajv({ allErrors: true });

  const resolve = (r) => (r.$ref ? doc.components.responses[r.$ref.split('/').pop()] : r);
  const schemaName = (media) => media.schema.$ref.split('/').pop();

  const items = ENDPOINTS.map((e) => {
    const op = doc.paths[e.specPath][e.method.toLowerCase()];
    if (!op) fail(`00 Mock: không thấy ${e.method} ${e.specPath} trong spec/openapi.yaml`);
    const reqMedia = op.requestBody.content['application/json'];
    const reqBody = JSON.stringify(reqMedia.examples.sample.value, null, 2);
    const token = (doc.paths['/api/login'].post.responses['200'].content['application/json'].examples.mock.value || {}).token;

    const header = [{ key: 'Content-Type', value: 'application/json' }];
    if (e.auth) header.push({ key: 'Authorization', value: 'Bearer ' + token });
    // Postman mock server chọn example theo header này; tắt sẵn, bật lên và đổi mã để nhận example lỗi.
    header.push({ key: 'x-mock-response-code', value: e.err, disabled: true, description: 'Bật để mock trả example lỗi' });

    const url = { raw: '{{baseUrl}}/' + e.path.join('/'), host: ['{{baseUrl}}'], path: e.path };
    const request = {
      method: e.method,
      header,
      body: { mode: 'raw', raw: reqBody, options: { raw: { language: 'json' } } },
      url,
      description: `Ví dụ request lấy từ \`examples.sample\` của ${e.method} ${e.specPath} trong spec/openapi.yaml.`,
    };

    const expect = {};
    const response = [];
    for (const code of [e.ok, e.err]) {
      const r = op.responses[code];
      if (!r) fail(`00 Mock: ${e.method} ${e.specPath} không có response ${code} trong spec`);
      const media = resolve(r).content['application/json'];
      const ex = media.examples && media.examples.mock;
      if (!ex) fail(`00 Mock: response ${code} của ${e.method} ${e.specPath} chưa có examples.mock trong spec`);
      const name = schemaName(media);
      if (!schemas[name]) fail(`00 Mock: không có schema ${name}`);
      // Example phải khớp chính schema mà test script sẽ kiểm
      const validate = ajv.compile(schemas[name]);
      if (!validate(ex.value)) fail(`00 Mock: example ${code} của ${e.method} ${e.specPath} không khớp schema ${name}: ${JSON.stringify(validate.errors)}`);
      expect[code] = { name, schema: schemas[name] };
      response.push({
        name: `${code} ${ex.summary}`,
        originalRequest: { method: e.method, header: header.filter((h) => !h.disabled), body: request.body, url },
        status: ex.summary,
        code: Number(code),
        _postman_previewlanguage: 'json',
        header: [{ key: 'Content-Type', value: 'application/json' }],
        body: JSON.stringify(ex.value, null, 2),
      });
    }

    const codes = Object.keys(expect).join(', ');
    const test = [
      '// Chỉ kiểm mã trạng thái và schema (từ spec/openapi.yaml): chạy được trên mock server, không phụ thuộc dữ liệu của SUT.',
      'var EXPECT = ' + JSON.stringify(expect) + ';',
      "var code = String(pm.response.code);",
      `pm.test('[MOCK] ${e.name}: mã trạng thái thuộc {${codes}}', function () {`,
      '  pm.expect(Object.keys(EXPECT), "mã nhận được: " + code).to.include(code);',
      '});',
      `pm.test('[MOCK] ${e.name}: body khớp schema của mã trạng thái', function () {`,
      '  var e = EXPECT[code];',
      '  pm.expect(e, "không có schema cho mã " + code).to.be.ok;',
      "  var Ajv = require('ajv');",
      '  var validate = new Ajv({ allErrors: true }).compile(e.schema);',
      '  pm.expect(validate(pm.response.json()), "không khớp schema " + e.name + ": " + JSON.stringify(validate.errors)).to.equal(true);',
      '});',
    ];
    return { name: e.name, event: [{ listen: 'test', script: script(test) }], request, response };
  });

  return {
    name: '00 Mock',
    description:
      'Ba request ứng với ba API, mỗi request có hai example response (thành công, lỗi) lấy từ `examples.mock` trong spec/openapi.yaml. ' +
      'Dùng để tạo Postman mock server và monitor; chạy với postman/env_mock.json. Test chỉ kiểm mã trạng thái và schema. ' +
      'Không phải test case: test của ba API nằm ở các folder API-1, API-2, API-3. Sinh bằng scripts/build_collection.js; không sửa tay.',
    item: items,
  };
}

module.exports = { build };
