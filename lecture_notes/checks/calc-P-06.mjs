#!/usr/bin/env node
// 独立复算 P-06。数据取自题干，不依赖绘图脚本。
import assert from 'node:assert/strict';

const { PI, sqrt } = Math;
const G = 6.67e-11;
let passed = 0;

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)),
    '应得 ' + expected + '，实得 ' + actual,
  );
}

function check(label, verify) {
  verify();
  passed += 1;
  console.log('[PASS] ' + label);
}

const period = (mu, semiMajor) => 2 * PI * sqrt(semiMajor ** 3 / mu);
const energy = (mu, radius, speed) => speed ** 2 / 2 - mu / radius;

check('D1 半径加高度后换为米', () => {
  near((6000 + 3000) * 1000, 9e6);
});

check('D2 角速度、向心加速度与一圈周长', () => {
  const omega = 2 / 4;
  near(omega ** 2 * 4, 1);
  near((2 * PI / omega) * 2, 2 * PI * 4);
});

check('D3 引力与加速度的平方反比', () => {
  const mu = 25;
  const mass = 7;
  const initial = mass * mu / 3 ** 2;
  const final = mass * mu / 12 ** 2;
  near(final / initial, 1 / 16);
  near((final / mass) / (initial / mass), 1 / 16);
});

check('D4 零能量及逃逸阈值两侧', () => {
  const mu = 16, radius = 2, threshold = sqrt(2 * mu / radius);
  near(energy(mu, radius, threshold), 0);
  assert.ok(energy(mu, radius, 0.99 * threshold) < 0);
  assert.ok(energy(mu, radius, 1.01 * threshold) > 0);
  near(2 * energy(mu, radius, threshold), 0);
});

check('例 1 周长法反演质量、平均密度、外轨周期', () => {
  const planetRadius = 8e6, radius = planetRadius + 2e6;
  const innerPeriod = 2500 * PI;
  const speed = 2 * PI * radius / innerPeriod;
  const mu = speed ** 2 * radius;
  const mass = mu / G;
  near(speed, 8000);
  near(mu, 6.4e14);
  near(mass, 9.60e24, 0.001);
  near(mass / (4 * PI * planetRadius ** 3 / 3), 4.47e3, 0.002);
  near(period(mu, 4 * radius) / innerPeriod, 8);
});

check('例 2 双参考系能量和逆向反例', () => {
  const surfaceEscape = 11.2, orbitSpeed = 30, solarEscape = 42.4;
  const minimumExcess = solarEscape - orbitSpeed;
  const surfaceLaunch = Math.hypot(surfaceEscape, minimumExcess);
  const surfaceCircle = surfaceEscape / sqrt(2);
  near(surfaceCircle, 7.92, 0.0005);
  near(surfaceLaunch ** 2, 279.2);
  near(surfaceLaunch, 16.7, 0.001);
  near(sqrt(surfaceLaunch ** 2 - surfaceEscape ** 2) + orbitSpeed, solarEscape);
  near(Math.hypot(minimumExcess, orbitSpeed), 32.46, 0.002);
  assert.ok(Math.hypot(minimumExcess, orbitSpeed) < solarEscape);
});

const transferMu = 256000;
const inner = 4000, outer = 16000;
const semiMajor = (inner + outer) / 2;
const travelTime = period(transferMu, semiMajor) / 2;
const innerCircle = sqrt(transferMu / inner), outerCircle = sqrt(transferMu / outer);

// 用近远两端等面积关系和重力势能差先解远端速度。
const changeKinetic = transferMu * (1 / inner - 1 / outer);
const farSpeed = sqrt(2 * changeKinetic / ((outer / inner) ** 2 - 1));
const nearSpeed = (outer / inner) * farSpeed;

check('例 3 转移两端守恒、两次增能、飞行时间和交会相位', () => {
  near(semiMajor, 10000);
  near(travelTime, 6210, 0.001);
  near(nearSpeed, 10.12, 0.001);
  near(farSpeed, 2.53, 0.001);
  near(energy(transferMu, inner, innerCircle), -32);
  near(energy(transferMu, inner, nearSpeed), -12.8);
  near(energy(transferMu, outer, farSpeed), -12.8);
  near(energy(transferMu, outer, outerCircle), -8);
  near((nearSpeed ** 2 - innerCircle ** 2) / 2, 19.2);
  near((outerCircle ** 2 - farSpeed ** 2) / 2, 4.8);
  near((transferMu / inner ** 2) / (transferMu / outer ** 2), 16);
  const targetRotation = 360 * travelTime / period(transferMu, outer);
  near(targetRotation, 88.94, 0.0001);
  near(180 - targetRotation, 91.06, 0.0001);
  assert.ok(targetRotation < 180);
});

