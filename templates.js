/* templates.js — ১০০ রেজাল্ট ডিজাইন: জেনারেটর + A4 রেন্ডারার + প্রিন্ট + PDF */
(function () {
  'use strict';
  var R = window.RSG = window.RSG || {};

  var FONT_URL = 'https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@400;600;700&family=Cormorant+Garamond:wght@400;600;700&family=Hind+Siliguri:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Lora:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;600;700&family=Playfair+Display:wght@400;600;700&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Tiro+Bangla&display=swap';
  function loadFonts() {
    if (document.getElementById('rsg-fonts')) return;
    var l = document.createElement('link');
    l.id = 'rsg-fonts'; l.rel = 'stylesheet'; l.href = FONT_URL;
    document.head.appendChild(l);
  }

  var FONTS = {
    sans: "'Poppins','Noto Sans Bengali',sans-serif",
    elegant: "'Cormorant Garamond','Noto Serif Bengali',serif",
    serif: "'Playfair Display','Noto Serif Bengali',serif",
    baskerville: "'Libre Baskerville','Noto Serif Bengali',serif",
    lora: "'Lora','Noto Serif Bengali',serif",
    roboto: "'Roboto','Hind Siliguri',sans-serif",
    round: "'Baloo Da 2','Noto Sans Bengali',sans-serif",
    bnserif: "'Tiro Bangla','Noto Serif Bengali',serif"
  };

  var LB = {
    bn: { sl: 'ক্রম', subject: 'বিষয়', full: 'পূর্ণমান', pass: 'পাস নম্বর', got: 'প্রাপ্ত নম্বর', high: 'সর্বোচ্চ নম্বর', grade: 'গ্রেড', gp: 'পয়েন্ট', total: 'মোট নম্বর', gpa: 'জিপিএ', rank: 'মেধাক্রম', result: 'ফলাফল', passed: 'উত্তীর্ণ', failed: 'অকৃতকার্য', comment: 'মন্তব্য', ct: 'শ্রেণিশিক্ষকের স্বাক্ষর', ht: 'প্রধান শিক্ষকের স্বাক্ষর', name: 'শিক্ষার্থীর নাম', cls: 'শ্রেণি', roll: 'রোল', sec: 'শাখা', year: 'শিক্ষাবর্ষ', guard: 'অভিভাবক', exam: 'পরীক্ষা', eiin: 'EIIN', scale: 'গ্রেডিং স্কেল', opt: 'ঐচ্ছিক', title: 'একাডেমিক ফলাফল শিট', cert: 'মেধা সনদপত্র', absent: 'অনুপস্থিত' },
    en: { sl: 'SL', subject: 'Subject', full: 'Full Marks', pass: 'Pass Marks', got: 'Obtained', high: 'Highest', grade: 'Grade', gp: 'Point', total: 'Total Marks', gpa: 'GPA', rank: 'Merit Position', result: 'Result', passed: 'Passed', failed: 'Failed', comment: 'Remarks', ct: "Class Teacher's Signature", ht: "Head Teacher's Signature", name: 'Student Name', cls: 'Class', roll: 'Roll', sec: 'Section', year: 'Session', guard: 'Guardian', exam: 'Examination', eiin: 'EIIN', scale: 'Grading Scale', opt: 'Optional', title: 'Academic Result Sheet', cert: 'Certificate of Merit', absent: 'Absent' }
  };
  var AUTO = {
    bn: { 'A+': 'অসাধারণ ফলাফল। চালিয়ে যাও।', 'A': 'অত্যন্ত ভালো ফলাফল।', 'A-': 'ভালো ফলাফল, আরও চেষ্টা করো।', 'B': 'সন্তোষজনক। আরও মনোযোগী হও।', 'C': 'মোটামুটি। নিয়মিত পড়াশোনা করো।', 'D': 'উন্নতির সুযোগ আছে।', 'F': 'আরও মনোযোগ ও অনুশীলন প্রয়োজন।' },
    en: { 'A+': 'Outstanding result. Keep it up.', 'A': 'Excellent performance.', 'A-': 'Good result; aim even higher.', 'B': 'Satisfactory. Be more attentive.', 'C': 'Fair. Study regularly.', 'D': 'There is room for improvement.', 'F': 'Needs more attention and practice.' }
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function N(v, lang) { var s = String(v); if (lang === 'bn') s = s.replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); return s; }
  function M(v) { return +(+v).toFixed(2); }
  /** ঠিকানা ও প্রধান শিক্ষকের নাম: ইংরেজি সংস্করণে ইংরেজি তথ্য (না থাকলে বাংলাটাই) */
  function adr(sc, lang) { return lang === 'en' ? (sc.addressEn || sc.address || '') : (sc.address || sc.addressEn || ''); }
  function hdn(sc, lang) { return lang === 'en' ? (sc.headEn || sc.head || '') : (sc.head || sc.headEn || ''); }
  function pick(bn, en, lang) { return lang === 'en' ? (en || bn || '') : (bn || en || ''); }
  /* ---------- ইংরেজি সংস্করণে বাংলা নাম ঠিক করা ---------- */
  var TR_PH = [
    ['প্রাক-প্রাথমিক', 'Pre-Primary'], ['প্রাক প্রাথমিক', 'Pre-Primary'], ['প্রাক-নির্বাচনী', 'Pre-Test'], ['প্রাক নির্বাচনী', 'Pre-Test'], ['নির্বাচনী', 'Test'],
    ['অর্ধবার্ষিক', 'Half Yearly'], ['বার্ষিক', 'Annual'], ['মাসিক', 'Monthly'], ['সাপ্তাহিক', 'Weekly'], ['দৈনিক', 'Daily'], ['সাময়িক', 'Terminal'],
    ['ইউনিট টেস্ট', 'Unit Test'], ['ক্লাস টেস্ট', 'Class Test'], ['মডেল টেস্ট', 'Model Test'], ['মূল্যায়ন', 'Assessment'], ['পরীক্ষা', 'Examination'], ['মৌখিক', 'Oral'], ['ব্যবহারিক', 'Practical'],
    ['প্রথম পত্র', '1st Paper'], ['দ্বিতীয় পত্র', '2nd Paper'], ['১ম পত্র', '1st Paper'], ['২য় পত্র', '2nd Paper'], ['প্রথম', 'First'], ['দ্বিতীয়', 'Second'], ['তৃতীয়', 'Third'], ['চতুর্থ', 'Fourth'], ['পঞ্চম', 'Fifth'],
    ['ষষ্ঠ', 'Sixth'], ['সপ্তম', 'Seventh'], ['অষ্টম', 'Eighth'], ['নবম', 'Ninth'], ['দশম', 'Tenth'],
    ['জানুয়ারি', 'January'], ['ফেব্রুয়ারি', 'February'], ['মার্চ', 'March'], ['এপ্রিল', 'April'], ['জুন', 'June'], ['জুলাই', 'July'], ['আগস্ট', 'August'], ['সেপ্টেম্বর', 'September'], ['অক্টোবর', 'October'], ['নভেম্বর', 'November'], ['ডিসেম্বর', 'December'], ['মে', 'May'],
    ['ইসলাম ও নৈতিক শিক্ষা', 'Islam and Moral Education'], ['ধর্ম ও নৈতিক শিক্ষা', 'Religion and Moral Education'], ['ইসলাম শিক্ষা', 'Islam Education'], ['ইসলাম ধর্ম', 'Islam'], ['হিন্দুধর্ম', 'Hinduism'], ['হিন্দু ধর্ম', 'Hinduism'], ['বৌদ্ধ ধর্ম', 'Buddhism'], ['খ্রিস্ট ধর্ম', 'Christianity'],
    ['বাংলাদেশ ও বিশ্বপরিচয়', 'Bangladesh and Global Studies'], ['বাংলাদেশ ও বিশ্ব পরিচয়', 'Bangladesh and Global Studies'], ['প্রাথমিক বিজ্ঞান', 'Primary Science'], ['সমাজ বিজ্ঞান', 'Social Science'], ['বিজ্ঞান', 'Science'],
    ['তথ্য ও যোগাযোগ প্রযুক্তি', 'ICT'], ['আইসিটি', 'ICT'], ['কম্পিউটার', 'Computer'], ['চারু ও কারুকলা', 'Arts and Crafts'], ['শারীরিক শিক্ষা', 'Physical Education'], ['কৃষি শিক্ষা', 'Agriculture Education'],
    ['উচ্চতর গণিত', 'Higher Mathematics'], ['সাধারণ জ্ঞান', 'General Knowledge'], ['হাতের লেখা', 'Handwriting'], ['আমার বাংলা বই', 'Amar Bangla Boi'],
    ['বাংলা', 'Bangla'], ['ইংরেজি', 'English'], ['গণিত', 'Mathematics'], ['গনিত', 'Mathematics'], ['ধর্ম', 'Religion'], ['সমাজ', 'Social Studies'], ['অংকন', 'Drawing'], ['অঙ্কন', 'Drawing'], ['আরবি', 'Arabic'], ['ছড়া', 'Rhymes'],
    ['পদার্থবিজ্ঞান', 'Physics'], ['রসায়ন', 'Chemistry'], ['জীববিজ্ঞান', 'Biology'], ['ভূগোল', 'Geography'], ['ইতিহাস', 'History'], ['অর্থনীতি', 'Economics'], ['হিসাববিজ্ঞান', 'Accounting'], ['পৌরনীতি', 'Civics'],
    ['প্লে', 'Play'], ['নার্সারি', 'Nursery'], ['কেজি', 'KG'], ['শিশু', 'Shishu'], ['শ্রেণি', ''], ['শ্রেণী', ''], ['ক্লাস', '']
  ];
  function bnDigits(s) { return s.replace(/[০-৯]/g, function (c) { return '০১২৩৪৫৬৭৮৯'.indexOf(c); }); }
  function trText(s) {
    s = String(s == null ? '' : s).trim(); if (!s || !/[\u0980-\u09FF]/.test(s)) return s;
    var r = bnDigits(s);
    TR_PH.forEach(function (p) { if (r.indexOf(p[0]) >= 0) r = r.split(p[0]).join(' ' + p[1] + ' '); });
    r = r.replace(/\s+/g, ' ').replace(/\s+([,.:;–—-])/g, '$1').trim();
    return /[\u0980-\u09FF]/.test(r) ? s : r; /* কিছু চেনা না গেলে বাংলাই থাকবে */
  }
  function trSec(s) {
    s = String(s == null ? '' : s).replace(/[\u200c\u200d]/g, '').replace(/\s+/g, ' ').trim(); if (!/[\u0980-\u09FF]/.test(s)) return s;
    s = s.normalize ? s.normalize('NFC') : s;
    if (s.indexOf('প্রযোজ') === 0 || /^N\/?A$/i.test(s)) return 'N/A';
    var m = { 'প্রযোজ্য নয়': 'N/A', 'ক': 'A', 'খ': 'B', 'গ': 'C', 'ঘ': 'D', 'ঙ': 'E' };
    return m[s] || s;
  }
  function enOf(en, bn) { en = String(en || '').trim().replace(/^class\s+/i, ''); return en || trText(bn); }
  var LOCC = typeof WeakMap === 'function' ? new WeakMap() : null;
  function loc(o, lang) {
    if (lang !== 'en' || !o || typeof o !== 'object') return o;
    if (LOCC && LOCC.has(o)) return LOCC.get(o);
    var r;
    if (Array.isArray(o)) r = o.map(function (x) { return x && typeof x === 'object' ? loc(x, lang) : x; });
    else {
      r = {};
      Object.keys(o).forEach(function (k) { var v = o[k]; r[k] = v && typeof v === 'object' ? loc(v, lang) : v; });
      if (typeof o.name === 'string' && o.nameEn !== undefined && o.nameBn === undefined) r.name = enOf(o.nameEn, o.name);
      if (typeof o.className === 'string') r.className = enOf(o.classNameEn, o.className);
      if (typeof o.examName === 'string') r.examName = enOf(o.examNameEn, o.examName);
      if (typeof o.section === 'string') r.section = trSec(o.section);
      if (typeof o.cls === 'string' && o.clsEn !== undefined) r.cls = enOf(o.clsEn, o.cls);
    }
    if (LOCC) LOCC.set(o, r);
    return r;
  }

  /* ---------------- ১০০ ডিজাইন জেনারেটর ---------------- */
  var CATS = [
    { id: 'classic', name: 'Classic', bn: 'ক্লাসিক', font: 'baskerville', hue: 220, sat: 50, lig: 28 },
    { id: 'modern', name: 'Modern', bn: 'মডার্ন', font: 'sans', hue: 200, sat: 80, lig: 40 },
    { id: 'premium', name: 'Premium', bn: 'প্রিমিয়াম', font: 'elegant', hue: 42, sat: 70, lig: 30, gold: true },
    { id: 'kids', name: 'Kids', bn: 'কিডস', font: 'round', hue: 340, sat: 85, lig: 50, kids: true },
    { id: 'academic', name: 'Academic', bn: 'একাডেমিক', font: 'lora', hue: 150, sat: 45, lig: 28 },
    { id: 'professional', name: 'Professional', bn: 'প্রফেশনাল', font: 'roboto', hue: 210, sat: 25, lig: 30 },
    { id: 'bengali', name: 'Bengali', bn: 'বাংলা', font: 'bnserif', hue: 5, sat: 65, lig: 36 },
    { id: 'elegant', name: 'Elegant', bn: 'এলিগ্যান্ট', font: 'serif', hue: 280, sat: 35, lig: 32 },
    { id: 'certificate', name: 'Certificate', bn: 'সার্টিফিকেট', font: 'elegant', hue: 30, sat: 60, lig: 30, cert: true },
    { id: 'special', name: 'Special', bn: 'স্পেশাল', font: 'sans', hue: 170, sat: 70, lig: 34 }
  ];
  var HEADERS = ['center', 'left', 'split', 'banner', 'boxed', 'stacked'];
  var BORDERS = ['solid', 'double', 'dashed', 'thick', 'ornate', 'corner', 'shadow', 'none'];
  var TABLES = ['grid', 'striped', 'minimal', 'fill', 'rounded', 'underline'];
  var INFOS = ['table', 'cards', 'strip', 'twocol', 'side'];
  var TITLES = ['plain', 'pill', 'ribbon', 'underline', 'box'];
  var DECOS = ['none', 'stripe', 'dots', 'wave', 'corner'];

  function hsl(h, s, l) { return 'hsl(' + ((h % 360 + 360) % 360) + ',' + s + '%,' + l + '%)'; }

  function defaults() {
    var out = [];
    CATS.forEach(function (c, ci) {
      for (var i = 0; i < 10; i++) {
        var h = (c.hue + i * 36) % 360;
        var pal;
        if (c.gold) pal = { p: hsl(h, 25, 16), s: hsl(43, 60, 96), s2: hsl(43, 45, 88), a: hsl(40 + i * 2, 72, 44), paper: '#fffdf7', ink: '#1d1a14' };
        else pal = { p: hsl(h, c.sat, c.lig), s: hsl(h, 60, 96), s2: hsl(h, 40, 88), a: hsl(h + 35, 75, c.kids ? 52 : 46), paper: '#ffffff', ink: '#1c1c28' };
        var cfg = {
          pal: pal, font: c.font,
          header: HEADERS[(i + ci) % 6],
          border: BORDERS[(i * 3 + ci) % 8],
          table: TABLES[(i * 5 + ci) % 6],
          info: INFOS[(i + ci * 2) % 5],
          title: TITLES[(i * 2 + ci) % 5],
          deco: DECOS[(i * 3 + ci) % 5],
          wm: i % 2 === 0,
          cert: !!c.cert,
          radius: c.kids ? 14 : ((i % 3) * 3)
        };
        if (c.kids) { cfg.border = ['dashed', 'thick', 'solid', 'ornate', 'double'][i % 5]; cfg.deco = ['dots', 'wave', 'corner', 'stripe', 'dots'][i % 5]; }
        if (c.cert) cfg.border = ['ornate', 'double', 'thick', 'corner', 'ornate'][i % 5];
        if (c.id === 'bengali') cfg.deco = ['corner', 'stripe', 'wave', 'corner', 'dots'][i % 5];
        var n = ci * 10 + i + 1;
        out.push({
          id: 'T' + String(n).padStart(3, '0'),
          name: c.name + ' ' + String(i + 1).padStart(2, '0'),
          category: c.name, sortOrder: n, config: cfg
        });
      }
    });
    return out;
  }

  /* ---------------- নমুনা ডেটা ---------------- */
  function sample(lang) {
    var subs = [['বাংলা', 'Bangla', 100, 33, 86, 92], ['ইংরেজি', 'English', 100, 33, 78, 90], ['গণিত', 'Mathematics', 100, 33, 91, 98], ['বিজ্ঞান', 'Science', 100, 33, 74, 88], ['সামাজিক বিজ্ঞান', 'Social Science', 100, 33, 69, 85], ['ধর্ম ও নৈতিক শিক্ষা', 'Religion', 100, 33, 82, 94], ['তথ্য ও যোগাযোগ প্রযুক্তি', 'ICT', 50, 17, 41, 47]];
    var lines = subs.map(function (s, i) {
      var pct = s[4] / s[2] * 100;
      var g = pct >= 80 ? ['A+', 5] : pct >= 70 ? ['A', 4] : pct >= 60 ? ['A-', 3.5] : ['B', 3];
      return { subjectId: 's' + i, name: lang === 'en' ? s[1] : s[0], full: s[2], pass: s[3], optional: false, obtained: s[4], high: s[5], grade: g[0], point: g[1], fail: false, absent: false };
    });
    var total = lines.reduce(function (a, l) { return a + l.obtained; }, 0);
    return {
      school: { nameBn: 'আদর্শ উচ্চ বিদ্যালয়', nameEn: 'Adarsha High School', address: 'মিরপুর, ঢাকা-১২১৬', addressEn: 'Mirpur, Dhaka-1216', logo: '', eiin: '123456', head: '', showPhoto: true },
      exam: { id: 'e1', name: lang === 'en' ? 'Half Yearly Examination' : 'অর্ধবার্ষিক পরীক্ষা', year: '2026' },
      cls: { id: 'c1', name: lang === 'en' ? 'Class Six' : 'ষষ্ঠ শ্রেণি' },
      scale: [{ min: 80, grade: 'A+', point: 5 }, { min: 70, grade: 'A', point: 4 }, { min: 60, grade: 'A-', point: 3.5 }, { min: 50, grade: 'B', point: 3 }, { min: 40, grade: 'C', point: 2 }, { min: 33, grade: 'D', point: 1 }, { min: 0, grade: 'F', point: 0 }],
      students: [{
        studentId: 'x1', nameBn: 'আরিফ হোসেন', nameEn: 'Arif Hossain', photo: '', className: lang === 'en' ? 'Class Six' : 'ষষ্ঠ শ্রেণি',
        section: lang === 'en' ? 'A' : 'ক', roll: 5, year: '2026', guardian: lang === 'en' ? 'Abdul Karim' : 'আব্দুল করিম',
        lines: lines, total: total, fullTotal: 650, gpa: 4.57, grade: 'A', passed: true, rank: 3, comment: ''
      }]
    };
  }

  /* ---------------- রেন্ডারার ---------------- */
  var PH = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><rect width="80" height="100" fill="#e5e7eb"/><circle cx="40" cy="36" r="16" fill="#9ca3af"/><path d="M8 100c0-22 14-36 32-36s32 14 32 36z" fill="#9ca3af"/></svg>');
  var PHL = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#e5e7eb" stroke="#9ca3af" stroke-width="3"/><path d="M50 22l8 18h20l-16 12 6 20-18-12-18 12 6-20-16-12h20z" fill="#9ca3af"/></svg>');

  function render(cfg, d, st, lang) {
    lang = lang === 'en' ? 'en' : 'bn'; d = loc(d, lang); st = loc(st, lang);
    lang = lang === 'en' ? 'en' : 'bn';
    cfg = cfg || {};
    var L = LB[lang], pal = cfg.pal || {};
    var sc = d.school;
    var schoolName = pick(sc.nameBn, sc.nameEn, lang);
    var stName = pick(st.nameBn, st.nameEn, lang);
    var comment = st.comment || (AUTO[lang][st.grade] || '');
    var logo = sc.logo || PHL, photo = st.photo || PH, showPhoto = sc.showPhoto !== false;
    var dense = st.lines.length > 14 ? ' rt-dense rt-dense2' : (st.lines.length > 9 ? ' rt-dense' : '');
    var style = '--p:' + pal.p + ';--s:' + pal.s + ';--s2:' + pal.s2 + ';--a:' + pal.a + ';--paper:' + (pal.paper || '#fff') + ';--ink:' + (pal.ink || '#111') + ';--font:' + (FONTS[cfg.font] || FONTS.sans) + ';--r:' + (cfg.radius || 0) + 'px';

    var fields = [
      [L.name, stName], [L.cls, st.className], [L.roll, N(st.roll, lang)], [L.sec, st.section || '-'],
      [L.year, N(st.year || d.exam.year, lang)], [L.guard, st.guardian || '-']
    ];
    var finfo = fields.map(function (f) { return '<div class="rt-f"><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('');

    var rowsHtml = st.lines.map(function (l, i) {
      var nm = esc(l.name) + (l.optional ? ' <i>(' + L.opt + ')</i>' : '');
      var got = l.absent ? L.absent : N(M(l.obtained), lang);
      return '<tr' + (l.fail ? ' class="rt-fail"' : '') + '><td>' + N(i + 1, lang) + '</td><td class="l">' + nm + '</td><td>' + N(M(l.full), lang) + '</td><td>' + N(M(l.pass), lang) + '</td><td><b>' + got + '</b></td><td>' + N(M(l.high), lang) + '</td><td>' + esc(l.grade) + '</td><td>' + N(l.point, lang) + '</td></tr>';
    }).join('');

    var scale = (d.scale || []).slice().sort(function (a, b) { return b.min - a.min; }).map(function (r, i, arr) {
      var hi = i === 0 ? 100 : arr[i - 1].min - 1;
      return N(r.min, lang) + '-' + N(hi, lang) + ': ' + esc(r.grade) + ' (' + N(r.point, lang) + ')';
    }).join(' &nbsp;|&nbsp; ');

    var rankTxt = st.rank ? N(st.rank, lang) : '—';
    var res = st.passed ? L.passed : L.failed;

    return '<div class="rt-page' + dense + '" style="' + style + '" data-header="' + cfg.header + '" data-border="' + cfg.border + '" data-table="' + cfg.table + '" data-info="' + cfg.info + '" data-title="' + cfg.title + '" data-deco="' + cfg.deco + '">' +
      (cfg.wm ? '<img class="rt-wm" src="' + esc(logo) + '" alt="">' : '') +
      '<div class="rt-in">' +
      (cfg.cert ? '<div class="rt-cert">' + L.cert + '</div>' : '') +
      '<div class="rt-head"><div class="rt-logo"><img src="' + esc(logo) + '" alt=""></div>' +
      '<div class="rt-hn"><h1>' + esc(schoolName) + '</h1><p>' + esc(adr(sc, lang)) + '</p>' + (sc.eiin ? '<p class="rt-eiin">' + L.eiin + ': ' + N(esc(sc.eiin), lang) + '</p>' : '') + '</div>' +
      '<div class="rt-hr"><b>' + N(esc(d.exam.year), lang) + '</b></div></div>' +
      '<div class="rt-titlewrap"><div class="rt-title">' + esc(d.exam.name) + ' — ' + L.title + '</div></div>' +
      '<div class="rt-info' + (showPhoto ? '' : ' rt-nophoto') + '">' + (showPhoto ? '<div class="rt-photo"><img src="' + esc(photo) + '" alt=""></div>' : '') + '<div class="rt-fs">' + finfo + '</div></div>' +
      '<table class="rt-tbl"><thead><tr><th>' + L.sl + '</th><th class="l">' + L.subject + '</th><th>' + L.full + '</th><th>' + L.pass + '</th><th>' + L.got + '</th><th>' + L.high + '</th><th>' + L.grade + '</th><th>' + L.gp + '</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '<div class="rt-sum">' +
      '<div><span>' + L.total + '</span><b>' + N(M(st.total), lang) + ' / ' + N(M(st.fullTotal), lang) + '</b></div>' +
      '<div><span>' + L.gpa + '</span><b>' + N(st.gpa.toFixed(2), lang) + '</b></div>' +
      '<div><span>' + L.grade + '</span><b>' + esc(st.grade) + '</b></div>' +
      '<div><span>' + L.rank + '</span><b>' + rankTxt + '</b></div>' +
      '<div class="' + (st.passed ? 'rt-ok' : 'rt-no') + '"><span>' + L.result + '</span><b>' + res + '</b></div></div>' +
      '<div class="rt-cm"><span>' + L.comment + ':</span> ' + esc(comment) + '</div>' +
      '<div class="rt-scale"><b>' + L.scale + ':</b> ' + scale + '</div>' +
      '<div class="rt-sigs"><div><i></i><span>' + L.ct + '</span></div><div><i></i><span>' + L.ht + (hdn(sc, lang) ? '<br><small>' + esc(hdn(sc, lang)) + '</small>' : '') + '</span></div></div>' +
      '</div></div>';
  }


  /* ---------------- শ্রেণিভিত্তিক সংক্ষিপ্ত ফলাফল (বোর্ডে টাঙানোর জন্য) ---------------- */
  var SH = {
    bn: { title: 'শ্রেণিভিত্তিক সংক্ষিপ্ত ফলাফল', merit: 'মেধাক্রম', roll: 'রোল', name: 'শিক্ষার্থীর নাম', sec: 'শাখা', total: 'মোট নম্বর', gpa: 'জিপিএ', grade: 'গ্রেড', result: 'ফলাফল', passed: 'উত্তীর্ণ', failed: 'অকৃতকার্য', students: 'মোট শিক্ষার্থী', pcount: 'উত্তীর্ণ', fcount: 'অকৃতকার্য', rate: 'পাসের হার', page: 'পৃষ্ঠা', abs: 'অনু.', date: 'প্রকাশের তারিখ', cls: 'শ্রেণি', ht: 'প্রধান শিক্ষকের স্বাক্ষর', ct: 'পরীক্ষা নিয়ন্ত্রকের স্বাক্ষর', fm: 'পূর্ণমান' },
    en: { title: 'Class-wise Short Result', merit: 'Merit', roll: 'Roll', name: 'Student Name', sec: 'Section', total: 'Total', gpa: 'GPA', grade: 'Grade', result: 'Result', passed: 'Passed', failed: 'Failed', students: 'Total Students', pcount: 'Passed', fcount: 'Failed', rate: 'Pass Rate', page: 'Page', abs: 'Abs', date: 'Date of Publication', cls: 'Class', ht: "Head Teacher's Signature", ct: "Exam Controller's Signature", fm: 'Full' }
  };
  function cssVars(cfg) {
    var pal = cfg.pal || {};
    return '--p:' + pal.p + ';--s:' + pal.s + ';--s2:' + pal.s2 + ';--a:' + pal.a + ';--paper:' + (pal.paper || '#fff') + ';--ink:' + (pal.ink || '#111') + ';--font:' + (FONTS[cfg.font] || FONTS.sans) + ';--r:' + (cfg.radius || 0) + 'px';
  }
  /** o = { sort:'roll'|'merit', orient:'landscape'|'portrait', detail:'marks'|'summary', date:'' } → পৃষ্ঠার HTML-এর তালিকা */
  function renderShort(cfg, d, o, lang) {
    lang = lang === 'en' ? 'en' : 'bn'; d = loc(d, lang);
    lang = lang === 'en' ? 'en' : 'bn'; cfg = cfg || {}; o = o || {};
    var S = SH[lang], sc = d.school;
    var land = o.orient !== 'portrait', marks = o.detail !== 'summary';
    var list = d.students.slice();
    var rollOf = function (s) { return parseInt(s.roll, 10) || 0; };
    if (o.sort === 'merit') {
      list.sort(function (a, b) {
        if (a.passed !== b.passed) return a.passed ? -1 : 1;
        if (a.passed) return a.rank - b.rank;
        return rollOf(a) - rollOf(b);
      });
    } else list.sort(function (a, b) { return rollOf(a) - rollOf(b) || String(a.section).localeCompare(String(b.section)); });
    var subs = list.length ? list[0].lines : [];
    var hasSec = list.some(function (s) { return s.section; });
    var ns = marks ? subs.length : 0, rpp;
    if (!land && ns > 8) { land = true; } // too many subject columns for portrait
    var FOOT = 3; // rows of space taken by the totals + signature block on the last page
    if (land) rpp = ns <= 8 ? 20 : (ns <= 12 ? 17 : 15);
    else rpp = ns === 0 ? 30 : (ns <= 5 ? 28 : 26);
    var bounds = [], pos = 0;
    while (list.length - pos > rpp - FOOT) {
      if (list.length - pos <= rpp) { var cut = list.length - pos - 3; bounds.push([pos, pos + cut]); pos += cut; } // fill this page, keep a few rows for the last page
      else { bounds.push([pos, pos + rpp]); pos += rpp; }
    }
    bounds.push([pos, list.length]);
    var pages = bounds.length;
    var passN = list.filter(function (s) { return s.passed; }).length, failN = list.length - passN;
    var rate = list.length ? (passN / list.length * 100).toFixed(2) : '0.00';
    var logo = sc.logo || PHL;
    var schoolName = pick(sc.nameBn, sc.nameEn, lang);
    var date = o.date ? esc(o.date) : '';
    var colSpan = 3 + (hasSec ? 1 : 0) + (marks ? subs.length : 0) + 4;
    var cls = 'rt-page rt-short' + (land ? ' rt-land' : '') + (ns > 5 || (!land && ns > 0) ? ' rt-sh-dense' : '') + (ns > 11 ? ' rt-sh-dense2' : '');
    var out = [];
    for (var p = 0; p < pages; p++) {
      var chunk = list.slice(bounds[p][0], bounds[p][1]);
      var head = '<thead><tr><th>' + S.merit + '</th><th>' + S.roll + '</th><th class="l">' + S.name + '</th>' + (hasSec ? '<th>' + S.sec + '</th>' : '') +
        (marks ? subs.map(function (s) { return '<th>' + esc(s.name) + '<br><small>' + N(M(s.full), lang) + '</small></th>'; }).join('') : '') +
        '<th>' + S.total + '</th><th>' + S.gpa + '</th><th>' + S.grade + '</th><th>' + S.result + '</th></tr></thead>';
      var body = chunk.map(function (st) {
        return '<tr' + (st.passed ? '' : ' class="rt-fail"') + '><td>' + (st.rank ? N(st.rank, lang) : '—') + '</td><td>' + N(st.roll, lang) + '</td><td class="l">' + esc(pick(st.nameBn, st.nameEn, lang)) + '</td>' + (hasSec ? '<td>' + esc(st.section || '-') + '</td>' : '') +
          (marks ? st.lines.map(function (l) { return '<td' + (l.fail ? ' class="f"' : '') + '>' + (l.absent ? S.abs : N(M(l.obtained), lang)) + '</td>'; }).join('') : '') +
          '<td><b>' + N(M(st.total), lang) + '</b></td><td><b>' + N(st.gpa.toFixed(2), lang) + '</b></td><td>' + esc(st.grade) + '</td><td class="' + (st.passed ? 'rt-okc' : 'f') + '">' + (st.passed ? S.passed : S.failed) + '</td></tr>';
      }).join('');
      var last = p === pages - 1;
      out.push('<div class="' + cls + '" style="' + cssVars(cfg) + '" data-border="' + (cfg.border || 'solid') + '" data-table="' + (cfg.table || 'grid') + '" data-title="' + (cfg.title || 'plain') + '" data-deco="none"><div class="rt-in">' +
        '<div class="rt-sh-head"><img src="' + esc(logo) + '" alt=""><div class="hn"><h1>' + esc(schoolName) + '</h1><p>' + esc(adr(sc, lang)) + (sc.eiin ? ' &nbsp;|&nbsp; EIIN: ' + N(esc(sc.eiin), lang) : '') + '</p></div></div>' +
        '<div class="rt-titlewrap"><div class="rt-title">' + S.title + ' &#8211; ' + esc(d.exam.name) + ' ' + N(esc(d.exam.year), lang) + ' &#8211; ' + S.cls + ': ' + esc(d.cls.name) + '</div></div>' +
        '<table class="rt-tbl rt-sh-tbl">' + head + '<tbody>' + body + '</tbody></table>' +
        '<div class="rt-sh-foot">' +
        (last ? '<div class="rt-sh-stats"><span>' + S.students + ': <b>' + N(list.length, lang) + '</b></span><span>' + S.pcount + ': <b>' + N(passN, lang) + '</b></span><span>' + S.fcount + ': <b>' + N(failN, lang) + '</b></span><span>' + S.rate + ': <b>' + N(rate, lang) + '%</b></span></div>' +
          '<div class="rt-sigs"><div><i></i><span>' + S.ct + '</span></div><div><i></i><span>' + S.ht + (hdn(sc, lang) ? '<br><small>' + esc(hdn(sc, lang)) + '</small>' : '') + '</span></div></div>' +
          (date ? '<div class="rt-sh-date">' + S.date + ': ' + date + '</div>' : '') : '') +
        '<div class="rt-sh-pg">' + S.page + ' ' + N(p + 1, lang) + '/' + N(pages, lang) + '</div></div>' +
        '</div></div>');
    }
    return out;
  }

  /* স্কেল করে প্রিভিউ দেখানোর র‍্যাপার */
  function scaled(html) { return '<div class="rt-scaler">' + html + '</div>'; }
  /** আসল ফন্টে লেখা বড় হলে কার্ড/রুটিনের লেখা অল্প অল্প ছোট করে ঘরের ভেতরে আনে (শেষ নির্দেশনাও যেন না কাটে) */
  var FIT_SEL = ['.ac-txt', '.ac-sj', '.ac-ins li', '.ac-seat', '.rp-tbl td', '.rp-tbl th', '.rp-note'];
  function autofit(root) {
    (root || document).querySelectorAll('.rt-ac:not(.ac-empty)').forEach(function (c) {
      if (c.scrollHeight <= c.clientHeight + 1) return;
      var els = [];
      FIT_SEL.forEach(function (q) { c.querySelectorAll(q).forEach(function (e) { els.push([e, parseFloat(getComputedStyle(e).fontSize) || 12]); }); });
      for (var k = 0.96, n = 0; n < 16 && c.scrollHeight > c.clientHeight + 1; n++, k -= 0.04) els.forEach(function (x) { x[0].style.setProperty('font-size', (x[1] * k) + 'px', 'important'); });
    });
  }
  function fit(root) {
    (root || document).querySelectorAll('.rt-scaler').forEach(function (sc) {
      var pg = sc.firstElementChild;
      if (!pg) return;
      var land = pg.classList.contains('rt-land'), PW = land ? 1123 : 794, PH2 = land ? 794 : 1123;
      var w = sc.clientWidth || 300, k = Math.min(1, w / PW);
      pg.style.transformOrigin = '0 0'; pg.style.transform = 'scale(' + k + ')';
      sc.style.height = (PH2 * k) + 'px';
    });
    autofit(root);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { autofit(root); });
  }
  window.addEventListener('resize', function () { fit(document); });

  /* ---------------- প্রিন্ট ---------------- */
  function waitFonts() { return (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve(); }
  function waitImages(root) {
    var imgs = [].slice.call(root.querySelectorAll('img'));
    return Promise.all(imgs.map(function (im) { return im.complete ? 1 : new Promise(function (r) { im.onload = im.onerror = r; }); }));
  }

  function doPrint(pagesHtml) {
    loadFonts();
    var old = document.getElementById('rsg-print'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'rsg-print'; box.innerHTML = pagesHtml;
    document.body.appendChild(box);
    return Promise.all([waitFonts(), waitImages(box)]).then(function () {
      autofit(box);
      var cleanup = function () { box.remove(); window.removeEventListener('afterprint', cleanup); };
      window.addEventListener('afterprint', cleanup);
      setTimeout(function () { window.print(); }, 150);
    });
  }

  /* ---------------- PDF ---------------- */
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('লাইব্রেরি লোড হয়নি: ' + src)); };
      document.head.appendChild(s);
    });
  }
  function libs() {
    var p = [];
    if (!window.html2canvas) p.push(loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'));
    if (!window.jspdf) p.push(loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'));
    return Promise.all(p);
  }

  /** pagesList: প্রতিটি আইটেম একটি পূর্ণ .rt-page HTML স্ট্রিং */
  function makePdf(pagesList, filename, onProgress) {
    loadFonts();
    var stage = document.createElement('div');
    stage.style.cssText = 'position:fixed;left:-20000px;top:0;width:210mm;z-index:-1';
    document.body.appendChild(stage);
    var pdf;
    return libs().then(waitFonts).then(function () {
      pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: /rt-land/.test(pagesList[0] || '') ? 'landscape' : 'portrait' });
      var chain = Promise.resolve();
      pagesList.forEach(function (html, i) {
        chain = chain.then(function () {
          stage.innerHTML = html;
          var el = stage.firstElementChild;
          return waitImages(stage).then(function () {
            autofit(stage);
            return window.html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
          }).then(function (canvas) {
            var land = el.classList.contains('rt-land');
            if (i > 0) pdf.addPage('a4', land ? 'landscape' : 'portrait');
            pdf.addImage(canvas.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, land ? 297 : 210, land ? 210 : 297);
            if (onProgress) onProgress(i + 1, pagesList.length);
            return new Promise(function (r) { setTimeout(r, 20); });
          });
        });
      });
      return chain;
    }).then(function () { stage.remove(); pdf.save(filename); }, function (e) { stage.remove(); throw e; });
  }


  /* ---------------- প্রশংসাপত্র / ছাড়পত্র ---------------- */
  var CT = {
    bn: {
      TS: 'প্রশংসাপত্র', TC: 'ছাড়পত্র', TCsub: 'Transfer Certificate', TSsub: 'Testimonial', serial: 'ক্রমিক নং', date: 'তারিখ', ht: 'প্রধান শিক্ষক', ct: 'শ্রেণি শিক্ষক',
      name: 'শিক্ষার্থীর নাম', father: 'পিতা / অভিভাবকের নাম', mother: 'মাতার নাম', dob: 'জন্ম তারিখ', village: 'ঠিকানা', cls: 'শ্রেণি', roll: 'রোল', year: 'শিক্ষাবর্ষ', reason: 'বিদ্যালয় ত্যাগের কারণ', leave: 'ত্যাগের তারিখ',
      dues: 'বিদ্যালয়ের পাওনা', duesY: 'সব পরিশোধিত', duesN: 'কিছু বকেয়া আছে', conduct: 'আচরণ ও চরিত্র', remarks: 'মন্তব্য', admitted: 'ভর্তি হতে ইচ্ছুক', goodDef: 'ভালো', note: 'কম্পিউটারে প্রস্তুতকৃত সনদ — সিরিয়াল নম্বর দ্বারা যাচাইযোগ্য'
    },
    en: {
      TS: 'Testimonial', TC: 'Transfer Certificate', TCsub: '', TSsub: '', serial: 'Serial No.', date: 'Date', ht: 'Head Teacher', ct: 'Class Teacher',
      name: 'Name of student', father: 'Father / Guardian', mother: 'Mother', dob: 'Date of birth', village: 'Address', cls: 'Class', roll: 'Roll', year: 'Session', reason: 'Reason for leaving', leave: 'Date of leaving',
      dues: 'School dues', duesY: 'All cleared', duesN: 'Some dues pending', conduct: 'Conduct & character', remarks: 'Remarks', admitted: 'Wishes to be admitted to', goodDef: 'Good', note: 'Computer-generated certificate — verifiable by serial number'
    }
  };
  /** c = { type:'TS'|'TC', serial, issueDate, data:{...} } → একটি A4 পৃষ্ঠার HTML */
  function renderCert(cfg, sc, c, lang) {
    cfg = cfg || {}; lang = (c.data && c.data.lang === 'en') || lang === 'en' ? 'en' : 'bn';
    var T = CT[lang], d = loc(c.data || {}, lang), ts = c.type === 'TS';
    var logo = sc.logo || PHL, schoolName = pick(sc.nameBn, sc.nameEn, lang);
    var nm = pick(d.nameBn, d.nameEn, lang);
    function b(v) { return '<b class="rt-fill">' + esc(v) + '</b>'; }
    function nn(v) { return N(esc(v), lang); }
    var ident = lang === 'en'
      ? 'This is to certify that ' + b(nm) + (d.father ? ', son/daughter of ' + b(d.father) : '') + (d.mother ? ' and ' + b(d.mother) : '') + (d.dob ? ', born on ' + b(d.dob) : '') + (d.village ? ', of ' + b(d.village) : '')
      : 'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, ' + b(nm) + (d.father ? ', পিতা/অভিভাবক: ' + b(d.father) : '') + (d.mother ? ', মাতা: ' + b(d.mother) : '') + (d.dob ? ', জন্ম তারিখ: ' + b(N(d.dob, 'bn')) : '') + (d.village ? ', ঠিকানা: ' + b(d.village) : '');
    var conduct = d.conduct || T.goodDef;
    var body;
    if (ts) {
      var res = d.gpa ? (lang === 'en'
        ? ' obtained GPA ' + b(N(Number(d.gpa).toFixed(2), 'en')) + (d.grade ? ' (Grade ' + esc(d.grade) + ')' : '') + ' in the ' + esc(d.examName) + ' ' + esc(d.examYear) + ' and was declared successful'
        : ' ' + esc(d.examName) + ' ' + N(esc(d.examYear), 'bn') + '-এ জিপিএ ' + b(N(Number(d.gpa).toFixed(2), 'bn')) + (d.grade ? ' (গ্রেড ' + esc(d.grade) + ')' : '') + ' পেয়ে উত্তীর্ণ হয়েছে')
        : (lang === 'en' ? ' has successfully completed the course of the class' : ' সফলভাবে উত্তীর্ণ হয়েছে');
      body = lang === 'en'
        ? '<p>' + ident + ' was a regular student of Class ' + b(d.className) + ' (Roll ' + nn(d.roll) + ') of this school in the session ' + b(d.year) + '. S/he' + res + '. During the stay at this school, the conduct and character of the student was ' + b(conduct) + '.</p>' + (d.remarks ? '<p>' + esc(d.remarks) + '</p>' : '') + '<p>I wish all success and a bright future of the student.</p>'
        : '<p>' + ident + ' এই বিদ্যালয়ের ' + N(esc(d.year), 'bn') + ' শিক্ষাবর্ষে ' + b(d.className) + ' শ্রেণির (রোল নং ' + nn(d.roll) + ') একজন নিয়মিত শিক্ষার্থী ছিল। সে' + res + '। বিদ্যালয়ে অধ্যয়নকালে তার আচরণ ও চরিত্র ' + b(conduct) + ' ছিল।</p>' + (d.remarks ? '<p>' + esc(d.remarks) + '</p>' : '') + '<p>আমি তার উজ্জ্বল ভবিষ্যৎ ও সর্বাঙ্গীণ সাফল্য কামনা করি।</p>';
    } else {
      var rows = [[T.name, nm], [T.father, d.father], [T.mother, d.mother], [T.dob, d.dob ? N(d.dob, lang) : ''], [T.village, d.village], [T.cls + ' / ' + T.roll + ' / ' + T.year, esc(d.className) + ' / ' + nn(d.roll) + ' / ' + nn(d.year)],
        [T.reason, d.reason], [T.leave, d.leaveDate ? N(d.leaveDate, lang) : ''], d.admittedTo ? [T.admitted, d.admittedTo] : null, [T.dues, d.dues === 'N' ? T.duesN : T.duesY], [T.conduct, conduct], d.remarks ? [T.remarks, d.remarks] : null].filter(function (r) { return r && r[1]; });
      var tbl = '<table class="rt-ct-tbl">' + rows.map(function (r, i) { return '<tr><th>' + r[0] + '</th><td>' + (i === 5 ? r[1] : (i === 0 ? '<b>' + esc(r[1]) + '</b>' : esc(r[1]))) + '</td></tr>'; }).join('') + '</table>';
      body = (lang === 'en'
        ? '<p>This is to certify that the student mentioned below was a student of this school. As per the application of the guardian, this Transfer Certificate is issued. The student is free to get admitted to any other institution.</p>'
        : '<p>এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, নিম্নে বর্ণিত শিক্ষার্থী এই বিদ্যালয়ের শিক্ষার্থী ছিল। অভিভাবকের আবেদনের প্রেক্ষিতে তাকে এই ছাড়পত্র প্রদান করা হলো। সে অন্য যেকোনো শিক্ষাপ্রতিষ্ঠানে ভর্তি হতে পারবে।</p>') + tbl +
        '<p>' + (lang === 'en' ? 'I wish all success of the student.' : 'আমি তার সাফল্য কামনা করি।') + '</p>';
    }
    var title = T[c.type] + (T[c.type + 'sub'] && lang === 'bn' ? ' <small>(' + T[c.type + 'sub'] + ')</small>' : '');
    var year = (String(c.issueDate || '').match(/\d{4}/) || [''])[0];
    return '<div class="rt-page rt-crt' + (ts ? '' : ' rt-ct-tc') + (lang === 'en' ? ' rt-ct-en' : '') + '" style="' + cssVars(cfg) + '" data-header="' + (cfg.header || 'center') + '" data-border="' + (cfg.border || 'solid') + '" data-table="' + (cfg.table || 'grid') + '" data-info="' + (cfg.info || 'plain') + '" data-title="' + (cfg.title || 'plain') + '" data-deco="' + (cfg.deco || 'none') + '">' +
      (cfg.wm ? '<img class="rt-wm" src="' + esc(logo) + '" alt="">' : '') +
      '<div class="rt-in">' +
      '<div class="rt-head"><div class="rt-logo"><img src="' + esc(logo) + '" alt=""></div>' +
      '<div class="rt-hn"><h1>' + esc(schoolName) + '</h1><p>' + esc(adr(sc, lang)) + '</p>' + (sc.eiin ? '<p class="rt-eiin">EIIN: ' + N(esc(sc.eiin), lang) + '</p>' : '') + '</div>' +
      '<div class="rt-hr"><b>' + N(esc(year), lang) + '</b></div></div>' +
      '<div class="rt-ct-meta"><span>' + T.serial + ': <b>' + N(esc(c.serial || '—'), lang) + '</b></span><span>' + T.date + ': <b>' + N(esc(c.issueDate || ''), lang) + '</b></span></div>' +
      '<div class="rt-titlewrap"><div class="rt-title">' + title + '</div></div>' +
      '<div class="rt-ct-body">' + body + '</div>' +
      '<div class="rt-sigs rt-ct-sigs"><div><i></i><span>' + T.ct + '</span></div><div><i></i><span>' + T.ht + (hdn(sc, lang) ? '<br><small>' + esc(hdn(sc, lang)) + '</small>' : '') + '</span></div></div>' +
      '</div></div>';
  }


  /* ---------------- এডমিট কার্ড, রুটিন, সিট প্ল্যান (১০০ ডিজাইনের যেকোনোটিতে) ---------------- */
  var AD = {
    bn: {
      title: 'প্রবেশপত্র', ctrl: 'পরীক্ষা নিয়ন্ত্রকের স্বাক্ষর', head: 'প্রধান শিক্ষকের স্বাক্ষর', ins: 'নির্দেশনা', yr: 'খ্রি.', subj: 'পরীক্ষার বিষয়সমূহ', room: 'কক্ষ', seat: 'আসন নং', web: 'অনলাইনে দেখুন', scode: 'স্কুল কোড',
      rules: ['প্রত্যেক পরীক্ষার্থীকে অবশ্যই প্রবেশপত্র পরীক্ষার সময় সঙ্গে আনতে হবে।', 'প্রবেশপত্র ছাড়া কোনো পরীক্ষার্থী পরীক্ষায় অংশগ্রহণ করতে পারবে না।', 'সকল পরীক্ষা রুটিনে উল্লেখিত সময়ে শুরু হইবে।', 'পরীক্ষা শুরুর ৩০ মিনিট পূর্বে প্রত্যেক পরীক্ষার্থীকে পরীক্ষার হলে প্রবেশ করতে হবে।', 'পরীক্ষার হল রুমে প্রবেশের পূর্বে পরীক্ষার প্রয়োজনীয় জিনিসপত্র যেমন: কলম, পেন্সিল, রুল, রাবার, বোর্ড, স্কেল ইত্যাদি সঙ্গে নিয়ে আসতে হবে।'],
      rt: 'পরীক্ষার রুটিন', rcls: 'শ্রেণি', sl: 'ক্রম', dt: 'তারিখ', dy: 'বার', sb: 'বিষয়', tm: 'সময়', note: 'বিশেষ নির্দেশ', days: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
      st: 'আসন বিন্যাস', room: 'কক্ষ', seat: 'আসন', roll: 'রোল', nm: 'নাম', total: 'মোট', sum: 'কক্ষভিত্তিক সারসংক্ষেপ', rolls: 'রোল', cnt: 'জন'
    },
    en: {
      title: 'Admit Card', ctrl: 'Controller of Examinations', head: 'Head Teacher', ins: 'Instructions', yr: '', subj: 'Subjects', room: 'Room', seat: 'Seat No.', web: 'Check online', scode: 'School code',
      rules: ['Every examinee must bring this admit card to the examination.', 'No examinee will be allowed to sit for the examination without the admit card.', 'All examinations will start at the time mentioned in the routine.', 'Every examinee must enter the examination hall 30 minutes before the start.', 'Bring all necessary items such as pen, pencil, ruler, eraser, board and scale before entering the examination hall.'],
      rt: 'Examination Routine', rcls: 'Class', sl: 'SL', dt: 'Date', dy: 'Day', sb: 'Subject', tm: 'Time', note: 'Special notes', days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      st: 'Seating Arrangement', room: 'Room', seat: 'Seat', roll: 'Roll', nm: 'Name', total: 'Total', sum: 'Room-wise summary', rolls: 'Rolls', cnt: 'students'
    }
  };
  function pageOpen(cfg, cls, deco) {
    return '<div class="rt-page ' + cls + '" style="' + cssVars(cfg) + '" data-header="' + (cfg.header || 'center') + '" data-border="' + (cfg.border || 'solid') + '" data-table="' + (cfg.table || 'grid') + '" data-info="' + (cfg.info || 'plain') + '" data-title="' + (cfg.title || 'plain') + '" data-deco="' + (deco === false ? 'none' : (cfg.deco || 'none')) + '">';
  }
  function headBlock(sc, lang, logo, year) {
    return '<div class="rt-head"><div class="rt-logo"><img src="' + esc(logo) + '" alt=""></div><div class="rt-hn"><h1>' + esc(pick(sc.nameBn, sc.nameEn, lang)) + '</h1><p>' + esc(adr(sc, lang)) + '</p>' + (sc.eiin ? '<p class="rt-eiin">EIIN: ' + N(esc(sc.eiin), lang) + '</p>' : '') + '</div><div class="rt-hr"><b>' + N(esc(year || ''), lang) + '</b></div></div>';
  }
  function exTitle(d, lang) { var T = AD[lang]; return esc(d.exam.name) + (d.exam.year ? '- ' + N(esc(d.exam.year), lang) + (T.yr ? ' ' + T.yr : '') : ''); }
  function sigs(T, sc, lang) { return '<div class="rt-sigs"><div><i></i><span>' + T.ctrl + '</span></div><div><i></i><span>' + T.head + (hdn(sc, lang) ? '<br><small>' + esc(hdn(sc, lang)) + '</small>' : '') + '</span></div></div>'; }

  /** d = { exam, cls, subjects:[{name}], students:[...] }, o = { photo, subjects, guardian, rules:[...] } → A4 পৃষ্ঠার তালিকা (প্রতি পৃষ্ঠায় ২টি কার্ড) */
  function renderAdmit(cfg, sc, d, o, lang) {
    lang = lang === 'en' ? 'en' : 'bn'; d = loc(d, lang);
    lang = lang === 'en' ? 'en' : 'bn'; cfg = cfg || {}; o = o || {};
    var T = AD[lang], logo = sc.logo || PHL;
    var rules = (o.rules && o.rules.length ? o.rules : T.rules);
    var ex = exTitle(d, lang), subj = (d.subjects || []).map(function (x) { return esc(x.name); }).join(', ');
    function f(v) { return '<b class="rt-fill">' + v + '</b>'; }
    function card(st) {
      var nm = pick(st.nameBn, st.nameEn, lang), cn = esc(d.cls.name), rl = N(esc(st.roll), lang), sec = st.section ? esc(st.section) : '';
      var p1 = lang === 'en'
        ? 'This is to certify that ' + f(esc(nm)) + (o.guardian && st.guardian ? ', son/daughter of ' + f(esc(st.guardian)) : '') + ', Class ' + f(cn) + (sec ? ' (Section ' + f(sec) + ')' : '') + ', Roll No. ' + f(rl) + ', is a student of this school. S/he is hereby allowed to sit for the ' + f(ex) + '.'
        : 'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, ' + f(esc(nm)) + (o.guardian && st.guardian ? ', পিতা/অভিভাবক: ' + f(esc(st.guardian)) : '') + ', শ্রেণি: ' + f(cn) + (sec ? ' (শাখা: ' + f(sec) + ')' : '') + ', রোল নং: ' + f(rl) + ' এই বিদ্যালয়ের একজন শিক্ষার্থী। তাকে ' + f(ex) + ' এ অংশগ্রহণ করার অনুমতি প্রদান করা হলো।';
      var p2 = lang === 'en'
        ? 'During the examination the examinee must obey all rules of the school and must keep this admit card with him/her in the examination hall.'
        : 'পরীক্ষা চলাকালীন বিদ্যালয়ের সকল নিয়মকানুন মেনে চলা এবং পরীক্ষার হলে এই প্রবেশপত্রটি সঙ্গে রাখা তার জন্য বাধ্যতামূলক।';
      var photo = o.photo ? '<div class="ac-ph ac-top">' + (st.photo ? '<img src="' + esc(st.photo) + '" alt="">' : '') + '</div>' : '';
      var seatB = (o.seat && st.seat) ? '<span>' + T.room + ': <b>' + esc(st.seat.room) + '</b></span><span>' + T.seat + ': <b>' + N(st.seat.no, lang) + '</b></span>' : '';
      var webB = o.code ? '<span>' + T.web + ': ' + T.scode + ' <b>' + N(esc(o.code), lang) + '</b>' + (o.site ? ' · ' + esc(o.site) : '') + '</span>' : '';
      var strip = (seatB || webB) ? '<div class="ac-seat">' + seatB + webB + '</div>' : '';
      return '<div class="rt-in rt-ac' + (o.photo ? ' ac-hasph' : '') + (lang === 'en' ? ' ac-en' : '') + '"><img class="ac-wm" src="' + esc(logo) + '" alt="">' + photo + headBlock(sc, lang, logo, d.exam.year) +
        '<div class="ac-exam">' + ex + '</div>' +
        '<div class="rt-titlewrap"><div class="rt-title">' + T.title + '</div></div>' +
        '<div class="ac-main"><div class="ac-txt"><p>' + p1 + '</p><p>' + p2 + '</p>' + (o.subjects && subj ? '<p class="ac-sj">' + T.subj + ': <b>' + subj + '</b></p>' : '') + '</div></div>' + strip +
        sigs(T, sc, lang) +
        '<div class="ac-ins"><h3>' + T.ins + '</h3><ul>' + rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div></div>';
    }
    var pages = [], list = d.students || [];
    for (var i = 0; i < list.length; i += 2)
      pages.push(pageOpen(cfg, 'rt-sheet', false) + card(list[i]) + '<div class="ac-cut"></div>' + (list[i + 1] ? card(list[i + 1]) : '<div class="rt-in rt-ac ac-empty"></div>') + '</div>');
    return pages;
  }

  function fmtDate(iso, lang, T) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return { d: '', w: '' };
    var dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return { d: N(m[3] + '/' + m[2] + '/' + m[1], lang), w: T.days[dt.getUTCDay()] };
  }
  function fmtTime(hm, lang) {
    var m = /^(\d{2}):(\d{2})$/.exec(hm || ''); if (!m) return '';
    var h = +m[1], mi = m[2], h12 = h % 12 === 0 ? 12 : h % 12;
    if (lang === 'en') return h12 + ':' + mi + ' ' + (h < 12 ? 'AM' : 'PM');
    var per = h < 4 ? 'রাত' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 17 ? 'বিকাল' : h < 19 ? 'সন্ধ্যা' : 'রাত';
    return per + ' ' + N(h12 + ':' + mi, 'bn');
  }
  /** d = { exam, classes:[{ name, rows:[{name,date,from,to}], note }] } → প্রতি A4 পৃষ্ঠায় ২টি শ্রেণির রুটিন (বেশি বিষয় থাকলে পুরো পৃষ্ঠা) */
  function renderRoutine(cfg, sc, d, o, lang) {
    lang = lang === 'en' ? 'en' : 'bn'; d = loc(d, lang);
    lang = lang === 'en' ? 'en' : 'bn'; cfg = cfg || {};
    var T = AD[lang], logo = sc.logo || PHL, MAXH = 8;
    function block(c, full) {
      var rows = c.rows.slice().sort(function (a, b) { return (a.date || '9').localeCompare(b.date || '9') || (a.from || '').localeCompare(b.from || ''); });
      var body = rows.map(function (r, i) {
        var fd = fmtDate(r.date, lang, T), t1 = fmtTime(r.from, lang), t2 = fmtTime(r.to, lang);
        return '<tr><td>' + N(i + 1, lang) + '</td><td>' + fd.d + '</td><td>' + fd.w + '</td><td class="rt-l">' + esc(r.name) + '</td><td>' + (t1 ? t1 + (t2 ? ' – ' + t2 : '') : '') + '</td></tr>';
      }).join('');
      return '<div class="rt-in' + (full ? '' : ' rt-ac rt-rh') + '"><img class="ac-wm" src="' + esc(logo) + '" alt="">' + headBlock(sc, lang, logo, d.exam.year) +
        '<div class="ac-exam">' + exTitle(d, lang) + '</div><div class="rt-titlewrap"><div class="rt-title">' + T.rt + '</div></div>' +
        '<div class="rp-cls">' + T.rcls + ': <b>' + esc(c.name) + '</b></div>' +
        '<table class="rt-tbl rp-tbl"><thead><tr><th>' + T.sl + '</th><th>' + T.dt + '</th><th>' + T.dy + '</th><th>' + T.sb + '</th><th>' + T.tm + '</th></tr></thead><tbody>' + body + '</tbody></table>' +
        (c.note ? '<p class="rp-note"><b>' + T.note + ':</b> ' + esc(c.note) + '</p>' : '') + sigs(T, sc, lang) + '</div>';
    }
    var pages = [], buf = [];
    function flush() {
      if (!buf.length) return;
      pages.push(pageOpen(cfg, 'rt-sheet rt-rsheet', false) + block(buf[0]) + '<div class="ac-cut"></div>' + (buf[1] ? block(buf[1]) : '<div class="rt-in rt-ac ac-empty"></div>') + '</div>');
      buf = [];
    }
    (d.classes || []).forEach(function (c) {
      if (c.rows.length > MAXH) { flush(); pages.push(pageOpen(cfg, 'rt-rp') + block(c, true) + '</div>'); }
      else { buf.push(c); if (buf.length === 2) flush(); }
    });
    flush();
    return pages;
  }


  /** সিট স্টিকার: প্রতি শিক্ষার্থীর জন্য — লোগো, স্কুলের নাম, শিক্ষার্থীর নাম, শ্রেণি ও রোল এবং আসন নম্বর; o = { per: 10|12 } */
  function renderStickers(cfg, sc, d, o, lang) {
    lang = lang === 'en' ? 'en' : 'bn'; d = loc(d, lang);
    lang = lang === 'en' ? 'en' : 'bn'; cfg = cfg || {}; o = o || {};
    var T = AD[lang], per = +o.per === 10 ? 10 : 12, pages = [], logo = sc.logo || PHL;
    d.rooms.forEach(function (r) {
      for (var i = 0; i < r.seats.length; i += per) {
        var cells = r.seats.slice(i, i + per).map(function (s) {
          var nm = s.nb || s.ne ? pick(s.nb, s.ne, lang) : s.name;
          return '<div class="st-c"><div class="st-lg"><img src="' + esc(logo) + '" alt=""></div>' +
            '<div class="st-mid"><div class="st-sc">' + esc(pick(sc.nameBn, sc.nameEn, lang)) + '</div><div class="st-nm' + (nm.length > 28 ? ' st-xs' : nm.length > 17 ? ' st-sm' : '') + '">' + esc(nm) + '</div><div class="st-ln">' + esc(s.cls) + ' &nbsp;|&nbsp; ' + T.roll + ': <b>' + N(s.roll, lang) + '</b></div></div>' +
            '<div class="st-bd"><span>' + T.seat + '</span><b>' + N(s.no, lang) + '</b><small>' + T.room + ': ' + esc(r.name) + '</small></div></div>';
        }).join('');
        pages.push(pageOpen(cfg, 'rt-st st-' + per, false) + '<div class="st-g">' + cells + '</div></div>');
      }
    });
    return pages;
  }

  function ranges(rolls) {
    var a = rolls.slice().sort(function (x, y) { return x - y; }), out = [], s = null, p = null;
    a.forEach(function (n) { if (s === null) { s = p = n; } else if (n === p + 1) { p = n; } else { out.push([s, p]); s = p = n; } });
    if (s !== null) out.push([s, p]);
    return out.map(function (r) { return r[0] === r[1] ? r[0] : r[0] + '–' + r[1]; }).join(', ');
  }
  /** d = { exam, rooms:[{ name, seats:[{no, cls, roll, name}] }] } → সারসংক্ষেপ পৃষ্ঠা + প্রতি কক্ষের পৃষ্ঠা */
  function renderSeat(cfg, sc, d, o, lang) {
    lang = lang === 'en' ? 'en' : 'bn'; d = loc(d, lang);
    lang = lang === 'en' ? 'en' : 'bn'; cfg = cfg || {};
    var T = AD[lang], logo = sc.logo || PHL, pages = [];
    function open(title, sub) {
      return pageOpen(cfg, 'rt-rp') + '<div class="rt-in">' + headBlock(sc, lang, logo, '') + '<div class="rt-titlewrap"><div class="rt-title">' + title + '</div></div>' + (sub ? '<div class="rp-cls">' + sub + '</div>' : '');
    }
    function byClass(seats) {
      var m = {}, ord = [];
      seats.forEach(function (s) { if (!m[s.cls]) { m[s.cls] = []; ord.push(s.cls); } m[s.cls].push(+s.roll || 0); });
      return ord.map(function (c) { return { cls: c, n: m[c].length, r: ranges(m[c]) }; });
    }
    var tot = d.rooms.reduce(function (a, r) { return a + r.seats.length; }, 0), CAP = 30, groups = [[]], used = 0;
    d.rooms.forEach(function (r) {
      var bc = byClass(r.seats), ln = Math.max(1, bc.length) + 0.6;
      if (used + ln > CAP && groups[groups.length - 1].length) { groups.push([]); used = 0; }
      used += ln;
      groups[groups.length - 1].push('<tr><td class="rt-l">' + esc(r.name) + '</td><td>' + N(r.seats.length, lang) + '</td><td class="rt-l">' + bc.map(function (x) { return esc(x.cls) + ' — ' + T.rolls + ' ' + N(x.r, lang) + ' (' + N(x.n, lang) + ')'; }).join('<br>') + '</td></tr>');
    });
    groups.forEach(function (g, gi) {
      var last = gi === groups.length - 1;
      pages.push(open(T.st, T.sum) + '<table class="rt-tbl rp-tbl rp-sum"><thead><tr><th>' + T.room + '</th><th>' + T.total + '</th><th>' + T.rcls + ' / ' + T.rolls + '</th></tr></thead><tbody>' + g.join('') + (last ? '<tr><td class="rt-l"><b>' + T.total + '</b></td><td><b>' + N(tot, lang) + '</b></td><td></td></tr>' : '') + '</tbody></table>' + sigs(T, sc, lang) + '</div></div>');
    });
    var PER = 40, HALF = 20;
    d.rooms.forEach(function (r) {
      for (var o2 = 0; o2 < Math.max(r.seats.length, 1); o2 += PER) {
        var chunk = r.seats.slice(o2, o2 + PER), left = chunk.slice(0, HALF), right = chunk.slice(HALF);
        function tb(list) {
          return '<table class="rt-tbl rp-tbl rp-seat"><thead><tr><th>' + T.seat + '</th><th>' + T.rcls + '</th><th>' + T.roll + '</th><th>' + T.nm + '</th></tr></thead><tbody>' + list.map(function (s) { return '<tr><td>' + N(s.no, lang) + '</td><td>' + esc(s.cls) + '</td><td>' + N(s.roll, lang) + '</td><td class="rt-l">' + esc(s.name) + '</td></tr>'; }).join('') + '</tbody></table>';
        }
        pages.push(open(T.st, T.room + ': <b>' + esc(r.name) + '</b> (' + N(r.seats.length, lang) + ' ' + T.cnt + ')') + '<div class="rp-two">' + tb(left) + (right.length ? tb(right) : '') + '</div>' + sigs(T, sc, lang) + '</div></div>');
      }
    });
    return pages;
  }

  R.TemplateLib = {
    defaults: defaults, sample: sample, render: render, renderShort: renderShort, renderCert: renderCert, renderAdmit: renderAdmit, renderRoutine: renderRoutine, renderSeat: renderSeat, renderStickers: renderStickers, ADMIT_RULES: AD, scaled: scaled, fit: fit,
    print: doPrint, pdf: makePdf, autofit: autofit, enOf: enOf, loadFonts: loadFonts, CATS: CATS, esc: esc, N: N
  };
})();
