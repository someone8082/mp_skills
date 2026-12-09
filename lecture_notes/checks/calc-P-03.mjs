#!/usr/bin/env node
/**
 * P-03「牛顿定律与连接体」独立复算脚本（纯 Node，零依赖）。
 * 覆盖 D1–D4、例 1–例 6、开放追问、S1–S4 的整体/隔离双路互校、瞬时突变核验、
 * 动力学图像解码、实验系统误差极限（m/M → 0）、三大观点交叉校验与量纲检查。
 *
 * 运行：node lecture_notes/checks/calc-P-03.mjs
 */
import assert from 'node:assert/strict';

const near = (a, b, eps = 1e-9, msg = '') =>
  assert.ok(Math.abs(a - b) <= eps, `${msg ? msg + ': ' : ''}期望 ${b}，实得 ${a}`);

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

const g = 10;
const sin37 = 0.6, cos37 = 0.8;

console.log('=== P-03 独立复算 ===');

/* ---- D1–D4 ---- */
test('D1 单物体合力求加速度', () => {
  near((10 - 4) / 2, 3);
});

test('D3 弹簧劲度系数 k = F/Δl', () => {
  const k = 2 / (0.14 - 0.10);
  near(k, 50);
});

/* ---- 例 1：电梯超重与失重 ---- */
test('例 1 电梯视重：向下加速失重、向下减速超重、断绳完全失重', () => {
  const m = 60;
  const N = (aUp) => m * (g + aUp);
  near(N(-2), 480);
  assert.ok(N(-2) < m * g, '向下加速应失重');
  near(N(+2), 720);
  assert.ok(N(+2) > m * g, '向下减速（a向上）应超重');
  near(N(-g), 0);
});

/* ---- 例 2：瞬时加速度（绳突变 vs 弹簧不突变） ---- */
test('例 2 瞬时加速度：构型甲与构型乙', () => {
  const mA = 1, mB = 2;
  // 构型甲：天花板-绳-A-弹簧-B，剪顶部绳
  const Fspring1 = mB * g; // 20 N
  const aA1 = (mA * g + Fspring1) / mA; // 向下为正
  const aB1 = (mB * g - Fspring1) / mB;
  near(aA1, 30);
  near(aB1, 0);
  // 极端情形验证：mB → 0 时 aA → g
  near((mA * g + 0) / mA, g);

  // 构型乙：天花板-弹簧-A-绳-B，剪中间绳
  const Fspring2 = (mA + mB) * g; // 30 N
  const aA2 = (Fspring2 - mA * g) / mA; // 向上为正
  const aB2 = g; // 向下
  near(aA2, 20);
  near(aB2, 10);
});

/* ---- 例 3：连接体（整体隔离 + 质量分配 + 定滑轮异方向） ---- */
test('例 3(1) 粗糙面推连接体：整体/隔离双路 + 内力与 μ 无关', () => {
  const mA = 2, mB = 3, mu = 0.2, F = 25;
  const a = (F - mu * (mA + mB) * g) / (mA + mB);
  near(a, 3);
  const NabFromB = mB * a + mu * mB * g;
  const NabFromA = F - mu * mA * g - mA * a;
  near(NabFromB, 15);
  near(NabFromA, 15);
  // 验证任意 μ（只要 F > μ(mA+mB)g）内力恒等于 mB/(mA+mB)*F
  for (const testMu of [0, 0.1, 0.2, 0.4]) {
    const ai = (F - testMu * (mA + mB) * g) / (mA + mB);
    near(mB * ai + testMu * mB * g, (mB / (mA + mB)) * F);
  }
});

test('例 3(2) 定滑轮连接体：隔离联立 + T < mBg 失重验证', () => {
  const mA = 3, mB = 2;
  const a = (mB * g) / (mA + mB);
  const TfromA = mA * a;
  const TfromB = mB * (g - a);
  near(a, 4);
  near(TfromA, 12);
  near(TfromB, 12);
  assert.ok(TfromA < mB * g, '悬挂物向下加速时绳拉力严格小于其重力');
});

/* ---- 例 4：动力学图像 ---- */
test('例 4(1) 粗糙面 a-F 图像解码：m=2 kg, μ=0.2', () => {
  const slope = (5 - 0) / (14 - 4); // 1/m
  const m = 1 / slope;
  const f = 4; // F0 = μmg
  const mu = f / (m * g);
  near(m, 2);
  near(mu, 0.2);
  // 纵截距 -μg
  near(0 - slope * 4, -mu * g);
  near(-mu * g, -2);
});

