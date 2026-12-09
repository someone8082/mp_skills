#!/usr/bin/env node
/**
 * M-01「集合、逻辑与量词」独立数值与穷举复算脚本。
 * 覆盖：D1–D4、例 1–例 6、开放追问、S1–S4。
 * 核对方法：有限集穷举、数轴格点扫描、临界端点双向代入、三集合 8 原子区非负核对、布尔真值表穷举。
 *
 * 运行：node lecture_notes/checks/calc-M-01.mjs
 */
import assert from 'node:assert/strict';

let groups = 0;
function check(name, fn) {
  fn();
  groups++;
}

// 工具：按数轴细格点判断两个实数集合谓词是否一致（含特殊端点列表）
function assertSamePredicate(pred1, pred2, points, msg) {
  for (const x of points) {
    assert.strictEqual(Boolean(pred1(x)), Boolean(pred2(x)), `${msg}（x=${x} 处不一致）`);
  }
}

const GRID = [];
for (let i = -80; i <= 80; i++) GRID.push(i * 0.125); // 步长 0.125，精准覆盖半整数、整数与四分点
const EXTRA_EPS = [-2, -1, -0.5, 0, 1, 2, 3, 4, 5].flatMap((v) => [v - 1e-6, v, v + 1e-6]);
const TEST_PTS = [...new Set([...GRID, ...EXTRA_EPS])];

/* ---------------- 1. D1–D4 前置诊断 ---------------- */
check('D1–D4 前置诊断', () => {
  // D1: A={x|y=sqrt(4-x)}=(-∞,4], B={y|y=sqrt(4-x)}=[0,+∞)
  const inA = (x) => 4 - x >= 0;
  const inB = (y) => y >= 0;
  assertSamePredicate((x) => inA(x) && inB(x), (x) => x >= 0 && x <= 4, TEST_PTS, 'D1 A∩B');

  // D2: M={0,2,4} 子集数 2^3=8，真子集 7，非空真子集 6
  const M = [0, 2, 4];
  assert.strictEqual(2 ** M.length, 8);
  assert.strictEqual(2 ** M.length - 1, 7);
  assert.strictEqual(2 ** M.length - 2, 6);

  // D3: A=(-2,3], B=[1,5)
  const d3A = (x) => x > -2 && x <= 3;
  const d3B = (x) => x >= 1 && x < 5;
  assertSamePredicate((x) => d3A(x) && d3B(x), (x) => x >= 1 && x <= 3, TEST_PTS, 'D3 A∩B');
  assertSamePredicate((x) => d3A(x) || d3B(x), (x) => x > -2 && x < 5, TEST_PTS, 'D3 A∪B');
  assertSamePredicate((x) => !d3A(x), (x) => x <= -2 || x > 3, TEST_PTS, 'D3 补集');

  // D4: 质数 2 是偶数，否定为真
  const isPrime = (n) => {
    if (n < 2) return false;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
    return true;
  };
  assert.strictEqual(isPrime(2) && 2 % 2 === 0, true);
});

