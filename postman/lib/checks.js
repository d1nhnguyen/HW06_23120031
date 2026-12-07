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

  return { expand: expand, runChecks: runChecks, domainPrepare: domainPrepare, domainTest: domainTest, stepPre: stepPre, stepTest: stepTest, CHECKS: CHECKS };
})();
