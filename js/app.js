// Rebar BD — UI logic. Offline, localStorage only. No network requests.
// All user-visible strings are bilingual (EN / বাংলা); numbers use Bengali digits in bn mode.
(function () {
  'use strict';

  var STORE_KEY = 'rebarBD.v1';
  var C = window.RebarCalc;
  var BN_DIGITS = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };

  var STR = {
    appTitle: { en: 'Rebar BD', bn: 'রড হিসাব' },
    tagline: { en: 'Rod quantity for slabs, beams, columns & footings — offline, in taka', bn: 'স্ল্যাব, বিম, কলাম ও ফুটিংয়ের রডের পরিমাণ — অফলাইনে, টাকায়' },
    weightTable: { en: 'Bar weight table', bn: 'রডের ওজন তালিকা' },
    weightNote: { en: 'Standard unit weight: kg/m = d² / 162.2 (steel density 7850 kg/m³).', bn: 'প্রমিত একক ওজন: কেজি/মি = d² / 162.2 (স্টিলের ঘনত্ব 7850 কেজি/মি³)।' },
    diaCol: { en: 'Bar dia', bn: 'রডের ব্যাস' },
    weightCol: { en: 'Weight', bn: 'ওজন' },
    tabSlab: { en: 'Slab', bn: 'স্ল্যাব' },
    tabBeam: { en: 'Beam', bn: 'বিম' },
    tabColumn: { en: 'Column', bn: 'কলাম' },
    tabFooting: { en: 'Footing', bn: 'ফুটিং' },
    length: { en: 'Length (m)', bn: 'দৈর্ঘ্য (মিটার)' },
    width: { en: 'Width (m)', bn: 'প্রস্থ (মিটার)' },
    height: { en: 'Height (m)', bn: 'উচ্চতা (মিটার)' },
    side: { en: 'Side length (m)', bn: 'এক বাহুর দৈর্ঘ্য (মিটার)' },
    dia: { en: 'Bar dia (mm)', bn: 'রডের ব্যাস (মিমি)' },
    spacing: { en: 'Spacing (mm)', bn: 'ব্যবধান (মিমি)' },
    cover: { en: 'Clear cover (mm)', bn: 'ক্লিয়ার কভার (মিমি)' },
    beamWidth: { en: 'Beam width (mm)', bn: 'বিমের প্রস্থ (মিমি)' },
    depth: { en: 'Depth (mm)', bn: 'গভীরতা (মিমি)' },
    colWidth: { en: 'Column width (mm)', bn: 'কলামের প্রস্থ (মিমি)' },
    colDepth: { en: 'Column depth (mm)', bn: 'কলামের গভীরতা (মিমি)' },
    topBars: { en: 'Top bars — count', bn: 'উপরের রড — সংখ্যা' },
    topDia: { en: 'Top bar dia (mm)', bn: 'উপরের রডের ব্যাস (মিমি)' },
    bottomBars: { en: 'Bottom bars — count', bn: 'নিচের রড — সংখ্যা' },
    bottomDia: { en: 'Bottom bar dia (mm)', bn: 'নিচের রডের ব্যাস (মিমি)' },
    stirrupDia: { en: 'Stirrup dia (mm)', bn: 'স্টিরাপের ব্যাস (মিমি)' },
    stirrupSpacing: { en: 'Stirrup spacing (mm)', bn: 'স্টিরাপের ব্যবধান (মিমি)' },
    mainBars: { en: 'Main bars — count', bn: 'মূল রড — সংখ্যা' },
    mainDia: { en: 'Main bar dia (mm)', bn: 'মূল রডের ব্যাস (মিমি)' },
    tieDia: { en: 'Tie dia (mm)', bn: 'টাইয়ের ব্যাস (মিমি)' },
    tieSpacing: { en: 'Tie spacing (mm)', bn: 'টাইয়ের ব্যবধান (মিমি)' },
    calculate: { en: 'Calculate', bn: 'হিসাব করুন' },
    addToProject: { en: 'Add to project', bn: 'প্রজেক্টে যোগ করুন' },
    resultTitle: { en: 'Result', bn: 'ফলাফল' },
    barsAlongLength: { en: 'Bars along length', bn: 'দৈর্ঘ্য বরাবর রড' },
    barsAlongWidth: { en: 'Bars along width', bn: 'প্রস্থ বরাবর রড' },
    topSteel: { en: 'Top steel', bn: 'উপরের রড' },
    bottomSteel: { en: 'Bottom steel', bn: 'নিচের রড' },
    stirrups: { en: 'Stirrups', bn: 'স্টিরাপ' },
    mainSteel: { en: 'Main bars', bn: 'মূল রড' },
    ties: { en: 'Ties', bn: 'টাই' },
    eachWay: { en: 'Each way', bn: 'উভয় দিকে' },
    totalLength: { en: 'Total length', bn: 'মোট দৈর্ঘ্য' },
    totalWeight: { en: 'Total weight', bn: 'মোট ওজন' },
    bars: { en: 'bars', bn: 'টি রড' },
    barLenEach: { en: 'm each', bn: 'মি করে' },
    lapsNote: { en: 'lap(s) of 50d — bar longer than 12 m', bn: 'টি ল্যাপ (50d) — রড ১২ মি-এর বেশি' },
    projectTitle: { en: 'Project estimate', bn: 'প্রজেক্টের হিসাব' },
    noElements: { en: 'No elements added yet. Calculate a slab, beam, column or footing above and add it.', bn: 'এখনো কোনো উপাদান যোগ করা হয়নি। উপরে স্ল্যাব, বিম, কলাম বা ফুটিং হিসাব করে যোগ করুন।' },
    nameCol: { en: 'Element', bn: 'উপাদান' },
    typeCol: { en: 'Type', bn: 'ধরন' },
    kgCol: { en: 'Steel (kg)', bn: 'রড (কেজি)' },
    actionCol: { en: '', bn: '' },
    wastage: { en: 'Wastage (%)', bn: 'অপচয় (%)' },
    price: { en: 'Price per kg (৳)', bn: 'প্রতি কেজি দাম (৳)' },
    totalSteel: { en: 'Total steel', bn: 'মোট রড' },
    wastageKg: { en: 'Wastage', bn: 'অপচয়' },
    grandTotal: { en: 'Grand total (with wastage)', bn: 'সর্বমোট (অপচয়সহ)' },
    estCost: { en: 'Estimated cost', bn: 'আনুমানিক খরচ' },
    enterPrice: { en: 'Enter a price per kg to see the cost.', bn: 'খরচ দেখতে প্রতি কেজি দাম লিখুন।' },
    loadDemo: { en: 'Load demo project', bn: 'ডেমো প্রজেক্ট লোড করুন' },
    exportBtn: { en: 'Export JSON', bn: 'এক্সপোর্ট JSON' },
    importBtn: { en: 'Import JSON', bn: 'ইমপোর্ট JSON' },
    clearBtn: { en: 'Clear all', bn: 'সব মুছুন' },
    demoNote: { en: 'Demo data — replace with your own measurements.', bn: 'ডেমো ডেটা — নিজের মাপ দিয়ে বদলে নিন।' },
    disclaimer: { en: 'Planning estimate only — not a structural design. Bar weight d²/162.2 kg/m; hook 9d, lap 50d, stirrup hook 10d; standard bar length 12 m. Always get reinforcement designed by a licensed structural engineer before building.', bn: 'এটি শুধু পরিমাণের আনুমানিক হিসাব — কাঠামোগত নকশা নয়। রডের ওজন d²/162.2 কেজি/মি; হুক 9d, ল্যাপ 50d, স্টিরাপ হুক 10d; প্রমিত রডের দৈর্ঘ্য ১২ মি। নির্মাণের আগে অবশ্যই লাইসেন্সপ্রাপ্ত স্ট্রাকচারাল ইঞ্জিনিয়ারের নকশা নিন।' },
    offlineNote: { en: 'Works fully offline. Your data stays in this browser only.', bn: 'সম্পূর্ণ অফলাইনে চলে। আপনার ডেটা শুধু এই ব্রাউজারেই থাকে।' },
    deleteBtn: { en: 'Delete', bn: 'মুছুন' },
    confirmClear: { en: 'Delete all project elements?', bn: 'প্রজেক্টের সব উপাদান মুছে ফেলবেন?' },
    importBad: { en: 'That file is not a valid Rebar BD project — nothing was changed.', bn: 'ফাইলটি বৈধ Rebar BD প্রজেক্ট নয় — কিছুই বদলানো হয়নি।' },
    importOk: { en: 'Project imported.', bn: 'প্রজেক্ট ইমপোর্ট হয়েছে।' },
    addedMsg: { en: 'Added to project.', bn: 'প্রজেক্টে যোগ হয়েছে।' },
    err_length: { en: 'Length must be 0.1–100 m.', bn: 'দৈর্ঘ্য ০.১–১০০ মিটারের মধ্যে হতে হবে।' },
    err_width: { en: 'Width must be 0.1–100 m.', bn: 'প্রস্থ ০.১–১০০ মিটারের মধ্যে হতে হবে।' },
    err_height: { en: 'Height must be 0.1–100 m.', bn: 'উচ্চতা ০.১–১০০ মিটারের মধ্যে হতে হবে।' },
    err_spacing: { en: 'Spacing must be 50–500 mm.', bn: 'ব্যবধান ৫০–৫০০ মিমি হতে হবে।' },
    err_cover: { en: 'Cover must be 20–75 mm (footing 20–100 mm).', bn: 'কভার ২০–৭৫ মিমি হতে হবে (ফুটিং ২০–১০০ মিমি)।' },
    err_dia: { en: 'Choose a standard bar size (8/10/12/16/20/25 mm).', bn: 'প্রমিত রডের মাপ বেছে নিন (৮/১০/১২/১৬/২০/২৫ মিমি)।' },
    err_count: { en: 'Count must be 1–50.', bn: 'সংখ্যা ১–৫০ হতে হবে।' },
    err_depth: { en: 'Depth must be 150–2000 mm.', bn: 'গভীরতা ১৫০–২০০০ মিমি হতে হবে।' },
    err_beamWidth: { en: 'Beam width must be 100–2000 mm.', bn: 'বিমের প্রস্থ ১০০–২০০০ মিমি হতে হবে।' },
    err_topCount: { en: 'Top bar count must be 1–20.', bn: 'উপরের রডের সংখ্যা ১–২০ হতে হবে।' },
    err_bottomCount: { en: 'Bottom bar count must be 1–20.', bn: 'নিচের রডের সংখ্যা ১–২০ হতে হবে।' },
    err_topDia: { en: 'Choose a standard top bar size.', bn: 'প্রমিত উপরের রডের মাপ বেছে নিন।' },
    err_bottomDia: { en: 'Choose a standard bottom bar size.', bn: 'প্রমিত নিচের রডের মাপ বেছে নিন।' },
    err_stirrupDia: { en: 'Choose a standard stirrup size.', bn: 'প্রমিত স্টিরাপের মাপ বেছে নিন।' },
    err_stirrupSpacing: { en: 'Stirrup spacing must be 50–500 mm.', bn: 'স্টিরাপের ব্যবধান ৫০–৫০০ মিমি হতে হবে।' },
    err_colWidth: { en: 'Column width must be 150–2000 mm.', bn: 'কলামের প্রস্থ ১৫০–২০০০ মিমি হতে হবে।' },
    err_colDepth: { en: 'Column depth must be 150–2000 mm.', bn: 'কলামের গভীরতা ১৫০–২০০০ মিমি হতে হবে।' },
    err_mainCount: { en: 'Main bars must be 4–50.', bn: 'মূল রডের সংখ্যা ৪–৫০ হতে হবে।' },
    err_mainDia: { en: 'Choose a standard main bar size.', bn: 'প্রমিত মূল রডের মাপ বেছে নিন।' },
    err_tieDia: { en: 'Choose a standard tie size.', bn: 'প্রমিত টাইয়ের মাপ বেছে নিন।' },
    err_tieSpacing: { en: 'Tie spacing must be 50–500 mm.', bn: 'টাইয়ের ব্যবধান ৫০–৫০০ মিমি হতে হবে।' },
    err_wastage: { en: 'Wastage must be 0–20%.', bn: 'অপচয় ০–২০% হতে হবে।' },
    err_price: { en: 'Price must be 0–1000 ৳/kg.', bn: 'দাম ০–১০০০ ৳/কেজি হতে হবে।' }
  };

  var state = { lang: 'en', elements: [], wastagePct: 5, pricePerKg: 0, demo: false };
  var lastResult = { slab: null, beam: null, column: null, footing: null };
  var lastInputs = { slab: null, beam: null, column: null, footing: null };

  function t(key) { return (STR[key] && STR[key][state.lang]) || key; }
  function toBn(s) { return String(s).replace(/[0-9]/g, function (d) { return BN_DIGITS[d]; }); }
  function fmtNum(n, dec) {
    var s = Number(n).toLocaleString('en-US', { minimumFractionDigits: dec === undefined ? 2 : dec, maximumFractionDigits: dec === undefined ? 2 : dec });
    return state.lang === 'bn' ? toBn(s) : s;
  }
  function fmtInt(n) {
    var s = Number(n).toLocaleString('en-US');
    return state.lang === 'bn' ? toBn(s) : s;
  }
  function $(id) { return document.getElementById(id); }
  function num(id) { var v = parseFloat($(id).value); return isNaN(v) ? NaN : v; }
  function intVal(id) { var v = parseInt($(id).value, 10); return isNaN(v) ? NaN : v; }

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        if (s.lang === 'en' || s.lang === 'bn') state.lang = s.lang;
        if (Array.isArray(s.elements)) state.elements = s.elements.filter(function (e) {
          return e && typeof e.name === 'string' && typeof e.totalKg === 'number' && ['slab', 'beam', 'column', 'footing'].indexOf(e.type) !== -1;
        });
        if (typeof s.wastagePct === 'number') state.wastagePct = s.wastagePct;
        if (typeof s.pricePerKg === 'number') state.pricePerKg = s.pricePerKg;
        state.demo = !!s.demo;
      }
    } catch (e) { /* corrupted storage: start fresh */ }
  }
  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      lang: state.lang, elements: state.elements,
      wastagePct: state.wastagePct, pricePerKg: state.pricePerKg, demo: state.demo
    }));
  }

  function applyI18n() {
    document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $('lang-toggle').textContent = state.lang === 'en' ? 'বাংলা' : 'English';
  }

  function renderWeightTable() {
    var tbody = $('weight-body');
    tbody.innerHTML = '';
    C.BAR_DIAMETERS.forEach(function (d) {
      var tr = document.createElement('tr');
      var td1 = document.createElement('td'); td1.textContent = fmtInt(d) + ' mm';
      var td2 = document.createElement('td'); td2.textContent = fmtNum(C.barWeightKgPerM(d), 3) + ' kg/m';
      tr.appendChild(td1); tr.appendChild(td2); tbody.appendChild(tr);
    });
  }

  function showErrors(formKey, codes) {
    var box = $(formKey + '-error');
    box.innerHTML = '';
    if (!codes || !codes.length) { box.hidden = true; return; }
    codes.forEach(function (c) {
      var p = document.createElement('p');
      p.textContent = t('err_' + c) || c;
      box.appendChild(p);
    });
    box.hidden = false;
  }

  function resultLine(label, count, diaMm, barLenM, laps, totalLenM, kg) {
    var s = label + ': ' + fmtInt(count) + ' × ' + fmtNum(diaMm, 0) + ' mm × ' + fmtNum(barLenM) + ' ' + t('barLenEach')
      + ' = ' + fmtNum(totalLenM) + ' m → ' + fmtNum(kg) + ' kg';
    if (laps) s += ' (' + fmtInt(laps) + ' ' + t('lapsNote') + ')';
    return s;
  }

  function renderResult(formKey, res) {
    var box = $(formKey + '-result');
    box.innerHTML = '';
    var h = document.createElement('h3'); h.textContent = t('resultTitle'); box.appendChild(h);
    var lines = [];
    if (res.type === 'slab') {
      lines.push(resultLine(t('barsAlongLength'), res.alongLength.count, res.diaMm, res.alongLength.barLengthM, res.alongLength.laps, res.alongLength.totalLengthM, res.alongLength.kg));
      lines.push(resultLine(t('barsAlongWidth'), res.alongWidth.count, res.diaMm, res.alongWidth.barLengthM, res.alongWidth.laps, res.alongWidth.totalLengthM, res.alongWidth.kg));
    } else if (res.type === 'beam') {
      lines.push(resultLine(t('topSteel'), res.top.count, res.top.diaMm, res.top.barLengthM, res.top.laps, res.top.totalLengthM, res.top.kg));
      lines.push(resultLine(t('bottomSteel'), res.bottom.count, res.bottom.diaMm, res.bottom.barLengthM, res.bottom.laps, res.bottom.totalLengthM, res.bottom.kg));
      lines.push(resultLine(t('stirrups'), res.stirrups.count, res.stirrups.diaMm, res.stirrups.barLengthM, 0, res.stirrups.totalLengthM, res.stirrups.kg));
    } else if (res.type === 'column') {
      lines.push(resultLine(t('mainSteel'), res.main.count, res.main.diaMm, res.main.barLengthM, 0, res.main.totalLengthM, res.main.kg));
      lines.push(resultLine(t('ties'), res.ties.count, res.ties.diaMm, res.ties.barLengthM, 0, res.ties.totalLengthM, res.ties.kg));
    } else if (res.type === 'footing') {
      lines.push(resultLine(t('eachWay'), res.perDirection.count, res.diaMm, res.perDirection.barLengthM, res.perDirection.laps, res.perDirection.totalLengthM, res.perDirection.kg) + ' × 2');
    }
    lines.forEach(function (s) { var p = document.createElement('p'); p.textContent = s; box.appendChild(p); });
    var tot = document.createElement('p'); tot.className = 'result-total';
    tot.textContent = t('totalLength') + ': ' + fmtNum(res.totalLengthM) + ' m · ' + t('totalWeight') + ': ' + fmtNum(res.totalKg) + ' kg';
    box.appendChild(tot);
    box.hidden = false;
    $(formKey + '-add').disabled = false;
  }

  function nextName(type) {
    var n = state.elements.filter(function (e) { return e.type === type; }).length + 1;
    var label = { slab: t('tabSlab'), beam: t('tabBeam'), column: t('tabColumn'), footing: t('tabFooting') }[type];
    return label + ' ' + fmtInt(n);
  }

  function addCurrent(type) {
    var res = lastResult[type];
    if (!res) return;
    state.elements.push({ id: 'el-' + Date.now() + '-' + Math.floor(Math.random() * 1e6), name: nextName(type), type: type, totalKg: res.totalKg, inputs: lastInputs[type] });
    state.demo = false;
    save(); renderProject();
    var note = $(type + '-added'); note.textContent = t('addedMsg'); note.hidden = false;
    setTimeout(function () { note.hidden = true; }, 2500);
  }

  function renderProject() {
    var list = $('element-list');
    list.innerHTML = '';
    $('project-empty').hidden = state.elements.length > 0;
    $('project-table-wrap').hidden = state.elements.length === 0;
    state.elements.forEach(function (el) {
      var tr = document.createElement('tr');
      var tdN = document.createElement('td'); tdN.textContent = el.name;
      var tdT = document.createElement('td'); tdT.textContent = { slab: t('tabSlab'), beam: t('tabBeam'), column: t('tabColumn'), footing: t('tabFooting') }[el.type];
      var tdK = document.createElement('td'); tdK.textContent = fmtNum(el.totalKg) + ' kg';
      var tdA = document.createElement('td');
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-small btn-danger'; btn.textContent = t('deleteBtn');
      btn.addEventListener('click', function () {
        state.elements = state.elements.filter(function (e) { return e.id !== el.id; });
        save(); renderProject();
      });
      tdA.appendChild(btn);
      tr.appendChild(tdN); tr.appendChild(tdT); tr.appendChild(tdK); tr.appendChild(tdA);
      list.appendChild(tr);
    });
    var tot = C.projectTotals(state.elements, state.wastagePct, state.pricePerKg);
    $('stat-total').textContent = fmtNum(tot.totalKg) + ' kg';
    $('stat-wastage').textContent = fmtNum(tot.wastageKg) + ' kg';
    $('stat-grand').textContent = fmtNum(tot.grandKg) + ' kg';
    $('stat-cost').textContent = tot.cost === null ? '—' : '৳' + fmtInt(tot.cost);
    $('cost-hint').hidden = tot.cost !== null;
    $('demo-note').hidden = !state.demo;
    $('wastage-input').value = state.wastagePct;
    $('price-input').value = state.pricePerKg || '';
  }

  function loadDemo() {
    state.elements = [
      { id: 'demo-slab', name: 'Slab 1', type: 'slab', totalKg: 302.46, inputs: { lengthM: 6, widthM: 4, diaMm: 12, spacingMm: 150 } },
      { id: 'demo-beam', name: 'Beam 1', type: 'beam', totalKg: 52.54, inputs: { lengthM: 5, widthMm: 250, depthMm: 450, coverMm: 25, topCount: 2, topDiaMm: 12, bottomCount: 3, bottomDiaMm: 16, stirrupDiaMm: 8, stirrupSpacingMm: 150 } },
      { id: 'demo-col', name: 'Column 1', type: 'column', totalKg: 33.6, inputs: { heightM: 3, widthMm: 300, depthMm: 300, coverMm: 25, mainCount: 4, mainDiaMm: 16, tieDiaMm: 8, tieSpacingMm: 150 } }
    ];
    state.demo = true;
    save(); renderProject();
  }

  function exportJSON() {
    var blob = new Blob([JSON.stringify({ app: 'rebar-bd', version: 1, wastagePct: state.wastagePct, pricePerKg: state.pricePerKg, elements: state.elements }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rebar-bd-project.json';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function importJSON(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (!data || data.app !== 'rebar-bd' || !Array.isArray(data.elements)) throw new Error('bad file');
        var els = data.elements.filter(function (e) {
          return e && typeof e.name === 'string' && typeof e.totalKg === 'number' && e.totalKg > 0 && e.totalKg < 1e6
            && ['slab', 'beam', 'column', 'footing'].indexOf(e.type) !== -1;
        });
        if (els.length !== data.elements.length) throw new Error('bad elements');
        var w = typeof data.wastagePct === 'number' ? data.wastagePct : 5;
        var p = typeof data.pricePerKg === 'number' ? data.pricePerKg : 0;
        if (C.validateProjectSettings(w, p).length) throw new Error('bad settings');
        state.elements = els.map(function (e) { return { id: 'el-' + Date.now() + '-' + Math.floor(Math.random() * 1e6), name: e.name, type: e.type, totalKg: e.totalKg, inputs: e.inputs || null }; });
        state.wastagePct = w; state.pricePerKg = p; state.demo = false;
        save(); renderProject();
        $('import-msg').textContent = t('importOk'); $('import-msg').hidden = false;
      } catch (e) {
        $('import-msg').textContent = t('importBad'); $('import-msg').hidden = false;
      }
      setTimeout(function () { $('import-msg').hidden = true; }, 4000);
    };
    reader.readAsText(file);
  }

  function calcSlab() {
    var o = { lengthM: num('slab-length'), widthM: num('slab-width'), diaMm: intVal('slab-dia'), spacingMm: num('slab-spacing') };
    var errs = C.validateSlab(o);
    showErrors('slab', errs);
    if (errs.length) { $('slab-result').hidden = true; $('slab-add').disabled = true; lastResult.slab = null; return; }
    lastInputs.slab = o; lastResult.slab = C.calcSlab(o); renderResult('slab', lastResult.slab);
  }
  function calcBeam() {
    var o = { lengthM: num('beam-length'), widthMm: num('beam-width'), depthMm: num('beam-depth'), coverMm: num('beam-cover'), topCount: intVal('beam-top-count'), topDiaMm: intVal('beam-top-dia'), bottomCount: intVal('beam-bottom-count'), bottomDiaMm: intVal('beam-bottom-dia'), stirrupDiaMm: intVal('beam-stirrup-dia'), stirrupSpacingMm: num('beam-stirrup-spacing') };
    var errs = C.validateBeam(o);
    showErrors('beam', errs);
    if (errs.length) { $('beam-result').hidden = true; $('beam-add').disabled = true; lastResult.beam = null; return; }
    lastInputs.beam = o; lastResult.beam = C.calcBeam(o); renderResult('beam', lastResult.beam);
  }
  function calcColumn() {
    var o = { heightM: num('col-height'), widthMm: num('col-width'), depthMm: num('col-depth'), coverMm: num('col-cover'), mainCount: intVal('col-main-count'), mainDiaMm: intVal('col-main-dia'), tieDiaMm: intVal('col-tie-dia'), tieSpacingMm: num('col-tie-spacing') };
    var errs = C.validateColumn(o);
    showErrors('column', errs);
    if (errs.length) { $('column-result').hidden = true; $('column-add').disabled = true; lastResult.column = null; return; }
    lastInputs.column = o; lastResult.column = C.calcColumn(o); renderResult('column', lastResult.column);
  }
  function calcFooting() {
    var o = { lengthM: num('foot-side'), diaMm: intVal('foot-dia'), spacingMm: num('foot-spacing'), coverMm: num('foot-cover') };
    var errs = C.validateFooting(o);
    showErrors('footing', errs);
    if (errs.length) { $('footing-result').hidden = true; $('footing-add').disabled = true; lastResult.footing = null; return; }
    lastInputs.footing = o; lastResult.footing = C.calcFooting(o); renderResult('footing', lastResult.footing);
  }

  function switchTab(type) {
    document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === type); });
    document.querySelectorAll('.calc-panel').forEach(function (p) { p.hidden = p.id !== 'panel-' + type; });
  }

  function renderAll() { applyI18n(); renderWeightTable(); renderProject(); }

  document.addEventListener('DOMContentLoaded', function () {
    load();
    renderAll();

    $('lang-toggle').addEventListener('click', function () {
      state.lang = state.lang === 'en' ? 'bn' : 'en';
      save(); renderAll();
      // Re-render any visible result in the new language.
      ['slab', 'beam', 'column', 'footing'].forEach(function (k) { if (lastResult[k]) renderResult(k, lastResult[k]); });
    });

    document.querySelectorAll('.tab-btn').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });

    $('slab-form').addEventListener('submit', function (e) { e.preventDefault(); calcSlab(); });
    $('beam-form').addEventListener('submit', function (e) { e.preventDefault(); calcBeam(); });
    $('column-form').addEventListener('submit', function (e) { e.preventDefault(); calcColumn(); });
    $('footing-form').addEventListener('submit', function (e) { e.preventDefault(); calcFooting(); });

    $('slab-add').addEventListener('click', function () { addCurrent('slab'); });
    $('beam-add').addEventListener('click', function () { addCurrent('beam'); });
    $('column-add').addEventListener('click', function () { addCurrent('column'); });
    $('footing-add').addEventListener('click', function () { addCurrent('footing'); });

    $('wastage-input').addEventListener('change', function () {
      var v = parseFloat($('wastage-input').value);
      var errs = C.validateProjectSettings(isNaN(v) ? NaN : v, state.pricePerKg);
      if (errs.length) { $('settings-error').textContent = t('err_wastage'); $('settings-error').hidden = false; $('wastage-input').value = state.wastagePct; return; }
      $('settings-error').hidden = true; state.wastagePct = v; save(); renderProject();
    });
    $('price-input').addEventListener('change', function () {
      var raw = $('price-input').value.trim();
      var v = raw === '' ? 0 : parseFloat(raw);
      var errs = C.validateProjectSettings(state.wastagePct, isNaN(v) ? NaN : v);
      if (errs.length) { $('settings-error').textContent = t('err_price'); $('settings-error').hidden = false; $('price-input').value = state.pricePerKg || ''; return; }
      $('settings-error').hidden = true; state.pricePerKg = v; save(); renderProject();
    });

    $('demo-btn').addEventListener('click', loadDemo);
    $('export-btn').addEventListener('click', exportJSON);
    $('import-btn').addEventListener('click', function () { $('import-file').click(); });
    $('import-file').addEventListener('change', function (e) { importJSON(e.target.files[0]); e.target.value = ''; });
    $('clear-btn').addEventListener('click', function () {
      if (window.confirm(t('confirmClear'))) { state.elements = []; state.demo = false; save(); renderProject(); }
    });
  });
})();
