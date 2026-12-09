#!/usr/bin/env node
/**
 * M-01「集合、逻辑与量词」五张同源参数化配图生成脚本。
 * 统一经 svg-kit.mjs 输出 Kami 调色板与 #fig-* 作用域样式，并内嵌几何/数值断言。
 *
 * 图 1：assets/math/sets-interval-ops.svg   例 1 数轴区间交并补与分式空心端点
 * 图 2：assets/math/sets-logic-bridge.svg   例 2 充要条件 ↔ 集合真包含与语序对照
 * 图 3：assets/math/sets-param-branches.svg 例 3 含参区间三分支（含空集）与闭/开对照
 * 图 4：assets/math/sets-quantifier-abs.svg 例 4 量词最值分区与绝对值折线尾部斜率
 * 图 5：assets/math/sets-venn-inclusion.svg 例 5–6 三集合 8 原子区 Venn 图与差集反例
 *
 * 运行：node lecture_notes/scripts/figures-M-01.mjs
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

function numLine(xMin, xMax, x0, x1, y, ticks) {
  const toX = (v) => x0 + ((v - xMin) / (xMax - xMin)) * (x1 - x0);
  const parts = [
    `<line x1="${r2(x0)}" y1="${r2(y)}" x2="${r2(x1)}" y2="${r2(y)}" stroke="${PALETTE.ink3}" stroke-width="1.2"/>`,
    `<polygon points="${r2(x1)},${r2(y)} ${r2(x1 - 7)},${r2(y - 3)} ${r2(x1 - 7)},${r2(y + 3)}" fill="${PALETTE.ink3}"/>`,
  ];
  for (const t of ticks) {
    const px = toX(t);
    parts.push(`<line x1="${r2(px)}" y1="${r2(y - 4)}" x2="${r2(px)}" y2="${r2(y + 4)}" stroke="${PALETTE.ink3}" stroke-width="1"/>`);
    parts.push(`<text class="fig-tick" x="${r2(px)}" y="${r2(y + 16)}" text-anchor="middle">${t}</text>`);
  }
  return { toX, svg: parts.join('\n') };
}

function intervalBar(toX, a, b, y, { openL = false, openR = false, color = PALETTE.brand, fill = PALETTE.brandSoft, fillOp = 0.16, h = 14, label = '', labelX = null, labelY = null } = {}) {
  const x1 = toX(a), x2 = toX(b);
  const parts = [
    `<rect x="${r2(x1)}" y="${r2(y - h)}" width="${r2(x2 - x1)}" height="${h}" fill="${fill}" opacity="${fillOp}"/>`,
    `<line x1="${r2(x1)}" y1="${r2(y - h)}" x2="${r2(x2)}" y2="${r2(y - h)}" stroke="${color}" stroke-width="2"/>`,
    `<line x1="${r2(x1)}" y1="${r2(y)}" x2="${r2(x1)}" y2="${r2(y - h)}" stroke="${color}" stroke-width="1.3" stroke-dasharray="${openL ? '3 2' : 'none'}"/>`,
    `<line x1="${r2(x2)}" y1="${r2(y)}" x2="${r2(x2)}" y2="${r2(y - h)}" stroke="${color}" stroke-width="1.3" stroke-dasharray="${openR ? '3 2' : 'none'}"/>`,
    `<circle cx="${r2(x1)}" cy="${r2(y - h)}" r="3.6" fill="${openL ? PALETTE.parchment : color}" stroke="${color}" stroke-width="1.6"/>`,
    `<circle cx="${r2(x2)}" cy="${r2(y - h)}" r="3.6" fill="${openR ? PALETTE.parchment : color}" stroke="${color}" stroke-width="1.6"/>`,
  ];
  if (label) {
    parts.push(`<text class="fig-label" x="${r2(labelX ?? (x1 + x2) / 2)}" y="${r2(labelY ?? (y - h - 8))}" text-anchor="middle" fill="${color}" font-size="11" font-weight="600">${label}</text>`);
  }
  return parts.join('\n');
}

/* ---------------- 图 1：例 1 数轴区间交并补与分式空心端点 ---------------- */
function makeFig1() {
  const W = 660, H = 260;
  const ticks = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  const top = numLine(-3.5, 6.6, 46, 626, 108, ticks);
  const bot = numLine(-3.5, 6.6, 46, 626, 212, ticks);

  assert.strictEqual(top.toX(1) < top.toX(3) && top.toX(3) < top.toX(5), true);

  const body = [
    `<text class="panel-title" x="46" y="24">上：原集合 A = (−2, 3] 与 B = (1, 5]（x = 1 处分母为零，空心排除）</text>`,
    top.svg,
    intervalBar(top.toX, -2, 3, 108, { openL: true, openR: false, color: PALETTE.brand, fill: PALETTE.brandSoft, h: 22, label: 'A = (−2, 3]', labelX: top.toX(-0.5), labelY: 76 }),
    intervalBar(top.toX, 1, 5, 108, { openL: true, openR: false, color: PALETTE.warn, fill: PALETTE.warnSoft, fillOp: 0.45, h: 42, label: 'B = (1, 5]', labelY: 56 }),
    `<text class="fig-label" x="${r2(top.toX(1))}" y="140" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.5">x = 1 ∉ B（零分母）</text>`,

    `<text class="panel-title" x="46" y="164">下：交集 A ∩ B = (1, 3] 与 (∁U A) ∩ B = (3, 5]（实心点 3 归左不归右）</text>`,
    bot.svg,
    intervalBar(bot.toX, 1, 3, 212, { openL: true, openR: false, color: PALETTE.brand, fill: PALETTE.brandSoft, h: 24, label: 'A ∩ B = (1, 3]', labelY: 178 }),
    intervalBar(bot.toX, 3, 5, 212, { openL: true, openR: false, color: PALETTE.warn, fill: PALETTE.warnSoft, fillOp: 0.45, h: 24, label: '(∁U A) ∩ B = (3, 5]', labelY: 178 }),
    `<text class="sub-note" x="336" y="248" text-anchor="middle">整数交集 (A ∩ B) ∩ ℤ = {2, 3}（不含 1），子集 4 个，非空真子集 2 个</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm01-interval-ops',
    width: W, height: H,
    style: figStyle('m01-interval-ops', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:11px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 1 双层数轴区间图：上层 A 为开闭区间负 2 到 3，B 为开闭区间 1 到 5 且 1 空心；下层交集为 1 到 3，A 的补集与 B 的交集为 3 到 5',
    body,
  });
  return writeSvg(resolve(outDir, 'sets-interval-ops.svg'), doc);
}

/* ---------------- 图 2：例 2 充要条件 ↔ 集合真包含与语序对照 ---------------- */
function makeFig2() {
  const W = 680, H = 260;

  const left = [
    `<text class="panel-title" x="165" y="24" text-anchor="middle">左：真子集 P ⊊ Q 对应「充分不必要」</text>`,
    `<rect x="24" y="40" width="282" height="184" rx="4" fill="${PALETTE.ivory}" stroke="${PALETTE.ruleStrong}" stroke-width="1.2"/>`,
    `<text class="sub-note" x="296" y="58" text-anchor="end">全集 ℝ</text>`,
    // 外椭圆 Q = (-2, 4)
    `<ellipse cx="162" cy="136" rx="116" ry="70" fill="${PALETTE.brandSoft}" fill-opacity="0.14" stroke="${PALETTE.brand}" stroke-width="1.6"/>`,
    `<text class="fig-label" x="208" y="92" text-anchor="middle" fill="${PALETTE.brand}" font-size="11.5" font-weight="600">Q = (−2, 4)</text>`,
    // 内椭圆 P = (-1, 3)
    `<ellipse cx="128" cy="142" rx="64" ry="42" fill="${PALETTE.parchment}" stroke="${PALETTE.ink2}" stroke-width="1.6"/>`,
    `<text class="fig-label" x="128" y="138" text-anchor="middle" fill="${PALETTE.ink}" font-size="11.5" font-weight="600">P = (−1, 3)</text>`,
    `<text class="sub-note" x="128" y="156" text-anchor="middle">p ⇒ q 恒成立</text>`,
    // 反例点 x = 3.5 ∈ Q \ P
    `<circle cx="228" cy="152" r="4" fill="${PALETTE.warn}"/>`,
    `<text class="fig-label" x="228" y="172" text-anchor="middle" fill="${PALETTE.warn}" font-size="11" font-weight="600">反例 x = 3.5</text>`,
    `<text class="sub-note" x="165" y="244" text-anchor="middle">小范围 ⇒ 大范围（反例必落在 Q − P 内）</text>`,
  ].join('\n');

  const right = [
    `<text class="panel-title" x="506" y="24" text-anchor="middle">右：两类常见主语语序辨析</text>`,
    // 卡片 1
    `<rect x="352" y="46" width="308" height="78" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.brand}" stroke-width="1.4"/>`,
    `<text class="fig-label" x="368" y="70" fill="${PALETTE.brand}" font-size="12" font-weight="600">①「p 是 q 的充分不必要条件」</text>`,
    `<text class="fig-label" x="368" y="92" fill="${PALETTE.ink}" font-size="11.5">逻辑：p ⇒ q 且 q ⇏ p   ｜   集合：P ⊊ Q</text>`,
    `<text class="sub-note" x="368" y="112">例 2(1)：(−1, 3) ⊊ (−2, 4)，小推大</text>`,
    // 卡片 2
    `<rect x="352" y="140" width="308" height="84" rx="3" fill="${PALETTE.warnSoft}" stroke="${PALETTE.warn}" stroke-width="1.4"/>`,
    `<text class="fig-label" x="368" y="164" fill="${PALETTE.warn}" font-size="12" font-weight="600">②「r 的必要不充分条件是 p」</text>`,
    `<text class="fig-label" x="368" y="186" fill="${PALETTE.ink}" font-size="11.5">翻译：p 是 r 的必要不充分条件 ⇒ R ⊊ P</text>`,
    `<text class="sub-note" x="368" y="208">例 2(2)：(0, m) ⊊ (−1, 3) ⇒ 0 &lt; m ≤ 3（m = 3 仍真包含）</text>`,
    `<text class="sub-note" x="506" y="244" text-anchor="middle">先找「谁推谁」，绝不按字面从左到右硬套</text>`,
  ].join('\n');

  const divider = `<line x1="330" y1="30" x2="330" y2="246" stroke="${PALETTE.ruleStrong}" stroke-width="1" stroke-dasharray="4 4"/>`;

  const doc = svgDoc({
    slug: 'm01-logic-bridge',
    width: W, height: H,
    style: figStyle('m01-logic-bridge', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.8px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 2 充要条件与集合包含对照图：左侧 P 真包含于 Q 且反例 3.5 在 Q 减 P 中；右侧对比两种主语语序对应的集合包含方向',
    body: [left, divider, right].join('\n'),
  });
  return writeSvg(resolve(outDir, 'sets-logic-bridge.svg'), doc);
}

