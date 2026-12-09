/**
 * M-04「指数、对数、幂函数与比大小」独立数值与符号复算脚本。
 *
 * 复算范围：
 *  1. 前置诊断 D1–D4：根式偶次绝对值、对数合并扩域、幂函数系数与单调性、定点与反函数；
 *  2. 例 1：分数指数化简、五个代表幂函数性质与跨零倒数不等式格点扫描；
 *  3. 例 2：对数换底化简、对数复合三要素与 2^(x²−2x)=k 零点范围；
 *  4. 例 3：同底同指中间量排序（0.6^0.7, 0.7^0.6, log_0.7 0.6）与有理闸门排序（log₂3, log₃5, log₅8）；
 *  5. 例 4：连等式水平线法（2^x=3^y=5^z 的正负两支）与反函数交点镜像求和；
 *  6. 例 5：g(x)=ln(x)/x 同支比较与跨峰反例、重复数字 t=0.2 的作差与作商构造；
 *  7. 例 6：放缩失效精确反例（t=1.2 越界）、单调同构 e^x+x>y+ln y 与跨谷反例 x e^x<y ln y；
 *  8. 开放追问（对数糖水不等式向 1 收缩）与课后自测 S1–S4。
 */

import assert from 'node:assert/strict';

const approx = (a, b, eps = 1e-9, msg = '') => {
  assert.ok(Math.abs(a - b) <= eps, `${msg}：期望 ${b}，实测 ${a}`);
};

const logBase = (base, x) => Math.log(x) / Math.log(base);

/* ---------- 1. 前置诊断 D1–D4 ---------- */
{
  // D1: sqrt((-3)^2) + cbrt((-8)^2) - (1/16)^(-1/4) = 3 + 4 - 2 = 5
  const d1 = Math.sqrt((-3) ** 2) + Math.cbrt((-8) ** 2) - (1 / 16) ** (-0.25);
  approx(d1, 5, 1e-12, 'D1 化简');

  // D2: log2(x-1) + log2(x+1) 定义域 (1, +inf) vs 合并后 log2(x^2-1) 多出 (-inf, -1)
  for (let x = -5; x <= 5; x += 0.25) {
    const origOk = (x - 1 > 0) && (x + 1 > 0);
    const mergedOk = (x * x - 1 > 0);
    assert.equal(origOk, x > 1, `D2 原式 x=${x}`);
    if (x < -1) assert.ok(mergedOk && !origOk, `D2 扩域反例 x=${x}`);
  }

  // D3: (m^2 - 2m - 2) = 1 => m = 3 or -1; (0,+inf) 递减 => m = -1
  const mRoots = [3, -1];
  for (const m of mRoots) assert.equal(m * m - 2 * m - 2, 1, 'D3 系数为 1');
  assert.ok(1 ** (-1) > 2 ** (-1), 'D3 m=-1 在正半轴递减');
  assert.ok(1 ** 3 < 2 ** 3, 'D3 m=3 在正半轴递增');
  // 0.4^x > 0.4^2 => x < 2
  for (let x = -2; x <= 5; x += 0.25) {
    if (x === 2) continue;
    assert.equal(0.4 ** x > 0.4 ** 2, x < 2, `D3(2) x=${x}`);
  }

  // D4: 3^(x-1)+2 过 (1, 3); log_a(2x-3)+1 过 (2, 1); 2^x 反函数 log2(x)
  approx(3 ** (1 - 1) + 2, 3, 1e-12, 'D4 指数定点');
  for (const a of [0.5, 2, 5, 10]) {
    approx(logBase(a, 2 * 2 - 3) + 1, 1, 1e-12, `D4 对数定点 a=${a}`);
  }
  for (const x of [0.125, 0.5, 1, 4, 9]) {
    approx(2 ** logBase(2, x), x, 1e-12, `D4 互逆 x=${x}`);
  }
  console.log('✓ 1. 前置诊断 D1–D4 复算通过');
}

