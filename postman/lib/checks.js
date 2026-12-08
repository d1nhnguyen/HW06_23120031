// Thư viện assertion dùng chung cho các test của collection.
// File này là NGUỒN; scripts/build_collection.js chép nó vào script cấp folder của collection.
// Không sửa bản trong postman/collection.json.
//
// Quy ước tên assertion: "<mã TC> <bước> [<mức>] <nội dung>", mức là SETUP, TL, CC, SL hoặc INFO.
// [SETUP] fail  → các assertion còn lại của test bị bỏ qua (skip) và test được tính là Blocked.
lib = (function () {
  // `pm` của script cấp folder (nơi thư viện được nạp) không phải `pm` của request đang chạy:
  // biến đặt qua nó không tới được request. Vì vậy mỗi hàm công khai nhận `pm` của script gọi nó.
  var pm = null;
  var SCHEMAS = /*__SCHEMAS__*/ {};
  var STACK_TRACE = [/\bat\s+[^\n]*:\d+:\d+/, /node_modules/, /\.js:\d+/];
  var SKIP = '__SKIP__';
  var STATE_KEY = 'tcState';

  function baseUrl() {
    return pm.variables.replaceIn('{{baseUrl}}');
  }

  // Thay các chỗ giữ chỗ trong mẫu dữ liệu của test.
  //   <hậu tố>       dấu thời gian mili giây của lần chạy test này
  //   <số test>      số thứ tự của test trong lượt sinh (dùng trong email tài khoản riêng)
  //   <R>, <Q>, ...  email của tài khoản mang tên đó; <R:url> là bản đã mã hóa URL
  //   <email của R>  như <R>
  //   <idR>, <idQ>   id nhận được khi đăng ký tài khoản đó
  //   <rep:X:N>      chuỗi X lặp N lần (dùng cho các giá trị biên độ dài)
  function expand(tpl, ctx) {
    var out = String(tpl)
      .replace(/<rep:([^:>]+):(\d+)>/g, function (_, s, n) {
        return s.repeat(Number(n));
      })
      .split('<hậu tố>')
      .join(ctx.sfx)
      .split('<số test>')
      .join(ctx.num || '');
    var acc = ctx.accounts || {};
    if (ctx.R && !acc.R) acc = { R: { email: ctx.R } };
    Object.keys(acc).forEach(function (k) {
      var a = acc[k];
      out = out
        .split('<' + k + ':url>')
        .join(encodeURIComponent(a.email))
        .split('<' + k + '>')
        .join(a.email)
        .split('<email của ' + k + '>')
        .join(a.email)
        .split('<id' + k + '>')
        .join(a.id === undefined ? 'null' : String(a.id));
    });
    return out;
  }

  function parse(text) {
    try {
      return JSON.parse(text);
    } catch (e) {
      return undefined;
    }
  }

  function bodyJson() {
    return parse(pm.response.text());
  }

  function isObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function hasToken() {
    var b = bodyJson();
    return isObject(b) && Object.prototype.hasOwnProperty.call(b, 'token');
  }

  function isRejected(code, text) {
    var b = parse(text);
    return !(code >= 200 && code <= 299) && !(isObject(b) && Object.prototype.hasOwnProperty.call(b, 'token'));
  }

  function user() {
    var b = bodyJson();
    pm.expect(b, 'body phải là JSON object').to.be.an('object');
    pm.expect(b.user, '`user` phải là object').to.be.an('object');
    return b.user;
  }

  function expectToken() {
    var b = bodyJson();
    pm.expect(isObject(b) && typeof b.token === 'string' && b.token.length > 0, 'cần `token` là chuỗi không rỗng').to.equal(true);
    return b.token;
  }

  // Giải mã một phần (0 = header, 1 = payload) của JWT trong response hiện tại.
  function jwtPart(i) {
    var parts = expectToken().split('.');
    pm.expect(parts.length, 'token phải có ba phần').to.equal(3);
    var s = parts[i].replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var obj = parse(atob(s));
    pm.expect(obj, 'phần ' + (i + 1) + ' của token phải giải mã được thành JSON object').to.be.an('object');
    return obj;
  }

  function noStackTrace() {
    var raw = pm.response.text();
    STACK_TRACE.forEach(function (re) {
      pm.expect(re.test(raw), 'body có dấu hiệu stack trace: ' + re).to.equal(false);
    });
  }

  function errorBody() {
    var b = bodyJson();
    pm.expect(isObject(b), 'body phải là JSON object, nhận: ' + pm.response.text().slice(0, 120)).to.equal(true);
    var ok = ['message', 'error'].some(function (k) {
      return typeof b[k] === 'string' && b[k].trim().length > 0;
    });
    pm.expect(ok, 'cần `message` hoặc `error` là chuỗi không rỗng').to.equal(true);
    noStackTrace();
  }

  function messageOf(text) {
    var b = parse(text);
    if (!isObject(b)) return undefined;
    return b.message !== undefined ? b.message : b.error;
  }

  function saved(c, step) {
    var r = c.st.resp[step];
    pm.expect(r, 'chưa có response của ' + step).to.be.an('object');
    return r;
  }

  function responseContentType() {
    return String(pm.response.headers.get('Content-Type') || '');
  }

  // Header thực gửi đi: bỏ các header bị tắt (ví dụ header tự sinh đã tắt bằng disabledSystemHeaders).
  function sentHeaders() {
    return pm.request.headers.toObject(true);
  }

  // Mỗi phép kiểm ném lỗi khi không đạt. `a` là tham số lấy từ dòng Expected Result của CSV,
  // `c` là ngữ cảnh { st: trạng thái của test đang chạy }.
  var CHECKS = {
    status_eq: function (a) {
      pm.expect(pm.response.code).to.equal(a);
    },
    status_in: function (a) {
      pm.expect(pm.response.code).to.be.oneOf(a);
    },
    status_4xx: function () {
      pm.expect(pm.response.code).to.be.within(400, 499);
    },
    status_2xx: function () {
      pm.expect(pm.response.code).to.be.within(200, 299);
    },
    status_not_500: function () {
      pm.expect(pm.response.code).to.not.equal(500);
    },
    no_token: function () {
      pm.expect(hasToken(), 'body có trường `token`').to.equal(false);
    },
    status_no_token: function (a) {
      pm.expect(pm.response.code).to.equal(a);
      pm.expect(hasToken(), 'body có trường `token`').to.equal(false);
    },
    // "Bị từ chối": mã không thuộc 2xx VÀ body không có token.
    rejected: function () {
      pm.expect(pm.response.code, 'mã phải ngoài 2xx').to.not.be.within(200, 299);
      pm.expect(hasToken(), 'body có trường `token`').to.equal(false);
    },
    error_body: errorBody,
    status_eq_error_body: function (a) {
      pm.expect(pm.response.code).to.equal(a);
      errorBody();
    },
    not500_no_stack: function () {
      pm.expect(pm.response.code).to.not.equal(500);
      noStackTrace();
    },
    // `a`: các chuỗi không được có trong body; "at " nghĩa là dòng bắt đầu bằng "at ".
    not500_no_leak: function (a) {
      pm.expect(pm.response.code).to.not.equal(500);
      var raw = pm.response.text();
      var found = a.filter(function (s) {
        return s === 'at ' ? /^\s*at /m.test(raw) : raw.toLowerCase().indexOf(s.toLowerCase()) !== -1;
      });
      pm.expect(found, 'body chứa: ' + found.join(', ')).to.have.lengthOf(0);
    },
    status_200_token: function () {
      pm.expect(pm.response.code).to.equal(200);
      expectToken();
    },
    status_200_id: function () {
      pm.expect(pm.response.code).to.equal(200);
      var b = bodyJson();
      pm.expect(isObject(b) && b.id !== undefined && b.id !== null, 'response đăng ký cần có `id`').to.equal(true);
    },
    status_200_token_user: function () {
      pm.expect(pm.response.code).to.equal(200);
      var b = bodyJson();
      pm.expect(b, 'body phải là JSON object').to.be.an('object');
      pm.expect(b.token, '`token`').to.be.a('string');
      pm.expect(b.user, '`user`').to.be.an('object');
    },
    login_ok_as: function (a, c) {
      pm.expect(pm.response.code).to.equal(200);
      expectToken();
      pm.expect(user().email).to.equal(c.st.accounts[a].email);
    },
    jwt_token: function () {
      var b = bodyJson();
      pm.expect(b, 'body phải là JSON object').to.be.an('object');
      pm.expect(b.token).to.be.a('string');
      pm.expect(b.token).to.match(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    },
    user_object: function () {
      user();
    },
    user_has: function (a) {
      var u = user();
      a.forEach(function (k) {
        pm.expect(u, 'thiếu `' + k + '`').to.have.property(k);
      });
    },
    // Duyệt hết danh sách rồi mới kết luận, để thông báo nêu đủ mọi trường vi phạm.
    user_lacks: function (a) {
      var u = user();
      var found = a.filter(function (k) {
        return Object.prototype.hasOwnProperty.call(u, k);
      });
      pm.expect(found, '`user` có trường bị cấm: ' + found.join(', ')).to.have.lengthOf(0);
    },
    user_email_role: function (a) {
      var u = user();
      pm.expect(u.email).to.equal(a.email);
      pm.expect(u.role).to.equal(a.role);
    },
    user_role: function (a) {
      pm.expect(user().role).to.equal(a);
    },
    user_is_acct: function (a, c) {
      var u = user();
      var acc = c.st.accounts[a.acct];
      pm.expect(acc.id, 'chưa lưu được `id` lúc đăng ký').to.not.equal(undefined);
      pm.expect(u.id, '`user.id`').to.equal(acc.id);
      pm.expect(u.email, '`user.email`').to.equal(acc.email);
      pm.expect(u.role, '`user.role`').to.equal(a.role);
    },
    user_email_eq_R: function () {
      pm.expect(user().email).to.equal(pm.variables.get('R_email'));
    },
    user_email_ci_R: function () {
      var e = user().email;
      pm.expect(e).to.be.a('string');
      pm.expect(e.toLowerCase()).to.equal(String(pm.variables.get('R_email')).toLowerCase());
    },
    user_no_hash: function () {
      var u = user();
      var bad = Object.keys(u).filter(function (k) {
        var v = u[k];
        return typeof v === 'string' && (/^\$(2a|2b|2y)\$/.test(v) || /^\$argon2/.test(v) || /^([0-9a-f]{32}|[0-9a-f]{40}|[0-9a-f]{64})$/i.test(v));
      });
      pm.expect(bad, '`user` có giá trị dạng băm ở: ' + bad.join(', ')).to.have.lengthOf(0);
    },
    body_not_contains: function (a) {
      pm.expect(pm.response.text().indexOf(a) === -1, 'body chứa chuỗi `' + a + '`').to.equal(true);
    },
    no_key_deep: function (a) {
      var paths = [];
      (function walk(v, path) {
        if (Array.isArray(v))
          v.forEach(function (x, i) {
            walk(x, path + '[' + i + ']');
          });
        else if (isObject(v))
          Object.keys(v).forEach(function (k) {
            if (k === a) paths.push(path + '.' + k);
            walk(v[k], path + '.' + k);
          });
      })(bodyJson(), 'body');
      pm.expect(paths, 'có khóa `' + a + '` ở: ' + paths.join(', ')).to.have.lengthOf(0);
    },
    jwt_role: function (a) {
      pm.expect(jwtPart(1).role).to.equal(a);
    },
    jwt_id_eq_acct: function (a, c) {
      var p = jwtPart(1);
      var id = p.id !== undefined ? p.id : p.userId;
      pm.expect(id, 'payload cần có `id` hoặc `userId`').to.not.equal(undefined);
      pm.expect(c.st.accounts[a].id, 'chưa lưu được `id` lúc đăng ký').to.not.equal(undefined);
      pm.expect(id).to.equal(c.st.accounts[a].id);
    },
    jwt_no_password: function (a) {
      var p = jwtPart(1);
      pm.expect(p, 'payload có khóa `password`').to.not.have.property('password');
      pm.expect(JSON.stringify(p).indexOf(a) === -1, 'payload chứa chuỗi `' + a + '`').to.equal(true);
    },
    jwt_alg: function () {
      var h = jwtPart(0);
      pm.expect(h.alg, 'header cần có `alg`').to.be.a('string');
      pm.expect(h.alg.toLowerCase()).to.not.equal('none');
    },
    jwt_exp: function () {
      var p = jwtPart(1);
      pm.expect(p.exp, 'payload cần có `exp`').to.be.a('number');
      pm.expect(p.exp).to.be.above(Date.now() / 1000);
    },
    jwt_sig: function () {
      pm.expect(expectToken().split('.')[2] || '', 'phần chữ ký rỗng').to.not.equal('');
    },
    // Đúng một trong hai: (a) mã 4xx và không có token; (b) 200, có user và token, role = "user" ở cả hai nơi.
    either_role_user: function () {
      var code = pm.response.code;
      if (code >= 400 && code <= 499 && !hasToken()) return;
      pm.expect(code, 'không thuộc (a) 4xx không token, cũng không phải (b) 200').to.equal(200);
      expectToken();
      pm.expect(user().role, '`user.role`').to.equal('user');
      pm.expect(jwtPart(1).role, '`role` trong payload của token').to.equal('user');
    },
    // Đúng một trong hai: (a) mã 4xx và không có token; (b) 200, có token và user.email là email của tài khoản `a`.
    either_email_acct: function (a, c) {
      var code = pm.response.code;
      if (code >= 400 && code <= 499 && !hasToken()) return;
      pm.expect(code, 'không thuộc (a) 4xx không token, cũng không phải (b) 200').to.equal(200);
      expectToken();
      pm.expect(user().email, '`user.email`').to.equal(c.st.accounts[a].email);
    },
    // Chỉ áp dụng ở trường hợp (b); ở trường hợp (a) assertion được đánh dấu Skipped.
    caseb_id_acct: function (a, c) {
      if (pm.response.code !== 200 || !hasToken()) return SKIP;
      var idR = c.st.accounts[a].id;
      pm.expect(idR, 'chưa lưu được `id` lúc đăng ký').to.not.equal(undefined);
      pm.expect(user().id, '`user.id`').to.equal(idR);
      var p = jwtPart(1);
      pm.expect(p.id !== undefined ? p.id : p.userId, '`id`/`userId` trong payload').to.equal(idR);
      return undefined;
    },
    same_status_as: function (a, c) {
      pm.expect(pm.response.code).to.equal(saved(c, a).code);
    },
    same_message_as: function (a, c) {
      pm.expect(messageOf(pm.response.text()), 'thông báo ở bước này so với ' + a).to.eql(messageOf(saved(c, a).text));
    },
    same_keys_as: function (a, c) {
      var x = parse(saved(c, a).text);
      var y = bodyJson();
      pm.expect(isObject(x) && isObject(y), 'cả hai body phải là JSON object').to.equal(true);
      pm.expect(Object.keys(y).sort()).to.eql(Object.keys(x).sort());
    },
    resp_ct_json: function () {
      pm.expect(responseContentType().toLowerCase().indexOf('application/json'), 'Content-Type của response: "' + responseContentType() + '"').to.equal(0);
    },
    resp_is_json: function () {
      pm.expect(responseContentType().toLowerCase().indexOf('application/json'), 'Content-Type của response: "' + responseContentType() + '"').to.equal(0);
      pm.expect(bodyJson() !== undefined, 'body không phân giải được thành JSON: ' + pm.response.text().slice(0, 120)).to.equal(true);
    },
    schema: function (a) {
      var Ajv = require('ajv');
      pm.expect(SCHEMAS[a], 'không có schema ' + a).to.be.an('object');
      var validate = new Ajv({ allErrors: true }).compile(SCHEMAS[a]);
      var data = bodyJson();
      pm.expect(data !== undefined, 'body không phải JSON: ' + pm.response.text().slice(0, 120)).to.equal(true);
      var ok = validate(data);
      pm.expect(ok, 'không khớp schema ' + a + ': ' + JSON.stringify(validate.errors)).to.equal(true);
    },
    no_resp_header: function (a) {
      pm.expect(pm.response.headers.has(a), 'response có header ' + a + ': ' + pm.response.headers.get(a)).to.equal(false);
    },
    sent_ct_json_no_body: function () {
      var ct = String(sentHeaders()['content-type'] || '');
      pm.expect(ct, 'Content-Type của request gửi đi').to.equal('application/json');
      var b = pm.request.body;
      var empty = !b || b.isEmpty();
      pm.expect(empty, 'request gửi đi vẫn có body').to.equal(true);
    },
    sent_no_ct: function () {
      var h = sentHeaders();
      pm.expect(Object.prototype.hasOwnProperty.call(h, 'content-type'), 'request gửi đi có Content-Type: ' + h['content-type']).to.equal(false);
    },
    // [INFO]: chỉ ghi ra console, không tính pass/fail.
    info_user_extra_keys: function (a) {
      var b = bodyJson();
      var u = isObject(b) && isObject(b.user) ? b.user : {};
      var extra = Object.keys(u).filter(function (k) {
        return a.indexOf(k) === -1;
      });
      console.log('[INFO] khóa của `user` ngoài ' + a.join(', ') + ': ' + (extra.length ? extra.join(', ') : '(không có)'));
    },
    // ---- API-2 Checkout ----
    status_2xx_var: function (a, c) {
      pm.expect(pm.response.code).to.be.within(200, 299);
      if (c.spec && c.spec.saveOrderId === a) pm.expect(c.st.vars[a], 'response không có `orderId` hoặc `id` để lưu làm `' + a + '`').to.not.equal(undefined);
    },
    not_2xx: function () {
      pm.expect(pm.response.code, 'mã phải ngoài 2xx').to.not.be.within(200, 299);
    },
    rejected_no_order_info: function (a) {
      pm.expect(pm.response.code, 'mã phải ngoài 2xx').to.not.be.within(200, 299);
      var found = a.filter(function (k) {
        return deepHasKey(bodyJson(), k);
      });
      pm.expect(found, 'body có trường của đơn hàng: ' + found.join(', ')).to.have.lengthOf(0);
    },
    is_array: function () {
      bodyArray();
    },
    arr_empty: function () {
      pm.expect(bodyArray().length, 'số phần tử; body: ' + pm.response.text().slice(0, 200)).to.equal(0);
    },
    arr_len: function (a) {
      pm.expect(bodyArray().length, 'số phần tử; body: ' + pm.response.text().slice(0, 200)).to.equal(a);
    },
    arr_first_have: function (a) {
      var arr = bodyArray();
      pm.expect(arr.length, 'số phần tử').to.be.at.least(a.n);
      for (var i = 0; i < a.n; i++) {
        pm.expect(isObject(arr[i]), 'phần tử ' + i + ' phải là object').to.equal(true);
        a.keys.forEach(function (k) {
          pm.expect(arr[i], 'phần tử ' + i + ' thiếu `' + k + '`').to.have.property(k);
        });
      }
    },
    arr_each_has: function (a) {
      bodyArray().forEach(function (o, i) {
        pm.expect(isObject(o), 'phần tử ' + i + ' phải là object').to.equal(true);
        a.forEach(function (k) {
          pm.expect(o, 'đơn ' + i + ' thiếu `' + k + '`').to.have.property(k);
        });
      });
    },
    arr_one_q: function (a, c) {
      var arr = bodyArray();
      pm.expect(arr.length, 'số sản phẩm tìm được').to.equal(1);
      pm.expect(arr[0].name, '`name`').to.equal(c.st.vars.nameQ);
      pm.expect(Number(arr[0].price), '`price`').to.equal(a);
    },
    body_field_eq: function (a) {
      var b = bodyJson();
      pm.expect(isObject(b), 'body phải là JSON object, nhận: ' + pm.response.text().slice(0, 120)).to.equal(true);
      pm.expect(Number(b[a.field]), '`' + a.field + '`').to.equal(a.value);
    },
    p_price_gt: function (a, c) {
      pm.expect(Number((c.st.prod.P || {}).price), '`P.price`').to.be.above(a);
    },
    token_payload_has_any: function (a) {
      var p = jwtPart(1);
      var ok = a.some(function (k) {
        return Object.prototype.hasOwnProperty.call(p, k);
      });
      pm.expect(ok, 'payload cần có ' + a.join(' hoặc ') + '; các khóa hiện có: ' + Object.keys(p).join(', ')).to.equal(true);
    },
    cart_lines_valid: function (a, c) {
      var arr = bodyArray();
      pm.expect(arr.length, 'giỏ rỗng').to.be.above(0);
      arr.forEach(function (l, i) {
        pm.expect(isObject(l), 'dòng ' + i + ' phải là object').to.equal(true);
        pm.expect(Object.prototype.hasOwnProperty.call(c.st.prices, String(l.id)), 'dòng ' + i + ': `id` = ' + l.id + ' không trùng sản phẩm nào đã đọc').to.equal(true);
        pm.expect(Number.isInteger(l.quantity) && l.quantity > 0, 'dòng ' + i + ': `quantity` = ' + JSON.stringify(l.quantity)).to.equal(true);
      });
    },
    body_same_as_saved: function (a, c) {
      var before = savedJson(c, a);
      var now = bodyJson();
      pm.expect(now !== undefined, 'body không phải JSON: ' + pm.response.text().slice(0, 120)).to.equal(true);
      pm.expect(now, 'giỏ hiện tại so với `' + a + '`').to.eql(before);
    },
    order_id_in_body: function () {
      var id = orderIdOf(bodyJson());
      pm.expect(Number.isInteger(id) && id > 0, 'cần `orderId` hoặc `id` là số nguyên dương, nhận: ' + pm.response.text().slice(0, 160)).to.equal(true);
    },
    order_id_differs: function (a, c) {
      var id = c.st.vars[a.now];
      pm.expect(Number.isInteger(id) && id > 0, 'cần `orderId` hoặc `id` là số nguyên dương, nhận: ' + pm.response.text().slice(0, 160)).to.equal(true);
      pm.expect(id, '`' + a.now + '` so với `' + a.other + '`').to.not.equal(c.st.vars[a.other]);
    },
    orders_count: function (a) {
      var arr = bodyArray();
      pm.expect(arr.length, 'số đơn; body: ' + pm.response.text().slice(0, 300)).to.equal(a);
    },
    orders_none_with: function (a, c) {
      var v = value(a.value, c);
      var hit = bodyArray().filter(function (o) {
        return isObject(o) && Number(o[a.field]) === v;
      });
      pm.expect(hit.length, 'số đơn có `' + a.field + '` = ' + v).to.equal(0);
    },
    orders_new_count: function (a, c) {
      pm.expect(newOrders(c, a.base).length, 'số đơn có `id` không nằm trong `' + a.base + '`').to.equal(a.n);
    },
    // Danh sách hiện tại có đúng 1 đơn và các trường nêu ra giống đơn (duy nhất) đã lưu.
    orders_same_as: function (a, c) {
      var before = savedJson(c, a.base);
      pm.expect(Array.isArray(before) && before.length === 1, '`' + a.base + '` phải là mảng có đúng 1 đơn').to.equal(true);
      var now = bodyArray();
      pm.expect(now.length, 'số đơn hiện tại').to.equal(1);
      a.fields.forEach(function (f) {
        pm.expect(now[0][f], '`' + f + '`').to.eql(before[0][f]);
      });
    },
    old_orders_same: function (a, c) {
      var before = savedJson(c, a.base);
      pm.expect(Array.isArray(before), '`' + a.base + '` phải là mảng').to.equal(true);
      var now = bodyArray();
      before.forEach(function (o) {
        var same = now.filter(function (x) {
          return isObject(x) && x.id === o.id;
        });
        pm.expect(same.length, 'đơn cũ id ' + o.id + ' trong danh sách hiện tại').to.equal(1);
        a.fields.forEach(function (f) {
          pm.expect(same[0][f], 'đơn cũ id ' + o.id + ', `' + f + '`').to.eql(o[f]);
        });
      });
    },
    order_total: function (a, c) {
      pm.expect(Number(theOrder(c, a.sel).total_amount), '`total_amount`').to.equal(value(a.value, c));
    },
    order_total_in: function (a, c) {
      pm.expect(Number(theOrder(c).total_amount), '`total_amount`').to.be.oneOf(a);
    },
    order_field: function (a, c) {
      pm.expect(theOrder(c, a.sel)[a.field], '`' + a.field + '`').to.equal(a.value);
    },
    order_addr_sent: function (a, c) {
      pm.expect(theOrder(c, a.sel).shipping_address, '`shipping_address`').to.equal(sentAddress(c, a.step));
    },
    order_total_status: function (a, c) {
      var o = theOrder(c);
      pm.expect(Number(o.total_amount), '`total_amount`').to.equal(value(a.value, c));
      pm.expect(o.status, '`status`').to.equal(a.status);
    },
    order_id_eq_resp: function (a, c) {
      var id = orderIdOf(parse(saved(c, a).text));
      pm.expect(id, 'body của ' + a + ' không có `orderId` hoặc `id`').to.not.equal(undefined);
      pm.expect(theOrder(c).id, '`id` của đơn').to.equal(id);
    },
    two_orders: function (a, c) {
      var arr = bodyArray();
      pm.expect(arr.length, 'số đơn').to.equal(2);
      function byId(name) {
        var id = c.st.vars[name];
        var hit = arr.filter(function (o) {
          return isObject(o) && o.id === id;
        });
        pm.expect(hit.length, 'đơn `' + name + '` (id ' + id + ') trong danh sách').to.equal(1);
        return hit[0];
      }
      pm.expect(byId(a.old.id).status, '`status` của đơn `' + a.old.id + '`').to.equal(a.old.status);
      var n = byId(a.new.id);
      pm.expect(n.status, '`status` của đơn `' + a.new.id + '`').to.equal(a.new.status);
      pm.expect(Number(n.total_amount), '`total_amount` của đơn `' + a.new.id + '`').to.equal(value(a.new.total, c));
      pm.expect(n.shipping_address, '`shipping_address` của đơn `' + a.new.id + '`').to.equal(a.new.addr);
    },
    no_order_of_user: function (a, c) {
      var id = c.st.accounts[a].id;
      pm.expect(id, 'chưa lưu được `id` lúc đăng ký').to.not.equal(undefined);
      var hit = bodyArray().filter(function (o) {
        return isObject(o) && o.user_id === id;
      });
      pm.expect(hit.length, 'số đơn có `user_id` = ' + id).to.equal(0);
    },
    sent_auth_empty: function () {
      var h = sentHeaders();
      pm.expect(Object.prototype.hasOwnProperty.call(h, 'authorization'), 'request gửi đi không có header Authorization').to.equal(true);
      pm.expect(h.authorization, 'giá trị header Authorization gửi đi').to.equal('');
    },
    sent_no_auth: function () {
      var h = sentHeaders();
      pm.expect(Object.prototype.hasOwnProperty.call(h, 'authorization'), 'request gửi đi có Authorization: ' + h.authorization).to.equal(false);
    },
    // Đúng một trong hai: (a) checkout trả 4xx và không có gì thay đổi; (b) checkout trả 2xx và có đúng 1 đơn đúng, giỏ trống.
    // Tham số lấy từ câu Expected Result: bước checkout, bước đọc đơn, bước đọc giỏ, tên giỏ đã lưu, tổng tiền, …
    ck_consistent: function (a, c) {
      var ck = saved(c, a.ck);
      var orders = a.orders ? parse(saved(c, a.orders).text) : bodyJson();
      var isArr = Array.isArray(orders);
      var n = isArr ? orders.length : -1;
      var facts = ['mã ' + ck.code, 'số đơn ' + (isArr ? n : 'không đọc được')];
      var okA = ck.code >= 400 && ck.code <= 499 && n === 0;
      if (a.aErr) {
        var errOk = schemaErrors('Error', parse(ck.text)) === null;
        facts.push('body lỗi khớp schema Error: ' + errOk);
        okA = okA && errOk;
      }
      if (a.cart) {
        var same = _.isEqual(parse(saved(c, a.cart).text), savedJson(c, a.saved));
        facts.push('giỏ ở ' + a.cart + ' giống `' + a.saved + '`: ' + same);
        okA = okA && same;
      }
      var okB = ck.code >= 200 && ck.code <= 299 && n === 1 && isObject(orders[0]);
      if (okB) {
        var o = orders[0];
        var total = value(a.total, c);
        facts.push('total_amount ' + JSON.stringify(o.total_amount) + ' (cần ' + total + ')');
        okB = Number(o.total_amount) === total;
        if (a.status) {
          facts.push('status ' + JSON.stringify(o.status));
          okB = okB && o.status === a.status;
        }
        if (a.addr) {
          var sentA = sentAddress(c, a.ck);
          var got = o.shipping_address;
          var addrOk = a.addr === 'trim' ? typeof got === 'string' && got.trim() === String(sentA).trim() : got === sentA;
          facts.push('địa chỉ khớp (' + a.addr + '): ' + addrOk);
          okB = okB && addrOk;
        }
      }
      a.empty.forEach(function (step) {
        var cart = parse(saved(c, step).text);
        var empty = Array.isArray(cart) && cart.length === 0;
        facts.push('giỏ ở ' + step + ' trống: ' + empty);
        okB = okB && empty;
      });
      pm.expect(okA || okB, 'không thuộc (a) cũng không thuộc (b): ' + facts.join('; ')).to.equal(true);
    },
    conc_one_ok: function (a, c) {
      var codes = c.st.conc.map(function (r) {
        return r.code;
      });
      var ok = codes.filter(function (x) {
        return a.ok.indexOf(x) !== -1;
      }).length;
      var rej = codes.filter(function (x) {
        return a.rejected.indexOf(x) !== -1;
      }).length;
      pm.expect(ok === 1 && rej === codes.length - 1, 'mã nhận được: ' + codes.join(', ')).to.equal(true);
    },
    // Các phép kiểm trên nhóm request gửi đồng thời (kết quả nằm ở c.st.conc).
    conc_all_rejected: function (a, c) {
      var codes = c.st.conc.map(function (r) {
        return r.code;
      });
      var bad = c.st.conc.filter(function (r) {
        return !isRejected(r.code, r.text);
      });
      pm.expect(bad.length, 'số request không bị từ chối; mã nhận được: ' + codes.join(', ')).to.equal(0);
    },
    conc_not_500: function (a, c) {
      pm.expect(
        c.st.conc.map(function (r) {
          return r.code;
        })
      ).to.not.include(500);
    },
  };

  // Chạy danh sách assertion. Trả về true nếu có [SETUP] fail (test bị Blocked từ đó trở đi).
  function runChecks(p, checks, blocked, ctx) {
    pm = p;
    checks.forEach(function (c) {
      if (blocked) {
        pm.test.skip(c.name);
        return;
      }
      var err = null;
      var res;
      try {
        if (!CHECKS[c.k]) throw new Error('Phép kiểm chưa được hiện thực: ' + c.k);
        res = CHECKS[c.k](c.a, ctx || {});
      } catch (e) {
        err = e;
      }
      if (res === SKIP) {
        pm.test.skip(c.name);
        return;
      }
      pm.test(c.name, function () {
        if (err) throw err;
      });
      if (err && c.setup) blocked = true;
    });
    return blocked;
  }

  // ---- Test một bước, chạy data-driven (mỗi dòng dữ liệu là một test) ----

  // Pre-request: dựng body, và đăng ký tài khoản riêng R nếu test cần.
  function domainPrepare(p) {
    pm = p;
    var row = pm.iterationData.toObject();
    var ctx = { sfx: String(Date.now()), R: '' };
    pm.variables.set('setupResult', '');
    pm.variables.set('R_email', '');

    function setBody() {
      pm.variables.set('loginBody', expand(row.body, ctx));
    }

    if (!row.register) {
      setBody();
      return;
    }
    var regBody = expand(row.register, ctx);
    ctx.R = JSON.parse(regBody).email;
    pm.variables.set('R_email', ctx.R);
    setBody();
    // pm.sendRequest không đi qua pre-request cấp collection nên phải tự gắn X-Student-Id.
    var studentId = pm.collectionVariables.get('studentId');
    pm.sendRequest(
      {
        url: baseUrl() + '/api/register',
        method: 'POST',
        header: { 'Content-Type': 'application/json', 'X-Student-Id': studentId },
        body: { mode: 'raw', raw: regBody },
      },
      function (err, res) {
        var code = err ? 0 : res.code;
        pm.variables.set('setupResult', JSON.stringify({ code: code, err: err ? String(err) : '' }));
        console.log('[setup] ' + row.tc + ' POST /api/register ' + ctx.R + ' | X-Student-Id: ' + studentId + ' | mã ' + code);
      }
    );
  }

  // Test: assertion [SETUP] cho bước đăng ký (nếu có), rồi các assertion của dòng dữ liệu.
  function domainTest(p) {
    pm = p;
    var row = pm.iterationData.toObject();
    var blocked = false;
    if (row.register) {
      var s = {};
      try {
        s = JSON.parse(pm.variables.get('setupResult'));
      } catch (e) {
        s = { code: 0, err: 'không có kết quả đăng ký' };
      }
      blocked = s.code !== 200;
      pm.test(row.tc + ' B0 [SETUP] Đăng ký tài khoản riêng R nhận 200', function () {
        pm.expect(s.code, s.err || 'mã trả về của POST /api/register').to.equal(200);
      });
    }
    runChecks(pm, row.checks, blocked);
  }

  // ---- Test nhiều bước: mỗi bước một request, trạng thái của test giữ trong biến `tcState` ----

  function loadState(spec) {
    var st = parse(pm.variables.get(STATE_KEY) || '');
    if (!st || st.tc !== spec.tc || spec.first) {
      st = { tc: spec.tc, sfx: String(Date.now()), num: spec.num || '', accounts: {}, blocked: false, marks: {}, resp: {}, token: '', conc: [] };
      var defs = spec.accounts || {};
      Object.keys(defs).forEach(function (k) {
        st.accounts[k] = { email: expand(defs[k].email, st), password: defs[k].password };
      });
    }
    return st;
  }

  function saveState(st) {
    pm.variables.set(STATE_KEY, JSON.stringify(st));
  }

  // Pre-request của một bước: dựng body, query, token. Trả về số mili giây request phải chờ trước khi gửi.
  function stepPre(p, spec) {
    pm = p;
    var st = loadState(spec);
    saveState(st);
    pm.variables.set('stepBody', spec.body === undefined || spec.body === null ? '' : expand(spec.body, st));
    pm.variables.set('stepQuery', spec.query ? expand(spec.query, st) : '');
    pm.variables.set('stepToken', st.token || '');
    if (spec.wait && !st.blocked) {
      var from = st.marks[spec.wait.from];
      var remain = from ? spec.wait.s * 1000 - (Date.now() - from) : 0;
      console.log('[chờ] ' + spec.tc + ' ' + spec.step + ': gửi ở giây ' + spec.wait.s + ' kể từ response của ' + spec.wait.from + ', còn chờ ' + Math.max(0, remain) + ' ms');
      // Không gọi setTimeout ở đây: timer của thư viện thuộc script cấp folder nên không giữ được request.
      // Script của request tự chờ theo số mili giây trả về.
      return Math.max(0, remain);
    }
    return 0;
  }

  // Test của một bước: lưu response, chạy assertion của bước, rồi nhóm request đồng thời nếu có.
  function stepTest(p, spec) {
    pm = p;
    var st = loadState({ tc: spec.tc });
    var now = Date.now();
    var text = pm.response.text();
    st.marks[spec.step] = now;
    st.resp[spec.step] = { code: pm.response.code, text: text };
    var body = parse(text);
    if (spec.wait && st.marks[spec.wait.from]) {
      console.log('[chờ] ' + spec.tc + ' ' + spec.step + ': response về sau ' + (now - st.marks[spec.wait.from]) + ' ms kể từ response của ' + spec.wait.from);
    }
    if (spec.register && isObject(body) && body.id !== undefined) st.accounts[spec.register].id = body.id;
    if (spec.saveToken && pm.response.code === 200 && isObject(body) && typeof body.token === 'string') st.token = body.token;
    st.blocked = runChecks(pm, spec.checks, st.blocked, { st: st });
    saveState(st);

    var conc = spec.concurrent;
    if (!conc) return;
    if (st.blocked) {
      runChecks(pm, conc.checks, true, { st: st });
      return;
    }
    // Gửi n request cùng lúc: cả n lời gọi được phát trong cùng một lượt, không chờ nhau.
    var studentId = pm.collectionVariables.get('studentId');
    var raw = expand(conc.body, st);
    var done = 0;
    st.conc = [];
    for (var i = 0; i < conc.n; i++) {
      pm.sendRequest(
        {
          url: baseUrl() + '/api/login',
          method: 'POST',
          header: { 'Content-Type': 'application/json', 'X-Student-Id': studentId },
          body: { mode: 'raw', raw: raw },
        },
        function (err, res) {
          st.conc.push({ code: err ? 0 : res.code, text: err ? String(err) : res.text() });
          done++;
          if (done < conc.n) return;
          st.marks[conc.step] = Date.now();
          var codes = st.conc.map(function (r) {
            return r.code;
          });
          console.log('[đồng thời] ' + spec.tc + ' ' + conc.step + ': ' + conc.n + ' request, X-Student-Id: ' + studentId + ', mã nhận được: ' + codes.join(', '));
          st.blocked = runChecks(pm, conc.checks, st.blocked, { st: st });
          saveState(st);
        }
      );
    }
  }

  // ---- Phần dùng cho API-2 Checkout ----
  var _ = require('lodash');

  function bodyArray() {
    var b = bodyJson();
    pm.expect(Array.isArray(b), 'body phải là mảng JSON, nhận: ' + pm.response.text().slice(0, 160)).to.equal(true);
    return b;
  }

  function deepHasKey(v, key) {
    if (Array.isArray(v))
      return v.some(function (x) {
        return deepHasKey(x, key);
      });
    if (!isObject(v)) return false;
    return Object.keys(v).some(function (k) {
      return k === key || deepHasKey(v[k], key);
    });
  }

  function orderIdOf(b) {
    if (!isObject(b)) return undefined;
    return b.orderId !== undefined ? b.orderId : b.id;
  }

  // Số viết thẳng trong câu Expected Result, hoặc tên biến của test (T, TA, TB, T2).
  function value(v, c) {
    if (typeof v === 'number') return v;
    var x = c.st.vars[v];
    pm.expect(typeof x, 'chưa tính được `' + v + '`').to.equal('number');
    return x;
  }

  function savedJson(c, name) {
    pm.expect(c.st.saved[name], 'chưa lưu `' + name + '`').to.be.a('string');
    return parse(c.st.saved[name]);
  }

  // Các đơn của response hiện tại có `id` không nằm trong danh sách đã lưu.
  function newOrders(c, base) {
    var before = savedJson(c, base);
    pm.expect(Array.isArray(before), '`' + base + '` phải là mảng').to.equal(true);
    var ids = before.map(function (o) {
      return o.id;
    });
    return bodyArray().filter(function (o) {
      return isObject(o) && ids.indexOf(o.id) === -1;
    });
  }

  // "Đơn" của một câu Expected Result: đơn duy nhất của danh sách, hoặc đơn mới duy nhất so với danh sách đã lưu.
  function theOrder(c, base) {
    var list = base ? newOrders(c, base) : bodyArray();
    pm.expect(list.length, base ? 'số đơn mới so với `' + base + '` (cần đúng 1 để kiểm)' : 'số đơn trong danh sách (cần đúng 1 để kiểm)').to.equal(1);
    pm.expect(isObject(list[0]), 'đơn phải là object').to.equal(true);
    return list[0];
  }

  // `shipping_address` trong body đã gửi ở bước checkout.
  function sentAddress(c, step) {
    var b = parse(c.st.sent[step]);
    pm.expect(isObject(b), 'body đã gửi ở ' + step + ' không phải JSON object').to.equal(true);
    return b.shipping_address;
  }

  function schemaErrors(name, data) {
    var Ajv = require('ajv');
    var validate = new Ajv({ allErrors: true }).compile(SCHEMAS[name]);
    return data !== undefined && validate(data) ? null : validate.errors || [];
  }

  function b64url(s) {
    var CryptoJS = require('crypto-js');
    return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(s)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64urlDecode(s) {
    var CryptoJS = require('crypto-js');
    return CryptoJS.enc.Utf8.stringify(CryptoJS.enc.Base64.parse(String(s).replace(/-/g, '+').replace(/_/g, '/')));
  }

  // Payload của token sau khi đổi một trường; các trường khác và thứ tự khóa giữ nguyên.
  function forgedPayload(p, change) {
    // Test không có tokenR (hoặc payload không giải mã được) thì không có gì để sửa.
    var obj;
    try {
      obj = p ? parse(b64urlDecode(p)) : undefined;
    } catch (e) {
      obj = undefined;
    }
    if (!isObject(obj)) return '';
    change(obj);
    return b64url(JSON.stringify(obj));
  }

  // Các dạng token bị sửa hoặc giả mạo mà cột Data mô tả bằng lời; chỉ áp cho header Authorization.
  function forgeToken(s, st, key) {
    var t = String(st.tokens.tokenR || '').split('.');
    s = s.split('<tokenR với ký tự đầu của phần thứ ba bị đổi: A thành B, ký tự khác thành A>').join(t.length === 3 ? t[0] + '.' + t[1] + '.' + (t[2].charAt(0) === 'A' ? 'B' : 'A') + t[2].slice(1) : '');
    s = s.replace(/<base64url của p sau khi đổi trường định danh thành id(\w)>/g, function (_m, acct) {
      return forgedPayload(t[1], function (o) {
        o[Object.prototype.hasOwnProperty.call(o, 'id') ? 'id' : 'userId'] = (st.accounts[acct] || {}).id;
      });
    });
    s = s.split('<base64url của p sau khi đổi role thành "admin">').join(
      forgedPayload(t[1], function (o) {
        o.role = 'admin';
      })
    );
    s = s
      .split('<h>')
      .join(t[0] || '')
      .split('<p>')
      .join(t[1] || '')
      .split('<s>')
      .join(t[2] || '');
    s = s.replace(/([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\.<HMAC-SHA256 của hai phần đầu với khóa K>/g, function (_m, head) {
      var CryptoJS = require('crypto-js');
      var sig = CryptoJS.enc.Base64.stringify(CryptoJS.HmacSHA256(head, String(key))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return head + '.' + sig;
    });
    return s;
  }

  // Thay chỗ giữ chỗ trong header, body, đường dẫn của một bước của API-2.
  //   <tokenR>, <token1>, …   token đã lưu ở bước đăng nhập
  //   <P.id>, <P2.price>, …   sản phẩm đọc ở bước GET /api/products
  //   <T>, <T/2>, <T+0.5>, …  biến số của test và phép tính trên nó
  //   <h>, <p>, <s>           ba phần của tokenR; các dạng token bị sửa mô tả bằng lời ở cột Data
  function expandCk(tpl, st, key, isAuth) {
    var s = String(tpl);
    if (isAuth) s = forgeToken(s, st, key);
    s = expand(s, st);
    s = s.replace(/<base64\("([^"]*)"\)>/g, function (_m, inner) {
      return btoa(inner);
    });
    Object.keys(st.tokens).forEach(function (k) {
      s = s.split('<' + k + '>').join(st.tokens[k]);
    });
    Object.keys(st.prod).forEach(function (k) {
      var p = st.prod[k];
      s = s
        .split('<' + k + '.id>')
        .join(String(p.id))
        .split('<' + k + '.price>')
        .join(String(p.price))
        .split('<' + k + '.name>')
        .join(JSON.stringify(String(p.name)).slice(1, -1));
    });
    Object.keys(st.vars).forEach(function (k) {
      var v = st.vars[k];
      s = s.split('<' + k + '>').join(String(v));
      if (typeof v !== 'number') return;
      s = s.replace(new RegExp('<' + k + '([-+*/])([0-9.]+)>', 'g'), function (_m, op, n) {
        n = Number(n);
        return String(op === '+' ? v + n : op === '-' ? v - n : op === '*' ? v * n : v / n);
      });
    });
    return s;
  }

  function ckLoad(spec) {
    var st = parse(pm.variables.get(STATE_KEY) || '');
    if (!st || st.tc !== spec.tc || spec.first) {
      st = { tc: spec.tc, sfx: String(Date.now()), num: spec.num || '', accounts: {}, tokens: {}, vars: {}, prod: {}, prices: {}, saved: {}, resp: {}, sent: {}, blocked: false, conc: [] };
      var defs = spec.accounts || {};
      Object.keys(defs).forEach(function (k) {
        st.accounts[k] = { email: expand(defs[k].email, st), password: defs[k].password };
      });
      if (spec.nameQ) st.vars.nameQ = expand(spec.nameQ, st);
    }
    return st;
  }

  // Pre-request của một bước của API-2: dựng đường dẫn, header Authorization và body từ trạng thái của test.
  function ckPre(p, spec) {
    pm = p;
    var st = ckLoad(spec);
    var body = spec.body === undefined || spec.body === null ? '' : expandCk(spec.body, st, spec.key);
    if (spec.keepSent) st.sent[spec.step] = body;
    saveState(st);
    pm.variables.set('stepPath', encodeURI(expandCk(spec.path, st)));
    pm.variables.set('stepBody', body);
    pm.variables.set('stepAuth', spec.auth === undefined || spec.auth === null ? '' : expandCk(spec.auth, st, spec.key, true));
  }

  // Test của một bước của API-2: lưu response và các giá trị bước này phải lưu, rồi chạy assertion.
  function ckTest(p, spec) {
    pm = p;
    var st = ckLoad({ tc: spec.tc });
    var text = pm.response.text();
    var body = parse(text);
    st.resp[spec.step] = { code: pm.response.code, text: text };
    if (spec.register && isObject(body) && body.id !== undefined) st.accounts[spec.register].id = body.id;
    if (spec.saveToken && isObject(body) && typeof body.token === 'string') st.tokens[spec.saveToken] = body.token;
    if (spec.products && Array.isArray(body)) {
      body.forEach(function (x) {
        if (isObject(x) && x.id !== undefined) st.prices[String(x.id)] = Number(x.price);
      });
      (spec.products.take || []).forEach(function (name, i) {
        if (isObject(body[i])) st.prod[name] = { id: body[i].id, name: body[i].name, price: body[i].price };
      });
      var mul = spec.products.mul || {};
      Object.keys(mul).forEach(function (v) {
        if (st.prod.P) st.vars[v] = mul[v] * Number(st.prod.P.price);
      });
      if (spec.products.cat && isObject(body[0])) st.vars.cat = body[0].category_id;
      if (spec.products.saveQ && isObject(body[0])) st.vars.idQ = body[0].id;
    }
    if (spec.saveBody) st.saved[spec.saveBody] = text;
    if (spec.sumVar && Array.isArray(body)) {
      var sum = 0;
      body.forEach(function (l) {
        sum += isObject(l) ? Number(l.quantity) * st.prices[String(l.id)] : NaN;
      });
      if (!isNaN(sum)) st.vars[spec.sumVar] = sum;
    }
    if (spec.saveOrderId && orderIdOf(body) !== undefined) st.vars[spec.saveOrderId] = orderIdOf(body);
    st.blocked = runChecks(pm, spec.checks, st.blocked, { st: st, spec: spec });
    saveState(st);

    var conc = spec.concurrent;
    if (!conc) return;
    if (st.blocked) {
      runChecks(pm, conc.checks, true, { st: st, spec: spec });
      return;
    }
    // Gửi n request cùng lúc: cả n lời gọi được phát trong cùng một lượt, không chờ nhau.
    // pm.sendRequest không đi qua pre-request cấp collection nên phải tự gắn X-Student-Id.
    var studentId = pm.collectionVariables.get('studentId');
    var raw = expandCk(conc.body, st);
    var header = { 'Content-Type': 'application/json', 'X-Student-Id': studentId };
    if (conc.auth !== null && conc.auth !== undefined) header.Authorization = expandCk(conc.auth, st, null, true);
    var done = 0;
    st.conc = [];
    st.sent[conc.step] = raw;
    for (var i = 0; i < conc.n; i++) {
      pm.sendRequest({ url: baseUrl() + conc.path, method: conc.method, header: header, body: { mode: 'raw', raw: raw } }, function (err, res) {
        st.conc.push({ code: err ? 0 : res.code, text: err ? String(err) : res.text() });
        done++;
        if (done < conc.n) return;
        var codes = st.conc.map(function (r) {
          return r.code;
        });
        console.log('[đồng thời] ' + spec.tc + ' ' + conc.step + ': ' + conc.n + ' request ' + conc.method + ' ' + conc.path + ', X-Student-Id: ' + studentId + ', mã nhận được: ' + codes.join(', '));
        st.blocked = runChecks(pm, conc.checks, st.blocked, { st: st, spec: spec });
        saveState(st);
      });
    }
  }


  // ---- Phần dùng cho API-3 Status (PUT /api/admin/orders/:id/status) ----
  // Dùng chung trạng thái của test (ckLoad) và cách thay chỗ giữ chỗ (expandCk) với API-2, thêm:
  //   biến của test được thay TRƯỚC email/id của tài khoản (`<idB>` là mã đơn ở TC-STATUS-065, 072)
  //   <2 × P.price>                       hệ số × giá của sản phẩm đã đọc
  //   <base64 của "chuỗi">                base64 của chuỗi viết thẳng
  //   đường dẫn giữ nguyên các chuỗi %XX đã mã hóa sẵn ở cột Procedure / Data

  function expandSt(tpl, st, isAuth) {
    var s = String(tpl);
    Object.keys(st.vars).forEach(function (k) {
      var v = st.vars[k];
      if (typeof v === 'number')
        s = s.replace(new RegExp('<' + k + '([-+*/])([0-9.]+)>', 'g'), function (_m, op, n) {
          n = Number(n);
          return String(op === '+' ? v + n : op === '-' ? v - n : op === '*' ? v * n : v / n);
        });
      if (typeof v === 'number' || typeof v === 'string') s = s.split('<' + k + '>').join(String(v));
    });
    s = s.replace(/<(\d+) × (\w+)\.price>/g, function (_m, n, p) {
      var prod = st.prod[p];
      return prod ? String(Number(n) * Number(prod.price)) : 'null';
    });
    s = s.replace(/<base64 của "([^"]*)">/g, function (_m, inner) {
      return btoa(inner);
    });
    return expandCk(s, st, null, isAuth);
  }

  // Mã hóa đường dẫn như encodeURI nhưng giữ nguyên các chuỗi %XX có sẵn.
  function encodePath(p) {
    return String(p)
      .split(/(%[0-9A-Fa-f]{2})/)
      .map(function (part, i) {
        return i % 2 ? part : encodeURI(part);
      })
      .join('');
  }

  function jwtPayloadOf(token) {
    var parts = String(token || '').split('.');
    if (parts.length !== 3) return undefined;
    try {
      return parse(b64urlDecode(parts[1]));
    } catch (e) {
      return undefined;
    }
  }

  // Bước cục bộ: dựng token giả từ token đã lưu. Không gửi request.
  function forgeLocal(f, st) {
    var src = String(st.tokens[f.from] || '').split('.');
    var payload = jwtPayloadOf(st.tokens[f.from]);
    if (src.length !== 3 || !isObject(payload)) return;
    var CryptoJS = require('crypto-js');
    var withAdmin = function () {
      var o = JSON.parse(JSON.stringify(payload));
      o.role = 'admin';
      return b64url(JSON.stringify(o));
    };
    if (f.kind === 'roleAdmin') st.tokens[f.save] = src[0] + '.' + withAdmin() + '.' + src[2];
    else if (f.kind === 'noneRoleAdmin') st.tokens[f.save] = b64url('{"alg":"none","typ":"JWT"}') + '.' + withAdmin() + '.';
    else if (f.kind === 'noneVerbatim') st.tokens[f.save] = b64url('{"alg":"none","typ":"JWT"}') + '.' + src[1] + '.';
    else if (f.kind === 'hs256')
      f.keys.forEach(function (key, i) {
        var head = b64url('{"alg":"HS256","typ":"JWT"}') + '.' + withAdmin();
        var sig = CryptoJS.enc.Base64.stringify(CryptoJS.HmacSHA256(head, key)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        st.tokens[f.save + (i + 1)] = head + '.' + sig;
      });
    else if (f.kind === 'badSig') st.tokens[f.save] = src[0] + '.' + src[1] + '.' + (src[2].charAt(0) === 'A' ? 'B' : 'A') + src[2].slice(1);
    console.log('[cục bộ] ' + st.tc + ' ' + f.step + ': dựng ' + (f.kind === 'hs256' ? f.save + '1 → ' + f.save + f.keys.length : f.save) + ' từ ' + f.from);
  }

  // Đơn có `id` bằng biến `sel` trong một danh sách đơn.
  function orderIn(list, c, sel) {
    var id = c.st.vars[sel];
    pm.expect(id, 'chưa lưu được `' + sel + '`').to.not.equal(undefined);
    pm.expect(Array.isArray(list), 'danh sách đơn phải là mảng').to.equal(true);
    var hit = list.filter(function (o) {
      return isObject(o) && String(o.id) === String(id);
    });
    pm.expect(hit.length, 'số đơn có `id` = ' + id + ' (`' + sel + '`)').to.equal(1);
    return hit[0];
  }

  function findIn(list, c, sel) {
    var id = c.st.vars[sel];
    if (!Array.isArray(list) || id === undefined) return undefined;
    return list.filter(function (o) {
      return isObject(o) && String(o.id) === String(id);
    })[0];
  }

  function hasCode2xx(code) {
    return code >= 200 && code <= 299;
  }

  var ST = {
    order_var_field: function (a, c) {
      pm.expect(orderIn(bodyArray(), c, a.sel)[a.field], '`' + a.field + '` của đơn `' + a.sel + '`').to.equal(a.value);
    },
    order_var_field_ne: function (a, c) {
      pm.expect(orderIn(bodyArray(), c, a.sel)[a.field], '`' + a.field + '` của đơn `' + a.sel + '`').to.not.equal(a.value);
    },
    orders_all_field: function (a) {
      var arr = bodyArray();
      pm.expect(arr.length, 'số đơn').to.be.above(0);
      arr.forEach(function (o, i) {
        pm.expect(isObject(o) ? o[a.field] : undefined, '`' + a.field + '` của đơn ' + i).to.equal(a.value);
      });
    },
    order_var_total_var: function (a, c) {
      pm.expect(Number(orderIn(bodyArray(), c, a.sel).total_amount), '`total_amount` của đơn `' + a.sel + '`').to.equal(value(a.var, c));
    },
    orders_has_var: function (a, c) {
      orderIn(bodyArray(), c, a);
    },
    is_object: function () {
      pm.expect(isObject(bodyJson()), 'body phải là JSON object, nhận: ' + pm.response.text().slice(0, 160)).to.equal(true);
    },
    schema_error_body: function () {
      CHECKS.schema('Error');
      errorBody();
    },
    no_keys_deep: function (a) {
      var found = a.filter(function (k) {
        return deepHasKey(bodyJson(), k);
      });
      pm.expect(found, 'body có khóa: ' + found.join(', ')).to.have.lengthOf(0);
    },
    body_same_text: function (a, c) {
      pm.expect(c.st.saved[a], 'chưa lưu `' + a + '`').to.be.a('string');
      pm.expect(pm.response.text(), 'body so với `' + a + '`').to.equal(c.st.saved[a]);
    },
    token_role: function (a, c) {
      var p = jwtPayloadOf(c.st.tokens[a.token]);
      pm.expect(isObject(p), 'payload của `' + a.token + '` không giải mã được').to.equal(true);
      pm.expect(p.role, '`role` trong payload của `' + a.token + '`').to.equal(a.role);
    },
    tokens_differ: function (a, c) {
      pm.expect(c.st.tokens[a.a], 'chưa có `' + a.a + '`').to.be.a('string');
      pm.expect(c.st.tokens[a.a], '`' + a.a + '` so với `' + a.b + '`').to.not.equal(c.st.tokens[a.b]);
    },
    // Đúng một trong hai: (a) request đang kiểm trả 4xx, body khớp schema Error, đơn giữ trạng thái cũ;
    // (b) request đó trả 200 và đơn mang trạng thái mới.
    st_consistent: function (a, c) {
      var put = saved(c, a.put);
      var list = a.read ? parse(saved(c, a.read).text) : bodyJson();
      var o = findIn(list, c, a.sel);
      var st = o ? o.status : undefined;
      var errOk = schemaErrors('Error', parse(put.text)) === null;
      var okA = put.code >= 400 && put.code <= 499 && errOk && st === a.a;
      var okB = put.code === 200 && st === a.b;
      pm.expect(okA || okB, 'không thuộc (a) cũng không thuộc (b): mã ' + put.code + ' ở ' + a.put + ', body lỗi khớp schema Error: ' + errOk + ', `status` của đơn `' + a.sel + '`: ' + JSON.stringify(st)).to.equal(true);
    },
    // TC-STATUS-105: (a) 404 kèm body lỗi và đơn không còn trong danh sách; (b) 200 và đơn mang trạng thái mới.
    st_consistent_del: function (a, c) {
      var put = saved(c, a.put);
      var list = bodyArray();
      var o = findIn(list, c, a.sel);
      var b = parse(put.text);
      var errOk =
        isObject(b) &&
        ['message', 'error'].some(function (k) {
          return typeof b[k] === 'string' && b[k].trim().length > 0;
        });
      var okA = put.code === 404 && errOk && !o;
      var okB = put.code === 200 && !!o && o.status === a.b;
      pm.expect(okA || okB, 'không thuộc (a) cũng không thuộc (b): mã ' + put.code + ' ở ' + a.put + ', body lỗi hợp lệ: ' + errOk + ', đơn `' + a.sel + '` trong danh sách: ' + (o ? '`status` = ' + JSON.stringify(o.status) : 'không có')).to.equal(true);
    },
    total_both: function (a, c) {
      var want = value(a.var, c);
      a.steps.forEach(function (step) {
        var o = orderIn(parse(saved(c, step).text), c, a.sel);
        pm.expect(Number(o.total_amount), '`total_amount` của đơn `' + a.sel + '` ở ' + step).to.equal(want);
      });
    },
    addr_same_as: function (a, c) {
      var other = orderIn(parse(saved(c, a.other).text), c, a.sel);
      pm.expect(orderIn(bodyArray(), c, a.sel).shipping_address, '`shipping_address` so với ' + a.other).to.equal(other.shipping_address);
    },
    detail_order: function (a, c) {
      var b = bodyJson();
      pm.expect(isObject(b), 'body phải là JSON object').to.equal(true);
      pm.expect(b.status, '`status`').to.equal(a.status);
      pm.expect(String(b.id), '`id`').to.equal(String(c.st.vars[a.id]));
      pm.expect(Number(b.total_amount), '`total_amount`').to.equal(value(a.total, c));
      pm.expect(b.shipping_address, '`shipping_address`').to.equal(a.addr);
    },
    info_user_id: function (a, c) {
      var b = bodyJson();
      console.log('[INFO] ' + c.st.tc + ': `user_id` của đơn = ' + (isObject(b) && b.user_id !== undefined ? JSON.stringify(b.user_id) : '(không có)') + ', `' + a + '` = ' + JSON.stringify(c.st.vars[a]));
    },
    info_code: function (a, c) {
      console.log('[INFO] ' + c.st.tc + ': mã nhận được ' + pm.response.code);
    },
    info_headers: function (a) {
      console.log(
        '[INFO] header của response: ' +
          a
            .map(function (h) {
              return h + ' = ' + (pm.response.headers.has(h) ? JSON.stringify(pm.response.headers.get(h)) : '(không có)');
            })
            .join('; ')
      );
    },
    rep_not_500: function (a, c) {
      pm.expect(c.st.reps || [], 'mã nhận được ở các lần gửi').to.not.include(500);
    },
    info_rep_codes: function (a, c) {
      var count = {};
      (c.st.reps || []).forEach(function (x) {
        count[x] = (count[x] || 0) + 1;
      });
      console.log('[INFO] ' + c.st.tc + ': ' + (c.st.reps || []).length + ' lần gửi, số lần theo mã: ' + JSON.stringify(count) + ', có 429: ' + (count[429] ? 'có' : 'không'));
    },
    conc2_one_200: function (a, c) {
      var codes = c.st.conc.map(function (r) {
        return r.code;
      });
      var ok = codes.filter(function (x) {
        return x === 200;
      }).length;
      var rej = codes.filter(function (x) {
        return !hasCode2xx(x);
      }).length;
      pm.expect(ok === 1 && rej === codes.length - 1, 'mã nhận được: ' + c.st.conc.map(function (r) {
        return r.label + ' ' + r.code;
      }).join(', ')).to.equal(true);
    },
    // Chỉ kiểm khi có request bị từ chối; không có thì assertion được đánh dấu Skipped.
    conc2_rejected_400: function (a, c) {
      var rej = c.st.conc.filter(function (r) {
        return !hasCode2xx(r.code);
      });
      if (!rej.length) return SKIP;
      rej.forEach(function (r) {
        pm.expect(r.code, 'mã của request ' + r.label + ' bị từ chối').to.equal(400);
      });
      return undefined;
    },
    // Chỉ kiểm được khi đúng một request trả 200; trường hợp khác đánh dấu Skipped.
    race_winner: function (a, c) {
      var won = c.st.conc.filter(function (r) {
        return r.code === 200;
      });
      if (won.length !== 1) return SKIP;
      var sent = parse(won[0].sent);
      pm.expect(orderIn(bodyArray(), c, a.sel).status, '`status` của đơn (request ' + won[0].label + ' trả 200 đã gửi ' + JSON.stringify(sent && sent.status) + ')').to.equal(sent && sent.status);
      return undefined;
    },
    sent_path_eq: function (a) {
      pm.expect(pm.request.url.getPath(), 'đường dẫn thực gửi đi').to.equal(a);
    },
    sent_path_before_id: function (a, c) {
      var p = pm.request.url.getPath();
      pm.expect(p.indexOf(a.str + c.st.vars[a.sel]) !== -1, 'đường dẫn thực gửi đi: ' + p).to.equal(true);
    },
    sent_ct_body_eq: function (a, c) {
      var h = sentHeaders();
      pm.expect(String(h['content-type'] || ''), 'Content-Type của request gửi đi').to.equal(a.ct);
      var raw = pm.request.body && pm.request.body.raw !== undefined ? String(pm.request.body.raw) : '';
      pm.expect(raw, 'body thực gửi đi').to.equal(expandSt(a.body, c.st));
    },
    sent_body_count: function (a) {
      var raw = pm.request.body && pm.request.body.raw !== undefined ? String(pm.request.body.raw) : '';
      pm.expect(raw.split(a.str).length - 1, 'số lần chuỗi ' + a.str + ' trong body thực gửi đi: ' + raw).to.equal(a.n);
    },
  };
  Object.keys(ST).forEach(function (k) {
    if (CHECKS[k]) throw new Error('trùng tên phép kiểm ' + k);
    CHECKS[k] = ST[k];
  });

  // Pre-request của một bước của API-3. Trả về số mili giây request phải chờ trước khi gửi.
  function stPre(p, spec) {
    pm = p;
    var st = ckLoad(spec);
    // Bước cục bộ đứng trước request này (dựng token giả): chạy và kiểm ngay tại đây.
    (spec.local || []).forEach(function (l) {
      if (!st.blocked && l.forge) forgeLocal(l.forge, st);
      st.blocked = runChecks(pm, l.checks, st.blocked, { st: st, spec: spec });
    });
    var body = spec.body === undefined || spec.body === null ? '' : expandSt(spec.body, st);
    st.sent[spec.step] = body;
    saveState(st);
    pm.variables.set('stepPath', encodePath(expandSt(spec.path, st)));
    pm.variables.set('stepBody', body);
    pm.variables.set('stepAuth', spec.auth === undefined || spec.auth === null ? '' : expandSt(spec.auth, st, true));
    if (spec.wait && !st.blocked) {
      console.log('[chờ] ' + spec.tc + ' ' + spec.step + ': chờ ' + spec.wait + ' ms trước khi gửi');
      return spec.wait;
    }
    return 0;
  }

  // Test của một bước của API-3: lưu response và các giá trị bước này phải lưu, rồi chạy assertion.
  function stTest(p, spec) {
    pm = p;
    var st = ckLoad({ tc: spec.tc });
    var text = pm.response.text();
    var body = parse(text);
    var code = pm.response.code;

    // Gửi lặp (TC-STATUS-082): chạy lại chính request này cho tới đủ số lần, assertion kiểm ở lần cuối.
    if (spec.repeat) {
      if (!st.blocked) {
        st.reps = st.reps || [];
        st.reps.push(code);
        if (st.reps.length < spec.repeat.n) {
          saveState(st);
          pm.execution.setNextRequest(spec.repeat.id);
          return;
        }
        console.log('[lặp] ' + spec.tc + ' ' + spec.step + ': ' + st.reps.length + ' lần, mã: ' + st.reps.join(', '));
      }
    }

    st.resp[spec.step] = { code: code, text: text };
    if (spec.regVar && isObject(body) && body.id !== undefined) st.vars[spec.regVar] = body.id;
    if (spec.register && isObject(body) && body.id !== undefined) st.accounts[spec.register].id = body.id;
    if (spec.saveToken && isObject(body) && typeof body.token === 'string') st.tokens[spec.saveToken] = body.token;
    if (spec.forge && !st.blocked) forgeLocal(spec.forge, st);
    if (spec.products && Array.isArray(body)) {
      (spec.products.take || []).forEach(function (name, i) {
        if (isObject(body[i])) st.prod[name] = { id: body[i].id, name: body[i].name, price: body[i].price };
      });
      var mul = spec.products.mul || {};
      Object.keys(mul).forEach(function (v) {
        if (st.prod.P) st.vars[v] = mul[v] * Number(st.prod.P.price);
      });
    }
    if (spec.saveBody) st.saved[spec.saveBody] = text;
    var orders = Array.isArray(body) ? body : [];
    if (spec.orderVar && orders.length === 1 && isObject(orders[0])) st.vars[spec.orderVar] = orders[0].id;
    if (spec.orderTotalVar && orders.length === 1 && isObject(orders[0])) st.vars[spec.orderTotalVar] = Number(orders[0].total_amount);
    if (spec.orderVars && orders.length === 2) {
      var ids = orders
        .map(function (o) {
          return isObject(o) ? o.id : undefined;
        })
        .sort(function (x, y) {
          return x - y;
        });
      st.vars[spec.orderVars[0]] = ids[0];
      st.vars[spec.orderVars[1]] = ids[1];
    }
    if (spec.newOrderVar && typeof st.saved[spec.newOrderVar.base] === 'string') {
      var before = parse(st.saved[spec.newOrderVar.base]);
      var old = Array.isArray(before)
        ? before.map(function (o) {
            return isObject(o) ? o.id : undefined;
          })
        : [];
      var fresh = orders.filter(function (o) {
        return isObject(o) && old.indexOf(o.id) === -1;
      });
      if (fresh.length === 1) st.vars[spec.newOrderVar.name] = fresh[0].id;
    }
    st.blocked = runChecks(pm, spec.checks, st.blocked, { st: st, spec: spec });
    saveState(st);

    var conc = spec.concurrent;
    if (!conc) return;
    if (st.blocked) {
      runChecks(pm, conc.checks, true, { st: st, spec: spec });
      return;
    }
    // Các request đồng thời: mỗi request một lời gọi pm.sendRequest, phát cùng lúc và chờ chung bằng Promise.all.
    // pm.sendRequest không đi qua pre-request cấp collection nên phải tự gắn X-Student-Id.
    var studentId = pm.collectionVariables.get('studentId');
    var header = { 'Content-Type': 'application/json', 'X-Student-Id': studentId, Authorization: expandSt(conc.auth, st, true) };
    var url = baseUrl() + encodePath(expandSt(conc.path, st));
    st.conc = [];
    Promise.all(
      conc.requests.map(function (r) {
        var raw = expandSt(r.body, st);
        return new Promise(function (resolve) {
          pm.sendRequest({ url: url, method: conc.method, header: header, body: { mode: 'raw', raw: raw } }, function (err, res) {
            resolve({ label: r.label, sent: raw, code: err ? 0 : res.code, text: err ? String(err) : res.text() });
          });
        });
      })
    ).then(function (all) {
      st.conc = all;
      console.log(
        '[đồng thời] ' + spec.tc + ' ' + conc.step + ': ' + all.length + ' request ' + conc.method + ' ' + url + ', X-Student-Id: ' + studentId + ', kết quả: ' +
          all
            .map(function (r) {
              return r.label + ' ' + r.sent + ' → ' + r.code;
            })
            .join('; ')
      );
      st.blocked = runChecks(pm, conc.checks, st.blocked, { st: st, spec: spec });
      saveState(st);
    });
  }

  return { expand: expand, runChecks: runChecks, domainPrepare: domainPrepare, domainTest: domainTest, stepPre: stepPre, stepTest: stepTest, ckPre: ckPre, ckTest: ckTest, stPre: stPre, stTest: stTest, CHECKS: CHECKS };
})();
