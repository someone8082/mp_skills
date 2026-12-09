// M-06 独立复算：导数定义、单调性列表、切线、含参分类、零点计数、隐零点、指对同构、三次函数、隐函数切线。
// 统一口径：e = Math.E，ln = Math.log。运行：node lecture_notes/checks/calc-M-06.mjs
import assert from 'node:assert/strict';

const close = (actual, expected, eps, msg) =>
  assert.ok(Math.abs(actual - expected) <= eps, `${msg}: |${actual} − ${expected}| = ${Math.abs(actual - expected)} 超出容差 ${eps}`);
const ln = Math.log, E = Math.E;

/* ---------------- 诊断 D1–D4 ---------------- */
{
  // D1：差商 = 2 + Δt；极限 2
  for (const dt of [0.1, 0.01, 1e-4]) {
    const dq = ((1 + dt) ** 2 - 1) / dt;
    close(dq, 2 + dt, 1e-12, `D1 差商(Δt=${dt})`);
  }
  close(2, 2, 0, 'D1 瞬时速度');
  // D2：导数公式数值核对（中心差分 vs 闭式）
  const d1 = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);
  close(d1((x) => x ** 3 - 2 * x + 1, 1.3), 3 * 1.3 ** 2 - 2, 1e-6, 'D2 f′=3x²−2');
  close(d1(ln, 2.5), 1 / 2.5, 1e-6, 'D2 (ln x)′=1/x');
  close(d1(Math.exp, 1.1), Math.exp(1.1), 1e-6, 'D2 (e^x)′=e^x');
  // D3：切线 y=2x−1 与 y=x² 相切（交点方程重根）
  const disc = (x) => x * x - (2 * x - 1);       // 交点方程差
  close(disc(1), 0, 1e-15, 'D3 切点处相等');
  const h = 1e-6;
  close((disc(1 + h) - 2 * 0 + disc(1 - h)) / 2, 0, 1e-9, 'D3 交点在 x=1 处取极小（重根）');
  close(disc(1 - h) + disc(1 + h), 2 * h * h, 1e-12, 'D3 (x−1)² 量级 → 相切');
  // D4：x³ 在 0 驻点不变号、无极值
  const d3 = (x) => 3 * x * x;
  assert.ok(d3(0) === 0, 'D4 f′(0)=0');
  assert.ok(d3(-0.5) > 0 && d3(0.5) > 0, 'D4 两侧导数同正（不变号）');
  close((-0.5) ** 3, -(0.5 ** 3), 1e-15, 'D4 x³ 奇函数单调递增');
}

/* ---------------- 例 1：单调区间与极值 ---------------- */
{
  const f = (x) => x ** 3 - 3 * x * x - 9 * x + 5;
  const fp = (x) => 3 * x * x - 6 * x - 9;
  // 导数因式分解恒等：3(x+1)(x−3)
  for (const x of [-2, 0, 1.5, 4]) close(fp(x), 3 * (x + 1) * (x - 3), 1e-12, `例1 x=${x} 分解恒等`);
  close(f(-1), 10, 1e-12, '例1 极大 f(−1)=10');
  close(f(3), -22, 1e-12, '例1 极小 f(3)=−22');
  // 符号表逐段代表值
  assert.ok(fp(-2) > 0 && fp(0) < 0 && fp(4) > 0, '例1 符号 +/−/+');
  // 单调性 40 段扫描
  const N = 40;
  for (let i = 1; i <= N; i++) {
    const x0 = -3 + 8 * (i - 1) / N, x1 = -3 + 8 * i / N;
    const mid0 = -3 + 8 * (i - 0.5) / N, mid1 = -3 + 8 * (i + 0.5) / N;
    if (mid1 <= -1) assert.ok(f(x1) > f(x0), `例1 [${x0.toFixed(2)},${x1.toFixed(2)}] 递增`);
    else if (mid0 >= -1 && mid1 <= 3) assert.ok(f(x1) < f(x0), `例1 [${x0.toFixed(2)},${x1.toFixed(2)}] 递减`);
    else if (mid0 >= 3) assert.ok(f(x1) > f(x0), `例1 [${x0.toFixed(2)},${x1.toFixed(2)}] 递增`);
  }
}

