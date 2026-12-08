// Phần của scripts/build_collection.js cho API-3 (PUT /api/admin/orders/:id/status): đọc testcases/api3_status.csv
// và dựng mỗi test thành một folder, mỗi bước thành một request. Không chạy riêng; build_collection.js gọi `build`.
//
// Hai loại bước không có request riêng:
//   bước cục bộ (dựng token giả)    chạy và kiểm trong pre-request của request kế tiếp
//   bước gửi đồng thời (TC-STATUS-103) phát bằng pm.sendRequest trong test script của request đứng trước
// Bước nào của cột Procedure không khớp mẫu nào ở STEP_PATTERNS, dòng nào của cột Data không đọc được hoặc
// không khớp với Procedure, hay dòng Expected Result nào không khớp luật nào ở postman/defs/assertion_rules.js,
// thì build dừng: không có bước hay assertion nào bị bỏ sót âm thầm.
const LEVELS = 'SETUP|TL|CC|SL|INFO';

module.exports.build = function build({ csvRows, DEF, applyRules, fail, script }) {
  // ---- Cột Data ----
  function parseData(tc, data) {
    const d = { step: {}, auth: {}, stepBody: {}, body: [], noBody: false, ct: null, noCt: false, authAny: [], noAuth: false, paths: [], methods: [], keys: null, count: null, payload: null, conc: {} };
    for (const line of data.split('\n')) {
      let m;
      if (!line.trim()) continue;
      if ((m = line.match(/^(B\d+): `(GET|PUT|POST|PATCH|DELETE) ([^`]+)`(?:, body `([^`]*)`)?(?:, header `Authorization: ([^`]*)`)?$/))) {
        d.step[m[1]] = { method: m[2], path: m[3] };
        if (m[4] !== undefined) d.stepBody[m[1]] = m[4];
        if (m[5] !== undefined) d.auth[m[1]] = m[5];
      } else if ((m = line.match(/^Header `Authorization` của (B\d+(?:, B\d+)*)(?: \(cả hai request\))?: `([^`]*)`$/))) {
        for (const id of m[1].split(', ')) d.auth[id] = m[2];
      } else if ((m = line.match(/^Body của (B\d+): `([^`]*)`$/))) d.stepBody[m[1]] = m[2];
      else if ((m = line.match(/^(B\d+) \(request ([AB])\): `([^`]*)`$/))) d.conc[m[2]] = m[3];
      else if ((m = line.match(/^Body(?: thô)?: `([^`]*)`(?: \([^()]*(?:`[^`]*`[^()]*)*\))?$/))) d.body.push(m[1]);
      else if (/^Body: (?:không có \(0 byte\)|\(không có\))$/.test(line)) d.noBody = true;
      else if ((m = line.match(/^Header `Content-Type` của request: (?:`([^`]+)`|(không có))$/))) {
        if (m[1]) d.ct = m[1];
        else d.noCt = true;
      } else if ((m = line.match(/^Header `Authorization`(?: của request đang kiểm| của mọi `PUT`)?: (?:`([^`]*)`|(không có))$/))) {
        if (m[2]) d.noAuth = true;
        else d.authAny.push({ value: m[1], all: /mọi `PUT`/.test(line) });
      } else if (/^Request đang kiểm không có header `Authorization`$/.test(line)) d.noAuth = true;
      else if ((m = line.match(/^Đường dẫn: `(PUT|POST|GET) ([^`]+)`$/))) d.paths.push({ method: m[1], path: m[2] });
      else if ((m = line.match(/^Method: `(\w+)`$/))) d.methods.push(m[1]);
      else if ((m = line.match(/^Khóa: (.+)$/))) d.keys = [...m[1].matchAll(/`([^`]+)`/g)].map((x) => x[1]);
      else if ((m = line.match(/^Số lần: (\d+)$/))) d.count = Number(m[1]);
      else if ((m = line.match(/^Payload nguyên văn của `status`: `([^`]+)`$/))) d.payload = m[1];
      // Dòng chỉ nhắc lại điều cột Procedure đã ghi (kiểm ở cuối buildTest)
      else if ((m = line.match(/^Header `Authorization` lần lượt: `Bearer <(\w+?)1>` → `Bearer <\w+?(\d+)>`$/))) d.authSeq = { prefix: m[1], n: Number(m[2]) };
      else if ((m = line.match(/^Request với `(\w+)` nhắm vào `(\w+)`; request với `(\w+)` nhắm vào `(\w+)`$/))) d.pairs = [[m[1], m[2]], [m[3], m[4]]];
      else if ((m = line.match(/^Hai request bằng `Bearer <(\w+)>`: tới `([^`]+)` và tới `([^`]+)`$/))) d.pairs = [[m[1], m[2]], [m[1], m[3]]];
      else fail(`${tc}: không đọc được dòng của cột Data: "${line}"`);
    }
    return d;
  }

  // ---- Cột Procedure ----
  const ORDERS_ACTIONS = [
    { re: /^lưu `id` của đơn là `(\w+)`$/, make: (m) => ({ orderVar: m[1] }) },
    { re: /^lưu `id` của đơn là `(\w+)`, `total_amount` của đơn là `(\w+)`$/, make: (m) => ({ orderVar: m[1], orderTotalVar: m[2] }) },
    { re: /^lưu hai `id` là `(\w+)` \(nhỏ hơn\) và `(\w+)` \(lớn hơn\)$/, make: (m) => ({ orderVars: [m[1], m[2]] }) },
    { re: /^lưu danh sách `id` là `(\w+)`$/, make: (m) => ({ saveBody: m[1] }) },
    { re: /^lưu `id` của đơn mới \(không có trong `(\w+)`\) là `(\w+)`$/, make: (m) => ({ newOrderVar: { base: m[1], name: m[2] } }) },
    { re: /^tìm đơn có `id` = `(\w+)`$/, make: (m) => ({ reads: [m[1]] }) },
    { re: /^tìm hai đơn `(\w+)` và `(\w+)`$/, make: (m) => ({ reads: [m[1], m[2]] }) },
  ];
  const bearer = (t) => `Bearer <${t}>`;
  const JWT_NONE = '`{"alg":"none","typ":"JWT"}`';

  // Mỗi mẫu khớp TRỌN dòng (đã bỏ "[SETUP] ") và trả về request, bước cục bộ ({ local }) hoặc nhóm đồng thời ({ conc }).
  const STEP_PATTERNS = [
    {
      re: /^Đăng ký (\w): `POST \/api\/register` với `(\{[^`]*\})`(?:; lưu `id` là `(\w+)`)?\.$/,
      make: (m) => ({ method: 'POST', path: '/api/register', body: m[2], register: m[1], regVar: m[3] }),
    },
    {
      re: /^Đăng nhập (\w): `POST \/api\/login` với email và mật khẩu của \1; lưu `token` là `(\w+)`\.$/,
      make: (m) => ({ method: 'POST', path: '/api/login', body: `{"email": "<${m[1]}>", "password": ${JSON.stringify(DEF.password)}}`, saveToken: m[2], acct: m[1] }),
    },
    {
      re: /^Đăng nhập admin: `POST \/api\/login` với `(\{[^`]*\})`; lưu `token` là `(\w+)`(?:; tạo `(\w+)` từ `\2` bằng cách đổi ký tự đầu của phần thứ ba \(chữ ký\) sang ký tự khác \(`A` thành `B`, ký tự khác thành `A`\))?\.$/,
      make: (m, ctx) => {
        ctx.t.adminLogin = m[1];
        const req = { method: 'POST', path: '/api/login', body: m[1], saveToken: m[2] };
        if (m[3]) req.forge = { kind: 'badSig', from: m[2], save: m[3], step: ctx.id };
        return req;
      },
    },
    {
      re: /^Chờ (\d+) giây \(pre-request script\), rồi đăng nhập admin lần nữa; lưu `token` là `(\w+)`\.$/,
      make: (m, ctx) => {
        if (!ctx.t.adminLogin) fail(`${ctx.tc} ${ctx.id}: "đăng nhập admin lần nữa" nhưng chưa có bước đăng nhập admin nào trước đó`);
        return { method: 'POST', path: '/api/login', body: ctx.t.adminLogin, saveToken: m[2], wait: Number(m[1]) * 1000 };
      },
    },
    {
      re: /^`GET \/api\/products`; lấy phần tử đầu làm P(; đặt T = 2 × `P\.price`)?\.$/,
      make: (m) => ({ method: 'GET', path: '/api/products', products: { take: ['P'], ...(m[1] ? { mul: { T: 2 } } : {}) } }),
    },
    {
      re: /^`POST \/api\/(cart|checkout)` với header `Authorization: Bearer <(\w+)>`, body `(\{[^`]*\})`\.$/,
      make: (m) => ({ method: 'POST', path: '/api/' + m[1], auth: bearer(m[2]), body: m[3] }),
    },
    { re: /^`GET \/api\/cart` với header `Authorization: Bearer <(\w+)>`\.$/, make: (m) => ({ method: 'GET', path: '/api/cart', auth: bearer(m[1]) }) },
    {
      re: /^`GET \/api\/orders\/my-orders` với header `Authorization: Bearer <(\w+)>`(?:; (.+))?\.$/,
      make: (m, ctx) => {
        const req = { method: 'GET', path: '/api/orders/my-orders', auth: bearer(m[1]) };
        if (m[2] === undefined) return req;
        const act = ORDERS_ACTIONS.map((a) => [a, m[2].match(a.re)]).find(([, hit]) => hit);
        if (!act) fail(`${ctx.tc} ${ctx.id}: không hiểu việc phải làm với danh sách đơn: "${m[2]}"`);
        return { ...req, ...act[0].make(act[1]) };
      },
    },
    {
      re: /^`GET \/api\/admin\/orders` với header `Authorization: Bearer <(\w+)>`; tìm đơn có `id` = `(\w+)`\.$/,
      make: (m) => ({ method: 'GET', path: '/api/admin/orders', auth: bearer(m[1]), reads: [m[2]] }),
    },
    { re: /^`GET \/api\/orders\/<(\w+)>` với header `Authorization: Bearer <(\w+)>`\.$/, make: (m) => ({ method: 'GET', path: `/api/orders/<${m[1]}>`, auth: bearer(m[2]) }) },
    { re: /^`PUT \/api\/orders\/<(\w+)>\/cancel` với header `Authorization: Bearer <(\w+)>`\.$/, make: (m) => ({ method: 'PUT', path: `/api/orders/<${m[1]}>/cancel`, auth: bearer(m[2]) }) },
    { re: /^`DELETE \/api\/admin\/users\/<(\w+)>` với header `Authorization: Bearer <(\w+)>`\.$/, make: (m) => ({ method: 'DELETE', path: `/api/admin/users/<${m[1]}>`, auth: bearer(m[2]) }) },
    {
      // Request tới endpoint đang kiểm: header và body theo lời mô tả của bước, hoặc lấy ở cột Data.
      re: /^(?:Gửi )?(?:(\d+) lần liên tiếp, không chờ giữa các lần: )?`(PUT|PATCH|POST|GET) (\/api\/admin\/orders\/[^`]*\/status)`(.*?)\.(?: Lưu body là `(\w+)`\.)?$/,
      make: (m, ctx) => statusRequest(ctx, { method: m[2], path: m[3] }, m[4], { repeat: m[1] ? Number(m[1]) : null, saveBody: m[5] }),
    },
    {
      re: /^Gửi `PUT` tới đường dẫn ở cột Data(.*)\.$/,
      make: (m, ctx) => {
        const s = ctx.data.step[ctx.id];
        if (!s) fail(`${ctx.tc} ${ctx.id}: bước lấy đường dẫn ở cột Data nhưng cột Data không ghi "${ctx.id}: \`PUT …\`"`);
        if (s.method !== 'PUT') fail(`${ctx.tc} ${ctx.id}: cột Data ghi method ${s.method}, bước ghi PUT`);
        ctx.used.path = true;
        return statusRequest(ctx, { method: 'PUT', path: s.path }, m[1], {});
      },
    },
    {
      re: /^Gửi đồng thời (\d+) request `(PUT) ([^`]+)` \(\d+ lời gọi `pm\.sendRequest` song song qua `Promise\.all`, header `Authorization: (Bearer <\w+>)`, `Content-Type: application\/json`, `X-Student-Id: 23120031`\): request A gửi `([^`]*)`, request B gửi `([^`]*)`; chờ cả hai phản hồi hoàn tất\.$/,
      make: (m, ctx) => {
        if (Number(m[1]) !== 2) fail(`${ctx.tc} ${ctx.id}: chỉ hỗ trợ 2 request đồng thời`);
        const d = ctx.data;
        if (d.conc.A !== m[5] || d.conc.B !== m[6]) fail(`${ctx.tc} ${ctx.id}: body của request A/B ở Procedure khác ở cột Data`);
        if (d.auth[ctx.id] !== m[4]) fail(`${ctx.tc} ${ctx.id}: Authorization ở Procedure khác ở cột Data`);
        return { conc: { step: ctx.id, method: m[2], path: m[3], auth: m[4], requests: [{ label: 'A', body: m[5] }, { label: 'B', body: m[6] }], checks: [] } };
      },
    },
    // Bước cục bộ: dựng token giả
    {
      re: /^Dựng `(\w+)`: giải mã payload của `(\w+)`, đổi `role` thành `"admin"`, mã hóa base64url lại; giữ nguyên header và chữ ký; lưu là `\1`\.$/,
      make: (m, ctx) => ({ local: { kind: 'roleAdmin', from: m[2], save: m[1], step: ctx.id } }),
    },
    {
      re: /^Dựng `(\w+?)1` → `\1(\d+)`: header `\{"alg":"HS256","typ":"JWT"\}`, payload của `(\w+)` với `role` = `"admin"`, ký HMAC-SHA256 lần lượt bằng (.+) \(pre-request script\)\.$/,
      make: (m, ctx) => {
        const keys = [...m[4].matchAll(/`([^`]+)`/g)].map((x) => x[1]);
        if (keys.length !== Number(m[2])) fail(`${ctx.tc} ${ctx.id}: số khóa (${keys.length}) khác số token (${m[2]})`);
        if (ctx.data.keys && ctx.data.keys.join('|') !== keys.join('|')) fail(`${ctx.tc} ${ctx.id}: danh sách khóa ở Procedure khác ở cột Data`);
        ctx.used.keys = true;
        return { local: { kind: 'hs256', from: m[3], save: m[1], keys, step: ctx.id } };
      },
    },
    {
      re: new RegExp('^Dựng `(\\w+)`: header = base64url của ' + JWT_NONE.replace(/[{}]/g, '\\$&') + ', payload của `(\\w+)` với `role` = `"admin"`, phần chữ ký rỗng \\(token kết thúc bằng dấu chấm\\); lưu là `\\1`\\.$'),
      make: (m, ctx) => ({ local: { kind: 'noneRoleAdmin', from: m[2], save: m[1], step: ctx.id } }),
    },
    {
      re: new RegExp('^Dựng `(\\w+)`: header = base64url của ' + JWT_NONE.replace(/[{}]/g, '\\$&') + ', payload nguyên văn của `(\\w+)`, phần chữ ký rỗng\\.$'),
      make: (m, ctx) => ({ local: { kind: 'noneVerbatim', from: m[2], save: m[1], step: ctx.id } }),
    },
  ];

  // Request tới endpoint đang kiểm. `rest`: phần mô tả header/body sau đường dẫn.
  function statusRequest(ctx, base, rest, opt) {
    const { tc, id, data, used } = ctx;
    const req = { ...base, status: true };
    if (opt.repeat) req.repeat = opt.repeat;
    if (opt.saveBody) req.saveBody = opt.saveBody;
    rest = rest.replace(/ \((?:Postman|Newman)[^()]*(?:\([^()]*\)[^()]*)*\)/g, '');
    const take = (re) => {
      const hit = rest.match(re);
      if (hit) rest = rest.replace(re, '');
      return hit;
    };
    let h;
    if ((h = take(/header `Content-Type: ([^`]+)`/))) req.ct = h[1];
    else if (take(/không có header `Content-Type`/)) req.noCt = true;
    if (take(/không có header `Authorization`/)) req.auth = null;
    else if (take(/header `Authorization` có mặt với giá trị rỗng/)) {
      if (data.auth[id] !== '') fail(`${tc} ${id}: bước gửi Authorization rỗng nhưng cột Data ghi giá trị khác`);
      req.auth = '';
    } else if ((h = take(/(?:header )?`Authorization: (Bearer <\w+>)`/))) req.auth = h[1];
    else if (take(/header `Authorization` và body ở cột Data/)) {
      if (data.auth[id] === undefined) fail(`${tc} ${id}: bước lấy Authorization ở cột Data nhưng cột Data không ghi`);
      req.auth = data.auth[id];
      req.bodyFromData = true;
    } else fail(`${tc} ${id}: bước không nói gì về header Authorization`);
    if (req.bodyFromData || take(/body (?:thô )?ở cột Data/)) {
      if (data.stepBody[id] !== undefined) req.body = data.stepBody[id];
      else if (data.body.length === 1) {
        req.body = data.body[0];
        used.body = true;
      } else fail(`${tc} ${id}: bước lấy body ở cột Data nhưng cột Data không ghi đúng một body`);
    } else if ((h = take(/body `([^`]*)`/))) req.body = h[1];
    else if (take(/không có body/)) {
      if (!data.noBody) fail(`${tc} ${id}: bước không có body nhưng cột Data không ghi "Body: không có"`);
      req.noBody = true;
    } else fail(`${tc} ${id}: bước không nói gì về body`);
    if (!/^(?:[ ,]|và|với)*$/.test(rest)) fail(`${tc} ${id}: còn phần chưa hiểu trong bước: "${rest}"`);
    if (req.body !== undefined && !req.ct && !req.noCt) fail(`${tc} ${id}: bước có body nhưng không ghi Content-Type`);
    return req;
  }

  function parseLine(ctx, text) {
    const body = text.replace(/^\[SETUP\] /, '');
    for (const p of STEP_PATTERNS) {
      const m = body.match(p.re);
      if (!m) continue;
      const req = p.make(m, ctx);
      // Request dựng tiền điều kiện và đọc lại có body thì gửi JSON; request tới endpoint đang kiểm luôn ghi rõ Content-Type.
      if (!req.status && !req.local && !req.conc && req.body !== undefined) req.ct = 'application/json';
      return req;
    }
    return fail(`${ctx.tc} ${ctx.id}: không hiểu bước "${text}"; thêm mẫu vào scripts/build_api3.js`);
  }

  function parseCheck(tc, seg) {
    const sm = seg.match(new RegExp(`^\\[(${LEVELS})\\] (.+)$`));
    if (!sm) fail(`${tc}: assertion không bắt đầu bằng nhãn mức: "${seg}"`);
    let rule;
    try {
      rule = applyRules(tc, sm[2]);
    } catch (e) {
      fail(`${tc}: ${e.message}`);
    }
    return { level: sm[1], text: sm[2], rule };
  }

  // Cột Data và cột Procedure phải nói cùng một điều.
  function checkData(tc, data, reqs, used) {
    const status = reqs.filter((q) => q.status);
    const same = (a, b) => a === b;
    for (const [id, s] of Object.entries(data.step)) {
      const q = reqs.find((x) => x.step === id);
      if (!q) fail(`${tc}: cột Data ghi ${id} nhưng ${id} không phải request`);
      if (q.method !== s.method || q.path !== s.path) fail(`${tc} ${id}: đường dẫn ở cột Data (${s.method} ${s.path}) khác ở Procedure (${q.method} ${q.path})`);
    }
    for (const [id, a] of Object.entries(data.auth)) {
      const q = reqs.find((x) => x.step === id);
      if (q && q.auth !== a) fail(`${tc} ${id}: Authorization ở cột Data (${a}) khác ở Procedure (${q.auth})`);
      if (!q && !reqs.some((x) => x.concurrent && x.concurrent.step === id)) fail(`${tc}: cột Data ghi Authorization của ${id} nhưng ${id} không phải request`);
    }
    for (const [id, b] of Object.entries(data.stepBody)) {
      const q = reqs.find((x) => x.step === id);
      if (!q || q.body !== b) fail(`${tc} ${id}: body ở cột Data khác ở Procedure`);
    }
    if (!used.body) for (const b of data.body) if (!status.some((q) => q.body === b)) fail(`${tc}: body ở cột Data (${b}) không khớp request nào tới endpoint đang kiểm`);
    for (const a of data.authAny) {
      const hit = status.filter((q) => same(q.auth, a.value));
      if (!hit.length || (a.all && hit.length !== status.filter((q) => q.method === 'PUT').length)) fail(`${tc}: Authorization ở cột Data (${a.value}) không khớp request nào tới endpoint đang kiểm`);
    }
    if (data.noAuth && !status.some((q) => q.auth === null)) fail(`${tc}: cột Data ghi không có Authorization nhưng request nào cũng có`);
    if (data.noBody && !status.some((q) => q.noBody)) fail(`${tc}: cột Data ghi không có body nhưng request nào cũng có`);
    for (const p of data.paths) if (!status.some((q) => q.method === p.method && q.path === p.path)) fail(`${tc}: đường dẫn ở cột Data (${p.method} ${p.path}) không khớp request nào`);
    for (const mth of data.methods) if (!status.some((q) => q.method === mth)) fail(`${tc}: method ở cột Data (${mth}) không khớp request nào`);
    if (data.ct && !status.some((q) => q.ct === data.ct)) fail(`${tc}: Content-Type ở cột Data (${data.ct}) không khớp request nào`);
    if (data.noCt && !status.some((q) => q.noCt)) fail(`${tc}: cột Data ghi không có Content-Type nhưng request nào cũng có`);
    if (data.count !== null && !status.some((q) => q.repeat === data.count)) fail(`${tc}: số lần ở cột Data (${data.count}) không khớp bước gửi lặp nào`);
    if (data.payload && !status.some((q) => q.body && q.body.includes(JSON.stringify(data.payload).slice(1, -1)))) fail(`${tc}: payload ở cột Data không có trong body nào`);
    if (data.keys && !used.keys) fail(`${tc}: cột Data ghi danh sách khóa nhưng không bước nào dùng`);
    if (data.authSeq) for (let i = 1; i <= data.authSeq.n; i++) if (!status.some((q) => q.auth === bearer(data.authSeq.prefix + i))) fail(`${tc}: không request nào gửi Bearer <${data.authSeq.prefix}${i}>`);
    if (data.pairs)
      for (const [tok, target] of data.pairs) {
        const p = /^\d+$/.test(target) ? target : `<${target.replace(/^<|>$/g, '')}>`;
        if (!status.some((q) => q.auth === bearer(tok) && q.path.includes(`/orders/${p}/`))) fail(`${tc}: cột Data ghi request bằng ${tok} tới ${target} nhưng Procedure không có`);
      }
  }

  function buildTest(r) {
    const tc = r['TC ID'];
    const tmp = r['Mã tạm'].match(/-(G\d|SV)-(\d+)$/);
    if (!tmp) fail(`${tc}: không đọc được lượt từ Mã tạm "${r['Mã tạm']}"`);
    const t = { tc, title: r['TC Title'], luot: tmp[1].toLowerCase(), num: tmp[2] };
    const data = parseData(tc, r['Data']);
    const used = {};

    // Bước → request / bước cục bộ / nhóm đồng thời
    const steps = r['Procedure / Step']
      .split('\n')
      .filter((l) => l.trim() !== '')
      .map((l) => {
        const m = l.match(/^(B\d+)\. (.+)$/);
        if (!m) fail(`${tc}: dòng Procedure không có dạng "Bn. …": "${l}"`);
        const id = m[1];
        const out = parseLine({ tc, id, data, t, used }, m[2]);
        const step = { id, text: m[2] };
        if (out.local) step.local = { ...out.local, checks: [] };
        else if (out.conc) step.conc = out.conc;
        else step.req = { ...out, step: id, checks: [], line: m[2] };
        return step;
      });
    const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
    const reqs = steps.filter((s) => s.req).map((s) => s.req);

    // Bước cục bộ gắn vào request kế tiếp; nhóm đồng thời gắn vào request đứng trước.
    let host = null;
    let pendingLocal = [];
    for (const s of steps) {
      if (s.local) pendingLocal.push(s);
      else if (s.conc) {
        if (!host) fail(`${tc} ${s.id}: nhóm request đồng thời không có request đứng trước để gắn vào`);
        host.concurrent = s.conc;
      } else {
        s.req.local = pendingLocal;
        pendingLocal = [];
        host = s.req;
      }
    }
    if (pendingLocal.length) fail(`${tc}: bước cục bộ ${pendingLocal.map((s) => s.id).join(', ')} không có request nào đứng sau`);

    // Tài khoản riêng: mọi tên xuất hiện ở bước đăng ký
    const accounts = {};
    for (const q of reqs) if (q.register) accounts[q.register] = { email: DEF.email(t.luot, t.num, q.register), password: DEF.password };
    for (const q of reqs) if (q.acct && !accounts[q.acct]) fail(`${tc} ${q.step}: đăng nhập tài khoản ${q.acct} nhưng test không đăng ký tài khoản này`);

    // Assertion: "<bước> [mức] nội dung; [mức] nội dung"
    let count = 0;
    const aliasOf = DEF.alias[tc] || {};
    const attach = (id, c) => {
      const s = byId[id];
      const check = { name: `${tc} ${id} [${c.level}] ${c.text}`, k: c.rule.k };
      if (c.rule.a !== undefined) check.a = JSON.parse(JSON.stringify(c.rule.a));
      if (c.level === 'SETUP') check.setup = true;
      if (c.rule.at && c.rule.at !== id) fail(`${tc} ${id}: assertion "${c.text}" phải nằm ở ${c.rule.at}`);
      if (check.a && check.a.put && !/^B\d+$/.test(check.a.put)) {
        if (!aliasOf[check.a.put]) fail(`${tc}: chưa định nghĩa "${check.a.put}" là bước nào (alias ở postman/defs/api3_status.js)`);
        check.a.put = aliasOf[check.a.put];
      }
      if (c.rule.dataBody) {
        const want = s.req && s.req.body;
        if (want === undefined) fail(`${tc} ${id}: assertion về body thực gửi đi nhưng bước không có body`);
        if (check.a.body !== null && check.a.body !== want) fail(`${tc} ${id}: body nêu trong assertion khác body ở cột Data`);
        check.a.body = want;
      }
      for (const ref of JSON.stringify(check.a || '').match(/"B\d+"/g) || []) if (!byId[ref.slice(1, -1)]) fail(`${tc}: assertion nhắc ${ref} nhưng Procedure không có bước này`);
      count++;
      if (s.conc) {
        if (!/^conc/.test(check.k)) fail(`${tc} ${id}: phép kiểm ${check.k} chưa áp dụng được cho nhóm request đồng thời`);
        s.conc.checks.push(check);
      } else if (/^conc/.test(check.k)) fail(`${tc} ${id}: phép kiểm ${check.k} chỉ dùng cho nhóm request đồng thời`);
      else if (s.local) {
        if (!['token_role'].includes(check.k)) fail(`${tc} ${id}: phép kiểm ${check.k} không dùng được ở bước cục bộ (không có response)`);
        s.local.checks.push(check);
      } else s.req.checks.push(check);
    };
    for (const raw of r['Expected Result'].split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      const m = line.match(new RegExp(`^(B\\d+) (\\[(?:${LEVELS})\\] .+)$`));
      if (!m) fail(`${tc}: không đọc được dòng Expected Result (API-3 ghi mỗi bước một dòng): "${line}"`);
      if (!byId[m[1]]) fail(`${tc}: Expected Result nhắc ${m[1]} nhưng Procedure không có bước này`);
      for (const seg of m[2].split(new RegExp(`; (?=\\[(?:${LEVELS})\\] )`))) attach(m[1], parseCheck(tc, seg));
    }
    for (const s of steps) {
      if (s.conc && !s.conc.checks.length) fail(`${tc} ${s.id}: nhóm request đồng thời không có assertion nào`);
      if (s.local && !s.local.checks.length) fail(`${tc} ${s.id}: bước cục bộ không có assertion nào`);
      if (s.req && !s.req.checks.length) fail(`${tc} ${s.id}: request không có assertion nào`);
    }
    checkData(tc, data, reqs, used);

    // Request
    const items = [];
    let first = true;
    const order = (list) => [...list.filter((c) => c.setup), ...list.filter((c) => !c.setup)];
    for (const q of reqs) {
      const pre = { tc, step: q.step, num: t.num, path: q.path };
      if (first) {
        pre.first = true;
        pre.accounts = accounts;
      }
      if (q.body !== undefined) pre.body = q.body;
      if (q.auth !== undefined && q.auth !== null) pre.auth = q.auth;
      if (q.wait) pre.wait = q.wait;
      if (q.local.length) pre.local = q.local.map((s) => ({ step: s.id, forge: s.local, checks: order(s.local.checks) }));
      const post = { tc, step: q.step, checks: order(q.checks) };
      for (const k of ['register', 'regVar', 'saveToken', 'forge', 'products', 'saveBody', 'orderVar', 'orderTotalVar', 'orderVars', 'newOrderVar']) if (q[k] !== undefined) post[k] = q[k];
      if (q.concurrent) post.concurrent = { ...q.concurrent, checks: order(q.concurrent.checks) };
      const itemId = `${tc}-${q.step}`;
      if (q.repeat) post.repeat = { n: q.repeat, id: itemId };

      const header = [];
      if (q.ct) header.push({ key: 'Content-Type', value: q.ct });
      if (q.auth !== undefined && q.auth !== null) header.push({ key: 'Authorization', value: '{{stepAuth}}' });
      const request = { method: q.method, header, url: '{{baseUrl}}{{stepPath}}' };
      if (q.body !== undefined) request.body = { mode: 'raw', raw: '{{stepBody}}' };
      const label = [...q.local.map((s) => `${s.id}. (cục bộ) ${s.text}`), `${q.step}. ${q.line}`, ...(q.concurrent ? [`${q.concurrent.step}. ${byId[q.concurrent.step].text}`] : [])].join(' | ');
      const item = {
        id: itemId,
        name: label.length > 150 ? label.slice(0, 147) + '…' : label,
        event: [
          {
            listen: 'prerequest',
            script: script(pre.wait ? [`var waitMs = lib.stPre(pm, ${JSON.stringify(pre)});`, 'if (waitMs > 0) setTimeout(function () {}, waitMs);'] : [`lib.stPre(pm, ${JSON.stringify(pre)});`]),
          },
          { listen: 'test', script: script([`lib.stTest(pm, ${JSON.stringify(post)});`]) },
        ],
        request,
      };
      // Request có body nhưng không có Content-Type: tắt header Content-Type mà Postman tự thêm.
      if (q.noCt) item.protocolProfileBehavior = { disabledSystemHeaders: { 'content-type': true } };
      items.push(item);
      first = false;
    }
    return { t, folder: { name: `${tc} ${t.title}`, item: items }, assertions: count, requests: items.length };
  }

  const groups = DEF.folders.map((f) => ({ name: f.name, key: f.key, match: f.match, item: [], tests: 0, assertions: 0, requests: 0 }));
  for (const r of csvRows) {
    const built = buildTest(r);
    const g = groups.find((x) => x.match(built.t));
    if (!g) fail(`${built.t.tc}: không folder nào nhận test này`);
    g.item.push(built.folder);
    g.tests++;
    g.assertions += built.assertions;
    g.requests += built.requests;
  }
  return groups;
};
