// 运行：node lecture_notes/checks/calc-P-15.mjs
import assert from 'node:assert/strict';

let assertions = 0;
function close(actual, expected, label, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} ≠ ${expected}`);
  assertions++;
}
function check(condition, label) {
  assert.ok(condition, label);
  assertions++;
}
const total = (values) => values.reduce((sum, value) => sum + value, 0);
const state = (p, v) => ({ p, v, workScale: p * v }); // kPa × L = J
const energy = ({ workScale }) => 1.5 * workScale; // monatomic ideal gas
const step = (name) => console.log(`PASS ${name}`);

{
  const freezing = 273.15;
  close(250 - freezing, -23.15, 'D1: reverse Celsius transfer');
  close(2.5 / 1_000_000, 2.5e-6, 'D1: mL as cubic meters', 1e-18);
  const leftPressure = 99_000;
  close(leftPressure + 1000 * 10 * 0.1, 100_000, 'D2: pressure at equal level');
  const first = state(150, 1);
  const second = state(80, 2);
  check(second.workScale > first.workScale, 'D3: temperature and average kinetic energy rise at fixed n');
  close(energy(second) - energy(first), 15, 'D3: monatomic internal energy');
  close(40 + (-70), -30, 'D4: inbound-work convention');
  close(-70 - (-40), -30, 'D4: outbound-work convention');
  step('D1–D4: inverse units, hydrostatic pressure and sign conventions');
}

{
  const fraction = 1 / 1000;
  const volumeOfOil = ((1.20 / 60) * 1e-6) * fraction;
  const side = 0.01;
  const area = (110 + 30 / 2) * side ** 2;
  const diameter = volumeOfOil / area;
  const rho = 890;
  const molarMass = 0.282;
  const avogadro = 6.02e23;
  const separateMoleculeMass = molarMass / avogadro;
  const moleculeCount = rho * volumeOfOil / separateMoleculeMass;
  close(volumeOfOil / fraction * 60 * 1e6, 1.2, 'E1: reconstruct calibrated drop volume');
  close(area * 1e4, 125, 'E1: grid area');
  close(diameter * 1e9, 1.6, 'E1: thickness in nm');
  close((volumeOfOil / (130 * side ** 2)) * 1e9, 20 / 13, 'E1: minimum thickness');
  close((volumeOfOil / (120 * side ** 2)) * 1e9, 5 / 3, 'E1: maximum thickness');
  close(rho * volumeOfOil * 1e8, 1.78, 'E1: oil mass');
  close((rho * volumeOfOil / molarMass) * 1e8, 6.31, 'E1: oil moles', 0.01);
  close(moleculeCount / 1e16, 3.8, 'E1: molecule count', 0.01);
  const dropVolumeS1 = 0.8 * 1e-6 / 40 / 800;
  const estimate = dropVolumeS1 / (100 * side ** 2);
  close(estimate * 1e9, 2.5, 'S1: independently recomputed film thickness');
  close(dropVolumeS1 / (200 * side ** 2) / estimate, 0.5, 'S1: double area');
  step('例 1、S1: grid and uncertainty endpoints, molecule count by single molecule mass');
}

{
  const airPressure = 100_000;
  const g = 10;
  const area = 20 / 10_000;
  const floor = 280;
  const roof = 500;
  const expected = [
    { p: 120, v: 360, t: 300, mass: 4 },
    { p: 140, v: 2160 / 7, t: 300, mass: 8 },
    { p: 140, v: 360, t: 350, mass: 8 },
  ];
  for (const { p, v, t, mass } of expected) {
    close((p * 1000 - airPressure) * area, mass * g, 'E2: back-substitution in force balance');
    close(p * v / t, 144, 'E2: conserved pV/T');
    check(v > floor && v < roof, 'E2: free piston admissible');
  }
  const externalPressureAtHigherLoad = airPressure + (12 * g) / area;
  const freeHigherVolume = 120_000 * 360 / externalPressureAtHigherLoad;
  check(freeHigherVolume < floor, 'E2: unattainable free piston');
  close(freeHigherVolume, 270, 'E2: unattainable candidate volume');
  const atStopPressure = 120_000 * 360 / floor;
  const support = airPressure * area + 12 * g - atStopPressure * area;
  close(atStopPressure / 1000, 1080 / 7, 'E2: actual pressure at the stop');
  close(support, 80 / 7, 'E2: positive upward support');
  const contactMass = (atStopPressure - airPressure) * area / g;
  close((airPressure + (contactMass * g) / area) * floor, 120_000 * 360, 'E2: threshold gives zero support');
  check((airPressure + ((contactMass - 0.5) * g) / area) * floor < 120_000 * 360,
    'E2: below contact threshold the free volume is larger');
  step('例 2: all states checked against force balances, state equation and admissible travel');
}

function straightLine(points) {
  const n = points.length;
  const sx = total(points.map(([x]) => x));
  const sy = total(points.map(([, y]) => y));
  const sxx = total(points.map(([x]) => x ** 2));
  const sxy = total(points.map(([x, y]) => x * y));
  const slope = (n * sxy - sx * sy) / (n * sxx - sx ** 2);
  return { slope, intercept: (sy - slope * sx) / n };
}

{
  const measuredVolumes = [16, 21, 26, 36, 46];
  const observed = [80, 44, 20, -10, -28];
  const absolute = observed.map((p) => p + 100);
  const reversedAxes = straightLine(absolute.map((p, i) => [1 / p, measuredVolumes[i]]));
  close(reversedAxes.intercept, -4, 'E3: multi-point intercept');
  close(reversedAxes.slope, 3600, 'E3: all-point raw-volume slope', 1e-8);
  const corrected = measuredVolumes.map((v) => v - reversedAxes.intercept);
  const direct = straightLine(corrected.map((v, i) => [1 / v, absolute[i]]));
  close(direct.intercept, 0, 'E3: corrected intercept');
  close(direct.slope, 3600, 'E3: all-point reciprocal-volume slope', 1e-8);
  absolute.forEach((p, i) => close(p * corrected[i], 3600, 'E3: multiplication check'));
  close(absolute[0] * measuredVolumes[0], 2880, 'E3: raw first product');
  close(absolute.at(-1) * measuredVolumes.at(-1), 3312, 'E3: raw final product');
  close(direct.slope / 1000, 3.60, 'E3: slope in joules');
  const alternate = straightLine([[1 / 180, 10], [1 / 120, 20]]);
  close(-alternate.intercept, 10, 'S2: dead volume from inverse calibration');
  close(alternate.slope / (30 - alternate.intercept) - 100, -10, 'S2: predicted gauge pressure');
  step('例 3、S2: independent reciprocal regression, residuals and pressure reference');
}

function workByMidpoints(first, last, panels = 250) {
  const deltaVol = (last.v - first.v) / panels;
  return deltaVol * total(Array.from({ length: panels }, (_, i) => first.p + (last.p - first.p) * ((i + 0.5) / panels)));
}

function segment(first, last) {
  const work = workByMidpoints(first, last);
  const deltaU = energy(last) - energy(first);
  return { deltaU, work, heat: deltaU + work };
}

{
  const a = state(120, 2);
  const b = state(120, 5);
  const c = state(80, 5);
  const diagonal = segment(a, c);
  const first = segment(a, b);
  const second = segment(b, c);
  const backwards = segment(c, a);
  close(diagonal.deltaU, 240, 'E4: shared state difference');
  close(diagonal.work, 300, 'E4: integrated sloping path');
  close(diagonal.heat, 540, 'E4: diagonal net heat');
  close(first.deltaU, 540, 'E4: isobaric state energy difference');
  close(first.heat, 900, 'E4: isobaric heat uptake');
  close(second.work, 0, 'E4: isochoric volume work');
  close(second.heat, -300, 'E4: isochoric heat loss');
  close(first.heat + second.heat, 600, 'E4: combined heat');
  close(first.work + second.work - diagonal.work, 60, 'E4: triangle area');
  for (const key of ['work', 'deltaU', 'heat']) close(backwards[key], -diagonal[key], `E4: reverse ${key}`);
  const forward = segment(state(90, 2), state(90, 3));
  close(forward.work, 90, 'S3: isobaric work');
  close(forward.deltaU, 135, 'S3: temperature change from pV');
  close(forward.heat, 225, 'S3: heat');
  const reverse = segment(state(90, 3), state(90, 2));
  for (const key of ['work', 'deltaU', 'heat']) close(reverse[key], -forward[key], `S3: reverse ${key}`);
  step('例 4、S3: numerical p–V integration, reverse process, heat and work balances');
}

{
  const initial = state(100, 2);
  const intermediate = state(162.5, 1.6);
  const last = state(137.5, 1.6);
  close(energy(initial), 300, 'E5: initial internal energy');
  close(energy(intermediate) - energy(initial), 90, 'E5: measured adiabatic work');
  close(intermediate.workScale / initial.workScale, 1.3, 'E5: relative compression temperature');
  const afterAbsorbing = state(187.5, 1.6);
  close(energy(afterAbsorbing) - energy(intermediate), 60, 'E5: isochoric absorption');
  close(energy(last) - energy(afterAbsorbing), -120, 'E5: isochoric release');
  close(last.workScale / initial.workScale, 1.1, 'E5: relative final temperature');
  close(energy(last) - energy(initial), 30, 'E5: full energy reconciliation');
  const entropyChangePerNR = 1.5 * Math.log(intermediate.workScale / initial.workScale) + Math.log(intermediate.v / initial.v);
  check(entropyChangePerNR > 0, 'E5: specified adiabatic end states consistent with irreversibility');
  step('例 5: back-substitution of measured energy and fixed-volume terminal states');
}

{
  const cycle = [state(200, 1), state(400, 1), state(400, 2), state(200, 2)];
  const temps = [200, 400, 800, 400];
  const hot = 900;
  const cold = 150;
  const legs = cycle.map((first, i) => segment(first, cycle[(i + 1) % cycle.length]));
  const expected = [[300, 0, 300], [600, 400, 1000], [-600, 0, -600], [-300, -200, -500]];
  legs.forEach(({ deltaU, work, heat }, i) => {
    close(cycle[i].workScale, temps[i], 'E6: temperature with nR=1');
    close(deltaU, expected[i][0], 'E6: internal energy change');
    close(work, expected[i][1], 'E6: integrated segment work');
    close(heat, expected[i][2], 'E6: segment heat');
    const j = (i + 1) % cycle.length;
    check(heat > 0 ? Math.max(temps[i], temps[j]) < hot : Math.min(temps[i], temps[j]) > cold,
      'E6: reservoir versus whole-leg temperature range');
  });
  const signedArea = 0.5 * total(cycle.map(({ v, p }, i) => {
    const next = cycle[(i + 1) % cycle.length];
    return p * next.v - v * next.p;
  }));
  const absorbed = total(legs.filter(({ heat }) => heat > 0).map(({ heat }) => heat));
  const rejected = -total(legs.filter(({ heat }) => heat < 0).map(({ heat }) => heat));
  close(total(legs.map(({ deltaU }) => deltaU)), 0, 'E6: closed internal energy');
  close(signedArea, 200, 'E6: signed polygon area');
  close(absorbed, 1300, 'E6: absorbed heat');
  close(rejected, 1100, 'E6: rejected heat');
  close(absorbed - rejected, signedArea, 'E6: energy conservation');
  close(signedArea / absorbed, 2 / 13, 'E6: engine efficiency');
  check(signedArea / absorbed < 1 - cold / hot, 'E6: below theoretical two-bath bound');
  const gasEntropy = total(cycle.map((first, i) => {
    const last = cycle[(i + 1) % cycle.length];
    return 1.5 * Math.log(last.workScale / first.workScale) + Math.log(last.v / first.v);
  }));
  close(gasEntropy, 0, 'E6: gas entropy state function');
  close(gasEntropy - absorbed / hot + rejected / cold, 53 / 9, 'E6: total entropy production');
  check(-200 / hot < 0, 'E6: single-bath cycle entropy counterexample');
  close(1100 + 200, 1300, 'S4: energy balance for proposed reverse machine');
  close(1300 / hot - 1100 / cold, -53 / 9, 'S4: impossible heat-pump entropy account');
  step('例 6、S4: segment integration, polygon area, reservoir direction, entropy reconciliation');
}

console.log(`P-15 独立复算通过 ${assertions} 条断言`);
