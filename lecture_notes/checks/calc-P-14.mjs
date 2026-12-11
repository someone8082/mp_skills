/** P-14 原创题的独立数值复算。node lecture_notes/checks/calc-P-14.mjs */
import assert from 'node:assert/strict';

// 倾斜转轴可在正弦磁通上叠加常量。过零并不总给出最大负斜率。
assert.ok(Math.sqrt(1 - (1 / 3) ** 2) < 1);

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≠ ' + expected);
}

function centerSlope(fn, at, dt = 1e-8) {
  return (fn(at + dt) - fn(at - dt)) / (2 * dt);
}

function midIntegral(fn, time, n = 1000) {
  const dt = time / n;
  let sum = 0;
  for (let k = 0; k < n; k++) sum += fn((k + 0.5) * dt);
  return sum * dt;
}

const resistanceAt = (t) => t <= 35 ? 6 - 0.2 * (t - 15) : 2 - 0.1 * (t - 35);
const trueVoltage = (t) => 6 * 2 / (2 + resistanceAt(t));
const display = (t) => Math.min(trueVoltage(t), 3.6);
const alarm = (t) => display(t) >= 2.5;

// D1–D4：差分、同窗热量、功率平衡和分压上臂电流反算。
const fluxD1 = (t) => Math.cos(2 * Math.PI * t);
near(fluxD1(0), 1);
near(-centerSlope(fluxD1, 0), 0);
near(fluxD1(0.25), 0);
near(-centerSlope(fluxD1, 0.25), 2 * Math.PI, 1e-7);
near((2 - 2) / 2, 0);
near(Math.sqrt((4 + 4) / 2), 2);
near(9 * (1 / 3), (3 * 3) / 3);
near(2 / 2000, (6 - 2) / 4000);
near(1.2 / 2000, (6 - 1.2) / 8000);
console.log('D1–D4：磁通差分、均方根、变压器功率与分压节点电流通过');

// 例 1：只用磁通函数的差分估电动势，按原负载积分电热。
const period = 0.04;
const flux = (t) => 0.20 * 0.002 * Math.cos(50 * Math.PI * t + Math.PI / 6);
const emf = (t) => -100 * centerSlope(flux, t);
const peakTime = 1 / 150;
near(emf(0), Math.PI, 1e-7);
near(emf(peakTime), 2 * Math.PI, 1e-7);
near(emf(peakTime) / 4, Math.PI / 2, 1e-7);
assert.ok(flux(peakTime - 1e-4) > 0 && flux(peakTime + 1e-4) < 0);
assert.ok(emf(peakTime - 1e-4) < emf(peakTime) && emf(peakTime + 1e-4) < emf(peakTime));
near(midIntegral((t) => emf(t) ** 2 / 4, period), 0.02 * Math.PI ** 2, 1e-7);
near(midIntegral((t) => emf(t), period), 0, 1e-9);
console.log('例 1：中心差分与整周期焦耳热分片积分通过');

// 例 2：直接算三个时间段的电荷和热，按等效直流独立反推。
const waveform = [
  { duration: 0.002, current: 3 },
  { duration: 0.002, current: 0 },
  { duration: 0.004, current: -1 },
];
const totalTime = waveform.reduce((sum, { duration }) => sum + duration, 0);
const netCharge = waveform.reduce((sum, { duration, current }) => sum + duration * current, 0);
const totalHeat = waveform.reduce((sum, { duration, current }) => sum + duration * 2 * current ** 2, 0);
near(totalTime, 0.008);
near(netCharge, 0.002);
near(netCharge / totalTime, 0.25);
near(totalHeat, 0.044);
near(Math.sqrt(totalHeat / 2 / totalTime), Math.sqrt(11) / 2);
near(Math.sqrt(0.036 / (2 * 0.002)), 3);
near((3 / Math.sqrt(2)) ** 2 * 2 * totalTime, 0.072);
console.log('例 2：逐段电荷与焦耳热、截窗和误套峰值的反例通过');

// 例 3：从负载电压直接构造源电压，无需用负载折算公式。
for (const [turns, measured] of [[100, 4], [150, 6], [200, 8]]) {
  near(measured / turns, 12 / 300);
}
for (const [load, expected, allowed] of [[30, 0.10, true], [15, 0.20, false]]) {
  const secondaryI = 6 / load;
  const demand = (secondaryI * 6) / 12;
  near(demand, expected);
  assert.equal(demand <= 0.15, allowed);
}
const secondaryU = 72 / 13;
const secondaryI = secondaryU / 30;
const primaryU = 2 * secondaryU;
const primaryI = secondaryI / 2;
near(primaryU, 144 / 13);
near(primaryU + 10 * primaryI, 12);
near(primaryU * primaryI, secondaryU * secondaryI);
near(12 * primaryI, secondaryU * secondaryI + 10 * primaryI ** 2);
console.log('例 3：三档虚拟读数、加载资格、源回路与内阻功耗通过');

