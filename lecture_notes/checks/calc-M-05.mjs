// M-05 分段函数：全部诊断题、例题、自测题的独立复算。
// 用 node:assert/strict 走与主解不同的路径（数值代回 / 端点 / 反例 / 极端情形）。
// 运行：node checks/calc-M-05.mjs（由 scripts/verify.mjs 聚合执行）
import assert from 'node:assert/strict';

const ok = (name) => console.log(`  ✓ ${name}`);

/* ---------- 诊断题 ---------- */

// D1：|x−2| 按 x≥2 / x<2 分写 —— 用绝对值定义逐点代回
for (const x of [-3, 0, 1.99, 2, 2.01, 5]) {
  const expect = Math.abs(x - 2);
  const piecewise = x >= 2 ? x - 2 : 2 - x;
  assert.equal(piecewise, expect, `D1 在 x=${x} 处不成立`);
}
ok('D1 两支与 |x−2| 在含端点 2 的样本上一致');

// D2：「x<1 或 x≥3」→ (−∞,1)∪[3,+∞)。用成员函数代回，端点 1、3 必须在正确一侧
const inSet = (x) => x < 1 || x >= 3;
for (const [x, want] of [[0.999, true], [1, false], [2, false], [2.999, false], [3, true], [3.001, true]]) {
  assert.equal(inSet(x), want, `D2 在 x=${x} 处归属错误`);
}
assert.ok(1 < 3, 'D2 端点顺序：1 在 3 左侧（并集非空区间顺序核对）');
ok('D2 区间端点归属（1 取不到、3 取到）核对');

// D3：单调传递 + 「每段递增不够」的反例
{
  const f = (x) => (x < 0 ? x + 1 : x); // 例 5 同款反例
  assert.ok(f(-0.1) > f(0), 'D3/例 5 反例：f(−0.1)=0.9 > f(0)=0，每段递增但整体不增');
  const g = (x) => (x >= 1 && x <= 3 ? x : NaN); // [1,3] 上递增
  assert.ok(g(1.2) < g(2.8), 'D3：[1,3] 内递增可比较');
}
ok('D3 单调可比较 / 跨段缺失不可比较');

// D4：命题错误，反例即上式
ok('D4 反例成立（同 D3）');

/* ---------- 例 1：分段求值与嵌套 ---------- */
{
  const f = (x, a) => (x < 1 ? x + 2 : 2 * x + a);
  // (1) a = 0：f(f(−2))
  assert.equal(f(-2, 0), 0);
  assert.equal(f(0, 0), 2);
  assert.equal(f(f(-2, 0), 0), 2);
  // (2) f(f(1)) = 5 → a = 1/3；代回
  const a = 1 / 3;
  const inner = f(1, a);
  assert.equal(inner, 2 + a);
  assert.equal(f(inner, a), 5);
  // 边界分支 a = −1：f(f(1)) = 1 ≠ 5，不在解集
  assert.equal(f(f(1, -1), -1), 1);
  // a < −1 分支的解 a = 1 与前提矛盾（1 不小于 −1）
  assert.ok(!(1 < -1));
}
ok('例 1 两问与边界取舍代回');

/* ---------- 例 2：|x−1|+|x+2| 的三段与值域 ---------- */
{
  const f = (x) => Math.abs(x - 1) + Math.abs(x + 2);
  const piece = (x) => (x < -2 ? -2 * x - 1 : x < 1 ? 3 : 2 * x + 1);
  for (let x = -5; x <= 5; x += 0.25) {
    assert.equal(piece(x), f(x), `例 2 分段式在 x=${x} 偏离原函数`);
  }
  // 端点代回：折点处连续，值均为 3
  assert.equal(f(-2), 3); assert.equal(f(1), 3);
  // 三角不等式下界与取等区间
  for (let x = -5; x <= 5; x += 0.1) assert.ok(f(x) >= 3);
  for (let x = -2; x <= 1; x += 0.1) assert.equal(f(x), 3);
}
ok('例 2 三段式与 [−2,1] 恒为 3 代回');