/* ---------------- 2. 例 1：分式不等式去零分母 + 交并补 + 德摩根律 ---------------- */
check('例 1 区间交并补与德摩根律', () => {
  const inA = (x) => x > -2 && x <= 3;
  // B = {x | (x-5)/(x-1) <= 0}，分母 x != 1，等价于 (1, 5]
  const inB_raw = (x) => x !== 1 && (x - 5) / (x - 1) <= 0;
  const inB = (x) => x > 1 && x <= 5;
  assertSamePredicate(inB_raw, inB, TEST_PTS, '例 1 B 等价化简');
  assert.strictEqual(inB_raw(1), false, 'x=1 分母为零必须排除');
  assert.strictEqual(inB_raw(5), true, 'x=5 分子为零且分母非零须保留');

  assertSamePredicate((x) => inA(x) && inB(x), (x) => x > 1 && x <= 3, TEST_PTS, '例 1 A∩B');
  assertSamePredicate((x) => inA(x) || inB(x), (x) => x > -2 && x <= 5, TEST_PTS, '例 1 A∪B');
  assertSamePredicate((x) => !inA(x) && inB(x), (x) => x > 3 && x <= 5, TEST_PTS, '例 1 (C_U A)∩B');

  // 德摩根律互校：C_U(A∪B) = (C_U A) ∩ (C_U B) = (-∞,-2] ∪ (5,+∞)
  assertSamePredicate(
    (x) => !(inA(x) || inB(x)),
    (x) => !inA(x) && !inB(x),
    TEST_PTS,
    '例 1 德摩根律',
  );
  assertSamePredicate(
    (x) => !(inA(x) || inB(x)),
    (x) => x <= -2 || x > 5,
    TEST_PTS,
    '例 1 C_U(A∪B)',
  );

  // 整数交集 C = (A∩B)∩Z = {2, 3}
  const C = [];
  for (let n = -5; n <= 10; n++) if (inA(n) && inB(n)) C.push(n);
  assert.deepStrictEqual(C, [2, 3]);
  assert.strictEqual(2 ** C.length, 4);
  assert.strictEqual(2 ** C.length - 2, 2);
});

/* ---------------- 3. 例 2：充要条件、真子集端点与含「且」量词否定 ---------------- */
check('例 2 充要条件、语序与量词否定', () => {
  const inP = (x) => Math.abs(x - 1) < 2; // (-1, 3)
  const inQ = (x) => x * x - 2 * x - 8 < 0; // (-2, 4)
  assertSamePredicate(inP, (x) => x > -1 && x < 3, TEST_PTS, '例 2 P');
  assertSamePredicate(inQ, (x) => x > -2 && x < 4, TEST_PTS, '例 2 Q');

  // P ⊂ Q：所有满足 P 的点满足 Q，且反例 x=3.5 满足 Q 不满足 P
  for (const x of TEST_PTS) if (inP(x)) assert.strictEqual(inQ(x), true);
  assert.strictEqual(inQ(3.5) && !inP(3.5), true);

  // (2) r: 0 < x < m (m>0)，「r 的必要不充分条件是 p」即 R ⊊ P = (-1, 3)
  const checkStrictSub = (m, left) => {
    const inR = (x) => x > left && x < m;
    let sub = true;
    let witnessOutside = false;
    for (const x of TEST_PTS) {
      if (inR(x) && !inP(x)) sub = false;
      if (inP(x) && !inR(x)) witnessOutside = true;
    }
    return sub && witnessOutside;
  };
  assert.strictEqual(checkStrictSub(3, 0), true, 'R=(0,3) 是 (-1,3) 的真子集，m=3 可取');
  assert.strictEqual(checkStrictSub(3.01, 0), false, 'm>3 越界');
  // 对比变式：若 R=(-1, m)，则 m=3 时 R=P 不是真子集
  assert.strictEqual(checkStrictSub(3, -1), false, 'R=(-1,3)=P 非真子集，m=3 须舍去');
  assert.strictEqual(checkStrictSub(2.99, -1), true, 'R=(-1,2.99) 是真子集');

  // (3) 命题 s: ∀x∈[1,3], x^2-2x >= 0 且 x < 4；否定 ¬s: ∃x∈[1,3], x^2-2x < 0 或 x >= 4
  const propAt = (x) => x * x - 2 * x >= 0 && x < 4;
  const negPropAt = (x) => x * x - 2 * x < 0 || x >= 4;
  for (let i = 0; i <= 200; i++) {
    const x = 1 + (2 * i) / 200;
    assert.strictEqual(negPropAt(x), !propAt(x), '德摩根逐点否定必须与原谓词互补');
  }
  assert.strictEqual(propAt(1.5), false);
  assert.strictEqual(negPropAt(1.5), true);
});

