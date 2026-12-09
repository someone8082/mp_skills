/**
 * M-06 配图生成：五张图全部由 svg-kit.mjs 从正文同一组表达式生成（数据同源）。
 *  - deriv-secant-tangent.svg  3.2 节：割线 → 切线（y = x² 在点 (1, 1)，切线 y = 2x − 1）
 *  - deriv-cubic-extrema.svg   例 1：f(x) = x³ − 3x² − 9x + 5 的单调区间与极值
 *  - deriv-zero-count.svg      例 4：y = x³ − 3x 与水平线 y = −c（c = 1 / 2 / 3）的交点个数
 *  - deriv-isomorphism.svg     例 6：左 = 原式两条曲线相切于 x₀ ≈ 0.567，右 = 换元后 eᵗ ≥ t + 1
 *  - deriv-ellipse-tangent.svg 例 8：椭圆在 P 处的切线与右顶点的竖直切线（隐函数求导两分支）
 * 用法：node lecture_notes/scripts/figures-M-06.mjs
 */
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, mapper, grid, axes, plot, dot, text, svgDoc, writeSvg, figStyle,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '..', 'assets', 'math');

const near = (actual, expected, eps, msg) => {
  if (Math.abs(actual - expected) > eps) throw new Error(`${msg}: |${actual} − ${expected}| = ${Math.abs(actual - expected)} 超出容差 ${eps}`);
};

/* 图 1：割线 → 切线（y = x²，点 P(1,1)） ------------------------------ */
{
  const slug = 'deriv-secant-tangent';
  const W = 640, H = 430;
  const m = mapper({ xMin: -0.4, xMax: 2.9, yMin: -1.6, yMax: 7.4, width: W, height: H });
  const f = (x) => x * x;
  const sec = (x) => 3 * x - 2;          // 割线过 P(1,1) 与 Q(2,4)：斜率 (4−1)/1 = 3
  const tan = (x) => 2 * x - 1;          // 切线 y = 2x − 1
  // 直线在屏幕上的倾角（SVG y 朝下，故取负），用于把标注贴线旋转排版
  const screenAngle = (k) => -(Math.atan((k * m.ih) / (m.yMax - m.yMin) / (m.iw / (m.xMax - m.xMin))) * 180) / Math.PI;
  const body = [
    grid(m, { xStep: 1, yStep: 1 }),
    axes(m, { xStep: 1, yStep: 1 }),
    plot(m, sec, { x0: 0.9, x1: 2.9, dash: '5 4' }),
    plot(m, tan, { x0: -0.3, x1: 2.9 }),
    plot(m, f, { x0: -0.4, x1: 2.55 }),
    dot(m, 1, 1, { label: 'P(1, 1)', dx: -12, dy: -12, anchor: 'end' }),
    dot(m, 2, 4, { label: 'Q(2, 4)', dx: 8, dy: 4 }),
    text(m, 2.72, 4.44, '切线 y = 2x − 1', { size: 12, color: 'brand', anchor: 'middle', rotate: screenAngle(2), dx: -6, dy: -6 }),
    text(m, 2.35, 6.95, '割线 PQ（斜率 3）', { dx: 0, dy: 0, size: 12.5, color: 'ink4', anchor: 'middle' }),
    text(m, 1.52, 1.62, 'y = x²', { dx: 0, dy: 0, size: 12.5, color: 'ink2' }),
    text(m, m.xMin, m.yMin, 'Δx → 0 时割线斜率 (f(1+Δx) − f(1)) / Δx → f′(1) = 2', { dy: m.pad.bottom - 12, size: 12, color: 'ink3' }),
  ].join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '抛物线 y=x² 上过点 P(1,1) 的割线与切线：割线斜率 3，切线斜率 2',
  })));
}

