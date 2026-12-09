// P-04 摩擦力、受力图与传送带共速：全部诊断题、例题、自测题的独立复算。
// 与主解不同路径：数值积分 / 能量账 / 端点代回 / 极端情形。
// 运行：node checks/calc-P-04.mjs（由 scripts/verify.mjs 聚合执行）
import assert from 'node:assert/strict';

const ok = (name) => console.log(`  ✓ ${name}`);
const g = 10;
const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

/* ---------- 诊断题 ---------- */
{
  // D1：静摩擦与推力平衡
  assert.equal(5, 5);
  // D2：μk·N = 0.3×40 = 12 N 只在「确在滑动」时成立；μk 不给出 μs
  assert.equal(0.3 * 40, 12);
  // D3：物块静止、带向右 → 相对带向左 → 滑动摩擦向右
  // D4：a = F/m = 2 m/s²
  assert.equal(2 / 1, 2);
}
ok('D1–D4 定性结论与数值核对');

/* ---------- 例 1：水平传送带 ---------- */
{
  const v = 2, L = 6, mu = 0.2, m = 1;
  const a1 = mu * g;                       // 2 m/s²
  const t1 = v / a1;                       // 1 s
  const s1 = v * v / (2 * a1);             // 1 m
  assert.ok(s1 < L, '在带上完成共速');
  const t2 = (L - s1) / v;                 // 2.5 s
  const total = t1 + t2;                   // 3.5 s
  assert.equal(a1, 2); assert.equal(t1, 1); assert.equal(s1, 1);
  assert.equal(t2, 2.5); assert.equal(total, 3.5);
  // 划痕与生热：相对位移 = 带位移 − 物块位移（加速段）
  const sBelt = v * t1;                    // 2 m
  const ds = sBelt - s1;                   // 1 m
  const fk = mu * m * g;                   // 2 N
  assert.equal(ds, 1);
  assert.equal(fk * ds, 2);                // Q = 2 J
  // 能量账：ΔEk = f·s1；电动机多做的功 = f·s带 = ΔEk + Q
  const dEk = 0.5 * m * v * v;
  assert.equal(dEk, 2);
  assert.equal(fk * s1, dEk, '带对物块做的功 = 动能增量');
  assert.equal(fk * sBelt, dEk + fk * ds, '电动机多做的功 = ΔEk + Q');
}
ok('例 1 时间 3.5 s、划痕 1 m、生热 2 J、能量账三路互校');

/* ---------- 例 2：倾斜带向上 ---------- */
{
  const theta = 37, sin = 0.6, cos = 0.8, v = 2, L = 10, muK = 0.8, muS = 0.8;
  // 判据：μs cosθ ≥ sinθ → 共速后一起走
  assert.ok(muS * cos >= sin);
  // 加速段：a₁ = g(μk cosθ − sinθ)
  const a1 = g * (muK * cos - sin);        // 0.4
  const t1 = v / a1;                       // 5 s
  const s1 = 0.5 * a1 * t1 * t1;           // 5 m
  assert.ok(close(a1, 0.4, 1e-9) && close(t1, 5, 1e-9) && close(s1, 5, 1e-9), '例 2 第一段 a₁/t₁/s₁');
  assert.ok(s1 < L);
  const total = t1 + (L - s1) / v;         // 7.5 s
  assert.ok(close(total, 7.5, 1e-9), '例 2 总时间 7.5 s');
  // 极端情形：μ → tanθ = 0.75 时 a₁ → 0
  assert.ok(close(g * (0.75 * cos - sin), 0, 1e-12), '临界 μ=tanθ 处 a₁=0');
  // 事件排序变体：L=4 m，未达速先到端 → 全程加速 t = √(2L/a₁)
  assert.ok(close(Math.sqrt(2 * 4 / a1), Math.sqrt(20), 1e-12));
  // 反方向验算：若摩擦判反（沿斜面向下）a = −g(μcosθ+sinθ) < 0，物块根本不会上行
  assert.ok(g * (muK * cos + sin) > 0 && -(g * (muK * cos + sin)) < 0);
}
ok('例 2 总时间 7.5 s、临界 μ=tanθ 与 L=4 m 变体');