// 例 4：从末端负载电流直接核算功率和全部线路端口。
const load = 2.5;
function transmissionFromLoad(voltage, lines) {
  const iLoad = voltage / load;
  const iLine = iLoad / 2;
  const received = 2 * voltage;
  const sent = received + iLine * lines;
  const pLoss = iLine ** 2 * lines;
  const pLoad = iLoad * voltage;
  near(sent * iLine, pLoss + pLoad);
  return { iLine, received, sent, source: sent / 2, pLoss, pLoad, pSent: sent * iLine };
}
const nominal = transmissionFromLoad(5, 2);
near(nominal.sent, 12);
near(nominal.received, 10);
near(nominal.iLine, 1);
near(nominal.source, 6);
near(nominal.pLoss, 2);
near(nominal.pLoad, 10);
near(nominal.pSent, 12);
const target = transmissionFromLoad(6, 2);
near(target.sent, 14.4);
near(target.received, 12);
near(target.source, 7.2);
near(target.iLine, 1.2);
assert.ok(target.source > 7 && target.iLine > 1.1);
near(target.pSent, 17.28);
near(target.pLoad, 14.4);
near(target.pLoss, 2.88);
const limit = transmissionFromLoad(5.5, 2);
near(limit.iLine, 1.1);
near(limit.source, 6.6);
assert.ok(limit.source <= 7);
assert.ok(transmissionFromLoad(5.51, 2).iLine > 1.1);
console.log('例 4：送与受两个端口、等效功率账、上限及越线反例通过');

// 例 5：以节点电流守恒、标定插值和外推反例核对门槛和钳位。
const clippingT = 125 / 3;
near((6 - 2.5) / resistanceAt(31), 2.5 / 2);
near(trueVoltage(31), 2.5);
assert.equal(alarm(30), false);
assert.equal(alarm(31), true);
assert.equal(alarm(32), true);
near((6 - 3.6) / resistanceAt(clippingT), 3.6 / 2);
near(trueVoltage(clippingT), 3.6);
assert.ok(display(41.66) < 3.6 && trueVoltage(42) > 3.6);
assert.equal(display(42), display(45));
near(display(15), 1.5);
near(display(30), 2.4);
assert.ok(display(30) < (display(25) + display(35)) / 2);
console.log('例 5：标定的双门槛、节点电流、同读数饱和区与非线性通过');

// 例 6：从能量与电荷的差分验证自由振荡，用复阻抗的正交分量验证受迫峰。
const inductance = 0.1;
const capacitance = 1e-5;
const q0 = 4 * capacitance;
const T = 2 * Math.PI / 1000;
const charge = (t) => q0 * Math.cos(1000 * t);
const energy = (t) => {
  const q = charge(t);
  const i = -centerSlope(charge, t);
  return [q * q / (2 * capacitance), inductance * i * i / 2];
};
for (const [t, electric, magnetic] of [[0, 80, 0], [T / 8, 40, 40], [T / 4, 0, 80], [T / 2, 80, 0]]) {
  const [e, m] = energy(t);
  near(e * 1e6, electric, 1e-6);
  near(m * 1e6, magnetic, 1e-6);
  near((e + m) * 1e6, 80, 1e-6);
}
assert.ok(charge(T / 2) < 0);
near(Math.sqrt(2 * 80e-6 / inductance), 0.040);
function response(frequency) {
  const omega = 2 * Math.PI * frequency;
  const inPhase = 20;
  const quadrature = omega * inductance - 1 / (omega * capacitance);
  return 0.80 / Math.hypot(inPhase, quadrature);
}
const f0 = 1000 / (2 * Math.PI);
near(response(f0), 0.040);
assert.ok(response(150) < response(f0) && response(180) < response(f0));
near(3e8 / 3, 100e6);
console.log('例 6：能量与差分相位、三个外源频率和真空波长换算通过');

// S1–S4：回代题设边界，复用已经独立验过的原始物理关系。
near((4 * 0.005 - 2 * 0.005) / 0.01, 1);
const heat = 3 * (4 ** 2 + 2 ** 2) * 0.005;
near(heat, 0.3);
near(Math.sqrt(heat / 3 / 0.01), Math.sqrt(10));
near(6 / 40, 0.15);
near(6 * 0.15 / 12, 0.075);
assert.ok(0.075 < 0.15);
const revised = transmissionFromLoad(30 / 7, 4);
near(revised.sent, 12);
near(revised.iLine, 6 / 7);
near(revised.pLoss, 144 / 49);
near(resistanceAt(38), 1.7);
near(display(38), 120 / 37);
assert.ok(alarm(38) && display(38) < 3.6);
near(-centerSlope(charge, T / 4), 0.040, 1e-8);
near(energy(T / 4)[0], 0);
console.log('S1–S4：热量、稳压检验、线路重算、传感读数与 LC 相位通过');