/* 图 2：例 1 的三次函数图像 ------------------------------ */
{
  const slug = 'deriv-cubic-extrema';
  const W = 640, H = 470;
  const m = mapper({ xMin: -3.2, xMax: 5.2, yMin: -26, yMax: 14, width: W, height: H, pad: { left: 46, right: 16, top: 16, bottom: 34 } });
  const f = (x) => x ** 3 - 3 * x * x - 9 * x + 5;
  const body = [
    grid(m, { xStep: 1, yStep: 5 }),
    axes(m, { xStep: 1, yStep: 5 }),
    plot(m, f, { x0: -3.0, x1: 5.0 }),
    dot(m, -1, 10, { label: '极大 f(−1) = 10', dx: -10, dy: -8, anchor: 'end' }),
    dot(m, 3, -22, { label: '极小 f(3) = −22', dx: 10, dy: 14 }),
    text(m, -2.9, 12.5, '增 (−∞, −1]', { size: 12, color: 'ink4' }),
    text(m, 0.55, -11.5, '减 [−1, 3]', { size: 12, color: 'ink4' }),
    text(m, 4.1, -3, '增 [3, +∞)', { size: 12, color: 'ink4' }),
    text(m, m.xMin, m.yMin, 'f(x) = x³ − 3x² − 9x + 5，f′(x) = 3(x + 1)(x − 3)', { dy: m.pad.bottom - 12, size: 12, color: 'ink3' }),
  ].join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '三次函数图像：在 x=−1 取极大值 10，在 x=3 取极小值 −22',
  })));
}

/* 图 3：例 4 的零点计数（水平线扫描） ------------------------------ */
{
  const slug = 'deriv-zero-count';
  const W = 640, H = 470;
  const m = mapper({ xMin: -2.8, xMax: 2.8, yMin: -4.4, yMax: 4.4, width: W, height: H, pad: { left: 44, right: 16, top: 16, bottom: 34 } });
  const g = (x) => x ** 3 - 3 * x;
  const body = [
    grid(m, { xStep: 1, yStep: 1 }),
    axes(m, { xStep: 1, yStep: 1 }),
    ...[1, 2, 3].map(c => plot(m, () => -c, { dash: '6 4' })),
    plot(m, g, { x0: -2.65, x1: 2.65 }),
    dot(m, -1, 2, { label: '极大 2', dx: 8, dy: -8 }),
    dot(m, 1, -2, { label: '极小 −2', dx: 8, dy: 14 }),
    text(m, 2.55, -0.78, 'c = 1：3 个', { size: 12, color: 'ink4', anchor: 'end' }),
    text(m, 2.55, -1.78, 'c = 2：2 个', { size: 12, color: 'ink4', anchor: 'end' }),
    text(m, 2.55, -2.78, 'c = 3：1 个', { size: 12, color: 'ink4', anchor: 'end' }),
    text(m, -2.6, 3.9, 'y = x³ − 3x', { size: 12.5, color: 'ink2' }),
    text(m, m.xMin, m.yMin, 'x³ − 3x + c = 0 的实根个数 = y = x³ − 3x 与 y = −c 的交点个数', { dy: m.pad.bottom - 12, size: 12, color: 'ink3' }),
  ].join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '三次曲线 y=x³−3x 与三条水平线的交点：c=1 三个交点，c=2 两个，c=3 一个',
  })));
}