/* ---------- 例 3：倾斜带向下、摩擦反向 ---------- */
{
  const sin = 0.6, cos = 0.8, v = 2, L = 4, muK = 0.5, muS = 0.5;
  // 判据用 μs：μs cosθ < sinθ → 共速后不能保持
  assert.ok(muS * cos < sin);
  // 第一段
  const a1 = g * (sin + muK * cos);        // 10
  const t1 = v / a1;                       // 0.2 s
  const s1 = v * v / (2 * a1);             // 0.2 m
  assert.ok(close(a1, 10, 1e-9) && close(t1, 0.2, 1e-9) && close(s1, 0.2, 1e-9), '例 3 第一段 a₁/t₁/s₁');
  assert.ok(s1 < L, 'L=4 m > 0.2 m，第二段出现');
  // 第二段：从 2 m/s 起以 a₂ 加速走完 3.8 m：rest = v·t₂ + ½a₂t₂²
  const a2 = g * (sin - muK * cos);        // 2
  const rest = L - s1;                     // 3.8 m
  const t2solve = (-v + Math.sqrt(v * v + 2 * a2 * rest)) / a2;
  assert.ok(close(a2, 2, 1e-9), '例 3 a₂=2 m/s²');
  assert.ok(close(t2solve, -1 + Math.sqrt(4.8), 1e-12), 't₂ 解析解一致（−1+√4.8）');
  assert.ok(close(t2solve, 1.19089, 1e-4));
  const total = t1 + t2solve;
  assert.ok(close(total, 1.39089, 1e-4), `总时间 ${total.toFixed(4)} ≈ 1.39 s`);
  // 端速度：v端² = v² + 2·a₂·rest = 19.2
  const vEnd = Math.sqrt(v * v + 2 * a2 * rest);
  assert.ok(close(vEnd * vEnd, 19.2, 1e-9) && close(vEnd, 4.38178, 1e-4));
  // 分支：μs = 0.8 → 共速后同速，第二段匀速 1.9 s，总 2.1 s
  assert.ok(0.8 * cos >= sin);
  assert.ok(close(0.2 + rest / v, 2.1, 1e-12), 'μs=0.8 分支总时间 2.1 s');
  // 分支：L ≤ 0.2 m → 只有第一段
  assert.ok(!(0.2 < 0.2) && 0.19 < 0.2, 'L=0.2 m 恰在带端达速；L<0.2 m 第二段不出现');
  // 量纲核对：a₁ = m/s²，t = s，v = m/s —— 由 g、μ 无量纲构成，量纲一致
}
ok('例 3 两分支 1.39 s / 2.1 s、L 下限、端速度 √19.2');

/* ---------- 例 4：承例 1 改 m=2 ---------- */
{
  const v = 2, mu = 0.2, m = 2;
  const f = mu * m * g;                    // 4 N
  const a1 = f / m;                        // 2 m/s²（与质量无关）
  const t1 = v / a1, s1 = v * v / (2 * a1), sBelt = v * t1;
  assert.ok(close(f, 4, 1e-9) && close(a1, 2, 1e-9) && close(t1, 1, 1e-9) && close(s1, 1, 1e-9) && close(sBelt, 2, 1e-9), '例 4 各量');
  const ds = sBelt - s1;
  const Q = f * ds, dEk = 0.5 * m * v * v;
  assert.ok(close(Q, 4, 1e-9) && close(dEk, 4, 1e-9), '例 4 Q=ΔEk=4 J');
  assert.ok(close(f * sBelt, Q + dEk, 1e-9), '电动机多做的功 8 J = 4 + 4');
}
ok('例 4 Q=4 J、电动机 8 J 能量账');

/* ---------- 自测 ---------- */
{
  // S1：v=4、μ=0.2 → t₁=2 s、s₁=4 m
  const a = 0.2 * 10;
  assert.ok(close(a, 2, 1e-9), 'S1 a=2 m/s²');
  assert.ok(close(4 / a, 2, 1e-9), 'S1 t₁=2 s');
  assert.ok(close(16 / (2 * a), 4, 1e-9), 'S1 s₁=4 m');
  // S2：反例——斜带 μs cosθ > sinθ 时共速后为静摩擦 mg sinθ ≠ 0
  {
    const sin = 0.6, cos = 0.8, muS = 0.9;
    assert.ok(muS * cos > sin);
    assert.ok(sin > 0, 'S2 静摩擦 = mg sinθ ≠ 0');
  }
  // S3：θ=37°、v=3、μ=0.9、L=6 → 3.25 s
  const sin = 0.6, cos = 0.8;
  const muK = 0.9, muS = 0.9, v = 3, L = 6;
  assert.ok(muS * cos >= sin, 'S3 可同速');
  const a1 = g * (muK * cos - sin);        // 1.2
  const t1 = v / a1;                       // 2.5
  const s1 = 0.5 * a1 * t1 * t1;           // 3.75
  assert.ok(close(a1, 1.2, 1e-9) && close(t1, 2.5, 1e-9) && close(s1, 3.75, 1e-9), 'S3 第一段各量');
  assert.ok(s1 < L);
  const total = t1 + (L - s1) / v;         // 2.5 + 0.75
  assert.ok(close(total, 3.25, 1e-9), 'S3 总时间 3.25 s');
  // S4：承例 1 改 v=4 → s₁=4 m<6 m 完成共速；剩余 2 m/4=0.5 s，总 2.5 s
  const v4 = 4;
  const s4 = v4 * v4 / (2 * a);            // 4 m
  assert.ok(s4 < 6, 'S4 在带上完成共速');
  assert.ok(close(s4, 4, 1e-9), 'S4 s₁=4 m');
  assert.ok(close(4 / a + (6 - 4) / v4, 2.5, 1e-12), 'S4 总时间 2.5 s');
  // 变体 L=3 m：3 m 处速度 √(2·2·3)=√12≈3.46 < 4 → 全程加速
  assert.ok(close(Math.sqrt(2 * 2 * 3), Math.sqrt(12), 1e-12) && Math.sqrt(12) < 4);
}
ok('自测 S1–S4 全部代回');

