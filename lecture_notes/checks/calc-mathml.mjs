// math-ml 引擎回归：正例必须编译通过，反例必须抛 TexError。
// 被 verify.mjs 的复算聚合自动执行，防公式引擎回归。
import assert from 'node:assert/strict';
import { texInline, texToMathml, TexError } from '../scripts/math-ml.mjs';

const ok = [
  // M-05 覆盖的类别
  'f(x) = |x-1|',
  '\\frac{a}{b}',
  '\\sqrt{2}',
  'a_{n+1}',
  '\\log_2 8',
  '[c, +\\infty)',
  // M-06 新增：区间方括号与 \left[\right]
  '[0,\\ 3]',
  '\\left[ -1, 3 \\right]',
  '\\xi \\in \\left( \\frac{1}{2}, 1 \\right)',
  '\\lim_{\\Delta x \\to 0} \\frac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}',
  "(x^n)' = nx^{n-1}",
  "f'(x) = 3(x-1)(x+1)",
  "f''(x) = e^x + \\frac{3}{x^2} > 0",
  '\\xi e^{\\xi} = 2',
  'x^3 - 3x + c = (x-1)^2(x+2)',
  '-2 < c < 2,\\ c = \\pm 2,\\ |c| > 2',
  'b^2 - 3ac > 0,\\ x_0 = -\\frac{b}{3a}',
  'e^{\\xi} = \\frac{2}{\\xi},\\ \\ln \\xi = \\ln 2 - \\xi',
  'x \\to +\\infty',
  'a \\ge 0,\\ a \\ne 0,\\ a \\cdot b',
  '\\tan\\varphi = \\frac{|f|}{N}',
  'f(0) = 0,\\ f(1) = 5,\\ f(2) = 4,\\ f(3) = 9',
  'x^3 - 12x + 5',
  // 2026-12-05 补齐：反三角、否定关系、竖线族、\bar、\square
  'y = \\arcsin x + \\arccos x + \\arctan x',
  '\\theta = \\arctan\\dfrac{\\sqrt{3}}{3}',
  'A \\not\\subset B',
  'A \\nsubseteq B,\\ A \\nsupseteq B',
  'A \\subset B,\\ A \\supseteq B \\supset C',
  '\\{x \\mid x > 0,\\ x \\in \\mathbb{R}\\}',
  'C_{U}A = \\{x \\mid x \\not\\in A\\}',
  '\\bar{a} + \\bar{b} = \\overline{AB}',
  '\\square ABCD 的边长为 2',
  'a \\nmid b,\\ a \\mid b',
];

const bad = [
  '',                    // 空串
  '\\frac{1}',           // 缺第二个参数
  '\\sqrt{',             // 未闭合
  'a_{n+',               // 未闭合下标
  '\\left( 1 + 2',       // \left 缺 \right
  '\\right)',            // \right 无配对
  '\\left&x\\right)',    // \left 后不是定界符
  '\\not',               // \not 后无符号
  '\\not\\alpha',         // \not 后不是可否定关系符
];

for (const t of ok) {
  texInline(t);
}
for (const t of bad) {
  assert.throws(() => texInline(t), TexError, `应拒绝：${JSON.stringify(t)}`);
}

/* ---- 函数名细空格回归（2026-12-05）：mg\sin\theta 不得粘连成 mgsinθ ---- */
const THIN = '<mspace width="0.167em"/>';
const spaced = [
  ['mg\\sin\\theta', `<mi>g</mi>${THIN}<mi mathvariant="normal">sin</mi>${THIN}<mi>θ</mi>`],
  ['2\\sin x', `<mn>2</mn>${THIN}<mi mathvariant="normal">sin</mi>${THIN}<mi>x</mi>`],
  ['\\ln x', `<mi mathvariant="normal">ln</mi>${THIN}<mi>x</mi>`],
  ['\\sin^2 x', `<msup><mi mathvariant="normal">sin</mi><mn>2</mn></msup>${THIN}<mi>x</mi>`],
  ['\\log_2 8', `<msub><mi mathvariant="normal">log</mi><mn>2</mn></msub>${THIN}<mn>8</mn>`],
];
for (const [src, want] of spaced) {
  assert.ok(texToMathml(src).includes(want), `函数名前/参数前应补细空格：${src} → ${texToMathml(src)}`);
}
const noSpace = [
  ['\\sin(x)', '括号参数不补空格'],
  ['\\sin\\ x', '已写显式空格 \\ 时不重复补'],
];
for (const [src, why] of noSpace) {
  assert.ok(!texToMathml(src).includes(THIN), `${why}：${src} → ${texToMathml(src)}`);
}
// 开括号之后紧跟函数名时不补前置空格（此处仅参数前补，故只查前缀）
assert.ok(
  texToMathml('(\\sin x)').startsWith('<mo>(</mo><mi mathvariant="normal">sin</mi>'),
  `开括号后的函数名不补前置空格：(\\sin x) → ${texToMathml('(\\sin x)')}`,
);
/* ---- 2026-12-05 补齐符号的精确输出回归：反三角补细空格、\not 走预组合字符、
        \mid 是关系符、\bar 是短重音而非长横线 ---- */