/* ---------------- 例 2：切线两问 ---------------- */
{
  // (1) y=2x−1 与 y=x² 相切于 (1,1)：x²−(2x−1)=(x−1)²
  for (const x of [0.7, 1.4]) close(x * x - (2 * x - 1), (x - 1) ** 2, 1e-15, `例2(1) x=${x} 重根恒等`);
  close(2 * 1 - 1, 1, 1e-15, '例2(1) 切线过 (1,1)');
  // (2) 过 (0,−4)：切点 t=±2，切线 y=2t·x−4
  for (const t of [2, -2]) {
    close(t * t - 2 * t * t, -4, 1e-12, `例2(2) t=${t} 过点条件 t²−2t·t=−4`);
    close(t * t, 2 * t * t - 4, 1e-12, `例2(2) 切点在切线上`);
    // 相切：x²−(2tx−4)=(x−t)²，需 t²=4
    const x = t + 0.7;
    close(x * x - (2 * t * x - 4), (x - t) ** 2, 1e-12, `例2(2) t=${t} 相切重根恒等`);
  }
}

/* ---------------- 例 3：含参单调性 ---------------- */
{
  const f = (a, x) => x - a * ln(x);
  const fp = (a, x) => (x - a) / x;
  // a=2：减 (0,2)、增 (2,∞)，极小 f(2)=2−2ln2
  assert.ok(fp(2, 0.5) < 0 && fp(2, 3) > 0, '例3 a=2 符号 −/+');
  close(f(2, 2), 2 - 2 * ln(2), 1e-12, '例3 极小 f(2)=2−2ln2');
  // 数值扫描找 a=2 的极小位置
  let best = { x: 0, v: Infinity };
  for (let i = 1; i <= 20000; i++) { const x = 0.01 + (20 - 0.01) * i / 20000; if (f(2, x) < best.v) best = { x, v: f(2, x) }; }
  close(best.x, 2, 0.01, '例3 a=2 扫描极小位置');
  close(best.v, 2 - 2 * ln(2), 1e-4, '例3 a=2 扫描极小值');
  // a=−1：全程递增
  assert.ok(fp(-1, 0.5) > 0 && fp(-1, 2) > 0 && fp(-1, 5) > 0, '例3 a=−1 恒正');
  // a=0：f=x，导数恒 1
  close(fp(0, 1.7), 1, 1e-15, '例3 a=0 f′≡1');
}

/* ---------------- 例 4：零点计数 ---------------- */
{
  const h = (x) => x ** 3 - 3 * x;
  close(h(-1), 2, 1e-12, '例4 极大 2');
  close(h(1), -2, 1e-12, '例4 极小 −2');
  // 因式分解恒等
  const expand2 = (x) => (x - 1) ** 2 * (x + 2);   // c=2
  const expandm2 = (x) => (x + 1) ** 2 * (x - 2);  // c=−2
  for (const x of [-2.3, 0.4, 1.7]) {
    close(x ** 3 - 3 * x + 2, expand2(x), 1e-9, `例4 c=2 恒等 x=${x}`);
    close(x ** 3 - 3 * x - 2, expandm2(x), 1e-9, `例4 c=−2 恒等 x=${x}`);
  }
  // 变号计数（重根不变号；网格恰零点跳过，由显式因式另行核对）
  const signChanges = (c) => {
    let n = 0, prev = Math.sign(h(-3) + c);
    for (let i = 1; i <= 6000; i++) {
      const x = -3 + 6 * i / 6000, s = Math.sign(h(x) + c);
      if (s === 0) continue;
      if (prev !== 0 && s !== prev) n += 1;
      prev = s;
    }
    return n;
  };
  close(signChanges(0), 3, 0, '例4 c=0 三根（三次穿轴变号）');
  close(signChanges(3), 1, 0, '例4 c=3 一根');
  close(signChanges(-3), 1, 0, '例4 c=−3 一根');
  // c=0 的三根显式核对
  close(h(0), 0, 1e-15, '例4 c=0 根 0');
  close(h(-Math.sqrt(3)), 0, 1e-9, '例4 c=0 根 −√3');
  close(h(Math.sqrt(3)), 0, 1e-9, '例4 c=0 根 √3');
  // c=±2 的两个不同根直接由因式给出
  close(expand2(-2), 0, 1e-12, '例4 c=2 根 −2');
  close(expand2(1), 0, 1e-12, '例4 c=2 重根 1');
  close(expandm2(-1), 0, 1e-12, '例4 c=−2 重根 −1');
  close(expandm2(2), 0, 1e-12, '例4 c=−2 根 2');
}

