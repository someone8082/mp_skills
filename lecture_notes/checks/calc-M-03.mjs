#!/usr/bin/env node
/**
 * M-03「函数概念与性质：定义域、单调、奇偶、对称、周期」独立数值与性质复算脚本。
 * 覆盖：D1–D4、例 1–例 6、开放追问、S1–S4。
 * 核对方法：定义域格点筛选、差分单调扫描、对称/周期恒等式抽样验证、反例数值证伪。
 *
 * 运行：node lecture_notes/checks/calc-M-03.mjs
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
const PTS = [...new Set([...GRID, -4, -3, -2, -1, 0, 1, 2, 2.5, 3, 4, 5].flatMap((v) => [v - 1e-5, v, v + 1e-5]))];

/* ---------------- 1. D1–D4 前置诊断 ---------------- */
check('D1–D4 前置诊断', () => {
  // D1: sqrt(6-2x)/(x-1) 定义域 (-∞,1)∪(1,3]
  assertSamePred((x) => 6 - 2 * x >= 0 && x !== 1, (x) => x <= 3 && x !== 1, PTS, 'D1 定义域');
  // D2: f(2x-2) 定义域 [1,3]
  assertSamePred((x) => 2 * x - 2 >= 0 && 2 * x - 2 <= 4, (x) => x >= 1 && x <= 3, PTS, 'D2 复合定义域');
  // D3: -1/x 跨 0 反例：-1 < 1 但 -1/(-1)=1 > -1/1=-1
  assert.ok(-1 < 1 && -1 / -1 > -1 / 1);
  // D4: [-2, 3] 不对称（3 在域内而 -3 不在）
  const inD4 = (x) => x >= -2 && x <= 3;
  assert.strictEqual(inD4(3) && !inD4(-3), true);
});

/* ---------------- 2. 例 1：复合定义域 + 方程组求解析式 + 分离常数求值域 ---------------- */
check('例 1 复合定义域、解析式与值域', () => {
  // (1) f(2x+1) 定义域 [-1,3] -> D_f = [-1,7]; f(x-1)/sqrt(5-x) -> [0, 5)
  assertSamePred(
    (x) => x - 1 >= -1 && x - 1 <= 7 && 5 - x > 0,
    (x) => x >= 0 && x < 5,
    PTS,
    '例 1(1)',
  );
  // (2) 2f(x) + f(-x) = 3x + 6 -> f(x) = 3x + 2
  const f = (x) => 3 * x + 2;
  for (const x of [-5, -1.5, 0, 2, 7.25]) {
    assert.ok(Math.abs(2 * f(x) + f(-x) - (3 * x + 6)) < 1e-12);
  }
  // (3) h(x) = (2x^2+1)/(x^2+2) = 2 - 3/(x^2+2) 值域 [0.5, 2)
  const h = (x) => (2 * x * x + 1) / (x * x + 2);
  assert.strictEqual(h(0), 0.5);
  for (const x of [-100, -5, -1, 0, 1, 5, 100]) {
    assert.ok(h(x) >= 0.5 - 1e-12 && h(x) < 2);
  }
  assert.ok(2 - h(1000) < 1e-5);
});

/* ---------------- 3. 例 2：对勾函数单调性 + 奇函数参数回代 ---------------- */
check('例 2 单调性定义差商与奇函数参数', () => {
  const f = (x) => x + 4 / x;
  // (0, 2] 严格递减
  for (let x = 0.2; x < 1.95; x += 0.1) assert.ok(f(x) > f(x + 0.05));
  // [2, +∞) 严格递增
  for (let x = 2.0; x < 10; x += 0.2) assert.ok(f(x) < f(x + 0.1));

  // g(x) = (2^x - 1)/(2^x + 1) 为奇函数
  const g = (x) => (2 ** x - 1) / (2 ** x + 1);
  assert.strictEqual(g(0), 0);
  for (const x of [-4, -1.5, -0.3, 0.7, 3]) {
    assert.ok(Math.abs(g(-x) + g(x)) < 1e-12);
  }
});

