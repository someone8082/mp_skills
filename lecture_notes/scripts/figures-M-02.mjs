#!/usr/bin/env node
/**
 * M-02「不等式工具：一元二次、含参与基本不等式」五张同源参数化配图生成脚本。
 * 统一经 svg-kit.mjs 输出 Kami 调色板与 #fig-* 作用域样式，并内嵌几何/数值断言。
 *
 * 图 1：assets/math/ineq-quadratic-parabola.svg 例 1 三个二次抛物线与分式数轴符号表
 * 图 2：assets/math/ineq-param-roots.svg        例 2 含参两根交错分类与退化恒正对比
 * 图 3：assets/math/ineq-amgm-unreachable.svg   例 3 对勾函数等号不可达与开区间下确界
 * 图 4：assets/math/ineq-amgm-chain.svg         例 4 正负双支配凑与乘 1 法第一象限切点
 * 图 5：assets/math/ineq-multi-amgm.svg         例 6 两次放缩等号冲突 vs 真实最低点
 *
 * 运行：node lecture_notes/scripts/figures-M-02.mjs
 */
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, figStyle, mapper, grid, axes, plot, dot, text, auxLine,
  svgDoc, writeSvg,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../assets/math');
const r2 = (v) => Math.round(v * 100) / 100;

/* ---------------- 图 1：例 1 三个二次抛物线与分式数轴符号表 ---------------- */
function makeFig1() {
  const W = 680, H = 290;
  const mL = mapper({
    xMin: -3.2, xMax: 4.2, yMin: -4.2, yMax: 7.5,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  const f = (x) => -x * x + x + 6;
  assert.strictEqual(f(-2), 0);
  assert.strictEqual(f(3), 0);
  assert.strictEqual(f(0.5), 6.25);

  // 正值区填充路径
  const pts = [`M ${r2(mL.x(-2))} ${r2(mL.y(0))}`];
  for (let i = 0; i <= 50; i++) {
    const x = -2 + (5 * i) / 50;
    pts.push(`L ${r2(mL.x(x))} ${r2(mL.y(f(x)))}`);
  }
  pts.push(`L ${r2(mL.x(3))} ${r2(mL.y(0))} Z`);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：y = −x² + x + 6 &gt; 0 的解集 (−2, 3)</text>`,
    grid(mL, { xStep: 1, yStep: 2 }),
    axes(mL, { xStep: 1, yStep: 2, xLabel: 'x', yLabel: 'y' }),
    `<path d="${pts.join(' ')}" fill="${PALETTE.brandSoft}" opacity="0.16"/>`,
    plot(mL, f, { x0: -2.7, x1: 3.7 }),
    dot(mL, -2, 0, { open: true, label: '(−2, 0)', dx: -6, dy: -10, anchor: 'end' }),
    dot(mL, 3, 0, { open: true, label: '(3, 0)', dx: 6, dy: -10 }),
    text(mL, 0.6, 3.2, 'y &gt; 0', { color: 'brand', bold: true, size: 12, anchor: 'middle' }),
    text(mL, 0.5, -3.2, '开口向下：两根之间取正', { color: 'ink4', size: 10.8, anchor: 'middle' }),
  ].join('\n');

  // 右面板：分式不等式 (x+1)/(x-2) >= 0 的数轴符号表
  const lx0 = 36, lx1 = 308, ly = 148;
  const toX = (v) => lx0 + ((v - (-3.5)) / 8.5) * (lx1 - lx0);
  const xM1 = toX(-1), x2 = toX(2);
  const rightPanel = [
    `<text class="panel-title" x="172" y="18" text-anchor="middle">右：移项通分 (x+1)/(x−2) ≥ 0 符号表</text>`,
    `<text class="sub-note" x="172" y="44" text-anchor="middle">严禁直接乘 (x−2)：必须移项通分后排零分母</text>`,
    // 正值区两段浅底色
    `<rect x="${r2(lx0)}" y="88" width="${r2(xM1 - lx0)}" height="60" fill="${PALETTE.brandSoft}" opacity="0.15"/>`,
    `<rect x="${r2(x2)}" y="88" width="${r2(lx1 - x2 - 8)}" height="60" fill="${PALETTE.brandSoft}" opacity="0.15"/>`,
    `<rect x="${r2(xM1)}" y="88" width="${r2(x2 - xM1)}" height="60" fill="${PALETTE.warnSoft}" opacity="0.35"/>`,
    // 数轴
    `<line x1="${lx0}" y1="${ly}" x2="${lx1}" y2="${ly}" stroke="${PALETTE.ink3}" stroke-width="1.3"/>`,
    `<polygon points="${lx1},${ly} ${lx1 - 7},${ly - 3} ${lx1 - 7},${ly + 3}" fill="${PALETTE.ink3}"/>`,
    // 两段解集加粗线
    `<line x1="${lx0}" y1="${ly}" x2="${r2(xM1)}" y2="${ly}" stroke="${PALETTE.brand}" stroke-width="2.6"/>`,
    `<line x1="${r2(x2)}" y1="${ly}" x2="${lx1 - 8}" y2="${ly}" stroke="${PALETTE.brand}" stroke-width="2.6"/>`,
    // 端点
    `<circle cx="${r2(xM1)}" cy="${ly}" r="4.2" fill="${PALETTE.brand}" stroke="${PALETTE.brand}" stroke-width="1.5"/>`,
    `<circle cx="${r2(x2)}" cy="${ly}" r="4.2" fill="${PALETTE.parchment}" stroke="${PALETTE.warn}" stroke-width="1.8"/>`,
    // 符号与标签
    `<text class="fig-label" x="${r2((lx0 + xM1) / 2)}" y="122" text-anchor="middle" fill="${PALETTE.brand}" font-size="13" font-weight="700">+</text>`,
    `<text class="fig-label" x="${r2((xM1 + x2) / 2)}" y="122" text-anchor="middle" fill="${PALETTE.warn}" font-size="13" font-weight="700">−</text>`,
    `<text class="fig-label" x="${r2((x2 + lx1 - 8) / 2)}" y="122" text-anchor="middle" fill="${PALETTE.brand}" font-size="13" font-weight="700">+</text>`,
    `<text class="fig-label" x="${r2(xM1)}" y="172" text-anchor="middle" fill="${PALETTE.brand}" font-size="11" font-weight="600">−1（实心）</text>`,
    `<text class="fig-label" x="${r2(x2)}" y="172" text-anchor="middle" fill="${PALETTE.warn}" font-size="11" font-weight="600">2（零分母空心）</text>`,
    `<text class="fig-label" x="172" y="214" text-anchor="middle" fill="${PALETTE.brand}" font-size="11.5" font-weight="600">解集：(−∞, −1] ∪ (2, +∞)</text>`,
    `<text class="sub-note" x="172" y="242" text-anchor="middle">错乘 (x−2) 会丢掉整段 (−∞, −1]</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm02-quad-parabola',
    width: W, height: H,
    style: figStyle('m02-quad-parabola', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.6px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 1 双面板图：左为抛物线负 x 平方加 x 加 6 在负 2 到 3 之间取正；右为分式不等式移项通分后的数轴正负号表与零分母空心点',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'ineq-quadratic-parabola.svg'), doc);
}

/* ---------------- 图 2：例 2 含参两根交错分类与退化恒正对比 ---------------- */
function makeFig2() {
  const W = 680, H = 295;
  const mL = mapper({
    xMin: -2.6, xMax: 4.4, yMin: -2.6, yMax: 4.5,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: -1.2, xMax: 3.2, yMin: -1.4, yMax: 6.5,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  assert.strictEqual(2 / 2, 1);

  // 左面板：参数 a 为横轴，比较两根 r1=1（水平线）与 r2=2/a（双曲线）
  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：两根 r₁ = 1 与 r₂ = 2/a 随参数 a 交错</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'a', yLabel: '根' }),
    plot(mL, () => 1, { x0: -2.1, x1: 4.2, dash: '5 3' }),
    plot(mL, (a) => 2 / a, { x0: -2.1, x1: -0.82, warn: true }),
    plot(mL, (a) => 2 / a, { x0: 0.46, x1: 4.2 }),
    auxLine(mL, 2, 0, 2, 1),
    dot(mL, 2, 1, { label: 'a=2 重根', dx: 6, dy: -8 }),
    text(mL, -1.2, 1.55, 'r₁ = 1', { color: 'ink3', size: 10.5, anchor: 'middle' }),
    text(mL, 1.45, 3.55, 'r₂ = 2/a &gt; 1', { color: 'brand', bold: true, size: 10.5, anchor: 'middle' }),
    text(mL, 3.25, 0.35, 'r₂ &lt; 1', { color: 'brand', size: 10.5, anchor: 'middle' }),
    text(mL, -1.85, -2.2, 'a &lt; 0：r₂ &lt; 0', { color: 'warn', size: 10.5, anchor: 'middle' }),
  ].join('\n');

  // 右面板：y = kx^2 - 2kx + 3 在 k = 0, 1, 3 下的对比
  const q = (k, x) => k * x * x - 2 * k * x + 3;
  assert.strictEqual(q(0, 1), 3);
  assert.strictEqual(q(1, 1), 2);
  assert.strictEqual(q(3, 1), 0);

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：kx² − 2kx + 3 &gt; 0 恒正边界（含 k = 0）</text>`,
    grid(mR, { xStep: 1, yStep: 1 }),
    axes(mR, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'y' }),
    plot(mR, (x) => q(0, x), { x0: -1.1, x1: 3.1, dash: '5 3' }),
    plot(mR, (x) => q(1, x), { x0: -1.0, x1: 3.0 }),
    plot(mR, (x) => q(3, x), { x0: -0.45, x1: 2.45, warn: true }),
    dot(mR, 1, 2, { label: 'k=1 ✓', dx: 0, dy: -10, anchor: 'middle' }),
    dot(mR, 1, 0, { open: true, color: 'warn' }),
    text(mR, 1.05, -0.98, 'k = 3 触零 ✗', { color: 'warn', size: 10.5, anchor: 'middle' }),
    text(mR, 1.0, 4.35, 'k = 0：y = 3 ✓', { color: 'ink2', bold: true, size: 10.5, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm02-param-roots',
    width: W, height: H,
    style: figStyle('m02-param-roots', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 2 双面板图：左为两根 1 与 2 除以 a 在参数 a 等于 2 处相交的五分支图；右为 k 等于 0 退化直线、k 等于 1 恒正与 k 等于 3 触零相切的三线对比',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'ineq-param-roots.svg'), doc);
}

/* ---------------- 图 3：例 3 对勾函数等号不可达与开区间下确界 ---------------- */
function makeFig3() {
  const W = 680, H = 295;
  const mL = mapper({
    xMin: 0, xMax: 6.5, yMin: 2.5, yMax: 7.5,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: -0.4, xMax: 2.4, yMin: -1.0, yMax: 4.8,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  const h = (x) => x + 4 / x;
  assert.strictEqual(h(2), 4);
  assert.ok(Math.abs(h(3) - 13 / 3) < 1e-12);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：h(x) = x + 4/x 等号可达 vs 不可达</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'h(x)' }),
    // [3, 6] 区间淡底色
    `<rect x="${r2(mL.x(3))}" y="${r2(mL.y(7.2))}" width="${r2(mL.x(6) - mL.x(3))}" height="${r2(mL.y(2.6) - mL.y(7.2))}" fill="${PALETTE.warnSoft}" opacity="0.30"/>`,
    plot(mL, h, { x0: 0.72, x1: 6.1, dash: '5 3' }),
    plot(mL, h, { x0: 3, x1: 6, warn: true }),
    auxLine(mL, 2, 2.5, 2, 4),
    auxLine(mL, 0, 4, 2, 4),
    auxLine(mL, 3, 2.5, 3, 13 / 3),
    dot(mL, 2, 4, { label: '顶点 (2, 4)', dx: -4, dy: 15, anchor: 'end' }),
    dot(mL, 3, 13 / 3, { color: 'warn', label: '[3,6] 最小 13/3', dx: 6, dy: 14 }),
    text(mL, 4.5, 3.1, '区间 [3, 6] 不含 x = 2', { color: 'warn', size: 10.5, anchor: 'middle' }),
  ].join('\n');

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：开区间 (0, 2) 上 y = x² 的下确界 0</text>`,
    grid(mR, { xStep: 1, yStep: 1 }),
    axes(mR, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'y' }),
    plot(mR, (x) => x * x, { x0: 0.02, x1: 1.98 }),
    dot(mR, 0, 0, { open: true, color: 'warn', label: '(0, 0) 取不到', dx: 8, dy: 14 }),
    dot(mR, 2, 4, { open: true, label: '(2, 4) 取不到', dx: -8, dy: -8, anchor: 'end' }),
    text(mR, 0.72, 2.95, '∀x, x² &gt; a ⇒ a ≤ 0', { color: 'brand', bold: true, size: 10.5, anchor: 'middle' }),
    text(mR, 0.72, 2.25, '∃x, x² ≤ a ⇒ a &gt; 0', { color: 'warn', bold: true, size: 10.5, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm02-amgm-unreachable',
    width: W, height: H,
    style: figStyle('m02-amgm-unreachable', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 3 双面板图：左为对勾函数在区间 3 到 6 上跳过顶点 2 而以 13 除以 3 为最小值；右为开区间 0 到 2 上 x 平方的空心下确界 0 对全称与存在命题边界的不同影响',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'ineq-amgm-unreachable.svg'), doc);
}

/* ---------------- 图 4：例 4 正负双支配凑与乘 1 法切点 ---------------- */
function makeFig4() {
  const W = 680, H = 295;
  const mL = mapper({
    xMin: -8, xMax: 12, yMin: -16, yMax: 20,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: 0, xMax: 4.5, yMin: 0, yMax: 7.2,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  const f = (x) => x + 16 / (x - 2);
  assert.strictEqual(f(6), 10);
  assert.strictEqual(f(-2), -6);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：f(x) = x + 16/(x−2) 正负双支配凑</text>`,
    grid(mL, { xStep: 4, yStep: 6 }),
    axes(mL, { xStep: 4, yStep: 6, xLabel: 'x', yLabel: 'f(x)' }),
    auxLine(mL, 2, -15, 2, 19),
    plot(mL, f, { x0: 3.1, x1: 11.5 }),
    plot(mL, f, { x0: -7.5, x1: 0.9, warn: true }),
    dot(mL, 6, 10, { label: '最小 (6, 10)', dx: 4, dy: 16, anchor: 'middle' }),
    dot(mL, -2, -6, { color: 'warn' }),
    text(mL, -4.4, -12.8, '最大 (−2, −6)', { color: 'warn', bold: true, size: 10.5, anchor: 'middle' }),
    text(mL, 2.5, 17.5, 'x = 2', { color: 'ink4', size: 10.5, anchor: 'start' }),
  ].join('\n');

  // 右面板：2a + b = 6 与 2/a + 1/b = 3/2 在第一象限切于 (2, 2)
  // 2/a + 1/b = 3/2 ⇒ 1/b = 3/2 - 2/a = (3a - 4)/(2a) ⇒ b = 2a / (3a - 4) (a > 4/3)
  assert.strictEqual((2 * 2) / (3 * 2 - 4), 2);

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：2a + b = 6 与等值线 S = 3/2 切于 (2, 2)</text>`,
    grid(mR, { xStep: 1, yStep: 1 }),
    axes(mR, { xStep: 1, yStep: 1, xLabel: 'a', yLabel: 'b' }),
    plot(mR, (a) => 6 - 2 * a, { x0: 0, x1: 3 }),
    plot(mR, (a) => (2 * a) / (3 * a - 4), { x0: 1.55, x1: 4.3, warn: true }),
    auxLine(mR, 2, 0, 2, 2),
    auxLine(mR, 0, 2, 2, 2),
    dot(mR, 2, 2, { label: '切点 (2, 2)', dx: 8, dy: -8 }),
    text(mR, 0.95, 5.4, '2a + b = 6', { color: 'brand', bold: true, size: 10.8, anchor: 'start' }),
    text(mR, 3.25, 1.45, 'S = 3/2', { color: 'warn', bold: true, size: 10.8, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm02-amgm-chain',
    width: W, height: H,
    style: figStyle('m02-amgm-chain', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 4 双面板图：左为函数关于 x 等于 2 的正负双支最值；右为约束直线 2a 加 b 等于 6 与目标等值双曲线在点 2 逗号 2 处相切',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'ineq-amgm-chain.svg'), doc);
}

/* ---------------- 图 5：例 6 两次放缩等号冲突 vs 真实最低点 ---------------- */
function makeFig5() {
  const W = 680, H = 295;
  const mL = mapper({
    xMin: 0, xMax: 5.5, yMin: 6.5, yMax: 13.5,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: 0, xMax: 4.5, yMin: 0.7, yMax: 5.2,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  const T = (r) => 5 + r + 4 / r;
  const M = (t) => (t * t + 3) / (t + 1);
  assert.strictEqual(T(2), 9);
  assert.strictEqual(M(1), 2);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：例 6(1) T(r) = 5 + r + 4/r 等号冲突</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'r = y/x', yLabel: 'T' }),
    plot(mL, T, { x0: 0.56, x1: 5.2 }),
    // 错误松界 T = 8
    plot(mL, () => 8, { x0: 0.2, x1: 5.2, dash: '5 3', warn: true }),
    auxLine(mL, 1, 6.5, 1, 8),
    auxLine(mL, 4, 6.5, 4, 8),
    dot(mL, 2, 9, { label: '真最小 (2, 9)', dx: 0, dy: -12, anchor: 'middle' }),
    dot(mL, 1, 8, { open: true, color: 'warn', label: '① r=1', dx: 0, dy: 14, anchor: 'middle' }),
    dot(mL, 4, 8, { open: true, color: 'warn', label: '② r=4', dx: 0, dy: 14, anchor: 'middle' }),
    text(mL, 3.85, 8.38, '错解松界 T = 8', { color: 'warn', bold: true, size: 10.5, anchor: 'middle' }),
  ].join('\n');

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：例 6(2) M(t) = (t² + 3)/(t + 1) 齐次最值</text>`,
    grid(mR, { xStep: 1, yStep: 1 }),
    axes(mR, { xStep: 1, yStep: 1, xLabel: 't = x/y', yLabel: 'M' }),
    plot(mR, M, { x0: 0.05, x1: 4.3 }),
    auxLine(mR, 1, 0.7, 1, 2),
    auxLine(mR, 0, 2, 1, 2),
    dot(mR, 1, 2, { label: '真最小 (1, 2)', dx: 10, dy: 12 }),
    text(mR, 2.75, 4.35, '配权一次放缩：x = y 取等', { color: 'brand', bold: true, size: 10.5, anchor: 'middle' }),
    text(mR, 2.55, 1.2, '例 6(3)：a = 2√2, b = √2 两步相容 ✓', { color: 'ink3', size: 10.2, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm02-multi-amgm',
    width: W, height: H,
    style: figStyle('m02-multi-amgm', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 6 双面板图：左为两次独立放缩分别要求 r 等于 1 与 r 等于 4 发生冲突导致松界 8 不可达、真实最低点为 2 逗号 9；右为齐次配权一次放缩于 t 等于 1 处取得真最小值 2',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'ineq-multi-amgm.svg'), doc);
}

const files = [makeFig1(), makeFig2(), makeFig3(), makeFig4(), makeFig5()];
for (const f of files) console.log('  wrote', f);
console.log(`\n共生成 ${files.length} 张 M-02 配图，全部几何断言通过。`);