/* ---------------- 例 5：隐零点 ---------------- */
{
  const f = (x) => Math.exp(x) - 2 * ln(x);
  const fp = (x) => Math.exp(x) - 2 / x;
  assert.ok(fp(0.5) < 0, '例5 f′(1/2)=√e−4 < 0');
  assert.ok(Math.sqrt(E) - 4 < 0, '例5 √e < 4');
  assert.ok(fp(1) > 0, '例5 f′(1)=e−2 > 0');
  // 二分定位唯一零点 ξ
  let lo = 0.5, hi = 1;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (fp(mid) < 0) lo = mid; else hi = mid; }
  const xi = (lo + hi) / 2;
  close(fp(xi), 0, 1e-9, '例5 ξ 处 f′=0');
  // 隐零点等式：ξe^ξ = 2；ln ξ = ln 2 − ξ
  close(xi * Math.exp(xi), 2, 1e-9, '例5 ξe^ξ=2');
  close(ln(xi) + xi, ln(2), 1e-9, '例5 ln ξ = ln2 − ξ');
  // 代换恒等：f(ξ) = 2/ξ − 2lnξ
  close(f(xi), 2 / xi - 2 * ln(xi), 1e-9, '例5 代换恒等');
  // 界：f(ξ) > 2（两因子分别 >2 与 >0）
  assert.ok(f(xi) > 2, '例5 f(ξ) > 2');
  assert.ok(2 / xi > 2 && ln(xi) < 0, '例5 放缩两因子方向正确');
  // ξ 落在 (1/2, 1)
  assert.ok(xi > 0.5 && xi < 1, '例5 ξ ∈ (1/2, 1)');
}

/* ---------------- 例 6：指对同构 ---------------- */
{
  const F1 = (x) => x * Math.exp(x);          // x e^x = e^(x + ln x)
  const F2 = (x) => x + ln(x) + 1;            // x + ln x + 1
  const tOf = (x) => x + ln(x);
  // 切点：二分求 x + ln x = 0（与正文的隐零点定位独立）
  let lo = 0.5, hi = 1;
  for (let i = 0; i < 300; i++) { const mid = (lo + hi) / 2; if (tOf(mid) < 0) lo = mid; else hi = mid; }
  const x0 = (lo + hi) / 2;
  close(x0, 0.567143, 1e-5, '例6 切点 x0 ≈ 0.5671');
  close(tOf(x0), 0, 1e-10, '例6 x0 + ln x0 = 0');
  close(x0 * Math.exp(x0), 1, 1e-9, '例6 x0 e^x0 = 1');
  close(F1(x0) - F2(x0), 0, 1e-10, '例6 切点处两式同值');
  // 内层换元严格单调且值域覆盖 R
  assert.ok(tOf(0.001) < -6 && tOf(0.0001) < tOf(0.001), '例6 x→0+ 时 t→−∞');
  assert.ok(tOf(1e6) > 1e6, '例6 x→+∞ 时 t→+∞');
  for (let i = 1; i <= 500; i++) {
    const a = 0.01 + i * 0.01, b = a + 0.01;
    assert.ok(tOf(b) > tOf(a), `例6 t 在 [${a.toFixed(2)},${b.toFixed(2)}] 严格递增`);
  }
  // 全域最小间隙为 0（取等），且不为负
  let minGap = Infinity;
  for (let i = 1; i <= 20000; i++) { const x = 0.002 + (6 - 0.002) * i / 20000; minGap = Math.min(minGap, F1(x) - F2(x)); }
  assert.ok(minGap > -1e-12, '例6 全域间隙非负（不等式成立）');
  assert.ok(minGap < 1e-4, `例6 网格最小间隙 ${minGap.toExponential(2)} ≈ 0（未命中切点）`);
  // 收尾检验的两个抽查点
  close(F1(0.1) - F2(0.1), 1.3131, 1e-4, '例6 x=0.1 差值 1.313');
  close(F1(3) - F2(3), 55.158, 1e-3, '例6 x=3 差值 55.2');
  // 第 (2) 问：a = 1 唯一，斜率偏小或偏大在 t = 0 的不同侧失败。
  const H = (t) => Math.exp(t) - t - 1;
  assert.ok(H(0.1) > 0 && H(-0.5) > 0, '例6 a=1 时 e^t ≥ t+1 成立');
  assert.ok(1 + 1.1 * 0.1 > Math.exp(0.1), '例6 a=1.1、t=0.1 处 1.11 > 1.1052（反例）');
  assert.ok(Math.exp(-1) < 1 && Math.exp(-0.1) < 1 - 0.9 * 0.1,
    '例6 a=0 与 a=0.9 在负半轴均不恒成立');
  assert.ok(Math.exp(1.5) > 1 + 2 * 1.5, '例6 a=2 时旧的近似范围 0<t<2 不能保证反例');
  // 该反例对应的 x：解 x + ln x = 0.1
  let a1 = 0.5, b1 = 1;
  for (let i = 0; i < 300; i++) { const mid = (a1 + b1) / 2; if (tOf(mid) < 0.1) a1 = mid; else b1 = mid; }
  close((a1 + b1) / 2, 0.6041, 1e-4, '例6 t=0.1 对应 x ≈ 0.604');
  // 相切定参数：e^t 在 t=0 的切线斜率 = 1，故 a 的上界为 1
  const dh = 1e-6;
  close((Math.exp(dh) - Math.exp(-dh)) / (2 * dh), 1, 1e-9, '例6 e^t 在 0 处斜率 1（a 的上界）');
}

