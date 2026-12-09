#!/usr/bin/env node
/**
 * M-02「不等式工具：一元二次、含参与基本不等式」独立数值与符号表复算脚本。
 * 覆盖：D1–D4、例 1–例 6、开放追问、S1–S4。
 * 核对方法：数轴细格点扫描、含参全分支抽样、开区间下确界双向测试、网格极值搜索、等号冲突数值证伪。
 *
 * 运行：node lecture_notes/checks/calc-M-02.mjs
 */
import assert from 'node:assert/strict';

let groups = 0;
function check(name, fn) {
  fn();
  groups++;
}

function assertSamePred(p1, p2, pts, msg) {
  for (const x of pts) {
    assert.strictEqual(Boolean(p1(x)), Boolean(p2(x)), `${msg}（x=${x} 不一致）`);
  }
}

const GRID = [];
for (let i = -80; i <= 80; i++) GRID.push(i * 0.125);
const PTS = [...new Set([...GRID, -2, -1, -0.5, 0, 1 / 3, 1, 2, 3, 4].flatMap((v) => [v - 1e-5, v, v + 1e-5]))];

/* ---------------- 1. D1–D4 前置诊断 ---------------- */
check('D1–D4 前置诊断', () => {
  // D1 反例
  assert.ok(1 > -2 && !(1 * 1 > (-2) * (-2)));
  assert.ok(1 > -1 && !(1 / 1 < 1 / -1));
  // D2
  assertSamePred((x) => x * x - 5 * x + 6 > 0, (x) => x < 2 || x > 3, PTS, 'D2-1');
  assertSamePred((x) => -x * x + 4 * x - 3 >= 0, (x) => x >= 1 && x <= 3, PTS, 'D2-2');
  // D3: (x-3)/(x+2) >= 0 ⇔ x < -2 或 x >= 3
  assertSamePred((x) => x !== -2 && (x - 3) / (x + 2) >= 0, (x) => x < -2 || x >= 3, PTS, 'D3');
  // D4: x < 0, max(x + 9/x) = -6 at x = -3
  let mx = -Infinity;
  for (let x = -30; x <= -0.1; x += 0.05) mx = Math.max(mx, x + 9 / x);
  assert.ok(Math.abs(mx - (-6)) < 1e-6);
  assert.strictEqual(-3 + 9 / -3, -6);
});

/* ---------------- 2. 例 1：三个二次反求参数 + 移项通分分式不等式 ---------------- */
check('例 1 三个二次与分式不等式', () => {
  const a = -1, b = 1;
  assertSamePred((x) => a * x * x + b * x + 6 > 0, (x) => x > -2 && x < 3, PTS, '例 1(1) 原不等式');
  assertSamePred((x) => 6 * x * x + b * x + a <= 0, (x) => x >= -0.5 && x <= 1 / 3 + 1e-12, PTS, '例 1(1) 新不等式');
  // (2) (2x-1)/(x-2) >= 1 ⇔ x <= -1 或 x > 2
  assertSamePred((x) => x !== 2 && (2 * x - 1) / (x - 2) >= 1, (x) => x <= -1 || x > 2, PTS, '例 1(2) 分式');
  assert.strictEqual((-2 * 2 - 1) / (-2 - 2) >= 1, true, 'x=-2 在解集内，直接乘分母会漏掉');
});

/* ---------------- 3. 例 2：含参二次五分支 + 全实数恒正退化检验 ---------------- */
check('例 2(1) 含参二次不等式五分支', () => {
  const lhs = (a, x) => a * x * x - (a + 2) * x + 2;
  // a = 0 -> (1, +∞)
  assertSamePred((x) => lhs(0, x) < 0, (x) => x > 1, PTS, 'a=0');
  // a = -2 (<0) -> (-∞, -1) ∪ (1, +∞)
  assertSamePred((x) => lhs(-2, x) < 0, (x) => x < -1 || x > 1, PTS, 'a=-2');
  // a = 1 (0<a<2) -> (1, 2)
  assertSamePred((x) => lhs(1, x) < 0, (x) => x > 1 && x < 2, PTS, 'a=1');
  // a = 2 -> ∅
  assertSamePred((x) => lhs(2, x) < 0, () => false, PTS, 'a=2');
  // a = 4 (>2) -> (0.5, 1)
  assertSamePred((x) => lhs(4, x) < 0, (x) => x > 0.5 && x < 1, PTS, 'a=4');
});

