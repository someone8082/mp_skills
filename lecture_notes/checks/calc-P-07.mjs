#!/usr/bin/env node
import assert from 'node:assert/strict';

function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≠ ' + expected);
}

function advance(state, rates, step) {
  const shifted = (rate, scale) => state.map((value, index) => value + scale * rate[index]);
  const first = rates(state);
  const second = rates(shifted(first, step / 2));
  const third = rates(shifted(second, step / 2));
  const fourth = rates(shifted(third, step));
  return state.map((value, index) =>
    value + step * (first[index] + 2 * second[index] + 2 * third[index] + fourth[index]) / 6);
}

function firstArrival(initial, rates, coordinate, target, step = 0.002) {
  let state = initial;
  for (let iterations = 0; iterations < 50000; iterations += 1) {
    const next = advance(state, rates, step);
    if (next[coordinate] >= target) {
      let lower = 0;
      let upper = step;
      for (let refinement = 0; refinement < 32; refinement += 1) {
        const midpoint = (lower + upper) / 2;
        if (advance(state, rates, midpoint)[coordinate] >= target) {
          upper = midpoint;
        } else {
          lower = midpoint;
        }
      }
      return advance(state, rates, upper);
    }
    state = next;
  }
  assert.fail('未到达指定节点：' + target);
}

// D1–D4：用分量、相对速度、回代和短时间运动核对诊断。
const horizontalPull = 20 * Math.cos(Math.PI / 3);
close(horizontalPull * 3, 30);
close(horizontalPull * 2, 20);
assert.ok(2 - 3 < 0 && 3 - 2 > 0);
close(300 * (0.24 - 0.18), 18);
const diagnosticAcceleration = 8 / 2;
close(8 * (diagnosticAcceleration * 0), 0);
assert.ok(8 * (diagnosticAcceleration * 0.01) > 0);

// 例 1：从牛顿第二定律在实时间积分 x、v；段界精确定位后再推进。
const firstForceSections = [
  { end: 2, force: (x) => 8 - 4 * x },
  { end: 4, force: (x) => -2 * (x - 2) },
  { end: 5, force: () => -4 },
];
let workGraphState = [0, 3];
const kineticAtBreaks = firstForceSections.map(({ end, force }) => {
  workGraphState = firstArrival(workGraphState, ([x, v]) => [v, force(x) / 2], 0, end);
  assert.ok(workGraphState[1] > 0);
  return workGraphState[1] ** 2; // m/2 = 1
});
[17, 13, 9].forEach((answer, index) => close(kineticAtBreaks[index], answer, 1e-7));
const intervalWorks = kineticAtBreaks.map((energy, i) => energy - ([9, ...kineticAtBreaks][i]));
[8, -4, -4].forEach((work, i) => close(intervalWorks[i], work, 1e-7));
close(-4 * Math.sqrt(kineticAtBreaks[1]), -4 * Math.sqrt(13), 1e-7);

// 例 2：由沿轨加速度与速度—位移关系计算，并从水平入口求制动距离。
const slopeForce = 2 * 10 * 0.6;
const maxStatic = 0.30 * 2 * 10 * 0.8;
assert.ok(slopeForce > maxStatic);
const slopeAcceleration = (slopeForce - 4) / 2;
const baseSpeedSquared = 2 * slopeAcceleration * 3;
close(baseSpeedSquared, 24);
const roughAcceleration = -3 / 2;
close(baseSpeedSquared + 2 * roughAcceleration * 2, 18);
close(baseSpeedSquared / (-2 * roughAcceleration), 8);

