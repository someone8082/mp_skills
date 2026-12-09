#!/usr/bin/env node
/**
 * P-01「运动的描述与图像」六张同源参数化配图生成脚本。
 * 统一经 svg-kit.mjs 输出 Kami 调色板与 #fig-* 作用域样式，并内嵌几何/数值断言。
 *
 * 图 1：assets/physics/kinematics-brake.svg          例 1 刹车有效时段 vs 幽灵倒车外推
 * 图 2：assets/physics/kinematics-vt-xt.svg          例 3 v-t 跨零有向面积 + 同运动 x-t 折返对照
 * 图 3：assets/physics/kinematics-unconventional.svg 例 4 非常规图像（左 a-t 矩形，右 x/t-t 直线）
 * 图 4：assets/physics/kinematics-chase-distance.svg 例 5 追及间距 D(t) 三情形对比
 * 图 5：assets/physics/kinematics-chase-brake.svg    例 6 刹车追及 v-t 面积与 1 s 追尾截断
 * 图 6：assets/physics/kinematics-tape.svg           例 7 纸带计数点与逐差分组标尺
 *
 * 运行：node lecture_notes/scripts/figures-P-01.mjs
 */
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, figStyle, mapper, grid, axes, plot, dot, text, auxLine,
  svgDoc, writeSvg,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../assets/physics');
const r2 = (v) => Math.round(v * 100) / 100;

function poly(m, pts, fill, opacity = 0.22) {
  const s = pts.map(([x, y]) => `${r2(m.x(x))},${r2(m.y(y))}`).join(' ');
  return `<polygon points="${s}" fill="${fill}" opacity="${opacity}" stroke="none"/>`;
}