/* ---------------- 4. 例 3：抽象偶函数/奇函数不等式 ---------------- */
check('例 3 抽象函数不等式（含定义域交集）', () => {
  // (1) f(x) = ln(9 - x^2), f(2a-1) > f(a+1) ⇔ a ∈ (0, 2)
  const inDom = (u) => 9 - u * u > 0;
  const f = (u) => Math.log(9 - u * u);
  assertSamePred(
    (a) => inDom(2 * a - 1) && inDom(a + 1) && f(2 * a - 1) > f(a + 1),
    (a) => a > 0 && a < 2,
    PTS,
    '例 3(1)',
  );

  // (2) 奇函数 h(x) = x^3 + x 在 [-3, 3] 上递增，h(2t-1) + h(t-2) <= 0 ⇔ t ∈ [-1, 1]
  const h = (u) => u * u * u + u;
  const inH = (u) => u >= -3 && u <= 3;
  assertSamePred(
    (t) => inH(2 * t - 1) && inH(t - 2) && h(2 * t - 1) + h(t - 2) <= 0,
    (t) => t >= -1 && t <= 1,
    PTS,
    '例 3(2)',
  );
});

/* ---------------- 5. 例 4：新定义位移集合 D(a) ---------------- */
check('例 4 新定义位移集合 D(a) 与单调性刻画', () => {
  const f = (x) => (x - 3) ** 2;
  // D(1) = {h | f(1+h) > f(1)} = (-∞, 0) ∪ (4, +∞)
  assertSamePred((h) => f(1 + h) > f(1), (h) => h < 0 || h > 4, PTS, '例 4 D(1)');
  // D(3) = {h | h != 0}
  assertSamePred((h) => f(3 + h) > f(3), (h) => h !== 0, PTS, '例 4 D(3)');

  // 严格递增函数 f(x) = x^3 + x 满足对任意 a，D(a) = (0, +∞)
  const inc = (x) => x ** 3 + x;
  for (const a of [-2, 0, 1.5]) {
    assertSamePred((h) => inc(a + h) > inc(a), (h) => h > 0, PTS, `严格递增 D(${a})`);
  }
});

/* ---------------- 6. 例 5：双对称推周期 T=8、大自变量求值与非最小周期反例 ---------------- */
check('例 5 双对称三角波（T=8）、求值与非最小周期反例', () => {
  // 构造例 5 精确周期函数：T=8，偶函数，关于 (2,0) 对称，[0,2] 上 f(x)=2-x
  const f = (x) => {
    let u = ((x % 8) + 8) % 8; // [0, 8)
    if (u > 4) u = 8 - u; // 偶性 + T=8 -> [0, 4]
    return 2 - u; // [0,2] 为 2-u，[2,4] 为 2-u（恰满足 f(4-u) = -f(u)！）
  };
  for (const x of [-7.3, -2, -0.5, 0, 0.7, 1.5, 2, 3.2, 5.1, 9.4]) {
    assert.ok(Math.abs(f(-x) - f(x)) < 1e-12, '偶性');
    assert.ok(Math.abs(f(4 - x) + f(x)) < 1e-12, '中心 (2,0)');
    assert.ok(Math.abs(f(x + 4) + f(x)) < 1e-12, '反周期 4');
    assert.ok(Math.abs(f(x + 8) - f(x)) < 1e-12, '周期 8');
  }
  assert.strictEqual(f(2027), -1);
  let sum = 0;
  for (let n = 1; n <= 2026; n++) sum += f(n);
  assert.strictEqual(sum, 1);

  // 非最小正周期反例：g(x) = cos(3πx/4) 同样满足偶性 + (2,0) 中心对称，但最小正周期为 8/3
  const g = (x) => Math.cos((3 * Math.PI * x) / 4);
  for (const x of [-1.2, 0.3, 1.7]) {
    assert.ok(Math.abs(g(-x) - g(x)) < 1e-12);
    assert.ok(Math.abs(g(4 - x) + g(x)) < 1e-12);
    assert.ok(Math.abs(g(x + 8 / 3) - g(x)) < 1e-12);
  }
});