const newSymbols = [
  ['\\arcsin x', `<mi mathvariant="normal">arcsin</mi>${THIN}<mi>x</mi>`],
  ['\\arccos\\dfrac{1}{2}', `<mi mathvariant="normal">arccos</mi>${THIN}<mfrac>`],
  ['\\arctan(x)', '<mi mathvariant="normal">arctan</mi><mo>(</mo>'],
  ['A\\not\\subset B', '<mo>⊄</mo>'],
  ['A\\nsubseteq B', '<mo>⊈</mo>'],
  ['A\\supset B', '<mo>⊃</mo>'],
  ['A\\supseteq B', '<mo>⊇</mo>'],
  ['\\{x\\mid x>0\\}', '<mo>∣</mo>'],
  ['x\\nmid y', '<mo>∤</mo>'],
  ['\\square ABCD', '<mo>□</mo>'],
  ['\\bar{x}', '<mo stretchy="false">¯</mo>'],
  ['\\overline{AB}', '<mo stretchy="true">‾</mo>'],
  ['m \\ll M', '<mo>≪</mo>'],
  ['R_V \\gg R_x', '<mo>≫</mo>'],
  ['P \\subsetneq Q', '<mo>⊊</mo>'],
  ['A \\setminus B', '<mo>∖</mo>'],
  ['\\complement_U A', '<mo>∁</mo>'],
  ['q \\nRightarrow p', '<mo>⇏</mo>'],
  ['\\forall \\leftrightarrow \\exists', '<mo>↔</mo>'],
  ['a \\implies b', '<mo>⟹</mo>'],
];
for (const [src, want] of newSymbols) {
  const got = texToMathml(src);
  assert.ok(got.includes(want), `符号输出不符：${src} → ${got}`);
}
/* 绝对值与长度：只允许按括住的内容伸缩，上下标附在整组定界式上。 */
const startBar = '<mo form="prefix" fence="true" stretchy="true" symmetric="true">|</mo>';
const endBar = '<mo form="postfix" fence="true" stretchy="true" symmetric="true">|</mo>';
const abs = (inner) => '<mrow>' + startBar + inner + endBar + '</mrow>';
const x = '<mi>x</mi>', y = '<mi>y</mi>';
assert.equal(texToMathml('|x|=\\frac{1}{2}'), abs(x) + '<mo>=</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mn>2</mn></mrow></mfrac>');
assert.equal(texToMathml('|x||y|'), abs(x) + abs(y));
assert.equal(texToMathml('|x+|y||'), abs(x + '<mo>+</mo>' + abs(y)));
assert.equal(texToMathml('|x|^2'), '<msup>' + abs(x) + '<mn>2</mn></msup>');
assert.equal(texToMathml('\\frac{|x|}{|y|}'), '<mfrac><mrow>' + abs(x) + '</mrow><mrow>' + abs(y) + '</mrow></mfrac>');
assert.equal(texToMathml('\\left|x\\right|'), abs(x));
assert.equal(texToMathml('\\lvert x\\rvert'), abs(x));
assert.ok(texToMathml('\\|\\overrightarrow{OA}\\|').includes('<mover accent="true">'));
assert.equal(texToMathml('|\\cos\\langle x,y\\rangle|'), abs('<mi mathvariant="normal">cos</mi>' + THIN + '<mo>⟨</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo>⟩</mo>'));
assert.throws(() => texToMathml('|x+1'), TexError);
console.log(`calc-mathml：${ok.length} 正例 + ${bad.length} 反例 + ${spaced.length + noSpace.length + 1} 细空格用例 + ${newSymbols.length} 符号用例 + 10 定界与向量用例 全部通过`);
