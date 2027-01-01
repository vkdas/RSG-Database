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
    var items = [['home', 'হোম'], ['about', 'পরিচিতি'], ['plans', 'প্ল্যান'], ['templates', '১০০ ডিজাইন'], ['result', 'রেজাল্ট দেখুন'], ['faq', 'FAQ'], ['contact', 'যোগাযোগ']];
    return '<div class="nav"><div class="wrap"><a class="brand" href="' + R.link('home') + '">📄 <span>' + esc(CFG.BRAND) + '</span></a><button class="burger" id="rsg-burger">☰</button><ul id="rsg-nav">' +
      items.map(function (i) { return '<li><a class="' + (i[0] === active ? 'on' : '') + '" href="' + R.link(i[0]) + '">' + i[1] + '</a></li>'; }).join('') +
      (logged ? '<li><a class="btn sm" href="' + R.link('dashboard') + '">ড্যাশবোর্ড</a></li>' : '<li><a href="' + R.link('login') + '">লগইন</a></li><li><a class="btn sm" href="' + R.link('register') + '">রেজিস্ট্রেশন</a></li>') +
      '</ul></div></div>' + body +
      '<div class="foot foot2"><div class="wrap"><div class="f-grid"><div><div class="f-brand">📄 ' + esc(CFG.BRAND) + '</div><p>বাংলাদেশের স্কুলের জন্য অনলাইন রেজাল্ট শিট জেনারেটর — নম্বর দিন, রেজাল্ট শিট নিন।</p></div>' +
      '<div><h4>দ্রুত লিংক</h4><a href="' + R.link('plans') + '">প্ল্যান ও মূল্য</a><a href="' + R.link('templates') + '">১০০টি ডিজাইন</a><a href="' + R.link('result') + '">রেজাল্ট দেখুন</a><a href="' + R.link('faq') + '">সচরাচর জিজ্ঞাসা</a><a href="' + R.link('register') + '">রেজিস্ট্রেশন</a><a href="' + R.link('login') + '">লগইন</a></div>' +
      '<div><h4>যোগাযোগ</h4>' + (CFG.CONTACT_PHONE ? '<a href="tel:' + esc(CFG.CONTACT_PHONE) + '">📞 ' + esc(CFG.CONTACT_PHONE) + '</a>' : '') + (CFG.CONTACT_EMAIL ? '<a href="mailto:' + esc(CFG.CONTACT_EMAIL) + '">✉️ ' + esc(CFG.CONTACT_EMAIL) + '</a>' : '') + '<a href="' + R.link('contact') + '">যোগাযোগ পাতা</a></div></div>' +
      '<div class="f-b"><span>© ' + new Date().getFullYear() + ' ' + esc(CFG.BRAND) + '</span><a href="' + R.link('terms') + '">ব্যবহারবিধি ও গোপনীয়তা নীতি</a></div></div></div>';
  }
  function mount(el, active, body) {
    el.innerHTML = shell(active, body);
    var b = $('#rsg-burger', el); if (b) b.onclick = function () { var o = $('#rsg-nav', el).classList.toggle('open'); b.textContent = o ? '✕' : '☰'; b.setAttribute('aria-expanded', o ? 'true' : 'false'); };
  }

  var P = R.pages = {};


  /* ===================== পাবলিক পেজ (মার্কেটিং) ===================== */
  var N = function (n) { return R.TemplateLib.N(n, 'bn'); };
  var FAQ = [{"g": "শুরু ও মূল্য", "q": [["কত টাকা লাগে? একসঙ্গে অনেক মাস নেওয়া যায়?", "১ মাস ১০০ টাকা, ১২ মাস ১,০০০ টাকা, ২৪ মাস ১,৫০০ টাকা। একসঙ্গে সর্বোচ্চ ৬০ মাস পর্যন্ত নেওয়া যায়। নতুন স্কুলের জন্য প্রারম্ভিক অফার চালু থাকলে প্রথম ১২ মাস মাত্র ১০০ টাকা। সঠিক মূল্য ড্যাশবোর্ডের সাবস্ক্রিপশন পাতায় দেখা যায়।"], ["পেমেন্ট কীভাবে করব?", "ড্যাশবোর্ডের সাবস্ক্রিপশন পাতা থেকে মেয়াদ বেছে নিন, বিকাশ/নগদ/রকেটে টাকা পাঠিয়ে Transaction ID জমা দিন। যাচাই হলেই সাবস্ক্রিপশন চালু হয়।"], ["এক অ্যাকাউন্টে কয়টি স্কুল?", "একটি অ্যাকাউন্ট একটি প্রতিষ্ঠানের জন্য।"], ["কম্পিউটার বা আলাদা সফটওয়্যার লাগবে?", "না। ফোন বা কম্পিউটারের ব্রাউজার থাকলেই হবে, কিছু ইনস্টল করতে হয় না।"], ["মেয়াদ শেষ হলে ডেটা কি মুছে যাবে?", "না। পুরোনো তথ্য ও সংরক্ষিত রেজাল্ট থাকবে; শুধু নতুন নম্বর এন্ট্রি ও রেজাল্ট তৈরি বন্ধ থাকবে। নবায়ন করলেই আবার চালু।"]]}, {"g": "ফিচার", "q": [["রেজাল্ট কীভাবে তৈরি হয়?", "শ্রেণি, বিষয় ও শিক্ষার্থী যোগ করে পরীক্ষার নম্বর দিন। সিস্টেম নিজেই মোট নম্বর, গ্রেড, জিপিএ, পাস/ফেল ও মেধাক্রম বের করে দেয়।"], ["স্কুলের নিজস্ব গ্রেডিং নিয়ম দেওয়া যায়?", "হ্যাঁ। ডিফল্ট গ্রেডিংয়ের পাশাপাশি নিজের নিয়ম সেট করা যায়।"], ["একসাথে পুরো শ্রেণির PDF পাব?", "হ্যাঁ, একটি PDF-এ সব শিক্ষার্থীর পৃষ্ঠা পাবেন। একজনের আলাদা শিটও করা যায়।"], ["নোটিশ বোর্ডে লাগানোর জন্য শ্রেণিভিত্তিক তালিকা হবে?", "হ্যাঁ। শ্রেণিভিত্তিক শর্ট রেজাল্টে পুরো শ্রেণির ফলাফল এক তালিকায় পাবেন। ল্যান্ডস্কেপ বা পোর্ট্রেট এবং মেধা বা রোল অনুযায়ী সাজানো যায়।"], ["প্রত্যয়নপত্র ও ছাড়পত্র দেওয়া যায়?", "হ্যাঁ। প্রতিটির ক্রমিক সিরিয়াল নম্বর থাকে এবং স্কুলের নির্বাচিত ডিজাইনে ছাপা হয়।"], ["পরের বছর শিক্ষার্থীদের কীভাবে পরের শ্রেণিতে নেব?", "\"উত্তীর্ণ করুন\" থেকে মেধাক্রম অনুযায়ী নতুন রোলসহ শিক্ষার্থীদের পরের শ্রেণিতে নিন। আগের বছরের রেজাল্ট অক্ষত থাকে এবং নতুন বছরের জন্য পরীক্ষা কপি করা যায়।"], ["ইংরেজিতে রেজাল্ট শিট হবে?", "হ্যাঁ। ড্যাশবোর্ডের \"ভাষা\" অপশন থেকে ইংরেজি নির্বাচন করুন।"], ["প্রবেশপত্র (এডমিট কার্ড) ও পরীক্ষার রুটিন কীভাবে বানাব?", "ড্যাশবোর্ডের \"প্রবেশপত্র, রুটিন ও আসন বিন্যাস\" থেকে পরীক্ষা ও শ্রেণি বেছে নিলেই প্রবেশপত্র তৈরি হয়। এক A4 পাতায় ২টি কার্ড ছাপা হয়; চাইলে শিক্ষার্থীর ছবি, পরীক্ষার বিষয় ও অভিভাবকের নাম যোগ করা যায়। রুটিনে বিষয়ভিত্তিক তারিখ ও সময় দিলে এক পাতায় ২টি শ্রেণির রুটিন ছাপা যায়। একই দিনে একই বিষয় অনেক শ্রেণিতে হলে এক ধাপে সবগুলোর তারিখ বসানো যায়।"], ["পরীক্ষার হলের আসন বিন্যাস ও আসনের স্টিকার হয়?", "হ্যাঁ। কক্ষ ও আসন সংখ্যা দিলে শ্রেণিভিত্তিক বা মিশ্রভাবে আসন বিন্যাস হয়। প্রতিটি শিক্ষার্থীর জন্য স্কুলের লোগো, নাম, শ্রেণি, রোল ও আসন নম্বরসহ ছোট স্টিকার ছাপা যায়, প্রতি A4 পাতায় ১০ বা ১২টি। শিক্ষকরা সেগুলো বেঞ্চে লাগিয়ে দেন।"], ["অভিভাবককে এসএমএসে জানানো যায়?", "হ্যাঁ। রেজাল্ট প্রকাশের খবর বা প্রবেশপত্রের লিংক (পরীক্ষার তারিখসহ) অভিভাবকের মোবাইলে এসএমএসে পাঠানো যায়। বার্তার ধরন বেছে নিলে ১, ২ বা ৩ এসএমএসের খরচ পাঠানোর আগেই দেখা যায়। এসএমএসের খরচ সাবস্ক্রিপশনের বাইরে আলাদাভাবে দিতে হয়।"], ["২০ বা ৪০ নম্বরের পরীক্ষাও কি নেওয়া যায়?", "হ্যাঁ। পরীক্ষা তৈরির সময় \"এই পরীক্ষার পূর্ণমান\" ২০ বা ৪০ দিলে ওই পরীক্ষার সব বিষয় সেই মানের হয় এবং গ্রেড শতকরা হারে বের হয়। মাসিক পরীক্ষায় সব বিষয় না হলে বিষয়ও বাদ দেওয়া যায়।"], ["অভিভাবক কি অনলাইনে রেজাল্ট দেখতে পারবেন?", "হ্যাঁ। স্কুল চাইলে ড্যাশবোর্ড থেকে অনলাইন রেজাল্ট চালু করতে পারে (ডিফল্টে বন্ধ থাকে)। স্কুল যে পরীক্ষা প্রকাশ করবে শুধু সেটির রেজাল্টই শ্রেণি ও রোল দিয়ে দেখা যায়, প্রিন্ট ও PDF-ও করা যায়। স্কুল তার রেজাল্ট দেখার লিংক ও স্কুল কোড অভিভাবকদের নোটিশ বা মেসেজে জানিয়ে দেয়, তাই অন্য কেউ সহজে খুঁজে পায় না। স্কুল চাইলে পরীক্ষার আগে প্রবেশপত্রও অনলাইনে চালু করতে পারে; অভিভাবক স্কুল কোড, শ্রেণি ও রোল দিয়ে নিজের সন্তানেরটা দেখে প্রিন্ট বা PDF করতে পারেন।"]]}, {"g": "ডেটা ও নিরাপত্তা", "q": [["আমার স্কুলের ডেটা কি নিরাপদ?", "প্রতিটি স্কুলের ডেটা আলাদা, অন্য কেউ দেখতে পায় না। পাসওয়ার্ড হ্যাশ করে রাখা হয় এবং তৃতীয় পক্ষের কাছে ডেটা বিক্রি করা হয় না।"], ["পাসওয়ার্ড ভুলে গেলে কী করব?", "লগইন পেজে \"পাসওয়ার্ড ভুলে গেছেন?\" চাপুন। নিবন্ধিত ইমেইলে ৬ অঙ্কের কোড যাবে। ইমেইল না দিয়ে থাকলে আমাদের সঙ্গে যোগাযোগ করুন।"]]}];

  function ctaBand(title, sub) {
    return '<div class="mk-cta"><div class="wrap"><h2>' + title + '</h2><p>' + sub + '</p><div class="mk-cta-b"><a class="btn sec" href="' + R.link('register') + '">রেজিস্ট্রেশন করুন</a><a class="btn ghostw" href="tel:' + esc(CFG.CONTACT_PHONE || '') + '">📞 ' + esc(CFG.CONTACT_PHONE || 'কল করুন') + '</a></div></div></div>';
  }
  function phead(tag, title, sub) {
    return '<div class="mk-phead"><div class="wrap">' + (tag ? '<span class="mk-badge dark">' + tag + '</span>' : '') + '<h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>';
  }
  /** মূল্য কার্ড: ১ মাস / ১২ মাস (জনপ্রিয়) / ২৪ মাস (সেরা)। অফার থাকলে আলাদা ব্যানার। */
  function pricing(i) {
    i = i || {};
    var r = i.rates || { month: 100, y1: 1000, y2: 1500 };
    var s12 = r.month * 12 - r.y1, s24 = r.month * 24 - r.y2;
    var offer = i.slotsLeft > 0
      ? '<div class="mk-offer"><b>🎉 প্রারম্ভিক অফার</b><span>নতুন স্কুলের জন্য প্রথম ' + N(i.introMonths || 12) + ' মাস মাত্র <b>৳' + N(i.introPrice || 100) + '</b> — অফারে আর <b>' + N(i.slotsLeft) + 'টি</b> স্কুল বাকি</span></div>' : '';
    function card(name, months, price, extra, cls) {
      return '<div class="mk-pc ' + (cls || '') + '">' + (cls === 'pop' ? '<i class="rib">জনপ্রিয়</i>' : cls === 'best' ? '<i class="rib b">সেরা সাশ্রয়</i>' : '') + '<h3>' + name + '</h3><div class="mk-pp">৳' + N(price) + '<small>/' + months + '</small></div><p class="mk-ps">' + (extra || '&nbsp;') + '</p><a class="btn ' + (cls ? '' : 'ghost') + '" href="' + R.link('register') + '">শুরু করুন</a></div>';
    }
    return offer + '<div class="mk-pgrid">' +
      card('১ মাস', '১ মাস', r.month, 'ছোট করে শুরু করতে', '') +
      card('১ বছর', '১২ মাস', r.y1, s12 > 0 ? '<b>৳' + N(s12) + '</b> সাশ্রয় (মাসে ৳' + N(Math.round(r.y1 / 12)) + ')' : '', 'pop') +
      card('২ বছর', '২৪ মাস', r.y2, s24 > 0 ? '<b>৳' + N(s24) + '</b> সাশ্রয় (মাসে ৳' + N(Math.round(r.y2 / 24)) + ')' : '', 'best') + '</div>' +
      '<p class="mk-pn">সব প্ল্যানে সব ফিচার · সীমাহীন শিক্ষার্থী ও রেজাল্ট · একসঙ্গে সর্বোচ্চ ৬০ মাস পর্যন্ত নেওয়া যায়</p>';
  }
  function heroPreview(el) {
    var box = $('#hp', el); if (!box) return;
    var TL = R.TemplateLib; TL.loadFonts();
    R.getTemplates().then(function (list) {
      var t = list[0], d = TL.sample('bn');
      box.innerHTML = TL.scaled(TL.render(t.config, d, d.students[0], 'bn'));
      TL.fit(box);
    }).catch(function () { var p = $('.mk-prev', el); if (p) p.style.display = 'none'; });
  }
  function showcase(el) {
    var box = $('#sc', el); if (!box) return;
    var TL = R.TemplateLib; TL.loadFonts();
    R.getTemplates().then(function (list) {
      var pick = [list[0], list[Math.floor(list.length * 0.34)], list[Math.floor(list.length * 0.67)]].filter(Boolean), d = TL.sample('bn');
      box.innerHTML = pick.map(function (t) { return '<div class="tc">' + TL.scaled(TL.render(t.config, d, d.students[0], 'bn')) + '<b>' + esc(t.name) + '</b></div>'; }).join('');
      TL.fit(box);
    }).catch(function () { });
  }

  P.home = function (el) {
    var cats = R.TemplateLib.CATS;
    var feats = [
      ['🧮', 'স্বয়ংক্রিয় ফলাফল', 'মোট নম্বর, গ্রেড, জিপিএ, পাস/ফেল ও মেধাক্রম নিজে নিজে। ১০০, ৪০ বা ২০ — যেকোনো পূর্ণমানের পরীক্ষা, স্কুলের নিজস্ব গ্রেডিং নিয়মসহ।'],
      ['🎨', '১০০টি A4 ডিজাইন', '১০ ক্যাটাগরির ১০০টি পেশাদার রেজাল্ট শিট। স্কুলের লোগো, নাম ও ঠিকানাসহ।'],
      ['📋', 'নোটিশ বোর্ডের শ্রেণিভিত্তিক রেজাল্ট', 'পুরো শ্রেণির মেধাতালিকা এক পাতায় — ল্যান্ডস্কেপ বা পোর্ট্রেট, মেধা বা রোল অনুযায়ী।'],
      ['🏅', 'প্রত্যয়নপত্র ও ছাড়পত্র', 'ক্রমিক সিরিয়াল নম্বরসহ। স্কুলের নির্বাচিত ডিজাইনেই ছাপা হয়।'],
      ['🎓', 'পরের শ্রেণিতে উত্তীর্ণ', 'বছর শেষে এক ধাপে শিক্ষার্থীদের পরের শ্রেণিতে নিন। আগের বছরের রেজাল্ট অক্ষত থাকে।'],
      ['📄', 'PDF ও প্রিন্ট', 'বাংলা ফন্টসহ নিখুঁত PDF। একজনের বা পুরো শ্রেণির একসঙ্গে।'],
      ['🌐', 'বাংলা ও ইংরেজি', 'ড্যাশবোর্ড ও রেজাল্ট শিট দুই ভাষাতেই।'],
      ['🔒', 'আলাদা ও নিরাপদ ডেটা', 'প্রতিটি স্কুলের তথ্য আলাদা। অন্য কেউ দেখতে পায় না।'],
      ['🔎', 'অনলাইনে রেজাল্ট ও প্রবেশপত্র', 'আপনি চালু করলে অভিভাবক স্কুলের লিংকে শ্রেণি ও রোল দিয়ে সন্তানের রেজাল্ট ও প্রবেশপত্র দেখতে, প্রিন্ট ও PDF করতে পারেন।'],
      ['🪪', 'প্রবেশপত্র ও পরীক্ষার রুটিন', '১০০টি ডিজাইনের মধ্যে থেকে বেছে নিন। এক A4 পাতায় ২টি প্রবেশপত্র, ২টি শ্রেণির রুটিন। ছবি ও বিষয়সহ বা ছাড়া।'],
      ['🪑', 'আসন বিন্যাস ও স্টিকার', 'কক্ষ অনুযায়ী আসন তালিকা, আর লোগো-নাম-রোলসহ আসনের স্টিকার — শিক্ষকরা বেঞ্চে লাগাতে পারেন।'],
      ['💬', 'অভিভাবককে এসএমএস', 'রেজাল্ট বা প্রবেশপত্রের লিংক মোবাইলে। ১, ২ বা ৩ এসএমএসের খরচ পাঠানোর আগেই দেখতে পাবেন।']
    ];
    mount(el, 'home',
      '<div class="hero mk-hero"><div class="wrap"><div class="hero-grid"><div class="hero-t">' +
      '<span class="mk-badge">বাংলাদেশের স্কুল শিক্ষকদের জন্য</span>' +
      '<h1>রেজাল্ট শিট বানানোর ঝামেলা শেষ — <span class="hl">নম্বর দিন, বাকিটা আমরা করি</span></h1>' +
      '<p>স্বয়ংক্রিয় রেজাল্ট, জিপিএ ও মেধাক্রম। ১০০টি A4 ডিজাইনে মার্কশিট, প্রবেশপত্র, পরীক্ষার রুটিন ও আসন বিন্যাস, অভিভাবককে এসএমএস — পরীক্ষার আগে ও পরের সব কাজ এক জায়গায়, বাংলায়।</p>' +
      '<div class="mk-hb"><a class="btn sec" href="' + R.link('register') + '">মাত্র ১০০ টাকায় শুরু করুন</a><a class="btn" href="' + R.link('templates') + '">১০০টি ডিজাইন দেখুন</a></div>' +
      '<ul class="mk-chips"><li>✓ ইনস্টল লাগে না</li><li>✓ মোবাইলেও চলে</li><li>✓ সীমাহীন শিক্ষার্থী</li><li>✓ বাংলা ও ইংরেজি</li></ul>' +
      '<div id="ho"></div></div>' +
      '<div class="mk-prev"><div class="mk-prev-in" id="hp"></div><span class="mk-tag t1">✓ স্বয়ংক্রিয় জিপিএ</span><span class="mk-tag t2">✓ মেধাক্রম</span></div></div></div></div>' +

      '<div class="mk-strip"><div class="wrap"><div><b>১০০</b><span>রেজাল্ট ডিজাইন</span></div><div><b>A4</b><span>PDF ও প্রিন্ট</span></div><div><b>২ ভাষা</b><span>বাংলা · English</span></div><div><b>৳১০০</b><span>থেকে শুরু</span></div></div></div>' +

      '<div class="wrap"><h2 class="sec-t">রেজাল্টের সময় শিক্ষকের যে কষ্টগুলো আর থাকবে না</h2>' +
      '<div class="mk-cmp"><div class="card bad"><h3>😓 হাতে বা এক্সেলে</h3><ul>' + [
        'প্রতিটি শিক্ষার্থীর মোট নম্বর ও জিপিএ হাতে হিসাব',
        'মেধাক্রমে ভুলের ভয়, বারবার মিলিয়ে দেখা',
        'ওয়ার্ডে একটি একটি করে শিট সাজানো',
        'নোটিশ বোর্ডের তালিকা আবার নতুন করে টাইপ',
        'প্রবেশপত্র ও রুটিন আলাদা ফাইলে সাজানো, আসন ঠিক করতে দীর্ঘ সময়',
        'প্রত্যয়নপত্র ও ছাড়পত্র হাতে লেখা',
        'পরের বছর সব শিক্ষার্থী আবার শুরু থেকে এন্ট্রি'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="card good"><h3>😊 আমাদের সিস্টেমে</h3><ul>' + [
        'নম্বর দিলেই মোট, গ্রেড ও জিপিএ নিজে নিজে',
        'মেধাক্রম স্বয়ংক্রিয়, একই নিয়মে সবার জন্য',
        'এক ক্লিকে পুরো শ্রেণির রেজাল্ট শিট (PDF)',
        'শ্রেণিভিত্তিক তালিকা সরাসরি ছাপার উপযোগী',
        'প্রবেশপত্র, রুটিন ও আসনের স্টিকার কয়েক ক্লিকেই তৈরি',
        'সিরিয়াল নম্বরসহ সনদ, নাম নির্বাচন করলেই তৈরি',
        'এক ধাপে পরের শ্রেণিতে উত্তীর্ণ, ইতিহাস সংরক্ষিত'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div></div>' +

      '<div class="wrap"><h2 class="sec-t">পরীক্ষার আগে ও পরে — সব এক জায়গায়</h2><div class="mk-cmp">' +
      '<div class="card"><h3>📝 পরীক্ষার আগে</h3><ul>' + [
        'প্রবেশপত্র: স্কুলের পছন্দের ডিজাইনে, এক পাতায় ২টি',
        'পরীক্ষার রুটিন: তারিখ, বার ও সময়সহ, এক পাতায় ২টি শ্রেণি',
        'একই বিষয় অনেক শ্রেণিতে একই দিনে হলে এক ধাপে তারিখ বসানো',
        'আসন বিন্যাস ও বেঞ্চে লাগানোর স্টিকার',
        'অভিভাবককে এসএমএসে পরীক্ষার তারিখ ও প্রবেশপত্রের লিংক'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="card"><h3>✅ পরীক্ষার পরে</h3><ul>' + [
        'নম্বর এন্ট্রি, মোট নম্বর, গ্রেড, জিপিএ ও মেধাক্রম স্বয়ংক্রিয়',
        'মার্কশিট, নোটিশ বোর্ডের তালিকা, PDF ও প্রিন্ট',
        'রেজাল্ট প্রকাশের তারিখ ও সময় আগেই ঠিক করে রাখা',
        'অভিভাবককে রেজাল্টের লিংকসহ এসএমএস',
        'অভিভাবক নিজেই অনলাইনে রেজাল্ট দেখে PDF করতে পারেন'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div></div>' +

      '<div class="mk-band"><div class="wrap"><h2 class="sec-t" style="margin-top:0">অভিভাবকের জন্য সুবিধা</h2><div class="grid g3">' + [
        ['📱', 'মোবাইলে সরাসরি খবর', 'রেজাল্ট বা প্রবেশপত্র প্রস্তুত হলে এসএমএসে লিংক আসে। স্কুলে গিয়ে খোঁজ নিতে হয় না।'],
        ['🔑', 'নিজের সন্তানেরটাই দেখা', 'স্কুল কোড, শ্রেণি ও রোল দিলে শুধু নিজের সন্তানের রেজাল্ট ও প্রবেশপত্র দেখা যায়। অন্যেরটা নয়।'],
        ['🖨', 'প্রিন্ট ও PDF', 'প্রবেশপত্র হারালে বা রেজাল্ট লাগলে নিজেই আবার বের করে প্রিন্ট বা সেভ করে নেওয়া যায়।']
      ].map(function (f) { return '<div class="card"><h3><span class="ic">' + f[0] + '</span>' + f[1] + '</h3><p>' + f[2] + '</p></div>'; }).join('') + '</div><p class="mk-pn" style="margin-top:12px">স্কুল চালু করলে তবেই এগুলো কাজ করে। এসএমএসের খরচ সাবস্ক্রিপশনের বাইরে আলাদা এবং পাঠানোর আগেই ড্যাশবোর্ডে দেখা যায়।</p></div></div>' +

      '<div class="mk-band"><div class="wrap"><h2 class="sec-t" style="margin-top:0">যা যা পাচ্ছেন</h2><div class="grid g3">' +
      feats.map(function (f) { return '<div class="card"><h3><span class="ic">' + f[0] + '</span>' + f[1] + '</h3><p>' + f[2] + '</p></div>'; }).join('') + '</div></div></div>' +

      '<div class="wrap"><h2 class="sec-t">শুরু করা কত সহজ</h2><div class="mk-steps">' + [
        ['১', 'রেজিস্ট্রেশন', 'স্কুলের নাম, ঠিকানা ও লোগো দিয়ে ২ মিনিটে অ্যাকাউন্ট খুলুন।'],
        ['২', 'তথ্য ও নম্বর দিন', 'শ্রেণি, বিষয় ও শিক্ষার্থী যোগ করে পরীক্ষার নম্বর এন্ট্রি করুন।'],
        ['৩', 'প্রবেশপত্র ও রুটিন', 'পরীক্ষার আগে প্রবেশপত্র, রুটিন ও আসন বিন্যাস প্রিন্ট করুন বা অভিভাবককে লিংক পাঠান।'],
        ['৪', 'রেজাল্ট শিট নিন', 'পছন্দের ডিজাইনে রেজাল্ট দেখুন, PDF করুন বা সরাসরি প্রিন্ট দিন।']
      ].map(function (s) { return '<div class="card mk-step"><span class="n">' + s[0] + '</span><h3>' + s[1] + '</h3><p>' + s[2] + '</p></div>'; }).join('') + '</div></div>' +

      '<div class="wrap"><h2 class="sec-t">আপনার স্কুলের রেজাল্ট শিট এমন দেখাবে</h2><p class="mk-lead">নিচের নমুনাগুলো আমাদের সিস্টেমের আসল রেজাল্ট শিট (নমুনা তথ্য দিয়ে)।</p><div class="gal mk-gal" id="sc"></div>' +
      '<div style="text-align:center;margin-top:18px"><a class="btn" href="' + R.link('templates') + '">সব ১০০টি ডিজাইন দেখুন</a></div>' +
      '<div class="mk-cats">' + cats.map(function (c) { return '<span>' + c.bn + '</span>'; }).join('') + '</div></div>' +

      '<div class="mk-who"><div class="wrap"><h2 class="sec-t" style="margin-top:0">কাদের জন্য</h2><div class="mk-pills">' + ['কিন্ডারগার্টেন', 'প্রাথমিক বিদ্যালয়', 'মাধ্যমিক বিদ্যালয়', 'মাদ্রাসা', 'কোচিং সেন্টার'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><p class="mk-lead">প্রধান শিক্ষক, শ্রেণি শিক্ষক বা অফিস সহকারী — যিনিই রেজাল্ট তৈরি করেন, তার সময় বাঁচাতে।</p></div></div>' +

      '<div class="wrap"><h2 class="sec-t">সহজ ও স্বচ্ছ মূল্য</h2><div id="pc">' + pricing() + '</div><p class="mk-pay">পেমেন্ট: <b>বিকাশ</b> · <b>নগদ</b> · <b>রকেট</b> — Transaction ID জমা দিলে যাচাই করে চালু করা হয়।</p></div>' +

      '<div class="wrap"><h2 class="sec-t">সাধারণ প্রশ্ন</h2><div class="mk-faq">' + FAQ[0].q.slice(0, 3).concat(FAQ[2].q.slice(0, 1)).map(function (x) { return '<details class="card"><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('') + '</div><p style="text-align:center"><a href="' + R.link('faq') + '">সব প্রশ্ন ও উত্তর দেখুন →</a></p></div>' +
      ctaBand('আজই আপনার স্কুলের প্রথম রেজাল্ট শিট বানান', 'রেজিস্ট্রেশন করে সাবস্ক্রিপশন নিলেই সব ফিচার চালু। প্রশ্ন থাকলে সরাসরি কল করুন।'));
    heroPreview(el); showcase(el);
    R.api('publicInfo', {}, null, true).then(function (i) {
      var s = $('#pc', el); if (s) s.innerHTML = pricing(i);
      var h = $('#ho', el);
      if (h && i.slotsLeft > 0) h.innerHTML = '<div class="mk-hoff">🎉 প্রারম্ভিক অফার: প্রথম ' + N(i.introMonths) + ' মাস মাত্র ৳' + N(i.introPrice) + ' — আর ' + N(i.slotsLeft) + 'টি স্কুল বাকি</div>';
    }, function () { });
  };

  P.about = function (el) {
    mount(el, 'about', phead('আমাদের সম্পর্কে', 'শিক্ষকের সময় বাঁচানোই আমাদের কাজ', 'বাংলাদেশের স্কুলের জন্য বানানো — যাতে রেজাল্টের হিসাব নয়, শিক্ষার্থীর দিকে বেশি সময় দেওয়া যায়।') +
      '<div class="wrap page"><div class="grid g2"><div class="card"><h3>কেন বানানো হলো</h3><p>পরীক্ষার পর রেজাল্ট তৈরি মানেই দিনের পর দিন হিসাব, মিলিয়ে দেখা আর ওয়ার্ড বা এক্সেলে সাজানো। এই কাজটাই সহজ ও নির্ভুল করতে আমরা অনলাইন রেজাল্ট শিট জেনারেটর তৈরি করেছি।</p><p>নম্বর দিলেই সিস্টেম গ্রেড, জিপিএ ও মেধাক্রম বের করে এবং আপনার পছন্দের ডিজাইনে সুন্দর A4 রেজাল্ট শিট দেয়।</p></div>' +
      '<div class="card"><h3>স্কুলের প্রতিদিনের কাজেও</h3><p>শুধু রেজাল্ট নয় — নোটিশ বোর্ডের শ্রেণিভিত্তিক তালিকা, পরীক্ষার প্রবেশপত্র, রুটিন ও আসন বিন্যাস, প্রত্যয়নপত্র, ছাড়পত্র এবং বছর শেষে পরের শ্রেণিতে উত্তীর্ণ করার কাজও এখানেই করা যায়। অভিভাবককে এসএমএসে রেজাল্ট বা প্রবেশপত্রের লিংকও পাঠানো যায়।</p><p>সবকিছু মোবাইল বা কম্পিউটারের ব্রাউজারে চলে, আলাদা কিছু ইনস্টল করতে হয় না।</p></div></div>' +
      '<h2 class="sec-t">আমাদের নীতি</h2><div class="grid g3">' + [
        ['🔒', 'ডেটা আপনার', 'প্রতিটি স্কুলের তথ্য আলাদা। অন্য কেউ দেখতে পায় না এবং তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।'],
        ['💬', 'সহজ ভাষা, সরাসরি সহায়তা', 'পুরো সিস্টেম বাংলায়। সমস্যা হলে সরাসরি কল বা ইমেইল করুন।'],
        ['💰', 'স্বচ্ছ মূল্য', 'লুকানো খরচ নেই। সব ফিচার সব প্ল্যানে; মেয়াদ শেষ হলেও আপনার তথ্য থাকে।']
      ].map(function (f) { return '<div class="card"><h3><span class="ic">' + f[0] + '</span>' + f[1] + '</h3><p>' + f[2] + '</p></div>'; }).join('') + '</div></div>' +
      ctaBand('আপনার স্কুলেও শুরু করুন', 'রেজিস্ট্রেশন করে আজই প্রথম রেজাল্ট শিট বানান।'));
  };

  P.plans = function (el) {
    mount(el, 'plans', phead('প্ল্যান ও মূল্য', 'সহজ, স্বচ্ছ মূল্য', 'সব ফিচার সব প্ল্যানে। একসঙ্গে যত বেশি মাস নেবেন, তত সাশ্রয়।') +
      '<div class="wrap page"><div id="pc2">' + pricing() + '</div>' +
      '<h2 class="sec-t">সব প্ল্যানে যা থাকছে</h2><div class="mk-incl">' + ['১০০টি A4 রেজাল্ট ডিজাইন', 'স্বয়ংক্রিয় গ্রেড, জিপিএ ও মেধাক্রম', 'PDF ও প্রিন্ট (একক ও পুরো শ্রেণি)', 'শ্রেণিভিত্তিক শর্ট রেজাল্ট', 'প্রত্যয়নপত্র ও ছাড়পত্র', 'প্রবেশপত্র, রুটিন ও আসন বিন্যাস', 'অনলাইনে রেজাল্ট ও প্রবেশপত্র (অভিভাবকের জন্য)', 'পরের শ্রেণিতে উত্তীর্ণকরণ', 'বাংলা ও ইংরেজি', 'সীমাহীন শিক্ষার্থী ও পরীক্ষা'].map(function (x) { return '<span>✓ ' + x + '</span>'; }).join('') + '</div>' +
      '<div class="grid g2" style="margin-top:34px"><div class="card"><h3>কীভাবে পেমেন্ট করবেন</h3><ol class="mk-ol"><li>রেজিস্ট্রেশন করে লগইন করুন</li><li>ড্যাশবোর্ডে "সাবস্ক্রিপশন" খুলুন</li><li>কত মেয়াদের জন্য নেবেন বেছে নিন; বিকাশ/নগদ/রকেটে ওই টাকা পাঠান</li><li>Transaction ID জমা দিন</li><li>যাচাই হলেই সাবস্ক্রিপশন চালু</li></ol></div>' +
      '<div class="card"><h3>জেনে রাখুন</h3><ul class="mk-ul"><li>একটি সাবস্ক্রিপশন একটি প্রতিষ্ঠানের জন্য।</li><li>মেয়াদ শেষ হলেও পুরোনো তথ্য ও রেজাল্ট সংরক্ষিত থাকে। নবায়ন করলেই আবার চালু।</li><li>প্রশ্ন থাকলে কল করুন: <b>' + esc(CFG.CONTACT_PHONE || '') + '</b></li></ul></div></div></div>' +
      ctaBand('এখনই শুরু করুন', '১০০ টাকা থেকে — সব ফিচারসহ।'));
    R.api('publicInfo', {}, null, true).then(function (i) { var s = $('#pc2', el); if (s) s.innerHTML = pricing(i); }, function () { });
  };

  P.faq = function (el) {
    mount(el, 'faq', phead('সহায়তা', 'সচরাচর জিজ্ঞাসা', 'আপনার প্রশ্নের উত্তর এখানে না পেলে সরাসরি যোগাযোগ করুন।') +
      '<div class="wrap page mk-faqp">' + FAQ.map(function (g) {
        return '<h2 class="mk-gh">' + g.g + '</h2>' + g.q.map(function (x) { return '<details class="card"><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('');
      }).join('') + '</div>' + ctaBand('উত্তর খুঁজে পাননি?', 'কল বা ইমেইল করুন — আমরা সাহায্য করব।'));
  };

  P.contact = function (el) {
    var ph = CFG.CONTACT_PHONE || '', em = CFG.CONTACT_EMAIL || '';
    mount(el, 'contact', phead('যোগাযোগ', 'আমরা পাশে আছি', 'রেজিস্ট্রেশন, পেমেন্ট, পাসওয়ার্ড বা যেকোনো সমস্যায় যোগাযোগ করুন।') +
      '<div class="wrap page"><div class="grid g2"><div class="card mk-cc"><span class="ic">📞</span><h3>কল করুন</h3><p class="big">' + esc(ph || 'নম্বর যোগ করুন') + '</p><a class="btn" href="tel:' + esc(ph) + '">এখনই কল করুন</a></div>' +
      '<div class="card mk-cc"><span class="ic">✉️</span><h3>ইমেইল করুন</h3><p class="big">' + esc(em || 'ইমেইল যোগ করুন') + '</p><a class="btn ghost" href="mailto:' + esc(em) + '?subject=' + encodeURIComponent('রেজাল্ট শিট জেনারেটর — সহায়তা') + '">ইমেইল পাঠান</a></div></div>' +
      '<h2 class="sec-t">কী বিষয়ে সাহায্য পাবেন</h2><div class="mk-incl">' + ['রেজিস্ট্রেশন ও লগইন', 'পেমেন্ট ও সাবস্ক্রিপশন', 'পাসওয়ার্ড পুনরুদ্ধার', 'রেজাল্ট ও ডিজাইন সংক্রান্ত', 'প্রত্যয়নপত্র/ছাড়পত্র', 'বছর শেষে উত্তীর্ণকরণ'].map(function (x) { return '<span>✓ ' + x + '</span>'; }).join('') + '</div></div>');
  };

  P.terms = function (el) {
    mount(el, 'terms', phead('', 'ব্যবহারবিধি ও গোপনীয়তা নীতি', '') +
      '<div class="wrap page prose"><div class="card"><h3>ব্যবহারবিধি</h3><ul><li>একটি সাবস্ক্রিপশন একটি প্রতিষ্ঠানের জন্য; শেয়ার/পুনঃবিক্রয় নিষিদ্ধ।</li><li>পেমেন্ট ফেরতযোগ্য নয় (ভুল পেমেন্ট ছাড়া)।</li><li>ভুল নম্বর/তথ্যের দায় ব্যবহারকারীর।</li><li>অপব্যবহারে অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে।</li></ul></div>' +
      '<div class="card" style="margin-top:16px"><h3>গোপনীয়তা</h3><ul><li>আপনার স্কুলের ডেটা অন্য কেউ দেখতে পায় না।</li><li>পাসওয়ার্ড হ্যাশ করে রাখা হয়।</li><li>তৃতীয় পক্ষের কাছে ডেটা বিক্রি করা হয় না।</li><li>মেয়াদ শেষ হলেও আপনার ডেটা সংরক্ষিত থাকে।</li></ul></div></div>');
  };

  P.templates = function (el) {
    mount(el, 'templates', phead('১০০টি ডিজাইন', 'আপনার স্কুলের জন্য সঠিক ডিজাইনটি বেছে নিন', '১০ ক্যাটাগরি × ১০ ডিজাইন। প্রতিটি A4 সাইজে, স্কুলের লোগো ও নামসহ। "বড় প্রিভিউ" চাপলে পূর্ণ আকারে দেখুন (নমুনা তথ্য দিয়ে)।') +
      '<div class="wrap page"><div id="g"></div></div>' + ctaBand('পছন্দ হয়েছে?', 'রেজিস্ট্রেশন করে নিজের স্কুলের তথ্য দিয়ে দেখুন।'));
    R.gallery($('#g', el), { lang: 'bn' });
  };

  /* লগইন/রেজিস্ট্রেশনের পাশের প্যানেল */
  function authSide(title, pts) {
    return '<aside class="auth-side"><h2>' + title + '</h2><ul>' + pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul><p class="as-c">সহায়তা: ' + esc(CFG.CONTACT_PHONE || '') + '</p></aside>';
  }

  /* ---------- অনলাইনে রেজাল্ট দেখা (অভিভাবক/শিক্ষার্থী) ---------- */
  P.result = function (el) {
    var qs = new URLSearchParams(location.search);
    var code = String(qs.get('s') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var TL = R.TemplateLib;
    var X = {
      bn: { title: 'অনলাইনে রেজাল্ট দেখুন', exam: 'পরীক্ষা', cls: 'শ্রেণি', roll: 'রোল নম্বর', name: 'শিক্ষার্থীর নাম', nameH: 'নামের অন্তত ৩ অক্ষর (বাংলা বা ইংরেজি)', go: 'রেজাল্ট দেখুন', none: 'এখনো কোনো পরীক্ষার ফলাফল প্রকাশ হয়নি।', pick: '— বাছুন —', gpa: 'জিপিএ', grade: 'গ্রেড', res: 'ফলাফল', pass: 'উত্তীর্ণ', fail: 'অনুত্তীর্ণ', rank: 'মেধাক্রম', print: 'প্রিন্ট', pdf: 'PDF ডাউনলোড', code: 'স্কুল কোড', codeGo: 'এগিয়ে যান', codeH: 'স্কুল থেকে পাওয়া কোড লিখুন', tot: 'মোট নম্বর', note: 'এটি স্কুলের প্রকাশিত রেজাল্টের অনলাইন কপি। কোনো ভুল থাকলে স্কুলের সঙ্গে যোগাযোগ করুন।', pw: 'প্রস্তুত করা হচ্ছে...' },
      en: { title: 'View Result Online', exam: 'Examination', cls: 'Class', roll: 'Roll number', name: 'Student name', nameH: 'At least 3 letters of the name', go: 'View Result', none: 'No result has been published yet.', pick: '— select —', gpa: 'GPA', grade: 'Grade', res: 'Result', pass: 'Passed', fail: 'Failed', rank: 'Merit position', print: 'Print', pdf: 'Download PDF', code: 'School code', codeGo: 'Continue', codeH: 'Enter the code given by your school', tot: 'Total marks', note: 'This is an online copy of the result published by the school. Contact the school if you find any mistake.', pw: 'Preparing...' }
    };
    var L = X.bn;
    function draw(body) {
      mount(el, 'result', '<div class="mk-phead"><div class="wrap"><h1>' + L.title + '</h1></div></div><div class="wrap page rs-wrap">' + body + '</div>');
    }
    function msg(t, cls) { draw('<div class="card rs-card"><div class="alert ' + (cls || '') + '" style="margin:0">' + esc(t) + '</div></div>'); }
    if (!code) {
      draw('<div class="card rs-card"><form class="form" id="cf"><div class="fld"><label>' + L.code + '</label><input name="c" required maxlength="12" autocomplete="off" style="text-transform:uppercase" placeholder="' + L.codeH + '"></div><button class="btn">' + L.codeGo + '</button></form></div>');
      $('#cf', el).onsubmit = function (ev) { ev.preventDefault(); var v = ev.target.c.value.trim().toUpperCase(); location.href = location.pathname + '?s=' + encodeURIComponent(v) + ''; };
      return;
    }
    R.api('publicResultInfo', { code: code }, null, true).then(function (info) {
      L = X[info.school.lang === 'en' ? 'en' : 'bn'];
      var sn = info.school.lang === 'en' ? (info.school.nameEn || info.school.nameBn) : (info.school.nameBn || info.school.nameEn);
      var head = '<div class="rs-head">' + (info.school.logo ? '<img src="' + esc(info.school.logo) + '" alt="">' : '') + '<h2>' + esc(sn) + '</h2>' + '' + '</div>';
      if (!info.exams.length) { draw('<div class="card rs-card">' + head + '<div class="alert" style="margin:0">' + L.none + '</div></div>'); return; }
      var en = info.school.lang === 'en', nm = function (o) { return en ? R.TemplateLib.enOf(o.nameEn, o.name) : o.name; };
      var eo = info.exams.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(nm(e) + ' (' + e.year + ')' + (e.soon && e.at ? (en ? ' — scheduled' : ' — ' + e.at + ' থেকে') : '')) + '</option>'; }).join('');
      var co = info.classes.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(nm(c)) + '</option>'; }).join('');
      draw('<div class="card rs-card">' + head + '<div id="re"></div><form class="form" id="rf">' +
        '<div class="fld"><label>' + L.exam + '</label><select name="examId" required>' + (info.exams.length > 1 ? '<option value="">' + L.pick + '</option>' : '') + eo + '</select></div>' +
        '<div class="fld"><label>' + L.cls + '</label><select name="classId" required><option value="">' + L.pick + '</option>' + co + '</select></div>' +
        '<div class="fld"><label>' + L.roll + '</label><input name="roll" required inputmode="numeric" maxlength="6" autocomplete="off"></div>' +
                '<button class="btn">' + L.go + '</button></form></div><div id="rr"></div>');
      $('#rf', el).onsubmit = function (ev) {
        ev.preventDefault();
        var d = R.formData(ev.target); d.code = code;
        d.roll = String(d.roll || '').replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); });
        $('#re', el).innerHTML = ''; $('#rr', el).innerHTML = '';
        R.api('publicResultGet', d).then(function (data) { show(data); }, function (e) { $('#re', el).innerHTML = '<div class="err">' + esc(R.errMsg(e)) + '</div>'; });
      };
      function show(data) {
        var st = data.students[0], lg = data.school.lang === 'en' ? 'en' : 'bn';
        var Nn = function (v) { return TL.N(v, lg); };
        TL.loadFonts();
        R.getTemplates().then(function (list) {
          var tp = list.filter(function (x) { return x.id === data.school.templateId; })[0] || list[0];
          var html = TL.render(tp.config, data, st, lg);
          var nm = lg === 'en' ? (st.nameEn || st.nameBn) : (st.nameBn || st.nameEn);
          var sum = '<div class="card rs-card"><h3 style="margin-top:0">' + esc(nm) + '</h3><div class="rs-sum">' +
            [[L.cls, esc(st.className)], [L.roll, Nn(st.roll)], [L.tot, Nn(st.total) + ' / ' + Nn(st.fullTotal)], [L.gpa, Nn(st.gpa)], [L.grade, esc(st.grade)], [L.res, '<span class="badge ' + (st.passed ? 'ok' : 'no') + '">' + (st.passed ? L.pass : L.fail) + '</span>']].concat(st.rank ? [[L.rank, Nn(st.rank)]] : [])
              .map(function (x) { return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
            '<div class="row" style="margin-top:14px;gap:10px"><button class="btn" id="rpr">🖨 ' + L.print + '</button><button class="btn ghost" id="rpd">⬇ ' + L.pdf + '</button></div></div>' +
            '<div class="card rs-card" style="padding:10px">' + TL.scaled(html) + '</div><p class="mk-pn" style="margin:10px 0 0">' + L.note + '</p>';
          var out = $('#rr', el); out.innerHTML = sum; TL.fit(out);
          out.scrollIntoView({ behavior: 'smooth', block: 'start' });
          $('#rpr', out).onclick = function () { TL.print(html); };
          $('#rpd', out).onclick = function () {
            var b = this; b.disabled = true; var old = b.textContent; b.textContent = L.pw;
            TL.pdf([html], String(data.cls.name + '-' + data.exam.name + '-' + st.roll).replace(/[^\w\u0980-\u09FF -]/g, '') + '.pdf', function () { })
              .then(function () { b.disabled = false; b.textContent = old; }, function (e) { b.disabled = false; b.textContent = old; $('#re', el).innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
          };
        });
      }
    }, function (e) { msg(R.errMsg(e), 'no'); });
  };

  /* ---------- অনলাইনে এডমিট কার্ড (অভিভাবক/শিক্ষার্থী) ---------- */
  P.admit = function (el) {
    var qs = new URLSearchParams(location.search);
    var code = String(qs.get('s') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var TL = R.TemplateLib;
    var X = {
      bn: { title: 'এডমিট কার্ড দেখুন', exam: 'পরীক্ষা', cls: 'শ্রেণি', roll: 'রোল নম্বর', go: 'এডমিট কার্ড দেখুন', none: 'এখনো কোনো পরীক্ষার এডমিট কার্ড অনলাইনে চালু হয়নি। স্কুলের সঙ্গে যোগাযোগ করুন।', pick: '— বাছুন —', print: 'প্রিন্ট', pdf: 'PDF ডাউনলোড', code: 'স্কুল কোড', codeGo: 'এগিয়ে যান', codeH: 'স্কুল থেকে পাওয়া কোড লিখুন', rtn: 'পরীক্ষার রুটিন', note: 'এটি স্কুলের দেওয়া এডমিট কার্ডের অনলাইন কপি। কোনো ভুল থাকলে স্কুলের সঙ্গে যোগাযোগ করুন।', pw: 'প্রস্তুত করা হচ্ছে...' },
      en: { title: 'View Admit Card', exam: 'Examination', cls: 'Class', roll: 'Roll number', go: 'View Admit Card', none: 'No admit card is online yet. Please contact the school.', pick: '— select —', print: 'Print', pdf: 'Download PDF', code: 'School code', codeGo: 'Continue', codeH: 'Enter the code given by your school', rtn: 'Exam routine', note: 'This is an online copy of the admit card issued by the school. Contact the school if you find any mistake.', pw: 'Preparing...' }
    };
    var L = X.bn;
    function draw(body) { mount(el, 'admit', '<div class="mk-phead"><div class="wrap"><h1>' + L.title + '</h1></div></div><div class="wrap page rs-wrap">' + body + '</div>'); }
    function msg(t, cls) { draw('<div class="card rs-card"><div class="alert ' + (cls || '') + '" style="margin:0">' + esc(t) + '</div></div>'); }
    if (!code) {
      draw('<div class="card rs-card"><form class="form" id="cf"><div class="fld"><label>' + L.code + '</label><input name="c" required maxlength="12" autocomplete="off" style="text-transform:uppercase" placeholder="' + L.codeH + '"></div><button class="btn">' + L.codeGo + '</button></form></div>');
      $('#cf', el).onsubmit = function (ev) { ev.preventDefault(); location.href = location.pathname + '?s=' + encodeURIComponent(ev.target.c.value.trim().toUpperCase()); };
      return;
    }
    R.api('publicAdmitInfo', { code: code }, null, true).then(function (info) {
      L = X[info.school.lang === 'en' ? 'en' : 'bn'];
      var sn = info.school.lang === 'en' ? (info.school.nameEn || info.school.nameBn) : (info.school.nameBn || info.school.nameEn);
      var head = '<div class="rs-head">' + (info.school.logo ? '<img src="' + esc(info.school.logo) + '" alt="">' : '') + '<h2>' + esc(sn) + '</h2></div>';
      if (!info.exams.length) { draw('<div class="card rs-card">' + head + '<div class="alert" style="margin:0">' + L.none + '</div></div>'); return; }
      var en = info.school.lang === 'en', nm = function (o) { return en ? R.TemplateLib.enOf(o.nameEn, o.name) : o.name; };
      var eo = info.exams.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(nm(e) + ' (' + e.year + ')') + '</option>'; }).join('');
      function classOpts(id) { var e = info.exams.filter(function (x) { return x.id === id; })[0]; return '<option value="">' + L.pick + '</option>' + (e ? e.classes : []).map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(nm(c)) + '</option>'; }).join(''); }
      draw('<div class="card rs-card">' + head + '<div id="re"></div><form class="form" id="rf">' +
        '<div class="fld"><label>' + L.exam + '</label><select name="examId" required>' + (info.exams.length > 1 ? '<option value="">' + L.pick + '</option>' : '') + eo + '</select></div>' +
        '<div class="fld"><label>' + L.cls + '</label><select name="classId" required>' + classOpts(info.exams.length === 1 ? info.exams[0].id : '') + '</select></div>' +
        '<div class="fld"><label>' + L.roll + '</label><input name="roll" required inputmode="numeric" maxlength="6" autocomplete="off"></div>' +
        '<button class="btn">' + L.go + '</button></form></div><div id="rr"></div>');
      $('#rf select[name=examId]', el).onchange = function () { $('#rf select[name=classId]', el).innerHTML = classOpts(this.value); };
      $('#rf', el).onsubmit = function (ev) {
        ev.preventDefault();
        var d = R.formData(ev.target); d.code = code;
        d.roll = String(d.roll || '').replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); });
        $('#re', el).innerHTML = ''; $('#rr', el).innerHTML = '';
        R.api('publicAdmitGet', d).then(show, function (e) { $('#re', el).innerHTML = '<div class="err">' + esc(R.errMsg(e)) + '</div>'; });
      };
      function show(data) {
        var lg = data.school.lang === 'en' ? 'en' : 'bn';
        TL.loadFonts();
        R.getTemplates().then(function (list) {
          var tp = list.filter(function (x) { return x.id === data.school.templateId; })[0] || list[0];
          var adm = TL.renderAdmit(tp.config, data.school, { exam: data.exam, cls: data.cls, subjects: data.subjects, students: [data.student] }, { photo: false, subjects: !!data.showSubj, guardian: false, rules: data.rules || [] }, lg)[0];
          var rt = data.routine && data.routine.rows.length ? TL.renderRoutine(tp.config, data.school, { exam: data.exam, classes: [{ name: data.cls.name, nameEn: data.cls.nameEn || '', rows: data.routine.rows, note: data.routine.note }] }, {}, lg)[0] : '';
          var fn = String(data.cls.name + '-' + data.exam.name + '-' + data.student.roll).replace(/[^\w\u0980-\u09FF -]/g, '');
          function box(html, id, title) { return '<div class="card rs-card" style="padding:10px">' + (title ? '<h3 style="margin:4px 6px 8px">' + title + '</h3>' : '') + TL.scaled(html) + '<div class="row" style="margin:10px 6px 4px;gap:10px"><button class="btn" data-pr="' + id + '">🖨 ' + L.print + '</button><button class="btn ghost" data-pd="' + id + '">⬇ ' + L.pdf + '</button></div></div>'; }
          var out = $('#rr', el);
          out.innerHTML = box(adm, 'a', '') + (rt ? box(rt, 'r', L.rtn) : '') + '<p class="mk-pn" style="margin:10px 0 0">' + L.note + '</p>';
          TL.fit(out); out.scrollIntoView({ behavior: 'smooth', block: 'start' });
          var H = { a: adm, r: rt };
          $$('[data-pr]', out).forEach(function (b) { b.onclick = function () { TL.print(H[b.getAttribute('data-pr')]); }; });
          $$('[data-pd]', out).forEach(function (b) {
            b.onclick = function () {
              var k = b.getAttribute('data-pd'), old = b.textContent; b.disabled = true; b.textContent = L.pw;
              TL.pdf([H[k]], fn + (k === 'r' ? '-routine' : '-admit') + '.pdf', function () { })
                .then(function () { b.disabled = false; b.textContent = old; }, function (e) { b.disabled = false; b.textContent = old; $('#re', el).innerHTML = '<div class="err">' + esc(e.message) + '</div>'; });
            };
          });
        });
      }
    }, function (e) { msg(R.errMsg(e), 'no'); });
  };

  P.login = function (el) {
    mount(el, 'login', '<div class="wrap"><div class="auth2">' + authSide('আবার স্বাগতম', ['নম্বর এন্ট্রি ও রেজাল্ট তৈরি', 'শ্রেণিভিত্তিক তালিকা, প্রত্যয়নপত্র ও ছাড়পত্র', 'PDF ও প্রিন্ট — মোবাইল বা কম্পিউটারে']) + '<div class="card authbox"><h2>স্কুল লগইন</h2><div id="e"></div><form class="form" id="f"><div class="fld"><label>ইউজারনেম</label><input name="username" required autocomplete="username"></div><div class="fld"><label>পাসওয়ার্ড</label><input name="password" type="password" required autocomplete="current-password"></div><button class="btn">লগইন</button></form><p style="margin:14px 0 0"><a href="#" id="fg">পাসওয়ার্ড ভুলে গেছেন?</a></p><div id="fgbox" style="display:none;margin-top:12px"></div><p style="margin-top:14px">অ্যাকাউন্ট নেই? <a href="' + R.link('register') + '">রেজিস্ট্রেশন করুন</a></p></div></div></div>');
    $('#f', el).onsubmit = function (ev) {
      ev.preventDefault();
      var d = R.formData(ev.target);
      R.api('login', d).then(function (r) { R.setToken(r.token); location.href = R.link('dashboard'); }, function (e) { $('#e', el).innerHTML = '<div class="err">' + esc(R.errMsg(e)) + '</div>'; });
    };
    $('#fg', el).onclick = function (ev) {
      ev.preventDefault();
      var fb = $('#fgbox', el); fb.style.display = 'block';
      fb.innerHTML = '<div class="card" style="background:#f8fafc"><h3 style="margin-top:0">পাসওয়ার্ড পুনরুদ্ধার</h3><div id="fe"></div><form class="form" id="f1"><p style="margin:0;color:#64748b;font-size:14px">আপনার ইউজারনেম লিখুন। রেজিস্ট্রেশনের সময় দেওয়া ইমেইলে ৬ অঙ্কের একটি কোড (OTP) যাবে।</p><div class="fld"><label>ইউজারনেম</label><input name="username" required autocomplete="username"></div><button class="btn">কোড পাঠান</button></form></div>';
      $('#f1', fb).onsubmit = function (e2) {
        e2.preventDefault();
        var d1 = R.formData(e2.target);
        R.api('forgotRequest', d1).then(function (rs) {
          fb.innerHTML = '<div class="card" style="background:#f8fafc"><h3 style="margin-top:0">নতুন পাসওয়ার্ড দিন</h3><div class="alert ok">কোড পাঠানো হয়েছে এই ইমেইলে: <b>' + esc(rs && rs.to || '') + '</b><br>ইনবক্স বা স্প্যাম ফোল্ডার দেখুন। কোড না পেলে অ্যাডমিনের সঙ্গে যোগাযোগ করুন।</div><div id="fe"></div><form class="form" id="f2"><div class="fld"><label>৬ অঙ্কের কোড</label><input name="code" required inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div><div class="fld"><label>নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</label><input name="newPassword" type="password" required minlength="8" autocomplete="new-password"></div><button class="btn">পাসওয়ার্ড বদলান</button></form></div>';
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
    mount(el, 'register', '<div class="wrap"><div class="auth2 reg">' + authSide('২ মিনিটে শুরু করুন', ['স্কুলের নাম ও লোগোসহ অ্যাকাউন্ট খুলুন', '১০০টি A4 ডিজাইনের যেকোনোটি বেছে নিন', 'সাবস্ক্রিপশন ১০০ টাকা থেকে', 'পাসওয়ার্ড নিরাপদে হ্যাশ করে রাখা হয়']) + '<div class="card authbox wide"><h2>স্কুল রেজিস্ট্রেশন</h2><div id="e"></div><form class="form cols" id="f">' +
      '<div class="fld"><label>প্রতিষ্ঠানের নাম (বাংলা) *</label><input name="nameBn" required maxlength="150"></div>' +
      '<div class="fld"><label>প্রতিষ্ঠানের নাম (ইংরেজি) *</label><input name="nameEn" required maxlength="150"></div>' +
      '<div class="fld full"><label>ঠিকানা (বাংলা) *</label><input name="address" required maxlength="300"></div>' +
      '<div class="fld full"><label>ঠিকানা (ইংরেজি) *</label><input name="addressEn" required maxlength="300"></div>' +
      '<div class="fld"><label>প্রতিষ্ঠান প্রধানের নাম (বাংলা) *</label><input name="head" required></div>' +
      '<div class="fld"><label>প্রতিষ্ঠান প্রধানের নাম (ইংরেজি) *</label><input name="headEn" required maxlength="100"></div>' +
      '<div class="fld"><label>EIIN (যদি থাকে)</label><input name="eiin" inputmode="numeric" maxlength="8"></div>' +
      '<div class="fld"><label>মোবাইল নম্বর *</label><input name="mobile" required inputmode="numeric" placeholder="01XXXXXXXXX"></div>' +
      '<div class="fld"><label>ইমেইল (ঐচ্ছিক)</label><input name="email" type="email"></div>' +
      '<div class="fld"><label>লোগো</label><input type="file" accept="image/*" data-img="logo" data-max="240"><input type="hidden" name="logo"><img class="imgprev" data-prev="logo" style="display:none"></div>' +
      '<div class="fld"><label>ইউজারনেম *</label><input name="username" required pattern="[A-Za-z0-9_]{4,20}" autocomplete="username"><small>৪-২০ অক্ষর: ইংরেজি অক্ষর, সংখ্যা, _</small></div>' +
      '<div class="fld"><label>পাসওয়ার্ড * (কমপক্ষে ৮)</label><input name="password" type="password" required minlength="8" autocomplete="new-password"></div>' +
      '<div class="fld full"><label><input type="checkbox" required style="width:auto"> আমি <a href="' + R.link('terms') + '" target="_blank">ব্যবহারবিধি</a> মেনে নিচ্ছি</label></div>' +
      '<div class="fld full" style="display:flex;justify-content:center"><div id="cfbox"></div></div>' +
      '<div class="fld full" style="display:flex;justify-content:center"><button class="btn">রেজিস্ট্রেশন করুন</button></div></form></div></div></div>');
    R.bindImagePickers(el);
    var cfId = null, cfOn = false;
    R.api('publicInfo', {}, null, true).then(function (pi) {
      if (!pi || !pi.ts) return;
      cfOn = true;
      var sc = document.createElement('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.async = true;
      sc.onload = function () { try { cfId = window.turnstile.render('#cfbox', { sitekey: pi.ts, language: 'bn' }); } catch (e) {} };
      document.head.appendChild(sc);
    }, function () {});
    $('#f', el).onsubmit = function (ev) {
      ev.preventDefault();
      var fd = R.formData(ev.target);
      if (cfOn) { fd.cfToken = ''; try { fd.cfToken = window.turnstile.getResponse(cfId) || ''; } catch (e) {} if (!fd.cfToken) { R.toast('প্রথমে "আমি রোবট নই" যাচাই সম্পন্ন করুন।', 'err'); return; } }
      R.api('register', fd).then(function (r) { R.setToken(r.token); R.toast('রেজিস্ট্রেশন সম্পন্ন হয়েছে।', 'ok'); setTimeout(function () { location.href = R.link('dashboard'); }, 700); }, function (e) { $('#e', el).innerHTML = '<div class="err">' + esc(R.errMsg(e)) + '</div>'; try { if (cfOn) window.turnstile.reset(cfId); } catch (x) {} window.scrollTo(0, 0); });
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
