// 表格切分回归（2026-12-05）：竖线在 $...$ / `...` / \| 内不得当列分隔符。
// 被 verify.mjs 的复算聚合自动执行。M-01 集合、M-02 绝对值、M-09 模长都要在表里写竖线。
import assert from 'node:assert/strict';
import { splitRow } from '../scripts/table-split.mjs';

const cases = [
  // [行, 期望列数, 期望的关键单元（可省略）, 说明]
  ['| a | b |', ['a', 'b'], '普通两列'],
  ['| 层次 | 学完能做到 | 检验方式 |', ['层次', '学完能做到', '检验方式'], '普通三列'],
  ['| $|AB|$ 的长度 | 定值 |', ['$|AB|$ 的长度', '定值'], '数学里的绝对值不切列'],
  ['| $\\{x \\mid x > 0\\}$ | 集合 |', ['$\\{x \\mid x > 0\\}$', '集合'], '集合描述符的 \\mid 不是列线'],
  ['| $\\dfrac{1}{|AF|} + \\dfrac{1}{|BF|}$ | 定值 |', ['$\\dfrac{1}{|AF|} + \\dfrac{1}{|BF|}$', '定值'], '分式里两个绝对值'],
  ['| `a|b` | 说明 |', ['`a|b`', '说明'], '行内代码里的竖线不切'],
  ['| A \\| B | 说明 |', ['A \\| B', '说明'], '转义 \\| 不切列'],
  ['| $a$ | $b$ | $c$ |', ['$a$', '$b$', '$c$'], '三个行内公式'],
  ['| 只有一列 |', ['只有一列'], '单列'],
  ['| $x=1$ 时 | 取等 | 见 §4.1 |', ['$x=1$ 时', '取等', '见 §4.1'], '单元内出现等号与编号'],
];

for (const [row, want, why] of cases) {
  const got = splitRow(row);
  assert.deepEqual(got, want, `${why}：${row} → ${JSON.stringify(got)}`);
}

// 保护性检查：带竖线的公式必须留在同一单元内（而不是被切成两半）
for (const row of ['| $|AB| = \\dfrac{2p}{\\sin^2\\theta}$ | 弦长 |', '| $\\left| \\vec{a} \\right|$ | 模长 |']) {
  const got = splitRow(row);
  assert.equal(got.length, 2, `含竖线的公式被切开了：${row} → ${JSON.stringify(got)}`);
  assert.ok(got[0].includes('|'), `首列丢了竖线：${row}`);
}
console.log(`calc-table：${cases.length + 2} 例切分规则全部通过`);