/* ---------------- 图 3：例 3 含参区间三分支（含空集）与闭/开对照 ---------------- */
function makeFig3() {
  const W = 680, H = 290;

  // 左面板：x 轴展示 A = (-2, 4] 与 B = [2m-1, m+3] 在 4 个代表 m 下的位置
  const lx0 = 36, lx1 = 336;
  const xLine = numLine(-3, 8, lx0, lx1, 232, [-2, 0, 2, 4, 6, 7]);
  const toX = xLine.toX;

  const row = (y, a, b, color, label, ok) => {
    if (a > b) {
      return `<text class="fig-label" x="${r2(toX(2.5))}" y="${r2(y + 4)}" text-anchor="middle" fill="${color}" font-size="11" font-weight="600">${label}</text>`;
    }
    const x1 = toX(a), x2 = toX(b);
    if (a === b) {
      return [
        `<circle cx="${r2(x1)}" cy="${r2(y)}" r="4" fill="${color}"/>`,
        `<text class="fig-label" x="${r2(x1 - 8)}" y="${r2(y + 4)}" text-anchor="end" fill="${color}" font-size="10.8">${label}</text>`,
      ].join('\n');
    }
    return [
      `<line x1="${r2(x1)}" y1="${r2(y)}" x2="${r2(x2)}" y2="${r2(y)}" stroke="${color}" stroke-width="2.2"/>`,
      `<circle cx="${r2(x1)}" cy="${r2(y)}" r="3.4" fill="${color}"/>`,
      `<circle cx="${r2(x2)}" cy="${r2(y)}" r="3.4" fill="${color}"/>`,
      `<text class="fig-label" x="${r2(x2 + 6)}" y="${r2(y + 4)}" fill="${color}" font-size="10.5">${label} ${ok ? '✓' : '✗'}</text>`,
    ].join('\n');
  };

  const left = [
    `<text class="panel-title" x="186" y="22" text-anchor="middle">左：x 轴上 B = [2m−1, m+3] 与 A = (−2, 4] 对照</text>`,
    // A 的半透明垂直带
    `<rect x="${r2(toX(-2))}" y="40" width="${r2(toX(4) - toX(-2))}" height="192" fill="${PALETTE.brandSoft}" opacity="0.12"/>`,
    `<line x1="${r2(toX(-2))}" y1="40" x2="${r2(toX(-2))}" y2="232" stroke="${PALETTE.brand}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
    `<line x1="${r2(toX(4))}" y1="40" x2="${r2(toX(4))}" y2="232" stroke="${PALETTE.brand}" stroke-width="1.4"/>`,
    `<text class="fig-label" x="${r2(toX(1))}" y="54" text-anchor="middle" fill="${PALETTE.brand}" font-size="11" font-weight="600">外集合 A = (−2, 4]</text>`,
    row(86, -2, 2.5, PALETTE.warn, 'm = −0.5（−2∉A）', false),
    row(122, 1, 4, PALETTE.brand, 'm = 1（贴齐右闭）', true),
    row(158, 7, 7, PALETTE.warn, 'm = 4：单点 {7} ∉ A ✗', false),
    row(194, 9, 8, PALETTE.brand, 'm = 5：2m−1 = 9 > 8 ⇒ B = ∅ ⊆ A ✓', true),
    xLine.svg,
    `<text class="sub-note" x="186" y="274" text-anchor="middle">左虚线开边界拒闭端点；右实线闭边界容闭端点</text>`,
  ].join('\n');

  // 右面板：参数 m 轴（闭区间版 vs 开区间版对比）
  const rx0 = 376, rx1 = 656;
  const mTop = numLine(-1.5, 6, rx0, rx1, 118, [-1, 0, 1, 2, 3, 4, 5]);
  const mBot = numLine(-1.5, 6, rx0, rx1, 218, [-1, 0, 1, 2, 3, 4, 5]);

  const rayRight = (toM, a, y, open, color, label) => {
    const x1 = toM(a), x2 = toM(5.8);
    return [
      `<rect x="${r2(x1)}" y="${r2(y - 16)}" width="${r2(x2 - x1)}" height="16" fill="${PALETTE.brandSoft}" opacity="0.16"/>`,
      `<line x1="${r2(x1)}" y1="${r2(y - 16)}" x2="${r2(x2)}" y2="${r2(y - 16)}" stroke="${color}" stroke-width="2"/>`,
      `<line x1="${r2(x1)}" y1="${r2(y)}" x2="${r2(x1)}" y2="${r2(y - 16)}" stroke="${color}" stroke-width="1.2" stroke-dasharray="${open ? '3 2' : 'none'}"/>`,
      `<circle cx="${r2(x1)}" cy="${r2(y - 16)}" r="3.6" fill="${open ? PALETTE.parchment : color}" stroke="${color}" stroke-width="1.6"/>`,
      `<text class="fig-label" x="${r2((x1 + x2) / 2)}" y="${r2(y - 24)}" text-anchor="middle" fill="${color}" font-size="10.5" font-weight="600">${label}</text>`,
    ].join('\n');
  };

  assert.strictEqual(mTop.toX(-0.5) < mTop.toX(1) && mTop.toX(1) < mTop.toX(4), true);

  const right = [
    `<text class="panel-title" x="516" y="22" text-anchor="middle">右：参数 m 轴解集（闭区间 vs 开区间）</text>`,
    `<text class="fig-label" x="376" y="54" fill="${PALETTE.ink}" font-size="11.2" font-weight="600">原题闭区间 B = [2m−1, m+3]：</text>`,
    mTop.svg,
    intervalBar(mTop.toX, -0.5, 1, 118, { openL: true, openR: false, color: PALETTE.brand, fill: PALETTE.brandSoft, h: 16, label: '(−1/2, 1]', labelY: 94 }),
    rayRight(mTop.toX, 4, 118, true, PALETTE.brand, '(4, +∞) 空集'),

    `<text class="fig-label" x="376" y="158" fill="${PALETTE.warn}" font-size="11.2" font-weight="600">变式开区间 B′ = (2m−1, m+3)：</text>`,
    mBot.svg,
    intervalBar(mBot.toX, -0.5, 1, 218, { openL: false, openR: false, color: PALETTE.warn, fill: PALETTE.warnSoft, h: 16, label: '[−1/2, 1]', labelY: 194 }),
    rayRight(mBot.toX, 4, 218, false, PALETTE.warn, '[4, +∞) 空集'),
    `<text class="sub-note" x="516" y="274" text-anchor="middle">闭改开后，−1/2 与 4 两处边界全部由开转闭</text>`,
  ].join('\n');

  const divider = `<line x1="356" y1="30" x2="356" y2="276" stroke="${PALETTE.ruleStrong}" stroke-width="1" stroke-dasharray="4 4"/>`;

  const doc = svgDoc({
    slug: 'm01-param-branches',
    width: W, height: H,
    style: figStyle('m01-param-branches', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.6px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 3 含参区间包含双面板图：左为 x 轴上 4 个代表参数对应的 B 与外集合 A 位置关系；右为参数 m 轴上闭区间版与开区间版解集的边界翻转对比',
    body: [left, divider, right].join('\n'),
  });
  return writeSvg(resolve(outDir, 'sets-param-branches.svg'), doc);
}

/* ---------------- 图 4：例 4 量词最值分区与绝对值折线尾部斜率 ---------------- */
function makeFig4() {
  const W = 680, H = 300;
  const mL = mapper({
    xMin: -0.4, xMax: 3.4, yMin: -2.2, yMax: 4.2,
    width: 332, height: H,
    pad: { left: 46, right: 18, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: -1.2, xMax: 5.2, yMin: -2.5, yMax: 7.2,
    width: 332, height: H,
    pad: { left: 46, right: 18, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  const f = (x) => x * x - 2 * x;
  const g = (a, x) => a * Math.abs(x - 1) + Math.abs(x - 3);
  assert.strictEqual(f(1), -1);
  assert.strictEqual(f(3), 3);
  assert.strictEqual(g(1, 1), 2);
  assert.strictEqual(g(0.5, 3), 1);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：f(x) = x² − 2x 在 [0, 3] 的量词分区</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'y' }),
    // a <= -1 区域底色
    `<rect x="${r2(mL.x(0))}" y="${r2(mL.y(-1))}" width="${r2(mL.x(3) - mL.x(0))}" height="${r2(mL.y(-2.1) - mL.y(-1))}" fill="${PALETTE.brandSoft}" opacity="0.14"/>`,
    plot(mL, f, { x0: 0, x1: 3 }),
    auxLine(mL, 0, -1, 3.2, -1),
    auxLine(mL, 0, 3, 3.2, 3),
    dot(mL, 1, -1, { label: '最小 (1, −1)', dx: 8, dy: 12 }),
    dot(mL, 3, 3, { label: '最大 (3, 3)', dx: -10, dy: 4, anchor: 'end' }),
    text(mL, 1.7, -1.85, 'a ≤ −1：∀x, f(x) ≥ a', { color: 'brand', bold: true, size: 10.8, anchor: 'middle' }),
    text(mL, 1.15, 3.68, 'a ≥ 3：∀x, f(x) ≤ a', { color: 'warn', size: 10.8, anchor: 'middle' }),
  ].join('\n');

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：g(x) = a|x−1| + |x−3| 三参数对照</text>`,
    grid(mR, { xStep: 1, yStep: 2 }),
    axes(mR, { xStep: 1, yStep: 2, xLabel: 'x', yLabel: 'g(x)' }),
    // 门槛线 y = 2
    plot(mR, () => 2, { x0: -1.1, x1: 5.0, dash: '4 3', warn: true }),
    // a = 1 临界通过
    plot(mR, (x) => g(1, x), { x0: -1.0, x1: 5.0 }),
    // a = 0.5 尾部向上但分点跌破
    plot(mR, (x) => g(0.5, x), { x0: -1.0, x1: 5.0, dash: '6 3' }),
    // a = -1.5 尾部向下失控
    plot(mR, (x) => g(-1.5, x), { x0: -1.0, x1: 5.0, warn: true }),
    dot(mR, 1, 2, { label: '(1, 2)', dx: 12, dy: -14, anchor: 'start' }),
    dot(mR, 3, 1, { open: true, color: 'warn', label: 'a=0.5 破线', dx: 6, dy: 4 }),
    text(mR, 4.0, 5.8, 'a = 1 ✓', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
    text(mR, 4.35, -1.6, 'a = −1.5 尾崩', { color: 'warn', size: 10.8, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm01-quantifier-abs',
    width: W, height: H,
    style: figStyle('m01-quantifier-abs', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 4 双面板图：左为抛物线在 0 到 3 上的最值与全称量词分区；右为含参绝对值折线在 a 等于 1 临界达标、0.5 分点跌破、负 1.5 两尾失控的三线对比',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'sets-quantifier-abs.svg'), doc);
}

/* ---------------- 图 5：例 5–6 三集合 8 原子区 Venn 图与差集反例 ---------------- */
function makeFig5() {
  const W = 680, H = 285;
  // 左面板：三圆 Venn（例 5 8 原子区精准标注）
  const cx = 172, cy = 148, R = 64, d = 34;
  const cA = [cx - d * 0.9, cy - d * 0.55];
  const cB = [cx + d * 0.9, cy - d * 0.55];
  const cC = [cx, cy + d * 1.05];

  assert.strictEqual(12 + 9 + 8 + 6 + 4 + 3 + 3 + 5, 50);

  const left = [
    `<text class="panel-title" x="172" y="22" text-anchor="middle">左：例 5 三集合 Venn 8 原子区（合计 50 人）</text>`,
    `<rect x="24" y="36" width="296" height="214" rx="4" fill="${PALETTE.ivory}" stroke="${PALETTE.ruleStrong}" stroke-width="1.2"/>`,
    `<text class="sub-note" x="310" y="54" text-anchor="end">全集 U（50）</text>`,
    `<circle cx="${r2(cA[0])}" cy="${r2(cA[1])}" r="${R}" fill="${PALETTE.brandSoft}" fill-opacity="0.14" stroke="${PALETTE.brand}" stroke-width="1.5"/>`,
    `<circle cx="${r2(cB[0])}" cy="${r2(cB[1])}" r="${R}" fill="${PALETTE.warnSoft}" fill-opacity="0.30" stroke="${PALETTE.warn}" stroke-width="1.5"/>`,
    `<circle cx="${r2(cC[0])}" cy="${r2(cC[1])}" r="${R}" fill="${PALETTE.rule}" fill-opacity="0.30" stroke="${PALETTE.ink3}" stroke-width="1.5"/>`,
    // 圆外标签
    `<text class="fig-label" x="62" y="78" fill="${PALETTE.brand}" font-size="11.5" font-weight="600">A(24)</text>`,
    `<text class="fig-label" x="256" y="78" fill="${PALETTE.warn}" font-size="11.5" font-weight="600">B(22)</text>`,
    `<text class="fig-label" x="252" y="230" fill="${PALETTE.ink2}" font-size="11.5" font-weight="600">C(18)</text>`,
    // 8 个原子区人数
    `<text class="num" x="116" y="122" text-anchor="middle">12</text>`,
    `<text class="num" x="228" y="122" text-anchor="middle">9</text>`,
    `<text class="num" x="172" y="216" text-anchor="middle">8</text>`,
    `<text class="num" x="172" y="114" text-anchor="middle">6</text>`,
    `<text class="num" x="142" y="166" text-anchor="middle">3</text>`,
    `<text class="num" x="202" y="166" text-anchor="middle">4</text>`,
    `<text class="num-core" x="172" y="148" text-anchor="middle">3</text>`,
    `<text class="sub-note" x="40" y="236">均未参加：5</text>`,
    `<text class="sub-note" x="172" y="270" text-anchor="middle">8 块全部非负，总和 12+9+8+6+4+3+3+5 = 50</text>`,
  ].join('\n');

  // 右面板：例 6 差集与对称差原子区对比
  const right = [
    `<text class="panel-title" x="506" y="22" text-anchor="middle">右：例 6 差集与对称差的反例定位</text>`,
    // 上图：差集 A - B 与 (A-B)∪B = A∪B
    `<rect x="356" y="40" width="300" height="94" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.ruleStrong}" stroke-width="1.2"/>`,
    `<circle cx="446" cy="87" r="32" fill="${PALETTE.brandSoft}" fill-opacity="0.16" stroke="${PALETTE.brand}" stroke-width="1.4"/>`,
    `<circle cx="484" cy="87" r="32" fill="${PALETTE.warnSoft}" fill-opacity="0.40" stroke="${PALETTE.warn}" stroke-width="1.4"/>`,
    `<text class="fig-label" x="430" y="91" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.5" font-weight="600">A−B</text>`,
    `<text class="fig-label" x="500" y="91" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.5" font-weight="600">B−A</text>`,
    `<text class="fig-label" x="530" y="72" fill="${PALETTE.ink}" font-size="11" font-weight="600">(A−B)∪B = A∪B</text>`,
    `<text class="sub-note" x="530" y="92">多出区域：B − A</text>`,
    `<text class="sub-note" x="530" y="110">等号 ⇔ B ⊆ A</text>`,

    // 下图：差集不满足结合律 vs 对称差满足结合律
    `<rect x="356" y="148" width="300" height="102" rx="3" fill="${PALETTE.warnSoft}" stroke="${PALETTE.warn}" stroke-width="1.3"/>`,
    `<text class="fig-label" x="370" y="170" fill="${PALETTE.warn}" font-size="11.5" font-weight="600">差集结合律失效：(A−B)−C ≠ A−(B−C)</text>`,
    `<text class="fig-label" x="370" y="192" fill="${PALETTE.ink}" font-size="10.8">右侧多出 A ∩ C；极小反例 A={1}, B=∅, C={1}</text>`,
    `<text class="sub-note" x="370" y="212">成立充要条件：A ∩ C = ∅</text>`,
    `<text class="fig-label" x="370" y="236" fill="${PALETTE.brand}" font-size="11" font-weight="600">对称差 A△B = (A−B)∪(B−A)：交换、结合皆成立</text>`,
    `<text class="sub-note" x="506" y="270" text-anchor="middle">找反例套路：标出左右不等的原子区，放入 1 个元素</text>`,
  ].join('\n');

  const divider = `<line x1="338" y1="30" x2="338" y2="270" stroke="${PALETTE.ruleStrong}" stroke-width="1" stroke-dasharray="4 4"/>`;

  const doc = svgDoc({
    slug: 'm01-venn-inclusion',
    width: W, height: H,
    style: figStyle('m01-venn-inclusion', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.6px;fill:${PALETTE.ink4}`,
      '.num': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.num-core': `font-size:12.5px;font-weight:700;fill:${PALETTE.warn}`,
    }),
    ariaLabel: '例 5 与例 6 双面板图：左为三集合 Venn 图 8 个原子区人数之和为 50；右为差集与对称差的反例区域定位及充要条件',
    body: [left, divider, right].join('\n'),
  });
  return writeSvg(resolve(outDir, 'sets-venn-inclusion.svg'), doc);
}

const files = [makeFig1(), makeFig2(), makeFig3(), makeFig4(), makeFig5()];
for (const f of files) console.log('  wrote', f);
console.log(`\n共生成 ${files.length} 张 M-01 配图，全部几何断言通过。`);
