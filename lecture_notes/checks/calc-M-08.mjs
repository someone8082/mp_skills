/**
 * M-08「三角函数与解三角形」独立数值与符号复算脚本。
 *
 * 复算范围：
 *  1. 前置诊断 D1–D4：同角象限符号、弧度扇形与诱导公式、辅助角象限、平移伸缩顺序；
 *  2. 例 1：弦切齐次式化简、给值求角（缩域强制钝角与漏缩伪解反证）；
 *  3. 例 2：边角互化求 A=π/3、内角平分线 AD=12√3/5（面积拆和）、中线 AD=√19（互补角余弦+向量互校）；
 *  4. 例 3：五点读图定解析式、先右移后横伸值域 [1-√3, 3]、方程 f(x)=2 在 [0, 5π/4] 上 3 根与根和 29π/12；
 *  5. 例 4：换元 t=sin x+cos x 二次型、实根范围 [2, 1+2√2] 与恰两根左闭右开 [2, 1+2√2)；
 *  6. 例 5：整段单调反求 ω 的双支并集 (0,1] U [16/3,7] + 半周期初筛反例 ω=2；(0,π] 恰 3 零点 [17/6, 23/6)；
 *  7. 例 6：定边定角 A=π/3, a=2√3 化边/化角互校、锐角域下 b+c∈(6, 4√3] 与 2b+c∈(8, 4√7]；
 *  8. 开放追问（定面积定角周长下界 6√3）与课后自测 S1–S4。
 */

import assert from 'node:assert/strict';

const approx = (a, b, eps = 1e-9, msg = '') => {
  assert.ok(Math.abs(a - b) <= eps, `${msg}：期望 ${b}，实测 ${a}`);
};

/* ---------- 1. 前置诊断 D1–D4 ---------- */
{
  // D1: sin α = 3/5, 第二象限 => cos α = -4/5, tan α = -3/4
  const alpha = Math.PI - Math.asin(3 / 5);
  approx(Math.cos(alpha), -4 / 5, 1e-12, 'D1 cos');
  approx(Math.tan(alpha), -3 / 4, 1e-12, 'D1 tan');

  // D2: r=4, θ=2π/3 => l=8π/3, S=16π/3; 诱导化简 = sin α cos α
  approx(4 * (2 * Math.PI / 3), 8 * Math.PI / 3, 1e-12, 'D2 弧长');
  approx(0.5 * 16 * (2 * Math.PI / 3), 16 * Math.PI / 3, 1e-12, 'D2 面积');
  for (const a of [0.3, 1.1, 2.2, -0.7]) {
    const lhs = (Math.sin(Math.PI + a) * Math.cos(Math.PI / 2 - a)) / Math.tan(Math.PI - a);
    approx(lhs, Math.sin(a) * Math.cos(a), 1e-12, `D2 诱导 a=${a}`);
  }

  // D3: √3 sin x - cos x = 2 sin(x - π/6); cos^2 x = (1 + cos 2x)/2
  for (const x of [-1.2, 0, 0.5, 2.1, 4.0]) {
    approx(Math.sqrt(3) * Math.sin(x) - Math.cos(x), 2 * Math.sin(x - Math.PI / 6), 1e-12, `D3 辅助角 x=${x}`);
    approx(Math.cos(x) ** 2, (1 + Math.cos(2 * x)) / 2, 1e-12, `D3 降幂 x=${x}`);
  }

  // D4: 先左移 π/3 再横缩 1/2 => sin(2x + π/3); 反序 => sin(2x + 2π/3)
  assert.ok(Math.abs(Math.sin(2 * 0.4 + Math.PI / 3) - Math.sin(2 * 0.4 + 2 * Math.PI / 3)) > 0.1, 'D4 两序不同');
  console.log('✓ 1. 前置诊断 D1–D4 复算通过');
}

