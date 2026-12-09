/**
 * P-02 独立复算：摩擦方向、动态平衡与临界。
 * 原则：与正文主解走不同路径——判据互检（tanθ 比较法 vs 上限比较法）、
 * 数值扫描找极值 vs 闭式解、临界取等两侧扰动、极端情形（θ→0）与量纲核对。
 * 运行：node lecture_notes/checks/calc-P-02.mjs（verify.mjs 会聚合执行）
 */
import assert from 'node:assert/strict';

const DEG = Math.PI / 180;
const close = (a, b, eps = 1e-9, tag = '') =>
  assert.ok(Math.abs(a - b) <= eps, `${tag}: |${a} − ${b}| = ${Math.abs(a - b)} 超出容差 ${eps}`);

console.log('calc-P-02：开始独立复算');

/* ---------------- 前置诊断 D1–D4 ---------------- */
// D1：3 N ⊥ 4 N → 5 N（勾股）
close(Math.hypot(3, 4), 5, 1e-12, 'D1');
// D3：20 N 物块 30° 斜面，静摩擦由平衡反求
close(20 * Math.sin(30 * DEG), 10, 1e-12, 'D3');

/* ---------------- 例 1：斜面静止 ---------------- */
{
  const m = 2, g = 10, sin = 0.6, cos = 0.8;        // 题设口径 sin37°=0.6、cos37°=0.8
  const G = m * g;                                   // 20 N
  close(G * sin, 12, 1e-12, '例1 f=mg·sinθ');
  close(G * cos, 16, 1e-12, '例1 N=mg·cosθ');
  // 主解：上限比较
  close(0.8 * 16, 12.8, 1e-12, '例1 f_s,max(μs=0.8)');
  assert.ok(12.8 >= 12, '例1 μs=0.8 静止成立');
  // 独立路径：tanθ 判据
  const tan37 = sin / cos;                           // 0.75
  assert.ok(0.8 >= tan37, '例1 判据 μs ≥ tanθ 成立');
  assert.ok(0.5 < tan37, '例1 判据 μs=0.5 必滑');
  // 滑后加速度（沿斜面牛顿第二定律）
  close(g * (sin - 0.5 * cos), 2, 1e-12, '例1 a=g(sinθ−μk·cosθ)');
  // 三力闭合复核（勾股）
  close(Math.hypot(12, 16), 20, 1e-12, '例1 三力闭合 √(12²+16²)=G');
  // 反例：μs=0.5 上限不足
  assert.ok(0.5 * 16 < 12, '例1 μs=0.5 上限 8 N < 12 N');
  // 量纲：a 的口径（m/s²）由 g(m/s²)×无量纲 组成 —— 断言纯数值关系
  close(0.6 - 0.4, 0.2, 1e-15, '例1 无量纲组合');
}

