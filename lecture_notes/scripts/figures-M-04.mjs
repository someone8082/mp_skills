#!/usr/bin/env node
/**
 * M-04「指数、对数、幂函数与比大小」五张同源参数化配图生成脚本。
 * 统一经 svg-kit.mjs 输出 Kami 调色板与 #fig-* 作用域样式，并内嵌几何/数值断言。
 *
 * 图 1：assets/math/power-profiles.svg          例 1 幂函数第一象限交叉与 x^(1/3) vs x^(-1) 全域对比
 * 图 2：assets/math/exp-log-symmetry.svg        例 2 同底指对关于 y=x 对称与对数复合禁区两支
 * 图 3：assets/math/compare-tiers-horizon.svg   例 3–4 比大小四级决策闸门与反函数交点镜像求和
 * 图 4：assets/math/construct-peak-ratio.svg    例 5 g(x)=ln(x)/x 峰与等高点、重复数字 t 残差排序
 * 图 5：assets/math/boundary-failure-iso.svg    例 6 1/(1-t) 越界翻号反例与 G(u)=u e^u 跨谷陷阱
 *
 * 运行：node lecture_notes/scripts/figures-M-04.mjs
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

/* ---------------- 图 1：幂函数第一象限交叉与全域单调对比 ---------------- */
function makeFig1() {
  const W = 680, H = 304;
  // 左面板：第一象限五条代表幂函数过 (1,1) 交叉
  const mL = mapper({
    xMin: 0, xMax: 2.6, yMin: 0, yMax: 2.6,
    width: 326, height: H,
    pad: { left: 42, right: 18, top: 36, bottom: 48 },
  });
  assert.strictEqual(1 ** 2, 1);
  assert.ok(0.5 ** 2 < 0.5 ** 1 && 0.5 ** 1 < 0.5 ** 0.5 && 0.5 ** 0.5 < 0.5 ** (-1 / 3) && 0.5 ** (-1 / 3) < 0.5 ** (-1));

  const left = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：第一象限五条幂函数过 (1, 1) 交叉</text>`,
    grid(mL, { xStep: 0.5, yStep: 0.5 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'y' }),
    // 参考虚线 x=1, y=1（避让刻度）
    auxLine(mL, 1, 0.14, 1, 2.52),
    auxLine(mL, 0.14, 1, 2.52, 1),
    // 五条曲线
    plot(mL, (x) => x * x, { x0: 0, x1: 1.6 }),
    plot(mL, (x) => x, { x0: 0, x1: 2.5 }),
    plot(mL, (x) => Math.sqrt(x), { x0: 0, x1: 2.55, dash: '5 3' }),
    plot(mL, (x) => x ** (-1 / 3), { x0: 0.08, x1: 2.55, warn: true, dash: '5 3' }),
    plot(mL, (x) => 1 / x, { x0: 0.4, x1: 2.55, warn: true }),
    dot(mL, 1, 1),
    auxLine(mL, 1.03, 0.94, 1.15, 0.68),
    text(mL, 1.16, 0.56, '(1, 1)', { color: 'brand', bold: true, size: 10, anchor: 'start' }),
    // 曲线标注（互相错开，避让 x 轴名）
    text(mL, 1.38, 2.42, 'y = x²', { color: 'brand', bold: true, size: 10.5, anchor: 'end' }),
    text(mL, 2.15, 2.38, 'y = x', { color: 'brand', bold: true, size: 10.5, anchor: 'middle' }),
    text(mL, 2.52, 1.76, 'y = x^(1/2)', { color: 'brand', bold: true, size: 10, anchor: 'end' }),
    text(mL, 2.52, 1.04, 'y = x^(−1/3)', { color: 'warn', bold: true, size: 10, anchor: 'end' }),
    text(mL, 2.52, 0.52, 'y = x^(−1)', { color: 'warn', bold: true, size: 10, anchor: 'end' }),
    `<text class="sub-note" x="${r2(mL.pad.left + mL.iw / 2)}" y="${H - 8}" text-anchor="middle">(0, 1) 指数越大越低；(1, +∞) 指数越大越高</text>`,
  ].join('\n');

  // 右面板：全域 x^(1/3) 奇增 vs x^(-1) 断在 x=0
  const mR = mapper({
    xMin: -3.1, xMax: 3.1, yMin: -2.6, yMax: 2.6,
    width: 334, height: H,
    pad: { left: 42, right: 16, top: 36, bottom: 48 },
  });
  const shiftR = 344;

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：全域单调 x^(1/3) vs 断支 x^(−1)</text>`,
    grid(mR, { xStep: 1, yStep: 1 }),
    axes(mR, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'y' }),
    // x^(1/3) 全域严格递增
    plot(mR, (x) => Math.cbrt(x), { x0: -3.0, x1: 3.0, samples: 160 }),
    // x^(-1) 左右两支
    plot(mR, (x) => 1 / x, { x0: -3.0, x1: -0.4, warn: true }),
    plot(mR, (x) => 1 / x, { x0: 0.4, x1: 3.0, warn: true }),
    // 跨零示意两点 (-0.5, -2) 与 (2, 0.5)
    dot(mR, -0.5, -2, { warn: true }),
    dot(mR, 2, 0.5, { warn: true }),
    text(mR, -1.75, -2.05, '(−0.5, −2)', { color: 'warn', size: 9.8, anchor: 'middle' }),
    text(mR, 2.0, 0.16, '(2, 0.5)', { color: 'warn', size: 9.8, anchor: 'middle' }),
    text(mR, 2.15, 1.85, 'y = x^(1/3) 全域增', { color: 'brand', bold: true, size: 10.2, anchor: 'middle' }),
    text(mR, -1.68, 1.28, 'y = x^(−1) 跨零不可套减', { color: 'warn', bold: true, size: 9.8, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mR.pad.left + mR.iw / 2)}" y="${H - 8}" text-anchor="middle">例 1(2)：−0.5 &lt; 2 但 −2 &lt; 0.5，负支恒小于正支</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm04-power',
    width: W, height: H,
    style: figStyle('m04-power', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 1 幂函数双面板图：左图展示五条代表幂函数在第一象限过点 1,1 交叉的上下次序；右图对比全域递增的立方根函数与在零点断开的反比例函数',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'power-profiles.svg'), doc);
}

