#!/usr/bin/env node
/**
 * P-01「运动的描述与图像」独立复算脚本（纯 Node，零依赖）。
 * 覆盖 D1–D4、例 1–例 7、开放追问、S1–S4 的闭式解、分段数值积分（梯形与辛普森互校）、
 * 二分找根、有效时段筛根、临界两侧扰动与量纲检查。
 *
 * 运行：node lecture_notes/checks/calc-P-01.mjs
 */
import assert from 'node:assert/strict';

const near = (a, b, eps = 1e-6, msg = '') =>
  assert.ok(Math.abs(a - b) <= eps, `${msg ? msg + ': ' : ''}期望 ${b}，实得 ${a}`);

// 独立数值积分：复合梯形法与辛普森法互校
function trapz(f, a, b, n = 2000) {
  const h = (b - a) / n;
  let sum = 0.5 * (f(a) + f(b));
  for (let i = 1; i < n; i++) sum += f(a + i * h);
  return sum * h;
}
function simpson(f, a, b, n = 2000) {
  const m = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / m;
  let sum = f(a) + f(b);
  for (let i = 1; i < m; i++) sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
  return (sum * h) / 3;
}
function bisect(f, lo, hi, iter = 100) {
  let a = lo, b = hi, fa = f(a), fb = f(b);
  assert.ok(fa * fb <= 0, `bisect 区间 [${lo}, ${hi}] 端点同号`);
  for (let i = 0; i < iter; i++) {
    const mid = 0.5 * (a + b);
    const fm = f(mid);
    if (fa * fm <= 0) { b = mid; fb = fm; }
    else { a = mid; fa = fm; }
  }
  return 0.5 * (a + b);
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log('=== P-01 独立复算 ===');

/* ---- D1–D4 ---- */
test('D1 一维相对速度（以车 A 为参考系）', () => {
  const vA = 15, vB = 10; // 向东为正
  near(vB - vA, -5, 1e-12, 'v_rel');
});

test('D2 往返运动：位移/路程/平均速度/平均速率', () => {
  const dx = 30 - 30, dist = 30 + 30, dt = 20;
  near(dx, 0);
  near(dist, 60);
  near(dx / dt, 0);
  near(dist / dt, 3);
});

test('D3 速度与加速度同负时速率增大（加速）', () => {
  const v0 = -6, a = -2, dt = 1;
  const v1 = v0 + a * dt;
  assert.ok(v0 * a > 0 && Math.abs(v1) > Math.abs(v0), 'v 与 a 同号应加速');
});

test('D4 第 3 秒内与前 3 秒内时长', () => {
  near(3 - 2, 1);
  near(3 - 0, 3);
});

/* ---- 例 1：刹车有效时段 ---- */
test('例 1 刹车：3 s 与 6 s 位移 + 盲套公式反证', () => {
  const v0 = 20, a = -5;
  const tStop = -v0 / a;
  near(tStop, 4, 1e-12, 't_stop');
  const vPhys = (t) => (t <= tStop ? v0 + a * t : 0);

  // 3 s（有效时段内）
  near(vPhys(3), 5);
  const x3Formula = v0 * 3 + 0.5 * a * 9;
  const x3Trapz = trapz(vPhys, 0, 3);
  const x3Simp = simpson(vPhys, 0, 3);
  near(x3Formula, 37.5);
  near(x3Trapz, 37.5, 1e-4);
  near(x3Simp, 37.5, 1e-6);

  // 6 s（超出有效时段）
  const x6Phys = trapz(vPhys, 0, 4) + trapz(vPhys, 4, 6);
  const xStop = (0 - v0 * v0) / (2 * a);
  near(xStop, 40);
  near(x6Phys, 40, 1e-4);

  // 盲套公式到 6 s 产生倒退 10 m 谬误
  const x6Blind = v0 * 6 + 0.5 * a * 36;
  near(x6Blind, 30);
  near(xStop - x6Blind, 10);
});

/* ---- 例 2：竖直上抛（同高两正根 + 落地筛负根 + 四口径对照） ---- */
test('例 2 竖直上抛：同高两根、落地筛选、路程与四口径', () => {
  const v0 = 15, g = 10, H = 20;
  const y = (t) => v0 * t - 0.5 * g * t * t;
  const v = (t) => v0 - g * t;

  // (1) 上方 10 m：5t^2 - 15t + 10 = 0 → t = 1, 2
  const tUp10 = bisect((t) => y(t) - 10, 0, 1.5);
  const tDn10 = bisect((t) => y(t) - 10, 1.5, 3);
  near(tUp10, 1, 1e-8);
  near(tDn10, 2, 1e-8);
  near(v(1), 5);
  near(v(2), -5);

  // (2) 落地 y = -20：5t^2 - 15t - 20 = 0 → t = -1（舍）, 4
  const disc = 15 * 15 - 4 * 5 * (-20);
  const r1 = (15 - Math.sqrt(disc)) / 10;
  const r2 = (15 + Math.sqrt(disc)) / 10;
  near(r1, -1);
  near(r2, 4);
  near(v(4), -25);
  // 独立速度位移公式校验 v^2 - v0^2 = -2g(-H)
  near(v(4) * v(4) - v0 * v0, 2 * g * H);

  // (3) 全程四口径
  const tTop = v0 / g;
  near(tTop, 1.5);
  const yMax = y(tTop);
  near(yMax, 11.25);
  const disp = y(4) - y(0);
  const distFormula = yMax + (yMax + H);
  const distNum = simpson((t) => Math.abs(v(t)), 0, 1.5) + simpson((t) => Math.abs(v(t)), 1.5, 4);
  near(disp, -20);
  near(distFormula, 42.5);
  near(distNum, 42.5, 1e-6);
  near(disp / 4, -5);
  near(distFormula / 4, 10.625);
});

/* ---- 例 3：v-t 跨零 ---- */
test('例 3 v-t 跨零：三段加速度、位移、路程、平均速率与折返点', () => {
  const v = (t) => (t <= 2 ? 2 * t : t <= 4 ? 4 - 2 * (t - 2) : -2 * (t - 4));
  near((v(2) - v(0)) / 2, 2);
  near((v(4) - v(2)) / 2, -2);
  near((v(6) - v(4)) / 2, -2);
  // 4-6 s 为反向加速
  assert.ok(v(5) < 0 && -2 < 0 && v(5) * (-2) > 0);

  const x2 = simpson(v, 0, 2);
  const x4 = x2 + simpson(v, 2, 4);
  const x6 = x4 + simpson(v, 4, 6);
  const dist = simpson((t) => Math.abs(v(t)), 0, 2) +
               simpson((t) => Math.abs(v(t)), 2, 4) +
               simpson((t) => Math.abs(v(t)), 4, 6);
  near(x2, 4, 1e-6);
  near(x4, 8, 1e-6);
  near(x6, 4, 1e-6);
  near(dist, 12, 1e-6);
  near(dist / 6, 2.0, 1e-6);
});

/* ---- 例 4：非常规图像（a-t 分段矩形 + x/t-t & v²-x） ---- */
test('例 4(1) a-t 分段矩形：速度变化与逐段位移互校', () => {
  const v = (t) => (t <= 2 ? 2 * t : t <= 4 ? 4 - (t - 2) : 2);
  const dv = trapz(() => 2, 0, 2) + trapz(() => -1, 2, 4) + trapz(() => 0, 4, 6);
  near(dv, 2, 1e-12);
  near(v(2), 4);
  near(v(4), 2);
  near(v(6), 2);
  const x = simpson(v, 0, 2) + simpson(v, 2, 4) + simpson(v, 4, 6);
  near(x, 14, 1e-6);
});

test('例 4(2) x/t-t 与 v²-x 斜率截距解码', () => {
  const v0 = 4;
  const slopeXT = (10 - 4) / (2 - 0); // = a/2
  const a = 2 * slopeXT;
  near(slopeXT, 3);
  near(a, 6);
  // 代回校验 x(t)/t 在 t=0.5, 2, 5
  for (const t of [0.5, 2, 5]) {
    const x = v0 * t + 0.5 * a * t * t;
    near(x / t, 4 + 3 * t, 1e-12);
    const v = v0 + a * t;
    near(v * v, v0 * v0 + 2 * a * x, 1e-10);
  }
  near(v0 * v0, 16);
  near(2 * a, 12);
});

/* ---- 例 5：追及三问 ---- */
test('例 5 匀速追匀加速：最小间距、临界与两次相遇', () => {
  const D = (d, t) => d + 0.5 * t * t - 10 * t;
  // d=60 最小间距 10 m @ 10 s（网格扫描 + 闭式）
  let minD = Infinity, tMin = 0;
  for (let i = 0; i <= 2000; i++) {
    const t = (20 * i) / 2000;
    const val = D(60, t);
    if (val < minD) { minD = val; tMin = t; }
  }
  near(tMin, 10, 0.01);
  near(minD, 10, 1e-6);

  // 临界 d=50 两侧扰动
  near(D(50, 10), 0);
  assert.ok(D(50.1, 10) > 0, 'd=50.1 不相遇');
  assert.ok(D(49.9, 10) < 0, 'd=49.9 两次相遇');

  // d=40 两根 10 ± 2√5
  const r1 = bisect((t) => D(40, t), 0, 10);
  const r2 = bisect((t) => D(40, t), 10, 20);
  near(r1, 10 - Math.sqrt(20), 1e-8);
  near(r2, 10 + Math.sqrt(20), 1e-8);
  assert.ok(r1 > 0 && r2 > r1);
});

/* ---- 例 6：刹车追及 + 最早事件截断 ---- */
test('例 6 刹车追及：共速最近、临界 18 m、d=10 在 1 s 追尾（舍 5 s 伪根）', () => {
  const v1 = 20, a = -4, v2 = 8;
  const tStop = -v1 / a; // 5 s
  const tEq = (v2 - v1) / a; // 3 s
  near(tStop, 5);
  near(tEq, 3);
  assert.ok(tEq < tStop);

  const x1 = (t) => (t <= tStop ? v1 * t + 0.5 * a * t * t : 50);
  const x2 = (d, t) => d + v2 * t;
  const D = (d, t) => x2(d, t) - x1(t);

  // (1) d=30：t=3 s 最近 12 m，t=5 s 拉开至 20 m
  near(D(30, 3), 12);
  near(D(30, 5), 20);
  // 扫描全有效段确认 12 m 为全局最小
  for (let i = 0; i <= 1000; i++) {
    const t = (8 * i) / 1000;
    assert.ok(D(30, t) >= 12 - 1e-9);
  }

  // (2) 临界 d_c = 18 m（三角形面积互校：0.5*(20-8)*3）
  const dcArea = 0.5 * (v1 - v2) * tEq;
  near(dcArea, 18);
  near(D(18, 3), 0);
  assert.ok(D(18.1, 3) > 0 && D(17.9, 3) < 0);

  // (3) d=10：两根 t=1（真实追尾）与 t=5（穿透伪根）
  const tHit = bisect((t) => D(10, t), 0, 3);
  const tGhost = bisect((t) => D(10, t), 3, 5);
  near(tHit, 1, 1e-8, '首次追尾时刻应为 1 s');
  near(tGhost, 5, 1e-8, '穿透后数学第二根为 5 s');
  assert.ok(v1 + a * tHit > v2, '1 s 时甲速大于乙速，真追尾');
  assert.ok(v1 + a * tGhost < v2, '5 s 时甲速小于乙速，属拉开阶段伪根');
});

/* ---- 例 7：纸带中点速度与逐差法 ---- */
test('例 7 纸带实验：T=0.10 s、v3=0.325、a=0.500、v0=0.175 三路互校', () => {
  const f = 50, nIntervals = 5;
  const T = nIntervals / f;
  near(T, 0.10);
  const s = [0.0200, 0.0250, 0.0300, 0.0350, 0.0400, 0.0450]; // m

  // 逐差法
  const aDiff = ((s[3] + s[4] + s[5]) - (s[0] + s[1] + s[2])) / (9 * T * T);
  near(aDiff, 0.500, 1e-12);

  // 中点时刻速度
  const v = [1, 2, 3, 4, 5].map((i) => (s[i - 1] + s[i]) / (2 * T));
  near(v[2], 0.325, 1e-12, 'v3');
  const v0 = v[2] - 3 * aDiff * T;
  near(v0, 0.175, 1e-12, 'v0');

  // v-t 斜率互校
  const aSlope = (v[4] - v[0]) / (4 * T);
  near(aSlope, aDiff, 1e-12);

  // 代回逐段 s_k = v0*T + (k-0.5)*a*T^2
  for (let k = 1; k <= 6; k++) {
    near(v0 * T + (k - 0.5) * aDiff * T * T, s[k - 1], 1e-12);
  }
});

test('纸带删去中段后须保留原时间间隔', () => {
  const [s1, , s3, s4, s5] = [1, 2, 3, 4, 5];
  const consecutive = ((s4 + s5) - (s1 + s3)) / 4;
  const actual = ((s4 + s5) - (s1 + s3)) / ((4 - 1) + (5 - 3));
  near(consecutive, 1.25);
  near(actual, 1);
});

/* ---- 开放追问：延迟启动追及 ---- */
test('开放追问 延迟启动：最大间距 45 m @ 7 s、追上 7+3√5 ≈ 13.71 s', () => {
  const t0 = 2, vA = 10, aB = 2;
  const D = (t) => (t <= t0 ? vA * t : vA * t - 0.5 * aB * (t - t0) ** 2);
  near(D(2), 20);
  near(D(7), 45);
  for (let i = 0; i <= 1000; i++) {
    const t = (14 * i) / 1000;
    assert.ok(D(t) <= 45 + 1e-9);
  }
  const tCatch = bisect(D, 7, 20);
  near(tCatch, 7 + 3 * Math.sqrt(5), 1e-8);
});

/* ---- S1–S4 ---- */
test('S1 刹车 12 m/s、a=-3、6 s 位移 24 m', () => {
  const tStop = 12 / 3;
  near(tStop, 4);
  near(0.5 * 12 * 4, 24);
});

test('S2 15 m 上抛 10 m/s：t=3 s、v=-20 m/s', () => {
  // 10t - 5t^2 = -15 => t^2 - 2t - 3 = 0 => t=3, -1
  near(10 * 3 - 5 * 9, -15);
  near(10 - 10 * 3, -20);
});

test('S3 v²-x 图像过 (0,4) 与 (5,24)：v0=2、a=2', () => {
  const v0 = Math.sqrt(4);
  const slope = (24 - 4) / (5 - 0); // = 2a
  const a = slope / 2;
  near(v0, 2);
  near(a, 2);
  near(v0 * v0 + 2 * a * 5, 24);
});

test('S4 匀速相遇 3.5 s @ 21 m；刹车追静止 6-2√2 ≈ 3.17 s', () => {
  const t1 = 14 / (6 - 2);
  near(t1, 3.5);
  near(6 * t1, 21);

  // 刹车追静止：v0=6, a=-1 => tStop=6, xStop=18 > 14
  const xStop = 36 / 2;
  near(xStop, 18);
  const f = (t) => 14 - (6 * t - 0.5 * t * t);
  const tHit = bisect(f, 0, 6);
  near(tHit, 6 - 2 * Math.sqrt(2), 1e-8);
  assert.ok(tHit < 6 && 6 + 2 * Math.sqrt(2) > 6);
});

console.log(`\nP-01 复算全部通过（${passed} 组断言）。`);