/* 图 4：指对同构（双面板） ------------------------------ */
{
  // 左面板变量（与例 6 正文同式）
  const f1 = (x) => x * Math.exp(x);            // xe^x = e^(x + ln x)
  const f2 = (x) => x + Math.log(x) + 1;        // x + ln x + 1
  const tOf = (x) => x + Math.log(x);           // 内层换元 t = x + ln x
  const f1p = (x) => Math.exp(x) * (1 + x);     // f1′ = e^x(1 + x)
  const f2p = (x) => 1 + 1 / x;                 // f2′ = 1 + 1/x

  // 相切点：解 x + ln x = 0（二分，独立于正文的定位叙述）
  let lo = 0.5, hi = 1;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (tOf(mid) < 0) lo = mid; else hi = mid; }
  const X0 = (lo + hi) / 2;
  near(X0, 0.567143, 1e-5, '图 4 切点横坐标 ≈ 0.5671');
  near(X0 * Math.exp(X0), 1, 1e-9, '图 4 切点满足 xe^x = 1');
  near(f1(X0) - f2(X0), 0, 1e-9, '图 4 切点处两式同值');
  near(f1p(X0), f2p(X0), 1e-9, '图 4 切点处两导数相等（相切而非相交）');
  near(tOf(X0), 0, 1e-9, '图 4 切点对应换元后 t = 0');
  // 换元后的结论：e^t − (t + 1) 在 t = 0 取最小值 0
  const H = (t) => Math.exp(t) - t - 1;
  near(H(0), 0, 1e-15, '图 4 e^t ≥ t + 1 在 t = 0 取等');
  for (const t of [-2, -0.5, 0.4, 1.2]) if (!(H(t) > 0)) throw new Error(`图 4 t=${t} 处 e^t > t + 1 应成立`);

  const PANEL_W = 320, PANEL_H = 360;
  const pad = { left: 44, right: 14, top: 46, bottom: 40 };

  const m1 = mapper({ xMin: 0.02, xMax: 1.8, yMin: -3.2, yMax: 10.5, width: PANEL_W, height: PANEL_H, pad });
  const leftPanel = `<g>
${grid(m1, { xStep: 0.4, yStep: 2 })}
${axes(m1, { xStep: 0.4, yStep: 2, xLabel: 'x', yLabel: 'y' })}
${plot(m1, f1, { x0: 0.02, x1: 1.8 })}
${plot(m1, f2, { x0: 0.02, x1: 1.8 })}
${dot(m1, X0, 1, {})}
${text(m1, 1.32, 7.6, 'y = x eˣ', { size: 12, color: 'brand' })}
${text(m1, 0.2, -2.55, 'y = x + ln x + 1', { size: 12, color: 'ink2' })}
${text(m1, 0.62, 0.5, '切点 (0.567, 1)', { size: 12, color: 'ink3' })}
</g>`;

  const m2 = mapper({ xMin: -2.4, xMax: 1.4, yMin: -1.6, yMax: 3.8, width: PANEL_W, height: PANEL_H, pad });
  const left = `<g transform="translate(${PANEL_W},0)">
${grid(m2, { xStep: 0.4, yStep: 1 })}
${axes(m2, { xStep: 0.4, yStep: 1, xLabel: 't', yLabel: 'y' })}
${plot(m2, (t) => Math.exp(t), { x0: -2.4, x1: 1.4 })}
${plot(m2, (t) => t + 1, { x0: -2.4, x1: 1.4 })}
${dot(m2, 0, 1, {})}
${text(m2, 0.5, 3.42, 'y = eᵗ', { size: 12, color: 'brand' })}
${text(m2, -2.3, -0.86, 'y = t + 1', { size: 12, color: 'ink2' })}
${text(m2, 0.1, 0.35, 't = 0 取等', { size: 12, color: 'ink3' })}
</g>`;

  const W4 = PANEL_W * 2, H4 = PANEL_H;
  const title = (x, str) => `<text class="fig-label" x="${x}" y="26" fill="${PALETTE.ink}" font-size="13" font-weight="600">${str}</text>`;
  const body = [
    `<rect x="0" y="0" width="${W4}" height="${H4}" fill="${PALETTE.ivory}"/>`,
    leftPanel,
    left,
    `<line x1="${PANEL_W}" y1="16" x2="${PANEL_W}" y2="${H4 - 12}" stroke="${PALETTE.ruleStrong}" stroke-width="1"/>`,
    title(14, '（左）原式：两条曲线相切于 0.567'),
    title(PANEL_W + 14, '（右）换元后：eᵗ ≥ t + 1'),
  ].join('\n');
  console.log(writeSvg(resolve(out, 'deriv-isomorphism.svg'), svgDoc({
    slug: 'deriv-isomorphism',
    width: W4, height: H4, body, style: figStyle('deriv-isomorphism'),
    ariaLabel: '指对同构：xe^x 与 x+ln x+1 两条曲线在 (0.567, 1) 相切；换元 t=x+ln x 后即 e^t ≥ t+1 在 t=0 取等',
  })));
}