/* ---------- 2. 例 1：分数指数化简与幂函数跨零不等式 ---------- */
{
  // (1) (a^(2/3) * a^(-1/2)) / a^(5/6) = a^(-2/3)
  for (const a of [0.5, 1, 2, 8, 27]) {
    const lhs = (Math.cbrt(a * a) * a ** (-0.5)) / (a ** (5 / 6));
    const rhs = a ** (-2 / 3);
    approx(lhs, rhs, 1e-12, `例 1(1) a=${a}`);
  }
  approx(8 ** (-2 / 3), 0.25, 1e-12, '例 1(1) a=8');

  // (2) 第一象限交叉检验：(0,1) 上指数越大越低；(1,+inf) 上指数越大越高
  const exps = [2, 1, 0.5, -1 / 3, -1];
  for (const x of [0.25, 0.5, 0.8]) {
    for (let i = 0; i < exps.length - 1; i++) {
      assert.ok(x ** exps[i] < x ** exps[i + 1], `(0,1) 交叉顺序 x=${x}`);
    }
  }
  for (const x of [1.2, 2, 4]) {
    for (let i = 0; i < exps.length - 1; i++) {
      assert.ok(x ** exps[i] > x ** exps[i + 1], `(1,+inf) 交叉顺序 x=${x}`);
    }
  }

  // 不等式格点扫描：(2t-1)^(1/3) < (t+2)^(1/3) <=> t < 3
  // (2t-1)^(-1) < (t+2)^(-1) <=> t in (-2, 1/2) U (3, +inf)
  for (let i = -500; i <= 600; i++) {
    const t = i / 100;
    if (Math.abs(t - 3) < 1e-9) continue;
    assert.equal(Math.cbrt(2 * t - 1) < Math.cbrt(t + 2), t < 3, `例 1(2) 立方根 t=${t}`);
    if (Math.abs(t + 2) < 1e-9 || Math.abs(t - 0.5) < 1e-9) continue;
    const lhs = 1 / (2 * t - 1);
    const rhs = 1 / (t + 2);
    const expected = (t > -2 && t < 0.5) || t > 3;
    assert.equal(lhs < rhs, expected, `例 1(2) 倒数 t=${t}`);
  }
  console.log('✓ 2. 例 1（指数化简与幂函数跨零不等式）复算通过');
}

/* ---------- 3. 例 2：对数化简、复合三要素与零点参数 k ---------- */
{
  // (1) log2(9)*log3(4) + lg25 + lg4 - 2^(log4(9)) = 4 + 2 - 3 = 3
  const val = logBase(2, 9) * logBase(3, 4) + Math.log10(25) + Math.log10(4) - 2 ** logBase(4, 9);
  approx(val, 3, 1e-12, '例 2(1) 对数计算');

  // (2) f(x) = log_{1/2}(x^2 - 4x + 3): D = (-inf,1) U (3,+inf), (-inf,1) 递增, (3,+inf) 递减
  const f = (x) => logBase(0.5, x * x - 4 * x + 3);
  for (let i = -400; i <= 800; i++) {
    const x = i / 100;
    const u = x * x - 4 * x + 3;
    if (Math.abs(x - 1) < 1e-9 || Math.abs(x - 3) < 1e-9) continue;
    assert.equal(u > 0, x < 1 || x > 3, `例 2(2) 定义域 x=${x}`);
  }
  // 左支 (-inf, 1) 严格递增
  for (let x = -5; x < 0.9; x += 0.1) {
    assert.ok(f(x) < f(x + 0.05), `例 2(2) 左支递增 x=${x}`);
  }
  // 右支 (3, +inf) 严格递减
  for (let x = 3.1; x < 8; x += 0.1) {
    assert.ok(f(x) > f(x + 0.05), `例 2(2) 右支递减 x=${x}`);
  }
  // 值域覆盖极大与极小值
  assert.ok(f(0.999999) > 15 && f(1000) < -18, '例 2(2) 值域 R');

  // (3) g(x) = 2^(x^2 - 2x) - k 有零点 <=> k >= 1/2
  let minVal = Infinity;
  for (let i = -500; i <= 700; i++) {
    const x = i / 100;
    minVal = Math.min(minVal, 2 ** (x * x - 2 * x));
  }
  approx(minVal, 0.5, 1e-12, '例 2(3) 最小值 1/2');
  approx(2 ** (1 * 1 - 2 * 1), 0.5, 1e-12, '例 2(3) x=1 取到 1/2');
  console.log('✓ 3. 例 2（对数化简、复合三要素与零点范围）复算通过');
}

/* ---------- 4. 例 3：同底同指中间量与有理闸门排序 ---------- */
{
  // (1) a = 0.6^0.7, b = 0.7^0.6, c = log_{0.7}(0.6)
  const a = 0.6 ** 0.7;
  const b = 0.7 ** 0.6;
  const c = logBase(0.7, 0.6);
  const mid = 0.6 ** 0.6;
  assert.ok(a < mid && mid < b && b < 1 && 1 < c, '例 3(1) a < mid < b < 1 < c');

  // (2) p = log2(3), q = log3(5), r = log5(8), 闸门 4/3 与 3/2
  const p = logBase(2, 3);
  const q = logBase(3, 5);
  const r = logBase(5, 8);
  assert.ok(r < 4 / 3 && 4 / 3 < q && q < 3 / 2 && 3 / 2 < p, '例 3(2) r < 4/3 < q < 3/2 < p');
  // 整数幂等价校验
  assert.ok(2 ** 3 < 3 ** 2, 'p > 3/2');
  assert.ok(3 ** 3 > 5 ** 2, 'q < 3/2');
  assert.ok(3 ** 4 < 5 ** 3, 'q > 4/3');
  assert.ok(5 ** 4 > 8 ** 3, 'r < 4/3');
  console.log(`✓ 4. 例 3 复算通过：a=${a.toFixed(4)} < b=${b.toFixed(4)} < c=${c.toFixed(4)}；r=${r.toFixed(4)} < q=${q.toFixed(4)} < p=${p.toFixed(4)}`);
}