/* ---------------- 例 2：动态平衡 ---------------- */
{
  const G = 20, theta = 37 * DEG, sinT = 0.6, cosT = 0.8;   // 题设口径（sin37°=0.6、cos37°=0.8）
  // 通用闭式（与稿件/图 2 同口径：T₂ 分子用 sinθ=0.6，分母 cos(α−θ) 用真实三角）
  const T1 = (a) => G * Math.cos(a) / Math.cos(a - theta);
  const T2 = (a) => G * sinT / Math.cos(a - theta);
  // 稿件符号结果核对（三条都用精确恒等式 / 题设口径精确算术）：
  // α=90°：T₂ = G·sinθ/cos(90°−θ)，恒等式 cos(90°−θ)=sinθ ⇒ T₂=G=20（稿件口径 cos53°=0.6 与 sin37°=0.6 相除亦为 1）
  close(G * Math.sin(theta) / Math.cos(Math.PI / 2 - theta), 20, 1e-12, '例2 α=90° T₂=G（恒等式 cos(90°−θ)=sinθ）');
  close(T1(90 * DEG), 0, 1e-12, '例2 α=90° T₁=0');
  close(G * sinT, 12, 1e-12, '例2 T₂,min = G·sinθ = 12 N（题设口径）');
  close(G * cosT, 16, 1e-12, '例2 α=θ 时 T₁ = G·cosθ = 16 N（题设口径）');
  // 口径备案：真实 sin37°/cos37° 与 0.6/0.8 的偏差 < 0.002，
  // 传播到 G·sinθ / G·cosθ 约 0.036 / 0.027 N，稿件按 37° 特殊角口径取整
  assert.ok(Math.abs(Math.sin(theta) - sinT) < 0.002 && Math.abs(Math.cos(theta) - cosT) < 0.002, '例2 题设口径 0.6/0.8 与真值偏差 < 0.002');
  // 独立路径：数值扫描找 T₂ 极小（1001 点，精确 sinθ 通用式），应落在 α ≈ θ
  let best = { a: 0, v: Infinity };
  for (let i = 0; i <= 1000; i++) {
    const a = (37 + (90 - 37) * i / 1000) * DEG;
    const v = G * Math.sin(theta) / Math.cos(a - theta);
    if (v < best.v) best = { a: a / DEG, v };
  }
  close(best.a, 37, 0.1, '例2 扫描极小值位置 = θ');
  close(best.v, G * Math.sin(theta), 1e-9, '例2 扫描极小值 = G·sinθ（精确口径 12.04 N）');
  // 扫描值与稿件口径闭式同形核对
  let best2 = { a: 0, v: Infinity };
  for (let i = 0; i <= 1000; i++) {
    const a = (37 + (90 - 37) * i / 1000) * DEG;
    if (T2(a) < best2.v) best2 = { a: a / DEG, v: T2(a) };
  }
  close(best2.v, 12, 0.01, '例2 扫描 T₂,min ≈ 12 N（稿件口径）');
  // 单调性：α∈[37°,90°] 上 α 增大时 T₂ 递增、T₁ 递减
  // （稿件叙述「α 从 90° 缓慢减小到 θ 的过程中 T₂ 减小、T₁ 增大」，即本断言的逆过程）
  const N = 40;
  for (let i = 1; i <= N; i++) {
    const a0 = (37 + 53 * (i - 1) / N) * DEG, a1 = (37 + 53 * i / N) * DEG;
    assert.ok(T2(a1) > T2(a0) - 1e-12, `例2 T₂ 在 α=${(a0 / DEG).toFixed(1)}°→${(a1 / DEG).toFixed(1)}° 递增（α 减小时递减）`);
    assert.ok(T1(a1) < T1(a0) + 1e-12, `例2 T₁ 在 α=${(a0 / DEG).toFixed(1)}°→${(a1 / DEG).toFixed(1)}° 递减（α 减小时递增）`);
  }
  // 越过 θ 后 T₂ 回升（α=30° 数值）
  close(T2(30 * DEG), 12 / Math.cos(7 * DEG), 1e-9, '例2 α=30° T₂=12/cos7°');
  assert.ok(T2(30 * DEG) > 12.05, '例2 α=30° 回升到 12.09 N 量级');
  // 图 2 标注数据核对（α=75°）
  close(T2(75 * DEG), 15.228, 0.01, '例2 图2 T₂(75°)≈15.2 N');
  close(T1(75 * DEG), 6.567, 0.01, '例2 图2 T₁(75°)≈6.6 N');
  // 导数符号：dT₁/dα = −G·sinθ/cos²(α−θ) < 0 的数值抽查
  const h = 1e-6;
  const dT1 = (T1(60 * DEG + h) - T1(60 * DEG - h)) / (2 * h);
  assert.ok(dT1 < 0, '例2 T₁ 对 α 导数为负');
  // 三力闭合逐态核对：分量恒等式要求 sinθ/cosθ 与 T₂ 分子严格一致，
  // 故此组用精确 sinθ 的 T₂r 与精确 cosθ（口径混合会在 y 闭合引入 ~0.002 的口径误差）
  const T2r = (a) => G * Math.sin(theta) / Math.cos(a - theta);
  for (const aDeg of [40, 55, 75, 90]) {
    const a = aDeg * DEG;
    const t1 = T1(a), t2 = T2r(a);
    close(t2 * Math.cos(a) / Math.sin(theta), t1, 1e-9, `例2 α=${aDeg}° x 方向闭合`);
    close(t1 * Math.cos(theta) + t2 * Math.sin(a), G, 1e-9, `例2 α=${aDeg}° y 方向闭合`);
  }
}

