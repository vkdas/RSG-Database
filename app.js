/* app.js — মূল মডিউল: API, ভাষা, UI হেল্পার, পাবলিক পেজ, লগইন/রেজিস্ট্রেশন */
(function () {
  'use strict';
  var R = window.RSG = window.RSG || {};
  var CFG = R.CFG = Object.assign({ API: '', PAGES: '/p/', BRAND: 'রেজাল্ট শিট জেনারেটর' }, window.RSG_CONFIG || {});
  var $ = R.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = R.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = R.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- ভাষা ---------- */
  R.I18N = { bn: {}, en: {} };
  R.lang = 'bn';
  R.addI18n = function (o) { ['bn', 'en'].forEach(function (l) { Object.assign(R.I18N[l], o[l] || {}); }); };
  R.t = function (k) { return R.I18N[R.lang][k] || R.I18N.bn[k] || k; };
  R.addI18n({
    bn: { err_AUTH: 'সেশন শেষ হয়েছে, আবার লগইন করুন', err_SUB: 'সাবস্ক্রিপশনের মেয়াদ নেই। নবায়ন করুন', err_LOCKED: 'অনেকবার ভুল চেষ্টা, ১৫ মিনিট পরে চেষ্টা করুন', err_LOGIN: 'ইউজারনেম বা পাসওয়ার্ড ভুল', err_DISABLED: 'অ্যাকাউন্ট নিষ্ক্রিয়', err_NET: 'নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন', err_SETUP: 'সার্ভার সেটআপ সম্পূর্ণ নয়', ok_saved: 'সংরক্ষিত হয়েছে' },
    en: { err_AUTH: 'Session expired, please log in again', err_SUB: 'Subscription inactive. Please renew', err_LOCKED: 'Too many attempts. Try again in 15 minutes', err_LOGIN: 'Wrong username or password', err_DISABLED: 'Account disabled', err_NET: 'Network problem, try again', err_SETUP: 'Server setup incomplete', ok_saved: 'Saved' }
  });
  R.errMsg = function (e) {
    var k = 'err_' + (e.code || '');
    return R.I18N[R.lang][k] || (R.lang === 'bn' ? (e.message || R.t('err_NET')) : (R.I18N.en[k] || e.message || R.t('err_NET')));
  };

  R.link = function (page) {
    if (page === 'home') return '/';
    return CFG.PAGES + page + '.html';
  };

  /* ---------- UI হেল্পার ---------- */
  var loads = 0;
  function ensureUi() {
    if (!$('#rsg-toast')) { var t = document.createElement('div'); t.id = 'rsg-toast'; document.body.appendChild(t); }
    if (!$('#rsg-loader')) { var l = document.createElement('div'); l.id = 'rsg-loader'; l.innerHTML = '<i></i>'; document.body.appendChild(l); }
  }
  R.loading = function (on) {
    ensureUi(); loads = Math.max(0, loads + (on ? 1 : -1));
    $('#rsg-loader').classList.toggle('on', loads > 0);
  };
  R.toast = function (msg, kind) {
    ensureUi();
    var d = document.createElement('div'); d.className = 'toast ' + (kind || ''); d.textContent = msg;
    $('#rsg-toast').appendChild(d); setTimeout(function () { d.remove(); }, 4200);
  };
  R.modal = function (html, big) {
    var bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal' + (big ? ' big' : '') + '">' + html + '</div>';
    document.body.appendChild(bg);
    var close = function () { bg.remove(); };
    bg.addEventListener('mousedown', function (e) { if (e.target === bg) close(); });
    $$('[data-close]', bg).forEach(function (b) { b.addEventListener('click', close); });
    return { el: bg, close: close };
  };
  R.confirm = function (msg) { return Promise.resolve(window.confirm(msg)); };

  /* ---------- API ---------- */
  R.token = function (admin) { try { return localStorage.getItem(admin ? 'rsg_at' : 'rsg_t') || ''; } catch (e) { return ''; } };
  R.setToken = function (t, admin) { try { if (t) localStorage.setItem(admin ? 'rsg_at' : 'rsg_t', t); else localStorage.removeItem(admin ? 'rsg_at' : 'rsg_t'); } catch (e) { /* ignore */ } };

  R.api = function (action, p, mode, silent) {
    if (!CFG.API) return Promise.reject(Object.assign(new Error('API URL কনফিগার করা হয়নি (RSG_CONFIG.API)'), { code: 'SETUP' }));
    var body = { action: action, p: p || {} };
    if (mode) body.token = R.token(mode === 'admin');
    if (!silent) R.loading(true);
    return fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .catch(function () { throw Object.assign(new Error(R.t('err_NET')), { code: 'NET' }); })
      .then(function (j) {
        if (!j.ok) {
          var e = Object.assign(new Error(j.error), { code: j.code });
          if (j.code === 'AUTH' && mode) {
            R.setToken('', mode === 'admin');
            setTimeout(function () { location.href = R.link(mode === 'admin' ? 'admin' : 'login'); }, 1200);
          }
          throw e;
        }
        return j.data;
      })
      .finally(function () { if (!silent) R.loading(false); });
  };
  R.run = function (promise, okMsg) {
    return promise.then(function (d) { if (okMsg) R.toast(okMsg, 'ok'); return d; }, function (e) { R.toast(R.errMsg(e), 'no'); throw e; });
  };

  /* ---------- ছবি সংকোচন ---------- */
  R.imageToData = function (file, maxSide) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error('ছবি ফাইল দিন'));
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          var k = Math.min(1, maxSide / Math.max(im.width, im.height));
          var c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
          var q = 0.85, d = c.toDataURL('image/jpeg', q);
          while (d.length > 42000 && q > 0.3) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
          if (d.length > 42000) return reject(new Error('ছবি অনেক বড়, ছোট ছবি দিন'));
          resolve(d);
        };
        im.onerror = function () { reject(new Error('ছবি পড়া যায়নি')); };
        im.src = fr.result;
      };
      fr.onerror = function () { reject(new Error('ফাইল পড়া যায়নি')); };
      fr.readAsDataURL(file);
    });
  };
  /* <input type=file data-img data-max=200> → পাশের hidden input ও প্রিভিউ */
  R.bindImagePickers = function (root) {
    R.$$('input[type=file][data-img]', root).forEach(function (inp) {
      inp.addEventListener('change', function () {
        var f = inp.files[0]; if (!f) return;
        R.imageToData(f, Number(inp.getAttribute('data-max') || 200)).then(function (d) {
          var h = root.querySelector('input[name="' + inp.getAttribute('data-img') + '"]'); if (h) h.value = d;
          var pv = root.querySelector('[data-prev="' + inp.getAttribute('data-img') + '"]'); if (pv) { pv.src = d; pv.style.display = 'block'; }
        }, function (e) { R.toast(e.message, 'no'); inp.value = ''; });
      });
    });
  };

  R.fmtDate = function (iso) { if (!iso) return '-'; var d = new Date(iso); return isNaN(d) ? '-' : d.toLocaleDateString('en-GB'); };
  R.formData = function (form) { var o = {}; new FormData(form).forEach(function (v, k) { o[k] = typeof v === 'string' ? v.trim() : v; }); return o; };

  /* ---------- টেমপ্লেট তালিকা ---------- */
  var tplCache = null;
  R.getTemplates = function () {
    if (tplCache) return Promise.resolve(tplCache);
    return R.api('templatesPublic', {}, null, true).then(function (l) { return l; }, function () { return []; }).then(function (l) {
      tplCache = (l && l.length) ? l : R.TemplateLib.defaults().map(function (t) { return { id: t.id, name: t.name, category: t.category, config: t.config }; });
      return tplCache;
    });
  };

  /** টেমপ্লেট গ্যালারি: ক্যাটাগরি ট্যাব + প্রিভিউ কার্ড */
  R.gallery = function (el, opt) {
    var TL = R.TemplateLib; TL.loadFonts();
    var lang = opt.lang || 'bn';
    var data = opt.data || TL.sample(lang);
    return R.getTemplates().then(function (list) {
      var cats = []; list.forEach(function (t) { if (cats.indexOf(t.category) < 0) cats.push(t.category); });
      var cur = opt.selectedId ? (list.filter(function (t) { return t.id === opt.selectedId; })[0] || list[0]).category : cats[0];
      var sel = opt.selectedId;
      function draw() {
        el.innerHTML = '<div class="tabs">' + cats.map(function (c) { return '<button data-c="' + esc(c) + '" class="' + (c === cur ? 'on' : '') + '">' + esc(c) + '</button>'; }).join('') + '</div><div class="gal">' +
          list.filter(function (t) { return t.category === cur; }).map(function (t) {
            return '<div class="tc ' + (t.id === sel ? 'sel' : '') + '" data-id="' + esc(t.id) + '">' + TL.scaled(TL.render(t.config, data, data.students[0], lang)) + '<b>' + esc(t.name) + ' <small style="color:#64748b">' + esc(t.id) + '</small></b><div class="row"><button class="btn sm sec" data-pv="' + esc(t.id) + '">' + (lang === 'bn' ? 'বড় প্রিভিউ' : 'Preview') + '</button>' + (opt.onSelect ? '<button class="btn sm" data-sel="' + esc(t.id) + '">' + (t.id === sel ? '✔ ' : '') + (lang === 'bn' ? 'নির্বাচন' : 'Select') + '</button>' : '') + '</div></div>';
          }).join('') + '</div>';
        TL.fit(el);
        R.$$('.tabs button', el).forEach(function (b) { b.onclick = function () { cur = b.getAttribute('data-c'); draw(); }; });
        R.$$('[data-pv]', el).forEach(function (b) {
          b.onclick = function () {
            var t = list.filter(function (x) { return x.id === b.getAttribute('data-pv'); })[0];
            var m = R.modal('<div class="row"><h3 class="sp">' + esc(t.name) + '</h3><button class="btn sec sm" data-close>✕</button></div>' + TL.scaled(TL.render(t.config, data, data.students[0], lang)), true);
            setTimeout(function () { TL.fit(m.el); }, 30);
          };
        });
        R.$$('[data-sel]', el).forEach(function (b) {
          b.onclick = function () { sel = b.getAttribute('data-sel'); Promise.resolve(opt.onSelect(sel)).then(draw); };
        });
      }
      draw();
    });
  };

  /* ---------- পাবলিক লেআউট ---------- */
  function shell(active, body) {
    var logged = !!R.token(false);
    var items = [['home', 'হোম'], ['about', 'পরিচিতি'], ['plans', 'প্ল্যান'], ['templates', '১০০ ডিজাইন'], ['faq', 'FAQ'], ['contact', 'যোগাযোগ']];
    return '<div class="nav"><div class="wrap"><a class="brand" href="' + R.link('home') + '">📄 <span>' + esc(CFG.BRAND) + '</span></a><button class="burger" id="rsg-burger">☰</button><ul id="rsg-nav">' +
      items.map(function (i) { return '<li><a class="' + (i[0] === active ? 'on' : '') + '" href="' + R.link(i[0]) + '">' + i[1] + '</a></li>'; }).join('') +
      (logged ? '<li><a class="btn sm" href="' + R.link('dashboard') + '">ড্যাশবোর্ড</a></li>' : '<li><a href="' + R.link('login') + '">লগইন</a></li><li><a class="btn sm" href="' + R.link('register') + '">রেজিস্ট্রেশন</a></li>') +
      '</ul></div></div>' + body +
      '<div class="foot"><div class="wrap"><p>© ' + new Date().getFullYear() + ' ' + esc(CFG.BRAND) + '</p><p><a href="' + R.link('terms') + '">ব্যবহারবিধি ও গোপনীয়তা নীতি</a><a href="' + R.link('contact') + '">যোগাযোগ</a></p></div></div>';
  }
  function mount(el, active, body) {
    el.innerHTML = shell(active, body);
    var b = $('#rsg-burger', el); if (b) b.onclick = function () { var o = $('#rsg-nav', el).classList.toggle('open'); b.textContent = o ? '✕' : '☰'; b.setAttribute('aria-expanded', o ? 'true' : 'false'); };
  }

  var P = R.pages = {};


  function priceBox(i) {
    var N = function (n) { return R.TemplateLib.N(n, 'bn'); };
    i = i || { introPrice: 100, introMonths: 12, rates: { month: 100, y1: 1000, y2: 1500 }, slotsLeft: 0, max: 0 };
    var r = i.rates || { month: 100, y1: 1000, y2: 1500 };
    var offer = i.slotsLeft > 0
      ? '<div class="alert ok" style="text-align:left"><b>🎉 প্রারম্ভিক অফার:</b> প্রথম ' + N(i.introMonths) + ' মাস মাত্র <b>৳' + N(i.introPrice) + '</b>। অফারে আর <b>' + N(i.slotsLeft) + 'টি</b> স্কুল বাকি (মোট ' + N(i.max) + 'টি)।</div>' : '';
    var tbl = '<table class="dt" style="width:100%;margin:10px 0"><tbody>' +
      '<tr><td>১ মাস</td><td><b>৳' + N(r.month) + '</b></td></tr>' +
      '<tr><td>১২ মাস (১ বছর)</td><td><b>৳' + N(r.y1) + '</b></td></tr>' +
      '<tr><td>২৪ মাস (২ বছর)</td><td><b>৳' + N(r.y2) + '</b></td></tr></tbody></table>';
    return offer + '<p style="margin:6px 0;color:#64748b">নিয়মিত মূল্য (একসঙ্গে যত মাস/বছর ইচ্ছা নেওয়া যায়):</p>' + tbl;
  }
  P.home = function (el) {
    var cats = R.TemplateLib.CATS;
    mount(el, 'home',
      '<div class="hero"><div class="wrap"><h1>স্কুলের রেজাল্ট শিট এখন অনলাইনে — মাত্র ১০০ টাকা থেকে শুরু</h1><p>নম্বর এন্ট্রি করুন, স্বয়ংক্রিয় গ্রেড, জিপিএ ও মেধাক্রম পান। ১০০টি সুন্দর A4 ডিজাইনে একক বা পুরো শ্রেণির রেজাল্ট PDF/প্রিন্ট করুন।</p><a class="btn sec" href="' + R.link('register') + '">এখনই শুরু করুন</a><a class="btn" style="background:#0ea5e9" href="' + R.link('templates') + '">ডিজাইন দেখুন</a></div></div>' +
      '<div class="wrap"><h2 class="sec-t">কেন আমাদের সিস্টেম?</h2><div class="grid g3">' + [
        ['🧮', 'স্বয়ংক্রিয় হিসাব', 'মোট নম্বর, গ্রেড, GPA, মেধাক্রম — সব নিজে নিজে।'],
        ['🎨', '১০০টি ডিজাইন', '১০ ক্যাটাগরির ১০০টি আলাদা A4 রেজাল্ট ডিজাইন।'],
        ['🌐', 'বাংলা ও ইংরেজি', 'আপনার স্কুলের ড্যাশবোর্ড ও রেজাল্ট শিট যেকোনো ভাষায়।'],
        ['📄', 'PDF ও প্রিন্ট', 'বাংলা ফন্টসহ নিখুঁত A4 PDF, একসাথে পুরো ক্লাসের।'],
        ['🔒', 'নিরাপদ ডেটা', 'প্রতিটি স্কুলের তথ্য আলাদা; অন্য কেউ দেখতে পায় না।'],
        ['📱', 'মোবাইল-বান্ধব', 'ফোন বা কম্পিউটার — সব জায়গায় কাজ করে।']
      ].map(function (f) { return '<div class="card"><h3><span class="ic">' + f[0] + '</span>' + f[1] + '</h3><p>' + f[2] + '</p></div>'; }).join('') + '</div>' +
      '<h2 class="sec-t">১০ ক্যাটাগরি × ১০ ডিজাইন</h2><div class="grid g5">' + cats.map(function (c) { return '<div class="card" style="text-align:center"><b>' + c.bn + '</b><br><small>' + c.name + ' · ১০টি</small></div>'; }).join('') + '</div>' +
      '<h2 class="sec-t">সাবস্ক্রিপশন</h2><div class="card" style="max-width:460px;margin:auto;text-align:center"><div class="price">৳১০০<small style="font-size:16px;color:#64748b"> থেকে</small></div><p>একটি প্রতিষ্ঠান · সব ফিচার · সীমাহীন শিক্ষার্থী</p><div id="pc">' + priceBox() + '</div><a class="btn" href="' + R.link('register') + '">রেজিস্ট্রেশন করুন</a></div></div>');
    R.api('publicInfo', {}, null, true).then(function (i) { var s = $('#pc', el); if (s) s.innerHTML = priceBox(i); }, function () { });
  };

  P.about = function (el) {
    mount(el, 'about', '<div class="wrap page prose"><h1>আমাদের সম্পর্কে</h1><p>বাংলাদেশের স্কুল ও শিক্ষাপ্রতিষ্ঠানের শিক্ষকদের সময় বাঁচাতে আমরা এই অনলাইন রেজাল্ট শিট জেনারেটর তৈরি করেছি। হাতে হিসাব ও ওয়ার্ড/এক্সেলে সাজানোর ঝামেলা ছাড়াই নম্বর থেকে সরাসরি সুন্দর রেজাল্ট শিট তৈরি করুন।</p><p>প্রতিটি স্কুলের ডেটা সম্পূর্ণ আলাদা ও সুরক্ষিত থাকে।</p></div>');
  };
  P.plans = function (el) {
    mount(el, 'plans', '<div class="wrap page"><h1>সাবস্ক্রিপশন পরিকল্পনা</h1><div class="grid g2"><div class="card"><div class="price">৳১০০ থেকে</div><div id="pc2">' + priceBox() + '</div><ul><li>একটি স্কুল/প্রতিষ্ঠান</li><li>সীমাহীন শিক্ষার্থী ও রেজাল্ট</li><li>১০০টি ডিজাইন, PDF ও প্রিন্ট</li><li>বাংলা ও ইংরেজি</li></ul><a class="btn" href="' + R.link('register') + '">শুরু করুন</a></div><div class="card"><h3>পেমেন্ট পদ্ধতি</h3><ol><li>রেজিস্ট্রেশন করে লগইন করুন</li><li>ড্যাশবোর্ডে "সাবস্ক্রিপশন" খুলুন</li><li>কত মেয়াদের জন্য নেবেন বেছে নিন; বিকাশ/নগদ/রকেটে ওই টাকা পাঠান</li><li>Transaction ID জমা দিন</li><li>অ্যাডমিন যাচাই করলেই সাবস্ক্রিপশন চালু</li></ol><p><small>মেয়াদ শেষ হলেও পুরোনো তথ্য সংরক্ষিত থাকে। নবায়ন করলেই আবার চালু।</small></p></div></div></div>');
    R.api('publicInfo', {}, null, true).then(function (i) { var s = $('#pc2', el); if (s) s.innerHTML = priceBox(i); }, function () { });
  };
  P.faq = function (el) {
    var q = [['এক অ্যাকাউন্টে কয়টি স্কুল?', 'একটি অ্যাকাউন্ট একটি প্রতিষ্ঠানের জন্য।'], ['মেয়াদ শেষ হলে ডেটা কি মুছে যাবে?', 'না। পুরোনো তথ্য ও সংরক্ষিত রেজাল্ট থাকবে; শুধু নতুন নম্বর এন্ট্রি ও রেজাল্ট তৈরি বন্ধ থাকবে।'], ['ইংরেজিতে রেজাল্ট শিট হবে?', 'হ্যাঁ। ড্যাশবোর্ডের "ভাষা" অপশন থেকে ইংরেজি নির্বাচন করুন।'], ['একসাথে পুরো ক্লাসের PDF?', 'হ্যাঁ, একটি PDF-এ সব শিক্ষার্থীর পৃষ্ঠা পাবেন।'], ['পেমেন্ট কীভাবে?', 'বিকাশ/নগদ/রকেটে পাঠিয়ে Transaction ID জমা দিন; অ্যাডমিন অনুমোদন করলে চালু হবে।'], ['কত টাকা? একসঙ্গে অনেক মাস নেওয়া যায়?', 'হ্যাঁ। ১ মাস ১০০ টাকা, ১২ মাস ১,০০০ টাকা, ২৪ মাস ১,৫০০ টাকা। নতুন স্কুলের জন্য চালু থাকলে প্রারম্ভিক অফারে প্রথম ১২ মাস ১০০ টাকা। ড্যাশবোর্ডের সাবস্ক্রিপশন পাতায় সঠিক মূল্য দেখানো হয়।']];
    mount(el, 'faq', '<div class="wrap page"><h1>সচরাচর জিজ্ঞাসা</h1>' + q.map(function (x) { return '<details class="card"><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('') + '</div>');
  };
  P.contact = function (el) {
    mount(el, 'contact', '<div class="wrap page prose"><h1>যোগাযোগ</h1><p>যেকোনো সমস্যা বা প্রশ্নে যোগাযোগ করুন।</p><div class="card"><p>📞 মোবাইল: <b>' + esc(CFG.CONTACT_PHONE || 'আপনার নম্বর এখানে (RSG_CONFIG.CONTACT_PHONE)') + '</b></p><p>✉️ ইমেইল: <b>' + esc(CFG.CONTACT_EMAIL || 'আপনার ইমেইল (RSG_CONFIG.CONTACT_EMAIL)') + '</b></p></div></div>');
  };
  P.terms = function (el) {
    mount(el, 'terms', '<div class="wrap page prose"><h1>ব্যবহারবিধি ও গোপনীয়তা নীতি</h1><h3>ব্যবহারবিধি</h3><ul><li>একটি সাবস্ক্রিপশন একটি প্রতিষ্ঠানের জন্য; শেয়ার/পুনঃবিক্রয় নিষিদ্ধ।</li><li>পেমেন্ট ফেরতযোগ্য নয় (ভুল পেমেন্ট ছাড়া)।</li><li>ভুল নম্বর/তথ্যের দায় ব্যবহারকারীর।</li><li>অপব্যবহারে অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে।</li></ul><h3>গোপনীয়তা</h3><ul><li>আপনার স্কুলের ডেটা অন্য কেউ দেখতে পায় না।</li><li>পাসওয়ার্ড হ্যাশ করে রাখা হয়।</li><li>তৃতীয় পক্ষের কাছে ডেটা বিক্রি করা হয় না।</li><li>মেয়াদ শেষ হলেও আপনার ডেটা সংরক্ষিত থাকে।</li></ul></div>');
  };

  P.templates = function (el) {
    mount(el, 'templates', '<div class="wrap page"><h1>১০০টি রেজাল্ট শিট ডিজাইন</h1><p>প্রতিটি ডিজাইন A4 সাইজে। "বড় প্রিভিউ" চাপলে পূর্ণ আকারে দেখুন। নমুনা ডেটা দিয়ে দেখানো হচ্ছে।</p><div id="g"></div></div>');
    R.gallery($('#g', el), { lang: 'bn' });
  };

  P.login = function (el) {
    mount(el, 'login', '<div class="wrap"><div class="card authbox"><h2>স্কুল লগইন</h2><div id="e"></div><form class="form" id="f"><div class="fld"><label>ইউজারনেম</label><input name="username" required autocomplete="username"></div><div class="fld"><label>পাসওয়ার্ড</label><input name="password" type="password" required autocomplete="current-password"></div><button class="btn">লগইন</button></form><p style="margin:14px 0 0"><a href="#" id="fg">পাসওয়ার্ড ভুলে গেছেন?</a></p><div id="fgbox" style="display:none;margin-top:12px"></div><p style="margin-top:14px">অ্যাকাউন্ট নেই? <a href="' + R.link('register') + '">রেজিস্ট্রেশন করুন</a></p></div></div>');
    $('#f', el).onsubmit = function (ev) {
      ev.preventDefault();
      var d = R.formData(ev.target);
      R.api('login', d).then(function (r) { R.setToken(r.token); location.href = R.link('dashboard'); }, function (e) { $('#e', el).innerHTML = '<div class="err">' + esc(R.errMsg(e)) + '</div>'; });
    };
    $('#fg', el).onclick = function (ev) {
      ev.preventDefault();
      var fb = $('#fgbox', el); fb.style.display = 'block';
      fb.innerHTML = '<div class="card" style="background:#f8fafc"><h3 style="margin-top:0">পাসওয়ার্ড পুনরুদ্ধার</h3><div id="fe"></div><form class="form" id="f1"><p style="margin:0;color:#64748b;font-size:14px">রেজিস্ট্রেশনের সময় দেওয়া ইমেইল লিখুন। সেই ইমেইলে ৬ অঙ্কের একটি কোড যাবে।</p><div class="fld"><label>ইউজারনেম</label><input name="username" required></div><div class="fld"><label>ইমেইল</label><input name="email" type="email" required></div><button class="btn">কোড পাঠান</button></form></div>';
      $('#f1', fb).onsubmit = function (e2) {
        e2.preventDefault();
        var d1 = R.formData(e2.target);
        R.api('forgotRequest', d1).then(function () {
          fb.innerHTML = '<div class="card" style="background:#f8fafc"><h3 style="margin-top:0">নতুন পাসওয়ার্ড দিন</h3><div class="alert ok">ইউজারনেম ও ইমেইল মিললে কোড পাঠানো হয়েছে। ইনবক্স বা স্প্যাম ফোল্ডার দেখুন। কোড না পেলে অ্যাডমিনের সঙ্গে যোগাযোগ করুন।</div><div id="fe"></div><form class="form" id="f2"><div class="fld"><label>৬ অঙ্কের কোড</label><input name="code" required inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div><div class="fld"><label>নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</label><input name="newPassword" type="password" required minlength="8" autocomplete="new-password"></div><button class="btn">পাসওয়ার্ড বদলান</button></form></div>';
          $('#f2', fb).onsubmit = function (e3) {
            e3.preventDefault();
            var d2 = R.formData(e3.target); d2.username = d1.username;
            R.api('forgotConfirm', d2).then(function () {
              fb.innerHTML = '<div class="alert ok">পাসওয়ার্ড বদলানো হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।</div>';
            }, function (er) { $('#fe', fb).innerHTML = '<div class="err">' + esc(R.errMsg(er)) + '</div>'; });
          };
        }, function (er) { $('#fe', fb).innerHTML = '<div class="err">' + esc(R.errMsg(er)) + '</div>'; });
      };
    };
  };

  P.register = function (el) {
    mount(el, 'register', '<div class="wrap"><div class="card authbox wide"><h2>স্কুল রেজিস্ট্রেশন</h2><div id="e"></div><form class="form cols" id="f">' +
      '<div class="fld"><label>প্রতিষ্ঠানের নাম (বাংলা) *</label><input name="nameBn" required maxlength="150"></div>' +
      '<div class="fld"><label>প্রতিষ্ঠানের নাম (ইংরেজি) *</label><input name="nameEn" required maxlength="150"></div>' +
      '<div class="fld full"><label>ঠিকানা *</label><input name="address" required maxlength="300"></div>' +
      '<div class="fld"><label>প্রধান শিক্ষকের নাম *</label><input name="head" required></div>' +
      '<div class="fld"><label>EIIN (যদি থাকে)</label><input name="eiin" inputmode="numeric" maxlength="8"></div>' +
      '<div class="fld"><label>মোবাইল নম্বর *</label><input name="mobile" required inputmode="numeric" placeholder="01XXXXXXXXX"></div>' +
      '<div class="fld"><label>ইমেইল (ঐচ্ছিক)</label><input name="email" type="email"></div>' +
      '<div class="fld"><label>লোগো</label><input type="file" accept="image/*" data-img="logo" data-max="240"><input type="hidden" name="logo"><img class="imgprev" data-prev="logo" style="display:none"></div>' +
      '<div class="fld"></div>' +
      '<div class="fld"><label>ইউজারনেম *</label><input name="username" required pattern="[A-Za-z0-9_]{4,20}" autocomplete="username"><small>৪-২০ অক্ষর: ইংরেজি অক্ষর, সংখ্যা, _</small></div>' +
      '<div class="fld"><label>পাসওয়ার্ড * (কমপক্ষে ৮)</label><input name="password" type="password" required minlength="8" autocomplete="new-password"></div>' +
      '<div class="fld full"><label><input type="checkbox" required style="width:auto"> আমি <a href="' + R.link('terms') + '" target="_blank">ব্যবহারবিধি</a> মেনে নিচ্ছি</label></div>' +
      '<div class="fld full"><button class="btn">রেজিস্ট্রেশন করুন</button></div></form></div></div>');
    R.bindImagePickers(el);
    $('#f', el).onsubmit = function (ev) {
      ev.preventDefault();
      R.api('register', R.formData(ev.target)).then(function (r) { R.setToken(r.token); R.toast('রেজিস্ট্রেশন সফল!', 'ok'); setTimeout(function () { location.href = R.link('dashboard'); }, 700); }, function (e) { $('#e', el).innerHTML = '<div class="err">' + esc(R.errMsg(e)) + '</div>'; window.scrollTo(0, 0); });
    };
  };

  /* ---------- বুট ---------- */
  function boot() {
    document.body.classList.add('rsg');
    var el = document.getElementById('rsg-app');
    if (!el) return;
    var page = el.getAttribute('data-page');
    if (!page) {
      var m = location.pathname.match(/\/p\/([A-Za-z0-9_-]+)\.html$/);
      page = m ? m[1] : 'home';
    }
    var fn = R.pages[page];
    if (!fn) { el.innerHTML = '<div class="wrap page"><p>পেজ পাওয়া যায়নি: ' + esc(page) + '</p></div>'; return; }
    try { fn(el); } catch (e) { console.error(e); el.innerHTML = '<div class="wrap page"><div class="err">ত্রুটি: ' + esc(e.message) + '</div></div>'; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  R.boot = boot;
})();