check('例 2(2) 全实数恒正退化检验', () => {
  // kx^2 - 2kx + 3 > 0 ∀x∈R ⇔ k ∈ [0, 3)
  const alwaysPos = (k) => {
    for (let x = -50; x <= 50; x += 0.25) {
      if (k * x * x - 2 * k * x + 3 <= 0) return false;
    }
    return true;
  };
  for (const k of [0, 0.5, 2, 2.9]) assert.strictEqual(alwaysPos(k), true, `k=${k} 应恒正`);
  for (const k of [-0.5, 3, 4]) assert.strictEqual(alwaysPos(k), false, `k=${k} 不恒正`);
  // 临界 k=3 在 x=1 处恰好等于 0
  assert.strictEqual(3 * 1 - 6 * 1 + 3, 0);
});

/* ---------------- 4. 例 3：开区间下确界 4 变式 + 区间参分与等号不可达 ---------------- */
check('例 3(1) 开区间下确界四命题对照', () => {
  const openPts = [];
  for (let i = 1; i < 2000; i++) openPts.push((2 * i) / 2000);
  // ① ∀x∈(0,2), x^2 > a ⇔ a <= 0
  assert.strictEqual(openPts.every((x) => x * x > 0), true);
  assert.strictEqual(openPts.every((x) => x * x > 1e-4), false);
  // ③ ∃x∈(0,2), x^2 <= a ⇔ a > 0
  assert.strictEqual(openPts.some((x) => x * x <= 0), false);
  assert.strictEqual(openPts.some((x) => x * x <= 1e-4), true);
});

check('例 3(2) 区间恒成立参分与等号不可达变式', () => {
  const h = (x) => x + 4 / x;
  // [1, 4] 上最小值为 h(2) = 4
  let mn1 = Infinity;
  for (let x = 1; x <= 4; x += 0.005) mn1 = Math.min(mn1, h(x));
  assert.ok(Math.abs(mn1 - 4) < 1e-5);
  // [3, 6] 上 x=2 不可达，最小值为 h(3) = 13/3
  let mn2 = Infinity;
  for (let x = 3; x <= 6; x += 0.005) mn2 = Math.min(mn2, h(x));
  assert.ok(Math.abs(mn2 - 13 / 3) < 1e-5);
});

/* ---------------- 5. 例 4：配凑（正负双支）+ 乘 1 法 ---------------- */
check('例 4 配凑法与常数 1 代换', () => {
  const f = (x) => x + 16 / (x - 2);
  let mnPos = Infinity;
  for (let x = 2.05; x <= 30; x += 0.05) mnPos = Math.min(mnPos, f(x));
  assert.ok(Math.abs(mnPos - 10) < 1e-6);
  assert.strictEqual(f(6), 10);

  let mxNeg = -Infinity;
  for (let x = -30; x <= 1.95; x += 0.05) mxNeg = Math.max(mxNeg, f(x));
  assert.ok(Math.abs(mxNeg - (-6)) < 1e-6);
  assert.strictEqual(f(-2), -6);

  // 2a + b = 6, a,b > 0, min(2/a + 1/b) = 3/2 at (2, 2)
  let mnS = Infinity;
  for (let a = 0.05; a < 2.95; a += 0.01) {
    const b = 6 - 2 * a;
    mnS = Math.min(mnS, 2 / a + 1 / b);
  }
  assert.ok(Math.abs(mnS - 1.5) < 1e-5);
  assert.strictEqual(2 / 2 + 1 / 2, 1.5);
});

/* ---------------- 6. 例 5：双变量消元互校 + 双换元 ---------------- */
check('例 5 消元法双路互校与双换元', () => {
  // xy + 2x + y = 6, x,y>0 -> min(2x+y) = 4 at (1, 2)
  let mn = Infinity;
  for (let x = 0.01; x < 2.99; x += 0.005) {
    const y = (6 - 2 * x) / (x + 1);
    assert.ok(y > 0);
    mn = Math.min(mn, 2 * x + y);
  }
  assert.ok(Math.abs(mn - 4) < 1e-5);
  assert.strictEqual(1 * 2 + 2 * 1 + 2, 6);
  assert.strictEqual(2 * 1 + 2, 4);

  // a>1, b>2, a+b=7, min(1/(a-1) + 4/(b-2)) = 9/4 at a=7/3, b=14/3
  let mn2 = Infinity;
  for (let u = 0.01; u < 3.99; u += 0.005) {
    const v = 4 - u;
    mn2 = Math.min(mn2, 1 / u + 4 / v);
  }
  assert.ok(Math.abs(mn2 - 2.25) < 1e-4);
  assert.ok(Math.abs(1 / (7 / 3 - 1) + 4 / (14 / 3 - 2) - 2.25) < 1e-12);
});