/* ---------- 2. 例 1：弦切齐次与缩域给值求角 ---------- */
{
  // (1) tan α = 2
  const a = Math.atan(2);
  const v1 = (3 * Math.sin(a) - Math.cos(a)) / (Math.sin(a) + 2 * Math.cos(a));
  const v2 = Math.sin(a) ** 2 + 2 * Math.sin(a) * Math.cos(a);
  approx(v1, 5 / 4, 1e-12, '例 1(1) 分式齐次');
  approx(v2, 8 / 5, 1e-12, '例 1(1) 二次齐次');

  // (2) α,β ∈ (0, π/2), cos α = 5/13 (sin α = 12/13), sin(α+β) = 3/5
  // 若 α+β 锐角则 α+β = arcsin(3/5) < arcsin(12/13) = α => β < 0 矛盾！故 α+β 必为钝角
  const alpha = Math.acos(5 / 13);
  const apbAcute = Math.asin(3 / 5);
  assert.ok(apbAcute < alpha, '例 1(2) 锐角支导致 β < 0 矛盾');
  const apb = Math.PI - Math.asin(3 / 5);
  const beta = apb - alpha;
  assert.ok(beta > 0 && beta < Math.PI / 2, '例 1(2) 钝角支使 β 为锐角');
  approx(Math.cos(beta), 16 / 65, 1e-12, '例 1(2) cos β = 16/65');
  console.log(`✓ 2. 例 1 复算通过：α=${(alpha * 180 / Math.PI).toFixed(2)}°, α+β=${(apb * 180 / Math.PI).toFixed(2)}°, β=${(beta * 180 / Math.PI).toFixed(2)}°, cos β=16/65`);
}

/* ---------- 3. 例 2：边角互化与角平分线/中线拼接 ---------- */
{
  // (1) √3 a cos C + c sin A = √3 b => A = π/3
  const A = Math.PI / 3;
  const b = 4, c = 6;
  const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A));
  approx(a, 2 * Math.sqrt(7), 1e-12, '例 2 a = 2√7');
  const cosC = (a * a + b * b - c * c) / (2 * a * b);
  approx(Math.sqrt(3) * a * cosC + c * Math.sin(A), Math.sqrt(3) * b, 1e-12, '例 2(1) 原式验真');

  // (2)① 角平分线 AD1 = 12√3/5（用面积拆和与坐标几何双路校验）
  const AD1 = (Math.sqrt(3) * b * c) / (b + c);
  approx(AD1, 12 * Math.sqrt(3) / 5, 1e-12, '例 2(2)① AD1');
  // 坐标互校：A=(0,0), B=(6,0), C=(2, 2√3)，内分点 D1 按 BD1:D1C = c:b = 6:4 = 3:2
  const D1x = (2 * 6 + 3 * 2) / 5, D1y = (2 * 0 + 3 * 2 * Math.sqrt(3)) / 5;
  approx(Math.hypot(D1x, D1y), AD1, 1e-12, '例 2(2)① 坐标互校');

  // (2)② 中线 AD2 = √19（互补角余弦与坐标双路校验）
  const D2x = (6 + 2) / 2, D2y = (0 + 2 * Math.sqrt(3)) / 2;
  const AD2 = Math.hypot(D2x, D2y);
  approx(AD2, Math.sqrt(19), 1e-12, '例 2(2)② AD2 = √19');
  approx(2 * AD2 * AD2 + 0.5 * a * a, b * b + c * c, 1e-12, '例 2(2)② 中线定理互校');
  console.log(`✓ 3. 例 2 复算通过：a=2√7≈${a.toFixed(3)}, AD₁=12√3/5≈${AD1.toFixed(3)}, AD₂=√19≈${AD2.toFixed(3)}`);
}

