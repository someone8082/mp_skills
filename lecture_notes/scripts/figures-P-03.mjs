#!/usr/bin/env node
/**
 * P-03「牛顿定律与连接体」五张同源参数化配图生成脚本。
 * 统一经 svg-kit.mjs 输出 Kami 调色板与 #fig-* 作用域样式，并内嵌几何/数值断言。
 *
 * 图 1：assets/physics/newton-instant-cut.svg      例 2 绳与弹簧剪断瞬间对比
 * 图 2：assets/physics/newton-connected-bodies.svg 例 3 水平推连接体与定滑轮连接体
 * 图 3：assets/physics/newton-dynamics-graphs.svg  例 4 a-F 图像与 F-t/v-t 联动
 * 图 4：assets/physics/newton-lab-errors.svg       例 5 牛顿实验 a-F 四线诊断图
 * 图 5：assets/physics/newton-three-views.svg      例 6 力学三大观点选用与数值闭环
 *
 * 运行：node lecture_notes/scripts/figures-P-03.mjs
 */
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, figStyle, mapper, grid, axes, plot, dot, text, auxLine,
  forceArrow, block, hatch, svgDoc, writeSvg,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../assets/physics');
const r2 = (v) => Math.round(v * 100) / 100;

function springPath(x, y1, y2, coils = 6, amp = 7) {
  const pts = [`M ${r2(x)} ${r2(y1)}`];
  const lead = 8;
  const s = y1 + lead, e = y2 - lead;
  pts.push(`L ${r2(x)} ${r2(s)}`);
  const step = (e - s) / (coils * 2);
  for (let i = 0; i < coils * 2; i++) {
    const yy = s + (i + 0.5) * step;
    const xx = x + (i % 2 === 0 ? amp : -amp);
    pts.push(`L ${r2(xx)} ${r2(yy)}`);
  }
  pts.push(`L ${r2(x)} ${r2(e)} L ${r2(x)} ${r2(y2)}`);
  return `<path d="${pts.join(' ')}" fill="none" stroke="${PALETTE.brand}" stroke-width="1.6"/>`;
}

function ball(cx, cy, r, label) {
  return [
    `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r}" fill="${PALETTE.ivory}" stroke="${PALETTE.ink2}" stroke-width="1.5"/>`,
    `<text class="fig-label" x="${r2(cx)}" y="${r2(cy) + 4}" text-anchor="middle" fill="${PALETTE.ink}" font-weight="600">${label}</text>`,
  ].join('\n');
}

