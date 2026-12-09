#!/usr/bin/env node
import assert from 'node:assert/strict';

function near(value, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(value - expected) <= tolerance, value + ' ≠ ' + expected);
}

function integral(f, start, end, steps = 2000) {
  const h = (end - start) / steps;
  let weighted = f(start) + f(end);
  for (let i = 1; i < steps; i += 1) {
    weighted += (i % 2 === 0 ? 2 : 4) * f(start + i * h);
  }
  return weighted * h / 3;
}

const k = 9e9;
const electronCharge = 1.6e-19;

// D1–D4：电子增减、点电荷间直接作用、势能差及单位换算。
assert.equal(Math.round(6.4e-19 / -electronCharge), -4);
assert.equal(Math.round(-3.2e-19 / -electronCharge), 2);
assert.equal((-4 + 2) / 2, -1);
near(-electronCharge * -1, 1.6e-19, 1e-29);
const diagnosticForce = k * (5e-9) * (-2e-9) / (0.30 ** 2);
near(diagnosticForce, -1e-6, 1e-15);
near(diagnosticForce / (-2e-9), 500);
const diagnosticInitialEnergy = -2e-6 * 7;
const diagnosticFinalEnergy = -2e-6 * -3;
near(diagnosticFinalEnergy - diagnosticInitialEnergy, 20e-6, 1e-14);
near((diagnosticInitialEnergy - diagnosticFinalEnergy) / -2e-6, 10);
near(15e-12 * 8, 120e-12, 1e-21);

// 例 1 与 S1：从电势数值梯度恢复场强，并用源对试探电荷的直接库仑力核对。
function potential(x, y, rightCharge = 4e-9) {
  return k * (4e-9 / Math.hypot(x + 0.30, y) + rightCharge / Math.hypot(x - 0.30, y));
}

const h = 1e-5;
function fieldFromPotential(x, y, rightCharge) {
  return [
    (potential(x - h, y, rightCharge) - potential(x + h, y, rightCharge)) / (2 * h),
    (potential(x, y - h, rightCharge) - potential(x, y + h, rightCharge)) / (2 * h),
  ];
}

const [fieldPx, fieldPy] = fieldFromPotential(0, 0.4);
near(fieldPx, 0);
near(fieldPy, 230.4, 2e-6);
for (const component of fieldFromPotential(0, 0)) {
  near(component, 0);
}
near(potential(0, 0), 240);
near(potential(0, 0.40), 144);
const verticalPairForce = 2 * (k * 4e-9 * -5e-9 / (0.50 ** 2)) * 0.4 / 0.5;
near(verticalPairForce, -1.152e-6, 1e-15);
const [s1FieldX, s1FieldY] = fieldFromPotential(0, 0, -4e-9);
near(s1FieldX, 800, 2e-6);
near(s1FieldY, 0);
near(potential(0, 0, -4e-9), 0);

// 例 2：点乘恒力与位移，并从功反求电势差。
const forceX = -3e-6 * 300;
const workAB = forceX * (0.04 - 0);
const workBC = forceX * (0.04 - 0.04);
near(workAB, -36e-6, 1e-13);
near(workBC, 0);
const potentialB = 0 - workAB / -3e-6;
const potentialC = potentialB - workBC / -3e-6;
near(potentialB, -12);
near(potentialC, -12);
near(-3e-6 * potentialB, 36e-6, 1e-13);
near(-3e-6 * (potentialC - potentialB), 0);
near(forceX * (0 - 0.04), 36e-6, 1e-13);

// 例 3 与 S2：逐段积分独立验证有向面积、端点、极值和反走方向。
function field(x) {
  return x <= 0.20 ? 400 * x - 40 : 40;
}

function axisPotential(x) {
  return x <= 0.20
    ? 10 - integral(field, 0, x)
    : 10 - integral(field, 0, 0.20) - integral(field, 0.20, x);
}

near(field(0.1), 0);
near(axisPotential(0.1), 12);
near(axisPotential(0.2), 10);
near(axisPotential(0.3), 6);
for (const x of [0, 0.05, 0.099, 0.101, 0.2, 0.24, 0.3]) {
  assert.ok(axisPotential(x) < axisPotential(0.1));
}
near(2e-6 * (axisPotential(0.10) - axisPotential(0.30)), 12e-6, 1e-13);
near(field(0.05), -20);
const reverseVoltage = integral(field, 0.30, 0.20);
near(reverseVoltage, -4);
near(2e-6 * reverseVoltage, -8e-6, 1e-13);
near(2e-6 * (axisPotential(0.20) - axisPotential(0.30)), 8e-6, 1e-13);
assert.ok(axisPotential(0.05 + h) > axisPotential(0.05 - h));
assert.ok(axisPotential(0.25 + h) < axisPotential(0.25 - h));

