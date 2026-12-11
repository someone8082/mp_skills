/** M-07 诊断、例题和自测独立复算。node lecture_notes/checks/calc-M-07.mjs */
import assert from 'node:assert/strict';

function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≠ ' + expected);
}

function fromRange(callback, start, end, n = 200) {
  for (let i = 0; i <= n; i++) callback(start + ((end - start) * i) / n);
}

const H = (x) => x + 1 / x;
const h = (x) => 2 * x - x * x;
const A = (x) => x - Math.log1p(x);
const ratio = (x) => A(x) / (x * x);
const f = (x) => Math.log(x) - x;
const yAt = (x) => (8 - x) / (1 + x);
const pAt = (x, y) => (x + y) / (x * y);

// D1：用曲线减直线的二阶接触验证点和斜率；以非切点检查并非常量差。
for (const x of [-1, 0, 1, 2, 3]) near(x * x - (4 * x - 4), (x - 2) ** 2);
near(2 ** 2, 4 * 2 - 4);
near(4 * 0 - 4, -4);

// D2–D4：构造接近端点的原变量、直接计算函数、用 y 反求 x。
for (const n of [2, 10, 100, 1000]) assert.ok(0 < 1 - 1 / n && 1 - 1 / n < 1);
assert.equal(1 < 1, false);
near(H(0.5), 2.5);
near(H(3), 10 / 3);
assert.ok(H(0.5) < H(3));
assert.equal(6 / 2, 3); // y=2 对应排除的 x=3
assert.equal(6 / 3, 2); // y=3 对应含端点 x=2
fromRange((y) => assert.ok(2 <= 6 / y && 6 / y < 3), 2.001, 3);
console.log('D1–D4：接触、端点序列、跨支函数值、倒数可行域通过');

// 例 1：将 y=kx-k²/4 代入两抛物线的交点方程，用判别式及顶点作独立复核。
for (const { c, slopes } of [
  { c: -8, slopes: [12 - Math.sqrt(208), 12 + Math.sqrt(208)] },
  { c: 10, slopes: [4, 20] },
  { c: 17.5, slopes: [10, 14] },
  { c: 18, slopes: [12] },
  { c: 19, slopes: [] },
]) {
  const deltaSlopes = 24 * 24 - 32 * c;
  assert.equal(slopes.length, deltaSlopes < 0 ? 0 : deltaSlopes === 0 ? 1 : 2);
  for (const k of slopes) {
    const b = -(k * k) / 4;
    const q1 = [1, -k, -b];
    const q2 = [2, -(12 + k), 18 + c - b];
    const discriminant = ([a, b, d]) => b * b - 4 * a * d;
    const vertex = ([a, b]) => -b / (2 * a);
    near(discriminant(q1), 0);
    near(discriminant(q2), 0);
    const t = vertex(q1);
    const s = vertex(q2);
    near(k * t + b, t * t);
    near(k * s + b, 2 * (s - 3) ** 2 + c);
    assert.equal(Math.abs(t - s) < 1e-9, c === 18);
  }
}
console.log('例 1：两交点判别式、c=18 重根与 c>18 无解通过');

// 例 2：直接在原值域重建见证和反例，对每个量词组合测试两端及两侧。
const comparisons = [
  (v, a) => v > a, (v, a) => v >= a, (v, a) => v < a, (v, a) => v <= a,
];
const expectedAll = [
  [(a) => a <= 0, (a) => a <= 0, (a) => a > 1, (a) => a >= 1],
  [(a) => a <= 0, (a) => a <= 0, (a) => a >= 1, (a) => a >= 1],
  [(a) => a < 0, (a) => a <= 0, (a) => a > 1, (a) => a >= 1],
];
const expectedAny = [
  [(a) => a < 1, (a) => a <= 1, (a) => a > 0, (a) => a > 0],
  [(a) => a < 1, (a) => a < 1, (a) => a > 0, (a) => a > 0],
  [(a) => a < 1, (a) => a <= 1, (a) => a > 0, (a) => a >= 0],
];
const domains = [
  (x) => 0 < x && x < 2,
  (x) => 0 < x && x < 1,
  (x) => 0 <= x && x <= 2,
];
for (const a of [-1, -0.01, 0, 0.01, 0.5, 0.99, 1, 1.01, 2]) {
  const v = Math.min(Math.max(a, 0), 1);
  const candidateValues = [0, v / 2, v, (1 + v) / 2, 1];
  for (const [i, domain] of domains.entries()) {
    const feasible = candidateValues.filter((level) => {
      const x = 1 - Math.sqrt(1 - level);
      near(h(x), level);
      return domain(x);
    });
    for (const [j, holds] of comparisons.entries()) {
      assert.equal(feasible.every((level) => holds(level, a)), expectedAll[i][j](a));
      assert.equal(feasible.some((level) => holds(level, a)), expectedAny[i][j](a));
    }
  }
}
console.log('例 2：两开区间与闭区间的 216 个量词比较通过');

