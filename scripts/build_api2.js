// Phần của scripts/build_collection.js cho API-2 (POST /api/checkout): đọc testcases/api2_checkout.csv
// và dựng mỗi test thành một folder, mỗi bước thành một request (bước viết gộp: một request cho mỗi việc).
// Không chạy riêng; build_collection.js gọi `build`.
//
// Bước nào của cột Procedure không khớp mẫu nào ở STEP_PATTERNS, hoặc dòng Expected Result nào không khớp
// luật nào ở postman/defs/assertion_rules.js, thì build dừng: không có bước hay assertion nào bị bỏ sót âm thầm.
const LEVELS = 'SETUP|TL|CC|SL|INFO';

module.exports.build = function build({ csvRows, DEF, applyRules, fail, script }) {
  // ---- Cột Data ----
  // "Header `Authorization` của B6: `…`", "B6: `…`", "B6 không có header `Authorization`", "B6 không có body",
  // "B4: Header `Authorization: …`, body `…`", "B3: Không có header `Authorization`, body `…`", "K lần lượt là: `a`, `b`"
  function parseData(tc, data) {
    const out = { body: {}, auth: {}, noAuth: {}, noBody: {}, keys: null };
    for (const line of data.split('\n')) {
      let m;
      if ((m = line.match(/^Header `Authorization` của (B\d+)(?: \([^)]*\))?: `([^`]*)`(?: \([^)]*\))?$/))) out.auth[m[1]] = m[2];
      else if ((m = line.match(/^(B\d+): Header `Authorization: ([^`]*)`, body `([^`]*)`$/))) {
        out.auth[m[1]] = m[2];
        out.body[m[1]] = m[3];
      } else if ((m = line.match(/^(B\d+): Không có header `Authorization`, body `([^`]*)`$/))) {
        out.noAuth[m[1]] = true;
        out.body[m[1]] = m[2];
      } else if ((m = line.match(/^(B\d+) không có header `Authorization`$/))) out.noAuth[m[1]] = true;
      else if ((m = line.match(/^(B\d+) không có body$/))) out.noBody[m[1]] = true;
      else if ((m = line.match(/^K lần lượt là: (.+)$/))) out.keys = [...m[1].matchAll(/`([^`]+)`/g)].map((x) => x[1]);
      else if ((m = line.match(/^(B\d+)(?: \([^)]*\))?: `([^`]*)`(?: \([^)]*\)|, header `[^`]*`)?$/))) out.body[m[1]] = m[2];
      else if (line.trim() !== '') fail(`${tc}: không đọc được dòng của cột Data: "${line}"`);
    }
    return out;
  }

  // ---- Cột Procedure ----
  // Việc phải làm với response, ghi sau dấu "; " của một bước.
  function parseActions(tc, id, req, tail) {
    for (const act of tail.split('; ').filter(Boolean)) {
      let m;
      if ((m = act.match(/^lưu body là `(\w+)`$/))) req.saveBody = m[1];
      else if ((m = act.match(/^đặt (\w+) = tổng của \(`quantity` của dòng × `price` ở B\d+ của sản phẩm có `id` đó\) trên mọi dòng$/))) req.sumVar = m[1];
      else fail(`${tc} ${id}: không hiểu phần "${act}" của bước`);
    }
  }

  const PRODUCT_ACTIONS = {
    'lấy phần tử đầu làm P': { take: ['P'] },
    'lấy phần tử đầu làm P, phần tử thứ hai làm P2': { take: ['P', 'P2'] },
    'lấy phần tử đầu làm P; đặt T = 2 × `P.price`': { take: ['P'], mul: { T: 2 } },
    'lấy phần tử đầu làm P; đặt T = 2 × `P.price`, TB = 3 × `P.price`': { take: ['P'], mul: { T: 2, TB: 3 } },
    'lấy `category_id` của phần tử đầu làm `<cat>`': { cat: true },
  };

  // Mỗi mẫu: biểu thức khớp TRỌN dòng (đã bỏ "[SETUP] " và nhãn "Tạo sản phẩm riêng Q: "…) và hàm dựng request.
  const STEP_PATTERNS = [
    {
      re: /^Đăng ký (\w): `POST \/api\/register` với `(\{[^`]*\})`(?:; lưu `id` trong response là `<id\w>`)?\.$/,
      make: (m) => ({ method: 'POST', path: '/api/register', body: m[2], register: m[1] }),
    },
    {
      re: /^Đăng nhập (\w)(?: lần nữa)?: `POST \/api\/login` với email và mật khẩu (?:đúng )?của \w; lưu `token` là `(\w+)`\.$/,
      make: (m) => ({ method: 'POST', path: '/api/login', body: `{"email": "<${m[1]}>", "password": ${JSON.stringify(DEF.password)}}`, saveToken: m[2], acct: m[1] }),
    },
    {
      re: /^Đăng nhập admin(?: seed)?: `POST \/api\/login` với `(\{[^`]*\})`; lưu `token` là `(\w+)`\.$/,
      make: (m) => ({ method: 'POST', path: '/api/login', body: m[1], saveToken: m[2] }),
    },
    {
      re: /^`POST \/api\/login` với email và mật khẩu đúng của (\w)\.$/,
      make: (m) => ({ method: 'POST', path: '/api/login', body: `{"email": "<${m[1]}>", "password": ${JSON.stringify(DEF.password)}}`, acct: m[1] }),
    },
    {
      re: /^`GET \/api\/products`; (.+)\.$/,
      make: (m, ctx) => {
        const act = PRODUCT_ACTIONS[m[1]];
        if (!act) fail(`${ctx.tc} ${ctx.id}: không hiểu việc phải làm với danh sách sản phẩm: "${m[1]}"`);
        return { method: 'GET', path: '/api/products', products: act };
      },
    },
    {
      re: /^`GET \/api\/products\?search=([^`]+)`(; lưu `id` của phần tử tìm được là `<idQ>`)?\.$/,
      make: (m, ctx) => {
        ctx.t.nameQ = m[1];
        return { method: 'GET', path: '/api/products?search=' + m[1], products: m[2] ? { saveQ: true } : {} };
      },
    },
    {
      // Checkout (và method khác trên cùng đường dẫn): header và body lấy theo lời mô tả của bước và cột Data.
      re: /^Gửi `(POST|PUT|GET) \/api\/checkout`(.*)\.$/,
      make: (m, ctx) => {
        const { tc, id, data } = ctx;
        const req = { method: m[1], path: '/api/checkout', keepSent: true };
        let rest = m[2].replace(/ \((?:Postman|trường hợp lỗi)[^()]*(?:\([^()]*\)[^()]*)*\)/g, '');
        const take = (re) => {
          const hit = rest.match(re);
          if (hit) rest = rest.replace(re, '');
          return hit;
        };
        let h;
        if (take(/ 5 lần liên tiếp, mỗi lần một token ký bằng một khóa ở cột Data/)) {
          if (!data.keys) fail(`${tc} ${id}: bước cần danh sách khóa K ở cột Data`);
          req.keys = data.keys;
        }
        if ((h = take(/header `Content-Type: ([^`]+)`/))) req.ct = h[1];
        if (take(/không có header `Authorization`/)) {
          if (!data.noAuth[id]) fail(`${tc} ${id}: bước không gửi Authorization nhưng cột Data không ghi "${id} không có header \`Authorization\`"`);
          req.auth = null;
        } else if (take(/header `Authorization` có mặt với giá trị rỗng/)) {
          if (data.auth[id] !== '') fail(`${tc} ${id}: bước gửi Authorization rỗng nhưng cột Data ghi giá trị khác`);
          req.auth = '';
        } else if ((h = take(/header `Authorization: ([^`]+)`/))) {
          if (data.auth[id] !== undefined && data.auth[id] !== h[1]) fail(`${tc} ${id}: Authorization ở Procedure khác ở cột Data`);
          req.auth = h[1];
        } else if (take(/header `Authorization`(?: ở cột Data)?/)) {
          if (data.auth[id] === undefined) fail(`${tc} ${id}: bước lấy Authorization ở cột Data nhưng cột Data không ghi`);
          req.auth = data.auth[id];
        } else fail(`${tc} ${id}: bước không nói gì về header Authorization`);
        if (take(/không có body/)) {
          if (!data.noBody[id]) fail(`${tc} ${id}: bước không có body nhưng cột Data không ghi "${id} không có body"`);
        } else if (take(/body(?: thô(?: nguyên văn)?)? ở cột Data/)) {
          if (data.body[id] === undefined) fail(`${tc} ${id}: bước lấy body ở cột Data nhưng cột Data không ghi`);
          req.body = data.body[id];
        } else fail(`${tc} ${id}: bước không nói gì về body`);
        if (!/^(?:[ ,]|và|với)*$/.test(rest)) fail(`${tc} ${id}: còn phần chưa hiểu trong bước: "${rest}"`);
        if (req.body !== undefined && !req.ct) fail(`${tc} ${id}: bước có body nhưng không ghi Content-Type`);
        return req;
      },
    },
    {
      // Request thường: `METHOD /đường dẫn` [với header `Authorization: Bearer <token>`][, body `…` | , body ở cột Data][; việc phải làm]
      re: /^(?:Gửi )?`(GET|POST|PUT|DELETE) (\/api\/[^`?]*)`(?: với header `Authorization: (Bearer <\w+>)`)?(?:, body (?:`([^`]*)`|(ở cột Data)))?((?:; [^;]+)*)\.$/,
      make: (m, ctx) => {
        const req = { method: m[1], path: m[2] };
        if (m[3]) req.auth = m[3];
        if (m[4] !== undefined) req.body = m[4];
        else if (m[5]) {
          if (ctx.data.body[ctx.id] === undefined) fail(`${ctx.tc} ${ctx.id}: bước lấy body ở cột Data nhưng cột Data không ghi`);
          req.body = ctx.data.body[ctx.id];
        }
        if (req.body !== undefined) req.ct = 'application/json';
        if (req.path === '/api/checkout') req.keepSent = true;
        parseActions(ctx.tc, ctx.id, req, m[6].replace(/^; /, ''));
        return req;
      },
    },
  ];

  function parseLine(ctx, text) {
    const body = text.replace(/^\[SETUP\] /, '').replace(/^(?:Tạo sản phẩm riêng Q|Admin đổi giá Q|Admin xóa Q): /, '');
    for (const p of STEP_PATTERNS) {
      const m = body.match(p.re);
      if (!m) continue;
      const req = p.make(m, ctx);
      // Request dựng tiền điều kiện và đọc lại có body thì gửi JSON; bước checkout luôn ghi rõ Content-Type.
      if (req.body !== undefined && !req.ct) req.ct = 'application/json';
      return req;
    }
    return fail(`${ctx.tc} ${ctx.id}: không hiểu bước "${text}"; thêm định nghĩa vào postman/defs/api2_checkout.js`);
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

  function buildTest(r) {
    const tc = r['TC ID'];
    const tmp = r['Mã tạm'].match(/-(G\d|SV)-(\d+)$/);
    if (!tmp) fail(`${tc}: không đọc được lượt từ Mã tạm "${r['Mã tạm']}"`);
    const t = { tc, title: r['TC Title'], luot: tmp[1].toLowerCase(), num: tmp[2], nameQ: null };
    const data = parseData(tc, r['Data']);
    const over = DEF.steps[tc] || {};

    // Bước → danh sách request (hoặc một nhóm request đồng thời gắn vào request đứng trước)
    const steps = r['Procedure / Step']
      .split('\n')
      .filter((l) => l.trim() !== '')
      .map((l) => {
        const m = l.match(/^(B\d+)\. (.+)$/);
        if (!m) fail(`${tc}: dòng Procedure không có dạng "Bn. …": "${l}"`);
        const id = m[1];
        const ctx = { tc, id, data, t };
        const step = { id, text: m[2], reqs: [], conc: null };
        const o = over[id];
        if (o && o.concurrent) {
          if (data.body[id] === undefined || data.auth[id] === undefined) fail(`${tc} ${id}: nhóm request đồng thời cần header và body ở cột Data`);
          step.conc = { step: id, n: o.concurrent, method: o.method, path: o.path, auth: data.auth[id], body: data.body[id], checks: [] };
        } else if (o) {
          step.reqs = o.map((sub) => ({ ...parseLine(ctx, sub.line), ...(sub.saveOrderId ? { saveOrderId: sub.saveOrderId } : {}), set: sub.set, only: sub.only, extra: sub.extra || [], line: sub.line }));
        } else step.reqs = [{ ...parseLine(ctx, m[2]), extra: [], line: m[2] }];
        step.reqs.forEach((q, i) => {
          q.checks = [];
          q.step = id;
          q.label = step.reqs.length > 1 ? ` (request ${i + 1}/${step.reqs.length})` : '';
          if (q.set) q.products = { ...q.products, mul: { ...(q.products.mul || {}), ...q.set } };
        });
        return step;
      });
    const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
    const allReqs = steps.flatMap((s) => s.reqs);
    let host = null;
    for (const s of steps) {
      if (s.conc) {
        if (!host) fail(`${tc} ${s.id}: nhóm request đồng thời không có request đứng trước để gắn vào`);
        host.concurrent = s.conc;
      } else host = s.reqs[s.reqs.length - 1];
    }

    // Tài khoản riêng: mọi tên xuất hiện ở bước đăng ký
    const accounts = {};
    for (const q of allReqs) if (q.register) accounts[q.register] = { email: DEF.email(t.luot, t.num, q.register), password: DEF.password };
    for (const q of allReqs) if (q.acct && !accounts[q.acct]) fail(`${tc} ${q.step}: đăng nhập tài khoản ${q.acct} nhưng test không đăng ký tài khoản này`);

    // Assertion: "<các bước> [mức] nội dung; [mức] nội dung"
    let count = 0;
    const attach = (id, c, once) => {
      const s = byId[id];
      const name = `${tc} ${id} [${c.level}] ${c.text}`;
      const mk = (k, a) => {
        const check = { name, k };
        if (a !== undefined) check.a = a;
        if (c.level === 'SETUP') check.setup = true;
        count++;
        return check;
      };
      if (s.conc) {
        let k = c.rule.k;
        if (k === 'status_not_500') k = 'conc_not_500';
        else if (!k.startsWith('conc_')) fail(`${tc} ${id}: phép kiểm ${k} chưa áp dụng được cho nhóm request đồng thời`);
        s.conc.checks.push(mk(k, c.rule.a));
        return;
      }
      if (c.rule.k.startsWith('conc_')) fail(`${tc} ${id}: phép kiểm ${c.rule.k} chỉ dùng cho nhóm request đồng thời`);
      let targets = s.reqs.filter((q) => !q.only || q.only.test(c.text));
      if (!targets.length) fail(`${tc} ${id}: không request nào của bước nhận assertion "${c.text}"`);
      if (once) targets = [targets[targets.length - 1]];
      for (const q of targets) {
        const check = mk(c.rule.k, c.rule.a);
        check.name += q.label;
        q.checks.push(check);
      }
    };
    for (const raw of r['Expected Result'].split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      const m = line.match(new RegExp(`^(Mọi bước:|B\\d+(?:(?:, | → |–)B\\d+)*) (\\[(?:${LEVELS})\\] .+)$`));
      if (!m) fail(`${tc}: không đọc được dòng Expected Result: "${line}"`);
      let ids;
      if (m[1] === 'Mọi bước:') ids = steps.map((s) => s.id);
      else if (/→|–/.test(m[1])) {
        const [a, b] = m[1].split(/ → |–/).map((x) => Number(x.slice(1)));
        ids = [];
        for (let i = a; i <= b; i++) ids.push('B' + i);
      } else ids = m[1].split(', ');
      for (const id of ids) if (!byId[id]) fail(`${tc}: Expected Result nhắc ${id} nhưng Procedure không có bước này`);
      for (const seg of m[2].split(new RegExp(`; (?=\\[(?:${LEVELS})\\] )`))) {
        const c = parseCheck(tc, seg);
        // Bước mà assertion nhắc tới ("ở B7", "body của B6") phải có trong Procedure
        for (const ref of JSON.stringify(c.rule.a || '').match(/"B\d+"/g) || []) if (!byId[ref.slice(1, -1)]) fail(`${tc}: assertion nhắc ${ref} nhưng Procedure không có bước này`);
        if (c.rule.once) attach(ids[ids.length - 1], c, true);
        else for (const id of ids) attach(id, c, false);
      }
    }
    // Assertion mà cột Procedure nêu bằng lời (định nghĩa ở postman/defs/api2_checkout.js)
    for (const q of allReqs)
      for (const e of q.extra) {
        const c = parseCheck(tc, e);
        const check = { name: `${tc} ${q.step} [${c.level}] ${c.text}${q.label}`, k: c.rule.k };
        if (c.rule.a !== undefined) check.a = c.rule.a;
        if (c.level === 'SETUP') check.setup = true;
        q.checks.push(check);
        count++;
      }
    for (const s of steps) {
      if (s.conc && !s.conc.checks.length) fail(`${tc} ${s.id}: nhóm request đồng thời không có assertion nào`);
      for (const q of s.reqs) if (!q.checks.length) fail(`${tc} ${s.id}${q.label}: request không có assertion nào`);
    }

    // Request
    const items = [];
    let first = true;
    for (const q of allReqs) {
      const keys = q.keys || [null];
      keys.forEach((key, i) => {
        const suffix = keys.length > 1 ? ` (lần ${i + 1}/${keys.length})` : '';
        const all = q.checks.map((c) => ({ ...c, name: c.name + suffix }));
        const checks = [...all.filter((c) => c.setup), ...all.filter((c) => !c.setup)];
        const pre = { tc, step: q.step, num: t.num, path: q.path };
        if (first) {
          pre.first = true;
          pre.accounts = accounts;
          if (t.nameQ) pre.nameQ = t.nameQ;
        }
        if (q.body !== undefined) pre.body = q.body;
        if (q.auth !== undefined && q.auth !== null) pre.auth = q.auth;
        if (q.keepSent) pre.keepSent = true;
        if (key !== null) pre.key = key;
        const post = { tc, step: q.step, checks };
        for (const k of ['register', 'saveToken', 'products', 'saveBody', 'sumVar', 'saveOrderId']) if (q[k] !== undefined) post[k] = q[k];
        if (q.concurrent && i === keys.length - 1) post.concurrent = q.concurrent;

        const header = [];
        if (q.ct) header.push({ key: 'Content-Type', value: q.ct });
        if (q.auth !== undefined && q.auth !== null) header.push({ key: 'Authorization', value: '{{stepAuth}}' });
        const request = { method: q.method, header, url: '{{baseUrl}}{{stepPath}}' };
        if (q.body !== undefined) request.body = { mode: 'raw', raw: '{{stepBody}}' };
        const label = `${q.step}${q.label}. ${q.line}` + (q.concurrent ? ` | ${q.concurrent.step}. ${byId[q.concurrent.step].text}` : '');
        items.push({
          name: (label.length > 150 ? label.slice(0, 147) + '…' : label) + suffix,
          event: [
            { listen: 'prerequest', script: script([`lib.ckPre(pm, ${JSON.stringify(pre)});`]) },
            { listen: 'test', script: script([`lib.ckTest(pm, ${JSON.stringify(post)});`]) },
          ],
          request,
        });
        first = false;
      });
    }
    return { t, folder: { name: `${tc} ${t.title}`, item: items }, assertions: count, requests: items.length };
  }

  const groups = DEF.folders.map((f) => ({ name: f.name, match: f.match, item: [], tests: 0, assertions: 0, requests: 0 }));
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