/* 图 5：隐函数求导（椭圆切线与竖直切线） ------------------------------ */
{
  const slug = 'deriv-ellipse-tangent';
  const W = 640, H = 450;
  const m = mapper({ xMin: -4.3, xMax: 3.7, yMin: -2.5, yMax: 2.5, width: W, height: H, pad: { left: 40, right: 16, top: 46, bottom: 40 } });
  const A = 3, B = 2;
  const upper = (x) => B * Math.sqrt(1 - (x * x) / (A * A));
  const X0 = 1, Y0 = (4 * Math.SQRT2) / 3;
  const k = -(4 * X0) / (9 * Y0);                       // y′ = −4x / (9y)
  const tanY = (x) => Y0 + k * (x - X0);
  near(X0 * X0 / 9 + Y0 * Y0 / 4, 1, 1e-12, '图 5 P 在椭圆上');
  near(k, -Math.SQRT2 / 6, 1e-12, '图 5 P 处斜率 −√2/6');
  near(X0 - Y0 / k, 9, 1e-12, '图 5 切线与 x 轴交于 (9, 0)');
  near((24 * Math.SQRT2) ** 2 - 4 * 9 * 32, 0, 1e-9, '图 5 代回椭圆的判别式为 0（重根）');
  // 切线进入视口的上端点（y = 2.5）与右边界端点，避免 plot 断裂
  const xTop = X0 + (m.yMax - Y0) / k;
  const xRight = m.xMax;
  near(tanY(xTop), m.yMax, 1e-9, '图 5 切线离开上边界处 y = 2.5');
  near(Y0 + k * (3 - X0), 4 * Math.SQRT2 / 3 - Math.SQRT2 / 3, 1e-12, '图 5 右顶点附近的切线高度');

  const tangentPts = [[xTop, m.yMax], [xRight, tanY(xRight)]]
    .map(([x, y]) => `${m.x(x).toFixed(2)},${m.y(y).toFixed(2)}`).join(' ');
  const body = [
    grid(m, { xStep: 1, yStep: 1 }),
    axes(m, { xStep: 1, yStep: 1 }),
    plot(m, upper, { x0: -A, x1: A }),
    plot(m, (x) => -upper(x), { x0: -A, x1: A }),
    `<polyline class="curve" points="${tangentPts}"/>`,
    `<line x1="${m.x(3).toFixed(2)}" y1="${m.y(m.yMin).toFixed(2)}" x2="${m.x(3).toFixed(2)}" y2="${m.y(m.yMax).toFixed(2)}" stroke-dasharray="6 4" class="curve-warn"/>`,
    dot(m, X0, Y0, { label: 'P(1, 4√2/3)', dx: 9, dy: -9 }),
    dot(m, 3, 0, {}),
    text(m, -3.55, 2.28, '椭圆 x²/9 + y²/4 = 1', { size: 12, color: 'ink2' }),
    text(m, -3.55, 1.86, '切线 x + 3√2 y = 9', { size: 12, color: 'brand' }),
    text(m, 2.86, -2.16, 'x = 3（F_y = 0）', { size: 12, color: 'warn', anchor: 'end' }),
    text(m, m.xMin, m.yMin, 'P 处斜率 −√2/6 ≈ −0.236；右顶点处 F_y = 0，切线竖直', { dy: m.pad.bottom - 12, size: 11.5, color: 'ink3' }),
  ].join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '椭圆 x²/9+y²/4=1 在 P(1, 4√2/3) 处的切线 x+3√2y=9，以及右顶点 (3,0) 处的竖直切线 x=3',
  })));
}

