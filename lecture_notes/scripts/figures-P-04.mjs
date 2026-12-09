/**
 * P-04 配图生成：图 4 板块模型 v–t 双面板，由 svg-kit.mjs 与正文同一组参数生成（数据同源）。
 *  - 左面板（例 5，无外力型）：滑块 6 → 2 m/s、木板 0 → 2 m/s，t = 1 s 共速；两线所夹面积 = 相对位移 3 m
 *  - 右面板（例 6，有外力型）：滑块 a = 4、木板 a = 7，t = 1 s 时相对位移满 1.5 m（板长用尽）
 * 每块面积都用梯形积分独立复算，与正文 Δx 断言一致；不一致即抛错。
 * 运行：node lecture_notes/scripts/figures-P-04.mjs
 */
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import {
  PALETTE, figStyle, mapper, axes, text, dot, svgDoc, writeSvg,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '..', 'assets', 'physics');
const near = (a, b, eps, tag) => assert.ok(Math.abs(a - b) <= eps, `${tag}: |${a} − ${b}| > ${eps}`);

/* 梯形积分（独立于解析解，用于面积断言） */
function areaBetween(f1, f2, t0, t1, n = 2000) {
  let s = 0;
  const h = (t1 - t0) / n;
  for (let i = 0; i < n; i++) {
    const a = t0 + h * i, b = a + h;
    s += ((f1(a) - f2(a)) + (f1(b) - f2(b))) * 0.5 * h;
  }
  return s;
}

/* 两线所夹区域的多边形（先沿上线下行、再沿下线回程） */
function band(m, fUp, fDn, t0, t1, n = 60) {
  const pt = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    pt.push(`${m.x(t).toFixed(2)},${m.y(fUp(t)).toFixed(2)}`);
  }
  for (let i = n; i >= 0; i--) {
    const t = t0 + ((t1 - t0) * i) / n;
    pt.push(`${m.x(t).toFixed(2)},${m.y(fDn(t)).toFixed(2)}`);
  }
  return `<polygon points="${pt.join(' ')}" fill="${PALETTE.warnBg}" stroke="none" opacity="0.85"/>`;
}

const PANEL_W = 320, PANEL_H = 360;
const pad = { left: 52, right: 18, top: 42, bottom: 40 };

/* ---------------- 左面板：例 5（无外力型） ---------------- */
let leftPanel;
{
  const m = mapper({ xMin: 0, xMax: 1.6, yMin: 0, yMax: 7, width: PANEL_W, height: PANEL_H, pad });
  const v1 = (t) => (t <= 1 ? 6 - 4 * t : 2);          // 滑块
  const v2 = (t) => (t <= 1 ? 2 * t : 2);              // 木板

  const dx = areaBetween(v1, v2, 0, 1);
  near(dx, 3, 1e-9, '图 4 左面板面积 = 相对位移 3 m');
  near(v1(1), v2(1), 1e-12, '图 4 左面板：t = 1 s 两线相交（共速）');
  near(v1(1), 2, 1e-12, '图 4 左面板：共速速度 2 m/s');
  // 像素自检：两线在共速点重合，「面积差」由两侧分离量保证
  near(m.y(v1(1)), m.y(v2(1)), 1e-9, '图 4 左面板：共速点两条速度线像素 y 相同');

  leftPanel = `<g>
${band(m, v1, v2, 0, 1)}
${axes(m, { xStep: 0.5, yStep: 2, xLabel: 't / s', yLabel: 'v / (m·s⁻¹)' })}
<polyline class="curve" points="${[0, 0.25, 0.5, 0.75, 1].map((t) => `${m.x(t).toFixed(2)},${m.y(v1(t)).toFixed(2)}`).join(' ')}"/>
<polyline class="curve" points="${[0, 0.5, 1].map((t) => `${m.x(t).toFixed(2)},${m.y(v2(t)).toFixed(2)}`).join(' ')}"/>
<polyline class="curve-warn" points="${[1, 1.3, 1.6].map((t) => `${m.x(t).toFixed(2)},${m.y(2).toFixed(2)}`).join(' ')}" stroke-dasharray="5 3"/>
${dot(m, 1, 2, {})}
${text(m, 0.45, 5.55, '滑块：6 → 2 m/s', { size: 12 })}
${text(m, 0.46, 0.5, '木板：0 → 2 m/s', { size: 12 })}
${text(m, 1, 2, '共速', { size: 12, color: 'brand', dx: 9, dy: -9 })}
${text(m, 0.16, 3.0, 'Δx = 3 m', { size: 12.5, color: 'warn' })}
</g>`;
}