// 例 3：先核第一阶段连续性，再独立积分第二阶段的 x、v、t。
const engine = { mass: 2000, power: 20000, maxForce: 4000, drag: 1000 };
const stageOneAcceleration = (engine.maxForce - engine.drag) / engine.mass;
const switchSpeed = engine.power / engine.maxForce;
const switchTime = switchSpeed / stageOneAcceleration;
close(switchTime, 10 / 3);
close((engine.mass * switchSpeed ** 2 / 2) / (engine.maxForce - engine.drag), 25 / 3);
const engineAcceleration = (speed) => (engine.power / speed - engine.drag) / engine.mass;
close(engineAcceleration(switchSpeed), stageOneAcceleration);
close(engineAcceleration(10), 0.5);
const [stageTwoDistance, stageTwoSpeed, stageTwoTime] = firstArrival(
  [0, switchSpeed, 0], ([, v]) => [v, engineAcceleration(v), 1], 1, 10,
);
close(stageTwoSpeed, 10);
close(engine.power * stageTwoTime - engine.drag * stageTwoDistance, 75000, 1e-5);
const limitSpeed = engine.power / engine.drag;
close(limitSpeed, 20);
close(engineAcceleration(limitSpeed), 0);
assert.ok(engineAcceleration(19) > 0 && engineAcceleration(21) < 0);
const timeToSpeed = (speed) => engine.mass / engine.drag *
  (limitSpeed * Math.log((limitSpeed - switchSpeed) / (limitSpeed - speed)) - (speed - switchSpeed));
close(stageTwoTime, timeToSpeed(10), 1e-7);
assert.ok(timeToSpeed(19.99) > timeToSpeed(19));
assert.equal(timeToSpeed(limitSpeed), Infinity);

// 例 4：用时间解检查位置与热，独立从无耗散的弹簧动力学求振幅。
const beltEndTime = 4 - Math.sqrt(10);
const blockTravel = 4 * beltEndTime - beltEndTime ** 2 / 2;
const beltTravel = 2 * beltEndTime;
close(blockTravel, 3);
close(4 * 2 - 2 ** 2 / 2, 6);
assert.ok(0 < beltEndTime && beltEndTime < 2);
const blockFrictionWork = -2 * blockTravel;
const beltFrictionWork = 2 * beltTravel;
const motorWork = -beltFrictionWork;
const thermalEnergy = -(blockFrictionWork + beltFrictionWork);
close(blockFrictionWork, -6);
close(thermalEnergy, 4 * Math.sqrt(10) - 10);
assert.ok(0 < thermalEnergy && thermalEnergy < -blockFrictionWork && motorWork < 0);
close(blockFrictionWork + thermalEnergy, motorWork);
const contactSpeed = 4 - beltEndTime;
const springOmega = Math.sqrt(80 / 2);
const springAmplitude = contactSpeed / springOmega;
close(springAmplitude, 0.5);
assert.ok(springAmplitude < 0.60);
close(-(springOmega ** 2) * springAmplitude, -20);

// 例 5：检查已给 x(t) 的动力学一致性，中心差分斜率及功率积分分开验算。
const sampleTime = Math.PI / 24;
const quarterTime = Math.PI / 8;
const position = (time) => Math.sin(4 * time);
const speed = (time) => 4 * Math.cos(4 * time);
const mass = 2;
const springK = 32;
const energyFromPosition = (x) => 16 - 16 * x ** 2;
const energyFromTime = (time) => mass * speed(time) ** 2 / 2;
const centeredSlope = (fn, value, step) => (fn(value + step) - fn(value - step)) / (2 * step);
close(position(sampleTime), 0.5);
close(energyFromTime(sampleTime), 12);
close(centeredSlope(energyFromPosition, 0.5, 1e-5), -16, 1e-7);
close(centeredSlope(energyFromTime, sampleTime, 1e-6), -32 * Math.sqrt(3), 1e-6);
close(centeredSlope(speed, sampleTime, 1e-6), -8, 1e-7);
for (const time of [0, sampleTime, quarterTime]) {
  close(energyFromTime(time) + springK * position(time) ** 2 / 2, 16);
}
close(speed(quarterTime), 0);
close(-springK * position(quarterTime) / mass, -16);
close(-springK * position(quarterTime) * speed(quarterTime), 0);
let timeWork = 0;
const samples = 10000;
const timeStep = sampleTime / samples;
for (let index = 0; index < samples; index += 1) {
  const time = (index + 0.5) * timeStep;
  timeWork += -springK * position(time) * speed(time) * timeStep;
}
close(timeWork, -4, 1e-8);
close(-0.5 * springK * position(sampleTime) ** 2, -4);