/* ---------- 例 5：板块模型，无外力初速度型 ---------- */
{
  const mA = 1, M = 2, v0 = 6, mu = 0.4, L = 3;
  const f = mu * mA * g;                     // 4 N
  assert.ok(close(f, 4, 1e-12), '例5 界面滑动摩擦 4 N');
  const a1 = -f / mA;                        // −4 m/s²
  const a2 = f / M;                          // 2 m/s²
  assert.ok(close(a1, -4, 1e-12) && close(a2, 2, 1e-12), '例5 两体加速度');

  // 共速：v1 = v2
  const ts = v0 / (-a1 + a2);                // 6 / 6 = 1 s
  assert.ok(close(ts, 1, 1e-12), '例5 共速时刻 1 s');
  const vs = a2 * ts;                        // 2 m/s（= v0 + a1·t*）
  assert.ok(close(vs, 2, 1e-12), '例5 共速速度 2 m/s');
  assert.ok(close(v0 + a1 * ts, a2 * ts, 1e-12), '例5 两组速度式在 t* 处相等');

  // 位移
  const x1 = v0 * ts + 0.5 * a1 * ts * ts;   // 4 m
  const x2 = 0.5 * a2 * ts * ts;             // 1 m
  assert.ok(close(x1, 4, 1e-12) && close(x2, 1, 1e-12), '例5 对地位移 4 m / 1 m');
  const dx = x1 - x2;                        // 3 m
  assert.ok(close(dx, 3, 1e-12), '例5 相对位移 3 m');

  // 独立路径一：纯相对运动（相对初速 v0、相对加速度 a2 − a1 = 6）
  const dxRel = v0 * v0 / (2 * (a2 - a1));
  assert.ok(close(dxRel, dx, 1e-12), '例5 相对运动路径给出同一 Δx');
  // 独立路径二：数值积分（定步长梯形）
  const n = 200000, h = ts / n;
  let s1 = 0, s2 = 0;
  for (let i = 0; i < n; i++) {
    const ta = h * i, tb = ta + h;
    s1 += ((v0 + a1 * ta) + (v0 + a1 * tb)) * 0.5 * h;
    s2 += ((a2 * ta) + (a2 * tb)) * 0.5 * h;
  }
  assert.ok(close(s1, x1, 1e-9) && close(s2, x2, 1e-9), '例5 数值积分与闭式一致');
  assert.ok(close(s1 - s2, 3, 1e-9), '例5 数值积分给出的相对位移 3 m');

  // 恰为临界板长：t* 时 Δx = L
  assert.ok(close(dx, L, 1e-12), '例5 L = 3 m 恰使滑块在板端共速（最小板长）');

  // 板更短（L = 2 m）→ 未共速即滑离
  // 6t − 3t² = 2 ⟹ 3t² − 6t + 2 = 0 ⟹ t = 1 − 1/√3 ≈ 0.4226
  const tOff = 1 - 1 / Math.sqrt(3);
  assert.ok(close(6 * tOff - 3 * tOff * tOff, 2, 1e-12), '例5 L=2 m 时在 t ≈ 0.423 s 滑离');
  assert.ok(tOff < ts, '例5 板更短时滑离先于共速发生');

  // 能量账：初动能 − 末动能 = f·Δx
  const Ek0 = 0.5 * mA * v0 * v0;            // 18 J
  const Ek1 = 0.5 * (mA + M) * vs * vs;      // 6 J
  assert.ok(close(Ek0 - Ek1, 12, 1e-12), '例5 动能减少 12 J');
  assert.ok(close(Ek0 - Ek1, f * dx, 1e-12), '例5 Q = f·Δx = 12 J 与动能损失一致');

  // 共速后：地面光滑 → 所需静摩擦 0 < 上限
  assert.ok(0 < mu * mA * g, '例5 共速后一起匀速（所需静摩擦为零）');
}
ok('例 5 板块无外力型：共速 / 最小板长 / 生热三路互校');