/* ---------- 5. 例 4：连等式水平线与反函数交点镜像 ---------- */
{
  // (1) 2^x = 3^y = 5^z = t
  assert.equal(2 ** 15, 32768);
  assert.equal(3 ** 10, 59049);
  assert.equal(5 ** 6, 15625);
  assert.ok(5 ** (1 / 5) < 2 ** (1 / 2) && 2 ** (1 / 2) < 3 ** (1 / 3), '底数排序 5^(1/5) < 2^(1/2) < 3^(1/3)');
  for (const t of [1.5, 4, 30]) {
    const x = logBase(2, t), y = logBase(3, t), z = logBase(5, t);
    assert.ok(3 * y < 2 * x && 2 * x < 5 * z, `例 4(1) 正支 t=${t}`);
  }
  for (const t of [0.1, 0.5, 0.9]) {
    const x = logBase(2, t), y = logBase(3, t), z = logBase(5, t);
    assert.ok(5 * z < 2 * x && 2 * x < 3 * y, `例 4(1) 负支反转 t=${t}`);
  }

  // (2) 2^x + x = 5 与 log2(x) + x = 5 二分求根验证 x1 + x2 = 5 且 x1 < x2
  const bisect = (fn, lo, hi) => {
    for (let i = 0; i < 80; i++) {
      const m = (lo + hi) / 2;
      if (fn(m) < 0) lo = m; else hi = m;
    }
    return (lo + hi) / 2;
  };
  const x1 = bisect((x) => 2 ** x + x - 5, 1, 2);
  const x2 = bisect((x) => logBase(2, x) + x - 5, 2, 4);
  approx(x1 + x2, 5, 1e-12, '例 4(2) 对称根之和');
  approx(2 ** x1, x2, 1e-12, '例 4(2) y1 = x2');
  assert.ok(x1 > 1 && x1 < 2 && x2 > 3 && x2 < 4 && x1 < x2, '例 4(2) 区间与大小');
  console.log(`✓ 5. 例 4 复算通过：x1=${x1.toFixed(5)}, x2=${x2.toFixed(5)}, x1+x2=5`);
}

/* ---------- 6. 例 5：构造函数比大小（同支/跨峰与重复数字 t=0.2） ---------- */
{
  const g = (x) => Math.log(x) / x;
  // (1) 3^pi vs pi^3; 2^e vs e^2; 2^3 vs 3^2
  assert.ok(g(3) > g(Math.PI) && 3 ** Math.PI > Math.PI ** 3, '例 5(1) 3^pi > pi^3');
  assert.ok(g(2) < g(Math.E) && 2 ** Math.E < Math.E ** 2, '例 5(1) 2^e < e^2');
  approx(g(2), g(4), 1e-12, '例 5(1) g(2)=g(4) 等高镜像');
  assert.ok(g(3) > g(4) && 3 ** 2 > 2 ** 3, '例 5(1) 借等高点 4 判 3^2 > 2^3');

  // (2) t = 0.2: a = e^0.2, b = 1.22, c = 1/0.8 = 1.25
  const t0 = 0.2;
  const a = Math.exp(t0);
  const b = 1 + t0 + (t0 * t0) / 2;
  const c = 1 / (1 - t0);
  approx(b, 1.22, 1e-12, 'b=1.22');
  approx(c, 1.25, 1e-12, 'c=1.25');
  assert.ok(b < a && a < c, '例 5(2) b < a < c');
  // 验证 H1(t) = e^t - 1 - t - t^2/2 在 (0,1) 递增且 >0；Q(t) = (1-t)e^t 在 (0,1) 递减且 <1
  for (let i = 1; i < 100; i++) {
    const t = i / 100;
    const h1 = Math.exp(t) - 1 - t - (t * t) / 2;
    const q = (1 - t) * Math.exp(t);
    assert.ok(h1 > 0, `H1(${t}) > 0`);
    assert.ok(q < 1, `Q(${t}) < 1`);
  }
  console.log(`✓ 6. 例 5 复算通过：b=${b} < a=${a.toFixed(5)} < c=${c}`);
}