/* ---------------- 4. 例 3：含参集合（离散互异 + 连续空集与开闭翻转） ---------------- */
check('例 3(1) 离散含参互异性检验', () => {
  // M = {a+1, a^2-2, 3} 有 3 个互异元素且 2 ∈ M
  const validA = [];
  for (const a of [-3, -2, -1, 0, 1, 2, 3]) {
    const elems = [a + 1, a * a - 2, 3];
    const uniq = new Set(elems);
    if (uniq.size === 3 && uniq.has(2)) validA.push(a);
  }
  assert.deepStrictEqual(validA, [-2, 1]);
  // 验证 a=2 确实因为 a+1=3 导致重元退化为 2 元集
  assert.strictEqual(new Set([2 + 1, 2 * 2 - 2, 3]).size, 2);
});

check('例 3(2) 连续含参 B⊆A（闭区间版 vs 开区间版）', () => {
  const inA = (x) => x > -2 && x <= 4; // (-2, 4]

  // 闭区间版 B = [2m-1, m+3]
  const closedSub = (m) => {
    const L = 2 * m - 1, R = m + 3;
    if (L > R) return true; // 空集
    return L > -2 && R <= 4;
  };
  const closedFormula = (m) => (m > -0.5 && m <= 1) || m > 4;

  // 开区间版 B' = (2m-1, m+3)
  const openSub = (m) => {
    const L = 2 * m - 1, R = m + 3;
    if (L >= R) return true; // 空集
    return L >= -2 && R <= 4;
  };
  const openFormula = (m) => (m >= -0.5 && m <= 1) || m >= 4;

  const mPts = [-2, -0.5 - 1e-6, -0.5, -0.5 + 1e-6, 0, 1 - 1e-6, 1, 1 + 1e-6, 2.5, 4 - 1e-6, 4, 4 + 1e-6, 5];
  for (const m of mPts) {
    assert.strictEqual(closedSub(m), closedFormula(m), `闭区间版 m=${m}`);
    assert.strictEqual(openSub(m), openFormula(m), `开区间版 m=${m}`);
  }
  // 额外用点集抽样核对关键边界：m=-0.5（闭版在 x=-2 越界；开版不越界）、m=4（闭版单点 {7} 越界；开版空集通过）
  assert.strictEqual(inA(-2), false);
  assert.strictEqual(inA(7), false);
});

/* ---------------- 5. 例 4：量词假命题转否定 + 全实数绝对值恒成立 ---------------- */
check('例 4(1) 量词假命题转否定与四象限对比', () => {
  const f = (x) => x * x - 2 * x; // 在 [0,3] 上 min=f(1)=-1, max=f(3)=3
  let fMin = Infinity, fMax = -Infinity;
  for (let i = 0; i <= 3000; i++) {
    const x = (3 * i) / 3000;
    const y = f(x);
    if (y < fMin) fMin = y;
    if (y > fMax) fMax = y;
  }
  assert.ok(Math.abs(fMin - (-1)) < 1e-6);
  assert.ok(Math.abs(fMax - 3) < 1e-6);

  // p: ∃x∈[0,3], f(x) < a 为假 ⇔ ∀x∈[0,3], f(x) >= a 为真 ⇔ a <= -1
  for (const a of [-2, -1, -0.999, 0, 3, 3.001]) {
    const existsLess = [0, 0.5, 1, 1.5, 2, 3].some((x) => f(x) < a);
    assert.strictEqual(!existsLess, a <= -1, `例 4(1) a=${a}`);
  }
});

