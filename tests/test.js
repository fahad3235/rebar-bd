// Node unit tests for Rebar BD calc.js. Run: node tests/test.js
// Expected values below are hand-computed independently (see TEST_RESULTS.md).
const C = require('../js/calc.js');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra !== undefined ? ' :: ' + extra : '')); }
}
function approx(a, b, tol) { return Math.abs(a - b) <= (tol || 0.011); }

// ---- Bar weights (d^2 / 162.2) ----
check('8mm bar = 0.395 kg/m', approx(C.barWeightKgPerM(8), 0.395, 0.001), C.barWeightKgPerM(8));
check('10mm bar = 0.617 kg/m', approx(C.barWeightKgPerM(10), 0.617, 0.001), C.barWeightKgPerM(10));
check('12mm bar = 0.888 kg/m', approx(C.barWeightKgPerM(12), 0.888, 0.001), C.barWeightKgPerM(12));
check('16mm bar = 1.578 kg/m', approx(C.barWeightKgPerM(16), 1.578, 0.001), C.barWeightKgPerM(16));
check('20mm bar = 2.466 kg/m', approx(C.barWeightKgPerM(20), 2.466, 0.001), C.barWeightKgPerM(20));
check('25mm bar = 3.853 kg/m', approx(C.barWeightKgPerM(25), 3.853, 0.001), C.barWeightKgPerM(25));

// ---- Laps ----
check('bar 6.216m needs 0 laps', C.lapCount(6.216) === 0);
check('bar 12m needs 0 laps', C.lapCount(12) === 0);
check('bar 12.01m needs 1 lap', C.lapCount(12.01) === 1);
check('bar 13.216m needs 1 lap', C.lapCount(13.216) === 1);
check('bar 24.5m needs 2 laps', C.lapCount(24.5) === 2);
check('13.216m 12mm bar + lap = 13.816m', approx(C.barLengthWithLaps(13.216, 12), 13.816), C.barLengthWithLaps(13.216, 12));

// ---- Slab 6m x 4m, 12mm @ 150mm (hand-computed) ----
const slab = C.calcSlab({ lengthM: 6, widthM: 4, diaMm: 12, spacingMm: 150 });
check('slab along-length count 27', slab.alongLength.count === 27, JSON.stringify(slab.alongLength));
check('slab along-length bar 6.22m', approx(slab.alongLength.barLengthM, 6.22), slab.alongLength.barLengthM);
check('slab along-length total 167.83m', approx(slab.alongLength.totalLengthM, 167.83), slab.alongLength.totalLengthM);
check('slab along-length 149.00kg', approx(slab.alongLength.kg, 149.0, 0.05), slab.alongLength.kg);
check('slab along-width count 41', slab.alongWidth.count === 41, JSON.stringify(slab.alongWidth));
check('slab along-width bar 4.22m', approx(slab.alongWidth.barLengthM, 4.22), slab.alongWidth.barLengthM);
check('slab along-width 153.46kg', approx(slab.alongWidth.kg, 153.46, 0.05), slab.alongWidth.kg);
check('slab total 340.69m', approx(slab.totalLengthM, 340.69), slab.totalLengthM);
check('slab total 302.46kg', approx(slab.totalKg, 302.46, 0.05), slab.totalKg);
check('slab 13m bar gets 1 lap', C.calcSlab({ lengthM: 13, widthM: 4, diaMm: 12, spacingMm: 150 }).alongLength.laps === 1);

// ---- Beam 5m, 250x450, cover 25, top 2x12, bottom 3x16, stirrup 8mm @150 ----
const beam = C.calcBeam({ lengthM: 5, widthMm: 250, depthMm: 450, coverMm: 25, topCount: 2, topDiaMm: 12, bottomCount: 3, bottomDiaMm: 16, stirrupDiaMm: 8, stirrupSpacingMm: 150 });
check('beam top 9.26kg', approx(beam.top.kg, 9.26, 0.05), beam.top.kg);
check('beam bottom 25.04kg', approx(beam.bottom.kg, 25.04, 0.05), beam.bottom.kg);
check('beam stirrup count 34', beam.stirrups.count === 34, beam.stirrups.count);
check('beam stirrup length 1.36m', approx(beam.stirrups.barLengthM, 1.36), beam.stirrups.barLengthM);
check('beam stirrup 18.24kg', approx(beam.stirrups.kg, 18.24, 0.05), beam.stirrups.kg);
check('beam total 52.54kg', approx(beam.totalKg, 52.54, 0.05), beam.totalKg);