/* ---------- 例 3：跨段严格递增求 a ---------- */
{
  const f = (x, a) => (x < 1 ? (2 - a) * x + 1 : Math.pow(a, x));
  const strictlyIncreasing = (a, lo, hi) => {
    for (let x = lo; x < hi; x += 0.01) {
      if (!(f(x, a) < f(x + 0.005, a))) return false;
    }
    return true;
  };
  // 解集 [3/2, 2) 内部取点成立（含左端点取等）
  for (const a of [1.5, 1.6, 1.9]) assert.ok(strictlyIncreasing(a, 0, 3), `a=${a} 应严格递增`);
  // 2 不可取：左支常函数，任取两点函数值相等
  assert.equal(f(0, 2), f(0.5, 2), 'a=2 左支恒值，严格性破坏');
  // a=2.1：左支递减
  assert.ok(f(0, 2.1) > f(0.5, 2.1), 'a=2.1 左支递减');
  // a=1.25：跨段跳降（L=1.75 > f(1)=1.25），具体点证伪
  assert.ok(f(0.5, 1.25) > f(1, 1.25), 'a=1.25 接缝跳降');
  // a=1.4：L=1.6 > f(1)=1.4，x₁→1⁻ 附近有 f(x₁)>f(1)
  assert.ok(f(0.95, 1.4) > f(1, 1.4), 'a=1.4 跨段不成立');
}
ok('例 3 解集 [3/2,2) 内外取点全部一致');

/* ---------- 例 4：零点个数与端点归属 ---------- */
{
  // 原题：x²−2x（x<0）；2x−3（x≥0）
  const roots1 = [0, 2].filter((r) => r < 0);          // 两个根都不在第一段
  const roots2 = [1.5].filter((r) => r >= 0);
  assert.equal(roots1.length + roots2.length, 1);
  // 改后：x≤0 / x>0，x=0 落入第一段且 f(0)=0
  const roots1b = [0, 2].filter((r) => r <= 0);
  const roots2b = [1.5].filter((r) => r > 0);
  assert.equal(roots1b.length + roots2b.length, 2);
  assert.equal(0 * 0 - 2 * 0, 0, 'f(0)=0');
  // 只改一端的坏情形：f(0) 两值（0 与 −3），不是函数
  assert.notEqual(0 ** 2 - 2 * 0, 2 * 0 - 3);
}
ok('例 4 端点归属改变零点个数');

/* ---------- 例 5 / 命题 5.2 的两个实例 ---------- */
{
  // 例 5：每段递增、整体跳降
  const f5 = (x) => (x < 0 ? x + 1 : x);
  assert.ok(f5(-0.1) > f5(0));
  // 命题实例 A：L = f(c) 且严格递增（等号可取）
  const g = (x) => (x < 0 ? x + 1 : 2 * x + 1);
  for (let x = -1; x < 1; x += 0.02) assert.ok(g(x) < g(x + 0.01), `g 在 x=${x} 附近不严格`);
  // 命题实例 B（正文反例）：L = f(0) 且严格递增，但 0 处不连续（右极限 1 ≠ 0）
  const h = (x) => (x < 0 ? x : x === 0 ? 0 : x + 1);
  for (let x = -1; x < 1; x += 0.02) assert.ok(h(x) < h(x + 0.01), `h 在 x=${x} 附近不严格`);
  assert.notEqual(1, h(0), 'h 右极限 1 ≠ f(0)=0，连续性与单调性分离');
}
ok('例 5 反例与 5.2 命题实例（含连续性分离）');