/* ---------------- 右面板：例 6（有外力型） ---------------- */
let rightPanel;
{
  const m = mapper({ xMin: 0, xMax: 1.2, yMin: 0, yMax: 8, width: PANEL_W, height: PANEL_H, pad });
  const v1 = (t) => 4 * t;                              // 滑块（被摩擦带着走）
  const v2 = (t) => 7 * t;                              // 木板（受 F 拉动）

  const dx = areaBetween(v2, v1, 0, 1);                  // 木板在上、滑块在下 → 正的相对位移
  near(dx, 1.5, 1e-9, '图 4 右面板面积 = 板长 1.5 m');
  const late = 1;                                       // 滑离时刻（相对位移满板长）
  near(v1(late), 4, 1e-12, '图 4 右面板：滑离时滑块 4 m/s');
  near(v2(late), 7, 1e-12, '图 4 右面板：滑离时木板 7 m/s');
  near(3 * (m.ih / 8), m.y(v1(late)) - m.y(v2(late)), 1e-9, '图 4 右面板：t = 1 s 两线像素差 = 3 m/s');

  rightPanel = `<g transform="translate(${PANEL_W},0)">
${band(m, v2, v1, 0, 1)}
${axes(m, { xStep: 0.3, yStep: 2, xLabel: 't / s', yLabel: 'v / (m·s⁻¹)' })}
<polyline class="curve" points="${[0, 0.5, 1].map((t) => `${m.x(t).toFixed(2)},${m.y(v2(t)).toFixed(2)}`).join(' ')}"/>
<polyline class="curve-warn" points="${[0, 0.5, 1].map((t) => `${m.x(t).toFixed(2)},${m.y(v1(t)).toFixed(2)}`).join(' ')}"/>
<line class="aux" x1="${m.x(1).toFixed(2)}" y1="${m.y(0).toFixed(2)}" x2="${m.x(1).toFixed(2)}" y2="${m.y(8).toFixed(2)}"/>
${dot(m, 1, 7, { color: 'brand' })}
${dot(m, 1, 4, { color: 'warn' })}
${text(m, 0.25, 6.9, '木板：a = 7 m/s²', { size: 12, color: 'brand' })}
${text(m, 0.62, 1.15, '滑块：a = 4 m/s²', { size: 12, color: 'warn' })}
${text(m, 0.05, 3.6, 'Δx = L = 1.5 m', { size: 12.5, color: 'ink2' })}
${text(m, 0.93, 0.5, 't = 1 s 滑离', { size: 12, color: 'ink3', anchor: 'end' })}
</g>`;
}

/* ---------------- 拼接 ---------------- */
const W = PANEL_W * 2, H = PANEL_H;
const title = (x, str) => `<text class="fig-label" x="${x}" y="28" fill="${PALETTE.ink}" font-size="13.5" font-weight="600">${str}</text>`;

const body = [
  `<rect x="0" y="0" width="${W}" height="${H}" fill="${PALETTE.ivory}"/>`,
  leftPanel,
  rightPanel,
  `<line x1="${PANEL_W}" y1="18" x2="${PANEL_W}" y2="${H - 14}" stroke="${PALETTE.ruleStrong}" stroke-width="1"/>`,
  title(16, '（左）例 5：无外力型（共速后一起走）'),
  title(PANEL_W + 16, '（右）例 6：有外力型（滑离前一直错动）'),
  `<text class="fig-label" x="16" y="${H - 8}" fill="${PALETTE.ink4}" font-size="11.5">阴影面积 = 两速度线之差 = 相对位移 Δx（左 3 m 恰为最小板长，右 1.5 m 即板长用尽）</text>`,
].join('\n');

const doc = svgDoc({
  slug: 'board-vt',
  width: W,
  height: H,
  body,
  style: figStyle('board-vt'),
  ariaLabel: '板块模型的 v–t 图：左为无外力型共速，右为有外力型滑离；两线所夹面积为相对位移',
});
writeSvg(resolve(out, 'board-vt.svg'), doc);
console.log(`  ✓ board-vt.svg（${W}×${H}）：左面板 Δx = 3 m，右面板 Δx = 1.5 m`);