// 例 6、S4：二阶差分独立取 a，再用 aΔy 求单位质量动能增量。
const tapeInterval = 0.02;
function tapePosition(tape, index) {
  return tape[index] / 100;
}
function tapeSpeed(tape, index) {
  return (tapePosition(tape, index + 1) - tapePosition(tape, index - 1)) / (2 * tapeInterval);
}
function tapeAcceleration(tape, index) {
  const left = tapePosition(tape, index - 1);
  const center = tapePosition(tape, index);
  const right = tapePosition(tape, index + 1);
  return (right - 2 * center + left) / tapeInterval ** 2;
}
const exampleTape = [0, 2.592, 5.568, 8.928, 12.672, 16.800];
[1.392, 1.776, 1.968].forEach((answer, i) => close(tapeSpeed(exampleTape, [1, 3, 4][i]), answer));
for (const index of [1, 2, 3, 4]) close(tapeAcceleration(exampleTape, index), 9.60);
const loss = [3, 4].map((index) => {
  const height = tapePosition(exampleTape, index) - tapePosition(exampleTape, 1);
  const gravitationalLoss = 0.2 * 9.8 * height;
  const mechanicalLoss = 0.2 * (9.8 - tapeAcceleration(exampleTape, index)) * height;
  close(gravitationalLoss, index === 3 ? 0.1241856 : 0.197568);
  close(gravitationalLoss - mechanicalLoss, index === 3 ? 0.1216512 : 0.193536);
  return mechanicalLoss;
});
close(loss[0], 0.0025344);
close(loss[1], 0.004032);
assert.ok(0 < loss[0] && loss[0] < 0.003 && loss[1] > 0.003);

// S1：用恒加速度公式求停点；S2：用切换、端态的牵引力回代。
const firstPracticeV2 = 2 ** 2 + 2 * (3 / 2) * 2;
const firstPracticeStop = 2 + firstPracticeV2 / (2 * (5 / 2));
close(firstPracticeStop, 4);
assert.ok(firstPracticeStop < 5);
assert.ok(firstPracticeV2 - 2 * (5 / 2) * 1.99 > 0);
// §5.1：零动能边界可能只在无穷远时间达到。
const limitingSpeed = (position) => 1 - position;
const timeToPosition = (position) => -Math.log1p(-position);
close(limitingSpeed(1), 0);
assert.equal(timeToPosition(1), Infinity);
for (const time of [1, 3, 10]) {
  const position = -Math.expm1(-time);
  assert.ok(position < 1 && limitingSpeed(position) > 0);
  close(timeToPosition(position), time, 1e-9);
}
const practiceSwitchTime = 8 / 3;
const practiceSwitchSpeed = ((3000 - 750) / 1500) * practiceSwitchTime;
close(practiceSwitchSpeed, 4);
close(3000 * practiceSwitchSpeed, 12000);
close(12000 / 16, 750);
close((12000 / 8 - 750) / 1500, 0.5);

// S3：先按动力学求出桌速度，再用弹簧运动振幅核对压缩量。
const tableExitSpeed = Math.sqrt(4 ** 2 - 2 * 3 * 1);
const practiceSpringOmega = Math.sqrt(40 / 1);
const practiceSpringCompression = tableExitSpeed / practiceSpringOmega;
close(practiceSpringCompression, 0.50);
close(-(practiceSpringOmega ** 2) * practiceSpringCompression, -20);
close((4 ** 2 - tableExitSpeed ** 2) / 2, 3);
const practiceTape = [0, 2.2, 4.8, 7.8, 11.2];
close(tapeSpeed(practiceTape, 1), 1.2);
close(tapeSpeed(practiceTape, 3), 1.6);
const practiceHeight = tapePosition(practiceTape, 3) - tapePosition(practiceTape, 1);
close(tapeAcceleration(practiceTape, 2), 10);
close(tapeAcceleration(practiceTape, 2) * practiceHeight, 0.56);
close(10 * practiceHeight, 0.56);
close(tapeSpeed(practiceTape, 3) ** 2 / 2, 1.28);

console.log('P-07: D1–D4, examples 1–6, and S1–S4 passed independent checks.');
console.log('Engine stage from 5 to 10 m/s: ' + stageTwoTime.toFixed(6) + ' s, ' +
  stageTwoDistance.toFixed(6) + ' m.');