check('例 4(2) 全实数绝对值恒成立（尾部斜率 + 分点值）', () => {
  const g = (a, x) => a * Math.abs(x - 1) + Math.abs(x - 3);
  const scanMin = (a) => {
    let mn = Infinity;
    for (let x = -50; x <= 50; x += 0.25) mn = Math.min(mn, g(a, x));
    return mn;
  };
  // 充要条件 a >= 1
  for (const a of [1, 1.2, 2, 5]) {
    assert.ok(scanMin(a) >= 2 - 1e-9, `a=${a} 应恒 >= 2`);
  }
  // 反例：a=0.5 满足尾部斜率 a>=-1 但在 x=3 处 g(3)=1<2
  assert.strictEqual(g(0.5, 3), 1);
  assert.ok(g(0.5, 3) < 2);
  // 反例：a=-2 在尾部失控，g(-2, 10) = -11 < 2
  assert.strictEqual(g(-2, 10), -11);
  assert.ok(g(-2, 10) < 2);
  // 临界点 a=1 恰好在 x=1 和 x=3 均取到 2
  assert.strictEqual(g(1, 1), 2);
  assert.strictEqual(g(1, 3), 2);
  assert.strictEqual(g(1, 2), 2);
});

/* ---------------- 6. 例 5：三集合容斥 8 原子区核算与负数反例 ---------------- */
check('例 5 三集合容斥与 8 原子区非负核对', () => {
  const solve8 = (U, A, B, C, AB, BC, CA, ABC) => {
    const onlyAB = AB - ABC;
    const onlyBC = BC - ABC;
    const onlyCA = CA - ABC;
    const onlyA = A - onlyAB - onlyCA - ABC;
    const onlyB = B - onlyAB - onlyBC - ABC;
    const onlyC = C - onlyBC - onlyCA - ABC;
    const union = A + B + C - AB - BC - CA + ABC;
    const none = U - union;
    return { ABC, onlyAB, onlyBC, onlyCA, onlyA, onlyB, onlyC, none, union };
  };

  const r = solve8(50, 24, 22, 18, 9, 7, 6, 3);
  assert.strictEqual(r.union, 45);
  assert.strictEqual(r.none, 5);
  assert.strictEqual(r.onlyAB + r.onlyBC + r.onlyCA, 13);
  assert.strictEqual(r.onlyA + r.onlyB + r.onlyC, 29);
  assert.deepStrictEqual([r.onlyA, r.onlyB, r.onlyC], [12, 9, 8]);
  assert.strictEqual(
    r.ABC + r.onlyAB + r.onlyBC + r.onlyCA + r.onlyA + r.onlyB + r.onlyC + r.none,
    50,
  );
  // 双口径公式核对：|A∪B∪C| = |A|+|B|+|C| - (恰好两项) - 2|A∩B∩C|
  assert.strictEqual(24 + 22 + 18 - 13 - 2 * 3, 45);

  // (3) 容斥反例：AB=15, BC=11, 其余不变 → 总公式给出 35 <= 50，但 onlyB = -1 < 0 无解！
  const bad = solve8(50, 24, 22, 18, 15, 11, 6, 3);
  assert.strictEqual(bad.union, 35);
  assert.ok(bad.union <= 50 && bad.none === 15);
  assert.strictEqual(bad.onlyB, -1, '仅 B 区为 -1，证明单靠总公式无法保证分布合法');
});