// 例 4 与 S3：从板的面电荷密度和电场恢复电量及端电压。
const permittivity = 8.854e-12;
const initialGap = 0.001;
const initialArea = 60e-12 * initialGap / permittivity;
const initialField = 12 / initialGap;
const initialCharge = permittivity * initialArea * initialField;
const newGap = 2 * initialGap;
const newArea = 1.5 * initialArea;
const connectedField = 12 / newGap;
const connectedCharge = permittivity * newArea * connectedField;
const isolatedField = initialCharge / (permittivity * newArea);
const isolatedVoltage = isolatedField * newGap;
near(initialCharge * 1e12, 720);
near(connectedField, 6000);
near(connectedCharge * 1e12, 540);
near(1e12 * connectedCharge / 12, 45);
near(isolatedField, 8000);
near(isolatedVoltage, 16);
near(1e12 * initialCharge / isolatedVoltage, 45);
near(initialCharge / (permittivity * initialArea), initialField);
near(initialField * newGap, 24);
near(initialCharge / (permittivity * (2 * initialArea)), 6000);
near(initialCharge / (permittivity * (2 * initialArea)) * initialGap, 6);
near(1e12 * (permittivity * 2 * initialArea / initialGap), 120);

// 例 5：由初值和相邻点对数比复查模型，再独立数值积分并考察网格细化。
const readings = [5.000, 1.839, 0.677, 0.249, 0.092, 0.034];
const resistance = 1000;
const timeConstant = -1 / Math.log(readings[1] / readings[0]);
near(timeConstant, 1, 0.001);
near(timeConstant / resistance, 0.001, 1e-6);
const current = (t) => 5 * Math.exp(-t);
for (const [t, reading] of readings.entries()) {
  near(current(t), reading, 0.0005);
}
const endpointVoltageChange = 5 - current(5);
near(endpointVoltageChange, 4.966, 0.0005);
const exactWindowArea = integral(current, 0, 5);
near(exactWindowArea, 4.9663, 0.0001);
near(integral((t) => -current(t), 0, 5), -exactWindowArea);
near(exactWindowArea + current(5), 5);
const coarseArea = readings.reduce((sum, value, index) =>
  sum + (index === 0 || index === readings.length - 1 ? value / 2 : value), 0);
near(coarseArea, 5.374);
near(coarseArea / 4.966, 1.08, 0.005);
near((coarseArea / exactWindowArea - 1) * 100, 8.21, 0.02);
let fineArea = (current(0) + current(5)) * 0.05;
for (let step = 1; step < 50; step += 1) {
  fineArea += 0.1 * current(step / 10);
}
assert.ok(exactWindowArea < fineArea && fineArea < coarseArea);
near(fineArea / endpointVoltageChange, 1, 0.001);

// 例 6 与 S4：用运动学还原入口速度，逐步积分偏转段并查首次碰板。
const mass = 2e-9;
const charge = 4e-9;
const accelerationLength = 0.050;
const longitudinalAcceleration = charge * 25 / (mass * accelerationLength);
const entrySpeed = Math.sqrt(2 * longitudinalAcceleration * accelerationLength);
const plateLength = 0.010;
const plateGap = 0.002;
const freeExitTime = plateLength / entrySpeed;
near(entrySpeed, 10);
near(0.5 * mass * entrySpeed ** 2, 100e-9, 1e-15);

function track(deflectionVoltage, particleCharge = charge) {
  const acceleration = particleCharge * deflectionVoltage / (mass * plateGap);
  const divisions = 10000;
  const dt = freeExitTime / divisions;
  const halfGap = plateGap / 2;
  let y = 0;
  let vy = 0;
  for (let step = 1; step <= divisions; step += 1) {
    const previousY = y;
    const previousVy = vy;
    vy += acceleration * dt;
    y += (previousVy + vy) * dt / 2;
    if (Math.abs(y) >= halfGap) {
      const fraction = (halfGap - Math.abs(previousY)) / Math.abs(y - previousY);
      const elapsed = (step - 1 + fraction) * dt;
      return { event: 'plate', x: entrySpeed * elapsed, y: Math.sign(y) * halfGap, vy };
    }
  }
  const event = Math.abs(Math.abs(y) - halfGap) < 1e-12 ? 'corner' : 'exit';
  return { event, x: plateLength, y, vy };
}

const nominal = track(1.0);
assert.equal(nominal.event, 'exit');
near(nominal.y, 0.50e-3, 1e-12);
near(nominal.vy / entrySpeed, 0.1, 1e-10);
near(charge * (nominal.y / plateGap), 0.5 * mass * nominal.vy ** 2, 1e-18);
assert.equal(track(0).event, 'exit');
assert.equal(track(1.999).event, 'exit');
near(track(2).x, plateLength, 1e-12);
near(track(2).y, 1e-3, 1e-12);
assert.notEqual(track(2).event, 'exit');
assert.equal(track(2.001).event, 'plate');
assert.ok(track(2.001).x < plateLength);
const highVoltage = track(3.0);
assert.equal(highVoltage.event, 'plate');
near(highVoltage.x, 8.16e-3, 5e-6);
near(highVoltage.y, 1e-3, 1e-13);
near(Math.sqrt(2 * (-charge) * (-25) / mass), entrySpeed);
const reversed = track(2.5, -charge);
assert.equal(reversed.event, 'plate');
near(reversed.x, 8.94e-3, 5e-6);
near(reversed.y, -1e-3, 1e-13);

console.log('P-10：D1–D4、例 1–6、S1–S4 的独立复算与边界检查通过。');