/* ---------------- 例 3：斜拉 / 斜推临界 ---------------- */
{
  const G = 40, muS = 0.5, sin = 0.6, cos = 0.8;
  // 拉临界：0.8F = 0.5(40 − 0.6F) → F = 200/11
  const Fpull = G * muS / (cos + muS * sin);
  close(Fpull, 200 / 11, 1e-9, '例3 拉临界 = 200/11');
  close(Fpull, 18.1818, 1e-3, '例3 拉临界 ≈ 18.2 N');
  // 推临界：0.8F = 0.5(40 + 0.6F) → F = 40
  const Fpush = G * muS / (cos - muS * sin);
  close(Fpush, 40, 1e-9, '例3 推临界 = 40 N');
  // 独立路径：数值扫描——二分找 gap = |f_需| − μs·N 的变号点（gap<0 静止、gap>0 滑动）
  const balanceGap = (F, sign) => Math.abs(F * cos) - muS * (G + sign * F * sin);
  // 拉（sign=−1）：F=0 时 gap=−20<0 静止，F 增大 gap 变号 → lo 在静止区、hi 在滑动区
  let lo = 0, hi = 60;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (balanceGap(mid, -1) < 0) lo = mid; else hi = mid;
  }
  close(lo, Fpull, 1e-6, '例3 拉临界（二分复算）');
  lo = 0; hi = 80;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (balanceGap(mid, +1) < 0) lo = mid; else hi = mid;
  }
  close(lo, Fpush, 1e-6, '例3 推临界（二分复算）');
  // 扰动反例：取等两侧（gap>0 = 需求超过上限 → 动；gap<0 = 仍静止）
  assert.ok(balanceGap(19, -1) > 0, '例3 拉 F=19 N 上限不足 → 动');
  assert.ok(balanceGap(18, -1) < 0, '例3 拉 F=18 N 仍静止');
  assert.ok(balanceGap(39, +1) < 0, '例3 推 F=39 N 仍静止');
  assert.ok(balanceGap(41, +1) > 0, '例3 推 F=41 N → 动');
  // 可行性：拉时 N ≥ 0
  assert.ok(G / sin > Fpull, '例3 拉临界处 N = 29.1 N > 0，未离地');
  close(G - 0.6 * Fpull, 40 - 0.6 * 200 / 11, 1e-9, '例3 拉临界 N 值');
  // 极端情形 θ→0：两临界都退化为 μs·G = 20 N
  close(G * muS / (1 + 0), 20, 1e-12, '例3 θ→0 拉临界');
  close(G * muS / (1 - 0), 20, 1e-12, '例3 θ→0 推临界');
  // 正压力差解释：临界处 N_推 − N_拉 = 2·sin37°·(F_推 − F_拉) + 0.6×… 逐项核对
  const Npull = G - sin * Fpull, Npush = G + sin * Fpush;
  close(Npull, 40 - 0.6 * 200 / 11, 1e-12, '例3 N_拉');
  close(Npush, 64, 1e-12, '例3 N_推 = 64 N');
}

/* ---------------- 开放追问：两临界事件谁先 ---------------- */
{
  const G = 40, sin = 0.6, cos = 0.8;
  const Fslide = (muS) => G * muS / (cos + muS * sin);   // 滑动临界（斜向上拉）
  const Fsep = G / sin;                                   // 分离临界 N = 0（与 μs 无关）
  close(Fsep, 200 / 3, 1e-9, '追问 分离临界 = 66.67 N');
  // 有限 μs 下滑动临界恒小于分离临界（代数恒等：差 = G·cosθ/[sinθ·(cosθ+μs·sinθ)] > 0）
  for (const muS of [0.5, 1, 2, 10, 100, 1e6]) {
    assert.ok(Fslide(muS) < Fsep, `追问 μs=${muS} 时滑动临界仍先于分离`);
    close(Fsep - Fslide(muS), (G * cos) / (sin * (cos + muS * sin)), 1e-9, `追问 μs=${muS} 差值闭式`);
  }
  // μs → ∞ 时两者逼近
  close(Fslide(1e9), Fsep, 1e-3, '追问 μs→∞ 渐近逼近');
}

