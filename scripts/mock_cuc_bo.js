#!/usr/bin/env node
// Mock server cục bộ, đơn giản: trả các example response của folder "00 Mock" trong postman/collection.json.
// Dùng để kiểm folder 00 Mock bằng Newman mà không cần Postman mock server trên cloud.
// Chọn example như Postman mock: theo method + đường dẫn; mặc định example 2xx,
// header `x-mock-response-code` thì lấy example có mã đó. Không khớp → 404 JSON.
// Với --loi, mặc định trả example lỗi thay vì example 2xx (để kiểm nhánh lỗi của test script).
//
//   node scripts/mock_cuc_bo.js [cổng, mặc định 4010] [--loi]
const http = require('http');
const path = require('path');

const args = process.argv.slice(2);
const LOI = args.includes('--loi');
const PORT = Number(args.find((a) => /^\d+$/.test(a)) || 4010);
const collection = require(path.join(__dirname, '..', 'postman', 'collection.json'));
const folder = collection.item.find((i) => i.name === '00 Mock');
if (!folder) {
  console.error('mock_cuc_bo: collection chưa có folder 00 Mock (chạy npm run build)');
  process.exit(1);
}

const routes = folder.item.map((it) => ({
  method: it.request.method,
  path: '/' + it.request.url.path.join('/'),
  examples: it.response,
}));

http
  .createServer((req, res) => {
    const url = req.url.split('?')[0];
    const route = routes.find((r) => r.method === req.method && r.path === url);
    const want = req.headers['x-mock-response-code'];
    const ex = route && (want ? route.examples.find((e) => String(e.code) === want) : route.examples.find((e) => (LOI ? e.code >= 400 : e.code < 300)));
    req.resume();
    req.on('end', () => {
      if (!ex) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `mock: không có example cho ${req.method} ${url}${want ? ' mã ' + want : ''}` }));
        return;
      }
      res.writeHead(ex.code, { 'Content-Type': 'application/json' });
      res.end(ex.body);
    });
  })
  .listen(PORT, () => console.log(`mock_cuc_bo: ${routes.length} route ở http://localhost:${PORT}${LOI ? ', mặc định trả example lỗi' : ''}`));
