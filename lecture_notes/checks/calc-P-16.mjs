import assert from 'node:assert/strict';

const radians = degrees => degrees * Math.PI / 180;
const degrees = angle => angle * 180 / Math.PI;
const speedOfLight = 3e8;

function near(actual, expected, tolerance = 1e-7) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${expected}, got ${actual}`);
}

function difference(end, start) {
  return end.map((component, index) => component - start[index]);
}

function transverseUnit(vector) {
  return vector[0] / Math.hypot(...vector);
}

function meetY(first, second, y) {
  const fraction = (y - first[1]) / (second[1] - first[1]);
  return [first[0] + fraction * (second[0] - first[0]), y];
}

function transmits(incidentTangential, incomingIndex, outgoingIndex) {
  const tangent = incidentTangential * incomingIndex / outgoingIndex;
  if (Math.abs(tangent) > 1 + 1e-12) return { type: 'reflected' };
  if (Math.abs(Math.abs(tangent) - 1) < 1e-12) return { type: 'critical', direction: [tangent, 0] };
  return { type: 'transmitted', direction: [tangent, Math.sqrt(1 - tangent ** 2)] };
}

function intersection(firstPoint, firstVector, secondPoint, secondVector) {
  const determinant = ([a, b], [c, d]) => a * d - b * c;
  const factor = determinant(difference(secondPoint, firstPoint), secondVector)
    / determinant(firstVector, secondVector);
  return firstPoint.map((value, index) => value + firstVector[index] * factor);
}

function perceivedDepth(depth, index, externalAngle) {
  const sinAir = Math.sin(externalAngle);
  const { direction } = transmits(sinAir, 1, index);
  const hit = depth * direction[0] / direction[1];
  const up = Math.cos(externalAngle);
  return intersection([hit, 0], [sinAir, -up], [-hit, 0], [-sinAir, -up])[1];
}

function screenPathDifference(position, screenDistance, slitSpacing) {
  const leftDistance = Math.hypot(screenDistance, position + slitSpacing / 2);
  const rightDistance = Math.hypot(screenDistance, position - slitSpacing / 2);
  // Rationalize the difference of nearly equal distances using the squared coordinates.
  return (2 * position * slitSpacing) / (leftDistance + rightDistance);
}

function fringePosition(order, wavelength, screenDistance, slitSpacing) {
  const opticalPathDifference = order * wavelength;
  let low = 0;
  let high = 4 * screenDistance;
  for (let step = 0; step < 75; step += 1) {
    const position = (low + high) / 2;
    if (screenPathDifference(position, screenDistance, slitSpacing) < opticalPathDifference) low = position;
    else high = position;
  }
  return (low + high) / 2;
}

function firstMinimumWidth(wavelength, opening, screen) {
  const firstMinimumResidual = halfWidth => (
    opening * transverseUnit([halfWidth, screen]) / wavelength - 1
  );
  let low = 0;
  let high = screen;
  for (let step = 0; step < 60; step += 1) {
    const mid = (low + high) / 2;
    if (firstMinimumResidual(mid) < 0) low = mid;
    else high = mid;
  }
  return high + low;
}

function measuredIndex(first, second, third, fourth, top, bottom) {
  const entry = meetY(first, second, top);
  const exit = meetY(third, fourth, bottom);
  const sinEntry = transverseUnit(difference(second, first));
  return { index: sinEntry / transverseUnit(difference(exit, entry)), entry, exit };
}

// D1–D4
const incidentUnit = [Math.cos(radians(35)), Math.sin(radians(35))];
near(degrees(Math.acos(incidentUnit[1])), 55);
assert.equal(transmits(.80, 1.25, 1).type, 'critical');
assert.equal(transmits(Math.sin(radians(60)), 1.25, 1).type, 'reflected');
const diagTicks = [3, 4, 5, 6, 7, 8, 9];
near(15 / diagTicks.slice(1).length, 2.5);
const diagFrequency = speedOfLight / 600e-9;
near(diagFrequency, 5e14, 1);
near(speedOfLight / 1.5, 2e8, 1);
near(speedOfLight / 1.5 / diagFrequency, 400e-9, 1e-15);
console.log('D1–D4：55°；临界正弦 0.80 并全反射；2.50 mm；2.00×10⁸ m/s、400 nm、5.00×10¹⁴ Hz');

// 例 1：匹配界面切向波矢，并对第一束做逆向追迹。
const rays = [.50, .625, .70].map(sine => transmits(sine, 1.6, 1));
assert.deepEqual(rays.map(ray => ray.type), ['transmitted', 'critical', 'reflected']);
near(degrees(Math.atan2(...rays[0].direction)), 53.130102, 0.5e-6);
near(degrees(Math.asin(.625)), 38.682187, 0.5e-6);
const returned = transmits(rays[0].direction[0], 1, 1.6);
near(degrees(Math.atan2(...returned.direction)), 30);
console.log('例 1：折射角 53.130°，临界角 38.682°，第三束全反射，逆光路返回 30°');

// 例 2：独立求实际到达水面的二维交点，延长两束空气光线求公共交点。
near(perceivedDepth(.48, 4 / 3, radians(30)), .3363115439);
near(perceivedDepth(.48, 4 / 3, radians(60)), .2367345417);
near(perceivedDepth(.48, 4 / 3, 0.00001), .36);
assert.ok(perceivedDepth(.48, 4 / 3, radians(60)) < perceivedDepth(.48, 4 / 3, radians(30)));
console.log('例 2：视深 0.3363 m、0.2367 m；近轴极限 0.360 m');

// 例 3：在同一空间坐标追迹两次折射，再按从点到直线的叉积求最短距离。
const air = [.60, .80];
const inner = transmits(air[0], 1, 1.5).direction;
const outgoing = transmits(inner[0], 1.5, 1).direction;
near(inner[0], .40);
near(outgoing[0], air[0]);
near(outgoing[1], air[1]);
const inPoint = [0, 0];
const outPoint = [.024 * inner[0] / inner[1], .024];
const chord = difference(outPoint, inPoint);
const determinant = Math.abs(chord[0] * air[1] - chord[1] * air[0]);
near(determinant, .0060204330149, 1e-12);
near(Math.hypot(...chord) / (speedOfLight / 1.5), 1.30930734e-10, 1e-17);
console.log('例 3：sin r=0.40，出射平行，侧移 6.020 mm，用时 1.309×10⁻¹⁰ s');

// 例 4：不用等间距公式，从到两缝的几何路程差反解各级亮纹位置。
const nominalWavelength = 576e-9;
const spacing = .300e-3;
const screen = 1.25;
const lowFringe = fringePosition(2, nominalWavelength, screen, spacing);
const highFringe = fringePosition(8, nominalWavelength, screen, spacing);
near(highFringe - lowFringe, 14.40e-3, 3e-6);
const offAxisFringe = fringePosition(250, nominalWavelength, screen, spacing);
near(offAxisFringe / screen, .547152903, 1e-7);
near(screenPathDifference(offAxisFringe, screen, spacing) / 250, 576e-9, 1e-15);
assert.ok(spacing * offAxisFringe / screen / 250 > nominalWavelength);
console.log('例 4：14.40 mm / 6、576 nm，离轴实际 x/L≈0.5472 大于 0.480');

// 例 5：直接按单缝第一暗纹相位条件在屏面二分，并把偏振矢量投影到各条单位轴。
near(firstMinimumWidth(600e-9, .2e-3, 1) * 1e3, 6.000027, 1e-5);
near(firstMinimumWidth(600e-9, .1e-3, 1) * 1e3, 12.000216, 1e-5);
function projectedIntensity(angle) {
  const electric = [1, 0];
  const axis = [Math.cos(angle), Math.sin(angle)];
  const projection = axis.reduce((sum, value, index) => sum + value * electric[index], 0);
  return axis.map(value => value * projection).reduce((intensity, component) => intensity + component ** 2, 0);
}
[1, .25, 0].forEach((intensity, index) => near(projectedIntensity(radians([0, 60, 90][index])), intensity));
console.log('例 5：中央宽度约 6.0、12 mm；强度比 1、1/4、0');

// 例 6：直接求两点线与界面的交点，用单位切向量求折射率。
const pins = [[-15, -20], [-7.5, -10], [15.5, 30], [23, 40]];
const correct = measuredIndex(...pins, 0, 20);
const wrongBottom = measuredIndex(...pins, 0, 22);
assert.deepEqual(correct.entry, [0, 0]);
assert.deepEqual(correct.exit, [8, 20]);
assert.deepEqual(wrongBottom.exit, [9.5, 22]);
near(correct.index, 1.615549442);
near(wrongBottom.index, 1.513485090);
assert.ok(wrongBottom.index < correct.index);
console.log('例 6：1.61555 → 1.51349，偏低约 0.10206');

// S1–S4
assert.equal(transmits(.80, 1.5, 1.2).type, 'critical');
assert.equal(transmits(.90, 1.5, 1.2).type, 'reflected');
near(transmits(.60, 1.2, 1.5).direction[0], .48);
near(perceivedDepth(.30, 1.5, Math.asin(.60)), .1745743122);
near(transmits(0, 1, 1.5).direction[0], 0);
const recordedSpan = (fringePosition(6, 550e-9, 1, .25e-3) - fringePosition(1, 550e-9, 1, .25e-3)) * 1e3;
assert.equal(recordedSpan.toFixed(1), '11.0');
near(fringePosition(1, 550e-9 / 1.1, 1, .25e-3) * 1e3, 2, .001);
const wrongTop = measuredIndex(...pins, -2, 20);
assert.deepEqual(wrongTop.entry, [-1.5, -2]);
near(wrongTop.index, wrongBottom.index);
near(projectedIntensity(radians(45)), .5);
console.log('S1–S4：临界/全反射/0.48；0.175 m 与零侧移；550 nm 与 2.00 mm；1.51 和一半强度');

// 例 7：等腰直角三棱镜与半圆柱玻璃砖全反射临界
{
  const nGlass = 1.50;
  // (1) 等腰直角三棱镜，斜边入射角 45°
  const sin45 = Math.SQRT1_2;
  assert.equal(transmits(sin45, nGlass, 1.0).type, 'reflected');
  assert.equal(transmits(sin45, Math.SQRT2, 1.0).type, 'critical');
  // 浸入 n=1.20 液体后全反射失效
  const inLiquid = transmits(sin45, nGlass, 1.20);
  assert.equal(inLiquid.type, 'transmitted');
  near(inLiquid.direction[0], (1.50 / 1.20) * sin45);
  near(degrees(Math.asin(inLiquid.direction[0])), 62.114434, 1e-4);

  // (2) 半圆柱玻璃砖 R = 10 cm, n = 1.50, 垂直直径入射
  const R = 10.0;
  const dCrit = R / nGlass;
  near(dCrit, 20 / 3);
  const ray6 = transmits(6.0 / R, nGlass, 1.0);
  assert.equal(ray6.type, 'transmitted');
  near(ray6.direction[0], 0.90);
  const i6 = degrees(Math.asin(0.60));
  const r6 = degrees(Math.asin(0.90));
  near(r6 - i6, 27.288170, 1e-4);
  assert.equal(transmits(8.0 / R, nGlass, 1.0).type, 'reflected');
  // 临界两侧扰动
  assert.equal(transmits((dCrit - 0.01) / R, nGlass, 1.0).type, 'transmitted');
  assert.equal(transmits((dCrit + 0.01) / R, nGlass, 1.0).type, 'reflected');
  console.log('例 7：三棱镜空气全反射/浸液折射 62.1°，半圆柱 d_c=6.67 cm，d=6 cm 偏向 27.3°，d=8 cm 全反射');
}
