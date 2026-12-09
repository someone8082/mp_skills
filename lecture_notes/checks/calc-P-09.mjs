#!/usr/bin/env node
import assert from 'node:assert/strict';

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≠ ' + expected);
}

function solveOscillator(acceleration, initial, time, maxStep = 0.002) {
  const iterations = Math.ceil(time / maxStep);
  const h = time / iterations;
  let [x, v] = initial;
  for (let i = 0; i < iterations; i += 1) {
    const t = i * h;
    const a1 = acceleration(t, x, v);
    const v2 = v + h * a1 / 2;
    const a2 = acceleration(t + h / 2, x + h * v / 2, v2);
    const v3 = v + h * a2 / 2;
    const a3 = acceleration(t + h / 2, x + h * v2 / 2, v3);
    const v4 = v + h * a3;
    const a4 = acceleration(t + h, x + h * v3, v4);
    x += h * (v + 2 * v2 + 2 * v3 + v4) / 6;
    v += h * (a1 + 2 * a2 + 2 * a3 + a4) / 6;
  }
  return [x, v];
}

// D1–D4：用回复力方向、过零变化、单位时间和周期平方核对。
near(0.90 / 30, 0.030);
assert.ok(0.90 * -0.030 < 0);
const diagnosticOscillation = (t) => 3 * Math.cos(2 * Math.PI * t + Math.PI / 2);
near(diagnosticOscillation(0), 0);
assert.ok(diagnosticOscillation(0.001) < 0 && diagnosticOscillation(0.999) > 0);
near(0.40 / 2, 1 / 5);
near((2 * Math.PI * Math.sqrt(4 / 9.8)) / (2 * Math.PI * Math.sqrt(1 / 9.8)), 2);

// 例 1：从牛顿方程按时间积分，验证位移方程的初值和事件。
const springStart = [0.04, -0.24 * Math.sqrt(3)];
const springAcceleration = (_t, x) => -18 * x / 0.5;
const springEquation = (t) => 0.08 * Math.cos(6 * t + Math.PI / 3);
const leftTurn = Math.PI / 9;
const firstReturnToPosition = 2 * Math.PI / 9;
const [turnX, turnV] = solveOscillator(springAcceleration, springStart, leftTurn);
near(turnX, -0.08);
near(turnV, 0);
near(springAcceleration(leftTurn, turnX), 2.88);
const [returnX, returnV] = solveOscillator(springAcceleration, springStart, firstReturnToPosition);
near(returnX, 0.04);
near(returnV, -springStart[1]);
const [fullCycleX, fullCycleV] = solveOscillator(springAcceleration, springStart, Math.PI / 3);
near(fullCycleX, springStart[0]);
near(fullCycleV, springStart[1], 1e-7);
near(0.25 * springStart[1] ** 2 + 9 * springStart[0] ** 2, 0.0576);
for (const t of [0.08, 0.45, 0.61, 0.85]) {
  near(solveOscillator(springAcceleration, springStart, t)[0], springEquation(t));
}

// 例 2：直接比较左、右行的函数平移，枚举有周期别解的位移。
const waveProfile = (x) => 4 * Math.sin(Math.PI * x / 3);
const directionalMotion = (sign, x, step = 0.001) =>
  waveProfile(x + sign * 7.5 * step) - waveProfile(x);
assert.ok(directionalMotion(1, 0) > 0 && directionalMotion(-1, 0) < 0);
assert.ok(directionalMotion(1, 1) > 0);
near(6 / 7.5, 0.8);
for (let n = 0; n < 6; n += 1) {
  for (const x of [-3, 0.1, 1, 1.5, 4.5]) {
    const nextFrame = waveProfile(x + 1.5);
    near(waveProfile(x + 1.5 + 6 * n), nextFrame);
    near(waveProfile(x - 4.5 - 6 * n), nextFrame);
  }
}
assert.ok(Math.abs(waveProfile(-3) - waveProfile(1.5)) > 1);

// 例 3：将两振动振幅投影到正交方向，由矢量长度得到合振幅。
function resultant(firstAmplitude, secondAmplitude, firstPhase, secondPhase) {
  const projectionX = firstAmplitude * Math.cos(firstPhase) + secondAmplitude * Math.cos(secondPhase);
  const projectionY = firstAmplitude * Math.sin(firstPhase) + secondAmplitude * Math.sin(secondPhase);
  return Math.hypot(projectionX, projectionY);
}
const interferenceAmplitude = (x, initialShift = 0) =>
  resultant(3, 1, -Math.PI * x / 2, initialShift - Math.PI * (8 - x) / 2);
for (let i = 1; i < 16; i += 1) {
  const x = i / 2;
  const expected = i % 4 === 0 ? 4 : (i % 4 === 2 ? 2 : Math.sqrt(10));
  near(interferenceAmplitude(x), expected);
}
near(interferenceAmplitude(4, Math.PI), 2);
near(interferenceAmplitude(0), 4); // 波源端点虽为代数候选，但题设排除。
near(interferenceAmplitude(8), 4);