/* ---------- 自测 ---------- */
{
  // S1：f(f(−2))，f = x²（x<0）；x+1（x≥0）
  const s1 = (x) => (x < 0 ? x * x : x + 1);
  assert.equal(s1(-2), 4, 'S1 内层 f(−2)=4');
  assert.equal(s1(4), 5, 'S1 外层 f(4)=5');
  assert.equal(s1(s1(-2)), 5, 'S1 嵌套结果 5');
  // S2：|x|−1 的 V 形，值域 [−1,∞)，顶点 (0,−1)
  const s2 = (x) => Math.abs(x) - 1;
  assert.equal(s2(0), -1, 'S2 顶点 (0,−1)');
  for (let x = -3; x <= 3; x += 0.1) assert.ok(s2(x) >= -1, 'S2 值域下界');
  // S3：减函数 ⇔ 3a−1<0、0<a<1、左极限 7a−1 ≥ 0 → 解集 [1/7, 1/3)
  const sol = [];
  for (let a = 0.001; a < 1; a += 0.0005) {
    const slope = 3 * a - 1;
    const L = 7 * a - 1;
    if (slope < 0 && a > 0 && a < 1 && L >= 0) sol.push(a);
  }
  const min = Math.min(...sol), max = Math.max(...sol);
  assert.ok(Math.abs(min - 1 / 7) < 0.002, `S3 解集左端 ≈ 1/7，实测 ${min.toFixed(4)}`);
  assert.ok(max < 1 / 3 && 1 / 3 - max < 0.002, `S3 解集右端开区间 1/3，实测上确界 ${max.toFixed(4)}`);
  // 取等 a=1/7：递减成立（左支所有值 > 0 = f(1)，等号可取）
  const a7 = 1 / 7;
  const f3 = (x) => (x < 1 ? (3 * a7 - 1) * x + 4 * a7 : Math.log(x) / Math.log(a7));
  assert.ok(f3(0.5) > f3(1), 'S3 a=1/7 跨段递减成立');
  assert.equal(f3(1) + 0, 0, 'S3 f(1)=log_a 1=0');  // +0 归一负零
  // 端点排除：a=1/3 左支斜率为 0（不严格递减）；a=1/8 跨段 L=7a−1<0 跳升
  assert.equal(3 * (1 / 3) - 1, 0, 'S3 a=1/3 左支常函数，排除');
  assert.ok(7 * (1 / 8) - 1 < 0, 'S3 a=1/8 跨段跳升，排除');
  // S4：x²+1（x≤0）无实根；2x=0 的根 0 不在 x>0 → 0 个
  assert.ok(0 ** 2 + 1 > 0, 'S4 第一段无实根');
  assert.equal(2 * 0, 0, 'S4 根 x=0');
  assert.ok(!(0 > 0), 'S4 x=0 不在第二段定义域内');
}
ok('自测 S1–S4 全部代回');