/* ---------------- 例 7：三次函数 ---------------- */
{
  const f = (x) => x ** 3 - 12 * x + 5;
  const fp = (x) => 3 * x * x - 12;
  for (const x of [-3, 0, 2.5]) close(fp(x), 3 * (x - 2) * (x + 2), 1e-12, `例7 x=${x} 分解恒等`);
  close(f(-2), 21, 1e-12, '例7 极大 21');
  close(f(2), -11, 1e-12, '例7 极小 −11');
  close(f(4), 21, 1e-12, '例7 四等分 f(4)=21');
  // 对称中心 (0,5)：f(x)−5 为奇函数
  for (const x of [0.8, 1.9, 3.3]) close(f(-x) - 5, -(f(x) - 5), 1e-9, `例7 中心对称 x=${x}`);
  // 三根与所在区间
  const signChange = (a, b) => f(a) * f(b) < 0;
  assert.ok(signChange(-4, -3) && signChange(0, 1) && signChange(3, 4), '例7 三根区间 (−4,−3)/(0,1)/(3,4)');
  assert.ok(f(-3) > 0 && f(-2) > 0, '例7 (−3,−2) 内无根（同正）');
  // 判别式口径：b²−3ac = 0−3·1·(−12) = 36 > 0
  close(0 - 3 * 1 * (-12), 36, 1e-12, '例7 Δ=36 > 0');
}

/* ---------------- 例 8：隐函数求导与曲线切线 ---------------- */
{
  const A = 3, B = 2, x0 = 1, y0 = (4 * Math.SQRT2) / 3;
  // 点在椭圆上
  close(x0 * x0 / 9 + y0 * y0 / 4, 1, 1e-12, '例8 P 在椭圆上');
  // 隐函数求导：y′ = −4x/(9y)
  const k = (-4 * x0) / (9 * y0);
  close(k, -Math.SQRT2 / 6, 1e-13, '例8 斜率 −√2/6');
  // 数值微分独立复核（对 y = 2√(1 − x²/9) 求中心差分）
  const yOf = (x) => B * Math.sqrt(1 - (x * x) / 9);
  const h = 1e-7;
  close((yOf(x0 + h) - yOf(x0 - h)) / (2 * h), k, 1e-6, '例8 数值微分与隐函数求导一致');
  // 切线 x + 3√2 y = 9
  close(x0 + 3 * Math.SQRT2 * y0, 9, 1e-12, '例8 P 在 x + 3√2 y = 9 上');
  close(x0 - y0 / k, 9, 1e-12, '例8 切线与 x 轴交于 (9, 0)');
  // 代回椭圆取重根：9y² − 24√2 y + 32 = 0，判别式 0
  const q = (y) => 9 * y * y - 24 * Math.SQRT2 * y + 32;
  close((24 * Math.SQRT2) ** 2 - 4 * 9 * 32, 0, 1e-9, '例8 判别式 1152 − 1152 = 0');
  close(-(-24 * Math.SQRT2) / (2 * 9), y0, 1e-12, '例8 重根 y = 24√2/18 = 4√2/3');
  assert.ok(q(y0) < 1e-12, '例8 重根处方程为零');
  for (const d of [0.2, 0.5, 1]) assert.ok(q(y0 + d) > 0 && q(y0 - d) > 0, `例8 y0 ± ${d} 两侧同号（相切不成穿）`);
  // (2) 右顶点：F_y = 0、F_x ≠ 0 → 竖直切线
  close(0 / 2, 0, 0, '例8 顶点 (3,0) 处 F_y = y/2 = 0');
  close((2 * 3) / 9, 2 / 3, 1e-15, '例8 顶点处 F_x = 2x/9 = 2/3 ≠ 0');
  // 一般式互校：椭圆切线 x0x/a² + y0y/b² = 1
  close(k, -(B * B * x0) / (A * A * y0), 1e-15, '例8 与 −b²x/(a²y) 一般式一致');
  // (3) 圆 x² + y² = 25 在 (3,4)：3x + 4y = 25，圆心距 = 半径
  close(3 * 3 + 4 * 4, 25, 1e-12, '例8 圆切点代入 x0x + y0y = r²');
  close((-3) / 4, -0.75, 0, '例8 圆切线斜率 −3/4');
  close(Math.abs(-25) / Math.hypot(3, 4), 5, 1e-12, '例8 圆心到切线距离 = 半径 5');
  // 反例：y² = x³ 在原点 F_x = F_y = 0（公式给 0/0）
  close(-3 * 0 * 0, 0, 0, '例8 奇点 F_x = −3x² = 0');
  close(2 * 0, 0, 0, '例8 奇点 F_y = 2y = 0');
}