/* ---------------- 7. 例 6 & 开放追问：共存约束、漂移与倒数迭代 ---------------- */
check('例 6 与开放追问：双对称共存约束、零因子反例与分式迭代周期', () => {
  // (1) 不等高双中心 (0,0) 与 (1,2)：f(x) = 2x + 0.5 sin(πx) 满足两中心对称且漂移 f(x+2) = f(x) + 4
  const drift = (x) => 2 * x + 0.5 * Math.sin(Math.PI * x);
  for (const x of [-1.3, 0.2, 1.4, 3.7]) {
    assert.ok(Math.abs(drift(-x) + drift(x)) < 1e-12, '(0,0) 中心');
    assert.ok(Math.abs(drift(2 - x) + drift(x) - 4) < 1e-12, '(1,2) 中心');
    assert.ok(Math.abs(drift(x + 2) - (drift(x) + 4)) < 1e-12, '纵向漂移 +4');
  }

  // (3) 零因子反例：f(x) = x on [0,2) else 0
  const zf = (x) => (x >= 0 && x < 2 ? x : 0);
  for (const x of [-3, -1, 0, 0.5, 1, 1.9, 2, 3, 5]) {
    assert.strictEqual(zf(x) * zf(x + 2), 0);
  }
  assert.notStrictEqual(zf(1), zf(5));

  // 开放追问：f(x+2) = (1-f(x))/(1+f(x))，迭代两次得 T=4
  const step = (v) => (1 - v) / (1 + v);
  for (const v of [-2, -0.5, 0, 0.4, 1, 3.5]) {
    assert.ok(Math.abs(step(step(v)) - v) < 1e-12);
  }
  assert.strictEqual(step(1), 0);
  assert.strictEqual(step(0), 1);
});

/* ---------------- 8. S1–S4 自测复算 ---------------- */
check('S1–S4 自测全检', () => {
  // S1: f(x+1) 定义域 [-2,3] -> D_f=[-1,4] -> f(2x-1) 定义域 [0, 2.5]; y=(x^2+3)/(x^2+1) 值域 (1, 3]
  assertSamePred((x) => 2 * x - 1 >= -1 && 2 * x - 1 <= 4, (x) => x >= 0 && x <= 2.5, PTS, 'S1 定义域');
  const yS1 = (x) => (x * x + 3) / (x * x + 1);
  assert.strictEqual(yS1(0), 3);
  for (const x of [-50, -2, 0, 2, 50]) assert.ok(yS1(x) > 1 && yS1(x) <= 3);

  // S2: f(x) = x^3 + 3x 奇函数且在 R 上严格递增
  const fS2 = (x) => x ** 3 + 3 * x;
  assert.strictEqual(fS2(1), 4);
  for (let x = -10; x < 10; x += 0.25) assert.ok(fS2(x) < fS2(x + 0.1));

  // S3: [-4,4] 上偶函数 f(x)=x^2 在 [0,4] 递增，f(2x-1) <= f(3) ⇔ x ∈ [-1, 2]
  const inS3 = (u) => u >= -4 && u <= 4;
  assertSamePred(
    (x) => inS3(2 * x - 1) && (2 * x - 1) ** 2 <= 9,
    (x) => x >= -1 && x <= 2,
    PTS,
    'S3',
  );

  // S4: 奇函数 + f(x+1)=f(1-x) -> T=4，f(1)=3 -> f(2027) = f(3) = -3
  const fS4 = (x) => 3 * Math.sin((Math.PI * x) / 2);
  for (const x of [-1.2, 0.4, 2.3]) {
    assert.ok(Math.abs(fS4(-x) + fS4(x)) < 1e-12);
    assert.ok(Math.abs(fS4(x + 1) - fS4(1 - x)) < 1e-12);
    assert.ok(Math.abs(fS4(x + 4) - fS4(x)) < 1e-12);
  }
  assert.ok(Math.abs(fS4(1) - 3) < 1e-12);
  assert.ok(Math.abs(fS4(2027) - (-3)) < 1e-12);
});

console.log(`M-03 复算全部通过（${groups} 组断言）。`);
