// Rebar BD — pure reinforcement-steel quantity maths.
// No DOM, no network. Works in the browser (window.RebarCalc) and Node (module.exports).
//
// Engineering basis (planning estimate, NOT a structural design):
//   - Unit weight of a bar: w = d^2 / 162.2  kg/m  (d in mm), from density 7850 kg/m^3.
//     8mm -> 0.395, 10mm -> 0.617, 12mm -> 0.888, 16mm -> 1.578, 20mm -> 2.466, 25mm -> 3.853 kg/m.
//   - Hook / anchorage allowance: 9d at each bar end.
//   - Lap length: 50d per lap; standard bar length 12 m, so bars longer than 12 m need laps.
//   - Stirrup / tie hook: 10d at each end.
//   - Cover is subtracted from stirrup/tie overall size.
// A licensed structural engineer must design real reinforcement. These numbers are
// quantity take-off estimates for budgeting and ordering only.
(function (root) {
  'use strict';

  var BAR_DIAMETERS = [8, 10, 12, 16, 20, 25];
  var STANDARD_BAR_LENGTH_M = 12;
  var LAP_FACTOR = 50; // lap length = 50d
  var HOOK_FACTOR = 9; // hook = 9d
  var STIRRUP_HOOK_FACTOR = 10; // stirrup hook = 10d

  function barWeightKgPerM(diaMm) {
    return (diaMm * diaMm) / 162.2;
  }

  function hookM(diaMm) { return (HOOK_FACTOR * diaMm) / 1000; }
  function lapM(diaMm) { return (LAP_FACTOR * diaMm) / 1000; }
  function stirrupHookM(diaMm) { return (STIRRUP_HOOK_FACTOR * diaMm) / 1000; }

  // Bars longer than a standard 12 m bar need laps: one lap per extra 12 m segment.
  // Returns the total supplied length of one bar including laps.
  function barLengthWithLaps(baseLenM, diaMm) {
    if (baseLenM <= STANDARD_BAR_LENGTH_M) return baseLenM;
    var laps = Math.ceil(baseLenM / STANDARD_BAR_LENGTH_M) - 1;
    return baseLenM + laps * lapM(diaMm);
  }
  function lapCount(baseLenM) {
    if (baseLenM <= STANDARD_BAR_LENGTH_M) return 0;
    return Math.ceil(baseLenM / STANDARD_BAR_LENGTH_M) - 1;
  }

  function isFiniteNumber(v) { return typeof v === 'number' && isFinite(v); }

  // Validation: returns an array of error codes (empty = valid).
  function checkRange(value, min, max, code, errors) {
    if (!isFiniteNumber(value) || value < min || value > max) errors.push(code);
  }
  function validateCommon(o, errors, coverMax) {
    if (o.lengthM !== undefined) checkRange(o.lengthM, 0.1, 100, 'length', errors);
    if (o.widthM !== undefined) checkRange(o.widthM, 0.1, 100, 'width', errors);
    if (o.heightM !== undefined) checkRange(o.heightM, 0.1, 100, 'height', errors);
    if (o.spacingMm !== undefined) checkRange(o.spacingMm, 50, 500, 'spacing', errors);
    if (o.coverMm !== undefined) checkRange(o.coverMm, 20, coverMax || 75, 'cover', errors);
    if (o.diaMm !== undefined && BAR_DIAMETERS.indexOf(o.diaMm) === -1) errors.push('dia');
    if (o.count !== undefined) checkRange(o.count, 1, 50, 'count', errors);
  }

  function validateSlab(o) {
    var e = [];
    validateCommon(o, e);
    checkRange(o.widthM, 0.1, 100, 'width', e);
    return e;
  }
  function validateBeam(o) {
    var e = [];
    validateCommon(o, e);
    checkRange(o.depthMm, 150, 2000, 'depth', e);
    checkRange(o.widthMm, 100, 2000, 'beamWidth', e);
    checkRange(o.topCount, 1, 20, 'topCount', e);
    checkRange(o.bottomCount, 1, 20, 'bottomCount', e);
    if (BAR_DIAMETERS.indexOf(o.topDiaMm) === -1) e.push('topDia');
    if (BAR_DIAMETERS.indexOf(o.bottomDiaMm) === -1) e.push('bottomDia');
    if (BAR_DIAMETERS.indexOf(o.stirrupDiaMm) === -1) e.push('stirrupDia');
    checkRange(o.stirrupSpacingMm, 50, 500, 'stirrupSpacing', e);
    return e;
  }
  function validateColumn(o) {
    var e = [];
    validateCommon(o, e);
    checkRange(o.widthMm, 150, 2000, 'colWidth', e);
    checkRange(o.depthMm, 150, 2000, 'colDepth', e);
    checkRange(o.mainCount, 4, 50, 'mainCount', e);
    if (BAR_DIAMETERS.indexOf(o.mainDiaMm) === -1) e.push('mainDia');
    if (BAR_DIAMETERS.indexOf(o.tieDiaMm) === -1) e.push('tieDia');
    checkRange(o.tieSpacingMm, 50, 500, 'tieSpacing', e);
    return e;
  }
  function validateFooting(o) {
    var e = [];
    validateCommon(o, e, 100);
    return e;
  }

  // ---- Calculators (inputs already validated) ----
  function calcSlab(o) {
    var alongLenCount = Math.floor((o.widthM * 1000) / o.spacingMm) + 1;
    var alongWidCount = Math.floor((o.lengthM * 1000) / o.spacingMm) + 1;
    var barLenL = o.lengthM + 2 * hookM(o.diaMm);
    var barLenW = o.widthM + 2 * hookM(o.diaMm);
    var lenL = alongLenCount * barLengthWithLaps(barLenL, o.diaMm);
    var lenW = alongWidCount * barLengthWithLaps(barLenW, o.diaMm);
    var w = barWeightKgPerM(o.diaMm);
    return {
      type: 'slab',
      alongLength: { count: alongLenCount, barLengthM: round2(barLenL), laps: lapCount(barLenL), totalLengthM: round2(lenL), kg: round2(lenL * w) },
      alongWidth: { count: alongWidCount, barLengthM: round2(barLenW), laps: lapCount(barLenW), totalLengthM: round2(lenW), kg: round2(lenW * w) },
      totalLengthM: round2(lenL + lenW),
      totalKg: round2((lenL + lenW) * w),
      diaMm: o.diaMm, spacingMm: o.spacingMm
    };
  }

  function calcBeam(o) {
    var wTop = barWeightKgPerM(o.topDiaMm);
    var wBot = barWeightKgPerM(o.bottomDiaMm);
    var wSt = barWeightKgPerM(o.stirrupDiaMm);
    var topBarLen = o.lengthM + 2 * hookM(o.topDiaMm);
    var botBarLen = o.lengthM + 2 * hookM(o.bottomDiaMm);
    var topLen = o.topCount * barLengthWithLaps(topBarLen, o.topDiaMm);
    var botLen = o.bottomCount * barLengthWithLaps(botBarLen, o.bottomDiaMm);
    var stirrupCount = Math.floor((o.lengthM * 1000) / o.stirrupSpacingMm) + 1;
    var stirrupLen = (2 * ((o.widthMm - 2 * o.coverMm) + (o.depthMm - 2 * o.coverMm))) / 1000
      + 2 * stirrupHookM(o.stirrupDiaMm);
    var stirrupTotalLen = stirrupCount * stirrupLen;
    return {
      type: 'beam',
      top: { count: o.topCount, diaMm: o.topDiaMm, barLengthM: round2(topBarLen), laps: lapCount(topBarLen), totalLengthM: round2(topLen), kg: round2(topLen * wTop) },
      bottom: { count: o.bottomCount, diaMm: o.bottomDiaMm, barLengthM: round2(botBarLen), laps: lapCount(botBarLen), totalLengthM: round2(botLen), kg: round2(botLen * wBot) },
      stirrups: { count: stirrupCount, diaMm: o.stirrupDiaMm, barLengthM: round2(stirrupLen), totalLengthM: round2(stirrupTotalLen), kg: round2(stirrupTotalLen * wSt) },
      totalLengthM: round2(topLen + botLen + stirrupTotalLen),
      totalKg: round2(topLen * wTop + botLen * wBot + stirrupTotalLen * wSt)
    };
  }

  function calcColumn(o) {
    var wMain = barWeightKgPerM(o.mainDiaMm);
    var wTie = barWeightKgPerM(o.tieDiaMm);
    // One 50d splice lap per main bar (column-to-column splice).
    var mainBarLen = o.heightM + lapM(o.mainDiaMm);
    var mainLen = o.mainCount * mainBarLen;
    var tieCount = Math.floor((o.heightM * 1000) / o.tieSpacingMm) + 1;
    var tieLen = (2 * ((o.widthMm - 2 * o.coverMm) + (o.depthMm - 2 * o.coverMm))) / 1000
      + 2 * stirrupHookM(o.tieDiaMm);
    var tieTotalLen = tieCount * tieLen;
    return {
      type: 'column',
      main: { count: o.mainCount, diaMm: o.mainDiaMm, barLengthM: round2(mainBarLen), totalLengthM: round2(mainLen), kg: round2(mainLen * wMain) },
      ties: { count: tieCount, diaMm: o.tieDiaMm, barLengthM: round2(tieLen), totalLengthM: round2(tieTotalLen), kg: round2(tieTotalLen * wTie) },
      totalLengthM: round2(mainLen + tieTotalLen),
      totalKg: round2(mainLen * wMain + tieTotalLen * wTie)
    };
  }

  function calcFooting(o) {
    // Square footing: bars both ways, clear span = side - 2x cover.
    var clearMm = o.lengthM * 1000 - 2 * o.coverMm;
    var count = Math.floor(clearMm / o.spacingMm) + 1;
    var barLen = o.lengthM - (2 * o.coverMm) / 1000 + 2 * hookM(o.diaMm);
    var totalLen = 2 * count * barLengthWithLaps(barLen, o.diaMm);
    var w = barWeightKgPerM(o.diaMm);
    return {
      type: 'footing',
      perDirection: { count: count, barLengthM: round2(barLen), laps: lapCount(barLen), totalLengthM: round2(count * barLengthWithLaps(barLen, o.diaMm)), kg: round2(count * barLengthWithLaps(barLen, o.diaMm) * w) },
      totalLengthM: round2(totalLen),
      totalKg: round2(totalLen * w),
      diaMm: o.diaMm, spacingMm: o.spacingMm
    };
  }

  // Project totals: elements = [{name, type, totalKg}], wastage %, price per kg (0 = unknown).
  function projectTotals(elements, wastagePct, pricePerKg) {
    var totalKg = elements.reduce(function (s, el) { return s + (el.totalKg || 0); }, 0);
    var wastageKg = totalKg * (wastagePct / 100);
    var grandKg = totalKg + wastageKg;
    var cost = pricePerKg > 0 ? grandKg * pricePerKg : null;
    return {
      totalKg: round2(totalKg),
      wastageKg: round2(wastageKg),
      grandKg: round2(grandKg),
      cost: cost === null ? null : Math.round(cost)
    };
  }

  function validateProjectSettings(wastagePct, pricePerKg) {
    var e = [];
    checkRange(wastagePct, 0, 20, 'wastage', e);
    checkRange(pricePerKg, 0, 1000, 'price', e);
    return e;
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  var api = {
    BAR_DIAMETERS: BAR_DIAMETERS,
    STANDARD_BAR_LENGTH_M: STANDARD_BAR_LENGTH_M,
    barWeightKgPerM: barWeightKgPerM,
    barLengthWithLaps: barLengthWithLaps,
    lapCount: lapCount,
    validateSlab: validateSlab,
    validateBeam: validateBeam,
    validateColumn: validateColumn,
    validateFooting: validateFooting,
    validateProjectSettings: validateProjectSettings,
    calcSlab: calcSlab,
    calcBeam: calcBeam,
    calcColumn: calcColumn,
    calcFooting: calcFooting,
    projectTotals: projectTotals,
    round2: round2
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RebarCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