/* ---------------- 图 1：例 1 刹车有效时段 ---------------- */
function makeFig1() {
  const W = 640, H = 310;
  const m = mapper({
    xMin: 0, xMax: 6.6, yMin: -12, yMax: 24,
    width: W, height: H,
    pad: { left: 54, right: 24, top: 24, bottom: 38 },
  });
  const v0 = 20, a = -5, tStop = 4;
  assert.strictEqual(v0 / (-a), tStop);
  assert.strictEqual(0.5 * v0 * tStop, 40);
  assert.strictEqual(0.5 * 2 * (-10), -10);

  const body = [
    grid(m, { xStep: 1, yStep: 5 }),
    poly(m, [[0, 0], [0, 20], [4, 0]], PALETTE.brand, 0.14),
    poly(m, [[4, 0], [6, 0], [6, -10]], PALETTE.warn, 0.16),
    axes(m, { xStep: 1, yStep: 5, xLabel: 't / s', yLabel: 'v / (m·s⁻¹)' }),
    // 真实运动：0-4 s 匀减速，4-6 s 保持静止
    plot(m, (t) => v0 + a * t, { x0: 0, x1: 4 }),
    plot(m, () => 0, { x0: 4, x1: 6 }),
    // 误外推：4-6 s 虚线倒车
    plot(m, (t) => v0 + a * t, { x0: 4, x1: 6, warn: true, dash: '6 4' }),
    auxLine(m, 3, 0, 3, 5),
    auxLine(m, 0, 5, 3, 5),
    auxLine(m, 6, 0, 6, -10),
    dot(m, 0, 20, { label: '(0, 20)', dx: 8, dy: 4 }),
    dot(m, 3, 5, { label: '(3, 5)', dx: 8, dy: -6 }),
    dot(m, 4, 0, { label: 't停 = 4 s', dx: 8, dy: -12, anchor: 'start' }),
    dot(m, 6, -10, { open: true, color: 'warn', label: '误外推 (6, −10)', dx: -10, dy: 4, anchor: 'end' }),
    text(m, 1.35, 6.2, '真实位移 +40 m', { color: 'brand', bold: true, size: 12 }),
    text(m, 5.45, 3.6, '停后静止 v = 0', { color: 'brand', size: 11, anchor: 'middle' }),
    text(m, 5.52, -4.8, '虚构倒退 −10 m', { color: 'warn', size: 11, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'p01-brake',
    width: W, height: H,
    style: figStyle('p01-brake'),
    ariaLabel: '例 1 刹车过程 v-t 图像：0 到 4 秒面积 40 米，4 到 6 秒静止；虚线示意误外推的负面积负 10 米',
    body,
  });
  return writeSvg(resolve(outDir, 'kinematics-brake.svg'), doc);
}

/* ---------------- 图 2：例 3 v-t 跨零 + x-t 折返双面板 ---------------- */
function makeFig2() {
  const W = 680, H = 310;
  const mL = mapper({
    xMin: 0, xMax: 6.5, yMin: -5.2, yMax: 5.5,
    width: 332, height: H,
    pad: { left: 48, right: 16, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: 0, xMax: 6.5, yMin: -0.5, yMax: 9.5,
    width: 332, height: H,
    pad: { left: 48, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  const vFn = (t) => (t <= 2 ? 2 * t : t <= 4 ? 4 - 2 * (t - 2) : -2 * (t - 4));
  const xFn = (t) => (t <= 2 ? t * t : t <= 4 ? 4 + 4 * (t - 2) - (t - 2) ** 2 : 8 - (t - 4) ** 2);
  assert.strictEqual(xFn(2), 4);
  assert.strictEqual(xFn(4), 8);
  assert.strictEqual(xFn(6), 4);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：v–t 图（有向面积给位移）</text>`,
    grid(mL, { xStep: 1, yStep: 2 }),
    poly(mL, [[0, 0], [2, 4], [4, 0]], PALETTE.brand, 0.14),
    poly(mL, [[4, 0], [6, 0], [6, -4]], PALETTE.warn, 0.16),
    axes(mL, { xStep: 2, yStep: 2, xLabel: 't / s', yLabel: 'v / (m·s⁻¹)' }),
    plot(mL, vFn, { x0: 0, x1: 4 }),
    plot(mL, vFn, { x0: 4, x1: 6, warn: true }),
    auxLine(mL, 2, 0, 2, 4),
    auxLine(mL, 6, 0, 6, -4),
    dot(mL, 2, 4, { label: '(2, 4)', dx: 6, dy: -6 }),
    dot(mL, 4, 0, { label: 'v = 0', dx: 4, dy: -10 }),
    dot(mL, 6, -4, { color: 'warn', label: '(6, −4)', dx: -6, dy: 14, anchor: 'end' }),
    text(mL, 1.35, 1.1, '+4 m', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
    text(mL, 2.75, 1.1, '+4 m', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
    text(mL, 5.25, -1.25, '−4 m', { color: 'warn', bold: true, size: 11, anchor: 'middle' }),
  ].join('\n');

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：同运动 x–t 图（斜率给速度）</text>`,
    grid(mR, { xStep: 1, yStep: 2 }),
    axes(mR, { xStep: 2, yStep: 2, xLabel: 't / s', yLabel: 'x / m' }),
    plot(mR, xFn, { x0: 0, x1: 4 }),
    plot(mR, xFn, { x0: 4, x1: 6, warn: true }),
    // 割线 (0,0)-(2,4) 辅助演示平均速度 vs 瞬时速度
    auxLine(mR, 0, 0, 2, 4),
    auxLine(mR, 4, 0, 4, 8),
    auxLine(mR, 0, 8, 4, 8),
    dot(mR, 2, 4, { label: '(2, 4)', dx: 6, dy: 12 }),
    dot(mR, 4, 8, { label: '折返 (4, 8)', dx: 0, dy: -10, anchor: 'middle' }),
    dot(mR, 6, 4, { color: 'warn', label: '(6, 4)', dx: -6, dy: 14, anchor: 'end' }),
    text(mR, 2.55, 6.2, '正向运动', { color: 'brand', size: 11, anchor: 'end' }),
    text(mR, 5.15, 6.6, '反向返回', { color: 'warn', size: 11, anchor: 'start' }),
  ].join('\n');

  const body = [
    `<g>${leftPanel}</g>`,
    `<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'p01-vt-xt',
    width: W, height: H,
    style: figStyle('p01-vt-xt', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 3 同一次运动的 v-t 图与 x-t 图对照：v-t 跨零面积正 8 米减 4 米得位移 4 米、路程 12 米；x-t 在 t 等于 4 秒处折返',
    body,
  });
  return writeSvg(resolve(outDir, 'kinematics-vt-xt.svg'), doc);
}

/* ---------------- 图 3：例 4 非常规图像双面板 ---------------- */
function makeFig3() {
  const W = 680, H = 310;
  const mL = mapper({
    xMin: 0, xMax: 6.5, yMin: -2, yMax: 3,
    width: 332, height: H,
    pad: { left: 48, right: 16, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: 0, xMax: 2.6, yMin: 0, yMax: 12.5,
    width: 332, height: H,
    pad: { left: 52, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  assert.strictEqual(2 * 2 + (-1) * 2 + 0, 2);
  assert.strictEqual((10 - 4) / 2, 3);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：a–t 分段矩形（面积 = Δv）</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    poly(mL, [[0, 0], [0, 2], [2, 2], [2, 0]], PALETTE.brand, 0.16),
    poly(mL, [[2, 0], [2, -1], [4, -1], [4, 0]], PALETTE.warn, 0.16),
    axes(mL, { xStep: 2, yStep: 1, xLabel: 't / s', yLabel: 'a / (m·s⁻²)' }),
    plot(mL, () => 2, { x0: 0, x1: 2 }),
    plot(mL, () => -1, { x0: 2, x1: 4, warn: true }),
    plot(mL, () => 0, { x0: 4, x1: 6 }),
    auxLine(mL, 2, -1, 2, 2),
    auxLine(mL, 4, -1, 4, 0),
    dot(mL, 0, 2),
    dot(mL, 2, 2, { open: true }),
    dot(mL, 2, -1, { color: 'warn' }),
    dot(mL, 4, -1, { open: true, color: 'warn' }),
    dot(mL, 4, 0),
    text(mL, 1, 1.0, '+4 m/s', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
    text(mL, 3, -0.45, '−2 m/s', { color: 'warn', bold: true, size: 11, anchor: 'middle' }),
    text(mL, 5, 0.45, 'Δv = 0', { color: 'ink3', size: 11, anchor: 'middle' }),
  ].join('\n');

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：(x/t)–t 图（斜率 k = ½a）</text>`,
    grid(mR, { xStep: 0.5, yStep: 2 }),
    axes(mR, { xStep: 1, yStep: 2, xLabel: 't / s', yLabel: '(x/t) / (m·s⁻¹)' }),
    plot(mR, (t) => 4 + 3 * t, { x0: 0, x1: 2.4 }),
    auxLine(mR, 0, 4, 2, 4),
    auxLine(mR, 2, 4, 2, 10),
    dot(mR, 0, 4, { label: 'v₀ = 4', dx: 10, dy: 14 }),
    dot(mR, 2, 10, { label: '(2, 10)', dx: -8, dy: -8, anchor: 'end' }),
    text(mR, 1.0, 2.8, 'Δt = 2 s', { color: 'ink3', size: 11, anchor: 'middle' }),
    text(mR, 2.08, 7.0, 'Δ = 6', { color: 'ink3', size: 11, anchor: 'start' }),
    text(mR, 1.15, 9.2, 'k = 3 ⇒ a = 6 m/s²', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
  ].join('\n');

  const body = [
    `<g>${leftPanel}</g>`,
    `<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'p01-unconventional',
    width: W, height: H,
    style: figStyle('p01-unconventional', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 4 非常规图像双面板：左图为分段矩形 a-t 图，面积净增 2 米每秒；右图为 x/t-t 直线，截距 4、斜率 3 对应加速度 6 米每二次方秒',
    body,
  });
  return writeSvg(resolve(outDir, 'kinematics-unconventional.svg'), doc);
}

/* ---------------- 图 4：例 5 追及间距 D(t) 三情形 ---------------- */
function makeFig4() {
  const W = 640, H = 320;
  const m = mapper({
    xMin: 0, xMax: 18.5, yMin: -16, yMax: 68,
    width: W, height: H,
    pad: { left: 54, right: 24, top: 24, bottom: 38 },
  });
  const D = (d) => (t) => d + 0.5 * t * t - 10 * t;
  const r1 = 10 - Math.sqrt(20);
  const r2 = 10 + Math.sqrt(20);
  assert.ok(Math.abs(D(40)(r1)) < 1e-9 && Math.abs(D(40)(r2)) < 1e-9);
  assert.strictEqual(D(50)(10), 0);
  assert.strictEqual(D(60)(10), 10);

  const body = [
    grid(m, { xStep: 2, yStep: 10 }),
    axes(m, { xStep: 2, yStep: 20, xLabel: 't / s', yLabel: 'D(t) = x乙 − x甲 / m' }),
    plot(m, D(60), { x0: 0, x1: 18 }),
    plot(m, D(50), { x0: 0, x1: 18, dash: '6 4' }),
    plot(m, D(40), { x0: 0, x1: 18, warn: true }),
    auxLine(m, 10, -10, 10, 10),
    dot(m, 10, 10, { label: 'd = 60：Dmin = 10 m', dx: 0, dy: -12, anchor: 'middle' }),
    dot(m, 10, 0, { open: true, label: 'd = 50：相切 (10, 0)', dx: 0, dy: -10, anchor: 'middle' }),
    dot(m, r1, 0, { color: 'warn', label: 't₁ ≈ 5.53 s', dx: -10, dy: 30, anchor: 'end' }),
    dot(m, r2, 0, { color: 'warn', label: 't₂ ≈ 14.47 s', dx: 10, dy: 30, anchor: 'start' }),
    text(m, 11.2, 62, '实线：d = 60 m（不遇）', { color: 'brand', size: 11 }),
    text(m, 11.2, 54, '虚线：d = 50 m（恰一遇）', { color: 'ink3', size: 11 }),
    text(m, 11.2, 46, '赭线：d = 40 m（两遇）', { color: 'warn', size: 11 }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'p01-chase-d',
    width: W, height: H,
    style: figStyle('p01-chase-d'),
    ariaLabel: '例 5 追及间距 D(t) 曲线对比：d 等于 60 恒正最小 10 米，d 等于 50 在 10 秒处相切，d 等于 40 有 5.53 秒与 14.47 秒两个交点',
    body,
  });
  return writeSvg(resolve(outDir, 'kinematics-chase-distance.svg'), doc);
}

/* ---------------- 图 5：例 6 刹车追及 v-t 面积与 1 s 追尾截断 ---------------- */
function makeFig5() {
  const W = 640, H = 310;
  const m = mapper({
    xMin: 0, xMax: 5.8, yMin: 0, yMax: 23,
    width: W, height: H,
    pad: { left: 52, right: 24, top: 24, bottom: 38 },
  });
  // 验证面积：0-1 s 梯形 = (12+8)/2 * 1 = 10 m；0-3 s 三角形 = 0.5 * 12 * 3 = 18 m
  assert.strictEqual(0.5 * (12 + 8) * 1, 10);
  assert.strictEqual(0.5 * 12 * 3, 18);

  const body = [
    grid(m, { xStep: 1, yStep: 4 }),
    // 0-1 s 阴影（d=10 追尾面积）
    poly(m, [[0, 8], [0, 20], [1, 16], [1, 8]], PALETTE.warn, 0.22),
    // 1-3 s 阴影（余下 8 m，共 18 m）
    poly(m, [[1, 8], [1, 16], [3, 8]], PALETTE.brand, 0.14),
    axes(m, { xStep: 1, yStep: 4, xLabel: 't / s', yLabel: 'v / (m·s⁻¹)' }),
    plot(m, (t) => 20 - 4 * t, { x0: 0, x1: 5 }),
    plot(m, () => 8, { x0: 0, x1: 5.4, dash: '6 4' }),
    auxLine(m, 1, 0, 1, 16),
    auxLine(m, 3, 0, 3, 8),
    dot(m, 1, 16, { color: 'warn', label: 't₁ = 1 s（d = 10 追尾）', dx: 8, dy: -6 }),
    dot(m, 3, 8, { label: '共速 (3, 8)', dx: 8, dy: -8 }),
    dot(m, 5, 0, { open: true, color: 'warn', label: 't停 = 5 s（伪根）', dx: -36, dy: -4, anchor: 'end' }),
    text(m, 0.5, 12.2, '10 m', { color: 'warn', bold: true, size: 11, anchor: 'middle' }),
    text(m, 1.72, 10.2, '+8 m', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
    text(m, 4.3, 9.2, '乙匀速 8 m/s', { color: 'ink3', size: 11, anchor: 'middle' }),
    text(m, 4.55, 5.6, 't > 3 s 距离拉开', { color: 'ink3', size: 11, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'p01-chase-brake',
    width: W, height: H,
    style: figStyle('p01-chase-brake'),
    ariaLabel: '例 6 刹车追及 v-t 图像：0 到 1 秒面积 10 米对应 d 等于 10 米追尾，0 到 3 秒总三角形面积 18 米为临界初距，3 秒后乙车快于甲车距离拉开',
    body,
  });
  return writeSvg(resolve(outDir, 'kinematics-chase-brake.svg'), doc);
}

/* ---------------- 图 6：例 7 纸带计数点与逐差分组 ---------------- */
function makeFig6() {
  const W = 660, H = 220;
  // s1..s6 = 2.00, 2.50, 3.00, 3.50, 4.00, 4.50 cm，总长 19.50 cm
  const segs = [2.0, 2.5, 3.0, 3.5, 4.0, 4.5];
  const cum = [0];
  for (const s of segs) cum.push(r2(cum[cum.length - 1] + s));
  assert.strictEqual(cum[3], 7.5);
  assert.strictEqual(r2(cum[6] - cum[3]), 12.0);
  assert.strictEqual(cum[6], 19.5);

  const left = 46, right = 614;
  const K = (right - left) / cum[6]; // px / cm
  const px = (cm) => r2(left + cm * K);
  const stripY = 98, stripH = 38;
  const dotY = stripY + stripH / 2;

  const parts = [];
  // 纸带本体
  parts.push(`<rect x="${left - 14}" y="${stripY}" width="${right - left + 28}" height="${stripH}" rx="2" fill="${PALETTE.ivory}" stroke="${PALETTE.ink3}" stroke-width="1.3"/>`);
  // 计数点 0..6 与垂线
  cum.forEach((cm, i) => {
    const x = px(cm);
    parts.push(`<circle cx="${x}" cy="${dotY}" r="3.6" fill="${PALETTE.brand}"/>`);
    parts.push(`<text class="tick-label" x="${x}" y="${stripY - 6}" text-anchor="middle">${i}</text>`);
  });
  // 每段长度标注（放在纸带下方第一层）
  segs.forEach((s, i) => {
    const mid = px((cum[i] + cum[i + 1]) / 2);
    parts.push(`<text class="seg-lbl" x="${mid}" y="${stripY + stripH + 16}" text-anchor="middle">s${i + 1}=${s.toFixed(1)}</text>`);
  });

  // 上方括号：前 3 段 S_I = 7.50 cm，后 3 段 S_II = 12.00 cm
  const brY1 = 54;
  const x0 = px(0), x3 = px(cum[3]), x6 = px(cum[6]);
  parts.push(`<path d="M ${x0} ${brY1 + 10} L ${x0} ${brY1} L ${x3 - 2} ${brY1} L ${x3 - 2} ${brY1 + 10}" fill="none" stroke="${PALETTE.ink3}" stroke-width="1.2"/>`);
  parts.push(`<text class="fig-label" x="${r2((x0 + x3) / 2)}" y="${brY1 - 8}" text-anchor="middle" fill="${PALETTE.ink2}">前 3 段和 S₁ = 7.50 cm</text>`);

  parts.push(`<path d="M ${x3 + 2} ${brY1 + 10} L ${x3 + 2} ${brY1} L ${x6} ${brY1} L ${x6} ${brY1 + 10}" fill="none" stroke="${PALETTE.brand}" stroke-width="1.4"/>`);
  parts.push(`<text class="fig-label" x="${r2((x3 + x6) / 2)}" y="${brY1 - 8}" text-anchor="middle" fill="${PALETTE.brand}" font-weight="600">后 3 段和 S₂ = 12.00 cm（逐差 ΔS = 4.50 cm）</text>`);

  // 下方括号：计数点 3 中点速度区间 (s3 + s4) / 2T
  const x2 = px(cum[2]), x4 = px(cum[4]);
  const brY2 = 176;
  parts.push(`<path d="M ${x2} ${brY2 - 10} L ${x2} ${brY2} L ${x4} ${brY2} L ${x4} ${brY2 - 10}" fill="none" stroke="${PALETTE.warn}" stroke-width="1.4"/>`);
  parts.push(`<text class="fig-label" x="${r2((x2 + x4) / 2)}" y="${brY2 + 18}" text-anchor="middle" fill="${PALETTE.warn}">v₃ = (s₃ + s₄) / (2T) = 0.325 m/s（单位：cm，T = 0.10 s）</text>`);

  const doc = svgDoc({
    slug: 'p01-tape',
    width: W, height: H,
    style: figStyle('p01-tape', {
      '.seg-lbl': `font-family:"JetBrains Mono",Consolas,monospace;font-size:10px;fill:${PALETTE.ink3}`,
    }),
    ariaLabel: '例 7 纸带计数点 0 到 6 比例示意图：前 3 段和 7.50 厘米，后 3 段和 12.00 厘米，第 3 点中点速度用 s3 与 s4 之和除以 2T 计算',
    body: parts.join('\n'),
  });
  return writeSvg(resolve(outDir, 'kinematics-tape.svg'), doc);
}

const files = [makeFig1(), makeFig2(), makeFig3(), makeFig4(), makeFig5(), makeFig6()];
for (const f of files) console.log('  wrote', f);
console.log(`\n共生成 ${files.length} 张 P-01 配图，全部几何断言通过。`);
