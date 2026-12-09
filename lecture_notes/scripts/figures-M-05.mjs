/**
 * M-05 配图生成（本轮新增图 3）：嵌套方程 f(f(x)) = k 的两层水平线。
 *  - 左面板：作 y = 0，与 f 的交点即外层解 t = −2 与 t = √2
 *  - 右面板：作 y = −2 与 y = √2，各交 2 点，合计 4 个根
 * f(x) = x+2 (x<0)；f(x) = x²−2 (x≥0)。所有交点坐标由求根公式算出后与图像断言核对。
 * 运行：node lecture_notes/scripts/figures-M-05.mjs
 */
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import {
  PALETTE, figStyle, mapper, axes, plot, text, dot, svgDoc, writeSvg,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '..', 'assets', 'math');
const near = (a, b, eps, tag) => assert.ok(Math.abs(a - b) <= eps, `${tag}: |${a} − ${b}| > ${eps}`);
const S2 = Math.sqrt(2);

/* 分段函数（与正文例 6 同一组式子） */
const f = (x) => (x < 0 ? x + 2 : x * x - 2);

/* 用求根公式算出内层四根，再逐个代回断言 */
const tOuter = [-2, S2];
const rootsOf = (t) => {
  const r = [];
  // 左支 x+2 = t ⟹ x = t−2，须 < 0
  const xl = t - 2;
  if (xl < 0) r.push({ x: xl, branch: 'L' });
  // 右支 x²−2 = t ⟹ x = ±√(t+2)，须 ≥ 0
  if (t + 2 >= 0) {
    const xr = Math.sqrt(t + 2);
    if (xr >= 0) r.push({ x: xr, branch: 'R' });
    const xn = -Math.sqrt(t + 2);
    if (xn > 0) r.push({ x: xn, branch: 'R' });      // 负根取严格 >0，避免 −0 与 +0 重复计
  }
  return r;
};
const inner = tOuter.map((t) => rootsOf(t));
const total = inner.reduce((s, r) => s + r.length, 0);
assert.equal(total, 4, '图 3：内层共 4 个根');
for (const t of tOuter) for (const r of rootsOf(t)) near(f(r.x), t, 1e-12, '图 3：根代回 f(x) = t');
// 外层：f(t) = 0
for (const t of tOuter) near(f(t), 0, 1e-12, '图 3：外层解代回 f(t) = 0');
// 已知根的直接核对
near(f(-4), -2, 1e-12, '图 3：x = −4');
near(f(0), -2, 1e-12, '图 3：x = 0');
near(f(S2 - 2), S2, 1e-12, '图 3：x = √2 − 2');
near(f(Math.sqrt(2 + S2)), S2, 1e-12, '图 3：x = √(2+√2)');

const curve = (m) => [
  plot(m, f, { x0: -5, x1: -1e-6, n: 2 }),
  plot(m, f, { x0: 0, x1: 3.5, n: 300 }),
  dot(m, 0, 2, { open: true }),
  dot(m, 0, -2, {}),
].join('\n');

const PW = 320, PH = 340, pad = { left: 46, right: 18, top: 42, bottom: 38 };
const mk = (xMax) => mapper({ xMin: -5, xMax, yMin: -3.4, yMax: 4, width: PW, height: PH, pad });