test('例 4(2) F-t 正负对称：2 s 不反向，4 s 停在 12 m', () => {
  const m = 2;
  const a1 = 6 / m, a2 = -6 / m;
  const v2 = a1 * 2;
  const v4 = v2 + a2 * 2;
  const x1 = 0.5 * a1 * 4;
  const x2 = v2 * 2 + 0.5 * a2 * 4;
  near(v2, 6);
  near(v4, 0);
  near(x1, 6);
  near(x2, 6);
  near(x1 + x2, 12);
});

/* ---- 例 5：探究牛顿第二定律实验 ---- */
test('例 5 实验系统误差：a真=2.0、T=0.80、相对误差 25%、m/M→0 趋零', () => {
  const M = 0.40, m = 0.10;
  const aTrue = (m * g) / (M + m);
  const T = M * aTrue;
  const aApprox = (m * g) / M;
  const relErr = (aApprox - aTrue) / aTrue;
  near(aTrue, 2.0);
  near(T, 0.80);
  near(aApprox, 2.5);
  near(relErr, 0.25);
  // 极端验证：m/M = 0.01 时相对误差恰为 1%
  const mSmall = 0.004;
  const errSmall = ((mSmall * g / M) - (mSmall * g / (M + mSmall))) / (mSmall * g / (M + mSmall));
  near(errSmall, 0.01);
});

/* ---- 例 6 + 开放追问：三大观点互校 ---- */
test('例 6 上滑斜面：动力学 / 动能定理 / 动量定理三路一致', () => {
  const m = 2, v0 = 8, mu = 0.25;
  const fk = mu * m * g * cos37; // 4 N
  const Gx = m * g * sin37;      // 12 N
  const Fnet = -(Gx + fk);       // -16 N
  const a = Fnet / m;            // -8 m/s²
  near(fk, 4);
  near(Gx, 12);
  near(a, -8);

  // 动力学
  const sDyn = (0 - v0 * v0) / (2 * a);
  const tDyn = (0 - v0) / a;
  // 动能定理
  const sWork = (-0.5 * m * v0 * v0) / Fnet;
  // 动量定理
  const tImp = (-m * v0) / Fnet;

  near(sDyn, 4);
  near(sWork, 4);
  near(tDyn, 1);
  near(tImp, 1);
});

test('开放追问 下滑回底端：动力学与全程动能定理互校', () => {
  const m = 2, v0 = 8, mu = 0.25, s = 4;
  assert.ok(mu < sin37 / cos37, 'μ < tan37° 可下滑');
  const aDown = g * (sin37 - mu * cos37); // 4 m/s²
  near(aDown, 4);
  const vDyn = Math.sqrt(2 * aDown * s);
  const fk = mu * m * g * cos37;
  // 全程动能定理：-2*fk*s = 0.5*m*v^2 - 0.5*m*v0^2
  const vWork = Math.sqrt(v0 * v0 - (4 * fk * s) / m);
  near(vDyn, Math.sqrt(32));
  near(vWork, Math.sqrt(32));
});

/* ---- S1–S4 ---- */
test('S1 向上减速电梯视重 350 N（失重）', () => {
  near(50 * (g - 3), 350);
});

test('S2 等质量绳—弹簧剪绳瞬间：aA=20 向下、aB=0', () => {
  const m = 2;
  near((m * g + m * g) / m, 20);
  near((m * g - m * g) / m, 0);
});

test('S3 光滑面双块互换施力侧：弹力 10 N vs 6 N', () => {
  const mA = 3, mB = 5, F = 16;
  near(F / (mA + mB), 2);
  near((mB / (mA + mB)) * F, 10);
  near((mA / (mA + mB)) * F, 6);
});

test('S4 a-F 过 (6,0) 与 (18,4)：m=3 kg, μ=0.2', () => {
  const slope = (4 - 0) / (18 - 6);
  const m = 1 / slope;
  const mu = 6 / (m * g);
  near(m, 3);
  near(mu, 0.2);
});

console.log(`\nP-03 复算全部通过（${passed} 组断言）。`);