check('例 4 直接代入两个角度、会合周期、同轨保持相位', () => {
  const T = 37;
  const innerAngle = (time) => 2 * PI * time / T;
  const outerAngle = (time) => PI / 2 + 2 * PI * time / (8 * T);
  const firstTime = 2 * T / 7;
  near(innerAngle(firstTime), 4 * PI / 7);
  near(innerAngle(firstTime), outerAngle(firstTime));
  assert.ok(innerAngle(firstTime / 2) < outerAngle(firstTime / 2));
  const afterOneCycle = firstTime + 8 * T / 7;
  near(innerAngle(afterOneCycle) - outerAngle(afterOneCycle), 2 * PI);
  near(outerAngle(afterOneCycle) - 2 * PI * afterOneCycle / (8 * T), PI / 2);
});

check('例 5 两星力互校、质心、等边同转点两个向量分量', () => {
  const d = 6e8, rA = 2e8, rB = d - rA;
  const omega = 2 * PI / (6 * PI * 1e4);
  const mB = omega ** 2 * rA * d ** 2 / G;
  const mA = omega ** 2 * rB * d ** 2 / G;
  const force = G * mA * mB / d ** 2;
  near(mA + mB, 3.60e27, 0.001);
  near(mA, 2.40e27, 0.001);
  near(mB, 1.20e27, 0.001);
  near(mA / mB, 2);
  near((mB * rB - mA * rA) / (mA + mB), 0);
  near(force / mA, 2 / 9);
  near(force / mB, 4 / 9);
  const xP = (rB - rA) / 2, yP = sqrt(3) * d / 2;
  const aFromA = G * mA / d ** 2;
  const aFromB = G * mB / d ** 2;
  const omegaSquared = omega ** 2;
  near((aFromB - aFromA) / 2, -omegaSquared * xP);
  near(-(aFromA + aFromB) * sqrt(3) / 2, -omegaSquared * yP);
});

check('例 6 试验体质量、视重与赤道临界两侧', () => {
  const R = 7, g0 = 12;
  const mu = g0 * R ** 2;
  const force = (m) => m * mu / (2 * R) ** 2;
  near(force(6) / force(2), 3);
  near(force(2) / 2, g0 / 4);
  near(force(6) / 6, g0 / 4);
  near(force(6) - 6 * g0 / 4, 0);
  const surfacePeriod = period(mu, R);
  const normal = (omega) => 2 * (g0 - omega ** 2 * R);
  near(surfacePeriod, 2 * PI * sqrt(R / g0));
  near(normal(2 * PI / surfacePeriod), 0);
  near(normal(0), 2 * g0);
  assert.ok(normal(2 * PI / (1.01 * surfacePeriod)) > 0);
  assert.ok(normal(2 * PI / (0.99 * surfacePeriod)) < 0);
});

check('S1 圆轨道三个比与 vT 周长互校', () => {
  const speedRatio = sqrt(1 / 9);
  const periodRatio = 9 / speedRatio;
  near(speedRatio, 1 / 3);
  near(periodRatio, 27);
  near(speedRatio * periodRatio, 9);
  near(speedRatio ** 2 / 9, 1 / 81);
});

check('S2 剩余速度代回原始能量式', () => {
  const radius = 10, mu = 8 ** 2 * radius;
  const excess = 2 * sqrt(17);
  near(Math.hypot(excess, sqrt(2 * mu / radius)), 14);
  near(energy(mu, radius, 14), excess ** 2 / 2);
});

check('S3 两次降轨减速、比能量账和相同转移时间', () => {
  assert.ok(outerCircle > farSpeed && nearSpeed > innerCircle);
  near((farSpeed ** 2 - outerCircle ** 2) / 2, -4.8);
  near((innerCircle ** 2 - nearSpeed ** 2) / 2, -19.2);
  near(energy(transferMu, inner, innerCircle) - energy(transferMu, outer, outerCircle), -24);
  near(period(transferMu, (outer + inner) / 2) / 2, travelTime);
});

check('S4 质量比、反向加速度、总质量回代', () => {
  const L = 13, T = 42;
  const omega = 2 * PI / T;
  const d = 8 * L, rA = 3 * L, rB = 5 * L;
  const aA = omega ** 2 * rA, aB = omega ** 2 * rB;
  const mA = aB * d ** 2 / G, mB = aA * d ** 2 / G;
  near(aA / aB, 3 / 5);
  near(mA / mB, 5 / 3);
  near(mA + mB, 4 * PI ** 2 * (8 * L) ** 3 / (G * T ** 2));
  near(mA * aA, mB * aB);
});

console.log('P-06：' + passed + ' 组独立复算通过');
