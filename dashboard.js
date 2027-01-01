/* dashboard.js — স্কুল ড্যাশবোর্ড (বাংলা/ইংরেজি), নম্বর এন্ট্রি, রেজাল্ট জেনারেটর */
(function () {
  'use strict';
  var R = window.RSG, TL = R.TemplateLib, esc = R.esc, $ = R.$, $$ = R.$$;

  R.addI18n({
    bn: {
      m_admit: 'প্রবেশপত্র, রুটিন ও আসন বিন্যাস',
      stk_title: 'সিট স্টিকার', stk_hint: 'প্রতি শিক্ষার্থীর জন্য একটি ছোট স্টিকার: স্কুলের লোগো ও নাম, শিক্ষার্থীর নাম, শ্রেণি, রোল এবং আসন নম্বর। প্রিন্ট করে কেটে শিক্ষকরা বেঞ্চে আঠা দিয়ে লাগাবেন; কোনটা ১ নম্বর আর কোনটা ২ নম্বর আসন সেটা শিক্ষকরাই ঠিক করবেন।', stk_12: 'এক পাতায় ১২টি', stk_10: 'এক পাতায় ১০টি', stk_roll: 'স্টিকারে শ্রেণি ও রোলও থাকুক', stk_print: 'স্টিকার প্রিন্ট', stk_pdf: 'স্টিকার PDF',
      ad_t_card: 'প্রবেশপত্র', ad_t_routine: 'পরীক্ষার রুটিন', ad_t_seat: 'আসন বিন্যাস', rt_intro: 'শ্রেণি বেছে প্রতিটি বিষয়ের তারিখ ও সময় দিন, তারপর সংরক্ষণ করুন। যে বিষয়ের তারিখ খালি থাকবে সেটি রুটিনে আসবে না।', rt_nosub: 'এই শ্রেণির এই পরীক্ষায় কোনো বিষয় নেই। আগে বিষয় যোগ করুন।', rt_all_time: 'সব বিষয়ে একই সময়:', rt_apply: 'বসান', rt_bulk_t: 'একসাথে একাধিক শ্রেণিতে তারিখ', rt_bulk_sub: 'বিষয়', rt_bulk_cls: 'যে শ্রেণিগুলোতে এই বিষয়ের পরীক্ষা সেদিন', rt_bulk_go: 'নির্বাচিত সব শ্রেণিতে বসান ও সংরক্ষণ', rt_bulk_pick: 'বিষয়, তারিখ ও কমপক্ষে একটি শ্রেণি দিন', rt_bulk_done: '{n}টি শ্রেণিতে রুটিন সংরক্ষণ হয়েছে।', rt_bulk_none: 'কোনো শ্রেণিতে বিষয় নেই', rt_date: 'তারিখ', rt_from: 'শুরু', rt_to: 'শেষ', rt_note: 'বিশেষ নির্দেশ (ঐচ্ছিক)', rt_save: 'রুটিন সংরক্ষণ', rt_print1: 'এই শ্রেণির প্রিন্ট', rt_print_all: 'সব শ্রেণির প্রিন্ট', rt_pdf1: 'এই শ্রেণির PDF', rt_pdf_all: 'সব শ্রেণির PDF', rt_none: 'কোনো শ্রেণির রুটিনে তারিখ দেওয়া নেই', st_intro: 'শ্রেণি ও কক্ষ বেছে নিলে স্বয়ংক্রিয়ভাবে আসন বণ্টন হবে। প্রতি কক্ষের আলাদা তালিকা ও একটি সারসংক্ষেপ পাতা তৈরি হবে।', st_classes: 'যে শ্রেণিগুলোর পরীক্ষা', st_rooms: 'কক্ষ ও আসন সংখ্যা', st_room: 'কক্ষ', st_seats: 'আসন', st_add_room: 'কক্ষ যোগ', st_mode: 'বণ্টনের ধরন', st_seq: 'শ্রেণি অনুযায়ী পর পর (রোল ক্রমে)', st_mix: 'মিশ্র — পাশাপাশি আলাদা শ্রেণি (নকল রোধে)', st_go: 'আসন বণ্টন করুন', st_pick: 'কমপক্ষে একটি শ্রেণি বাছুন', st_short: 'আসন কম পড়েছে: মোট {s} জন, আসন আছে {c}টি, {n}টি আসন আরও লাগবে। কক্ষ বা আসন বাড়ান।', st_done: '{s} জনের আসন {r}টি কক্ষে বণ্টন হয়েছে।', st_print: 'প্রিন্ট', st_pdf: 'PDF',
 ex_full: 'এই পরীক্ষার পূর্ণমান (ঐচ্ছিক)', ex_full_hint: 'যেমন ৪০ লিখলে এই পরীক্ষায় সব বিষয় ৪০ নম্বরের হবে এবং পাস নম্বর আনুপাতিক হারে ঠিক হবে। খালি রাখলে প্রতিটি বিষয়ের নিজস্ব পূর্ণমান (যেমন ১০০) থাকবে।', ex_full_tag: 'পূর্ণমান', ex_subj: 'এই পরীক্ষায় যে বিষয়গুলো হবে', ex_subj_hint: 'টিক তোলা বিষয়গুলোর পরীক্ষা হবে। মাসিক পরীক্ষায় কিছু বিষয় না থাকলে টিক তুলে দিন। (নম্বর এন্ট্রি ও রেজাল্ট শুধু টিক দেওয়া বিষয়ে হবে; পরে বদলালে রেজাল্ট আবার তৈরি করুন)', ad_intro: 'পরীক্ষা ও ডিজাইন (১০০টির যেকোনোটি) বেছে প্রবেশপত্র, পরীক্ষার রুটিন বা আসন বিন্যাস তৈরি করুন। কার্ড A4 পাতায় ২টি করে প্রিন্ট হয়।', ad_load: 'শিক্ষার্থী আনুন', ad_design: 'ডিজাইন', ad_color: 'রঙ', ad_theme: 'স্কুলের থিমের রঙ', ad_photo: 'ছবি দেখান', ad_subj: 'পরীক্ষার বিষয় দেখান', ad_guard: 'অভিভাবকের নাম দেখান', ad_rules: 'নির্দেশনা (প্রতি লাইনে একটি)', ad_reset: 'ডিফল্ট নির্দেশনা', ad_lang: 'ভাষা', ad_print_sel: 'নির্বাচিতদের প্রিন্ট', ad_print_all: 'সবার প্রিন্ট', ad_pdf_sel: 'নির্বাচিতদের PDF', ad_pdf_all: 'সবার PDF', ad_all: 'সব', ad_none: 'কেউ নেই', ad_empty: 'এই শ্রেণিতে শিক্ষার্থী নেই', ad_pick: 'কমপক্ষে একজন শিক্ষার্থী বাছুন',
      m_home: 'ড্যাশবোর্ড', m_profile: 'প্রতিষ্ঠানের প্রোফাইল', m_lang: 'ভাষা নির্বাচন', m_classes: 'শ্রেণি ব্যবস্থাপনা', m_students: 'শিক্ষার্থী ব্যবস্থাপনা', m_exams: 'পরীক্ষা ব্যবস্থাপনা', m_subjects: 'বিষয় ব্যবস্থাপনা', m_marks: 'নম্বর এন্ট্রি', m_results: 'রেজাল্ট তৈরি', m_templates: 'রেজাল্ট শিটের ডিজাইন', m_grading: 'গ্রেডিং পদ্ধতি', m_sub: 'সাবস্ক্রিপশন ও বিল পরিশোধ', m_pass: 'পাসওয়ার্ড পরিবর্তন', m_logout: 'লগআউট',
      welcome: 'স্বাগতম', save: 'সংরক্ষণ', add: 'যোগ করুন', edit: 'সম্পাদনা', del: 'মুছুন', cancel: 'বাতিল', search: 'খুঁজুন', all: 'সব', cls: 'শ্রেণি', exam: 'পরীক্ষা', year: 'শিক্ষাবর্ষ', name: 'নাম', act: 'কাজ', sure: 'নিশ্চিত?', none: 'কিছু নেই', pick: 'নির্বাচন করুন',
      c_classes: 'শ্রেণি', c_students: 'শিক্ষার্থী', c_exams: 'পরীক্ষা', c_days: 'সাবস্ক্রিপশনের বাকি দিন',
      sub_active: 'সক্রিয়', sub_expired: 'মেয়াদ শেষ', sub_suspended: 'স্থগিত', sub_none: 'সাবস্ক্রিপশন নেই',
      sub_warn: 'আপনার সাবস্ক্রিপশন সক্রিয় নেই। নম্বর এন্ট্রি ও নতুন রেজাল্ট তৈরি বন্ধ; আগের সংরক্ষিত রেজাল্ট দেখা/প্রিন্ট করা যাবে।',
      p_nameBn: 'প্রতিষ্ঠানের নাম (বাংলা)', p_nameEn: 'প্রতিষ্ঠানের নাম (ইংরেজি)', p_addr: 'ঠিকানা', p_addrEn: 'ঠিকানা (ইংরেজি) — ইংরেজি মার্কশিটের জন্য', p_headEn: 'প্রতিষ্ঠান প্রধানের নাম (ইংরেজি)', p_head: 'প্রতিষ্ঠান প্রধানের নাম', p_mobile: 'মোবাইল', p_email: 'ইমেইল', p_logo: 'লোগো', p_eiin: 'EIIN', p_photo: 'রেজাল্ট শিটে শিক্ষার্থীর ছবির ঘর দেখান', p_photo_note: 'বন্ধ করলে রেজাল্ট শিটে ছবির বক্সই থাকবে না।',
      sh_btn: 'শ্রেণিভিত্তিক সংক্ষিপ্ত ফলাফল (বোর্ড)', sh_title: 'শ্রেণিভিত্তিক সংক্ষিপ্ত ফলাফল', sh_sort: 'সাজানো', sh_roll: 'রোল অনুযায়ী', sh_merit: 'মেধাক্রম অনুযায়ী', sh_orient: 'পৃষ্ঠার দিক', sh_land: 'আড়াআড়ি (Landscape)', sh_port: 'লম্বালম্বি (Portrait)', sh_detail: 'কী কী দেখাবে', sh_marks: 'বিষয়ভিত্তিক নম্বরসহ', sh_summary: 'শুধু মোট নম্বর, GPA ও ফলাফল', sh_date: 'প্রকাশের তারিখ (ঐচ্ছিক)', sh_prev: 'প্রিভিউ', sh_pages: 'পৃষ্ঠা', sh_print: 'প্রিন্ট', sh_pdf: 'PDF ডাউনলোড', sh_close: 'বন্ধ করুন',
      m_promote: 'শ্রেণি উত্তীর্ণকরণ (নতুন শিক্ষাবর্ষ)', pr_intro: 'বার্ষিক পরীক্ষার মেধাক্রম অনুযায়ী শিক্ষার্থীদের পরের শ্রেণিতে তুলুন ও নতুন রোল দিন। পুরোনো বছরের ফলাফল, নম্বর ও প্রিন্ট অক্ষত থাকবে। আগে ওই পরীক্ষার রেজাল্ট সংরক্ষণ করা থাকতে হবে।', pr_from: 'যে শ্রেণি থেকে', pr_exam: 'বার্ষিক পরীক্ষা (মেধাক্রমের ভিত্তি)', pr_year: 'নতুন শিক্ষাবর্ষ', pr_load: 'তালিকা দেখুন', pr_merit: 'মেধা', pr_res: 'ফল', pr_pass: 'পাস', pr_fail: 'ফেল', pr_nores: 'রেজাল্ট নেই', pr_action: 'কী হবে', pr_up: 'উত্তীর্ণ → ', pr_stay: 'একই শ্রেণিতে থাকবে', pr_leave: 'পাস করে বেরিয়েছে', pr_newroll: 'নতুন রোল', pr_oldroll: 'পুরোনো রোল', pr_auto: 'মেধাক্রমে রোল সাজান', pr_apply: 'নিশ্চিত করে উত্তীর্ণ করুন', pr_sure: 'এটি নিশ্চিত করলে শিক্ষার্থীদের শ্রেণি ও রোল বদলে যাবে। পুরোনো বছরের ফলাফল অক্ষত থাকবে। এগিয়ে যাবেন?', pr_done: 'সম্পন্ন', pr_empty: 'এই শ্রেণিতে উত্তীর্ণ করার মতো শিক্ষার্থী নেই (সবাই আগেই নতুন বছরে চলে গেছে বা তালিকা ফাঁকা)।', pr_tip: 'টিপস: নিচের শ্রেণি থেকে ওপরের শ্রেণির দিকে এগোলে নতুন রোলে মেধাক্রম আগে পাবে। শেষ শ্রেণির পাসকরারা "বেরিয়ে গেছে" হিসেবে থাকবে, মুছে যাবে না।', cp_btn: 'নতুন বছরের জন্য কপি', cp_title: 'নতুন বছরের পরীক্ষা (বিষয়সহ কপি)', cp_done: 'পরীক্ষা ও বিষয় কপি হয়েছে',
      m_certs: 'প্রশংসাপত্র ও স্থানান্তর সনদ', ce_ts: 'প্রশংসাপত্র', ce_tc: 'ছাড়পত্র', ce_new_ts: 'নতুন প্রশংসাপত্র', ce_new_tc: 'নতুন ছাড়পত্র', ce_intro: 'পঞ্চম শ্রেণি শেষে বা অন্য স্কুলে যাওয়ার সময় শিক্ষার্থীকে প্রশংসাপত্র/ছাড়পত্র দিন। প্রতিটির সিরিয়াল নম্বর নিজে থেকে বসে এবং তালিকা থেকে যেকোনো সময় আবার প্রিন্ট করা যায়।', ce_serial: 'সিরিয়াল', ce_type: 'ধরন', ce_date: 'ইস্যুর তারিখ', ce_view: 'দেখুন / প্রিন্ট', ce_class: 'শ্রেণি', ce_student: 'শিক্ষার্থী', ce_lang: 'সনদের ভাষা', ce_father: 'পিতা / অভিভাবকের নাম', ce_mother: 'মাতার নাম', ce_dob: 'জন্ম তারিখ (যেমন ১২/০৩/২০১৪)', ce_addr: 'ঠিকানা', ce_conduct: 'আচরণ ও চরিত্র', ce_remarks: 'মন্তব্য (ঐচ্ছিক)', ce_exam: 'যে পরীক্ষার ফল উল্লেখ হবে', ce_noexam: '— ফল ছাড়া —', ce_reason: 'বিদ্যালয় ত্যাগের কারণ', ce_leave: 'ত্যাগের তারিখ', ce_to: 'যে বিদ্যালয়ে ভর্তি হবে (ঐচ্ছিক)', ce_dues: 'বিদ্যালয়ের পাওনা', ce_dues_y: 'সব পরিশোধিত', ce_dues_n: 'বকেয়া আছে', ce_markleft: 'শিক্ষার্থীকে বিদ্যালয় ত্যাগী হিসেবে চিহ্নিত করুন (শ্রেণির তালিকা থেকে সরে যাবে, পুরোনো ফল অক্ষত থাকবে)', ce_issue: 'ইস্যু করুন', ce_issued: 'ইস্যু হয়েছে', ce_empty: 'এখনো কোনো সনদ ইস্যু হয়নি', ce_nostu: 'এই শ্রেণিতে শিক্ষার্থী নেই', ce_print: 'প্রিন্ট', ce_pdf: 'PDF ডাউনলোড', ce_void: 'বাতিল', ce_voided: 'বাতিলকৃত', ce_delnote: 'ভুল হলে "বাতিল" করে নতুন করে ইস্যু করুন; বাতিল সিরিয়াল আর ব্যবহার হয় না। ছাড়পত্রে "ত্যাগী" চিহ্নিত শিক্ষার্থী ফিরিয়ে আনতে শিক্ষার্থী পাতার "বেরিয়ে গেছে" তালিকা ব্যবহার করুন।', st_active: 'বর্তমান', st_left: 'বিদ্যালয় ত্যাগী', st_restore: 'ফিরিয়ে আনুন',
      lang_title: 'ভাষা নির্বাচন', lang_note: 'শুধু প্রদর্শনের ভাষা বদলাবে; আপনার কোনো তথ্য পরিবর্তন হবে না।',
      s_nameBn: 'নাম (বাংলা)', s_nameEn: 'নাম (ইংরেজি)', s_photo: 'ছবি', s_sec: 'শাখা', s_roll: 'রোল', s_guard: 'অভিভাবকের নাম', s_extra: 'অন্যান্য তথ্য',
      en_missing: 'ইংরেজি নাম নেই',
      bn_sfx: '(বাংলা)', en_nm: 'ইংরেজি নাম (ইংরেজি সংস্করণে ছাপা হবে)', en_nm_hint: 'ইংরেজিতে লিখুন। ফাঁকা থাকলে সাধারণ নামগুলো নিজে অনুবাদ হবে, না চিনলে বাংলাই ছাপা হবে।',
      sj_name: 'বিষয়ের নাম', sj_full: 'পূর্ণমান', sj_pass: 'পাস নম্বর', sj_opt: 'ঐচ্ছিক বিষয়', sj_exam: 'পরীক্ষা (খালি = সব পরীক্ষা)', sj_order: 'ক্রম', sj_allexams: 'সব পরীক্ষা',
      mk_load: 'লোড করুন', mk_hint: 'নম্বর ফাঁকা রাখলে "অনুপস্থিত" ধরা হবে।', mk_total: 'মোট',
      r_gen: 'রেজাল্ট তৈরি করুন', r_view: 'সংরক্ষিত রেজাল্ট দেখুন', r_save: 'রেজাল্ট সংরক্ষণ', r_print_sel: 'নির্বাচিত প্রিন্ট', r_print_all: 'সব প্রিন্ট', r_pdf_one: 'এই শিক্ষার্থীর PDF', r_pdf_sel: 'নির্বাচিতদের PDF', r_pdf_all: 'পুরো শ্রেণির PDF', r_design: 'ডিজাইন', r_comment: 'মন্তব্য', r_nostu: 'এই শ্রেণিতে কোনো শিক্ষার্থী নেই', r_prog: 'PDF তৈরি হচ্ছে', r_saved: 'রেজাল্ট সংরক্ষিত হয়েছে',
      g_title: 'গ্রেডিং নিয়ম', g_min: 'সর্বনিম্ন %', g_grade: 'গ্রেড', g_point: 'পয়েন্ট', g_reset: 'ডিফল্টে ফেরান', g_note: 'শ্রেণি ও পরীক্ষা অনুযায়ী আলাদা নিয়ম দিতে পারেন। কোনো আবশ্যিক বিষয়ে ফেল করলে GPA ০ ও গ্রেড F হয়।',
      pay_title: 'পেমেন্ট করুন', pay_how: 'নির্ধারিত টাকা নিচের যেকোনো নম্বরে পাঠিয়ে Transaction ID জমা দিন।', pay_plan: 'কত মেয়াদের জন্য', pay_total: 'মোট টাকা', pay_newend: 'নতুন মেয়াদ শেষ', pay_months: 'মাস', pay_year: 'বছর', pay_years: 'বছর', pay_intro: 'প্রারম্ভিক অফার: প্রথম {m} মাস মাত্র ৳{p}! এরপরের মাসগুলো নিয়মিত মূল্যে।', pay_method: 'মাধ্যম', pay_trx: 'Transaction ID', pay_submit: 'জমা দিন', pay_hist: 'পেমেন্ট ইতিহাস', st_pending: 'যাচাই চলছে', st_approved: 'অনুমোদিত', st_rejected: 'বাতিল', pay_ok: 'জমা হয়েছে। অ্যাডমিন যাচাই করবেন।', sub_end: 'মেয়াদ শেষ', sub_left: 'বাকি দিন',
      pw_old: 'বর্তমান পাসওয়ার্ড', pw_new: 'নতুন পাসওয়ার্ড (কমপক্ষে ৮)', tpl_note: 'ডিজাইন বেছে নিলে সেটি আপনার ডিফল্ট হবে। রেজাল্ট তৈরির সময়ও বদলানো যায়।'
    },
    en: {
      m_admit: 'Admit Cards, Routine & Seating Arrangement',
      stk_title: 'Seat stickers', stk_hint: 'One small sticker per student: school logo and name, student name, class, roll and seat number. Print, cut and let teachers glue them on the benches; teachers decide which bench is seat 1, 2 and so on.', stk_12: '12 per page', stk_10: '10 per page', stk_roll: 'Also show class and roll', stk_print: 'Print stickers', stk_pdf: 'Stickers PDF',
      ad_t_card: 'Admit Cards', ad_t_routine: 'Exam Routine', ad_t_seat: 'Seating Arrangement', rt_intro: 'Choose a class, give the date and time of each subject, then save. Subjects without a date are left out of the routine.', rt_nosub: 'This class has no subjects in this exam. Add subjects first.', rt_all_time: 'Same time for all:', rt_apply: 'Apply', rt_bulk_t: 'Set one date for many classes', rt_bulk_sub: 'Subject', rt_bulk_cls: 'Classes sitting this subject on that day', rt_bulk_go: 'Apply to selected classes and save', rt_bulk_pick: 'Give subject, date and at least one class', rt_bulk_done: 'Routine saved for {n} classes.', rt_bulk_none: 'No class has subjects', rt_date: 'Date', rt_from: 'Start', rt_to: 'End', rt_note: 'Special notes (optional)', rt_save: 'Save routine', rt_print1: 'Print this class', rt_print_all: 'Print all classes', rt_pdf1: 'PDF (this class)', rt_pdf_all: 'PDF (all classes)', rt_none: 'No class has dates in its routine', st_intro: 'Pick classes and rooms and seats are allotted automatically. You get one list per room and a summary page.', st_classes: 'Classes taking the exam', st_rooms: 'Rooms and seats', st_room: 'Room', st_seats: 'seats', st_add_room: 'Add room', st_mode: 'Allotment', st_seq: 'Class by class (roll order)', st_mix: 'Mixed — different classes side by side', st_go: 'Allot seats', st_pick: 'Select at least one class', st_short: 'Not enough seats: {s} students, {c} seats, {n} more needed. Add rooms or seats.', st_done: '{s} students seated in {r} rooms.', st_print: 'Print', st_pdf: 'PDF',
 ex_full: 'Full marks for this exam (optional)', ex_full_hint: 'E.g. enter 40 and every subject in this exam is out of 40; pass marks scale proportionally. Leave blank to use each subject\'s own full marks (e.g. 100).', ex_full_tag: 'Full marks', ex_subj: 'Subjects in this exam', ex_subj_hint: 'Ticked subjects will be examined. Untick subjects not held (e.g. a monthly test). Marks entry and results use only ticked subjects; regenerate results after changing.', ad_intro: 'Choose an exam and a design (any of the 100) to create admit cards, an exam routine or a seat plan. Admit cards print two per A4 page.', ad_load: 'Load students', ad_design: 'Design', ad_color: 'Colour', ad_theme: 'School theme colour', ad_photo: 'Show photo', ad_subj: 'Show subjects', ad_guard: 'Show guardian name', ad_rules: 'Instructions (one per line)', ad_reset: 'Default instructions', ad_lang: 'Language', ad_print_sel: 'Print selected', ad_print_all: 'Print all', ad_pdf_sel: 'PDF (selected)', ad_pdf_all: 'PDF (all)', ad_all: 'All', ad_none: 'None', ad_empty: 'No students in this class', ad_pick: 'Select at least one student',
      m_home: 'Dashboard', m_profile: 'School Profile', m_lang: 'Language', m_classes: 'Classes', m_students: 'Students', m_exams: 'Examinations', m_subjects: 'Subjects', m_marks: 'Marks Entry', m_results: 'Generate Results', m_templates: 'Result Sheet Designs', m_grading: 'Grading System', m_sub: 'Subscription & Billing', m_pass: 'Change Password', m_logout: 'Logout',
      welcome: 'Welcome', save: 'Save', add: 'Add', edit: 'Edit', del: 'Delete', cancel: 'Cancel', search: 'Search', all: 'All', cls: 'Class', exam: 'Examination', year: 'Session', name: 'Name', act: 'Actions', sure: 'Are you sure?', none: 'Nothing here', pick: 'Select',
      c_classes: 'Classes', c_students: 'Students', c_exams: 'Exams', c_days: 'Subscription days left',
      sub_active: 'Active', sub_expired: 'Expired', sub_suspended: 'Suspended', sub_none: 'No subscription',
      sub_warn: 'Your subscription is not active. Marks entry and new results are disabled; previously saved results can still be viewed and printed.',
      p_nameBn: 'School name (Bangla)', p_nameEn: 'School name (English)', p_addr: 'Address', p_addrEn: 'Address (English) — printed on English marksheets', p_headEn: 'Head of institution (English)', p_head: 'Head of institution', p_mobile: 'Mobile', p_email: 'Email', p_logo: 'Logo', p_eiin: 'EIIN', p_photo: 'Show student photo box on result sheets', p_photo_note: 'When off, the photo box is removed from result sheets.',
      sh_btn: 'Class-wise Short Result (Notice Board)', sh_title: 'Class-wise Short Result', sh_sort: 'Order', sh_roll: 'By roll', sh_merit: 'By merit position', sh_orient: 'Page orientation', sh_land: 'Landscape', sh_port: 'Portrait', sh_detail: 'Contents', sh_marks: 'With subject-wise marks', sh_summary: 'Total, GPA and result only', sh_date: 'Date of publication (optional)', sh_prev: 'Preview', sh_pages: 'pages', sh_print: 'Print', sh_pdf: 'Download PDF', sh_close: 'Close',
      m_promote: 'Class Promotion (New Academic Year)', pr_intro: 'Move students to the next class by annual-exam merit and give them new rolls. Old-year results, marks and prints stay intact. Results for that exam must be saved first.', pr_from: 'From class', pr_exam: 'Annual exam (merit basis)', pr_year: 'New academic year', pr_load: 'Show list', pr_merit: 'Merit', pr_res: 'Result', pr_pass: 'Pass', pr_fail: 'Fail', pr_nores: 'No result', pr_action: 'Action', pr_up: 'Promote to ', pr_stay: 'Stay in same class', pr_leave: 'Passed out', pr_newroll: 'New roll', pr_oldroll: 'Old roll', pr_auto: 'Assign rolls by merit', pr_apply: 'Confirm & promote', pr_sure: 'This will change the students\' class and roll. Old-year results stay intact. Continue?', pr_done: 'Done', pr_empty: 'No students left to promote in this class.', pr_tip: 'Tip: going from the lowest class upward gives promoted students the first rolls. Top-class pass-outs are kept as "left", not deleted.', cp_btn: 'Copy for new year', cp_title: 'New-year exam (copies subjects)', cp_done: 'Exam and subjects copied',
      m_certs: 'Testimonials & Transfer Certificates', ce_ts: 'Testimonial', ce_tc: 'Transfer Certificate', ce_new_ts: 'New Testimonial', ce_new_tc: 'New Transfer Certificate', ce_intro: 'Issue a testimonial (e.g. after Class 5) or a transfer certificate when a student leaves. Serial numbers are automatic and any certificate can be reprinted from the list.', ce_serial: 'Serial', ce_type: 'Type', ce_date: 'Issue date', ce_view: 'View / Print', ce_class: 'Class', ce_student: 'Student', ce_lang: 'Certificate language', ce_father: 'Father / Guardian', ce_mother: 'Mother', ce_dob: 'Date of birth (e.g. 12/03/2014)', ce_addr: 'Address', ce_conduct: 'Conduct & character', ce_remarks: 'Remarks (optional)', ce_exam: 'Exam whose result to mention', ce_noexam: '— without result —', ce_reason: 'Reason for leaving', ce_leave: 'Date of leaving', ce_to: 'Admitted to (optional)', ce_dues: 'School dues', ce_dues_y: 'All cleared', ce_dues_n: 'Dues pending', ce_markleft: 'Mark student as left (removed from class lists; old results stay intact)', ce_issue: 'Issue', ce_issued: 'Issued', ce_empty: 'No certificate issued yet', ce_nostu: 'No students in this class', ce_print: 'Print', ce_pdf: 'Download PDF', ce_void: 'Void', ce_voided: 'Void', ce_delnote: 'If there is a mistake, void it and issue a new one; voided serials are never reused. To bring back a student marked as left, use the "Left" list on the Students page.', st_active: 'Current', st_left: 'Left school', st_restore: 'Restore',
      lang_title: 'Language', lang_note: 'Only the display language changes; none of your data is modified.',
      s_nameBn: 'Name (Bangla)', s_nameEn: 'Name (English)', s_photo: 'Photo', s_sec: 'Section', s_roll: 'Roll', s_guard: "Guardian's name", s_extra: 'Other info',
      en_missing: 'No English name',
      bn_sfx: '(Bangla)', en_nm: 'English name (printed on the English version)', en_nm_hint: 'Write in English. If blank, common names are translated automatically; otherwise the Bangla name is printed.',
      sj_name: 'Subject name', sj_full: 'Full marks', sj_pass: 'Pass marks', sj_opt: 'Optional subject', sj_exam: 'Exam (blank = all exams)', sj_order: 'Order', sj_allexams: 'All exams',
      mk_load: 'Load', mk_hint: 'Blank marks are treated as absent.', mk_total: 'Total',
      r_gen: 'Generate Results', r_view: 'View Saved Results', r_save: 'Save Results', r_print_sel: 'Print Selected', r_print_all: 'Print All', r_pdf_one: 'PDF (this student)', r_pdf_sel: 'PDF (selected)', r_pdf_all: 'PDF (whole class)', r_design: 'Design', r_comment: 'Remarks', r_nostu: 'No students in this class', r_prog: 'Creating PDF', r_saved: 'Results saved',
      g_title: 'Grading Rules', g_min: 'Min %', g_grade: 'Grade', g_point: 'Point', g_reset: 'Reset to default', g_note: 'You may set different rules per class and exam. Failing any compulsory subject gives GPA 0 and grade F.',
      pay_title: 'Make Payment', pay_how: 'Send the exact amount to any number below, then submit the Transaction ID.', pay_plan: 'Duration', pay_total: 'Total', pay_newend: 'New expiry', pay_months: 'months', pay_year: 'year', pay_years: 'years', pay_intro: 'Launch offer: first {m} months for just BDT {p}! Extra months at regular price.', pay_method: 'Method', pay_trx: 'Transaction ID', pay_submit: 'Submit', pay_hist: 'Payment History', st_pending: 'Pending', st_approved: 'Approved', st_rejected: 'Rejected', pay_ok: 'Submitted. Admin will verify it.', sub_end: 'Expires', sub_left: 'Days left',
      pw_old: 'Current password', pw_new: 'New password (min 8)', tpl_note: 'The chosen design becomes your default. You can still change it while generating.'
    }
  });

  R.addI18n({
    bn: {
      m_online: 'অনলাইনে রেজাল্ট',
      s_gmob: 'অভিভাবকের মোবাইল (এসএমএস-এর জন্য)',
      on_at: 'প্রকাশের সময়', on_at_hint: 'সময় দিলে ওই সময়ের আগে কেউ রেজাল্ট দেখতে পারবে না। সময় না দিয়ে উপরের "প্রকাশ করুন" চাপলে এখনই দেখা যাবে।', on_sched: 'নির্ধারিত', on_save_at: 'এই সময়ে প্রকাশ করুন', on_now: 'এখনই প্রকাশ',
      op_title: 'ঐচ্ছিক সুবিধা: নির্ধারিত সময়ে রেজাল্ট প্রকাশ ও অভিভাবককে এসএমএস', op_intro: 'এটা না করলেও চলবে। উপরের নিয়মেই আপনি রেজাল্ট প্রকাশ করতে ও লিংক নিজে শেয়ার করতে পারবেন।', op_sched: 'রেজাল্ট দেখার সময় নির্ধারণ',
      sm_title: 'অভিভাবককে এসএমএস (ঐচ্ছিক)', sm_style: 'বার্তার ধরন', sm_style_short: 'ছোট — শুধু "রেজাল্ট প্রকাশিত" ও লিংক (১ এসএমএস)', sm_style_mid: 'মাঝারি — স্কুলের নাম, সময় ও লিংক (২ এসএমএস)', sm_style_full: 'বিস্তারিত — স্কুল ও পরীক্ষার নাম, সময় ও লিংক (সাধারণত ৩ এসএমএস)', sm_astyle_short: 'ছোট — পরীক্ষার তারিখ ও এডমিট কার্ডের লিংক (১ এসএমএস)', sm_astyle_mid: 'মাঝারি — স্কুলের নাম, পরীক্ষার তারিখ ও লিংক (২ এসএমএস)', sm_astyle_full: 'বিস্তারিত — স্কুল ও পরীক্ষার নাম, তারিখ ও লিংক (সাধারণত ৩ এসএমএস)', sm_date: 'পরীক্ষার তারিখ (রুটিন থেকে)', sm_nodate: 'রুটিনে তারিখ না থাকায় বার্তায় তারিখ নেই — আগে রুটিন সংরক্ষণ করুন', sm_alt_short: 'ছোট বার্তায়', sm_alt_mid: 'মাঝারি বার্তায়', sm_alt_full: 'বিস্তারিত বার্তায়', sm_intro: 'রেজাল্ট দেখার লিংক (ও সময়) অভিভাবকদের মোবাইলে এসএমএস করতে পারেন। অনুরোধ জমা দিয়ে খরচ পাঠালে অ্যাডমিন অনুমোদন দিলে তালিকার সব নম্বরে এসএমএস যাবে।',
      sm_exam: 'পরীক্ষা', sm_classes: 'কোন কোন শ্রেণির অভিভাবক', sm_prev: 'বার্তা ও খরচ দেখুন', sm_text: 'বার্তা', sm_rec: 'প্রাপক (আলাদা নম্বর)', sm_miss: 'নম্বর নেই এমন শিক্ষার্থী', sm_seg: 'প্রতি বার্তা কত এসএমএস', sm_total: 'মোট খরচ',
      sm_calc: 'জন × এসএমএস × ৳', sm_note: 'বাংলা বার্তায় ৭০ অক্ষরে ১ এসএমএস গণ্য হয়; লম্বা বার্তায় একাধিক এসএমএস লাগে এবং প্রতিটির জন্য মূল্য কাটে। একই নম্বর একবারই ধরা হয়।',
      sm_pay: 'এই টাকা নিচের যেকোনো নম্বরে পাঠিয়ে Transaction ID দিন', sm_submit: 'অনুরোধ পাঠান', sm_sent_ok: 'অনুরোধ জমা হয়েছে। অ্যাডমিন অনুমোদন দিলে এসএমএস যাবে।', sm_hist: 'আপনার এসএমএস অনুরোধ', sm_cancel: 'বাতিল', sm_cancel_ok: 'বাতিল হয়েছে',
      sm_s_pending: 'অনুমোদনের অপেক্ষায়', sm_s_queued: 'পাঠানো হচ্ছে', sm_s_done: 'সম্পন্ন', sm_s_rejected: 'বাতিল (অ্যাডমিন)', sm_s_canceled: 'বাতিল', sm_sent: 'গেছে', sm_failed: 'যায়নি', sm_none: 'এখনো কোনো অনুরোধ নেই', sm_need_online: 'এসএমএস-এ রেজাল্টের লিংক পাঠাতে আগে উপরে "অনলাইনে রেজাল্ট দেখা চালু" করে সংরক্ষণ করুন।', sm_pickcls: 'কমপক্ষে একটি শ্রেণি বাছুন', on_intro: 'অভিভাবক ও শিক্ষার্থী স্কুলের লিংকে (বা এই সাইটের "রেজাল্ট দেখুন" পেজে স্কুল কোড দিয়ে) গিয়ে শ্রেণি ও রোল দিয়ে নিজের রেজাল্ট দেখতে, প্রিন্ট ও PDF করতে পারবেন। আপনি যে পরীক্ষা প্রকাশ করবেন শুধু সেটিই দেখা যাবে।',
      on_enable: 'অনলাইনে রেজাল্ট দেখা চালু', on_verify: 'যাচাই পদ্ধতি', on_v_name: 'শ্রেণি + রোল + শিক্ষার্থীর নাম (নিরাপদ, প্রস্তাবিত)', on_v_roll: 'শুধু শ্রেণি + রোল (সহজ, কিন্তু যে কেউ রোল ঘুরিয়ে অন্যের ফল দেখতে পারবে)',
      on_code: 'আপনার স্কুল কোড', ao_open: 'এডমিট কার্ডের পাতা খুলে দেখুন', ad_save: 'তৈরি করে সংরক্ষণ (অনলাইনে দেখাবে)', ad_saved: 'এডমিট কার্ড সংরক্ষিত হয়েছে', ad_saved_at: 'সর্বশেষ সংরক্ষণ', ad_saved_n: 'জন', ad_saved_none: 'এই শ্রেণির এডমিট কার্ড এখনো সংরক্ষণ করা হয়নি — অনলাইনে দেখাতে সংরক্ষণ করুন', ad_save_off: 'অভিভাবক দেখতে পাবেন না: "অনলাইনে রেজাল্ট" পাতায় এই পরীক্ষার এডমিট কার্ড চালু করুন', ad_save_hint: 'সংরক্ষণ করলে এই মুহূর্তের শিক্ষার্থী-তালিকা, বিষয় ও নির্দেশনা অনলাইনে দেখাবে। পরে শিক্ষার্থী বদলালে আবার সংরক্ষণ করুন।', ao_on: 'এডমিট কার্ড অনলাইনে চালু করুন', ao_off: 'এডমিট কার্ড বন্ধ করুন', ao_badge: 'এডমিট কার্ড অনলাইনে', ao_link: 'এডমিট কার্ডের লিংক (অভিভাবককে দিন)', ao_hint: 'চালু করলে অভিভাবক স্কুল কোড, শ্রেণি ও রোল দিয়ে নিজের এডমিট কার্ড দেখে প্রিন্ট বা PDF করতে পারবেন। শুধু পরীক্ষার আগের কয়েকদিন চালু রাখাই ভালো।', sm_type: 'কী জানাবেন', sm_type_result: 'রেজাল্ট প্রকাশের খবর', sm_type_admit: 'এডমিট কার্ড ডাউনলোডের লিংক', on_link: 'রেজাল্ট দেখার লিংক', on_hint: 'এই লিংক অভিভাবকদের নোটিশ, মেসেজ বা গ্রুপে জানিয়ে দিন। অভিভাবক এই সাইটেই রেজাল্ট দেখবেন।', on_copy: 'কপি', on_copied: 'কপি হয়েছে', on_open: 'খুলে দেখুন',
      on_exams: 'কোন পরীক্ষার ফল অনলাইনে প্রকাশ হবে', on_pub: 'প্রকাশিত', on_unpub: 'প্রকাশ করুন', on_hide: 'প্রকাশ বন্ধ', on_none: 'এখনো কোনো পরীক্ষা নেই।',
      on_note: 'শুধু "ফলাফল সংরক্ষণ" করা শিক্ষার্থীর রেজাল্ট দেখা যায়। সাবস্ক্রিপশন সক্রিয় না থাকলে অনলাইন রেজাল্ট বন্ধ থাকে। একই শ্রেণিতে একই রোলের একাধিক শিক্ষার্থী থাকলে (যেমন আলাদা শাখায়) সেই রোলের রেজাল্ট দেখানো হয় না, তাই রোল অনন্য রাখুন।',
      on_saved: 'সংরক্ষিত', on_off: 'বন্ধ আছে। চালু করলে একটি স্কুল কোড ও লিংক তৈরি হবে।'
    },
    en: {
      m_online: 'Online result',
      s_gmob: "Guardian's mobile (for SMS)",
      on_at: 'Publish time', on_at_hint: 'With a time, nobody can view the result before it. Using Publish above without a time makes it visible now.', on_sched: 'Scheduled', on_save_at: 'Publish at this time', on_now: 'Publish now',
      op_title: 'Optional: scheduled result publishing and SMS to guardians', op_intro: 'You can skip this. You can still publish above and share the link yourself.', op_sched: 'Set the time results become visible',
      sm_title: 'SMS to guardians (optional)', sm_style: 'Message type', sm_style_short: 'Short — only "result published" and the link (1 SMS)', sm_style_mid: 'Medium — school name, time and link (2 SMS)', sm_style_full: 'Detailed — school and exam name, time and link (usually 3 SMS)', sm_astyle_short: 'Short — exam date and the admit card link (1 SMS)', sm_astyle_mid: 'Medium — school name, exam date and link (2 SMS)', sm_astyle_full: 'Detailed — school and exam name, date and link (usually 3 SMS)', sm_date: 'Exam date (from routine)', sm_nodate: 'No date in the routine, so the message has no date — save the routine first', sm_alt_short: 'Short message', sm_alt_mid: 'Medium message', sm_alt_full: 'Detailed message', sm_intro: 'You can SMS the result link (and time) to guardians. Submit a request and pay the cost; after admin approval the SMS goes to every number in the list.',
      sm_exam: 'Exam', sm_classes: 'Classes whose guardians get the SMS', sm_prev: 'Preview message and cost', sm_text: 'Message', sm_rec: 'Recipients (unique numbers)', sm_miss: 'Students without a number', sm_seg: 'SMS per message', sm_total: 'Total cost',
      sm_calc: 'people × এসএমএস × ৳', sm_note: 'A Bangla message counts 1 SMS per 70 characters; longer messages use several SMS and each one is charged. A repeated number is counted once.',
      sm_pay: 'Send this amount to any number below, then enter the Transaction ID', sm_submit: 'Send request', sm_sent_ok: 'Request submitted. SMS will go out after admin approval.', sm_hist: 'Your SMS requests', sm_cancel: 'Cancel', sm_cancel_ok: 'Cancelled',
      sm_s_pending: 'Awaiting approval', sm_s_queued: 'Sending', sm_s_done: 'Done', sm_s_rejected: 'Rejected', sm_s_canceled: 'Cancelled', sm_sent: 'sent', sm_failed: 'failed', sm_none: 'No requests yet', sm_need_online: 'To send the result link, first turn on "Enable viewing results online" above and save.', sm_pickcls: 'Pick at least one class', on_intro: 'Parents and students can open your school link (or enter your school code on the "View Result" page), enter class and roll, then view, print or download their result. Only the exams you publish are visible.',
      on_enable: 'Enable viewing results online', on_verify: 'Verification', on_v_name: 'Class + roll + student name (safer, recommended)', on_v_roll: 'Class + roll only (simple, but anyone can try other rolls)',
      on_code: 'Your school code', ao_open: 'Open the admit card page', ad_save: 'Generate and save (shows online)', ad_saved: 'Admit cards saved', ad_saved_at: 'Last saved', ad_saved_n: 'students', ad_saved_none: 'Not saved yet for this class — save it to show it online', ad_save_off: 'Guardians cannot see it: turn on admit cards for this exam on the Online Result page', ad_save_hint: 'Saving keeps the current student list, subjects and instructions for the online page. Save again after students change.', ao_on: 'Turn admit cards online', ao_off: 'Turn admit cards off', ao_badge: 'Admit card online', ao_link: 'Admit card link (share with guardians)', ao_hint: 'When on, a guardian can view, print or save their child\'s admit card with the school code, class and roll. Keep it on only for the days before the exam.', sm_type: 'What to announce', sm_type_result: 'Result is published', sm_type_admit: 'Admit card download link', on_link: 'Result link', on_hint: 'Share this link with parents by notice, message or group. Parents view the result on this site.', on_copy: 'Copy', on_copied: 'Copied', on_open: 'Open',
      on_exams: 'Which exams are published online', on_pub: 'Published', on_unpub: 'Publish', on_hide: 'Unpublish', on_none: 'No exams yet.',
      on_note: 'Only students whose results are saved can be viewed. Online results are off while the subscription is inactive. If two students in a class share a roll (e.g. different sections), that roll will not show a result, so keep rolls unique.',
      on_saved: 'Saved', on_off: 'Currently off. Turning it on creates a school code and link.'
    }
  });
  var t = function (k) { return R.t(k); };

  var B = null, cur = 'home', root = null;
  var MENU = ['home', 'profile', 'lang', 'classes', 'students', 'exams', 'subjects', 'marks', 'results', 'promote', 'certs', 'admit', 'online', 'templates', 'grading', 'sub', 'pass'];

  function start(el, section) {
    root = el;
    if (!R.token(false)) { location.href = R.link('login'); return; }
    TL.loadFonts();
    R.api('bootstrap', {}, 'school').then(function (b) {
      B = b; R.lang = b.school.lang === 'en' ? 'en' : 'bn';
      var h = (location.hash || '').replace('#/', '');
      layout(b.mustChange ? 'pass' : (MENU.indexOf(h) >= 0 ? h : section));
    }, function (e) { R.toast(R.errMsg(e), 'no'); });
  }
  R.pages.dashboard = function (el) { start(el, 'home'); };
  R.pages.generator = function (el) { start(el, 'results'); };

  function reload(then) {
    return R.api('bootstrap', {}, 'school').then(function (b) { B = b; R.lang = b.school.lang === 'en' ? 'en' : 'bn'; if (then) then(); });
  }

  function layout(sec) {
    root.innerHTML = '<div class="topbar"><button id="mb">☰</button><b>' + esc(schoolName()) + '</b></div><div class="dash"><aside class="side" id="side"></aside><main class="main" id="sec"></main></div>';
    $('#mb', root).onclick = function () { $('#side', root).classList.toggle('open'); };
    menu(); go(sec);
  }
  function schoolName() { return R.lang === 'en' ? (B.school.nameEn || B.school.nameBn) : (B.school.nameBn || B.school.nameEn); }
  function menu() {
    $('#side', root).innerHTML = '<div class="sn">' + (B.school.logo ? '<img src="' + esc(B.school.logo) + '" alt="">' : '📄') + '<span>' + esc(schoolName()) + '</span></div>' +
      MENU.map(function (m) { return '<a data-s="' + m + '" class="' + (m === cur ? 'on' : '') + '">' + t('m_' + m) + '</a>'; }).join('') +
      '<a data-s="logout">' + t('m_logout') + '</a><a href="' + R.link('home') + '" style="margin-top:10px;font-size:13px">← ' + (R.lang === 'en' ? 'Back to website' : 'ওয়েবসাইটে ফিরুন') + '</a>';
    $$('#side a[data-s]', root).forEach(function (a) {
      a.onclick = function () {
        var s = a.getAttribute('data-s');
        if (s === 'logout') return logout();
        $('#side', root).classList.remove('open'); go(s);
      };
    });
  }
  function logout() {
    R.api('logout', {}, 'school', true).finally(function () { R.setToken(''); location.href = R.link('login'); });
  }
  function go(s) {
    cur = s; try { history.replaceState(null, '', '#/' + s); } catch (e) { /* ignore */ }
    $$('#side a[data-s]', root).forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-s') === s); });
    var box = $('#sec', root);
    var warn = (s !== 'sub' && B.sub.status !== 'active') ? '<div class="alert">' + t('sub_warn') + ' <a data-go="sub" style="cursor:pointer;font-weight:700">' + t('m_sub') + '</a></div>' : '';
    box.innerHTML = '<h2>' + t('m_' + s) + '</h2>' + warn + '<div id="body"></div>';
    var g = $('[data-go]', box); if (g) g.onclick = function () { go('sub'); };
    (SEC[s] || SEC.home)($('#body', box));
    window.scrollTo(0, 0);
  }

  /* ---------- হেল্পার ---------- */
  function opts(list, sel, blank) {
    return (blank !== undefined ? '<option value="">' + esc(blank) + '</option>' : '') + list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === sel ? ' selected' : '') + '>' + esc(x.name + (x.year ? ' (' + x.year + ')' : '')) + '</option>'; }).join('');
  }
  function fld(label, inner, full) { return '<div class="fld' + (full ? ' full' : '') + '"><label>' + label + '</label>' + inner + '</div>'; }
  function ask(title, html, cb, big) {
    var m = R.modal('<h3>' + title + '</h3><form class="form cols" id="mf">' + html + '<div class="fld full row"><button class="btn">' + t('save') + '</button><button type="button" class="btn sec" data-close>' + t('cancel') + '</button></div></form>', big);
    R.bindImagePickers(m.el);
    $('#mf', m.el).onsubmit = function (ev) {
      ev.preventDefault();
      var d = R.formData(ev.target); $$('input[type=checkbox]', ev.target).forEach(function (c) { d[c.name] = c.checked; });
      cb(d).then(function () { m.close(); }, function () { });
    };
    return m;
  }
  function badge(st) { var m = { active: 'ok', expired: 'no', suspended: 'wait', none: '' }; return '<span class="badge ' + (m[st] || '') + '">' + t('sub_' + st) + '</span>'; }
  function table(head, body) { return '<div class="tblw"><table class="dt"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (body || '<tr><td colspan="' + head.length + '">' + t('none') + '</td></tr>') + '</tbody></table></div>'; }
  function year() { return String(new Date().getFullYear()); }
  /** ইংরেজি সংস্করণে বাংলা থেকে যাবে কিনা: নাম ছাড়া/না-চেনা হলে ছোট ট্যাগ */
  function enWarn(o) { return /[\u0980-\u09FF]/.test(TL.enOf(o.nameEn, o.name)) ? ' <span class="badge wait" title="' + esc(t('en_nm_hint')) + '">' + t('en_missing') + '</span>' : ''; }
  function clsName(id) { var c = B.classes.filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; }
  function examName(id) { var c = B.exams.filter(function (x) { return x.id === id; })[0]; return c ? c.name + ' (' + c.year + ')' : (id ? '?' : t('sj_allexams')); }
  function needSetup(box, what) { box.innerHTML = '<div class="alert">' + what + '</div>'; }

  var SEC = {};


  /* ---------- অনলাইনে রেজাল্ট ---------- */
  SEC.online = function (box) {
    var sc = B.school, base = location.origin + R.link('result') + '?s=' + sc.pubCode;
    var link = base;
    function copyBox(label, val, id) {
      return fld(label, '<div class="row" style="flex-wrap:nowrap"><input id="' + id + '" readonly value="' + esc(val) + '" style="flex:1;min-width:0"><button type="button" class="btn sm sec" data-cp="' + id + '">' + t('on_copy') + '</button></div>', true);
    }
    box.innerHTML = '<div class="card"><p style="margin-top:0">' + t('on_intro') + '</p>' +
      '<div class="form cols">' +
      fld('', '<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="oe"' + (sc.online ? ' checked' : '') + '> ' + t('on_enable') + '</label>', true) +
      '<div class="fld full row"><button class="btn" id="os">' + t('save') + '</button></div></div>' +
      (sc.online && sc.pubCode ? '<hr style="border:0;border-top:1px solid var(--bd);margin:16px 0"><div class="form cols">' +
        fld(t('on_code'), '<input readonly value="' + esc(sc.pubCode) + '" style="font-weight:800;letter-spacing:2px;max-width:200px">') +
        copyBox(t('on_link'), link, 'ol') + '<div class="fld full"><small>' + t('on_hint') + '</small></div>' +
        '<div class="fld full"><a class="btn sm ghost" target="_blank" rel="noopener" href="' + esc(link) + '">' + t('on_open') + ' ↗</a></div>' +
        copyBox(t('ao_link'), location.origin + R.link('admit') + '?s=' + sc.pubCode, 'oa') + '<div class="fld full"><small>' + t('ao_hint') + '</small></div>' +
        '<div class="fld full"><a class="btn sm ghost" target="_blank" rel="noopener" href="' + esc(location.origin + R.link('admit') + '?s=' + sc.pubCode) + '">' + t('ao_open') + ' ↗</a></div></div>' : '<p class="muted" style="color:#6b7280;margin-bottom:0">' + t('on_off') + '</p>') +
      '</div>' +
      '<div class="card" style="margin-top:16px"><h3 style="margin-top:0">' + t('on_exams') + '</h3>' +
      table([t('m_exams'), ''], B.exams.map(function (e) {
        var sch = e.pub && e.pubAt && e.pubAt > nowDhaka();
        return '<tr><td>' + esc(e.name + ' (' + e.year + ')') + (e.admitOn ? ' <span class="badge ok">' + t('ao_badge') + '</span>' : '') + (e.pub ? (sch ? ' <span class="badge wait">' + t('on_sched') + ': ' + esc(fmtAt(e.pubAt)) + '</span>' : ' <span class="badge ok">' + t('on_pub') + '</span>') : '') + '</td><td style="white-space:nowrap"><button class="btn sm ' + (e.pub && !sch ? 'sec' : '') + '" data-p="' + esc(e.id) + '" data-v="' + (e.pub && !sch ? '0' : '1') + '">' + (e.pub && !sch ? t('on_hide') : (sch ? t('on_now') : t('on_unpub'))) + '</button>' + (sch ? ' <button class="btn sm sec" data-p="' + esc(e.id) + '" data-v="0">' + t('on_hide') + '</button>' : '') + ' <button class="btn sm ' + (e.admitOn ? 'sec' : 'ghost') + '" data-ad="' + esc(e.id) + '" data-v="' + (e.admitOn ? '0' : '1') + '">' + (e.admitOn ? t('ao_off') : t('ao_on')) + '</button></td></tr>';
      }).join('')) + '<p style="color:#6b7280;font-size:14px">' + t('on_note') + '</p></div>' +
      '<div id="smsbox"></div>';
    $('#os', box).onclick = function () {
      R.run(R.api('setOnline', { enabled: $('#oe', box).checked, verify: 'roll' }, 'school'), t('on_saved')).then(function () { reload(function () { SEC.online(box); }); });
    };
    $$('[data-cp]', box).forEach(function (b) {
      b.onclick = function () {
        var inp = $('#' + b.getAttribute('data-cp'), box); inp.select();
        try { (navigator.clipboard ? navigator.clipboard.writeText(inp.value) : Promise.reject()).catch(function () { document.execCommand('copy'); }); } catch (e) { try { document.execCommand('copy'); } catch (e2) { /* ignore */ } }
        R.toast(t('on_copied'), 'ok');
      };
    });
    $$('[data-p]', box).forEach(function (b) {
      b.onclick = function () {
        R.run(R.api('setExamPub', { examId: b.getAttribute('data-p'), pub: b.getAttribute('data-v') === '1' }, 'school'), t('on_saved')).then(function () { reload(function () { SEC.online(box); }); });
      };
    });
    $$('[data-ad]', box).forEach(function (b) {
      b.onclick = function () {
        R.run(R.api('setAdmitOnline', { examId: b.getAttribute('data-ad'), on: b.getAttribute('data-v') === '1' }, 'school'), t('on_saved')).then(function () { reload(function () { SEC.online(box); }); });
      };
    });
    smsCard($('#smsbox', box));
  };
  function nowDhaka() { return new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 16).replace('T', ' '); }
  function fmtAt(s) { var m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(s || ''); return m ? TL.N(m[3] + '/' + m[2] + '/' + m[1] + ' ' + m[4] + ':' + m[5], R.lang) : ''; }

  /* ---------- ঐচ্ছিক: নির্ধারিত সময়ে প্রকাশ + অভিভাবককে SMS (পুরনো অংশের নিচে আলাদা) ---------- */
  function smsCard(el) {
    var sc = B.school;
    var stMap = { pending: ['wait', 'sm_s_pending'], queued: ['wait', 'sm_s_queued'], done: ['ok', 'sm_s_done'], rejected: ['no', 'sm_s_rejected'], canceled: ['', 'sm_s_canceled'] };
    Promise.all([R.api('smsList', {}, 'school'), R.api('publicInfo', {}, null, true)]).then(function (r) {
      var list = r[0], info = r[1], last = null;
      var head = '<div class="card" style="margin-top:16px;border-style:dashed"><h3 style="margin-top:0">' + t('op_title') + '</h3><p style="margin-top:0;color:#6b7280">' + t('op_intro') + '</p>';
      var sched = '<h4 style="margin:14px 0 6px">' + t('op_sched') + '</h4>' + table([t('m_exams'), t('on_at'), ''], B.exams.map(function (e) {
        return '<tr><td>' + esc(e.name + ' (' + e.year + ')') + '</td><td><input type="datetime-local" data-at="' + esc(e.id) + '" value="' + esc((e.pubAt || '').replace(' ', 'T')) + '" style="max-width:220px"></td>' +
          '<td><button class="btn sm" data-sa="' + esc(e.id) + '">' + t('on_save_at') + '</button></td></tr>';
      }).join('')) + '<p style="color:#6b7280;font-size:14px;margin-top:6px">' + t('on_at_hint') + '</p>';
      var smsH = '<h4 style="margin:18px 0 6px">' + t('sm_title') + '</h4><p style="margin-top:0">' + t('sm_intro') + '</p>';
      var form = !B.exams.length || !B.classes.length ? '<p class="muted" style="color:#6b7280">' + t('none') + '</p>' :
        '<form class="form cols" id="sf">' +
        fld(t('sm_exam'), '<select name="examId">' + B.exams.map(function (e) { return '<option value="' + esc(e.id) + '">' + esc(e.name + ' (' + e.year + ')') + '</option>'; }).join('') + '</select>') +
        fld(t('sm_classes'), B.classes.map(function (c) { return '<label style="display:inline-flex;gap:6px;align-items:center;margin-right:14px"><input type="checkbox" name="cls" value="' + esc(c.id) + '"> ' + esc(c.name) + '</label>'; }).join(''), true) +
        fld(t('sm_type'), ['result', 'admit'].map(function (k) { return '<label style="display:inline-flex;gap:6px;align-items:center;margin-right:16px"><input type="radio" name="stype" value="' + k + '"' + (k === 'result' ? ' checked' : '') + '> ' + t('sm_type_' + k) + '</label>'; }).join(''), true) +
        '<div id="stw" style="display:contents">' + fld(t('sm_style'), ['short', 'mid', 'full'].map(function (k) { return '<label style="display:flex;gap:6px;align-items:flex-start;margin:4px 0"><input type="radio" name="style" value="' + k + '"' + (k === 'mid' ? ' checked' : '') + '> <span data-sk="' + k + '">' + t('sm_style_' + k) + '</span></label>'; }).join(''), true) + '</div>' +
        '<div class="fld full"><button type="button" class="btn sec" id="sp">' + t('sm_prev') + '</button></div></form>' +
        (sc.online ? '' : '<div class="alert" style="margin-top:8px">' + t('sm_need_online') + '</div>') +
        '<div id="spv"></div>';
      var hist = '<h4 style="margin:18px 0 6px">' + t('sm_hist') + '</h4>' + table([t('year'), t('sm_exam'), t('sm_rec'), '৳', ''], list.requests.map(function (q) {
        var s = stMap[q.status] || ['', 'sm_s_pending'];
        return '<tr><td>' + R.fmtDate(q.at) + '</td><td>' + esc(q.examName) + '</td><td>' + TL.N(q.recipients, R.lang) + '</td><td>' + TL.N(q.amount, R.lang) + '</td><td><span class="badge ' + s[0] + '">' + t(s[1]) + '</span>' +
          (q.status === 'queued' || q.status === 'done' ? ' <small>' + t('sm_sent') + ': ' + TL.N(q.sent, R.lang) + (q.failed ? ', ' + t('sm_failed') + ': ' + TL.N(q.failed, R.lang) : '') + '</small>' : '') + (q.note ? ' <small>' + esc(q.note) + '</small>' : '') +
          (q.status === 'pending' ? ' <button class="btn sm sec" data-sc="' + esc(q.id) + '">' + t('sm_cancel') + '</button>' : '') + '</td></tr>';
      }).join('') || ('<tr><td colspan="5">' + t('sm_none') + '</td></tr>'));
      el.innerHTML = head + sched + smsH + form + hist + '</div>';
      $$('[data-sa]', el).forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-sa'), at = $('[data-at="' + id + '"]', el);
          if (!at || !at.value) { R.toast(t('on_at'), 'no'); return; }
          R.run(R.api('setExamPub', { examId: id, pub: true, at: at.value }, 'school'), t('on_saved')).then(function () { reload(function () { SEC.online($('#sec', root) || el.parentNode); }); });
        };
      });
      $$('[data-sc]', el).forEach(function (b) { b.onclick = function () { R.run(R.api('smsCancel', { id: b.getAttribute('data-sc') }, 'school'), t('sm_cancel_ok')).then(function () { smsCard(el); }); }; });
      var sf = $('#sf', el); if (!sf) return;
      function params() { var cl = []; $$('input[name=cls]:checked', sf).forEach(function (x) { cl.push(x.value); }); var st = $('input[name=style]:checked', sf), ty = $('input[name=stype]:checked', sf); return { examId: sf.examId.value, classIds: cl, style: st ? st.value : 'mid', type: ty ? ty.value : 'result' }; }
      function stw() { var ty = $('input[name=stype]:checked', sf), ad = ty && ty.value === 'admit'; $$('[data-sk]', sf).forEach(function (x) { x.textContent = t((ad ? 'sm_astyle_' : 'sm_style_') + x.getAttribute('data-sk')); }); }
      $$('input[name=stype]', sf).forEach(function (x) { x.addEventListener('change', stw); });
      $$('select,input', sf).forEach(function (x) { x.addEventListener('change', function () { $('#spv', el).innerHTML = ''; last = null; }); });
      $('#sp', el).onclick = function () {
        var p = params(); if (!p.classIds.length) { R.toast(t('sm_pickcls'), 'no'); return; }
        R.run(R.api('smsPreview', p, 'school')).then(function (v) {
          last = p;
          $('#spv', el).innerHTML = '<div class="card" style="background:#f8fafc;margin-top:12px">' +
            '<p style="margin:0 0 6px"><b>' + t('sm_text') + ':</b></p><div style="white-space:pre-wrap;word-break:break-word;background:#fff;border:1px solid var(--bd);border-radius:8px;padding:10px">' + esc(v.text) + '</div>' +
            '<p style="margin:10px 0 0">' + t('sm_rec') + ': <b>' + TL.N(v.recipients, R.lang) + '</b>' + (v.missing ? ' — ' + t('sm_miss') + ': <b>' + TL.N(v.missing, R.lang) + '</b>' : '') + '</p>' +
            (v.type === 'admit' ? '<p style="margin:4px 0">' + (v.date ? t('sm_date') + ': <b>' + esc(R.fmtDate(v.date)) + '</b>' : '<span style="color:#b45309">' + t('sm_nodate') + '</span>') + '</p>' : '') + '<p style="margin:4px 0">' + t('sm_seg') + ': <b>' + TL.N(v.segments, R.lang) + '</b></p>' +
            '<p style="margin:4px 0;font-size:22px;font-weight:800;color:var(--c1)">' + t('sm_total') + ': ৳' + TL.N(v.amount, R.lang) + ' <small style="font-size:13px;font-weight:400;color:#6b7280">(' + TL.N(v.recipients, R.lang) + ' × ' + TL.N(v.segments, R.lang) + ' × ৳' + TL.N(v.rate, R.lang) + ')</small></p>' +
            (v.alts || []).map(function (a) { return '<p style="margin:2px 0;color:#374151">' + t('sm_alt_' + a.style) + ': ' + TL.N(a.segments, R.lang) + ' এসএমএস, ৳' + TL.N(a.amount, R.lang) + '</p>'; }).join('') +
            '<small style="color:#6b7280">' + t('sm_note') + '</small>' +
            '<form class="form cols" id="sy" style="margin-top:12px"><div class="fld full"><p style="margin:0">' + t('sm_pay') + '</p><ul style="margin:6px 0">' +
            [['bkash', 'বিকাশ / bKash'], ['nagad', 'নগদ / Nagad'], ['rocket', 'রকেট / Rocket']].map(function (m) { return '<li>' + m[1] + ': <b>' + esc(info.pay[m[0]] || '—') + '</b></li>'; }).join('') + '</ul></div>' +
            fld(t('pay_method'), '<select name="method"><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="rocket">Rocket</option></select>') +
            fld(t('pay_trx'), '<input name="trxId" required minlength="6" maxlength="20" style="text-transform:uppercase">') +
            '<div class="fld full"><button class="btn">' + t('sm_submit') + '</button></div></form></div>';
          $('#sy', el).onsubmit = function (ev) {
            ev.preventDefault(); if (!last) return;
            var q = R.formData(ev.target); q.examId = last.examId; q.classIds = last.classIds; q.style = last.style;
            R.run(R.api('smsRequest', q, 'school'), t('sm_sent_ok')).then(function () { smsCard(el); });
          };
        });
      };
    });
  }

  /* ---------- হোম ---------- */
  SEC.home = function (box) {
    box.innerHTML = '<p style="font-size:18px">' + t('welcome') + ', <b>' + esc(schoolName()) + '</b></p><div class="grid g4">' +
      [[B.classes.length, 'c_classes'], [B.studentCount, 'c_students'], [B.exams.length, 'c_exams'], [B.sub.daysLeft, 'c_days']].map(function (c) { return '<div class="card stat"><b>' + TL.N(c[0], R.lang) + '</b><span>' + t(c[1]) + '</span></div>'; }).join('') +
      '</div><div class="card" style="margin-top:16px"><p>' + t('m_sub') + ': ' + badge(B.sub.status) + (B.sub.endDate ? ' — ' + t('sub_end') + ': ' + R.fmtDate(B.sub.endDate) : '') + '</p>' +
      '<div class="row">' + ['classes', 'students', 'exams', 'subjects', 'marks', 'results'].map(function (m, i) { return '<button class="btn sm ' + (i < 5 ? 'sec' : '') + '" data-q="' + m + '">' + (i + 1) + '. ' + t('m_' + m) + '</button>'; }).join('') + '</div></div>';
    $$('[data-q]', box).forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-q')); }; });
  };

  /* ---------- প্রোফাইল ---------- */
  SEC.profile = function (box) {
    var s = B.school;
    box.innerHTML = '<form class="form cols card" id="f">' +
      fld(t('p_nameBn'), '<input name="nameBn" required value="' + esc(s.nameBn) + '">') + fld(t('p_nameEn'), '<input name="nameEn" required value="' + esc(s.nameEn) + '">') +
      fld(t('p_addr'), '<input name="address" required value="' + esc(s.address) + '">', true) +
      fld(t('p_addrEn'), '<input name="addressEn" maxlength="300" value="' + esc(s.addressEn || '') + '">', true) +
      fld(t('p_head'), '<input name="head" required value="' + esc(s.head) + '">') + fld(t('p_headEn'), '<input name="headEn" maxlength="100" value="' + esc(s.headEn || '') + '">') + fld(t('p_mobile'), '<input name="mobile" required value="' + esc(s.mobile) + '">') +
      fld(t('p_email'), '<input name="email" type="email" value="' + esc(s.email) + '">') + fld(t('p_eiin'), '<input value="' + esc(s.eiin) + '" disabled>') +
      fld(t('p_logo'), '<input type="file" accept="image/*" data-img="logo" data-max="240"><input type="hidden" name="logo" value="' + esc(s.logo) + '"><img class="imgprev" data-prev="logo" src="' + esc(s.logo) + '" style="' + (s.logo ? '' : 'display:none') + '">', true) +
      '<div class="fld full"><button class="btn">' + t('save') + '</button></div></form>' +
      '<div class="card" style="margin-top:14px"><label style="font-weight:600"><input type="checkbox" id="ph" style="width:auto" ' + (s.showPhoto ? 'checked' : '') + '> ' + t('p_photo') + '</label><p style="color:#64748b;margin:6px 0 0">' + t('p_photo_note') + '</p></div>';
    R.bindImagePickers(box);
    $('#ph', box).onchange = function () {
      var on = this.checked;
      R.run(R.api('setPhoto', { show: on }, 'school'), t('ok_saved')).then(function () { B.school.showPhoto = on; });
    };
    $('#f', box).onsubmit = function (ev) {
      ev.preventDefault();
      R.run(R.api('updateProfile', R.formData(ev.target), 'school'), t('ok_saved')).then(function () { return reload(function () { menu(); }); });
    };
  };

  /* ---------- ভাষা ---------- */
  SEC.lang = function (box) {
    box.innerHTML = '<div class="card"><p>' + t('lang_note') + '</p><form id="f" class="form"><label><input type="radio" name="lang" value="bn" ' + (R.lang === 'bn' ? 'checked' : '') + '> বাংলা (Bangla)</label><label><input type="radio" name="lang" value="en" ' + (R.lang === 'en' ? 'checked' : '') + '> English</label><button class="btn" style="width:160px">' + t('save') + '</button></form></div>';
    $('#f', box).onsubmit = function (ev) {
      ev.preventDefault();
      var v = R.formData(ev.target).lang;
      R.run(R.api('setLang', { lang: v }, 'school')).then(function () { return reload(function () { menu(); go('lang'); R.toast(t('ok_saved'), 'ok'); }); });
    };
  };

  /* ---------- শ্রেণি ---------- */
  SEC.classes = function (box) {
    function draw() {
      box.innerHTML = '<p><button class="btn" id="add">+ ' + t('add') + '</button></p>' + table([t('name'), t('sj_order'), t('act')], B.classes.map(function (c) {
        return '<tr><td>' + esc(c.name) + enWarn(c) + '</td><td>' + TL.N(c.order, R.lang) + '</td><td class="row"><button class="btn sm sec" data-e="' + c.id + '">' + t('edit') + '</button><button class="btn sm no" data-d="' + c.id + '">' + t('del') + '</button></td></tr>';
      }).join(''));
      $('#add', box).onclick = function () { form(null); };
      $$('[data-e]', box).forEach(function (b) { b.onclick = function () { form(B.classes.filter(function (c) { return c.id === b.getAttribute('data-e'); })[0]); }; });
      $$('[data-d]', box).forEach(function (b) { b.onclick = function () { R.confirm(t('sure')).then(function (y) { if (y) R.run(R.api('deleteClass', { id: b.getAttribute('data-d') }, 'school'), t('ok_saved')).then(function () { return reload(draw); }); }); }; });
    }
    function form(c) {
      ask(t('m_classes'), fld(t('name') + ' ' + t('bn_sfx'), '<input name="name" required value="' + esc(c ? c.name : '') + '">') + fld(t('en_nm'), '<input name="nameEn" placeholder="Play / Nursery / One / Six" value="' + esc(c ? c.nameEn || '' : '') + '"><small style="color:#6b7280">' + t('en_nm_hint') + '</small>') + fld(t('sj_order'), '<input name="order" type="number" min="1" value="' + (c ? c.order : B.classes.length + 1) + '">'), function (d) {
        d.id = c ? c.id : ''; return R.run(R.api('saveClass', d, 'school'), t('ok_saved')).then(function () { return reload(draw); });
      });
    }
    draw();
  };

  /* ---------- শিক্ষার্থী ---------- */
  SEC.students = function (box) {
    if (!B.classes.length) return needSetup(box, t('m_classes') + ' →');
    var list = [];
    box.innerHTML = '<div class="row" style="margin-bottom:12px"><select id="fc" class="fld">' + opts(B.classes, '', t('all')) + '</select><select id="fl"><option value="">' + t('st_active') + '</option><option value="1">' + t('st_left') + '</option></select><input id="q" placeholder="' + t('search') + '"><button class="btn" id="add">+ ' + t('add') + '</button></div><div id="tb"></div>';
    $$('#fc,#fl,#q', box).forEach(function (x) { x.style.cssText = 'padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit'; });
    function load() {
      R.api('listStudents', { classId: $('#fc', box).value, q: $('#q', box).value, left: !!$('#fl', box).value }, 'school').then(function (l) { list = l; draw(); });
    }
    function draw() {
      $('#tb', box).innerHTML = table(['', t('name'), t('cls'), t('s_sec'), t('s_roll'), t('year'), t('act')], list.map(function (s) {
        return '<tr><td>' + (s.photo ? '<img class="imgprev" style="margin:0;width:40px;height:48px" src="' + esc(s.photo) + '">' : '') + '</td><td>' + esc(R.lang === 'en' ? s.nameEn : s.nameBn) + '</td><td>' + esc(clsName(s.classId)) + '</td><td>' + esc(s.section) + '</td><td>' + TL.N(s.roll, R.lang) + '</td><td>' + TL.N(s.year, R.lang) + '</td><td class="row"><button class="btn sm sec" data-e="' + s.id + '">' + t('edit') + '</button><button class="btn sm no" data-d="' + s.id + '">' + t('del') + '</button></td></tr>';
      }).join(''));
      if ($('#fl', box).value) $$('#tb tbody tr', box).forEach(function (tr, i) {
        var td = tr.lastElementChild, id = list[i] && list[i].id; if (!id) return;
        var rb = document.createElement('button'); rb.className = 'btn sm ok'; rb.textContent = t('st_restore');
        rb.onclick = function () { R.run(R.api('restoreStudent', { id: id }, 'school'), t('ok_saved')).then(function () { reload().then(load); }); };
        td.appendChild(rb);
      });
      $$('[data-e]', box).forEach(function (b) { b.onclick = function () { form(list.filter(function (s) { return s.id === b.getAttribute('data-e'); })[0]); }; });
      $$('[data-d]', box).forEach(function (b) { b.onclick = function () { R.confirm(t('sure')).then(function (y) { if (y) R.run(R.api('deleteStudent', { id: b.getAttribute('data-d') }, 'school'), t('ok_saved')).then(function () { reload().then(load); }); }); }; });
    }
    function form(s) {
      s = s || {};
      ask(t('m_students'),
        fld(t('s_nameBn'), '<input name="nameBn" required value="' + esc(s.nameBn || '') + '">') + fld(t('s_nameEn'), '<input name="nameEn" required value="' + esc(s.nameEn || '') + '">') +
        fld(t('cls'), '<select name="classId" required>' + opts(B.classes, s.classId || $('#fc', box).value, t('pick')) + '</select>') + fld(t('s_sec'), '<input name="section" value="' + esc(s.section || '') + '">') +
        fld(t('s_roll'), '<input name="roll" type="number" min="1" required value="' + esc(s.roll || '') + '">') + fld(t('year'), '<input name="year" required value="' + esc(s.year || year()) + '">') +
        fld(t('s_guard'), '<input name="guardian" value="' + esc(s.guardian || '') + '">') + fld(t('s_gmob'), '<input name="guardianMobile" inputmode="tel" maxlength="14" placeholder="01XXXXXXXXX" value="' + esc(s.guardianMobile || '') + '">') + fld(t('s_extra'), '<input name="extra" value="' + esc(s.extra || '') + '">') +
        fld(t('s_photo'), '<input type="file" accept="image/*" data-img="photo" data-max="200"><input type="hidden" name="photo" value="' + esc(s.photo || '') + '"><img class="imgprev" data-prev="photo" src="' + esc(s.photo || '') + '" style="' + (s.photo ? '' : 'display:none') + '">', true),
        function (d) { d.id = s.id || ''; return R.run(R.api('saveStudent', d, 'school'), t('ok_saved')).then(function () { return reload().then(load); }); });
    }
    $('#add', box).onclick = function () { form(null); };
    $('#fc', box).onchange = load; $('#fl', box).onchange = load; $('#q', box).oninput = (function () { var h; return function () { clearTimeout(h); h = setTimeout(load, 350); }; })();
    load();
  };

  /* ---------- পরীক্ষা ---------- */
  var EXAMS = { bn: ['প্রথম সাময়িক পরীক্ষা', 'দ্বিতীয় সাময়িক পরীক্ষা', 'অর্ধবার্ষিক পরীক্ষা', 'বার্ষিক পরীক্ষা', 'নির্বাচনী পরীক্ষা', 'মডেল টেস্ট'], en: ['First Terminal Examination', 'Second Terminal Examination', 'Half Yearly Examination', 'Annual Examination', 'Test Examination', 'Model Test'] };
  SEC.exams = function (box) {
    function draw() {
      box.innerHTML = '<p><button class="btn" id="add">+ ' + t('add') + '</button></p>' + table([t('exam'), t('year'), t('act')], B.exams.map(function (e) {
        return '<tr><td>' + esc(e.name) + enWarn(e) + (e.fullMk ? ' <span class="badge wait">' + t('ex_full_tag') + ' ' + TL.N(e.fullMk, R.lang) + '</span>' : '') + '</td><td>' + TL.N(e.year, R.lang) + '</td><td class="row"><button class="btn sm sec" data-e="' + e.id + '">' + t('edit') + '</button><button class="btn sm" data-cp="' + e.id + '">' + t('cp_btn') + '</button><button class="btn sm no" data-d="' + e.id + '">' + t('del') + '</button></td></tr>';
      }).join(''));
      $$('[data-cp]', box).forEach(function (b) { b.onclick = function () { copyForm(B.exams.filter(function (c) { return c.id === b.getAttribute('data-cp'); })[0]); }; });
      $('#add', box).onclick = function () { form(null); };
      $$('[data-e]', box).forEach(function (b) { b.onclick = function () { form(B.exams.filter(function (c) { return c.id === b.getAttribute('data-e'); })[0]); }; });
      $$('[data-d]', box).forEach(function (b) { b.onclick = function () { R.confirm(t('sure')).then(function (y) { if (y) R.run(R.api('deleteExam', { id: b.getAttribute('data-d') }, 'school'), t('ok_saved')).then(function () { return reload(draw); }); }); }; });
    }
    function copyForm(e) {
      var ny = /^\d{4}$/.test(e.year) ? String(+e.year + 1) : year();
      ask(t('cp_title'), fld(t('exam') + ' ' + t('bn_sfx'), '<input name="name" required value="' + esc(e.name) + '">') + fld(t('en_nm'), '<input name="nameEn" value="' + esc(e.nameEn || '') + '">') + fld(t('year'), '<input name="year" required value="' + esc(ny) + '">'), function (d) {
        d.fromExamId = e.id; return R.run(R.api('copyExam', d, 'school'), t('cp_done')).then(function () { return reload(draw); });
      });
    }
    function subjPick(e) {
      var ex = e && e.exSubj ? e.exSubj : [], out = '';
      B.classes.forEach(function (c) {
        var ss = B.subjects.filter(function (s) { return s.classId === c.id && !s.examId; });
        if (!ss.length) return;
        out += '<div style="margin:6px 0"><b>' + esc(c.name) + '</b><div class="row" style="gap:4px 14px;flex-wrap:wrap">' + ss.map(function (s) {
          return '<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" style="width:auto" name="sj_' + esc(s.id) + '" ' + (ex.indexOf(s.id) < 0 ? 'checked' : '') + '> ' + esc(s.name) + '</label>';
        }).join('') + '</div></div>';
      });
      return out ? '<div class="fld full"><label><b>' + t('ex_subj') + '</b></label><small style="color:#6b7280">' + t('ex_subj_hint') + '</small>' + out + '</div>' : '';
    }
    function form(e) {
      ask(t('m_exams'), fld(t('exam') + ' ' + t('bn_sfx'), '<input name="name" list="dl" required value="' + esc(e ? e.name : '') + '"><datalist id="dl">' + EXAMS[R.lang].concat(EXAMS[R.lang === 'bn' ? 'en' : 'bn']).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>') + fld(t('en_nm'), '<input name="nameEn" list="dle" placeholder="Monthly Examination, February" value="' + esc(e ? e.nameEn || '' : '') + '"><datalist id="dle">' + EXAMS.en.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist><small style="color:#6b7280">' + t('en_nm_hint') + '</small>') + fld(t('year'), '<input name="year" required value="' + esc(e ? e.year : year()) + '">') + fld(t('ex_full'), '<input name="fullMk" type="number" min="1" max="1000" step="1" value="' + (e && e.fullMk ? e.fullMk : '') + '"><small style="color:#6b7280">' + t('ex_full_hint') + '</small>', true) + subjPick(e), function (d) {
        d.id = e ? e.id : '';
        d.exSubj = []; Object.keys(d).forEach(function (k) { if (k.indexOf('sj_') === 0) { if (d[k] === false) d.exSubj.push(k.slice(3)); delete d[k]; } });
        return R.run(R.api('saveExam', d, 'school'), t('ok_saved')).then(function () { return reload(draw); });
      }, true);
    }
    draw();
  };

  /* ---------- নতুন বছরে উত্তীর্ণ ---------- */
  SEC.promote = function (box) {
    if (!B.classes.length || !B.exams.length) return needSetup(box, t('m_classes') + ' / ' + t('m_exams') + ' →');
    var lastExam = B.exams[B.exams.length - 1];
    box.innerHTML = '<p>' + t('pr_intro') + '</p><div class="card"><div class="form cols">' +
      fld(t('pr_from'), '<select id="pf">' + opts(B.classes, B.classes[0].id) + '</select>') +
      fld(t('pr_exam'), '<select id="pe">' + opts(B.exams, lastExam.id) + '</select>') +
      fld(t('pr_year'), '<input id="py" value="">') +
      '<div class="fld"><label>&nbsp;</label><button class="btn" id="pl">' + t('pr_load') + '</button></div></div></div><p style="color:#64748b;font-size:14px">' + t('pr_tip') + '</p><div id="pb"></div>';
    function guessYear() { var e = B.exams.filter(function (x) { return x.id === $('#pe', box).value; })[0]; $('#py', box).value = e && /^\d{4}$/.test(e.year) ? String(+e.year + 1) : year(); }
    guessYear(); $('#pe', box).onchange = guessYear;
    var D = null;
    $('#pl', box).onclick = function () {
      R.run(R.api('promotePreview', { fromClassId: $('#pf', box).value, examId: $('#pe', box).value, newYear: $('#py', box).value.trim() }, 'school')).then(function (d) { D = d; draw(); }, function () { });
    };
    function defAct(s) { return s.passed ? (D.next ? 'promote' : 'leave') : 'stay'; }
    function actOpts(s) {
      var a = s.act;
      return (D.next ? '<option value="promote"' + (a === 'promote' ? ' selected' : '') + '>' + t('pr_up') + esc(D.next.name) + '</option>' : '') +
        '<option value="stay"' + (a === 'stay' ? ' selected' : '') + '>' + t('pr_stay') + '</option><option value="leave"' + (a === 'leave' ? ' selected' : '') + '>' + t('pr_leave') + '</option>';
    }
    function auto() {
      var n = D.startNext, m = D.startSame;
      D.students.forEach(function (s) { if (s.act === 'promote') s.newRoll = n++; });
      D.students.forEach(function (s) { if (s.act === 'stay') s.newRoll = m++; });
    }
    function draw() {
      if (!D.students.length) { $('#pb', box).innerHTML = '<div class="alert">' + t('pr_empty') + '</div>'; return; }
      D.students.forEach(function (s) { if (!s.act) s.act = defAct(s); });
      auto();
      $('#pb', box).innerHTML = '<div class="row" style="margin-bottom:10px"><button class="btn sec" id="pa">' + t('pr_auto') + '</button><span class="sp"></span><button class="btn ok" id="pgo">' + t('pr_apply') + '</button></div>' +
        table([t('pr_merit'), t('pr_oldroll'), t('name'), t('pr_res'), t('pr_action'), t('pr_newroll')], D.students.map(function (s) {
          return '<tr data-id="' + s.id + '"><td>' + (s.rank ? TL.N(s.rank, R.lang) : '—') + '</td><td>' + TL.N(s.roll, R.lang) + '</td><td>' + esc(R.lang === 'en' ? s.nameEn : s.nameBn) + '</td><td>' +
            (s.hasResult ? '<span class="badge ' + (s.passed ? 'ok' : 'no') + '">' + (s.passed ? t('pr_pass') : t('pr_fail')) + '</span> ' + (s.gpa !== null ? TL.N(s.gpa.toFixed(2), R.lang) : '') : '<span class="badge wait">' + t('pr_nores') + '</span>') +
            '</td><td><select class="pa">' + actOpts(s) + '</select></td><td><input class="mk pr" type="number" min="1" value="' + (s.act === 'leave' ? '' : s.newRoll) + '"' + (s.act === 'leave' ? ' disabled' : '') + '></td></tr>';
        }).join(''));
      $$('tr[data-id]', box).forEach(function (tr) {
        var s = D.students.filter(function (x) { return x.id === tr.getAttribute('data-id'); })[0];
        $('.pa', tr).onchange = function () { s.act = this.value; draw(); };
        $('.pr', tr).oninput = function () { s.newRoll = this.value; };
      });
      $('#pa', box).onclick = function () { D.students.sort(function (a, b) { return (a.rank || 1e9) - (b.rank || 1e9) || a.roll - b.roll; }); draw(); };
      $('#pgo', box).onclick = function () {
        R.confirm(t('pr_sure')).then(function (y) {
          if (!y) return;
          var items = D.students.map(function (s) { return { id: s.id, action: s.act, roll: s.act === 'leave' ? 0 : Number(s.newRoll) }; });
          R.run(R.api('promoteApply', { fromClassId: D.from.id, examId: D.exam.id, newYear: D.newYear, items: items }, 'school'), t('pr_done')).then(function () { D = null; $('#pb', box).innerHTML = '<div class="alert ok">' + t('pr_done') + '</div>'; reload(); });
        });
      };
    }
  };

  /* ---------- প্রশংসাপত্র ও ছাড়পত্র ---------- */
  var tplCache = null;
  function schoolCfg() {
    return (tplCache ? Promise.resolve(tplCache) : R.getTemplates().then(function (l) { tplCache = l; return l; })).then(function (l) {
      var x = l.filter(function (y) { return y.id === B.school.templateId; })[0] || l[0];
      return x ? x.config : TL.defaults()[0].config;
    });
  }
  function today() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function showCert(c) {
    schoolCfg().then(function (cfg) {
      var html = TL.renderCert(cfg, B.school, c, R.lang);
      var m = R.modal('<h3>' + t(c.type === 'TC' ? 'ce_tc' : 'ce_ts') + ' — ' + esc(c.serial) + '</h3><div class="row" style="margin-bottom:10px"><button class="btn ok" id="cp">' + t('ce_print') + '</button><button class="btn" id="cd">' + t('ce_pdf') + '</button><button class="btn sec" data-close>' + t('sh_close') + '</button><span id="cn" style="color:#64748b"></span></div>' + TL.scaled(html), true);
      TL.loadFonts(); setTimeout(function () { TL.fit(m.el); }, 30);
      $('#cp', m.el).onclick = function () { TL.print(html); };
      $('#cd', m.el).onclick = function () {
        TL.pdf([html], safeName(c.serial + '-' + (c.data.nameEn || c.data.nameBn)) + '.pdf', function () { }).then(function () { }, function (e) { R.toast(e.message, 'no'); });
      };
    });
  }
  SEC.certs = function (box) {
    if (!B.classes.length) return needSetup(box, t('m_classes') + ' →');
    box.innerHTML = '<p>' + t('ce_intro') + '</p><div class="row" style="margin-bottom:12px"><button class="btn" id="nts">+ ' + t('ce_new_ts') + '</button><button class="btn sec" id="ntc">+ ' + t('ce_new_tc') + '</button></div><div id="tb"></div><p style="color:#64748b;font-size:14px">' + t('ce_delnote') + '</p>';
    var list = [];
    function load() { R.run(R.api('listCerts', {}, 'school')).then(function (l) { list = l; draw(); }, function () { }); }
    function draw() {
      if (!list.length) { $('#tb', box).innerHTML = '<div class="alert">' + t('ce_empty') + '</div>'; return; }
      $('#tb', box).innerHTML = table([t('ce_serial'), t('ce_type'), t('name'), t('cls'), t('ce_date'), t('act')], list.map(function (c) {
        return '<tr><td>' + esc(c.serial) + '</td><td><span class="badge ' + (c.data.void ? 'no' : (c.type === 'TC' ? 'wait' : 'ok')) + '">' + (c.data.void ? t('ce_voided') : t(c.type === 'TC' ? 'ce_tc' : 'ce_ts')) + '</span></td><td>' + esc(R.lang === 'en' ? c.data.nameEn : c.data.nameBn) + '</td><td>' + esc(c.data.className) + '</td><td>' + esc(c.issueDate) + '</td><td class="row">' + (c.data.void ? '' : '<button class="btn sm" data-v="' + c.id + '">' + t('ce_view') + '</button><button class="btn sm no" data-x="' + c.id + '">' + t('ce_void') + '</button>') + '</td></tr>';
      }).join(''));
      $$('[data-v]', box).forEach(function (b) { b.onclick = function () { showCert(list.filter(function (c) { return c.id === b.getAttribute('data-v'); })[0]); }; });
      $$('[data-x]', box).forEach(function (b) { b.onclick = function () { R.confirm(t('sure')).then(function (y) { if (y) R.run(R.api('deleteCert', { id: b.getAttribute('data-x') }, 'school'), t('ok_saved')).then(load); }); }; });
    }
    function form(type) {
      var isTC = type === 'TC', studs = [];
      var annual = B.exams.length ? B.exams[B.exams.length - 1].id : '';
      var m = ask(t(isTC ? 'ce_new_tc' : 'ce_new_ts'),
        fld(t('ce_class'), '<select id="fcl" required>' + opts(B.classes, B.classes[B.classes.length - 1].id) + '</select>') +
        fld(t('ce_student'), '<select name="studentId" id="fst" required></select>') +
        fld(t('ce_lang'), '<select name="lang"><option value="bn"' + (R.lang === 'bn' ? ' selected' : '') + '>বাংলা</option><option value="en"' + (R.lang === 'en' ? ' selected' : '') + '>English</option></select>') +
        fld(t('ce_date'), '<input name="issueDate" required value="' + today() + '">') +
        fld(t('ce_father'), '<input name="father" id="ffa">') + fld(t('ce_mother'), '<input name="mother">') +
        fld(t('ce_dob'), '<input name="dob">') + fld(t('ce_addr'), '<input name="village">') +
        fld(t('ce_conduct'), '<input name="conduct" value="' + (R.lang === 'en' ? 'Good' : 'ভালো') + '">') +
        (isTC ?
          fld(t('ce_reason'), '<input name="reason" required>') + fld(t('ce_leave'), '<input name="leaveDate" value="' + today() + '">') + fld(t('ce_to'), '<input name="admittedTo">') +
          fld(t('ce_dues'), '<select name="duesSel"><option value="Y">' + t('ce_dues_y') + '</option><option value="N">' + t('ce_dues_n') + '</option></select>')
          : fld(t('ce_exam'), '<select name="examId">' + opts(B.exams, annual, t('ce_noexam')) + '</select>')) +
        fld(t('ce_remarks'), '<input name="remarks">', true) +
        (isTC ? '<div class="fld full"><label><input type="checkbox" name="leave" checked> ' + t('ce_markleft') + '</label></div>' : ''),
        function (d) {
          if (!d.studentId) { R.toast(t('ce_nostu'), 'no'); return Promise.reject(); }
          var fields = { father: d.father, mother: d.mother, dob: d.dob, village: d.village, conduct: d.conduct, remarks: d.remarks, reason: d.reason, leaveDate: d.leaveDate, admittedTo: d.admittedTo, dues: d.duesSel };
          return R.run(R.api('issueCert', { type: type, studentId: d.studentId, lang: d.lang, issueDate: d.issueDate, examId: d.examId || '', leave: !!d.leave, fields: fields }, 'school')).then(function (c) {
            R.toast(t('ce_issued') + ': ' + c.serial, 'ok'); load(); setTimeout(function () { showCert(c); }, 200);
          });
        }, true);
      function loadStud() {
        R.run(R.api('listStudents', { classId: $('#fcl', m.el).value }, 'school')).then(function (l) {
          studs = l;
          $('#fst', m.el).innerHTML = l.length ? l.map(function (s) { return '<option value="' + esc(s.id) + '">' + TL.N(s.roll, R.lang) + ' — ' + esc(R.lang === 'en' ? s.nameEn : s.nameBn) + '</option>'; }).join('') : '<option value="">' + t('ce_nostu') + '</option>';
          fill();
        });
      }
      function fill() { var s = studs.filter(function (x) { return x.id === $('#fst', m.el).value; })[0]; $('#ffa', m.el).value = s ? (s.guardian || '') : ''; }
      $('#fcl', m.el).onchange = loadStud; $('#fst', m.el).onchange = fill; loadStud();
    }
    $('#nts', box).onclick = function () { form('TS'); };
    $('#ntc', box).onclick = function () { form('TC'); };
    load();
  };

  /* ---------- বিষয় ---------- */
  SEC.subjects = function (box) {
    if (!B.classes.length) return needSetup(box, t('m_classes') + ' →');
    var cid = B.classes[0].id;
    function draw() {
      var list = B.subjects.filter(function (s) { return s.classId === cid; });
      box.innerHTML = '<div class="row" style="margin-bottom:12px"><select id="c" style="padding:9px;border:1px solid #cbd5e1;border-radius:10px">' + opts(B.classes, cid) + '</select><button class="btn" id="add">+ ' + t('add') + '</button></div>' +
        table([t('sj_order'), t('sj_name'), t('sj_full'), t('sj_pass'), t('sj_opt'), t('exam'), t('act')], list.map(function (s) {
          return '<tr><td>' + TL.N(s.order, R.lang) + '</td><td>' + esc(s.name) + enWarn(s) + '</td><td>' + TL.N(s.full, R.lang) + '</td><td>' + TL.N(s.pass, R.lang) + '</td><td>' + (s.optional ? '✔' : '') + '</td><td>' + esc(examName(s.examId)) + '</td><td class="row"><button class="btn sm sec" data-e="' + s.id + '">' + t('edit') + '</button><button class="btn sm no" data-d="' + s.id + '">' + t('del') + '</button></td></tr>';
        }).join(''));
      $('#c', box).onchange = function () { cid = this.value; draw(); };
      $('#add', box).onclick = function () { form(null); };
      $$('[data-e]', box).forEach(function (b) { b.onclick = function () { form(B.subjects.filter(function (c) { return c.id === b.getAttribute('data-e'); })[0]); }; });
      $$('[data-d]', box).forEach(function (b) { b.onclick = function () { R.confirm(t('sure')).then(function (y) { if (y) R.run(R.api('deleteSubject', { id: b.getAttribute('data-d') }, 'school'), t('ok_saved')).then(function () { return reload(draw); }); }); }; });
    }
    function form(s) {
      s = s || {};
      ask(t('m_subjects') + ' — ' + clsName(cid),
        fld(t('sj_name') + ' ' + t('bn_sfx'), '<input name="name" required value="' + esc(s.name || '') + '">', true) + fld(t('en_nm'), '<input name="nameEn" placeholder="Bangla / English / Mathematics" value="' + esc(s.nameEn || '') + '"><small style="color:#6b7280">' + t('en_nm_hint') + '</small>', true) + fld(t('sj_full'), '<input name="full" type="number" min="1" step="any" required value="' + (s.full || 100) + '">') + fld(t('sj_pass'), '<input name="pass" type="number" min="0" step="any" required value="' + (s.pass === undefined ? 33 : s.pass) + '">') +
        fld(t('sj_exam'), '<select name="examId">' + opts(B.exams, s.examId || '', t('sj_allexams')) + '</select>') + fld(t('sj_order'), '<input name="order" type="number" min="1" value="' + (s.order || B.subjects.filter(function (x) { return x.classId === cid; }).length + 1) + '">') +
        '<div class="fld full"><label><input type="checkbox" name="optional" style="width:auto" ' + (s.optional ? 'checked' : '') + '> ' + t('sj_opt') + '</label></div>',
        function (d) { d.id = s.id || ''; d.classId = cid; return R.run(R.api('saveSubject', d, 'school'), t('ok_saved')).then(function () { return reload(draw); }); });
    }
    draw();
  };


  /* ---------- এডমিট কার্ড, রুটিন ও সিট প্ল্যান (১০০ ডিজাইনের যেকোনোটিতে) ---------- */
  SEC.admit = function (box) {
    if (!B.classes.length || !B.exams.length) return needSetup(box, t('m_classes') + ' / ' + t('m_exams') + ' →');
    var tab = 'card', lang = R.lang, tpls = [], refresh = function () { }, keep = { d: null, ex: '', checked: {} }, sty = 'padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit';
    box.innerHTML = '<p>' + t('ad_intro') + '</p><div class="card"><div class="row"><select id="e">' + opts(B.exams, B.exams[B.exams.length - 1].id) + '</select><select id="t"></select><select id="ln"><option value="bn">বাংলা</option><option value="en">English</option></select></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" data-tab="card">' + t('ad_t_card') + '</button><button class="btn sec" data-tab="routine">' + t('ad_t_routine') + '</button><button class="btn sec" data-tab="seat">' + t('ad_t_seat') + '</button></div></div><div id="tb" style="margin-top:14px"></div>';
    $$('select', box).forEach(function (x) { x.style.cssText = sty; });
    $('#ln', box).value = lang;
    function examId() { return $('#e', box).value; }
    function exam() { return B.exams.filter(function (x) { return x.id === examId(); })[0]; }
    function cfg() { var x = tpls.filter(function (y) { return y.id === $('#t', box).value; })[0] || tpls[0]; return x ? x.config : TL.defaults()[0].config; }
    function nm() { return safeName(exam().name + '-' + exam().year); }
    function printBtn(html) { TL.print(html.join('')); }
    function pdfBtn(pages, name) { TL.pdf(pages, name + '.pdf', function () { }).then(function () { }, function (e) { R.toast(e.message, 'no'); }); }
    function preview(el, pages) { el.innerHTML = pages.length ? TL.scaled(pages[0]) : ''; TL.loadFonts(); setTimeout(function () { TL.fit(el); }, 30); }
    function classOpts() { return opts(B.classes, ''); }
    function subjectsOf(cid) {
      var ex = exam().exSubj || [];
      return B.subjects.filter(function (s) { return s.classId === cid && (!s.examId || s.examId === examId()) && ex.indexOf(s.id) < 0; }).sort(function (a, b2) { return a.order - b2.order; });
    }
    function clsNameEn(cid) { var c = B.classes.filter(function (x) { return x.id === cid; })[0]; return c ? c.nameEn || '' : ''; }
    function clsName2(cid) { var c = B.classes.filter(function (x) { return x.id === cid; })[0]; return c ? c.name : ''; }
    var routineCache = {};
    function getRoutine() {
      if (routineCache[examId()]) return Promise.resolve(routineCache[examId()]);
      return R.api('getRoutine', { examId: examId() }, 'school').then(function (r) { routineCache[examId()] = r; return r; });
    }
    function show(which) {
      tab = which; refresh = function () { }; $$('[data-tab]', box).forEach(function (b2) { b2.className = 'btn' + (b2.getAttribute('data-tab') === tab ? '' : ' sec'); });
      ({ card: tabCard, routine: tabRoutine, seat: tabSeat })[tab]();
    }

    /* --- এডমিট কার্ড --- */
    function tabCard() {
      var D = keep.ex === examId() ? keep.d : null, checked = keep.checked, out = $('#tb', box), saves = {};
      out.innerHTML = '<div class="row" style="margin-bottom:12px"><select id="c">' + classOpts() + '</select><button class="btn" id="ld">' + t('ad_load') + '</button></div><div id="o"></div>';
      $('#c', box).style.cssText = sty;
      function opt() { return { photo: $('#op', box).checked, subjects: $('#os', box).checked, guardian: $('#og', box).checked, rules: $('#ru', box).value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) }; }
      function pick() { return D.students.filter(function (s) { return checked[s.id]; }); }
      function pages(list) { return TL.renderAdmit(cfg(), B.school, { exam: D.exam, cls: D.cls, subjects: D.subjects, students: list }, opt(), lang); }
      function prev() { var f = pick()[0] || D.students[0]; preview($('#pv', box), pages([f, D.students[1] || f])); }
      function draw() {
        var o = $('#o', box);
        if (!D.students.length) { o.innerHTML = '<div class="alert">' + t('ad_empty') + '</div>'; return; }
        var defRules = TL.ADMIT_RULES[lang].rules.join('\n');
        o.innerHTML = '<div class="card"><div class="form cols"><div class="fld full row" style="gap:14px"><label><input type="checkbox" id="op" style="width:auto"> ' + t('ad_photo') + '</label><label><input type="checkbox" id="os" style="width:auto"> ' + t('ad_subj') + '</label><label><input type="checkbox" id="og" style="width:auto"> ' + t('ad_guard') + '</label></div>' +
          '<div class="fld full"><label>' + t('ad_rules') + ' <a href="#" id="rr" style="font-size:13px">(' + t('ad_reset') + ')</a></label><textarea id="ru" rows="5" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit">' + esc(defRules) + '</textarea></div></div></div>' +
          '<div class="row" style="margin:12px 0"><button class="btn sec" id="ps">' + t('ad_print_sel') + '</button><button class="btn sec" id="pa">' + t('ad_print_all') + '</button><button class="btn" id="ds">' + t('ad_pdf_sel') + '</button><button class="btn" id="da">' + t('ad_pdf_all') + '</button><button class="btn ok" id="sv">' + t('ad_save') + '</button><span class="sp"></span><button class="btn sm sec" id="ca">' + t('ad_all') + '</button><button class="btn sm sec" id="cn">' + t('ad_none') + '</button></div>' +
          '<div id="svs" style="margin:-4px 0 12px;font-size:14px"></div><div class="rv"><div class="card rvl">' + D.students.map(function (s) { return '<div class="it"><input type="checkbox" data-k="' + esc(s.id) + '" ' + (checked[s.id] ? 'checked' : '') + '><span class="sp">' + TL.N(s.roll, R.lang) + '. ' + esc(R.lang === 'en' ? (s.nameEn || s.nameBn) : (s.nameBn || s.nameEn)) + '</span></div>'; }).join('') + '</div><div id="pv"></div></div>';
        prev(); refresh = prev;
        $$('#op,#os,#og', box).forEach(function (x) { x.onchange = prev; });
        $('#ru', box).oninput = prev;
        $('#rr', box).onclick = function (ev) { ev.preventDefault(); $('#ru', box).value = defRules; prev(); };
        $$('[data-k]', box).forEach(function (c) { c.onchange = function () { checked[c.getAttribute('data-k')] = c.checked; prev(); }; });
        $('#ca', box).onclick = function () { D.students.forEach(function (s) { checked[s.id] = true; }); draw(); };
        $('#cn', box).onclick = function () { checked = {}; draw(); };
        function need() { var l = pick(); if (!l.length) { R.toast(t('ad_pick'), 'no'); return null; } return l; }
        var fn = function () { return safeName(D.cls.name) + '-' + nm() + '-admit'; };
        $('#ps', box).onclick = function () { var l = need(); if (l) printBtn(pages(l)); };
        $('#pa', box).onclick = function () { printBtn(pages(D.students)); };
        function status() {
          var sv = saves[D.cls.id], ex = exam();
          $('#svs', box).innerHTML = (sv ? '<span class="badge ok">' + t('ad_saved_at') + ': ' + R.fmtDate(sv.at) + ' — ' + TL.N(sv.count, R.lang) + ' ' + t('ad_saved_n') + '</span>' : '<span class="badge wait">' + t('ad_saved_none') + '</span>') +
            (ex && !ex.admitOn ? ' <span class="muted" style="color:#b45309">' + t('ad_save_off') + '</span>' : '') + '<div style="color:#6b7280;margin-top:4px">' + t('ad_save_hint') + '</div>';
        }
        R.api('getAdmitSaves', { examId: examId() }, 'school').then(function (m) { saves = m || {}; status(); }, function () { saves = {}; status(); });
        $('#sv', box).onclick = function () {
          var o2 = opt(), same = o2.rules.join('\n') === defRules;
          R.run(R.api('saveAdmit', { examId: examId(), classId: D.cls.id, showSubj: o2.subjects, rules: same ? [] : o2.rules }, 'school'), t('ad_saved')).then(function (r) { saves[D.cls.id] = { at: r.at, count: r.count }; status(); }, function () { });
        };
        $('#ds', box).onclick = function () { var l = need(); if (l) pdfBtn(pages(l), fn()); };
        $('#da', box).onclick = function () { pdfBtn(pages(D.students), fn()); };
      }
      if (D) { $('#c', box).value = D.cls.id; draw(); }
      $('#ld', box).onclick = function () {
        R.api('admitData', { examId: examId(), classId: $('#c', box).value }, 'school').then(function (d) { D = d; keep.d = d; keep.ex = examId(); checked = keep.checked = {}; d.students.forEach(function (s) { checked[s.id] = true; }); draw(); }, function (e) { R.toast(R.errMsg(e), 'no'); });
      };
    }

    /* --- পরীক্ষার রুটিন --- */
    function tabRoutine() {
      var out = $('#tb', box), cid = B.classes[0].id, saved = {};
      out.innerHTML = '<p style="color:#64748b;font-size:14px">' + t('rt_intro') + '</p><div class="row" style="margin-bottom:12px"><select id="c">' + classOpts() + '</select></div><div id="bk"></div><div id="o"></div>';
      $('#c', box).style.cssText = sty;
      var bkSub = '';
      function drawBulk() {
        var bk = $('#bk', box), names = [], has = {};
        B.classes.forEach(function (c) { subjectsOf(c.id).forEach(function (s) { if (!has[s.name]) { has[s.name] = []; names.push(s.name); } has[s.name].push({ cid: c.id, sid: s.id }); }); });
        if (!names.length) { bk.innerHTML = ''; return; }
        if (!has[bkSub]) bkSub = names[0];
        bk.innerHTML = '<div class="card" style="margin-bottom:12px"><b>' + t('rt_bulk_t') + '</b><div class="row" style="gap:8px;margin:8px 0"><label>' + t('rt_bulk_sub') + ' <select id="bs">' + names.map(function (n) { return '<option value="' + esc(n) + '"' + (n === bkSub ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label><input type="date" id="bd"><input type="time" id="bf" value="10:00"><input type="time" id="bt" value="13:00"></div>' +
          '<div style="font-size:13px;color:#64748b;margin-bottom:4px">' + t('rt_bulk_cls') + '</div><div class="row" style="gap:12px;flex-wrap:wrap">' + has[bkSub].map(function (h) { return '<label><input type="checkbox" data-bc="' + esc(h.cid) + '" data-bs="' + esc(h.sid) + '" style="width:auto" checked> ' + esc(clsName2(h.cid)) + '</label>'; }).join('') + '</div>' +
          '<div style="margin-top:10px"><button class="btn ok" id="bg">' + t('rt_bulk_go') + '</button></div></div>';
        $('#bs', box).style.cssText = sty; $('#bs', box).onchange = function () { bkSub = this.value; drawBulk(); };
        $('#bg', box).onclick = function () {
          var d = $('#bd', box).value, f = $('#bf', box).value, to = $('#bt', box).value, sel = $$('[data-bc]', box).filter(function (x) { return x.checked; });
          if (!d || !sel.length) return R.toast(t('rt_bulk_pick'), 'no');
          var seq = Promise.resolve(), n = 0;
          sel.forEach(function (x) {
            var c = x.getAttribute('data-bc'), sid = x.getAttribute('data-bs'), old = saved[c] || { rows: [], note: '' };
            var rows = (old.rows || []).filter(function (r) { return r.sid !== sid; }); rows.push({ sid: sid, name: bkSub, date: d, from: f, to: to });
            seq = seq.then(function () { return R.api('saveRoutine', { examId: examId(), classId: c, rows: rows, note: old.note || '' }, 'school'); }).then(function () { n++; });
          });
          R.run(seq, t('rt_bulk_done').replace('{n}', n || sel.length)).then(function () { delete routineCache[examId()]; load(); }, function () { delete routineCache[examId()]; load(); });
        };
      }
      function cur() {
        var rows = $$('[data-r]', box).map(function (tr) { var s = tr.getAttribute('data-r'); return { sid: s, name: tr.getAttribute('data-n'), date: $('[data-d]', tr).value, from: $('[data-f]', tr).value, to: $('[data-t]', tr).value }; });
        return { rows: rows, note: $('#nt', box) ? $('#nt', box).value : '' };
      }
      function pg(list) { return TL.renderRoutine(cfg(), B.school, { exam: exam(), classes: list }, {}, lang); }
      function classEntry(cid2, c) { return { name: clsName2(cid2), nameEn: clsNameEn(cid2), rows: (c.rows || []).filter(function (r) { return r.date; }), note: c.note || '' }; }
      function prev() { var c = cur(); preview($('#pv', box), pg([classEntry(cid, c)])); }
      refresh = function () { if ($('#pv', box)) prev(); };
      function load() {
        getRoutine().then(function (all) {
          saved = all; drawBulk(); var c = all[cid] || { rows: [], note: '' }, subs = subjectsOf(cid), m = {};
          (c.rows || []).forEach(function (r) { m[r.sid] = r; });
          var o = $('#o', box);
          if (!subs.length) { o.innerHTML = '<div class="alert">' + t('rt_nosub') + '</div>'; return; }
          o.innerHTML = '<div class="card"><div class="row" style="margin-bottom:8px;gap:8px"><b>' + t('rt_all_time') + '</b><input type="time" id="af" value="10:00"><input type="time" id="at" value="13:00"><button class="btn sm sec" id="aa">' + t('rt_apply') + '</button></div>' +
            table([t('sj_name'), t('rt_date'), t('rt_from'), t('rt_to')], subs.map(function (s) { var r = m[s.id] || {}; return '<tr data-r="' + esc(s.id) + '" data-n="' + esc(s.name) + '"><td>' + esc(s.name) + '</td><td><input type="date" data-d value="' + esc(r.date || '') + '"></td><td><input type="time" data-f value="' + esc(r.from || '') + '"></td><td><input type="time" data-t value="' + esc(r.to || '') + '"></td></tr>'; }).join('')) +
            '<div class="fld full" style="margin-top:8px"><label>' + t('rt_note') + '</label><input id="nt" maxlength="300" value="' + esc(c.note || '') + '" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit"></div>' +
            '<div class="row" style="margin-top:10px"><button class="btn ok" id="sv">' + t('rt_save') + '</button><button class="btn sec" id="p1">' + t('rt_print1') + '</button><button class="btn sec" id="pa">' + t('rt_print_all') + '</button><button class="btn" id="d1">' + t('rt_pdf1') + '</button><button class="btn" id="da">' + t('rt_pdf_all') + '</button></div></div><div id="pv" style="margin-top:12px"></div>';
          $$('input', o).forEach(function (x) { if (x.id !== 'af' && x.id !== 'at') x.oninput = prev; });
          $('#aa', box).onclick = function () { $$('[data-f]', box).forEach(function (x) { x.value = $('#af', box).value; }); $$('[data-t]', box).forEach(function (x) { x.value = $('#at', box).value; }); prev(); };
          prev();
          $('#sv', box).onclick = function () { var c2 = cur(); R.run(R.api('saveRoutine', { examId: examId(), classId: cid, rows: c2.rows, note: c2.note }, 'school'), t('ok_saved')).then(function () { delete routineCache[examId()]; return getRoutine().then(function (a) { saved = a; }); }, function () { }); };
          $('#p1', box).onclick = function () { printBtn(pg([classEntry(cid, cur())])); };
          $('#d1', box).onclick = function () { pdfBtn(pg([classEntry(cid, cur())]), safeName(clsName2(cid)) + '-' + nm() + '-routine'); };
          function allList() {
            var l = []; B.classes.forEach(function (c3) { var e = c3.id === cid ? cur() : saved[c3.id]; if (e && (e.rows || []).some(function (r) { return r.date; })) l.push(classEntry(c3.id, e)); });
            return l;
          }
          $('#pa', box).onclick = function () { var l = allList(); if (!l.length) return R.toast(t('rt_none'), 'no'); printBtn(pg(l)); };
          $('#da', box).onclick = function () { var l = allList(); if (!l.length) return R.toast(t('rt_none'), 'no'); pdfBtn(pg(l), nm() + '-routine'); };
        }, function (e) { R.toast(R.errMsg(e), 'no'); });
      }
      $('#c', box).onchange = function () { cid = this.value; load(); };
      load();
    }

    /* --- সিট প্ল্যান --- */
    function tabSeat() {
      var out = $('#tb', box), rooms = [{ name: t('st_room') + ' ১', cap: 30 }], plan = null;
      function draw() {
        out.innerHTML = '<p style="color:#64748b;font-size:14px">' + t('st_intro') + '</p><div class="card"><div class="fld full"><label><b>' + t('st_classes') + '</b></label><div class="row" style="gap:6px 16px;flex-wrap:wrap">' + B.classes.map(function (c) { return '<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" name="cl" value="' + esc(c.id) + '" style="width:auto" checked> ' + esc(c.name) + '</label>'; }).join('') + '</div></div>' +
          '<div class="fld full" style="margin-top:10px"><label><b>' + t('st_rooms') + '</b></label>' + rooms.map(function (r, i) { return '<div class="row" style="gap:8px;margin:4px 0"><input data-rn="' + i + '" value="' + esc(r.name) + '" placeholder="' + t('st_room') + '" style="padding:8px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;flex:1;min-width:110px"><input data-rc="' + i + '" type="number" min="1" max="500" value="' + r.cap + '" style="padding:8px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;width:90px"><span style="color:#64748b">' + t('st_seats') + '</span>' + (rooms.length > 1 ? '<button class="btn sm sec" data-rx="' + i + '">✕</button>' : '') + '</div>'; }).join('') + '<button class="btn sm sec" id="ar" style="margin-top:6px">+ ' + t('st_add_room') + '</button></div>' +
          '<div class="fld full" style="margin-top:10px"><label><b>' + t('st_mode') + '</b></label><select id="md" style="' + sty + '"><option value="seq">' + t('st_seq') + '</option><option value="mix">' + t('st_mix') + '</option></select></div>' +
          '<div class="row" style="margin-top:12px"><button class="btn" id="go">' + t('st_go') + '</button></div></div><div id="res" style="margin-top:14px"></div>';
        function sync() { $$('[data-rn]', out).forEach(function (x) { rooms[+x.getAttribute('data-rn')].name = x.value; }); $$('[data-rc]', out).forEach(function (x) { rooms[+x.getAttribute('data-rc')].cap = Math.max(1, Math.min(500, +x.value || 1)); }); }
        $('#ar', out).onclick = function () { sync(); rooms.push({ name: t('st_room') + ' ' + TL.N(rooms.length + 1, R.lang), cap: 30 }); draw(); };
        $$('[data-rx]', out).forEach(function (b2) { b2.onclick = function () { sync(); rooms.splice(+b2.getAttribute('data-rx'), 1); draw(); }; });
        $('#go', out).onclick = function () {
          sync();
          var cl = $$('input[name=cl]:checked', out).map(function (x) { return x.value; });
          if (!cl.length) return R.toast(t('st_pick'), 'no');
          Promise.all(cl.map(function (c) { return R.api('admitData', { examId: examId(), classId: c }, 'school'); })).then(function (all) { build(all); }, function (e) { R.toast(R.errMsg(e), 'no'); });
        };
      }
      function build(all) {
        var lists = all.map(function (d) { return d.students.map(function (s) { return { cls: d.cls.name, clsEn: d.cls.nameEn || '', roll: s.roll, name: (R.lang === 'en' ? (s.nameEn || s.nameBn) : (s.nameBn || s.nameEn)), nb: s.nameBn, ne: s.nameEn }; }); }), seq = [];
        if ($('#md', out).value === 'mix') { var more = true, i = 0; while (more) { more = false; lists.forEach(function (l) { if (i < l.length) { seq.push(l[i]); more = true; } }); i++; } }
        else lists.forEach(function (l) { l.forEach(function (x) { seq.push(x); }); });
        var cap = rooms.reduce(function (a, r) { return a + r.cap; }, 0), res = $('#res', out);
        if (!seq.length) { res.innerHTML = '<div class="alert">' + t('ad_empty') + '</div>'; return; }
        if (seq.length > cap) { res.innerHTML = '<div class="alert">' + t('st_short').replace('{n}', TL.N(seq.length - cap, R.lang)).replace('{c}', TL.N(cap, R.lang)).replace('{s}', TL.N(seq.length, R.lang)) + '</div>'; return; }
        var pos = 0, rs = [];
        rooms.forEach(function (r) { var seats = []; for (var k = 0; k < r.cap && pos < seq.length; k++, pos++) seats.push({ no: k + 1, cls: seq[pos].cls, clsEn: seq[pos].clsEn, roll: seq[pos].roll, name: seq[pos].name, nb: seq[pos].nb, ne: seq[pos].ne }); if (seats.length) rs.push({ name: r.name || t('st_room'), seats: seats }); });
        plan = { exam: exam(), rooms: rs };
        function pg() { return TL.renderSeat(cfg(), B.school, plan, {}, lang); }
        res.innerHTML = '<div class="alert ok" style="margin-bottom:10px">' + t('st_done').replace('{s}', TL.N(seq.length, R.lang)).replace('{r}', TL.N(rs.length, R.lang)) + '</div><div class="row" style="margin-bottom:12px"><button class="btn sec" id="sp">' + t('st_print') + '</button><button class="btn" id="sd">' + t('st_pdf') + '</button></div>' +
          '<div class="card" style="margin-bottom:12px"><b>' + t('stk_title') + '</b><p style="margin:4px 0 8px;color:#64748b;font-size:14px">' + t('stk_hint') + '</p><div class="row" style="gap:12px"><select id="sk" style="' + sty + '"><option value="12">' + t('stk_12') + '</option><option value="10">' + t('stk_10') + '</option></select><button class="btn sec" id="kp">' + t('stk_print') + '</button><button class="btn" id="kd">' + t('stk_pdf') + '</button></div></div><div id="pv"></div>';
        preview($('#pv', res), pg()); refresh = function () { if ($('#pv', res)) preview($('#pv', res), pg()); };
        $('#sp', res).onclick = function () { printBtn(pg()); };
        $('#sd', res).onclick = function () { pdfBtn(pg(), nm() + '-seatplan'); };
        function stk() { return TL.renderStickers(cfg(), B.school, plan, { per: +$('#sk', res).value }, lang); }
        $('#kp', res).onclick = function () { printBtn(stk()); };
        $('#kd', res).onclick = function () { pdfBtn(stk(), nm() + '-seat-stickers'); };
      }
      draw();
    }
    R.getTemplates().then(function (l) {
      tpls = l;
      $('#t', box).innerHTML = l.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === B.school.templateId ? ' selected' : '') + '>' + esc(x.name) + ' (' + esc(x.id) + ')</option>'; }).join('');
      $('#t', box).onchange = function () { refresh(); };
      $('#ln', box).onchange = function () { lang = this.value; refresh(); };
      $('#e', box).onchange = function () { show(tab); };
      $$('[data-tab]', box).forEach(function (b2) { b2.onclick = function () { show(b2.getAttribute('data-tab')); }; });
      show('card');
    });
  };

  /* ---------- নম্বর এন্ট্রি ---------- */
  SEC.marks = function (box) {
    if (!B.classes.length || !B.exams.length) return needSetup(box, t('m_classes') + ' / ' + t('m_exams') + ' →');
    var inactive = B.sub.status !== 'active', cache = null;
    box.innerHTML = '<div class="row" style="margin-bottom:12px"><select id="e">' + opts(B.exams, '') + '</select><select id="c">' + opts(B.classes, '') + '</select><button class="btn" id="ld">' + t('mk_load') + '</button></div><p style="color:#64748b">' + t('mk_hint') + '</p><div id="g"></div>';
    $$('select', box).forEach(function (x) { x.style.cssText = 'padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit'; });
    $('#ld', box).onclick = function () {
      var examId = $('#e', box).value, classId = $('#c', box).value;
      R.api('getMarks', { examId: examId, classId: classId }, 'school').then(function (d) {
        cache = { d: d, examId: examId, classId: classId };
        if (!d.subjects.length || !d.students.length) { $('#g', box).innerHTML = '<div class="alert">' + (!d.subjects.length ? t('m_subjects') : t('m_students')) + ' →</div>'; return; }
        $('#g', box).innerHTML = '<div class="tblw"><table class="dt"><thead><tr><th>' + t('s_roll') + '</th><th>' + t('name') + '</th>' + d.subjects.map(function (s) { return '<th>' + esc(s.name) + '<br><small>/' + TL.N(s.full, R.lang) + (s.optional ? ' *' : '') + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
          d.students.map(function (st) {
            return '<tr><td>' + TL.N(st.roll, R.lang) + '</td><td>' + esc(R.lang === 'en' ? st.nameEn : st.nameBn) + '</td>' + d.subjects.map(function (sb) {
              var v = d.marks[st.id + '|' + sb.id]; return '<td><input class="mk" type="number" min="0" max="' + sb.full + '" step="any" data-st="' + st.id + '" data-sb="' + sb.id + '" value="' + esc(v === undefined ? '' : v) + '"' + (inactive ? ' disabled' : '') + '></td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody></table></div><p><button class="btn" id="sv"' + (inactive ? ' disabled' : '') + '>' + t('save') + '</button></p>';
        $('#sv', box).onclick = save;
      });
    };
    function save() {
      var entries = $$('input.mk', box).map(function (i) { return { studentId: i.getAttribute('data-st'), subjectId: i.getAttribute('data-sb'), obtained: i.value }; });
      R.run(R.api('saveMarks', { examId: cache.examId, classId: cache.classId, entries: entries }, 'school'), t('ok_saved'));
    }
  };

  /* ---------- রেজাল্ট জেনারেটর ---------- */
  function safeName(s) { return String(s).replace(/[^\w\u0980-\u09FF-]+/g, '_').slice(0, 60); }
  SEC.results = function (box) {
    if (!B.classes.length || !B.exams.length) return needSetup(box, t('m_classes') + ' / ' + t('m_exams') + ' →');
    var inactive = B.sub.status !== 'active';
    var data = null, tpls = [], active = 0, comments = {}, checked = {};
    R.getTemplates().then(function (l) { tpls = l; init(); });
    function init() {
      box.innerHTML = '<div class="card"><div class="row"><select id="e">' + opts(B.exams, '') + '</select><select id="c">' + opts(B.classes, '') + '</select><select id="t">' + tpls.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === B.school.templateId ? ' selected' : '') + '>' + esc(x.name) + ' (' + esc(x.id) + ')</option>'; }).join('') + '</select></div><div class="row" style="margin-top:10px"><button class="btn" id="gen"' + (inactive ? ' disabled' : '') + '>' + t('r_gen') + '</button><button class="btn sec" id="vw">' + t('r_view') + '</button></div></div><div id="out" style="margin-top:16px"></div>';
      $$('select', box).forEach(function (x) { x.style.cssText = 'padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;max-width:100%'; });
      $('#gen', box).onclick = function () { load('generateResults'); };
      $('#vw', box).onclick = function () { load('viewResults'); };
      $('#t', box).onchange = function () { if (data) draw(); };
    }
    function load(action) {
      R.api(action, { examId: $('#e', box).value, classId: $('#c', box).value }, 'school').then(function (d) {
        data = d; active = 0; comments = {}; checked = {};
        d.students.forEach(function (s) { comments[s.studentId] = s.comment || ''; checked[s.studentId] = true; });
        if (!d.students.length) { $('#out', box).innerHTML = '<div class="alert">' + t('r_nostu') + '</div>'; return; }
        draw();
      }, function (e) { R.toast(R.errMsg(e), 'no'); });
    }
    function cfg() { var id = $('#t', box).value; var x = tpls.filter(function (y) { return y.id === id; })[0]; return x ? x.config : tpls[0].config; }
    function pageHtml(st) { var c = Object.assign({}, st, { comment: comments[st.studentId] || '' }); return TL.render(cfg(), data, c, R.lang); }
    function draw() {
      var st = data.students[active];
      $('#out', box).innerHTML = '<div class="row" style="margin-bottom:10px">' +
        (inactive ? '' : '<button class="btn ok" id="sv">' + t('r_save') + '</button>') +
        '<button class="btn sec" id="ps">' + t('r_print_sel') + '</button><button class="btn sec" id="pa">' + t('r_print_all') + '</button>' +
        '<button class="btn" id="d1">' + t('r_pdf_one') + '</button><button class="btn" id="ds">' + t('r_pdf_sel') + '</button><button class="btn" id="da">' + t('r_pdf_all') + '</button><button class="btn ok" id="sh">' + t('sh_btn') + '</button></div><div id="pg" class="alert ok" style="display:none"></div>' +
        '<div class="rv"><div class="card rvl">' + data.students.map(function (s, i) {
          return '<div class="it ' + (i === active ? 'on' : '') + '" data-i="' + i + '"><input type="checkbox" data-k="' + s.studentId + '" ' + (checked[s.studentId] ? 'checked' : '') + '><span class="sp">' + TL.N(s.roll, R.lang) + '. ' + esc(R.lang === 'en' ? s.nameEn : s.nameBn) + '</span><span class="badge ' + (s.passed ? 'ok' : 'no') + '">' + TL.N(s.gpa.toFixed(2), R.lang) + '</span></div>';
        }).join('') + '</div><div><div class="card" style="margin-bottom:10px"><label><b>' + t('r_comment') + '</b></label><input id="cm" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit" maxlength="200" value="' + esc(comments[st.studentId]) + '"></div>' + TL.scaled(pageHtml(st)) + '</div></div>';
      TL.fit($('#out', box));
      $$('.it', box).forEach(function (it) {
        it.onclick = function (ev) {
          if (ev.target.tagName === 'INPUT') { checked[ev.target.getAttribute('data-k')] = ev.target.checked; return; }
          active = Number(it.getAttribute('data-i')); draw();
        };
      });
      $('#cm', box).oninput = function () { comments[st.studentId] = this.value; var sc = $('.rt-scaler', box); sc.innerHTML = pageHtml(st); TL.fit($('#out', box)); };
      var sv = $('#sv', box); if (sv) sv.onclick = save;
      $('#ps', box).onclick = function () { TL.print(sel().map(pageHtml).join('')); };
      $('#pa', box).onclick = function () { TL.print(data.students.map(pageHtml).join('')); };
      $('#d1', box).onclick = function () { pdf([st], safeName(st.nameEn || st.nameBn) + '-' + data.exam.name); };
      $('#ds', box).onclick = function () { pdf(sel(), safeName(data.cls.name + '-' + data.exam.name) + '-selected'); };
      $('#da', box).onclick = function () { pdf(data.students, safeName(data.cls.name + '-' + data.exam.name)); };
      $('#sh', box).onclick = shortModal;
    }
    function shortModal() {
      var o = { sort: 'merit', orient: 'landscape', detail: 'marks', date: '' };
      var m = R.modal('<h3>' + t('sh_title') + ' — ' + esc(data.cls.name) + '</h3><div class="form cols">' +
        fld(t('sh_sort'), '<select id="o1"><option value="merit">' + t('sh_merit') + '</option><option value="roll">' + t('sh_roll') + '</option></select>') +
        fld(t('sh_orient'), '<select id="o2"><option value="landscape">' + t('sh_land') + '</option><option value="portrait">' + t('sh_port') + '</option></select>') +
        fld(t('sh_detail'), '<select id="o3"><option value="marks">' + t('sh_marks') + '</option><option value="summary">' + t('sh_summary') + '</option></select>') +
        fld(t('sh_date'), '<input id="o4" maxlength="30" placeholder="' + esc(new Date().toLocaleDateString('en-GB')) + '">') +
        '</div><p class="row"><button class="btn ok" id="shp">' + t('sh_print') + '</button><button class="btn" id="shd">' + t('sh_pdf') + '</button><button class="btn sec" data-close>' + t('sh_close') + '</button><span id="shn" style="color:#64748b"></span></p><div id="shv"></div>', true);
      var el = m.el;
      function pages() { o.sort = $('#o1', el).value; o.orient = $('#o2', el).value; o.detail = $('#o3', el).value; o.date = $('#o4', el).value.trim(); return TL.renderShort(cfg(), data, o, R.lang); }
      function prev() {
        var pg = pages();
        $('#shn', el).textContent = TL.N(pg.length, R.lang) + ' ' + t('sh_pages');
        $('#shv', el).innerHTML = '<h4>' + t('sh_prev') + '</h4>' + TL.scaled(pg[0]);
        TL.fit(el);
      }
      $$('select,input', el).forEach(function (x) { x.addEventListener('change', prev); });
      $('#o4', el).addEventListener('input', prev);
      $('#shp', el).onclick = function () { TL.print(pages().join('')); };
      $('#shd', el).onclick = function () {
        var pgs = pages(), bar = $('#shn', el);
        TL.pdf(pgs, safeName(data.cls.name + '-' + data.exam.name) + '-short.pdf', function (i, n) { bar.textContent = t('r_prog') + ': ' + TL.N(i, R.lang) + '/' + TL.N(n, R.lang); })
          .then(function () { bar.textContent = TL.N(pgs.length, R.lang) + ' ' + t('sh_pages'); }, function (e) { R.toast(e.message, 'no'); });
      };
      TL.loadFonts(); setTimeout(prev, 20);
    }
    function sel() { var l = data.students.filter(function (s) { return checked[s.studentId]; }); if (!l.length) R.toast(t('none'), 'no'); return l; }
    function save() {
      R.run(R.api('saveResults', { examId: $('#e', box).value, classId: $('#c', box).value, templateId: $('#t', box).value, comments: comments }, 'school'), t('r_saved')).then(function (d) { data = d; draw(); });
    }
    function pdf(list, name) {
      if (!list.length) return;
      var pg = $('#pg', box); pg.style.display = 'block';
      TL.pdf(list.map(pageHtml), name + '.pdf', function (i, n) { pg.textContent = t('r_prog') + ': ' + TL.N(i, R.lang) + '/' + TL.N(n, R.lang); })
        .then(function () { pg.style.display = 'none'; }, function (e) { pg.style.display = 'none'; R.toast(e.message, 'no'); });
    }
  };

  /* ---------- টেমপ্লেট ---------- */
  SEC.templates = function (box) {
    box.innerHTML = '<p>' + t('tpl_note') + '</p><div id="g"></div>';
    var d = TL.sample(R.lang);
    d.school = { nameBn: B.school.nameBn, nameEn: B.school.nameEn, address: B.school.address, addressEn: B.school.addressEn, logo: B.school.logo, eiin: B.school.eiin, head: B.school.head, headEn: B.school.headEn, showPhoto: B.school.showPhoto };
    R.gallery($('#g', box), {
      lang: R.lang, data: d, selectedId: B.school.templateId,
      onSelect: function (id) { return R.run(R.api('setTemplate', { templateId: id }, 'school'), t('ok_saved')).then(function () { B.school.templateId = id; }); }
    });
  };

  /* ---------- গ্রেডিং ---------- */
  SEC.grading = function (box) {
    var rules = [];
    box.innerHTML = '<div class="card"><p>' + t('g_note') + '</p><div class="row"><select id="c">' + opts(B.classes, '', t('all')) + '</select><select id="e">' + opts(B.exams, '', t('all')) + '</select></div></div><div id="r" style="margin-top:14px"></div>';
    $$('select', box).forEach(function (x) { x.style.cssText = 'padding:9px;border:1px solid #cbd5e1;border-radius:10px;font:inherit'; });
    function keys() { return { classId: $('#c', box).value || '*', examId: $('#e', box).value || '*' }; }
    function find() {
      var k = keys(), g = B.grading, key = k.classId + '|' + k.examId;
      return JSON.parse(JSON.stringify((k.classId === '*' && k.examId === '*') ? g.default : (g.custom && g.custom[key]) || g.default));
    }
    function draw(keep) {
      rules = keep || find();
      $('#r', box).innerHTML = '<div class="card">' + table([t('g_min'), t('g_grade'), t('g_point'), ''], rules.map(function (r, i) {
        return '<tr><td><input data-f="min" data-i="' + i + '" type="number" min="0" max="100" step="any" value="' + r.min + '" style="width:90px"></td><td><input data-f="grade" data-i="' + i + '" value="' + esc(r.grade) + '" style="width:70px"></td><td><input data-f="point" data-i="' + i + '" type="number" min="0" max="5" step="any" value="' + r.point + '" style="width:80px"></td><td><button class="btn sm no" data-rm="' + i + '">✕</button></td></tr>';
      }).join('')) + '<div class="row" style="margin-top:12px"><button class="btn sec" id="ad">+ ' + t('add') + '</button><button class="btn" id="sv">' + t('save') + '</button><button class="btn sec" id="rs">' + t('g_reset') + '</button></div></div>';
      $$('input[data-f]', box).forEach(function (i) { i.oninput = function () { rules[Number(i.getAttribute('data-i'))][i.getAttribute('data-f')] = i.getAttribute('data-f') === 'grade' ? i.value : Number(i.value); }; });
      $$('[data-rm]', box).forEach(function (b) { b.onclick = function () { rules.splice(Number(b.getAttribute('data-rm')), 1); redraw(); }; });
      $('#ad', box).onclick = function () { rules.push({ min: 0, grade: '', point: 0 }); redraw(); };
      $('#sv', box).onclick = function () { send(rules); };
      $('#rs', box).onclick = function () { send(null); };
    }
    function redraw() { draw(rules); }
    function send(r) {
      var k = keys();
      R.run(R.api('setGrading', { classId: k.classId, examId: k.examId, rules: r }, 'school'), t('ok_saved')).then(function (g) { B.grading = g; draw(); });
    }
    $('#c', box).onchange = function () { draw(); }; $('#e', box).onchange = function () { draw(); };
    draw();
  };

  /* ---------- সাবস্ক্রিপশন ---------- */
  SEC.sub = function (box) {
    Promise.all([R.api('publicInfo', {}, null, true), R.api('myPayments', {}, 'school'), R.api('myBilling', {}, 'school')]).then(function (r) {
      var info = r[0], pays = r[1], bill = r[2];
      var pend = pays.some(function (p) { return p.status === 'pending'; });
      var stMap = { pending: ['wait', 'st_pending'], approved: ['ok', 'st_approved'], rejected: ['no', 'st_rejected'] };
      var qs = bill.quotes;
      function ml(m) { return m % 12 === 0 ? TL.N(m / 12, R.lang) + ' ' + t(m / 12 === 1 ? 'pay_year' : 'pay_years') : TL.N(m, R.lang) + ' ' + t('pay_months'); }
      box.innerHTML = '<div class="card"><p>' + t('m_sub') + ': ' + badge(B.sub.status) + '</p>' + (B.sub.endDate ? '<p>' + t('sub_end') + ': <b>' + R.fmtDate(B.sub.endDate) + '</b> — ' + t('sub_left') + ': <b>' + TL.N(B.sub.daysLeft, R.lang) + '</b></p>' : '') + '</div>' +
        '<div class="card" style="margin-top:14px"><h3>' + t('pay_title') + '</h3>' +
        (bill.intro ? '<div class="alert ok">' + t('pay_intro').replace('{p}', TL.N(bill.introPrice, R.lang)).replace('{m}', TL.N(bill.introMonths, R.lang)) + '</div>' : '') +
        (pend ? '<div class="alert">' + t('st_pending') + '</div>' :
          '<form class="form cols" id="f">' +
          fld(t('pay_plan'), '<select name="months" id="pm">' + qs.map(function (q) { return '<option value="' + q.months + '">' + ml(q.months) + ' — ৳' + TL.N(q.amount, R.lang) + '</option>'; }).join('') + '</select>') +
          '<div class="fld"><label>' + t('pay_total') + '</label><div id="pt" style="font-size:26px;font-weight:800;color:var(--c1)"></div><small id="pe"></small></div>' +
          '<div class="fld full"><p style="margin:0">' + t('pay_how') + '</p><ul style="margin:6px 0">' +
          [['bkash', 'বিকাশ / bKash'], ['nagad', 'নগদ / Nagad'], ['rocket', 'রকেট / Rocket']].map(function (m) { return '<li>' + m[1] + ': <b>' + esc(info.pay[m[0]] || '—') + '</b></li>'; }).join('') + '</ul></div>' +
          fld(t('pay_method'), '<select name="method"><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="rocket">Rocket</option></select>') +
          fld(t('pay_trx'), '<input name="trxId" required minlength="6" maxlength="20" style="text-transform:uppercase">') +
          '<div class="fld full"><button class="btn">' + t('pay_submit') + '</button></div></form>') + '</div>' +
        '<h3 style="margin-top:20px">' + t('pay_hist') + '</h3>' + table([t('year'), t('pay_method'), t('pay_trx'), '৳', t('pay_plan'), ''], pays.map(function (p) {
          return '<tr><td>' + R.fmtDate(p.at) + '</td><td>' + esc(p.method) + '</td><td>' + esc(p.trxId) + '</td><td>' + TL.N(p.amount, R.lang) + '</td><td>' + ml(p.months) + '</td><td><span class="badge ' + stMap[p.status][0] + '">' + t(stMap[p.status][1]) + '</span>' + (p.note ? ' <small>' + esc(p.note) + '</small>' : '') + '</td></tr>';
        }).join(''));
      var f = $('#f', box);
      if (f) {
        var sel = $('#pm', f);
        var upd = function () {
          var q = qs.filter(function (x) { return String(x.months) === sel.value; })[0];
          $('#pt', f).textContent = '৳' + TL.N(q.amount, R.lang);
          $('#pe', f).textContent = t('pay_newend') + ': ' + R.fmtDate(q.newEnd);
        };
        sel.onchange = upd; upd();
        f.onsubmit = function (ev) { ev.preventDefault(); R.run(R.api('submitPayment', R.formData(ev.target), 'school'), t('pay_ok')).then(function () { SEC.sub(box); }); };
      }
    });
  };

  /* ---------- পাসওয়ার্ড ---------- */
  SEC.pass = function (box) {
    box.innerHTML = (B.mustChange ? '<div class="alert" style="max-width:420px">অ্যাডমিন আপনার পাসওয়ার্ড রিসেট করেছেন। নিরাপত্তার জন্য এখনই নিজের নতুন পাসওয়ার্ড দিন।</div>' : '') + '<form class="form card" id="f" style="max-width:420px">' + fld(t('pw_old'), '<input type="password" name="oldPassword" required autocomplete="current-password">') + fld(t('pw_new'), '<input type="password" name="newPassword" required minlength="8" autocomplete="new-password">') + '<button class="btn">' + t('save') + '</button></form>';
    $('#f', box).onsubmit = function (ev) { ev.preventDefault(); R.run(R.api('changePassword', R.formData(ev.target), 'school'), t('ok_saved')).then(function () { ev.target.reset(); if (B.mustChange) { B.mustChange = false; SEC.pass(box); } }); };
  };
})();
