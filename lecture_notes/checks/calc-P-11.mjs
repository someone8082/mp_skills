#!/usr/bin/env node
import assert from 'node:assert/strict';

function close(actual, expected, label, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) < tolerance, label + ': ' + actual + ' ≠ ' + expected);
}

function parallel(a, b) {
  return 1 / (1 / a + 1 / b);
}

function pass(label, verify) {
  verify();
  console.log('PASS ' + label);
}

function fitVoltage(samples) {
  const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const meanI = mean(samples.map(([current]) => current));
  const meanU = mean(samples.map(([, voltage]) => voltage));
  const covariance = mean(samples.map(([current, voltage]) => (current - meanI) * (voltage - meanU)));
  const variance = mean(samples.map(([current]) => (current - meanI) ** 2));
  const slope = covariance / variance;
  return { intercept: meanU - slope * meanI, resistance: -slope };
}

pass('D1–D4', () => {
  close(0.30 * 4.0, 1.2, 'D1: integrated charge');
  assert.ok(-(-1) > 0, 'D1: electron charge and drift reverse signs');
  close(0.4 * 5 * 3, 6, 'D2: charge times energy per charge');
  close(6 / 5, 1.2, 'D2: average power');
  close(4 * 0.30, 1.2, 'D3: resistance and axis');
  close(0.25 * 1.2, 0.30, 'D3: inverse slope');
  const node = new Map([['A', 'ab'], ['B', 'ab'], ['D', 'd']]);
  const junctionVoltage = new Map([['ab', 6], ['d', 0]]);
  const v = (n) => junctionVoltage.get(node.get(n));
  assert.deepEqual([node.get('A'), node.get('D')], [node.get('B'), node.get('D')]);
  close(v('A') - v('B'), 0, 'D4: equipotential');
});

pass('例 1：用电流二次式和负载扫描独立复核', () => {
  const supply = 6;
  const r = 2;
  const power = (i) => supply * i - r * i ** 2;
  const candidates = Array.from({ length: 1001 }, (_, index) => 1 + index / 1000);
  const maxAt = candidates.reduce((best, value) => power(value) > power(best) ? value : best);
  close(maxAt, 1.5, 'current at peak');
  close(power(maxAt), 4.5, 'peak output');
  close(supply - r * maxAt, 3, 'terminal voltage at peak');
  close(power(maxAt) / (supply * maxAt), 0.5, 'efficiency at peak');
  const bestEfficiencyCurrent = Math.min(...candidates);
  close(power(bestEfficiencyCurrent) / (supply * bestEfficiencyCurrent), 2 / 3, 'best efficiency');
  close(power(bestEfficiencyCurrent), 4, 'output at best efficiency');
  close(power(supply / 5), 4.32, 'constrained max at R=3');
  close(power(0), 0, 'open circuit');
  close(power(supply / r), 0, 'short circuit');
  assert.ok(power(supply / 6) < power(supply / 5), 'right of constrained optimum');
});