/* ---------------- 自测 S1–S4 ---------------- */
{
  // S1：e^x − x
  const f1 = (x) => Math.exp(x) - x;
  const fp1 = (x) => Math.exp(x) - 1;
  assert.ok(fp1(-0.5) < 0 && fp1(0.5) > 0, 'S1 符号 −/+');
  close(f1(0), 1, 1e-12, 'S1 极小 f(0)=1');
  let best = { x: 0, v: Infinity };
  for (let i = 0; i <= 2000; i++) { const x = -3 + 6 * i / 2000; if (f1(x) < best.v) best = { x, v: f1(x) }; }
  close(best.x, 0, 0.01, 'S1 扫描极小位置');
  // S2：y=ln x 过原点切线 y=x/e
  const t = E;
  close(ln(t) - 1, 0, 1e-12, 'S2 切点条件 ln t = 1');
  close(ln(t) / t, 1 / t, 1e-12, 'S2 斜率 = 1/t 且过原点');
  const g = (x) => ln(x) - x / E;
  const h2 = 1e-6;
  close((g(E + h2) - g(E - h2)) / (2 * h2), 0, 1e-9, 'S2 相切（g′(e)=0 重根）');
  // S3：e^x − ax
  const f3 = (a, x) => Math.exp(x) - a * x;
  const fp3 = (a, x) => Math.exp(x) - a;
  assert.ok(fp3(0, 0) > 0 && fp3(-1, -2) > 0, 'S3 a≤0 恒正');
  // a=2：极小 f(ln2)=2−2ln2，位置数值扫描
  let best3 = { x: 0, v: Infinity };
  for (let i = 0; i <= 20000; i++) { const x = -4 + 8 * i / 20000; if (f3(2, x) < best3.v) best3 = { x, v: f3(2, x) }; }
  close(best3.x, ln(2), 0.01, 'S3 a=2 极小位置 ln2');
  close(best3.v, 2 - 2 * ln(2), 1e-4, 'S3 a=2 极小值 a(1−ln a)');
  // S4：闭区间最值
  const f4 = (x) => 2 * x ** 3 - 9 * x * x + 12 * x;
  const fp4 = (x) => 6 * x * x - 18 * x + 12;
  for (const x of [0.5, 1.5, 2.5]) close(fp4(x), 6 * (x - 1) * (x - 2), 1e-12, `S4 x=${x} 分解恒等`);
  close(f4(0), 0, 1e-12, 'S4 f(0)=0');
  close(f4(1), 5, 1e-12, 'S4 f(1)=5');
  close(f4(2), 4, 1e-12, 'S4 f(2)=4');
  close(f4(3), 9, 1e-12, 'S4 f(3)=9');
  // 稠密扫描确认最值在端点
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i <= 3000; i++) { const x = 3 * i / 3000, v = f4(x); if (v < mn) mn = v; if (v > mx) mx = v; }
  close(mx, 9, 1e-9, 'S4 最大值 9（端点）');
  close(mn, 0, 1e-9, 'S4 最小值 0（端点）');
}

console.log('calc-M-06：全部通过');