/* ---------------- 自测 S1–S4 ---------------- */
{
  // S1：G=20 N，θ=30°，μs=0.7 / 0.5
  const G = 20, sin30 = 0.5, cos30 = Math.sqrt(3) / 2;
  close(G * sin30, 10, 1e-12, 'S1 f = 10 N');
  close(G * cos30, 17.3205, 1e-3, 'S1 N ≈ 17.32 N');
  close(0.7 * G * cos30, 12.124, 1e-3, 'S1 上限 ≈ 12.12 N ≥ 10 N 静止');
  assert.ok(Math.tan(30 * DEG) <= 0.7, 'S1 判据 tan30° ≈ 0.577 ≤ 0.7');
  close(0.5 * G * cos30, 8.660, 1e-3, 'S1 μs=0.5 上限 ≈ 8.66 N < 10 N → 滑');
  assert.ok(Math.tan(30 * DEG) > 0.5, 'S1 判据 tan30° > 0.5');
}
{
  // S3：G=30 N，θ=45°
  const G = 30, s45 = Math.SQRT1_2;
  close(G * s45, 21.2132, 1e-3, 'S3 T₂,min ≈ 21.2 N');
  close(G * s45, 21.2132, 1e-3, 'S3 该位置 T₁ ≈ 21.2 N');
}
{
  // S4：G=40 N，μs=0.5，F=10 N 两种方向
  const G = 40, muS = 0.5, sin = 0.6, cos = 0.8, F = 10;
  close(F * cos, 8, 1e-12, 'S4 f_需 = 8 N（两情形同）');
  close(muS * (G - sin * F), 17, 1e-12, 'S4 拉上限 = 17 N ≥ 8 N 静止');
  close(muS * (G + sin * F), 23, 1e-12, 'S4 推上限 = 23 N ≥ 8 N 静止');
  close((G + sin * F) - (G - sin * F), 12, 1e-12, 'S4 支持力差 = 2F·sin37° = 12 N');
}

{
  // S2 为概念判断题（静摩擦方向与对地速度方向无必然关系），无数值可复算。
  // 稿件反例核为「物块随加速传送带共同加速：静摩擦向前 = 对地速度方向」，属静摩擦，逻辑对题。
}

console.log('calc-P-02：全部通过');

/* ---------------- 例 4：双物块叠放（水平） ---------------- */
{
  const mA = 2, mB = 3, mu1 = 0.4, mu2 = 0.1, g = 10;
  const f1max = mu1 * mA * g;                        // 8 N
  const f2max = mu2 * (mA + mB) * g;                 // 5 N
  close(f1max, 8, 1e-12, '例4 f1max');
  close(f2max, 5, 1e-12, '例4 f2max');

  // 主解（隔离被动块）：拉 A → 被动块 B，f1 = mB·a + f2max
  const aC_lift = (f1max - f2max) / mB;              // 1 m/s²
  const FC_lift = f2max + (mA + mB) * aC_lift;       // 10 N
  close(aC_lift, 1, 1e-12, '例4 拉A 临界加速度');
  close(FC_lift, 10, 1e-12, '例4 拉A 临界力');
  // 独立路径：整体方程 + 界面约束联立
  close((mA + mB) * aC_lift + f2max, FC_lift, 1e-12, '例4 拉A 整体方程一致');
  // 拉 B → 被动块 A，f1 = mA·a
  const aC_push = f1max / mA;                        // 4 m/s²
  const FC_push = f2max + (mA + mB) * aC_push;       // 25 N
  close(FC_push, 25, 1e-12, '例4 拉B 临界力');
  close(FC_push / FC_lift, 2.5, 1e-12, '例4 两临界比 2.5');

  // 临界取等两侧：略低于临界仍按共同加速核界面，略高于临界界面必超界
  const f1At = (F) => mB * ((F - f2max) / (mA + mB)) + f2max;   // 拉 A 时界面需求
  assert.ok(f1At(FC_lift - 1e-6) <= f1max + 1e-9, '例4 拉A 临界左侧 f1 未超上限');
  assert.ok(f1At(FC_lift + 1e-3) > f1max, '例4 拉A 临界右侧 f1 超上限');
  const f1AtB = (F) => mA * ((F - f2max) / (mA + mB));          // 拉 B 时界面需求
  assert.ok(f1AtB(FC_push - 1e-6) <= f1max + 1e-9, '例4 拉B 临界左侧未超上限');
  assert.ok(f1AtB(FC_push + 1e-3) > f1max, '例4 拉B 临界右侧超上限');

  // 数值扫描：共同加速区间内 a 随 F 单调增，且 0 ≤ a ≤ a_c
  let prev = -Infinity;
  for (let F = f2max; F <= FC_push + 1e-9; F += 0.05) {
    const a = (F - f2max) / (mA + mB);
    assert.ok(a >= prev - 1e-12, '例4 a(F) 单调不减');
    assert.ok(a >= 0 && a <= aC_push + 1e-9, '例4 a 落在 [0, a_c]');
    prev = a;
  }
  // 越过临界后被动块加速度封顶
  close((f1max - f2max) / mB, aC_lift, 1e-12, '例4 拉A 越界后 B 的加速度封顶 1 m/s²');
  close(f1max / mA, aC_push, 1e-12, '例4 拉B 越界后 A 的加速度封顶 4 m/s²');

  // 分岔：地面更粗糙时 f2max > f1max → 拉上块拉不动整块
  const f2maxRough = 0.5 * (mA + mB) * g;            // 25 N
  assert.ok(f2maxRough > f1max, '例4 分岔：f2max = 25 N > f1max = 8 N');
  assert.ok(f1max < f2maxRough, '例4 分岔：界面摩擦不足以拖动 B（B 始终不动）');
}