/* ---------------- 图 2：同底指对对称与对数复合禁区两支 ---------------- */
function makeFig2() {
  const W = 680, H = 304;
  // 左面板：y=2^x 与 y=log_2 x 关于 y=x 对称 + 读底参考点
  const mL = mapper({
    xMin: -2.2, xMax: 4.3, yMin: -2.2, yMax: 4.3,
    width: 326, height: H,
    pad: { left: 42, right: 16, top: 36, bottom: 48 },
  });
  assert.strictEqual(2 ** 0, 1);
  assert.strictEqual(Math.log2(1), 0);

  const left = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：y = 2ˣ 与 y = log₂x 关于 y = x 对称</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'y' }),
    // y = x 对称轴（避让原点 0 刻度）
    auxLine(mL, -2.0, -2.0, -0.52, -0.52),
    auxLine(mL, 0.06, 0.06, 4.1, 4.1),
    // y = 2^x 与 y = log2 x
    plot(mL, (x) => 2 ** x, { x0: -2.1, x1: 2.08 }),
    plot(mL, (x) => Math.log2(x), { x0: 0.22, x1: 4.2, warn: true }),
    // 过定点与镜像读底点 (1,2) <-> (2,1)
    dot(mL, 0, 1),
    dot(mL, 1, 0, { warn: true }),
    dot(mL, 1, 2),
    dot(mL, 2, 1, { warn: true }),
    auxLine(mL, 1, 2, 2, 1),
    text(mL, -0.95, 1.35, '(0, 1)', { color: 'brand', size: 9.8, anchor: 'middle' }),
    text(mL, 1.56, -0.82, '(1, 0)', { color: 'warn', size: 9.8, anchor: 'middle' }),
    text(mL, 0.86, 3.35, 'y = 2ˣ', { color: 'brand', bold: true, size: 10.8, anchor: 'middle' }),
    text(mL, 3.25, 0.65, 'y = log₂x', { color: 'warn', bold: true, size: 10.8, anchor: 'middle' }),
    text(mL, 3.10, 3.92, 'y = x', { color: 'ink4', size: 10, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mL.pad.left + mL.iw / 2)}" y="${H - 8}" text-anchor="middle">互为反函数：(1, 2) 与 (2, 1) 镜像互换</text>`,
  ].join('\n');

  // 右面板：例 2(2) f(x) = log_{1/2}(x^2 - 4x + 3) 禁区 (1,3) 与两单调支
  const mR = mapper({
    xMin: -2.1, xMax: 6.1, yMin: -3.2, yMax: 3.2,
    width: 334, height: H,
    pad: { left: 42, right: 16, top: 36, bottom: 48 },
  });
  const shiftR = 344;
  const f = (x) => -Math.log2(x * x - 4 * x + 3);
  assert.ok(f(0) < f(0.5) && f(3.5) > f(4));

  const x1px = mR.x(1), x3px = mR.x(3);
  const yTopPx = mR.y(3.15), yBotPx = mR.y(-3.15);

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：例 2(2) log₁/₂(x² − 4x + 3) 两支</text>`,
    grid(mR, { xStep: 1, yStep: 1 }),
    // 禁区阴影 [1, 3]
    `<rect x="${r2(x1px)}" y="${r2(yTopPx)}" width="${r2(x3px - x1px)}" height="${r2(yBotPx - yTopPx)}" fill="${PALETTE.warnSoft}" opacity="0.55"/>`,
    axes(mR, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'f(x)' }),
    // 渐近线 x=1, x=3（避让 x 轴刻度）
    auxLine(mR, 1, 0.25, 1, 3.15),
    auxLine(mR, 1, -3.15, 1, -0.62),
    auxLine(mR, 3, 0.25, 3, 3.15),
    auxLine(mR, 3, -3.15, 3, -0.62),
    // 左支 (-inf, 1) 严格递增；右支 (3, +inf) 严格递减
    plot(mR, f, { x0: -2.0, x1: 0.94, samples: 120 }),
    plot(mR, f, { x0: 3.06, x1: 6.0, samples: 120, warn: true }),
    text(mR, 2.0, 1.55, '真数 ≤ 0', { color: 'warn', bold: true, size: 10.5, anchor: 'middle' }),
    text(mR, 2.0, 0.85, '无定义禁区', { color: 'warn', size: 9.8, anchor: 'middle' }),
    text(mR, -0.85, 1.55, '左支递增', { color: 'brand', bold: true, size: 10.5, anchor: 'middle' }),
    text(mR, 4.95, 1.55, '右支递减', { color: 'warn', bold: true, size: 10.5, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mR.pad.left + mR.iw / 2)}" y="${H - 8}" text-anchor="middle">增区间只取 (−∞, 1)，不可延伸至对称轴 x = 2</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm04-explog',
    width: W, height: H,
    style: figStyle('m04-explog', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 2 指对对称与复合禁区双面板图：左图展示底为 2 的指数与对数函数关于 y 等于 x 镜像对称；右图展示例 2 复合对数在区间 1 到 3 无定义且左增右减',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'exp-log-symmetry.svg'), doc);
}

/* ---------------- 图 3：例 3 有理闸门切分与例 4 反函数交点镜像 ---------------- */
function makeFig3() {
  const W = 680, H = 304;
  // 左面板：上为四级决策流程条，下为例 3(2) 区间 (1,2) 有理闸门精准落点图
  const p = Math.log(3) / Math.log(2);   // 1.5850
  const q = Math.log(5) / Math.log(3);   // 1.4650
  const r = Math.log(8) / Math.log(5);   // 1.2920
  assert.ok(r < 4 / 3 && 4 / 3 < q && q < 3 / 2 && 3 / 2 < p);

  const sx = (v) => 30 + ((v - 1.20) / (1.66 - 1.20)) * 276;
  const yAxis = 205;

  const left = [
    `<text class="panel-title" x="168" y="18" text-anchor="middle">左：比大小四级决策与例 3(2) 有理闸门</text>`,
    // 上半部分：四级决策卡片（2x2 简洁矩阵）
    `<rect x="20" y="34" width="138" height="40" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.brand}" stroke-width="1.2"/>`,
    `<text x="89" y="51" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.8" font-weight="600">① 符号与 0、1 粗分</text>`,
    `<text class="sub-note" x="89" y="66" text-anchor="middle">先切进 (−∞,0)/(0,1)/(1,+∞)</text>`,
    `<line x1="158" y1="54" x2="174" y2="54" stroke="${PALETTE.ink3}" stroke-width="1.2"/>`,
    `<polygon points="178,54 172,50 172,58" fill="${PALETTE.ink3}"/>`,
    `<rect x="178" y="34" width="138" height="40" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.brand}" stroke-width="1.2"/>`,
    `<text x="247" y="51" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.8" font-weight="600">② 同底 / 同指直判</text>`,
    `<text class="sub-note" x="247" y="66" text-anchor="middle">指对单调或幂函数单调</text>`,

    `<rect x="20" y="88" width="138" height="40" rx="3" fill="${PALETTE.warnSoft}" stroke="${PALETTE.warn}" stroke-width="1.3"/>`,
    `<text x="89" y="105" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.8" font-weight="600">③ 加密有理中间量</text>`,
    `<text class="sub-note" x="89" y="120" text-anchor="middle">如 4/3、3/2 乘方转整数</text>`,
    `<line x1="158" y1="108" x2="174" y2="108" stroke="${PALETTE.ink3}" stroke-width="1.2"/>`,
    `<polygon points="178,108 172,104 172,112" fill="${PALETTE.ink3}"/>`,
    `<rect x="178" y="88" width="138" height="40" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.ink2}" stroke-width="1.2"/>`,
    `<text x="247" y="105" text-anchor="middle" fill="${PALETTE.ink}" font-size="10.8" font-weight="600">④ 设参 / 构造函数</text>`,
    `<text class="sub-note" x="247" y="120" text-anchor="middle">见 4.2 水平线与 5.1 构造</text>`,

    // 下半部分：数轴落点图
    `<text x="168" y="154" text-anchor="middle" fill="${PALETTE.ink}" font-size="11" font-weight="600">例 3(2)：两道有理闸门 4/3 与 3/2 精准切开三数</text>`,
    `<line x1="24" y1="${yAxis}" x2="314" y2="${yAxis}" stroke="${PALETTE.ink3}" stroke-width="1.4"/>`,
    `<polygon points="318,${yAxis} 311,${yAxis - 4} 311,${yAxis + 4}" fill="${PALETTE.ink3}"/>`,
    // 闸门竖虚线 4/3 与 3/2
    `<line x1="${r2(sx(4 / 3))}" y1="${yAxis - 36}" x2="${r2(sx(4 / 3))}" y2="${yAxis + 32}" stroke="${PALETTE.warn}" stroke-width="1.4" stroke-dasharray="4 3"/>`,
    `<line x1="${r2(sx(1.5))}" y1="${yAxis - 36}" x2="${r2(sx(1.5))}" y2="${yAxis + 32}" stroke="${PALETTE.warn}" stroke-width="1.4" stroke-dasharray="4 3"/>`,
    `<text x="${r2(sx(4 / 3))}" y="${yAxis + 46}" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.5" font-weight="600">闸门 4/3</text>`,
    `<text x="${r2(sx(1.5))}" y="${yAxis + 46}" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.5" font-weight="600">闸门 3/2</text>`,
    // 三个精确点
    `<circle cx="${r2(sx(r))}" cy="${yAxis}" r="4.2" fill="${PALETTE.brand}"/>`,
    `<circle cx="${r2(sx(q))}" cy="${yAxis}" r="4.2" fill="${PALETTE.brand}"/>`,
    `<circle cx="${r2(sx(p))}" cy="${yAxis}" r="4.2" fill="${PALETTE.brand}"/>`,
    `<text x="${r2(sx(r) - 6)}" y="${yAxis - 16}" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.2" font-weight="600">r = log₅8</text>`,
    `<text class="tick-label" x="${r2(sx(r) - 6)}" y="${yAxis + 17}" text-anchor="middle">1.292</text>`,
    `<text x="${r2(sx(q) - 11)}" y="${yAxis - 16}" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.2" font-weight="600">q = log₃5</text>`,
    `<text class="tick-label" x="${r2(sx(q))}" y="${yAxis + 17}" text-anchor="middle">1.465</text>`,
    `<text x="${r2(sx(p) + 4)}" y="${yAxis - 16}" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.2" font-weight="600">p = log₂3</text>`,
    `<text class="tick-label" x="${r2(sx(p) + 4)}" y="${yAxis + 17}" text-anchor="middle">1.585</text>`,
    `<text class="sub-note" x="168" y="${H - 8}" text-anchor="middle">纯整数幂判定：r &lt; 4/3 &lt; q &lt; 3/2 &lt; p，无需估值</text>`,
  ].join('\n');

  // 右面板：例 4(2) 2^x + x = 5 与 log2(x) + x = 5 对称交点
  const mR = mapper({
    xMin: -0.6, xMax: 5.3, yMin: -0.6, yMax: 5.3,
    width: 334, height: H,
    pad: { left: 42, right: 16, top: 36, bottom: 48 },
  });
  const shiftR = 344;
  // 二分精确交点
  let lo = 1, hi = 2;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (2 ** mid + mid < 5) lo = mid; else hi = mid; }
  const x1 = (lo + hi) / 2, x2 = 5 - x1;
  assert.ok(Math.abs(2 ** x1 - x2) < 1e-9);

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：例 4(2) 反函数与 y = 5 − x 对称交点</text>`,
    grid(mR, { xStep: 1, yStep: 1 }),
    axes(mR, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'y' }),
    auxLine(mR, -0.4, -0.4, 5.1, 5.1),
    `<line x1="${r2(mR.x(-0.1))}" y1="${r2(mR.y(5.1))}" x2="${r2(mR.x(5.1))}" y2="${r2(mR.y(-0.1))}" stroke="${PALETTE.ink2}" stroke-width="1.6"/>`,
    plot(mR, (x) => 2 ** x, { x0: -0.5, x1: 2.38 }),
    plot(mR, (x) => Math.log2(x), { x0: 0.66, x1: 5.2, warn: true }),
    dot(mR, x1, x2),
    dot(mR, x2, x1, { warn: true }),
    dot(mR, 2.5, 2.5, { open: true }),
    text(mR, 1.98, 3.62, 'A(x₁, x₂)', { color: 'brand', bold: true, size: 10.2, anchor: 'start' }),
    text(mR, 3.64, 1.56, 'B(x₂, x₁)', { color: 'warn', bold: true, size: 10.2, anchor: 'start' }),
    text(mR, 2.86, 2.40, 'M(2.5, 2.5)', { color: 'ink3', size: 9.8, anchor: 'start' }),
    text(mR, 0.72, 4.78, 'y = 5 − x', { color: 'ink2', size: 10, anchor: 'start' }),
    text(mR, 4.25, 4.88, 'y = x', { color: 'ink4', size: 10, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mR.pad.left + mR.iw / 2)}" y="${H - 8}" text-anchor="middle">A、B 关于 y = x 镜像 ⇒ x₁ + x₂ = 5 且 x₁ &lt; x₂</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm04-compare',
    width: W, height: H,
    style: figStyle('m04-compare', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 3 比大小决策与镜像交点双面板图：左图展示四级决策流程及例 3 用 4/3 和 3/2 闸门精准切开三个对数；右图展示例 4 反函数交点 A、B 关于 y 等于 x 对称得两根之和为 5',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'compare-tiers-horizon.svg'), doc);
}

/* ---------------- 图 4：g(x)=ln(x)/x 峰与等高点、重复数字残差排序 ---------------- */
function makeFig4() {
  const W = 680, H = 304;
  // 左面板：g(x) = ln(x)/x，峰 (e, 1/e)，等高镜像 (2, ln2/2) 与 (4, ln4/4)
  const mL = mapper({
    xMin: 0.4, xMax: 6.1, yMin: -0.06, yMax: 0.48,
    width: 326, height: H,
    pad: { left: 48, right: 16, top: 36, bottom: 48 },
  });
  const g = (x) => Math.log(x) / x;
  const peakY = 1 / Math.E;
  const h2 = Math.log(2) / 2;
  assert.ok(Math.abs(g(2) - g(4)) < 1e-12);
  assert.ok(g(3) > g(Math.PI));

  const left = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：g(x) = ln x / x 峰值与跨峰警戒</text>`,
    grid(mL, { xStep: 1, yStep: 0.1 }),
    axes(mL, { xStep: 1, yStep: 0.1, xLabel: 'x', yLabel: 'g(x)' }),
    // 峰竖虚线 x = e
    auxLine(mL, Math.E, 0.02, Math.E, peakY),
    // 等高水平虚线连接 x=2 与 x=4
    auxLine(mL, 2, h2, 4, h2),
    plot(mL, g, { x0: 0.94, x1: 6.0, samples: 160 }),
    dot(mL, Math.E, peakY, { warn: true }),
    dot(mL, 2, h2),
    dot(mL, 4, h2),
    text(mL, Math.E + 0.12, peakY + 0.045, '峰 (e, 1/e)', { color: 'warn', bold: true, size: 10.2, anchor: 'middle' }),
    text(mL, 1.82, h2 + 0.035, 'x = 2', { color: 'brand', size: 9.8, anchor: 'end' }),
    text(mL, 4.18, h2 + 0.035, 'x = 4（等高）', { color: 'brand', size: 9.8, anchor: 'start' }),
    text(mL, 1.92, 0.14, '左增支', { color: 'ink3', size: 10, anchor: 'middle' }),
    text(mL, 4.65, 0.14, '右减支：3 < π ⇒ g(3) > g(π)', { color: 'brand', bold: true, size: 9.8, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mL.pad.left + mL.iw / 2)}" y="${H - 8}" text-anchor="middle">2 &lt; e &lt; 3 跨峰须借等高点 4：g(3) &gt; g(4) = g(2)</text>`,
  ].join('\n');

  // 右面板：例 5(2) 扣除线性切线 (1+t) 后的残差放大对比
  const mR = mapper({
    xMin: 0, xMax: 0.56, yMin: -0.02, yMax: 0.38,
    width: 334, height: H,
    pad: { left: 48, right: 16, top: 36, bottom: 48 },
  });
  const shiftR = 344;
  const dc = (t) => 1 / (1 - t) - (1 + t);
  const da = (t) => Math.exp(t) - (1 + t);
  const db = (t) => 0.5 * t * t;
  assert.ok(db(0.2) < da(0.2) && da(0.2) < dc(0.2));

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：例 5(2) 扣除切线 1 + t 后的残差排序</text>`,
    grid(mR, { xStep: 0.1, yStep: 0.1 }),
    axes(mR, { xStep: 0.1, yStep: 0.1, xLabel: 't', yLabel: 'Δ(t)' }),
    // t = 0.2 垂直采样线
    auxLine(mR, 0.2, 0.005, 0.2, 0.27),
    // 三条残差曲线
    plot(mR, dc, { x0: 0, x1: 0.445, warn: true }),
    plot(mR, da, { x0: 0, x1: 0.54 }),
    plot(mR, db, { x0: 0, x1: 0.54, dash: '5 3' }),
    // t = 0.2 处三点
    dot(mR, 0.2, dc(0.2), { warn: true }),
    dot(mR, 0.2, da(0.2)),
    text(mR, 0.22, 0.34, 'c：1/(1−t) − (1+t)', { color: 'warn', bold: true, size: 10, anchor: 'middle' }),
    text(mR, 0.545, 0.22, 'a：eᵗ − (1+t)', { color: 'brand', bold: true, size: 10, anchor: 'end' }),
    text(mR, 0.46, 0.062, 'b：t²/2', { color: 'ink2', bold: true, size: 10, anchor: 'middle' }),
    text(mR, 0.2, 0.285, 't = 0.2', { color: 'ink3', size: 9.8, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mR.pad.left + mR.iw / 2)}" y="${H - 8}" text-anchor="middle">在 t = 0.2：b(1.22) &lt; a(1.2214) &lt; c(1.25)</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm04-construct',
    width: W, height: H,
    style: figStyle('m04-construct', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 4 构造比大小双面板图：左图展示 ln x 除以 x 的峰值点 e 与等高点 2 和 4；右图展示扣除切线 1 加 t 后三曲线残差清晰排序 b 小于 a 小于 c',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'construct-peak-ratio.svg'), doc);
}

/* ---------------- 图 5：越界翻号反例与同构跨谷陷阱 ---------------- */
function makeFig5() {
  const W = 680, H = 304;
  // 左面板：e^t vs 1/(1-t) 在 t=1 断号，反例 t=1.2
  const mL = mapper({
    xMin: -0.7, xMax: 1.75, yMin: -6.2, yMax: 6.2,
    width: 326, height: H,
    pad: { left: 44, right: 16, top: 36, bottom: 48 },
  });
  const e12 = Math.exp(1.2);
  assert.ok(e12 > -5);

  const left = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：例 6(1) eᵗ &lt; 1/(1−t) 在 t &gt; 1 翻号</text>`,
    grid(mL, { xStep: 0.5, yStep: 2 }),
    // t > 1 翻号失效区淡底
    `<rect x="${r2(mL.x(1))}" y="${r2(mL.y(6.1))}" width="${r2(mL.x(1.72) - mL.x(1))}" height="${r2(mL.y(-6.1) - mL.y(6.1))}" fill="${PALETTE.warnSoft}" opacity="0.5"/>`,
    axes(mL, { xStep: 0.5, yStep: 2, xLabel: 't', yLabel: 'y' }),
    // 渐近线 t = 1（避让刻度 1）
    auxLine(mL, 1, 0.5, 1, 6.1),
    auxLine(mL, 1, -6.1, 1, -1.25),
    // e^t 与 1/(1-t) 两支
    plot(mL, (t) => Math.exp(t), { x0: -0.65, x1: 1.72 }),
    plot(mL, (t) => 1 / (1 - t), { x0: -0.65, x1: 0.835, warn: true }),
    plot(mL, (t) => 1 / (1 - t), { x0: 1.165, x1: 1.72, warn: true }),
    // 反例点 t = 1.2
    auxLine(mL, 1.2, -5, 1.2, e12),
    dot(mL, 1.2, e12),
    dot(mL, 1.2, -5, { warn: true }),
    text(mL, 0.42, 4.35, 't < 1：成立', { color: 'brand', bold: true, size: 10.2, anchor: 'middle' }),
    text(mL, 1.38, 5.15, 't > 1 翻号', { color: 'warn', bold: true, size: 10.2, anchor: 'middle' }),
    text(mL, 1.32, 3.05, 'e¹·²≈3.32', { color: 'brand', size: 9.5, anchor: 'start' }),
    text(mL, 1.3, -4.85, '−5', { color: 'warn', bold: true, size: 10, anchor: 'start' }),
    `<text class="sub-note" x="${r2(mL.pad.left + mL.iw / 2)}" y="${H - 8}" text-anchor="middle">分母 1 − t 在 t &gt; 1 变负，不等号方向彻底反转</text>`,
  ].join('\n');

  // 右面板：例 6(2) 同构谷底陷阱 G(u) = u e^u（自绘避让刻度，避免第三象限曲线压 −0.2）
  const mR = mapper({
    xMin: -3.1, xMax: 0.85, yMin: -0.46, yMax: 0.42,
    width: 334, height: H,
    pad: { left: 42, right: 16, top: 36, bottom: 48 },
  });
  const shiftR = 344;
  const G = (u) => u * Math.exp(u);
  const gMin = G(-1);
  const gM2 = G(-2);
  const gM05 = G(-0.5);
  assert.ok(gM05 < gM2);

  const x0px = r2(mR.x(0)), y0px = r2(mR.y(0));
  const customTicks = [
    // x 轴刻度 −3, −2, −1
    ...[-3, -2, -1].map((v) =>
      `<line class="axis-line" x1="${r2(mR.x(v))}" y1="${Number(y0px) - 3}" x2="${r2(mR.x(v))}" y2="${Number(y0px) + 3}"/>` +
      `<text class="tick-label" x="${r2(mR.x(v))}" y="${Number(y0px) + 14}" text-anchor="middle">${String(v).replace('-', '−')}</text>`
    ),
    // y 轴正刻度放左侧，负刻度放右侧（避开第三象限曲线）
    ...[0.2, 0.4].map((v) =>
      `<line class="axis-line" x1="${Number(x0px) - 3}" y1="${r2(mR.y(v))}" x2="${Number(x0px) + 3}" y2="${r2(mR.y(v))}"/>` +
      `<text class="tick-label" x="${Number(x0px) - 7}" y="${r2(mR.y(v)) + 3.5}" text-anchor="end">${v}</text>`
    ),
    ...[-0.2, -0.4].map((v) =>
      `<line class="axis-line" x1="${Number(x0px) - 3}" y1="${r2(mR.y(v))}" x2="${Number(x0px) + 3}" y2="${r2(mR.y(v))}"/>` +
      `<text class="tick-label" x="${Number(x0px) + 7}" y="${r2(mR.y(v)) + 3.5}" text-anchor="start">${String(v).replace('-', '−')}</text>`
    ),
    // 原点 0 置于第二象限
    `<text class="tick-label" x="${Number(x0px) - 7}" y="${Number(y0px) - 6}" text-anchor="end">0</text>`,
  ].join('\n');

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：例 6(2) G(u) = u eᵘ 跨谷脱壳反例</text>`,
    grid(mR, { xStep: 1, yStep: 0.2 }),
    axes(mR, { xStep: 1, yStep: 0.2, xLabel: 'u', yLabel: '', ticks: false }),
    customTicks,
    `<text class="fig-label" x="${x0px}" y="32" text-anchor="middle" fill="${PALETTE.ink3}" font-size="11">G(u)</text>`,
    // 谷底虚线从 −1 刻度下方起笔
    auxLine(mR, -1, -0.11, -1, gMin),
    plot(mR, G, { x0: -3.05, x1: 0.30 }),
    dot(mR, -1, gMin),
    dot(mR, -2, gM2, { warn: true }),
    dot(mR, -0.5, gM05, { warn: true }),
    // 水平虚线对比 G(-2) 与 G(-0.5)
    auxLine(mR, -2, gM2, -0.5, gM2),
    text(mR, -1.0, -0.43, '谷底 u = −1', { color: 'brand', bold: true, size: 9.8, anchor: 'middle' }),
    text(mR, -2.05, -0.16, 'u=−2 (−0.271)', { color: 'warn', bold: true, size: 9.6, anchor: 'middle' }),
    text(mR, 0.08, -0.27, 'u=−0.5', { color: 'warn', bold: true, size: 9.5, anchor: 'start' }),
    text(mR, 0.08, -0.35, '(−0.303)', { color: 'warn', size: 9.2, anchor: 'start' }),
    text(mR, -2.10, 0.24, '左减支 u < −1', { color: 'ink3', size: 9.8, anchor: 'middle' }),
    text(mR, -0.32, 0.24, '右增支', { color: 'ink3', size: 9.8, anchor: 'end' }),
    `<text class="sub-note" x="${r2(mR.pad.left + mR.iw / 2)}" y="${H - 8}" text-anchor="middle">G(−0.5) &lt; G(−2) 却有 −0.5 &gt; −2：跨谷禁止脱外层</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm04-boundary',
    width: W, height: H,
    style: figStyle('m04-boundary', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 5 适用边界与跨谷陷阱双面板图：左图展示 t 大于 1 时分母变负导致 e 的 t 次方大于 1 除以 1 减 t；右图展示 u 乘 e 的 u 次方在谷底负 1 两侧跨谷时函数值大小与自变量大小相反',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'boundary-failure-iso.svg'), doc);
}

const files = [makeFig1(), makeFig2(), makeFig3(), makeFig4(), makeFig5()];
for (const f of files) console.log(`✓ 生成 ${f}`);
console.log(`\n✅ M-04 全部 ${files.length} 张同源 Kami 配图生成完毕`);