/* ---------------- 左面板：外层 y = 0 ---------------- */
let left;
{
  const m = mk(3.4);
  const y0 = 0;
  left = `<g>
${axes(m, { xStep: 1, yStep: 2, xLabel: 't', yLabel: 'f(t)' })}
<line x1="${m.x(-5).toFixed(2)}" y1="${m.y(y0).toFixed(2)}" x2="${m.x(3.4).toFixed(2)}" y2="${m.y(y0).toFixed(2)}" stroke="${PALETTE.warn}" stroke-width="1.6" stroke-dasharray="5 3"/>
${curve(m)}
${dot(m, tOuter[0], 0, { color: 'warn' })}
${dot(m, tOuter[1], 0, { color: 'warn' })}
${text(m, tOuter[0], 0, 't = −2', { size: 12, color: 'warn', dx: -5, dy: -8, anchor: 'end' })}
${text(m, tOuter[1], 0, 't = √2', { size: 12, color: 'warn', dx: -16, dy: -8, anchor: 'end' })}
${text(m, -4.9, 3.55, '外层：f(t) = 0（y = 0）', { size: 12, color: 'warn' })}
${text(m, -4.85, 1.25, '2 个交点 → 2 个 t', { size: 12, color: 'ink3' })}
</g>`;
}

/* ---------------- 右面板：内层 y = −2 与 y = √2 ---------------- */
let right;
{
  const m = mk(3.4);
  const lines = [['−2', -2], ['√2', S2]];
  const band = (yv) => `<line x1="${m.x(-5).toFixed(2)}" y1="${m.y(yv).toFixed(2)}" x2="${m.x(3.4).toFixed(2)}" y2="${m.y(yv).toFixed(2)}" stroke="${PALETTE.brand}" stroke-width="1.4" stroke-dasharray="5 3"/>`;
  const dots = [];
  const labels = [];
  for (const [lab, yv] of lines) {
    const rs = rootsOf(yv);
    assert.equal(rs.length, 2, `图 3：y = ${lab} 应恰交 2 点`);
    band(yv);
    for (const r of rs) dots.push(dot(m, r.x, yv, { color: 'brand' }));
    labels.push(`${lab} → ${rs.length} 点`);
  }
  right = `<g transform="translate(${PW},0)">
${axes(m, { xStep: 1, yStep: 2, xLabel: 'x', yLabel: 'f(x)' })}
${lines.map(([, yv]) => band(yv)).join('\n')}
${curve(m)}
${dots.join('\n')}
${text(m, -4.9, 3.55, '内层：f(x) = −2 与 f(x) = √2', { size: 12, color: 'brand' })}
${text(m, -4.85, 2.9, '各 2 点 → 共 4 个根', { size: 12, color: 'ink3' })}
${text(m, 3.3, -2, 'y = −2', { size: 11.5, color: 'brand', dy: -6, anchor: 'end' })}
${text(m, 3.3, S2, 'y = √2', { size: 11.5, color: 'brand', dy: -6, anchor: 'end' })}
</g>`;
}

const W = PW * 2, H = PH;
const title = (x, s) => `<text class="fig-label" x="${x}" y="26" fill="${PALETTE.ink}" font-size="13.5" font-weight="600">${s}</text>`;
const body = [
  `<rect x="0" y="0" width="${W}" height="${H}" fill="${PALETTE.ivory}"/>`,
  left,
  right,
  `<line x1="${PW}" y1="16" x2="${PW}" y2="${H - 12}" stroke="${PALETTE.ruleStrong}" stroke-width="1"/>`,
  title(14, '（左）外层：f(t) = 0 给出两个 t'),
  title(PW + 14, '（右）内层：每个 t 再截一次'),
  `<text class="fig-label" x="14" y="${H - 6}" fill="${PALETTE.ink4}" font-size="11.5">同一条曲线，换一组水平线就换一层计数；左 2 个 t × 各 2 个 x = 4 个根（x = −4、0、√2−2、√(2+√2)）</text>`,
].join('\n');

writeSvg(resolve(out, 'seg-nested.svg'), svgDoc({
  slug: 'seg-nested',
  width: W,
  height: H,
  body,
  style: figStyle('seg-nested'),
  ariaLabel: '嵌套方程的图解法：左面板作 y=0 得外层两个 t，右面板作 y=−2 与 y=√2 各交两点，共四个根',
}));
console.log(`  ✓ seg-nested.svg（${W}×${H}）：外层 2 个 t，内层各 2 点，合计 ${total} 个根`);