// 例 4：用界面沿线相位周期核对折射，再算相邻波峰各自的到达时刻。
const reflectionDegrees = 30;
const firstWaveSpeed = 300;
const secondWaveSpeed = 360;
const soundFrequency = 600;
const interfaceSpacing = (firstWaveSpeed / soundFrequency) / Math.sin(reflectionDegrees * Math.PI / 180);
near(interfaceSpacing, 1);
const outgoingWavelength = secondWaveSpeed / soundFrequency;
near(outgoingWavelength, 0.6);
const refractionSine = outgoingWavelength / interfaceSpacing;
near(refractionSine, 0.6);
assert.ok(refractionSine > Math.sin(Math.PI / 6) && refractionSine < 1);
assert.ok(0.55 / outgoingWavelength < 1 && 5.5 / outgoingWavelength > 9);
function observedFrequency(listener, movingSourceSpeed) {
  const nextEmission = 1 / soundFrequency;
  const arrival1 = Math.abs(listener) / firstWaveSpeed;
  const arrival2 = nextEmission + Math.abs(listener - movingSourceSpeed * nextEmission) / firstWaveSpeed;
  return 1 / (arrival2 - arrival1);
}
near(observedFrequency(100, 20), 4500 / 7);
near(observedFrequency(-100, 20), 562.5);
near(observedFrequency(100, 0), 600);

// 例 5：自由截距最小二乘回归独立核对两端法，观察恒定长度偏移。
const lengths = [0.36, 0.64, 1.00];
const periods = [24, 32, 40].map((elapsed) => elapsed / 20);
const periodSquares = periods.map((period) => period ** 2);
function fitLine(xs, ys) {
  const xMean = xs.reduce((sum, x) => sum + x, 0) / xs.length;
  const yMean = ys.reduce((sum, y) => sum + y, 0) / ys.length;
  const numerator = xs.reduce((sum, x, i) => sum + (x - xMean) * (ys[i] - yMean), 0);
  const denominator = xs.reduce((sum, x) => sum + (x - xMean) ** 2, 0);
  const slope = numerator / denominator;
  return { slope, intercept: yMean - slope * xMean };
}
const fullLengthFit = fitLine(lengths, periodSquares);
const lineOnlyFit = fitLine(lengths.map((length) => length - 0.015), periodSquares);
near(fullLengthFit.slope, 4);
near(fullLengthFit.intercept, 0);
near(lineOnlyFit.slope, 4);
near(lineOnlyFit.intercept, 0.06);
const inferredGravity = 4 * Math.PI ** 2 / fullLengthFit.slope;
near(inferredGravity, Math.PI ** 2);
assert.equal(((inferredGravity / 9.8 - 1) * 100).toFixed(2), '0.71');
near(4 * Math.PI ** 2 * 0.985 / periodSquares[2], 0.985 * Math.PI ** 2);
assert.ok(4 * Math.PI ** 2 * 0.985 / periodSquares[2] < inferredGravity);

// 例 6：直接由运动方程积分有阻尼暂态及无阻尼共振，再独立扫描振幅峰。
const drivenAcceleration = (b) => (t, x, v) => 2 * Math.cos(5 * t) - b * v - 25 * x;
const stableSampleTime = 40 * 2 * Math.PI / 5 + Math.PI / 10;
for (const [b, expectedAmplitude, power] of [[1, 0.4, 2], [4, 0.1, 0.5]]) {
  const [x, v] = solveOscillator(drivenAcceleration(b), [0, 0], stableSampleTime);
  near(x, expectedAmplitude, 1e-7);
  near(v, 0, 1e-7);
  const expectedVelocityAmplitude = 2 / b;
  near(2 * expectedVelocityAmplitude / 2, power);
}
for (const [b, expectedPeak] of [[1, Math.sqrt(24.5)], [4, Math.sqrt(17)], [8, 0]]) {
  let peakFrequency = 0;
  let bestAmplitude = 0;
  for (let i = 0; i <= 7000; i += 1) {
    const omega = i / 1000;
    const amplitude = 2 / Math.hypot(25 - omega ** 2, b * omega);
    if (amplitude > bestAmplitude) {
      bestAmplitude = amplitude;
      peakFrequency = omega;
    }
  }
  near(peakFrequency, expectedPeak, 0.001);
}
for (const t of [Math.PI / 10, 2 * Math.PI / 5 + Math.PI / 10]) {
  const [x] = solveOscillator(drivenAcceleration(0), [0, 0], t);
  near(x, 0.2 * t);
}

// S1–S4：动力学、函数平移、分波合成和驱动力做功。
const [practiceTurn, practiceVelocity] = solveOscillator((_t, x) => -16 * x, [0, 0.2], Math.PI / 8);
near(practiceTurn, 0.05);
near(practiceVelocity, 0);
near(8 * practiceTurn ** 2, 0.02);
const [practiceCycleX, practiceCycleV] = solveOscillator((_t, x) => -16 * x, [0, 0.2], Math.PI / 2);
near(practiceCycleX, 0);
near(practiceCycleV, 0.2);
const practiceWave = (x) => 2 * Math.cos(Math.PI * x / 2);
assert.ok(practiceWave(1 - 8 * 0.001) > 0);
assert.ok(practiceWave(1 + 8 * 0.001) < 0);
near(practiceWave(1 - 8 * 0.5), 0);
near((2 * Math.PI / (Math.PI / 2)) / 8, 0.5);
near(resultant(2, 2, 0, Math.PI - 2 * Math.PI * 1.5 / 3), 4);
near(resultant(2, 2, 0, Math.PI), 0);
for (const [b, amplitude, power] of [[1, 0.5, 4.5], [3, 1 / 6, 1.5]]) {
  const velocityAmplitude = 3 / b;
  near(velocityAmplitude / 6, amplitude);
  near(3 * velocityAmplitude / 2, power);
}

console.log('P-09: D1–D4, examples 1–6, and S1–S4 passed independent checks.');