/* ---------------- 例 5：斜面叠放 ---------------- */
{
  const mA = 2, mB = 3, mu1 = 0.8, mu2 = 0.1, g = 10, sin = 0.6, cos = 0.8;
  const f1max = mu1 * mA * g * cos;                  // 12.8 N
  const f2max = mu2 * (mA + mB) * g * cos;           // 4 N
  const Gpar = (mA + mB) * g * sin;                  // 30 N
  close(f1max, 12.8, 1e-12, '例5 f1max');
  close(f2max, 4, 1e-12, '例5 f2max');
  close(Gpar, 30, 1e-12, '例5 整体重力分量');

  // 拉 B：被动块 A，f1 = mA·a + mA·g·sinθ
  const aC = (f1max - mA * g * sin) / mA;            // (12.8 − 12)/2 = 0.4
  const FC = Gpar + f2max + (mA + mB) * aC;          // 34 + 2 = 36
  close(aC, 0.4, 1e-12, '例5 临界加速度');
  close(FC, 36, 1e-12, '例5 拉B 临界力');
  // 独立路径：整体方程回代
  close((mA + mB) * aC + Gpar + f2max, FC, 1e-12, '例5 整体方程一致');
  // 静止区间：F + f2 = Gpar 且 f2 ≤ f2max
  close(Gpar - f2max, 26, 1e-12, '例5 静止区间下界 26 N');
  close(Gpar + f2max, 34, 1e-12, '例5 静止区间上界 34 N');
  assert.ok(FC > Gpar, '例5 临界力在静止区间之上');
  // 临界两侧
  const f1At = (F) => (F - Gpar - f2max) / (mA + mB) * mA + mA * g * sin;
  assert.ok(f1At(FC - 1e-6) <= f1max + 1e-9, '例5 临界左侧 f1 未超上限');
  assert.ok(f1At(FC + 1e-3) > f1max, '例5 临界右侧 f1 超上限');

  // 改拉 A：被动块 B，需要在 a→0 时 f1 = mB·g·sinθ + f2max = 22 N
  const need = mB * g * sin + f2max;
  close(need, 22, 1e-12, '例5 拉A 所需的界面摩擦 22 N');
  assert.ok(need > f1max, '例5 拉A：22 N > 12.8 N → 无法一起上滑');
  close(need / (mA * g * cos), 1.375, 1e-12, '例5 拉A 所需 μ1 ≥ 1.375');

  // 改拉 A 的实际演化：A 相对 B 上滑 → 作用在 B 上的滑动摩擦只有 f1max
  const netOnB = mB * g * sin - f1max - f2max;       // 18 − 12.8 − 4 = 1.2 N（向下）
  close(netOnB, 1.2, 1e-12, '例5 拉A 时 B 的净力 1.2 N 向下（16.8 < 18）');
  assert.ok(f1max + f2max < mB * g * sin, '例5 拉A：12.8 + 4 = 16.8 N 托不住 B 的 18 N');

  // 极端情形：θ → 0（同一 μ1 = 0.8）退化为水平拉下块
  const aC0 = (mu1 * mA * g) / mA;                   // 16/2 = 8
  const f2max0 = mu2 * (mA + mB) * g;                // 5 N
  close(f2max0, 5, 1e-12, '例5 θ→0 地面摩擦 5 N（μ2·总重）');
  close(aC0, 8, 1e-12, '例5 θ→0 临界加速度 8 m/s²');
  close(f2max0 + (mA + mB) * aC0, 45, 1e-12, '例5 θ→0 临界力 45 N');
  // 反直觉对比：同一 μ1 下斜面临界力（36 N）小于水平（45 N），但可加速窗口更窄
  assert.ok(FC < 45, '例5 斜面 36 N < 水平 45 N（「更容易散架」而非更费劲）');
  close(FC - (Gpar + f2max), 5 * aC, 1e-12, '例5 临界力只比静止上界高 5·a_c = 2 N');
}