// ---- Column 3m, 300x300, cover 25, main 4x16, ties 8mm @150 ----
const col = C.calcColumn({ heightM: 3, widthMm: 300, depthMm: 300, coverMm: 25, mainCount: 4, mainDiaMm: 16, tieDiaMm: 8, tieSpacingMm: 150 });
check('column main 23.99kg', approx(col.main.kg, 23.99, 0.05), col.main.kg);
check('column main bar 3.80m (incl 50d lap)', approx(col.main.barLengthM, 3.8), col.main.barLengthM);
check('column tie count 21', col.ties.count === 21, col.ties.count);
check('column tie length 1.16m', approx(col.ties.barLengthM, 1.16), col.ties.barLengthM);
check('column ties 9.61kg', approx(col.ties.kg, 9.61, 0.05), col.ties.kg);
check('column total 33.60kg', approx(col.totalKg, 33.6, 0.05), col.totalKg);

// ---- Footing 1.5m square, 12mm @150, cover 50 ----
const foot = C.calcFooting({ lengthM: 1.5, diaMm: 12, spacingMm: 150, coverMm: 50 });
check('footing per-direction count 10', foot.perDirection.count === 10, foot.perDirection.count);
check('footing bar length 1.62m', approx(foot.perDirection.barLengthM, 1.62), foot.perDirection.barLengthM);
check('footing total 32.32m', approx(foot.totalLengthM, 32.32), foot.totalLengthM);
check('footing total 28.69kg', approx(foot.totalKg, 28.69, 0.05), foot.totalKg);

// ---- Project totals ----
const tot = C.projectTotals([{ totalKg: 52.54 }, { totalKg: 33.6 }], 5, 95);
check('project total 86.14kg', approx(tot.totalKg, 86.14), tot.totalKg);
check('project wastage 4.31kg', approx(tot.wastageKg, 4.31), tot.wastageKg);
check('project grand 90.45kg', approx(tot.grandKg, 90.45), tot.grandKg);
check('project cost 8592 Tk', tot.cost === 8592, tot.cost);
const totNoPrice = C.projectTotals([{ totalKg: 10 }], 0, 0);
check('project no price -> cost null', totNoPrice.cost === null && totNoPrice.grandKg === 10);
check('project empty -> zeros', C.projectTotals([], 5, 95).totalKg === 0);

// ---- Validation ----
check('slab spacing 40 rejected', C.validateSlab({ lengthM: 6, widthM: 4, diaMm: 12, spacingMm: 40 }).includes('spacing'));
check('slab spacing 150 accepted', C.validateSlab({ lengthM: 6, widthM: 4, diaMm: 12, spacingMm: 150 }).length === 0);
check('slab length 0 rejected', C.validateSlab({ lengthM: 0, widthM: 4, diaMm: 12, spacingMm: 150 }).includes('length'));
check('slab dia 14 rejected', C.validateSlab({ lengthM: 6, widthM: 4, diaMm: 14, spacingMm: 150 }).includes('dia'));
check('beam depth 100 rejected', C.validateBeam({ lengthM: 5, widthMm: 250, depthMm: 100, coverMm: 25, topCount: 2, topDiaMm: 12, bottomCount: 3, bottomDiaMm: 16, stirrupDiaMm: 8, stirrupSpacingMm: 150 }).includes('depth'));
check('beam topCount 0 rejected', C.validateBeam({ lengthM: 5, widthMm: 250, depthMm: 450, coverMm: 25, topCount: 0, topDiaMm: 12, bottomCount: 3, bottomDiaMm: 16, stirrupDiaMm: 8, stirrupSpacingMm: 150 }).includes('topCount'));
check('column mainCount 3 rejected', C.validateColumn({ heightM: 3, widthMm: 300, depthMm: 300, coverMm: 25, mainCount: 3, mainDiaMm: 16, tieDiaMm: 8, tieSpacingMm: 150 }).includes('mainCount'));
check('column mainCount 4 accepted', C.validateColumn({ heightM: 3, widthMm: 300, depthMm: 300, coverMm: 25, mainCount: 4, mainDiaMm: 16, tieDiaMm: 8, tieSpacingMm: 150 }).length === 0);
check('footing cover 50 accepted', C.validateFooting({ lengthM: 1.5, diaMm: 12, spacingMm: 150, coverMm: 50 }).length === 0);
check('footing cover 150 rejected', C.validateFooting({ lengthM: 1.5, diaMm: 12, spacingMm: 150, coverMm: 150 }).includes('cover'));
check('wastage 25 rejected', C.validateProjectSettings(25, 95).includes('wastage'));
check('price -1 rejected', C.validateProjectSettings(5, -1).includes('price'));
check('settings 5%/95 accepted', C.validateProjectSettings(5, 95).length === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