/* ---------- 7. 例 6：适用边界、越界反例与同构跨谷反例 ---------- */
{
  // (1) e^t < 1/(1-t) 在 (-inf,0) U (0,1) 成立，t > 1 翻转（反例 t = 1.2）
  for (const t of [-2, -1, -0.3, 0.2, 0.5, 0.9]) {
    assert.ok(Math.exp(t) < 1 / (1 - t), `例 6(1) 合法区 t=${t}`);
  }
  const tBad = 1.2;
  assert.ok(Math.exp(tBad) > 1 / (1 - tBad), '例 6(1) t=1.2 翻转反例');
  approx(1 / (1 - tBad), -5, 1e-12, '1/(1-1.2)=-5');

  // (2) F(u) = e^u + u 全局严格递增
  const F = (u) => Math.exp(u) + u;
  for (let u = -4; u < 4; u += 0.1) {
    assert.ok(F(u) < F(u + 0.05), `F 严格递增 u=${u}`);
  }
  // 反例：G(u) = u e^u 跨谷 u=-1，取 x = -0.5, y = e^(-2)
  const G = (u) => u * Math.exp(u);
  const x = -0.5, y = Math.exp(-2);
  assert.ok(x * Math.exp(x) < y * Math.log(y), '例 6(2) 跨谷反例：x e^x < y ln y');
  assert.ok(x > Math.log(y), '例 6(2) 跨谷反例：但 x > ln y');
  console.log(`✓ 7. 例 6 复算通过：t=1.2 时 e^1.2=${Math.exp(1.2).toFixed(3)} > -5；G(-0.5)=${G(-0.5).toFixed(4)} < G(-2)=${G(-2).toFixed(4)}`);
}

/* ---------- 8. 开放追问与课后自测 S1–S4 ---------- */
{
  // 开放追问：加正数 m 使 log_a(b) 向 1 收缩
  for (const m of [0.5, 1, 3, 10]) {
    assert.ok(logBase(2, 3) > logBase(2 + m, 3 + m) && logBase(2 + m, 3 + m) > 1, `追问 b>a m=${m}`);
    assert.ok(logBase(3, 2) < logBase(3 + m, 2 + m) && logBase(3 + m, 2 + m) < 1, `追问 1<b<a m=${m}`);
  }

  // S1(1): (27/8)^(-2/3) + log3(18) - log3(2) + lg5*lg20 + (lg2)^2 = 4/9 + 2 + 1 = 31/9
  const s1 = (27 / 8) ** (-2 / 3) + logBase(3, 18) - logBase(3, 2)
    + Math.log10(5) * Math.log10(20) + Math.log10(2) ** 2;
  approx(s1, 31 / 9, 1e-12, 'S1(1)');

  // S1(2): log3(x^2 - 2x - 3) 定义域 (-inf,-1) U (3,+inf)，减区间 (-inf,-1)
  const s1f = (x) => logBase(3, x * x - 2 * x - 3);
  for (let x = -5; x < -1.1; x += 0.1) assert.ok(s1f(x) > s1f(x + 0.05), `S1(2) 减区间 x=${x}`);
  for (let x = 3.1; x < 7; x += 0.1) assert.ok(s1f(x) < s1f(x + 0.05), `S1(2) 增区间 x=${x}`);

  // S2: a=2^0.3, b=0.3^2, c=log2(0.3) => c < b < a; m=log3(4) > 5/4 > n=log4(5)
  assert.ok(logBase(2, 0.3) < 0 && 0 < 0.3 ** 2 && 0.3 ** 2 < 1 && 1 < 2 ** 0.3, 'S2(1)');
  assert.ok(logBase(3, 4) > 1.25 && 1.25 > logBase(4, 5), 'S2(2)');

  // S3: log2(a) = log3(b) = log5(c) = t > 0 => c^(1/5) < a^(1/2) < b^(1/3)
  for (const t of [0.2, 1, 3]) {
    const a = 2 ** t, b = 3 ** t, c = 5 ** t;
    assert.ok(c ** (1 / 5) < a ** (1 / 2) && a ** (1 / 2) < b ** (1 / 3), `S3 t=${t}`);
  }

  // S4: ln(5)/5 < ln(4)/4 = ln(2)/2; ln(1.1) > 1/11
  const g = (x) => Math.log(x) / x;
  approx(g(4), g(2), 1e-12, 'S4 u=w');
  assert.ok(g(5) < g(4), 'S4 v<u');
  assert.ok(Math.log(1.1) > 1 / 11, 'S4 ln(1.1) > 1/11');
  console.log('✓ 8. 开放追问与课后自测 S1–S4 复算通过');
}

console.log('\n✅ M-04 全部 8 组独立数值与符号复算通过！');
