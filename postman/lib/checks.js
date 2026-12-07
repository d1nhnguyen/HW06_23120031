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

  function baseUrl() {
    return pm.variables.replaceIn('{{baseUrl}}');
  }

  // Thay các chỗ giữ chỗ trong mẫu dữ liệu của test.
  //   <hậu tố>       dấu thời gian mili giây của lần chạy test này
  //   <email của R>  email của tài khoản riêng R vừa đăng ký
  //   <rep:X:N>      chuỗi X lặp N lần (dùng cho các giá trị biên độ dài)
  function expand(tpl, ctx) {
    return String(tpl)
      .replace(/<rep:([^:>]+):(\d+)>/g, function (_, s, n) {
        return s.repeat(Number(n));
      })
      .split('<hậu tố>')
      .join(ctx.sfx)
      .split('<email của R>')
      .join(ctx.R || '');
  }

  function bodyJson() {
    try {
      return pm.response.json();
    } catch (e) {
      return undefined;
    }
  }

  function isObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function hasToken() {
    var b = bodyJson();
    return isObject(b) && Object.prototype.hasOwnProperty.call(b, 'token');
  }

  function user() {
    var b = bodyJson();
    pm.expect(b, 'body phải là JSON object').to.be.an('object');
    pm.expect(b.user, '`user` phải là object').to.be.an('object');
    return b.user;
  }

  // Mỗi phép kiểm ném lỗi khi không đạt. `a` là tham số lấy từ dòng Expected Result của CSV.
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
    status_not_500: function () {
      pm.expect(pm.response.code).to.not.equal(500);
    },
    no_token: function () {
      pm.expect(hasToken(), 'body có trường `token`').to.equal(false);
    },
    // "Bị từ chối": mã không thuộc 2xx VÀ body không có token.
    rejected: function () {
      pm.expect(pm.response.code, 'mã phải ngoài 2xx').to.not.be.within(200, 299);
      pm.expect(hasToken(), 'body có trường `token`').to.equal(false);
    },
    error_body: function () {
      var b = bodyJson();
      pm.expect(isObject(b), 'body phải là JSON object, nhận: ' + pm.response.text().slice(0, 120)).to.equal(true);
      var ok = ['message', 'error'].some(function (k) {
        return typeof b[k] === 'string' && b[k].trim().length > 0;
      });
      pm.expect(ok, 'cần `message` hoặc `error` là chuỗi không rỗng').to.equal(true);
      var raw = pm.response.text();
      STACK_TRACE.forEach(function (re) {
        pm.expect(re.test(raw), 'body có dấu hiệu stack trace: ' + re).to.equal(false);
      });
    },
    status_200_token: function () {
      pm.expect(pm.response.code).to.equal(200);
      var b = bodyJson();
      pm.expect(isObject(b) && typeof b.token === 'string' && b.token.length > 0, 'cần `token` là chuỗi không rỗng').to.equal(true);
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
    user_email_eq_R: function () {
      pm.expect(user().email).to.equal(pm.variables.get('R_email'));
    },
    user_email_ci_R: function () {
      var e = user().email;
      pm.expect(e).to.be.a('string');
      pm.expect(e.toLowerCase()).to.equal(String(pm.variables.get('R_email')).toLowerCase());
    },
    schema: function (a) {
      var Ajv = require('ajv');
      var validate = new Ajv({ allErrors: true }).compile(SCHEMAS[a]);
      var ok = validate(bodyJson());
      pm.expect(ok, 'không khớp schema ' + a + ': ' + JSON.stringify(validate.errors)).to.equal(true);
    },
  };

  // Chạy danh sách assertion của một bước. `blocked` = true thì mọi assertion bị bỏ qua.
  function runChecks(p, checks, blocked) {
    pm = p;
    checks.forEach(function (c) {
      if (blocked) {
        pm.test.skip(c.name);
        return;
      }
      pm.test(c.name, function () {
        if (!CHECKS[c.k]) throw new Error('Phép kiểm chưa được hiện thực: ' + c.k);
        CHECKS[c.k](c.a);
      });
    });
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

  return { expand: expand, runChecks: runChecks, domainPrepare: domainPrepare, domainTest: domainTest, CHECKS: CHECKS };
})();