/* ---------------- 7. 例 6 & 开放追问：多次放缩冲突 vs 相容 + 重要不等式链反例 ---------------- */
check('例 6 多次放缩等号冲突与相容检验', () => {
  // (1) T(r) = (1+r)(1 + 4/r) = 5 + r + 4/r, min = 9 at r=2 (严格 > 错解 8)
  let mnT = Infinity;
  for (let r = 0.05; r <= 40; r += 0.01) mnT = Math.min(mnT, (1 + r) * (1 + 4 / r));
  assert.ok(Math.abs(mnT - 9) < 1e-5);
  assert.ok(mnT > 8.99);

  // (2) M(t) = (t^2 + 3)/(t + 1), t > 0, min = 2 at t = 1
  let mnM = Infinity;
  for (let t = 0.01; t <= 20; t += 0.005) mnM = Math.min(mnM, (t * t + 3) / (t + 1));
  assert.ok(Math.abs(mnM - 2) < 1e-5);
  assert.strictEqual((1 + 3) / (1 + 1), 2);

  // (3) a > b > 0, W = a^2 + 16/(b(a-b)), min = 16 at a=2√2, b=√2
  let mnW = Infinity;
  for (let a = 0.2; a <= 10; a += 0.05) {
    for (let b = 0.05; b < a - 0.02; b += 0.05) {
      mnW = Math.min(mnW, a * a + 16 / (b * (a - b)));
    }
  }
  assert.ok(mnW >= 16 - 1e-9);
  const a0 = 2 * Math.SQRT2, b0 = Math.SQRT2;
  assert.ok(Math.abs(a0 * a0 + 16 / (b0 * (a0 - b0)) - 16) < 1e-12);

  // 附带 a=4 时的对比：b=2 得 16 + 4 = 20 > 16
  assert.strictEqual(4 * 4 + 16 / (2 * (4 - 2)), 20);

  // 开放追问：重要不等式链在 a,b>0 成立，但在 a=-1, b=-4 时 H=-1.6 > A=-2.5 反转
  for (const [a, b] of [[1, 4], [2, 8], [3, 3]]) {
    const H = 2 / (1 / a + 1 / b);
    const G = Math.sqrt(a * b);
    const A = (a + b) / 2;
    const Q = Math.sqrt((a * a + b * b) / 2);
    assert.ok(H <= G + 1e-12 && G <= A + 1e-12 && A <= Q + 1e-12);
  }
  const Hneg = 2 / (1 / -1 + 1 / -4); // -1.6
  const Aneg = (-1 + -4) / 2; // -2.5
  assert.ok(Hneg > Aneg);
});

/* ---------------- 8. S1–S4 自测复算 ---------------- */
check('S1–S4 自测全检', () => {
  // S1: (3x-2)/(x+1) <= 2 ⇔ (x-4)/(x+1) <= 0 ⇔ (-1, 4]
  assertSamePred((x) => x !== -1 && (3 * x - 2) / (x + 1) <= 2, (x) => x > -1 && x <= 4, PTS, 'S1');

  // S2: mx^2 - 4mx + m + 3 > 0 ∀x∈R ⇔ m ∈ [0, 1)
  const s2Ok = (m) => {
    for (let x = -40; x <= 40; x += 0.25) if (m * x * x - 4 * m * x + m + 3 <= 0) return false;
    return true;
  };
  for (const m of [0, 0.2, 0.9]) assert.strictEqual(s2Ok(m), true);
  for (const m of [-0.5, 1, 2]) assert.strictEqual(s2Ok(m), false);

  // S3: x+2y=8, min(1/x + 2/y) = 9/8 at x=y=8/3; u∈[4,10], min(u+9/u) = 25/4
  let mn3 = Infinity;
  for (let y = 0.02; y < 3.98; y += 0.01) {
    const x = 8 - 2 * y;
    mn3 = Math.min(mn3, 1 / x + 2 / y);
  }
  assert.ok(Math.abs(mn3 - 9 / 8) < 1e-4);
  assert.ok(Math.abs(1 / (8 / 3) + 2 / (8 / 3) - 9 / 8) < 1e-12);
  let mnU = Infinity;
  for (let u = 4; u <= 10; u += 0.01) mnU = Math.min(mnU, u + 9 / u);
  assert.ok(Math.abs(mnU - 6.25) < 1e-6);

  // S4: (x+2y)(1/x + 2/y) min = 9 at x=y (错解 8)
  let mn4 = Infinity;
  for (let r = 0.05; r <= 30; r += 0.01) mn4 = Math.min(mn4, (1 + 2 * r) * (1 + 2 / r));
  assert.ok(Math.abs(mn4 - 9) < 1e-5);
});

console.log(`M-02 复算全部通过（${groups} 组断言）。`);