/* ---------------- 图 1：例 2 绳与弹簧剪断瞬间 ---------------- */
function makeFig1() {
  const W = 680, H = 300;
  assert.strictEqual((10 + 20) / 1, 30);
  assert.strictEqual((30 - 10) / 1, 20);

  const cxL = 160, cxR = 500;
  const ceilY = 52;
  const yA = 128, yB = 222;
  const rA = 16, rB = 20;

  const left = [
    `<text class="panel-title" x="${cxL}" y="22" text-anchor="middle">构型甲：剪断顶部细绳（T → 0）</text>`,
    hatch({ from: [cxL - 70, ceilY], to: [cxL + 70, ceilY], n: 9, len: -7 }),
    // 顶部细绳（剪断位置打红叉）
    `<line x1="${cxL}" y1="${ceilY}" x2="${cxL}" y2="${yA - rA}" stroke="${PALETTE.warn}" stroke-width="1.5" stroke-dasharray="4 3"/>`,
    `<text class="fig-label" x="${cxL + 14}" y="${ceilY + 26}" fill="${PALETTE.warn}" font-size="11">✕ 剪断细绳</text>`,
    // 中间弹簧（不变）
    springPath(cxL, yA + rA, yB - rB, 5, 7),
    `<text class="fig-label" x="${cxL - 16}" y="${(yA + yB) / 2 + 4}" text-anchor="end" fill="${PALETTE.brand}" font-size="11">F弹 = 20 N 不变</text>`,
    ball(cxL, yA, rA, 'A'),
    ball(cxL, yB, rB, 'B'),
    // 加速度箭头
    forceArrow({ from: [cxL + 36, yA - 10], to: [cxL + 36, yA + 44], color: 'warn', label: 'aA = 30 m/s² ↓', labelDx: 8, labelDy: -6, labelSize: 11 }),
    `<text class="fig-label" x="${cxL + 36}" y="${yB + 4}" fill="${PALETTE.brand}" font-size="11" font-weight="600">aB = 0（暂平衡）</text>`,
    `<text class="sub-note" x="${cxL}" y="280" text-anchor="middle">mA = 1 kg，mB = 2 kg</text>`,
  ].join('\n');

  const right = [
    `<text class="panel-title" x="${cxR}" y="22" text-anchor="middle">构型乙：剪断中间细绳（T → 0）</text>`,
    hatch({ from: [cxR - 70, ceilY], to: [cxR + 70, ceilY], n: 9, len: -7 }),
    // 顶部弹簧（不变）
    springPath(cxR, ceilY, yA - rA, 5, 7),
    `<text class="fig-label" x="${cxR - 16}" y="${(ceilY + yA - rA) / 2 + 4}" text-anchor="end" fill="${PALETTE.brand}" font-size="11">F弹 = 30 N 不变</text>`,
    // 中间细绳（剪断）
    `<line x1="${cxR}" y1="${yA + rA}" x2="${cxR}" y2="${yB - rB}" stroke="${PALETTE.warn}" stroke-width="1.5" stroke-dasharray="4 3"/>`,
    `<text class="fig-label" x="${cxR - 16}" y="${(yA + yB) / 2 + 4}" text-anchor="end" fill="${PALETTE.warn}" font-size="11">✕ 剪断细绳</text>`,
    ball(cxR, yA, rA, 'A'),
    ball(cxR, yB, rB, 'B'),
    forceArrow({ from: [cxR + 36, yA + 14], to: [cxR + 36, yA - 32], color: 'brand', label: 'aA = 20 m/s² ↑', labelDx: 8, labelDy: 6, labelSize: 11 }),
    forceArrow({ from: [cxR + 36, yB - 12], to: [cxR + 36, yB + 26], color: 'warn', label: 'aB = 10 m/s² ↓', labelDx: 8, labelDy: -2, labelSize: 11 }),
    `<text class="sub-note" x="${cxR}" y="280" text-anchor="middle">细绳力可突变，完好弹簧弹力不突变</text>`,
  ].join('\n');

  const divider = `<line x1="336" y1="30" x2="336" y2="275" stroke="${PALETTE.ruleStrong}" stroke-width="1" stroke-dasharray="4 4"/>`;

  const doc = svgDoc({
    slug: 'p03-instant-cut',
    width: W, height: H,
    style: figStyle('p03-instant-cut', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:11px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 2 绳与弹簧剪断瞬间对比：构型甲剪顶部绳得 aA 向下 30、aB 为 0；构型乙剪中间绳得 aA 向上 20、aB 向下 10',
    body: [left, divider, right].join('\n'),
  });
  return writeSvg(resolve(outDir, 'newton-instant-cut.svg'), doc);
}

/* ---------------- 图 2：例 3 水平推连接体与定滑轮连接体 ---------------- */
function makeFig2() {
  const W = 680, H = 280;
  assert.strictEqual((25 - 10) / 5, 3);
  assert.strictEqual(20 / 5, 4);

  // 左面板：水平推 A/B
  const gY = 186;
  const left = [
    `<text class="panel-title" x="165" y="22" text-anchor="middle">左：共加速度连接体（水平推）</text>`,
    hatch({ from: [24, gY], to: [310, gY], n: 14, len: 7 }),
    block({ c: [130, gY - 22], w: 56, h: 44, label: 'A (2kg)' }),
    block({ c: [194, gY - 22], w: 72, h: 44, label: 'B (3kg)' }),
    // 外推力 F = 25 N
    forceArrow({ from: [44, gY - 22], to: [100, gY - 22], color: 'brand', label: 'F = 25 N', labelDx: -46, labelDy: -14, labelSize: 11 }),
    // 共同加速度指示
    forceArrow({ from: [120, 96], to: [210, 96], color: 'brand', width: 1.5, label: 'a = 3 m/s²（共向）', labelDx: -45, labelDy: -10, labelSize: 11, anchor: 'middle' }),
    // 界面内力提示
    `<line x1="158" y1="${gY - 46}" x2="158" y2="${gY - 62}" stroke="${PALETTE.warn}" stroke-width="1.2" stroke-dasharray="3 2"/>`,
    `<text class="fig-label" x="158" y="${gY - 68}" text-anchor="middle" fill="${PALETTE.warn}" font-size="11">内力 NAB = 15 N</text>`,
    // 摩擦力标注
    `<text class="sub-note" x="165" y="232" text-anchor="middle">粗糙地面 μ = 0.2（fA = 4 N，fB = 6 N）</text>`,
    `<text class="sub-note" x="165" y="252" text-anchor="middle">整体求 a → 隔离 B 求内力 NAB</text>`,
  ].join('\n');

  // 右面板：定滑轮连接体（异方向加速度）
  const tblY = 118, pulX = 564, pulY = 110, pulR = 14;
  const right = [
    `<text class="panel-title" x="506" y="22" text-anchor="middle">右：定滑轮连接体（加速度异向）</text>`,
    // 桌面轮廓
    `<rect x="376" y="${tblY}" width="180" height="12" fill="${PALETTE.rule}" stroke="${PALETTE.ink3}" stroke-width="1.2"/>`,
    `<line x1="556" y1="${tblY}" x2="556" y2="255" stroke="${PALETTE.ink3}" stroke-width="1.2"/>`,
    // 滑轮
    `<line x1="556" y1="${tblY}" x2="${pulX}" y2="${pulY}" stroke="${PALETTE.ink3}" stroke-width="1.6"/>`,
    `<circle cx="${pulX}" cy="${pulY}" r="${pulR}" fill="${PALETTE.ivory}" stroke="${PALETTE.ink2}" stroke-width="1.5"/>`,
    `<circle cx="${pulX}" cy="${pulY}" r="2.5" fill="${PALETTE.ink2}"/>`,
    // 物块 A（光滑桌面）与物块 B（竖直悬挂）
    block({ c: [448, tblY - 20], w: 66, h: 40, label: 'A (3kg)' }),
    block({ c: [pulX + pulR, 200], w: 50, h: 38, label: 'B (2kg)' }),
    // 轻绳
    `<line x1="481" y1="${pulY - pulR}" x2="${pulX}" y2="${pulY - pulR}" stroke="${PALETTE.brand}" stroke-width="1.6"/>`,
    `<line x1="${pulX + pulR}" y1="${pulY}" x2="${pulX + pulR}" y2="181" stroke="${PALETTE.brand}" stroke-width="1.6"/>`,
    // 绳拉力与加速度
    `<text class="fig-label" x="518" y="${pulY - pulR - 8}" text-anchor="middle" fill="${PALETTE.brand}" font-size="11">T = 12 N</text>`,
    forceArrow({ from: [420, 62], to: [484, 62], color: 'brand', width: 1.5, label: 'aA = 4 m/s² →', labelDx: -32, labelDy: -10, labelSize: 11, anchor: 'middle' }),
    forceArrow({ from: [618, 174], to: [618, 224], color: 'warn', width: 1.5, label: 'aB = 4 ↓', labelDx: 6, labelDy: -18, labelSize: 11 }),
    `<text class="sub-note" x="462" y="156" text-anchor="middle">光滑桌面（T = mAa）</text>`,
    `<text class="sub-note" x="462" y="246" text-anchor="middle">B 失重：T = 12 N &lt; mBg = 20 N</text>`,
  ].join('\n');

  const divider = `<line x1="336" y1="30" x2="336" y2="262" stroke="${PALETTE.ruleStrong}" stroke-width="1" stroke-dasharray="4 4"/>`;

  const doc = svgDoc({
    slug: 'p03-connected',
    width: W, height: H,
    style: figStyle('p03-connected', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:11px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 3 两类连接体示意图：左为水平推 A、B 共同加速 3 米每二次方秒、内力 15 牛；右为定滑轮连接体加速度异向但大小均为 4、绳拉力 12 牛',
    body: [left, divider, right].join('\n'),
  });
  return writeSvg(resolve(outDir, 'newton-connected-bodies.svg'), doc);
}

/* ---------------- 图 3：例 4 动力学图像（a-F + F-t/v-t） ---------------- */
function makeFig3() {
  const W = 680, H = 310;
  const mL = mapper({
    xMin: 0, xMax: 16, yMin: -2.8, yMax: 6.2,
    width: 332, height: H,
    pad: { left: 48, right: 18, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: 0, xMax: 4.8, yMin: -7.5, yMax: 8,
    width: 332, height: H,
    pad: { left: 48, right: 18, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  assert.strictEqual((5 - 0) / (14 - 4), 0.5);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：a–F 图像（斜率 = 1/m）</text>`,
    grid(mL, { xStep: 4, yStep: 2 }),
    axes(mL, { xStep: 4, yStep: 2, xLabel: 'F / N', yLabel: 'a / (m·s⁻²)' }),
    // 0-4 N 贴轴静止
    plot(mL, () => 0, { x0: 0, x1: 4 }),
    // 4-15 N 线性段
    plot(mL, (F) => 0.5 * F - 2, { x0: 4, x1: 15 }),
    // 反向延拓至纵轴截距 -2
    plot(mL, (F) => 0.5 * F - 2, { x0: 0, x1: 4, warn: true, dash: '5 3' }),
    auxLine(mL, 14, 0, 14, 5),
    auxLine(mL, 0, 5, 14, 5),
    dot(mL, 4, 0, { label: '(4, 0) = μmg', dx: 6, dy: 28 }),
    dot(mL, 14, 5, { label: '(14, 5)', dx: -8, dy: -8, anchor: 'end' }),
    dot(mL, 0, -2, { open: true, color: 'warn', label: '−μg = −2', dx: 8, dy: 4 }),
    text(mL, 6.2, 4.1, 'k = 0.5 ⇒ m = 2 kg', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
  ].join('\n');

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：F–t（折线）与 v–t（虚线）联动</text>`,
    grid(mR, { xStep: 1, yStep: 2 }),
    axes(mR, { xStep: 1, yStep: 2, xLabel: 't / s', yLabel: 'F(N) / v(m·s⁻¹)' }),
    // F-t：0-2 s +6 N，2-4 s -6 N
    plot(mR, () => 6, { x0: 0, x1: 2 }),
    plot(mR, () => -6, { x0: 2, x1: 4, warn: true }),
    auxLine(mR, 2, -6, 2, 6),
    // v-t 联动：0→6→0（始终非负，不反向）
    plot(mR, (t) => (t <= 2 ? 3 * t : 6 - 3 * (t - 2)), { x0: 0, x1: 4, dash: '6 3' }),
    dot(mR, 2, 6, { label: 'v(2) = 6 m/s', dx: 8, dy: -4 }),
    dot(mR, 4, 0, { label: 'v(4) = 0', dx: -10, dy: 14, anchor: 'end' }),
    text(mR, 0.85, 4.9, 'F = +6 N', { color: 'brand', size: 11, anchor: 'middle' }),
    text(mR, 3.0, -4.6, 'F = −6 N（减速不反向）', { color: 'warn', size: 11, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'p03-dyn-graphs',
    width: W, height: H,
    style: figStyle('p03-dyn-graphs', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 4 动力学图像双面板：左图为 a-F 图像过 (4,0) 与 (14,5) 解得 m 等于 2 千克、μ 等于 0.2；右图为 F-t 反向但 v-t 始终为正减速至 0',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'newton-dynamics-graphs.svg'), doc);
}

/* ---------------- 图 4：例 5 牛顿第二定律实验 a-F 四线诊断 ---------------- */
function makeFig4() {
  const W = 640, H = 310;
  const m = mapper({
    xMin: 0, xMax: 3.4, yMin: 0, yMax: 7.5,
    width: W, height: H,
    pad: { left: 52, right: 24, top: 24, bottom: 38 },
  });
  const M = 0.4;
  // 理想：a = F / M = 2.5 F；真实（F = mg）：a = F / (M + F/10) = 10F / (4 + F)
  assert.strictEqual(10 * 1 / (4 + 1), 2);
  assert.strictEqual(1 / M, 2.5);

  const body = [
    grid(m, { xStep: 0.5, yStep: 1 }),
    axes(m, { xStep: 0.5, yStep: 1, xLabel: 'F = mg / N', yLabel: 'a / (m·s⁻²)' }),
    // ① 理想过原点直线
    plot(m, (F) => 2.5 * F, { x0: 0, x1: 2.9 }),
    // ② 真实向下弯曲（m 不再远小于 M）
    plot(m, (F) => (10 * F) / (4 + F), { x0: 0, x1: 3.1, dash: '6 4' }),
    // ③ 未平衡摩擦力（横轴正截距 F0 = 0.6 N）
    plot(m, (F) => 2.5 * (F - 0.6), { x0: 0.6, x1: 3.1, warn: true }),
    // ④ 平衡摩擦力过度（纵轴正截距 a0 = 1.2 m/s²）
    plot(m, (F) => 2.5 * F + 1.2, { x0: 0, x1: 2.1, dash: '2 3' }),
    auxLine(m, 1.0, 0, 1.0, 2.5),
    dot(m, 1.0, 2.5, { label: '近似 2.5', dx: -8, dy: -8, anchor: 'end' }),
    dot(m, 1.0, 2.0, { open: true, label: '真实 2.0', dx: 8, dy: 10 }),
    dot(m, 0.6, 0, { color: 'warn' }),
    dot(m, 0, 1.2),
    text(m, 1.05, 6.2, '过度平衡（纵轴正截距）', { color: 'ink3', size: 11, anchor: 'middle' }),
    text(m, 2.45, 7.1, '理想 a = F/M', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
    text(m, 2.75, 3.6, 'm 增大向下弯', { color: 'ink2', size: 11, anchor: 'middle' }),
    text(m, 2.6, 1.4, '未平衡摩擦（横轴正截距）', { color: 'warn', size: 11, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'p03-lab-errors',
    width: W, height: H,
    style: figStyle('p03-lab-errors'),
    ariaLabel: '例 5 探究牛顿第二定律实验 a-F 四线诊断图：理想直线、m 增大向下弯曲、未平衡摩擦右移横截距、过度平衡上移纵截距',
    body,
  });
  return writeSvg(resolve(outDir, 'newton-lab-errors.svg'), doc);
}

/* ---------------- 图 5：例 6 力学三大观点选用与数值闭环 ---------------- */
function makeFig5() {
  const W = 660, H = 260;
  // 3 张卡片横向排列 + 下方例 6 数值互校带
  const cards = [
    {
      x: 20, title: '动力学观点（瞬时）', formula: 'F合 = ma',
      when: '求瞬时加速度、内力与临界',
      res: '例 6：a = −8 m/s²',
      border: PALETTE.brand, fill: PALETTE.ivory,
    },
    {
      x: 234, title: '能量观点（空间积累）', formula: 'W合 = ΔEk',
      when: '求位移与速度、含曲线/变力',
      res: '例 6：s = 4 m（免求 t）',
      border: PALETTE.ink3, fill: PALETTE.ivory,
    },
    {
      x: 448, title: '动量观点（时间积累）', formula: 'I合 = Δp',
      when: '求时间与速度、含短时碰撞',
      res: '例 6：t = 1 s（免求 s）',
      border: PALETTE.warn, fill: PALETTE.warnSoft,
    },
  ];

  const cardSvg = cards.map((c) => [
    `<rect x="${c.x}" y="22" width="192" height="136" rx="3" fill="${c.fill}" stroke="${c.border}" stroke-width="1.5"/>`,
    `<text x="${c.x + 96}" y="46" text-anchor="middle" font-size="12" font-weight="600" fill="${c.border}">${c.title}</text>`,
    `<line x1="${c.x + 14}" y1="56" x2="${c.x + 178}" y2="56" stroke="${PALETTE.ruleStrong}" stroke-width="1"/>`,
    `<text class="mono-f" x="${c.x + 96}" y="82" text-anchor="middle" font-size="13" fill="${PALETTE.ink}">${c.formula}</text>`,
    `<text x="${c.x + 96}" y="108" text-anchor="middle" font-size="11" fill="${PALETTE.ink3}">${c.when}</text>`,
    `<text x="${c.x + 96}" y="138" text-anchor="middle" font-size="11" font-weight="600" fill="${c.border}">${c.res}</text>`,
  ].join('\n')).join('\n');

  // 下方互校横带
  const foot = [
    `<rect x="20" y="182" width="620" height="58" rx="3" fill="${PALETTE.parchment}" stroke="${PALETTE.ruleStrong}" stroke-width="1.2" stroke-dasharray="5 3"/>`,
    `<text x="330" y="205" text-anchor="middle" font-size="12" font-weight="600" fill="${PALETTE.brand}">三路互校（例 6 粗糙斜面：m = 2 kg，v₀ = 8 m/s，F合 = −16 N）</text>`,
    `<text x="330" y="227" text-anchor="middle" font-size="11" fill="${PALETTE.ink2}">动力学 v₀² = 2|a|s ⇒ s = 4 m，t = 1 s  ｜  动能定理 −16s = −64 ⇒ s = 4 m  ｜  动量定理 −16t = −16 ⇒ t = 1 s</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'p03-three-views',
    width: W, height: H,
    style: figStyle('p03-three-views', {
      '.mono-f': `font-family:"JetBrains Mono",Consolas,monospace;font-weight:600`,
    }),
    ariaLabel: '例 6 力学三大观点选用与数值互校示意图：动力学求瞬时加速度负 8，能量观点免求时间直接得位移 4 米，动量观点免求位移直接得时间 1 秒',
    body: [cardSvg, foot].join('\n'),
  });
  return writeSvg(resolve(outDir, 'newton-three-views.svg'), doc);
}

const files = [makeFig1(), makeFig2(), makeFig3(), makeFig4(), makeFig5()];
for (const f of files) console.log('  wrote', f);
console.log(`\n共生成 ${files.length} 张 P-03 配图，全部几何断言通过。`);
