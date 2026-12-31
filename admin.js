/* admin.js — Master Admin Dashboard (শুধু বাংলা) */
(function () {
  'use strict';
  var R = window.RSG, TL = R.TemplateLib, esc = R.esc, $ = R.$, $$ = R.$$;
  var TABS = [['stats', 'সারসংক্ষেপ'], ['payments', 'পেমেন্ট'], ['sms', 'SMS'], ['schools', 'স্কুল ও সাবস্ক্রিপশন'], ['sheets', 'আলাদা শিট'], ['templates', 'ডিজাইন (১০০)'], ['reports', 'রিপোর্ট'], ['settings', 'নিরাপত্তা ও ব্যাকআপ']];
  var root, cur = 'stats';
  var A = function (a, p, silent) { return R.api(a, p, 'admin', silent); };
  var run = function (p, ok) { return R.run(p, ok); };

  R.pages.admin = function (el) {
    root = el;
    if (!R.token(true)) return loginView();
    A('adminStats', {}, true).then(function () { shell(); }, function () { R.setToken('', true); loginView(); });
  };

  function loginView() {
    root.innerHTML = '<div class="wrap"><div class="card authbox"><h2>🔐 অ্যাডমিন লগইন</h2><div id="e"></div><form class="form" id="f"><div class="fld"><label>ইউজারনেম</label><input name="username" required autocomplete="username"></div><div class="fld"><label>পাসওয়ার্ড</label><input name="password" type="password" required autocomplete="current-password"></div><button class="btn">লগইন</button></form></div></div>';
    $('#f', root).onsubmit = function (ev) {
      ev.preventDefault();
      R.api('adminLogin', R.formData(ev.target)).then(function (r) { R.setToken(r.token, true); shell(); }, function (e) { $('#e', root).innerHTML = '<div class="err">' + esc(R.errMsg(e)) + '</div>'; });
    };
  }

  function shell() {
    document.body.classList.add('rsg');
    root.innerHTML = '<div class="wrap" style="padding-top:16px"><div class="row"><h2 class="sp">🛠 Master Admin</h2><button class="btn sec sm" id="lo">লগআউট</button></div><div class="tabs" id="tabs"></div><div id="tb"></div></div>';
    $('#lo', root).onclick = function () { A('logout', {}, true).finally(function () { R.setToken('', true); location.reload(); }); };
    $('#tabs', root).innerHTML = TABS.map(function (t) { return '<button data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    $$('#tabs button', root).forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-t')); }; });
    go(cur);
  }
  function go(t) {
    cur = t;
    $$('#tabs button', root).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); });
    var box = $('#tb', root); box.innerHTML = '';
    V[t](box);
  }
  function table(head, body) { return '<div class="tblw"><table class="dt"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (body || '<tr><td colspan="' + head.length + '">কিছু নেই</td></tr>') + '</tbody></table></div>'; }
  function sbadge(s) { var m = { active: ['ok', 'সক্রিয়'], expired: ['no', 'মেয়াদ শেষ'], suspended: ['wait', 'স্থগিত'], none: ['', 'নেই'], pending: ['wait', 'অপেক্ষমাণ'], approved: ['ok', 'অনুমোদিত'], rejected: ['no', 'বাতিল'], disabled: ['no', 'নিষ্ক্রিয়'] }[s] || ['', s]; return '<span class="badge ' + m[0] + '">' + m[1] + '</span>'; }
  function csv(name, rows) {
    var out = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + out], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }

  var V = {};

  V.stats = function (box) {
    A('adminStats').then(function (s) {
      var c = [['মোট ব্যবহারকারী (স্কুল)', s.totalUsers], ['সক্রিয় সাবস্ক্রিপশন', s.activeSubs], ['মেয়াদ শেষ অ্যাকাউন্ট', s.expired], ['নতুন রেজিস্ট্রেশন (৩০ দিন)', s.newRegs], ['পেমেন্ট অপেক্ষমাণ', s.pending], ['অনুমোদিত পেমেন্ট', s.approved], ['মোট আয় (৳)', s.income], ['এ বছরের নতুন সাবস্ক্রিপশন', s.slotsUsed + ' / ' + s.slotsMax], ['আলাদা শিটে থাকা স্কুল', s.sheetsOwn + ' / ' + s.totalUsers], ['শিট ৮০%+ ভরা (সতর্কতা)', s.sheetWarn]];
      box.innerHTML = '<div class="grid g4">' + c.map(function (x) { return '<div class="card stat"><b>' + esc(x[1]) + '</b><span>' + x[0] + '</span></div>'; }).join('') + '</div>' +
        '<div class="card" style="margin-top:16px;max-width:560px"><h3>প্রারম্ভিক অফার (প্রথম বছর ৳১০০)</h3><p>ব্যবহৃত: <b>' + s.slotsUsed + '</b> / সীমা: <b>' + s.slotsMax + '</b>। এই সংখ্যাই ওয়েবসাইটে "বাকি আছে" হিসেবে দেখায়। সীমা পূর্ণ হলে নতুন স্কুল নিয়মিত মূল্যে (১২ মাস ৳১০০০) সাবস্ক্রিপশন নেবে। সীমা বাড়ালে অফার আবার চালু হয়।</p><div class="row"><input id="ol" type="number" min="0" value="' + s.slotsMax + '" style="max-width:140px"><button class="btn" id="os">সীমা সংরক্ষণ</button></div></div>';
      $('#os', box).onclick = function () { run(A('adminSetOffer', { limit: $('#ol', box).value }), 'সংরক্ষিত').then(function () { V.stats(box); }); };
    });
  };

  V.payments = function (box) {
    var f = 'pending';
    function load() {
      A('adminPayments', { status: f }).then(function (l) {
        box.innerHTML = '<div class="tabs">' + [['pending', 'অপেক্ষমাণ'], ['approved', 'অনুমোদিত'], ['rejected', 'বাতিল'], ['', 'সব']].map(function (x) { return '<button data-f="' + x[0] + '" class="' + (x[0] === f ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
          table(['তারিখ', 'স্কুল', 'মোবাইল', 'মাধ্যম', 'Transaction ID', '৳', 'অবস্থা', 'কাজ'], l.map(function (p) {
            return '<tr><td>' + R.fmtDate(p.at) + '</td><td>' + esc(p.school) + '</td><td>' + esc(p.mobile) + '</td><td>' + esc(p.method) + '</td><td><b>' + esc(p.trxId) + '</b></td><td>' + p.amount + '<br><small>' + p.months + ' মাস' + (p.intro ? ' · অফার' : '') + '</small></td><td>' + sbadge(p.status) + (p.note ? '<br><small>' + esc(p.note) + '</small>' : '') + '</td><td class="row">' + (p.status === 'pending' ? '<button class="btn sm ok" data-a="' + p.id + '">অনুমোদন</button><button class="btn sm no" data-r="' + p.id + '">বাতিল</button>' : '') + '</td></tr>';
          }).join(''));
        $$('[data-f]', box).forEach(function (b) { b.onclick = function () { f = b.getAttribute('data-f'); load(); }; });
        $$('[data-a]', box).forEach(function (b) {
          var pm = l.filter(function (q) { return q.id === b.getAttribute('data-a'); })[0] || {};
          b.onclick = function () { if (confirm('পেমেন্ট যাচাই করেছেন? ৳' + pm.amount + ' পেয়েছেন কি? অনুমোদনে ' + pm.months + ' মাসের সাবস্ক্রিপশন চালু/বাড়বে।')) run(A('adminReview', { paymentId: b.getAttribute('data-a'), decision: 'approve' }), 'অনুমোদিত').then(load); };
        });
        $$('[data-r]', box).forEach(function (b) {
          b.onclick = function () { var n = prompt('বাতিলের কারণ (ঐচ্ছিক):'); if (n === null) return; run(A('adminReview', { paymentId: b.getAttribute('data-r'), decision: 'reject', note: n }), 'বাতিল করা হয়েছে').then(load); };
        });
      });
    }
    load();
  };

  /* ---------- SMS অনুরোধ ---------- */
  V.sms = function (box) {
    var f = 'pending';
    var ST = { pending: 'অপেক্ষমাণ', queued: 'পাঠানো হচ্ছে', done: 'সম্পন্ন', rejected: 'বাতিল', canceled: 'স্কুল বাতিল করেছে' };
    function load() {
      Promise.all([A('adminSmsList', {}), A('adminSmsConfigGet', {})]).then(function (rs) {
        var d = rs[0], cfg = rs[1];
        var l = d.requests.filter(function (q) { return !f || q.status === f; });
        box.innerHTML = '<div class="card" style="margin-bottom:12px"><h3 style="margin-top:0">গেটওয়ে সেটিং ' + (cfg.ready ? '<span class="badge ok">প্রস্তুত</span>' : '<span class="badge no">সেট নেই</span>') + '</h3>' +
          '<form class="form cols" id="gf">' +
          '<div class="fld full"><label>গেটওয়ের ঠিকানা (API URL)</label><input name="url" value="' + esc(cfg.url) + '" placeholder="http://bulksmsbd.net/api/smsapi"></div>' +
          '<div class="fld"><label>API Key ' + (cfg.keySet ? '<small>(সেট আছে, শেষ ৪ অক্ষর: ' + esc(cfg.keyHint) + ')</small>' : '') + '</label><input name="apiKey" type="password" autocomplete="new-password" placeholder="' + (cfg.keySet ? 'বদলাতে চাইলে নতুনটি লিখুন' : 'এখানে লিখুন') + '"></div>' +
          '<div class="fld"><label>Sender ID</label><input name="senderId" value="' + esc(cfg.senderId) + '" placeholder="8809600000000"></div>' +
          '<div class="fld full"><label>সাইটের ঠিকানা (এসএমএস-এর লিংকে যাবে)</label><input name="siteUrl" value="' + esc(cfg.siteUrl) + '" placeholder="https://rsg.bdjobsinfo.com"></div>' +
          '<div class="fld full"><label>সফলতার প্যাটার্ন (ঐচ্ছিক) <small>ফাঁকা রাখলে response_code 202 ধরা হয়</small></label><input name="ok" value="' + esc(cfg.ok) + '" placeholder="&quot;response_code&quot;\\s*:\\s*202"></div>' +
          '<div class="fld full row"><button class="btn">সংরক্ষণ</button></div></form>' +
          '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center"><input id="smtn" placeholder="টেস্ট নম্বর 01XXXXXXXXX" style="padding:9px;border:1px solid #cbd5e1;border-radius:10px"><button class="btn sm sec" id="smtb">টেস্ট এসএমএস পাঠান (১টি এসএমএস-এর খরচ)</button></div><div id="smtr" style="margin-top:6px;font-size:13px;word-break:break-all"></div>' +
          '<div style="margin-top:10px">প্রতি এসএমএস-এর মূল্য: <b>৳' + d.rate + '</b> <button class="btn sm sec" id="rt">বদলান</button></div></div>' +
          '<div class="tabs">' + [['pending', 'অপেক্ষমাণ'], ['queued', 'পাঠানো হচ্ছে'], ['done', 'সম্পন্ন'], ['rejected', 'বাতিল'], ['', 'সব']].map(function (x) { return '<button data-f="' + x[0] + '" class="' + (x[0] === f ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
          table(['তারিখ', 'স্কুল', 'পরীক্ষা / বার্তা', 'প্রাপক × এসএমএস', '৳', 'মাধ্যম / Trx', 'অবস্থা', 'কাজ'], l.map(function (q) {
            return '<tr><td>' + R.fmtDate(q.at) + '</td><td>' + esc(q.school) + '<br><small>' + esc(q.mobile) + '</small></td><td>' + esc(q.examName) + '<br><small style="white-space:pre-wrap;word-break:break-word">' + esc(q.message) + '</small></td><td>' + q.recipients + ' × ' + q.segments + '</td><td><b>' + q.amount + '</b></td><td>' + esc(q.method) + '<br><b>' + esc(q.trxId) + '</b></td><td>' + ST[q.status] + (q.status === 'queued' || q.status === 'done' ? '<br><small>গেছে: ' + q.sent + (q.failed ? ' · যায়নি: ' + q.failed : '') + (q.unknown ? ' · অনিশ্চিত: ' + q.unknown : '') + '</small>' : '') + (q.note ? '<br><small>' + esc(q.note) + '</small>' : '') + (q.failed && q.lastResp ? '<br><small style="color:#b91c1c;word-break:break-all">' + esc(q.lastResp) + '</small>' : '') + '</td><td>' +
              (q.status === 'pending' ? '<button class="btn sm ok" data-ap="' + q.id + '">অনুমোদন</button> <button class="btn sm no" data-rj="' + q.id + '">বাতিল</button>' : '') + (q.failed ? '<button class="btn sm sec" data-rt="' + q.id + '">ব্যর্থগুলো আবার</button>' : '') + '</td></tr>';
          }).join(''));
        $$('[data-f]', box).forEach(function (b) { b.onclick = function () { f = b.getAttribute('data-f'); load(); }; });
        $('#gf', box).onsubmit = function (ev) { ev.preventDefault(); run(A('adminSmsConfigSet', R.formData(ev.target)), 'সংরক্ষিত').then(load); };
        $('#smtb', box).onclick = function () {
          var n = $('#smtn', box).value.trim(); if (!n) return;
          run(A('adminSmsTest', { number: n })).then(function (r) { $('#smtr', box).innerHTML = (r.ok ? '<span style="color:#15803d">✔ সফল</span>' : '<span style="color:#b91c1c">✖ ব্যর্থ — সফলতার প্যাটার্ন বা সেটিং দেখুন</span>') + '<br><code>' + esc(r.resp) + '</code>'; });
        };
        $('#rt', box).onclick = function () { var v = prompt('প্রতি এসএমএস-এর নতুন মূল্য (টাকায়):', d.rate); if (v === null) return; run(A('adminSmsRate', { rate: v }), 'মূল্য বদলেছে').then(load); };
        $$('[data-ap]', box).forEach(function (b) {
          var q = d.requests.filter(function (x) { return x.id === b.getAttribute('data-ap'); })[0] || {};
          b.onclick = function () { if (confirm('পেমেন্ট যাচাই করেছেন? ৳' + q.amount + ' পেয়েছেন কি (Trx: ' + q.trxId + ')? অনুমোদনে ' + q.recipients + ' জনের নম্বরে এসএমএস যাবে।')) run(A('adminSmsDecide', { id: q.id, decision: 'approve' }), 'অনুমোদিত, এসএমএস পাঠানো শুরু হয়েছে').then(load); };
        });
        $$('[data-rj]', box).forEach(function (b) { b.onclick = function () { var n = prompt('বাতিলের কারণ (ঐচ্ছিক):'); if (n === null) return; run(A('adminSmsDecide', { id: b.getAttribute('data-rj'), decision: 'reject', note: n }), 'বাতিল করা হয়েছে').then(load); }; });
        $$('[data-rt]', box).forEach(function (b) { b.onclick = function () { run(A('adminSmsRetry', { id: b.getAttribute('data-rt') }), 'আবার পাঠানো হচ্ছে').then(load); }; });
      });
    }
    load();
  };

  V.schools = function (box) {
    box.innerHTML = '<div class="row" style="margin-bottom:12px"><input id="q" placeholder="নাম / মোবাইল / EIIN" style="padding:9px;border:1px solid #cbd5e1;border-radius:10px;min-width:240px"><button class="btn" id="s">খুঁজুন</button></div><div id="l"></div>';
    function load() {
      A('adminSchools', { q: $('#q', box).value }).then(function (l) {
        $('#l', box).innerHTML = table(['স্কুল', 'ইউজার', 'মোবাইল', 'EIIN', 'নিবন্ধন', 'সাবস্ক্রিপশন', 'মেয়াদ', 'অ্যাকাউন্ট', 'কাজ'], l.map(function (s) {
          return '<tr><td>' + esc(s.nameBn) + '<br><small>' + esc(s.nameEn) + '</small></td><td>' + esc(s.username) + '</td><td>' + esc(s.mobile) + '</td><td>' + esc(s.eiin) + '</td><td>' + R.fmtDate(s.createdAt) + '</td><td>' + sbadge(s.sub.status) + '</td><td>' + R.fmtDate(s.sub.endDate) + (s.sub.daysLeft ? '<br><small>' + s.sub.daysLeft + ' দিন</small>' : '') + '</td><td>' + sbadge(s.status) + '</td><td class="row">' +
            '<button class="btn sm" data-x="' + s.id + '">+দিন</button><button class="btn sm sec" data-pw="' + s.id + '">পাসওয়ার্ড রিসেট</button>' +
            (s.sub.status === 'active' ? '<button class="btn sm sec" data-su="' + s.id + '">বন্ধ</button>' : '<button class="btn sm ok" data-ac="' + s.id + '">চালু</button>') +
            (s.status === 'active' ? '<button class="btn sm no" data-dis="' + s.id + '">নিষ্ক্রিয়</button>' : '<button class="btn sm ok" data-en="' + s.id + '">সক্রিয়</button>') + '</td></tr>';
        }).join(''));
        function sub(attr, op, ask) {
          $$('[' + attr + ']', box).forEach(function (b) {
            b.onclick = function () {
              var days = 0;
              if (ask) { var d = prompt(ask, '365'); if (d === null) return; days = Number(d); if (!(days > 0)) return R.toast('সঠিক দিন দিন', 'no'); }
              run(A('adminSubscription', { schoolId: b.getAttribute(attr), op: op, days: days }), 'হালনাগাদ হয়েছে').then(load);
            };
          });
        }
        sub('data-x', 'extend', 'কত দিন বাড়াবেন?'); sub('data-su', 'suspend'); sub('data-ac', 'activate', 'কত দিনের জন্য চালু করবেন? (স্থগিত থাকলে অবশিষ্ট মেয়াদে ফিরবে)');
        $$('[data-pw]', box).forEach(function (b) {
          b.onclick = function () {
            if (!confirm('এই স্কুলের পাসওয়ার্ড রিসেট করবেন? পুরোনো পাসওয়ার্ড আর কাজ করবে না।')) return;
            A('adminResetPassword', { schoolId: b.getAttribute('data-pw') }).then(function (r) {
              R.modal('<h3>পাসওয়ার্ড রিসেট হয়েছে</h3><p>স্কুলকে এই তথ্য জানান। এই পাসওয়ার্ড <b>আর দেখানো হবে না</b>। লগইনের পর স্কুলকে নিজের পাসওয়ার্ড বদলাতে বলা হবে।</p><div class="card" style="font-size:18px"><p>ইউজারনেম: <b>' + esc(r.username) + '</b></p><p>অস্থায়ী পাসওয়ার্ড: <b style="font-family:monospace;font-size:22px;user-select:all">' + esc(r.tempPassword) + '</b></p></div><p><button class="btn" data-close>বন্ধ করুন</button></p>');
            }, function (e) { R.toast(R.errMsg(e), 'no'); });
          };
        });
        $$('[data-dis]', box).forEach(function (b) { b.onclick = function () { if (confirm('এই স্কুলকে নিষ্ক্রিয় করবেন? (ডেটা মুছবে না, লগইন বন্ধ হবে)')) run(A('adminSchoolStatus', { schoolId: b.getAttribute('data-dis'), status: 'disabled' }), 'নিষ্ক্রিয় করা হয়েছে').then(load); }; });
        $$('[data-en]', box).forEach(function (b) { b.onclick = function () { run(A('adminSchoolStatus', { schoolId: b.getAttribute('data-en'), status: 'active' }), 'সক্রিয় করা হয়েছে').then(load); }; });
      });
    }
    $('#s', box).onclick = load; load();
  };

  V.sheets = function (box) {
    function bar(pct) {
      if (pct === null || pct === undefined) return '<span style="color:#6b7280">মাপা হয়নি</span>';
      var col = pct >= 80 ? '#dc2626' : pct >= 60 ? '#f59e0b' : '#16a34a', w = Math.max(2, Math.min(100, pct));
      return '<span style="display:inline-block;vertical-align:middle;width:110px;height:8px;border-radius:6px;background:#e5e7eb;overflow:hidden"><span style="display:block;height:100%;width:' + w + '%;background:' + col + '"></span></span> <b style="color:' + col + '">' + pct + '%</b>';
    }
    function load() {
      A('adminSheets').then(function (l) {
        var legacy = l.filter(function (x) { return x.mode === 'legacy'; }).length;
        var warn = l.filter(function (x) { return x.sheets.some(function (z) { return z.status === 'active' && z.pct !== null && z.pct >= 80; }); }).length;
        box.innerHTML = '<div class="card" style="margin-bottom:14px"><h3>প্রতি স্কুলের আলাদা Google Sheet</h3>' +
          '<p>প্রতিটি স্কুলের ডেটা নিজস্ব Google Sheet-এ থাকে (আপনার Drive-এর "RSG School Sheets" ফোল্ডারে)। একটি শিটের সীমা প্রায় ১ কোটি সেল। ৮০% ভরলে "নতুন শিট" দিন — পুরোনো শিট আর্কাইভ হিসেবে থাকে এবং আগের বছরের রেজাল্ট আগের মতোই দেখা, ছাপা ও সংশোধন করা যায়।</p>' +
          (legacy ? '<p><b>' + legacy + 'টি স্কুল</b> এখনো পুরোনো পদ্ধতিতে (মূল ফাইলের ট্যাবে) আছে। স্থানান্তরে আগে স্বয়ংক্রিয় ব্যাকআপ হয়, ডেটা কপি করে মিলিয়ে দেখা হয়, কিছু মোছা হয় না। আবার চাপলেও ক্ষতি নেই।</p><button class="btn" id="mig">সব স্কুল আলাদা শিটে স্থানান্তর করুন</button> ' : '<p>✅ সব স্কুল আলাদা শিটে আছে।</p>') +
          '<button class="btn sec" id="msr">সব শিটের ব্যবহার মাপুন</button>' + (warn ? ' <span class="badge no">' + warn + 'টি স্কুলের শিট ৮০%+ ভরা</span>' : '') + '</div>' +
          table(['স্কুল', 'পদ্ধতি', 'শিট (ব্যবহার)', 'কাজ'], l.map(function (x) {
            var sh = x.sheets.map(function (z) {
              return '<div style="margin:2px 0">#' + z.no + ' ' + (z.status === 'active' ? '<span class="badge ok">চালু</span>' : '<span class="badge">আর্কাইভ</span>') + ' ' + bar(z.pct) + ' <a href="' + esc(z.url) + '" target="_blank" rel="noopener">খুলুন ↗</a></div>';
            }).join('') || '—';
            var act = x.mode === 'own' ? '<button class="btn sm" data-m="' + esc(x.id) + '">মাপুন</button> <button class="btn sec sm" data-n="' + esc(x.id) + '">নতুন শিট</button>' : '';
            return '<tr><td>' + esc(x.name) + '</td><td>' + (x.mode === 'own' ? '<span class="badge ok">আলাদা শিট</span>' : '<span class="badge wait">মূল ফাইলে</span>') + '</td><td>' + sh + '</td><td>' + act + '</td></tr>';
          }).join(''));
        var mig = $('#mig', box);
        if (mig) mig.onclick = function () {
          if (!confirm('সব স্কুলের ডেটা আলাদা শিটে স্থানান্তর হবে।\n১) আগে স্বয়ংক্রিয় ব্যাকআপ হবে\n২) ডেটা কপি করে মিলিয়ে দেখা হবে\n৩) পুরোনো ডেটা মোছা হবে না\nকিছুটা সময় লাগতে পারে — পেজ বন্ধ করবেন না। শুরু করবেন?')) return;
          run(A('adminMigrateAll', {}), 'স্থানান্তর শেষ').then(function (r) {
            var bad = (r.results || []).filter(function (x) { return x.error || x.pending; });
            if (bad.length) alert('কিছু স্কুল বাকি/ব্যর্থ:\n' + bad.map(function (x) { return x.school + ': ' + (x.error || 'সময় শেষ, আবার চাপুন'); }).join('\n'));
            load();
          }, function () { load(); });
        };
        $('#msr', box).onclick = function () { run(A('adminMeasure', {}), 'মাপা হয়েছে').then(load); };
        $$('[data-m]', box).forEach(function (b) { b.onclick = function () { run(A('adminMeasure', { schoolId: b.getAttribute('data-m') }), 'মাপা হয়েছে').then(load); }; });
        $$('[data-n]', box).forEach(function (b) {
          b.onclick = function () {
            if (confirm('এই স্কুলের জন্য নতুন শিট চালু করবেন?\nবর্তমান শিট আর্কাইভ হবে (পুরোনো রেজাল্ট আগের মতোই দেখা যাবে)। নতুন শিটে শ্রেণি, বিষয়, পরীক্ষা ও শিক্ষার্থীর তালিকা কপি হবে।')) run(A('adminNewSheet', { schoolId: b.getAttribute('data-n') }), 'নতুন শিট চালু হয়েছে').then(load);
          };
        });
      });
    }
    load();
  };

  V.templates = function (box) {
    A('adminTemplates').then(function (l) {
      box.innerHTML = '<div class="card" style="margin-bottom:14px"><p>সার্ভারে ডিজাইন আছে: <b>' + l.length + '</b>টি। প্রথমবার "১০০ ডিজাইন যোগ করুন" চাপুন।</p><div class="row"><button class="btn" id="seed">১০০ ডিজাইন যোগ করুন (বাকি থাকলে)</button><button class="btn sec" id="ow">সব ১০০টি রিসেট (ওভাররাইট)</button><button class="btn sec" id="new">+ নতুন ডিজাইন</button></div></div>' +
        table(['ID', 'নাম', 'ক্যাটাগরি', 'অবস্থা', 'কাজ'], l.map(function (t) {
          return '<tr><td>' + esc(t.id) + '</td><td>' + esc(t.name) + '</td><td>' + esc(t.category) + '</td><td>' + (t.active ? sbadge('active') : sbadge('disabled')) + '</td><td class="row"><button class="btn sm sec" data-e="' + esc(t.id) + '">সম্পাদনা</button><button class="btn sm" data-p="' + esc(t.id) + '">প্রিভিউ</button></td></tr>';
        }).join(''));
      function seed(ow) { run(A('adminSeedTemplates', { overwrite: ow, list: TL.defaults() }), 'সম্পন্ন').then(function () { go('templates'); }); }
      $('#seed', box).onclick = function () { seed(false); };
      $('#ow', box).onclick = function () { if (confirm('সব ১০০টি ডিফল্টে ফিরবে (আপনার সম্পাদনা মুছবে)। নিশ্চিত?')) seed(true); };
      $('#new', box).onclick = function () { form({ id: '', name: '', category: 'Custom', config: TL.defaults()[0].config, active: true, sortOrder: l.length + 1 }); };
      $$('[data-e]', box).forEach(function (b) { b.onclick = function () { form(l.filter(function (t) { return t.id === b.getAttribute('data-e'); })[0]); }; });
      $$('[data-p]', box).forEach(function (b) {
        b.onclick = function () {
          var t = l.filter(function (x) { return x.id === b.getAttribute('data-p'); })[0], d = TL.sample('bn'); TL.loadFonts();
          var m = R.modal('<div class="row"><h3 class="sp">' + esc(t.name) + '</h3><button class="btn sec sm" data-close>✕</button></div>' + TL.scaled(TL.render(t.config, d, d.students[0], 'bn')), true); setTimeout(function () { TL.fit(m.el); }, 30);
        };
      });
      function form(t) {
        var m = R.modal('<h3>ডিজাইন ' + (t.id ? 'সম্পাদনা' : 'যোগ') + '</h3><form class="form cols" id="mf"><div class="fld"><label>ID (যেমন T101)</label><input name="id" required value="' + esc(t.id) + '" ' + (t.id ? 'readonly' : '') + '></div><div class="fld"><label>নাম</label><input name="name" required value="' + esc(t.name) + '"></div><div class="fld"><label>ক্যাটাগরি</label><input name="category" required value="' + esc(t.category) + '"></div><div class="fld"><label>ক্রম</label><input name="sortOrder" type="number" value="' + t.sortOrder + '"></div><div class="fld full"><label>কনফিগ (JSON: pal, font, header, border, table, info, title, deco, wm, cert, radius)</label><textarea name="config" rows="9" style="font-family:monospace">' + esc(JSON.stringify(t.config, null, 1)) + '</textarea></div><div class="fld full"><label><input type="checkbox" name="active" style="width:auto" ' + (t.active ? 'checked' : '') + '> সক্রিয়</label></div><div class="fld full row"><button class="btn">সংরক্ষণ</button><button type="button" class="btn sec" data-close>বাতিল</button></div></form>', true);
        $('#mf', m.el).onsubmit = function (ev) {
          ev.preventDefault(); var d = R.formData(ev.target), cfg;
          try { cfg = JSON.parse(d.config); } catch (e) { return R.toast('কনফিগ JSON সঠিক নয়', 'no'); }
          run(A('adminSaveTemplate', { id: d.id, name: d.name, category: d.category, sortOrder: Number(d.sortOrder), config: cfg, active: !!$('[name=active]', ev.target).checked }), 'সংরক্ষিত').then(function () { m.close(); go('templates'); });
        };
      }
    });
  };

  V.reports = function (box) {
    var y = new Date().getFullYear();
    box.innerHTML = '<div class="card"><div class="row"><label>শুরু <input type="date" id="fr" value="' + y + '-01-01"></label><label>শেষ <input type="date" id="to" value="' + y + '-12-31"></label><button class="btn" id="go">রিপোর্ট দেখুন</button></div></div><div id="o" style="margin-top:14px"></div>';
    $('#go', box).onclick = function () {
      A('adminReports', { from: $('#fr', box).value, to: $('#to', box).value }).then(function (r) {
        $('#o', box).innerHTML = '<h3>পেমেন্ট রিপোর্ট — অনুমোদিত মোট: ৳' + r.totalApproved + '</h3><p><button class="btn sm sec" id="c1">CSV ডাউনলোড</button></p>' +
          table(['তারিখ', 'স্কুল', 'মাধ্যম', 'Transaction', '৳', 'অবস্থা'], r.payments.map(function (p) { return '<tr><td>' + R.fmtDate(p.date) + '</td><td>' + esc(p.school) + '</td><td>' + esc(p.method) + '</td><td>' + esc(p.trxId) + '</td><td>' + p.amount + '</td><td>' + sbadge(p.status) + '</td></tr>'; }).join('')) +
          '<h3 style="margin-top:22px">সাবস্ক্রিপশন রিপোর্ট</h3><p><button class="btn sm sec" id="c2">CSV ডাউনলোড</button></p>' +
          table(['স্কুল', 'মোবাইল', 'অবস্থা', 'শুরু', 'শেষ', 'বাকি দিন'], r.subscriptions.map(function (s) { return '<tr><td>' + esc(s.school) + '</td><td>' + esc(s.mobile) + '</td><td>' + sbadge(s.status) + '</td><td>' + R.fmtDate(s.start) + '</td><td>' + R.fmtDate(s.end) + '</td><td>' + s.daysLeft + '</td></tr>'; }).join(''));
        $('#c1', box).onclick = function () { csv('payments.csv', [['Date', 'School', 'Method', 'TrxID', 'Amount', 'Status']].concat(r.payments.map(function (p) { return [p.date, p.school, p.method, p.trxId, p.amount, p.status]; }))); };
        $('#c2', box).onclick = function () { csv('subscriptions.csv', [['School', 'Mobile', 'Status', 'Start', 'End', 'DaysLeft']].concat(r.subscriptions.map(function (s) { return [s.school, s.mobile, s.status, s.start, s.end, s.daysLeft]; }))); };
      });
    };
    $('#go', box).onclick();
  };

  V.settings = function (box) {
    box.innerHTML = '<div class="grid g2"><div class="card"><h3>পাসওয়ার্ড পরিবর্তন</h3><form class="form" id="pf"><div class="fld"><label>বর্তমান</label><input type="password" name="oldPassword" required></div><div class="fld"><label>নতুন (কমপক্ষে ১০ অক্ষর)</label><input type="password" name="newPassword" required minlength="10"></div><button class="btn">পরিবর্তন</button></form></div>' +
      '<div class="card"><h3>ব্যাকআপ</h3><p>পুরো ডেটাবেজের কপি আপনার Google Drive-এ রাখা হবে (শেষ ৩০টি থাকে)।</p><button class="btn" id="bk">এখনই ব্যাকআপ নিন</button></div></div>' +
      '<h3 style="margin-top:20px">অ্যাক্টিভিটি লগ (সর্বশেষ ২০০)</h3><div id="lg"></div>';
    $('#pf', box).onsubmit = function (ev) { ev.preventDefault(); run(A('adminChangePassword', R.formData(ev.target)), 'পরিবর্তিত').then(function () { ev.target.reset(); }); };
    $('#bk', box).onclick = function () { run(A('adminBackup', {}), 'ব্যাকআপ সম্পন্ন'); };
    A('adminLogs', {}, true).then(function (l) {
      $('#lg', box).innerHTML = table(['সময়', 'কে', 'কাজ', 'বিবরণ'], l.map(function (x) { return '<tr><td>' + esc(x.At.replace('T', ' ').slice(0, 16)) + '</td><td>' + esc(x.Actor) + '</td><td>' + esc(x.Action) + '</td><td>' + esc(x.Detail) + '</td></tr>'; }).join(''));
    });
  };
})();