/* ---------------- 7. 例 6 & 开放追问：新定义差集/对称差全 8 原子区穷举 ---------------- */
check('例 6 与开放追问：差集/对称差布尔原子区全穷举', () => {
  // 对 (a,b,c) ∈ {0,1}^3 的 8 个原子区逐一验证集合恒等式与充要条件
  const diff = (x, y) => x && !y;
  const sym = (x, y) => Boolean(x) !== Boolean(y);

  // (1) (A-B)∪B = A：对每个原子区，两侧相等 ⇔ !( !a && b )，即 B-A = ∅ ⇔ B⊆A
  for (const a of [false, true]) {
    for (const b of [false, true]) {
      const lhs = diff(a, b) || b;
      const rhs = a;
      assert.strictEqual(lhs === rhs, !(b && !a), '例 6(1) 原子区等价性');
    }
  }
  // 极小反例验证：A={1}, B={2}
  assert.strictEqual(diff(false, true) || true, true); // 元素 2 在左不在右

  // (2) (A-B)-C = A-(B-C)：两侧相等 ⇔ !(a && c)，即 A∩C = ∅
  for (const a of [false, true]) {
    for (const b of [false, true]) {
      for (const c of [false, true]) {
        const lhs = diff(diff(a, b), c);
        const rhs = diff(a, diff(b, c));
        assert.strictEqual(lhs === rhs, !(a && c), `例 6(2) a=${a},b=${b},c=${c}`);
      }
    }
  }

  // (3) 对称差结合律与开放追问：A-(B∪C) = (A-B)∩(A-C)，A△(A△B) = B，A△B=∅ ⇔ A=B
  for (const a of [false, true]) {
    for (const b of [false, true]) {
      for (const c of [false, true]) {
        assert.strictEqual(sym(sym(a, b), c), sym(a, sym(b, c)), '对称差结合律');
        assert.strictEqual(diff(a, b || c), diff(a, b) && diff(a, c), 'A-(B∪C)=(A-B)∩(A-C)');
        assert.strictEqual(sym(a, sym(a, b)), b, 'A△(A△B)=B');
        assert.strictEqual(!sym(a, b), a === b, 'A△B=∅ ⇔ A=B');
      }
    }
  }
});

/* ---------------- 8. S1–S4 自测复算 ---------------- */
check('S1–S4 自测全检', () => {
  // S1: A={x|x^2-3x-4<=0}=[-1,4], B={y|y=x^2+1}=[1,+∞) → A∩B=[1,4], 整数集 {1,2,3,4} 真子集 15
  const s1A = (x) => x * x - 3 * x - 4 <= 0;
  const s1B = (y) => y >= 1;
  assertSamePredicate((x) => s1A(x) && s1B(x), (x) => x >= 1 && x <= 4, TEST_PTS, 'S1 A∩B');
  const s1Z = [-2, -1, 0, 1, 2, 3, 4, 5].filter((n) => s1A(n) && s1B(n));
  assert.deepStrictEqual(s1Z, [1, 2, 3, 4]);
  assert.strictEqual(2 ** s1Z.length - 1, 15);

  // S2: ab>0 vs a+b>0 既不充分也不必要；∃x∈R, x^2+2x+3<=0 为假，否定为真
  assert.strictEqual((-1) * (-1) > 0 && -1 + (-1) <= 0, true);
  assert.strictEqual(3 + (-1) > 0 && 3 * (-1) <= 0, true);
  for (const x of TEST_PTS) assert.ok(x * x + 2 * x + 3 >= 2);

  // S3: A=[-1,5), B=(a-1, 2a+1), B⊆A ⇔ a∈(-∞,-2]∪[0,2]
  const s3Sub = (a) => {
    const L = a - 1, R = 2 * a + 1;
    if (L >= R) return true;
    return L >= -1 && R <= 5;
  };
  const s3Formula = (a) => a <= -2 || (a >= 0 && a <= 2);
  for (const a of [-3, -2 - 1e-6, -2, -2 + 1e-6, -1, -1e-6, 0, 1, 2, 2 + 1e-6, 3]) {
    assert.strictEqual(s3Sub(a), s3Formula(a), `S3 a=${a}`);
  }

  // S4: ∀x∈R, |x+1| + m|x-2| >= 3 ⇔ m >= 1
  const h = (m, x) => Math.abs(x + 1) + m * Math.abs(x - 2);
  for (const m of [1, 1.5, 3]) {
    for (let x = -40; x <= 40; x += 0.25) assert.ok(h(m, x) >= 3 - 1e-9);
  }
  assert.ok(h(0.8, -1) < 3);
  assert.ok(h(-2, 20) < 3);
});

console.log(`M-01 复算全部通过（${groups} 组断言）。`);