/* ---------- 4. 例 3：五点读图、平移伸缩值域与方程根和 ---------- */
{
  const f = (x) => 2 * Math.sin(2 * x + Math.PI / 3) + 1;
  approx(f(Math.PI / 12), 3, 1e-12, '例 3(1) 峰点');
  approx(f(7 * Math.PI / 12), -1, 1e-12, '例 3(1) 谷点');

  // (2) 先右移 π/6 再横伸 2 倍：g(x) = f(x/2 - π/6) = 2 sin(x) + 1
  const g = (x) => f(x / 2 - Math.PI / 6);
  for (const x of [0, 0.5, 1.3, 3.0, 4.1]) {
    approx(g(x), 2 * Math.sin(x) + 1, 1e-12, `例 3(2) g(${x})`);
  }
  let gMin = Infinity, gMax = -Infinity;
  const lo = Math.PI / 6, hi = 4 * Math.PI / 3;
  for (let i = 0; i <= 20000; i++) {
    const x = lo + ((hi - lo) * i) / 20000;
    const y = g(x);
    if (y < gMin) gMin = y;
    if (y > gMax) gMax = y;
  }
  approx(gMin, 1 - Math.sqrt(3), 1e-6, '例 3(2) 值域下界 1-√3');
  approx(gMax, 3, 1e-6, '例 3(2) 值域上界 3');

  // (3) f(x) = 2 在 [0, 5π/4] 的实根：π/4, 11π/12, 5π/4
  const roots = [Math.PI / 4, 11 * Math.PI / 12, 5 * Math.PI / 4];
  for (const r of roots) approx(f(r), 2, 1e-12, `例 3(3) 根 ${r}`);
  approx(roots.reduce((s, v) => s + v, 0), 29 * Math.PI / 12, 1e-12, '例 3(3) 根和 29π/12');
  // 细格点计数并去重确认只有 3 根
  const found = [];
  const N = 20000;
  for (let i = 0; i < N; i++) {
    const x1 = (5 * Math.PI / 4) * (i / N);
    const x2 = (5 * Math.PI / 4) * ((i + 1) / N);
    const y1 = f(x1) - 2, y2 = f(x2) - 2;
    if (Math.abs(y1) < 1e-9) found.push(x1);
    else if (Math.abs(y2) >= 1e-9 && y1 * y2 < 0) found.push((x1 + x2) / 2);
  }
  if (Math.abs(f(5 * Math.PI / 4) - 2) < 1e-9) found.push(5 * Math.PI / 4);
  const dedup = found.filter((v, idx) => idx === 0 || v - found[idx - 1] > 1e-3);
  assert.equal(dedup.length, 3, '例 3(3) 细格点计根 = 3');
  console.log('✓ 4. 例 3（读图、变换值域与 3 根之和 29π/12）复算通过');
}

/* ---------- 5. 例 4：换元二次型与恰两根左闭右开 ---------- */
{
  const h0 = (x) => Math.sin(2 * x) + 2 * (Math.sin(x) + Math.cos(x));
  // t ∈ [1, √2], p(t) = t^2 + 2t - 1 ∈ [2, 1 + 2√2]
  for (let i = 0; i <= 1000; i++) {
    const x = (Math.PI / 2) * (i / 1000);
    const t = Math.sin(x) + Math.cos(x);
    approx(h0(x), t * t + 2 * t - 1, 1e-12, `例 4(1) 恒等 x=${x}`);
    assert.ok(t >= 1 - 1e-12 && t <= Math.SQRT2 + 1e-12, `例 4(1) t 范围`);
  }
  // 检验 k=2（2 根：0 与 π/2）、k=3（2 根）、k=1+2√2（1 根：π/4）
  approx(h0(0), 2, 1e-12, 'k=2 左端点');
  approx(h0(Math.PI / 2), 2, 1e-12, 'k=2 右端点');
  approx(h0(Math.PI / 4), 1 + 2 * Math.SQRT2, 1e-12, 'k=1+2√2 唯一峰根');
  // k=3 时在 (0, π/4) 与 (π/4, π/2) 各一对称根
  assert.ok(h0(0) < 3 && h0(Math.PI / 4) > 3 && h0(Math.PI / 2) < 3, 'k=3 恰两根');
  console.log('✓ 5. 例 4（换元二次型与根数左闭右开）复算通过');
}