pass('例 2：二分伏安点并用差商检验工作点', () => {
  const voltageOfSource = (i) => 4 - 2 * i;
  const voltageOfBulb = (i) => i + i ** 2;
  function intersect(load) {
    let low = 0;
    let high = 2;
    for (let index = 0; index < 45; index += 1) {
      const mid = (low + high) / 2;
      if (voltageOfSource(mid) > load(mid)) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  }
  const ib = intersect(voltageOfBulb);
  close(ib, 1, 'bulb current');
  close(voltageOfSource(ib) / ib, 2, 'bulb static resistance');
  close(voltageOfSource(ib) * ib, 2, 'bulb power');
  const step = 1e-4;
  close((voltageOfBulb(ib + step) - voltageOfBulb(ib - step)) / (2 * step), 3, 'differential resistance');
  close(voltageOfSource(intersect((current) => 4 * current)), 8 / 3, 'fixed resistor');
});

const bridgeArms = [
  ['AB', 'A', 'B', 2], ['BD', 'B', 'D', 4], ['AC', 'A', 'C', 3],
  ['CD', 'C', 'D', 6], ['BC', 'B', 'C', 5],
];

function simulateBridge(faultArm, faultType) {
  const operating = new Map([['A', 12], ['D', 0]]);
  let dividerLeft = 'B';
  let dividerRight = 'C';
  if (faultType === 'short' && faultArm === 'BC') {
    dividerRight = dividerLeft;
  } else if (faultType === 'short') {
    const [, left, right] = bridgeArms.find(([name]) => name === faultArm);
    const fixed = operating.has(left) ? left : right;
    const midpoint = fixed === left ? right : left;
    operating.set(midpoint, operating.get(fixed));
  }
  const allArms = bridgeArms.filter(([id]) => id !== faultArm).map(([, left, right, resistance]) => (
    [left === 'C' ? dividerRight : left, right === 'C' ? dividerRight : right, resistance]
  ));
  const unknowns = [...new Set([dividerLeft, dividerRight])].filter((name) => !operating.has(name));
  const rows = unknowns.map((unknown) => {
    const coefficients = unknowns.map(() => 0);
    let target = 0;
    const row = unknowns.indexOf(unknown);
    for (const [left, right, resistance] of allArms) {
      if (left === right || (left !== unknown && right !== unknown)) continue;
      const other = left === unknown ? right : left;
      const conductance = 1 / resistance;
      coefficients[row] += conductance;
      if (operating.has(other)) target += operating.get(other) * conductance;
      else coefficients[unknowns.indexOf(other)] -= conductance;
    }
    return [...coefficients, target];
  });
  if (rows.length === 1) {
    const [[a, c]] = rows;
    operating.set(unknowns[0], c / a);
  }
  if (rows.length === 2) {
    const [[a, b, c], [d, e, f]] = rows;
    operating.set(unknowns[0], (c * e - b * f) / (a * e - b * d));
    operating.set(unknowns[1], (a * f - c * d) / (a * e - b * d));
  }
  return [operating.get(dividerLeft), operating.get(dividerRight)];
}

pass('例 3：用节点法穷举 10 种单故障', () => {
  const [normalB, normalC] = simulateBridge();
  close(normalB, 8, 'normal B');
  close(normalC, 8, 'normal C');
  close((normalB - normalC) / 5, 0, 'bridge current');
  close(12 / ((12 - normalB) / 2 + (12 - normalC) / 3), 3.6, 'equivalent resistance');
  const states = bridgeArms.flatMap(([arm]) => ['open', 'short'].map((type) => (
    { arm, type, voltages: simulateBridge(arm, type) }
  )));
  const matches = states.filter(({ voltages: [b, c] }) => (
    Math.abs(b - 100 / 9) < 1e-9 && Math.abs(c - 80 / 9) < 1e-9
  ));
  assert.equal(matches.length, 1);
  assert.equal(matches[0].arm, 'BD');
  assert.equal(matches[0].type, 'open');
  const bc = (100 / 9 - 80 / 9) / 5;
  close((12 - 100 / 9) / 2, bc, 'B current conservation');
  close(bc + (12 - 80 / 9) / 3, (80 / 9) / 6, 'C current conservation');
});

pass('例 4：表头配阻、伏安表电流分配与可达端点', () => {
  const galvanometer = 50;
  const shunt = 50 / 99;
  const multiplier = 1450;
  close(0.20 * parallel(galvanometer, shunt), 0.10, 'shunt loaded voltage');
  close(3 / (galvanometer + multiplier), 0.002, 'multiplier full scale');
  const spacing = 0.25;
  const rho = (12 - 8) / spacing * Math.PI * (0.0002 ** 2);
  close(rho, 2.0106192982974676e-6, 'wire resistivity', 1e-15);
  for (const [length, readingVoltage, readingCurrent, rWire] of [
    [0.50, 0.80, 0.110, 8], [0.75, 1.20, 0.115, 12],
  ]) {
    const area = Math.PI * 0.0002 ** 2;
    close(rho * length / area, rWire, 'wire resistance from material');
    const equivalent = parallel(rWire, 80);
    close(readingVoltage / equivalent, readingCurrent, 'voltmeter current included');
    const rActual = equivalent + 1;
    const limitVoltage = 3 * equivalent / (rActual + 10);
    assert.ok(limitVoltage > readingVoltage, '10 Ω current limiter cannot reach the target');
    const output = (slider) => 3 * slider * rActual / (rActual + 10 * slider * (1 - slider));
    close(output(0), 0, 'slider at low end');
    close(output(1), 3, 'slider at high end');
    assert.ok(output(0) < readingVoltage + readingCurrent && readingVoltage + readingCurrent < output(1),
      'loaded divider can realize the requested reading');
  }
  assert.ok(1 / 8 > 8 / 88 && 1 / 12 < 12 / 92, 'relative-bias comparison by wiring');
});

pass('例 5：两条实验图线与可达读数', () => {
  const measurements = [[0.10, 2.24], [0.20, 2.08], [0.30, 1.92]];
  const fit = fitVoltage(measurements);
  close(fit.intercept, 2.4, 'apparent EMF');
  close(fit.resistance, 1.6, 'apparent resistance');
  const corrected = fitVoltage(measurements.map(([i, u]) => [i + u / 8, u]));
  close(corrected.intercept, 3, 'true EMF');
  close(corrected.resistance, 2, 'true internal resistance');
  const alternative = [0.4, 0.5, 0.6].map((i) => [i, 3 - i * 2.5]);
  const alternativeFit = fitVoltage(alternative);
  close(alternativeFit.intercept, 3, 'alternative extrapolated EMF');
  close(alternativeFit.resistance, 2.5, 'alternative resistance');
  assert.ok(0.2 - (3 - 0.2 * 2.5) / 8 < 0, 'unattainable alternative reading with passive load');
  assert.ok(alternative.every(([i, u]) => i > u / 8), 'passive load at all fitted readings');
  close(0.4 - 2 / 8, 0.15, 'current in alternate load branch');
  close(2 / 0.15, 40 / 3, 'alternate positive load resistance');
});

pass('例 6：按支路总导纳求稳态，并检验零极性边界', () => {
  function steady(upper) {
    const conductance = 1 / (upper + 4) + 1 / 12;
    const terminal = 12 / (1 + conductance);
    const supplyCurrent = terminal * conductance;
    const [b, c] = [terminal - terminal * upper / (upper + 4), terminal / 2];
    return { terminal, supplyCurrent, b, c, charge: 7 * (b - c) };
  }
  const before = steady(2);
  const after = steady(8);
  close(before.terminal, 9.6, 'before terminal');
  close(before.supplyCurrent, 2.4, 'before supply current');
  close(before.b, 6.4, 'before B');
  close(before.c, 4.8, 'before C');
  close(after.terminal, 72 / 7, 'after terminal');
  close(after.supplyCurrent, 12 / 7, 'after supply current');
  close(after.b, 24 / 7, 'after B');
  close(after.c, 36 / 7, 'after C');
  close(before.charge, 11.2, 'before B signed charge');
  close(after.charge, -12, 'after B signed charge');
  close(after.charge - before.charge, -23.2, 'charge change');
  close(steady(4).charge, 0, 'midpoint equipotential');
  assert.ok(steady(3.9).charge > 0 && steady(4.1).charge < 0, 'polarity change across threshold');
});

pass('S1–S4', () => {
  const work = (0.50 * 10) * 6;
  const heat = 0.50 ** 2 * 2 * 10;
  close(work, 30, 'S1: electrical input');
  close(heat, 5, 'S1: thermal energy');
  close(work - heat, (6 - 0.50 * 2) * 0.50 * 10, 'S1: mechanical output');
  assert.ok(0.2 ** 2 + 0.3 ** 2 < (0.2 + 0.3) ** 2, 'S1: two parallel loads add current');
  const almostOpen = 1e12;
  close(9 / (3 + almostOpen), 0, 'S2: high resistance limit');
  close(almostOpen * 9 / (3 + almostOpen), 9, 'S2: voltage at open load');
  const apparent = 1.5 / 0.18;
  const real = 1 / (1 / apparent - 1 / 30);
  close(real, 150 / 13, 'S3: undo conductance');
  assert.ok(apparent < real, 'S3: exterior reading low');
  const measured = [[0.20, 1.26], [0.40, 1.02]];
  assert.ok(measured.every(([i, u]) => i > u / 20), 'S4: current left for the adjustable resistor');
  const corrected = fitVoltage(measured.map(([i, u]) => [i, u + 0.2 * i]));
  close(corrected.intercept, 1.50, 'S4: EMF');
  close(corrected.resistance, 1.00, 'S4: internal resistance');
});