// 例 3：直接算原差作网格检验，以中心差分校核给出的逆向构造见证。
const alpha = Math.cbrt(0.5);
const gap = (x) => H(x * x) - H(2 * x);
near(gap(alpha), 0);
near(gap(2), 0);
fromRange((x) => {
  if (Math.abs(gap(x)) > 1e-9) assert.equal(gap(x) > 0, x <= alpha || x >= 2);
}, 0.04, 8, 800);
assert.ok(gap(0.5) > 0 && gap(1) < 0 && gap(2.01) > 0);
const g = (x) => 1 - 1 / x ** 2;
for (const x of [0.25, 0.5, 0.99, 1, 1.01, 1.5, 4]) {
  const dx = 1e-6;
  near(x * (g(x + dx) - g(x - dx)) / (2 * dx) + 2 * g(x), 2, 1e-7);
  assert.equal(Math.sign(g(x)), Math.sign(x - 1));
}
console.log('例 3：原函数值网格、跨支反例、逆构造见证差分通过');

// 例 4：改用 A(x)=∫₀ˣ t/(1+t) dt 的中点求和，验证归一化界。
function midpointRatio(x) {
  const n = 800;
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    acc += u / (1 + x * u);
  }
  return acc / n;
}
const sharp = 1 - Math.LN2;
for (const x of [0.01, 0.1, 0.25, 0.5, 0.75, 0.999, 1, 2, 3]) {
  near(midpointRatio(x), ratio(x), 5e-7);
  if (x <= 1) assert.ok(ratio(x) >= sharp - 1e-12);
  if (x < 1) assert.ok(ratio(x) > sharp);
}
assert.ok(sharp > 0.25 && ratio(3) < sharp);
near(A(0), 0);
assert.ok(A(1) < (sharp + 1e-5)); // A stronger coefficient fails at x=1.
console.log('例 4：独立中点求和、宽松界与最优界、扩域 x=3 反例通过');

// 例 5：在目标值空间取样，先回解积的二次方程，再重建原变量。
function pairAtObjective(p) {
  const z = 8 / (p + 1);
  const x = ((8 - z) + Math.sqrt((z - 8) ** 2 - 4 * z)) / 2;
  return [x, z / x];
}
fromRange((target) => {
  const [x, y] = pairAtObjective(target);
  assert.ok(1 <= x && x < 4 && y > 0);
  near(x + y + x * y, 8);
  near(pAt(x, y), target);
}, 1, 1.499);
assert.deepEqual(pairAtObjective(1), [2, 2]);
const [upperX, upperY] = pairAtObjective(1.5);
near(upperX, 4);
near(upperY, 4 / 5);
assert.ok(pAt(0.01, yAt(0.01)) > 1.5); // Dropping the x restriction changes the upper bound.
console.log('例 5：边界、逆向重建及放开可行域的反例通过');

// 例 6：舍去镜像推导，以根比 r 构造同一水平值的精确两根。
for (const r of [1.02, 1.05, 1.25, 2, 4, 8, 20, 100, 1e6]) {
  const x1 = Math.log(r) / (r - 1);
  const x2 = r * x1;
  const t = 1 - x1;
  const delta = x2 - (1 + t);
  assert.ok(0 < x1 && x1 < 1 && x2 > 1 && f(x1) < -1);
  near(f(x1), f(x2));
  assert.ok(x1 + x2 > 2 && x1 * x2 < 1);
  assert.ok((2 * t ** 3) / 3 < delta && delta < (2 * t * t) / (3 * (1 - t)));
}
assert.equal(f(1), -1);
near(-((0.5 - 1) ** 2), -4 * (1.25 - 1) ** 2);
assert.equal(0.5 + 1.25, 7 / 4);
console.log('例 6：九组同值根、不等式与 δ 界、退化与反向例通过');

// 自测：全部回到原题式，检查等号和超界代表值。
assert.equal(h(0), 0);
assert.ok(h(1 - 1e-3) > 0.99);
assert.equal(0 > 0, false); // a=0 invalid for the universal strict inequality.
assert.ok(h(1) === 1 && !(1 < 1));
near(H(1 / 3), H(3));
near(H(3), 10 / 3);
assert.ok(H(0.25) > H(3) && H(1) < H(3) && H(4) > H(3));
const sharpAtTwo = (2 - Math.log(3)) / 4;
near(ratio(2), sharpAtTwo);
assert.ok(ratio(2) < 0.25 && ratio(2.01) < sharpAtTwo);
assert.ok(midpointRatio(1.999) > sharpAtTwo);
near(pAt(4, yAt(4)), 1.5);
assert.ok(pAt(2.0001, yAt(2.0001)) > 1);
assert.ok(pAt(3, yAt(3)) < 1.5);
console.log('S1–S4：量词边界、同构双界、扩区间锐界、端点对调通过');