/* ---------- 6. 例 5：参数 ω 双支并集与零点计数 ---------- */
{
  const f = (w, x) => Math.sin(w * x + Math.PI / 6);
  // (1) 在 [π/4, π/3] 单调递增 <=> ω ∈ (0, 1] U [16/3, 7]
  const isInc = (w) => {
    const a = Math.PI / 4, b = Math.PI / 3;
    for (let i = 0; i < 400; i++) {
      const x1 = a + ((b - a) * i) / 400;
      const x2 = a + ((b - a) * (i + 1)) / 400;
      if (f(w, x2) < f(w, x1) - 1e-12) return false;
    }
    return true;
  };
  for (const w of [0.2, 0.8, 1.0, 16 / 3, 6.0, 7.0]) {
    assert.ok(isInc(w), `例 5(1) 合法 ω=${w}`);
  }
  for (const w of [1.05, 2.0, 5.2, 7.1, 10.0]) {
    assert.ok(!isInc(w), `例 5(1) 非法 ω=${w}`);
  }
  // 反例 ω=2：f(π/4) = √3/2 > 1/2 = f(π/3)
  approx(f(2, Math.PI / 4), Math.sqrt(3) / 2, 1e-12, '例 5(1) 反例左端');
  approx(f(2, Math.PI / 3), 0.5, 1e-12, '例 5(1) 反例右端');

  // (2) 在 (0, π] 恰有 3 个零点 <=> 17/6 <= ω < 23/6
  const countZeros = (w) => {
    // 精确计数：满足 π/6 < nπ <= wπ + π/6 的整数 n 个数
    let cnt = 0;
    for (let n = 1; n <= 20; n++) {
      if (n * Math.PI <= w * Math.PI + Math.PI / 6 + 1e-12) cnt++;
    }
    return cnt;
  };
  assert.equal(countZeros(17 / 6 - 0.01), 2, '例 5(2) 下界外 2 零点');
  assert.equal(countZeros(17 / 6), 3, '例 5(2) 下界 17/6 闭含 3 零点');
  assert.equal(countZeros(3.5), 3, '例 5(2) 内部 3 零点');
  assert.equal(countZeros(23 / 6 - 0.01), 3, '例 5(2) 上界内 3 零点');
  assert.equal(countZeros(23 / 6), 4, '例 5(2) 上界 23/6 开除（4 零点）');
  console.log('✓ 6. 例 5（反求 ω 双支并集与恰 3 零点）复算通过');
}

/* ---------- 7. 例 6：定边定角双路线与锐角域范围最值 ---------- */
{
  // A = π/3, a = 2√3 => 2R = 4
  const A = Math.PI / 3;
  const twoR = 4;
  // (1) 一般三角形 B ∈ (0, 2π/3): b+c ∈ (2√3, 4√3], L ∈ (4√3, 6√3], S ∈ (0, 3√3]
  let bcMin = Infinity, bcMax = -Infinity, sMax = -Infinity;
  for (let i = 1; i < 10000; i++) {
    const B = (2 * Math.PI / 3) * (i / 10000);
    const C = 2 * Math.PI / 3 - B;
    const b = twoR * Math.sin(B), c = twoR * Math.sin(C);
    bcMin = Math.min(bcMin, b + c);
    bcMax = Math.max(bcMax, b + c);
    sMax = Math.max(sMax, 0.5 * b * c * Math.sin(A));
  }
  approx(bcMin, 2 * Math.sqrt(3), 2e-3, '例 6(1) b+c 下确界 2√3');
  approx(bcMax, 4 * Math.sqrt(3), 1e-6, '例 6(1) b+c 最大 4√3');
  approx(sMax, 3 * Math.sqrt(3), 1e-6, '例 6(1) S 最大 3√3');

  // (2) 锐角域 B ∈ (π/6, π/2): b+c ∈ (6, 4√3], 2b+c ∈ (8, 4√7]
  let acBCMin = Infinity, acBCMax = -Infinity;
  let ac2BCMin = Infinity, ac2BCMax = -Infinity;
  for (let i = 1; i < 10000; i++) {
    const B = Math.PI / 6 + (Math.PI / 3) * (i / 10000);
    const C = 2 * Math.PI / 3 - B;
    assert.ok(B < Math.PI / 2 && C < Math.PI / 2, '锐角检验');
    const b = twoR * Math.sin(B), c = twoR * Math.sin(C);
    acBCMin = Math.min(acBCMin, b + c);
    acBCMax = Math.max(acBCMax, b + c);
    ac2BCMin = Math.min(ac2BCMin, 2 * b + c);
    ac2BCMax = Math.max(ac2BCMax, 2 * b + c);
  }
  approx(acBCMin, 6, 1e-3, '例 6(2) 锐角 b+c 下界 6');
  approx(acBCMax, 4 * Math.sqrt(3), 1e-6, '例 6(2) 锐角 b+c 上界 4√3');
  approx(ac2BCMin, 8, 1e-3, '例 6(2) 锐角 2b+c 下界 8');
  approx(ac2BCMax, 4 * Math.sqrt(7), 1e-6, '例 6(2) 锐角 2b+c 上界 4√7');
  // 钝角反例：B = π/12 => C = 7π/12 > π/2，此时 b+c ≈ 4.899 ∈ (2√3, 6)
  const bBad = 4 * Math.sin(Math.PI / 12), cBad = 4 * Math.sin(7 * Math.PI / 12);
  assert.ok(bBad + cBad > 2 * Math.sqrt(3) && bBad + cBad < 6, '例 6(2) 钝角反例落入 (2√3, 6)');
  console.log(`✓ 7. 例 6 复算通过：锐角 b+c∈(6, ${(4 * Math.sqrt(3)).toFixed(3)}]，2b+c∈(8, ${(4 * Math.sqrt(7)).toFixed(3)}]`);
}