/* ---------- 例 6：嵌套方程 f(f(x)) = k 的根的个数 ---------- */
{
  const S2 = Math.sqrt(2);
  const F = (x) => (x < 0 ? x + 2 : x * x - 2);          // 例 6 的分段函数

  // 数值求根（与解析路径独立）：网格扫描 + 二分；跳变点用「代回残差」筛掉
  const rootsOf = (h, lo, hi, n = 400000) => {
    const out = [];
    let xa = lo, ha = h(xa);
    for (let i = 1; i <= n; i++) {
      const xb = lo + ((hi - lo) * i) / n;
      const hb = h(xb);
      if (ha === 0) out.push(xa);
      else if (ha * hb < 0) {
        let u = xa, v = xb, hu = ha;
        for (let k = 0; k < 80; k++) {
          const mid = (u + v) / 2, hm = h(mid);
          if (hu * hm <= 0) { v = mid; } else { u = mid; hu = hm; }
        }
        const r = (u + v) / 2;
        if (Math.abs(h(r)) < 1e-6) out.push(r);          // 跳变跨越但无解的点在此被剔除
      }
      xa = xb; ha = hb;
    }
    // 去重（相邻格点重复）
    const uniq = [];
    for (const r of out.sort((p, q) => p - q)) {
      if (!uniq.length || Math.abs(r - uniq[uniq.length - 1]) > 1e-6) uniq.push(r);
    }
    return uniq;
  };

  // (1) 外层 f(t) = 0
  const outer = rootsOf(F, -6, 4);
  assert.equal(outer.length, 2, '例6 外层 f(t)=0 有 2 个解');
  assert.ok(Math.abs(outer[0] + 2) < 1e-6, '例6 外层解之一 t = −2');
  assert.ok(Math.abs(outer[1] - S2) < 1e-6, '例6 外层解之二 t = √2');

  // (2) 内层逐 t 数根
  const per = outer.map((t) => rootsOf((x) => F(x) - t, -6, 4));
  assert.equal(per[0].length, 2, '例6 t = −2 贡献 2 个根');
  assert.equal(per[1].length, 2, '例6 t = √2 贡献 2 个根');
  const total = per.reduce((a, b) => a + b.length, 0);
  assert.equal(total, 4, '例6 (1) 共 4 个根');
  assert.equal(rootsOf((x) => F(F(x)) + 1, -6, 4).length, 3, '例6 k=-1 时只有三个根');
  assert.equal(rootsOf((x) => F(F(x)) - 1, -6, 4).length, 4, '例6 k=1 时有四个根');
  assert.equal(F(F(0)), 0, '例6 k=0 的新增端点根来自内层');

  // 根的具体位置（闭式，另一条路径）
  const exact = [-4, S2 - 2, 0, Math.sqrt(2 + S2)];      // 按数值升序，便于与扫描结果逐位比对
  const numeric = [...per[0], ...per[1]].sort((a, b) => a - b);
  for (let i = 0; i < exact.length; i++) {
    assert.ok(Math.abs(numeric[i] - exact[i]) < 1e-6, `例6 第 ${i + 1} 个根与闭式一致`);
  }
  // 每个根代回原式
  for (const x of exact) assert.ok(Math.abs(F(F(x))) < 1e-12, `例6 根 x = ${x} 代回 f(f(x)) = 0`);
  // 四个根互不相同（去重无误）
  assert.equal(new Set(exact.map((v) => v.toFixed(9))).size, 4, '例6 四个根互不相同');

  // 值域分片：左支值域 (−∞, 2)，t ≥ 2 时左支必无解
  assert.ok(S2 < 2 && 3 > 2 && Math.sqrt(5) > 2, '例6 t = √2 在左支值域内，t = 3、√5 在外');

  // (3) k = 3：外层只剩 √5，内层被左支值域砍掉，共 1 个根
  const outer3 = rootsOf((t) => F(t) - 3, -6, 4);
  assert.equal(outer3.length, 1, '例6 k=3 外层只有 1 个解');
  assert.ok(Math.abs(outer3[0] - Math.sqrt(5)) < 1e-6, '例6 k=3 外层解 t = √5');
  const inner3 = rootsOf((x) => F(x) - Math.sqrt(5), -6, 4);
  assert.equal(inner3.length, 1, '例6 k=3 内层只有 1 个根');
  assert.ok(Math.abs(inner3[0] - Math.sqrt(2 + Math.sqrt(5))) < 1e-6, '例6 k=3 的根 = √(2+√5)');

  // (4) 端点挪位：左支 x≤0、右支 x>0
  const F2 = (x) => (x <= 0 ? x + 2 : x * x - 2);
  const outerB = rootsOf(F2, -6, 4);
  assert.equal(outerB.length, 2, '例6 端点改后外层仍是 2 个解');
  const perB = outerB.map((t) => rootsOf((x) => F2(x) - t, -6, 4));
  const totalB = perB.reduce((a, b) => a + b.length, 0);
  assert.equal(totalB, 3, '例6 端点改后共 3 个根（x = 0 被右支排除）');
  // 被删掉的正是 x = 0
  assert.ok(!perB.some((rs) => rs.some((r) => Math.abs(r) < 1e-9)), '例6 改后不再含 x = 0');
}
ok('例 6 嵌套数根：外层 / 内层 / 端点挪位三问数值与闭式互校');

console.log('calc-M-05：全部通过');