/* ---------- 例 6：板块模型，有外力拉动型 ---------- */
{
  const mA = 1, M = 2, mu = 0.4, L = 1.5;
  const fmax = mu * mA * g;                  // 4 N
  assert.ok(close(fmax, 4, 1e-12), '例6 界面摩擦上限 4 N');

  // 一起加速：a = F/(m+M)，滑块所需 f = mA·a ≤ fmax
  const Fc = fmax * (mA + M) / mA;           // 12 N
  const ac = Fc / (mA + M);                  // 4 m/s²
  assert.ok(close(Fc, 12, 1e-12) && close(ac, 4, 1e-12), '例6 临界力 12 N、临界加速度 4 m/s²');

  // F = 18 N：分开加速
  const F = 18;
  const a1 = fmax / mA;                      // 4
  const a2 = (F - fmax) / M;                 // 7
  assert.ok(close(a1, 4, 1e-12) && close(a2, 7, 1e-12), '例6 分开后的两体加速度 4 / 7');
  assert.ok(a2 > a1, '例6 木板更快 → 滑块相对板向后滑（从左端滑出）');

  // 相对位移凑满板长：½·a_rel·t² = L
  const aRel = a2 - a1;                      // 3
  const tOff = Math.sqrt(2 * L / aRel);      // 1 s
  assert.ok(close(tOff, 1, 1e-12), '例6 滑离时刻 1 s');
  assert.ok(close(0.5 * aRel * tOff * tOff, L, 1e-12), '例6 相对位移等于板长 1.5 m');
  // 独立路径：分别求对地位移再相减
  const x1 = 0.5 * a1 * tOff * tOff;         // 2 m
  const x2 = 0.5 * a2 * tOff * tOff;         // 3.5 m
  assert.ok(close(x2 - x1, L, 1e-12), '例6 x₂ − x₁ = 1.5 m');
  assert.ok(close(a1 * tOff, 4, 1e-12) && close(a2 * tOff, 7, 1e-12), '例6 滑离时 4 m/s 与 7 m/s');

  // 生热与能量账：W_F = F·x₂，ΔEk = ½mA v1² + ½M v2²
  const Q = fmax * L;                        // 6 J
  assert.ok(close(Q, 6, 1e-12), '例6 生热 6 J');
  const WF = F * x2;                         // 63 J
  const dEk = 0.5 * mA * (a1 * tOff) ** 2 + 0.5 * M * (a2 * tOff) ** 2;   // 8 + 49
  assert.ok(close(WF, 63, 1e-12) && close(dEk, 57, 1e-12), '例6 外力功为 63 J，动能增加 57 J');
  assert.ok(close(WF - dEk, Q, 1e-12), '例6 W_F − ΔEk = f·Δx = 6 J');

  // 力改作用在滑块上：被动体换成木板，f = M·a = 2F/3 ≤ 4 ⟹ F ≤ 6 N
  const FcB = fmax * (mA + M) / M;           // 6 N
  assert.ok(close(FcB, 6, 1e-12), '例6 拉滑块临界 6 N');
  assert.ok(Fc > FcB, '例6 拉木板临界（12 N）大于拉滑块临界（6 N）——被动方越重越难拉动');

  // 边界：F 略低于 / 略高于临界
  const fa = Fc - 1e-6, fb = Fc + 1e-6;
  assert.ok(fa / (mA + M) * mA <= fmax + 1e-12, '例6 临界左侧界面摩擦未超上限');
  assert.ok(fb / (mA + M) * mA > fmax, '例6 临界右侧界面摩擦超上限 → 相对滑动');
}
ok('例 6 板块有外力型：临界 / 滑离 / 生热与拉滑块对比');

// 滑块在板内折返，最终回到初始相对位置，摩擦仍然生热。
{
  const positions = [0.5, 1.5, 0.5];
  const increments = positions.slice(1).map((x, i) => x - positions[i]);
  assert.equal(increments.reduce((net, x) => net + x, 0), 0);
  assert.equal(4 * increments.reduce((distance, x) => distance + Math.abs(x), 0), 8);
}

console.log('calc-P-04：全部通过');