/* ---------- 8. 开放追问与课后自测 S1–S4 ---------- */
{
  // 开放追问：A=π/3, S=3√3 => bc=12 => L=a+b+c >= 6√3
  let minL = Infinity;
  for (let b = 0.5; b <= 20; b += 0.01) {
    const c = 12 / b;
    const a = Math.sqrt(b * b + c * c - 12);
    minL = Math.min(minL, a + b + c);
  }
  approx(minL, 6 * Math.sqrt(3), 1e-4, '开放追问 周长最小 6√3');

  // S1(1): cos α = -5/13, 第三象限 => sin(α+π/4) = -17√2/26
  const a1 = Math.PI + Math.acos(5 / 13);
  approx(Math.sin(a1 + Math.PI / 4), -17 * Math.SQRT2 / 26, 1e-12, 'S1(1)');
  // S1(2): sin(2α)/(1+cos(2α)) = tan α
  for (const x of [0.2, 1.0, -0.8]) {
    approx(Math.sin(2 * x) / (1 + Math.cos(2 * x)), Math.tan(x), 1e-12, `S1(2) x=${x}`);
  }

  // S2: A=π/6, a=5, b=8 => 两解, sin B = 4/5, c = 4√3 ± 3, S_max = 8√3 + 6
  const bSinA = 8 * Math.sin(Math.PI / 6);
  assert.ok(bSinA < 5 && 5 < 8, 'S2 SSA 两解条件');
  const cMax = 4 * Math.sqrt(3) + 3;
  approx(cMax * cMax - 8 * Math.sqrt(3) * cMax + 39, 0, 1e-12, 'S2 cMax 满足余弦定理');
  approx(0.5 * 8 * cMax * 0.5, 8 * Math.sqrt(3) + 6, 1e-12, 'S2 最大面积');

  // S3: cos 2x 左移 π/6 再横缩 1/2 => f(x) = cos(4x + π/3)
  const s3 = (x) => Math.cos(4 * x + Math.PI / 3);
  approx(s3(0), 0.5, 1e-12, 'S3 x=0');
  approx(s3(Math.PI / 6), -1, 1e-12, 'S3 x=π/6 谷底');
  approx(s3(Math.PI / 4), -0.5, 1e-12, 'S3 x=π/4');

  // S4(1): cos(ωx - π/3) 在 (0, π] 恰 2 零点 <=> 11/6 <= ω < 17/6
  const cntCos = (w) => {
    let c = 0;
    for (let n = 0; n <= 15; n++) {
      const u = Math.PI / 2 + n * Math.PI;
      if (u > -Math.PI / 3 && u <= w * Math.PI - Math.PI / 3 + 1e-12) c++;
    }
    return c;
  };
  assert.equal(cntCos(11 / 6 - 0.01), 1, 'S4(1) 下界外');
  assert.equal(cntCos(11 / 6), 2, 'S4(1) 下界 11/6 闭');
  assert.equal(cntCos(17 / 6 - 0.01), 2, 'S4(1) 上界内');
  assert.equal(cntCos(17 / 6), 3, 'S4(1) 上界 17/6 开');

  // S4(2): 锐角 A=π/6, a=1 => b+c ∈ (2+√3, √6+√2]
  let s4Min = Infinity, s4Max = -Infinity;
  for (let i = 1; i < 10000; i++) {
    const B = Math.PI / 3 + (Math.PI / 6) * (i / 10000);
    const val = 2 * (Math.sin(B) + Math.sin(5 * Math.PI / 6 - B));
    s4Min = Math.min(s4Min, val);
    s4Max = Math.max(s4Max, val);
  }
  approx(s4Min, 2 + Math.sqrt(3), 1e-3, 'S4(2) 下界 2+√3');
  approx(s4Max, Math.sqrt(6) + Math.sqrt(2), 1e-6, 'S4(2) 上界 √6+√2');
  console.log('✓ 8. 开放追问与课后自测 S1–S4 复算通过');
}

console.log('\n✅ M-08 全部 8 组独立数值与符号复算通过！');
