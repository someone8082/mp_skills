#!/usr/bin/env node
/**
 * M-03「函数概念与性质：定义域、单调、奇偶、对称、周期」五张同源参数化配图生成脚本。
 * 统一经 svg-kit.mjs 输出 Kami 调色板与 #fig-* 作用域样式，并内嵌几何/数值断言。
 *
 * 图 1：assets/math/func-domain-range.svg        例 1 复合定义域双向映射与分离常数值域
 * 图 2：assets/math/func-mono-parity.svg         例 2 对勾函数单调区与奇函数中心对称
 * 图 3：assets/math/func-abstract-ineq.svg       例 3 偶函数离原点距离比较与定义域交集
 * 图 4：assets/math/func-sym-period.svg          例 5 双对称三角波周期 T=8 与反周期求值
 * 图 5：assets/math/func-coexist-constraints.svg 例 6 不等高双中心纵向漂移与共存速查矩阵
 *
 * 运行：node lecture_notes/scripts/figures-M-03.mjs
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

/* ---------------- 图 1：例 1 复合定义域双向映射与分离常数值域 ---------------- */
function makeFig1() {
  const W = 680, H = 290;
  // 左面板：复合定义域三步流程图（纯矢量卡片 + 箭头）
  const left = [
    `<text class="panel-title" x="166" y="20" text-anchor="middle">左：例 1(1) 复合定义域两步转换</text>`,
    // 盒 1
    `<rect x="26" y="42" width="280" height="48" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.brand}" stroke-width="1.4"/>`,
    `<text class="fig-label" x="166" y="62" text-anchor="middle" fill="${PALETTE.brand}" font-size="11.2" font-weight="600">① 已知 f(2x+1) 定义域：x ∈ [−1, 3]</text>`,
    `<text class="sub-note" x="166" y="80" text-anchor="middle">求括号内像：u = 2x + 1 ∈ [−1, 7] ⇒ Df = [−1, 7]</text>`,
    // 箭头 1
    `<line x1="166" y1="90" x2="166" y2="114" stroke="${PALETTE.ink3}" stroke-width="1.4"/>`,
    `<polygon points="166,118 162,111 170,111" fill="${PALETTE.ink3}"/>`,
    // 盒 2
    `<rect x="26" y="118" width="280" height="52" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.ink2}" stroke-width="1.3"/>`,
    `<text class="fig-label" x="166" y="139" text-anchor="middle" fill="${PALETTE.ink}" font-size="11.2" font-weight="600">② 求 f(x−1) / √(5−x) 联合限制</text>`,
    `<text class="sub-note" x="166" y="159" text-anchor="middle">x − 1 ∈ [−1, 7]（0 ≤ x ≤ 8） 且 5 − x &gt; 0（x &lt; 5）</text>`,
    // 箭头 2
    `<line x1="166" y1="170" x2="166" y2="194" stroke="${PALETTE.ink3}" stroke-width="1.4"/>`,
    `<polygon points="166,198 162,191 170,191" fill="${PALETTE.ink3}"/>`,
    // 盒 3
    `<rect x="26" y="198" width="280" height="46" rx="3" fill="${PALETTE.warnSoft}" stroke="${PALETTE.warn}" stroke-width="1.4"/>`,
    `<text class="fig-label" x="166" y="219" text-anchor="middle" fill="${PALETTE.warn}" font-size="11.5" font-weight="600">③ 取交集：定义域为 [0, 5)</text>`,
    `<text class="sub-note" x="166" y="236" text-anchor="middle">左闭右开：x = 5 使分母为零必须排除</text>`,
    `<text class="sub-note" x="166" y="272" text-anchor="middle">铁律：同一 f 括号内的整体范围永远相同</text>`,
  ].join('\n');

  // 右面板：h(x) = 2 - 3/(x^2 + 2) 值域 [0.5, 2)
  const mR = mapper({
    xMin: -4.2, xMax: 4.2, yMin: 0, yMax: 2.5,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;
  const h = (x) => 2 - 3 / (x * x + 2);
  assert.strictEqual(h(0), 0.5);

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：例 1(3) h(x) = 2 − 3/(x² + 2) 值域</text>`,
    grid(mR, { xStep: 2, yStep: 0.5 }),
    axes(mR, { xStep: 2, yStep: 0.5, xLabel: 'x', yLabel: 'h(x)' }),
    plot(mR, () => 2, { x0: -4.1, x1: -0.65, dash: '5 3', warn: true }),
    plot(mR, () => 2, { x0: 0, x1: 4.1, dash: '5 3', warn: true }),
    plot(mR, h, { x0: -4.0, x1: 4.0 }),
    dot(mR, 0, 0.5, { label: '可达最小 (0, 0.5)', dx: 8, dy: 12 }),
    text(mR, 2.25, 2.2, '渐近线 y = 2（取不到）', { color: 'warn', bold: true, size: 10.5, anchor: 'middle' }),
    text(mR, -2.2, 0.9, '值域 [0.5, 2)', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm03-domain-range',
    width: W, height: H,
    style: figStyle('m03-domain-range', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 1 双面板图：左为复合定义域两步转换流程图得左闭右开区间 0 到 5；右为分离常数函数值域 0.5 到 2 上开下闭图像',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'func-domain-range.svg'), doc);
}

/* ---------------- 图 2：例 2 对勾函数单调区与奇函数中心对称 ---------------- */
function makeFig2() {
  const W = 680, H = 290;
  const mL = mapper({
    xMin: 0, xMax: 6.2, yMin: 2.5, yMax: 8.5,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const mR = mapper({
    xMin: -4.2, xMax: 4.2, yMin: -1.45, yMax: 1.45,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 38 },
  });
  const shiftR = 348;

  const f = (x) => x + 4 / x;
  const g = (x) => (2 ** x - 1) / (2 ** x + 1);
  assert.strictEqual(f(2), 4);
  assert.strictEqual(g(0), 0);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：f(x) = x + 4/x 定义法单调分区</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'f(x)' }),
    plot(mL, f, { x0: 0.56, x1: 2, warn: true }),
    plot(mL, f, { x0: 2, x1: 5.8 }),
    auxLine(mL, 2, 2.5, 2, 4),
    dot(mL, 2, 4, { label: '折点 (2, 4)', dx: 6, dy: 14 }),
    text(mL, 1.35, 7.2, 'x₁x₂ &lt; 4', { color: 'warn', bold: true, size: 10.5, anchor: 'start' }),
    text(mL, 1.35, 6.45, '(0, 2] 递减', { color: 'warn', size: 10.5, anchor: 'start' }),
    text(mL, 4.35, 4.15, 'x₁x₂ &gt; 4', { color: 'brand', bold: true, size: 10.5, anchor: 'middle' }),
    text(mL, 4.35, 3.45, '[2, +∞) 递增', { color: 'brand', size: 10.5, anchor: 'middle' }),
  ].join('\n');

  const rightPanel = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：奇函数 g(x) = (2ˣ − 1)/(2ˣ + 1)</text>`,
    grid(mR, { xStep: 2, yStep: 0.5 }),
    axes(mR, { xStep: 2, yStep: 0.5, xLabel: 'x', yLabel: 'g(x)' }),
    plot(mR, () => 1, { x0: -4.0, x1: -0.65, dash: '4 3', warn: true }),
    plot(mR, () => 1, { x0: 0, x1: 4.0, dash: '4 3', warn: true }),
    plot(mR, () => -1, { x0: -4.0, x1: -0.75, dash: '4 3', warn: true }),
    plot(mR, () => -1, { x0: 0, x1: 4.0, dash: '4 3', warn: true }),
    plot(mR, g, { x0: -4.0, x1: 4.0 }),
    dot(mR, 0, 0, { label: 'g(0) = 0', dx: 10, dy: 14 }),
    text(mR, -2.2, 1.18, 'y = 1', { color: 'warn', size: 10.5, anchor: 'middle' }),
    text(mR, 2.2, -1.22, 'y = −1', { color: 'warn', size: 10.5, anchor: 'middle' }),
    text(mR, 2.2, 0.35, 'g(−x) = −g(x)', { color: 'brand', bold: true, size: 10.5, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm03-mono-parity',
    width: W, height: H,
    style: figStyle('m03-mono-parity', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 2 双面板图：左为对勾函数在 0 到 2 递减与 2 到正无穷递增的差商因子符号；右为奇函数过原点并夹于正负 1 渐近线之间的中心对称曲线',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'func-mono-parity.svg'), doc);
}

/* ---------------- 图 3：例 3 偶函数离原点距离比较与定义域交集 ---------------- */
function makeFig3() {
  const W = 680, H = 285;
  const mL = mapper({
    xMin: -3.5, xMax: 3.5, yMin: -1.4, yMax: 3.1,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 48 },
  });
  const shiftR = 348;

  const f = (x) => Math.log(9 - x * x);
  assert.ok(Math.abs(f(0) - Math.log(9)) < 1e-12);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：偶函数 f(x) = ln(9 − x²) 离原点越近越大</text>`,
    grid(mL, { xStep: 1, yStep: 1 }),
    axes(mL, { xStep: 1, yStep: 1, xLabel: 'x', yLabel: 'f(x)' }),
    auxLine(mL, -3, 0.2, -3, 2.7),
    auxLine(mL, 3, 0.2, 3, 2.7),
    plot(mL, f, { x0: -2.96, x1: 2.96 }),
    dot(mL, 0, Math.log(9), { label: '顶点 (0, ln9)', dx: 10, dy: -6 }),
    dot(mL, 1.0, f(1.0), { color: 'brand' }),
    dot(mL, 2.0, f(2.0), { color: 'warn' }),
    `<text class="fig-label" x="${r2(mL.pad.left + mL.iw / 2)}" y="274" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.5" font-weight="600">|2a−1| &lt; |a+1| &lt; 3 ⇒ a ∈ (0, 2)</text>`,
  ].join('\n');

  // 右面板：例 3(2) 定义域 [-1, 2] 与脱 f 条件 t <= 1 数轴取交得 [-1, 1]
  const lx0 = 36, lx1 = 308;
  const toX = (v) => lx0 + ((v - (-2.5)) / 5.5) * (lx1 - lx0);
  const y1 = 104, y2 = 172, y3 = 228;
  const seg = (a, b, y, color, label, infL = false) => {
    const x1 = infL ? lx0 : toX(a), x2 = toX(b);
    return [
      `<line x1="${r2(x1)}" y1="${y}" x2="${r2(x2)}" y2="${y}" stroke="${color}" stroke-width="2.4"/>`,
      infL ? '' : `<circle cx="${r2(x1)}" cy="${y}" r="3.6" fill="${color}"/>`,
      `<circle cx="${r2(x2)}" cy="${y}" r="3.6" fill="${color}"/>`,
      `<text class="fig-label" x="${r2((x1 + x2) / 2)}" y="${y - 10}" text-anchor="middle" fill="${color}" font-size="11" font-weight="600">${label}</text>`,
    ].join('\n');
  };

  const rightPanel = [
    `<text class="panel-title" x="172" y="18" text-anchor="middle">右：例 3(2) 脱 f 后必须与定义域取交</text>`,
    `<text class="sub-note" x="172" y="44" text-anchor="middle">奇函数 h 在 [−3, 3] 递增：h(2t−1) ≤ h(2−t)</text>`,
    // 交集垂直带 [-1, 1]
    `<rect x="${r2(toX(-1))}" y="68" width="${r2(toX(1) - toX(-1))}" height="160" fill="${PALETTE.brandSoft}" opacity="0.14"/>`,
    seg(-1, 2, y1, PALETTE.ink2, '① 定义域锁死：t ∈ [−1, 2]'),
    seg(-2.5, 1, y2, PALETTE.warn, '② 脱去 h：t ≤ 1', true),
    // 底部数轴
    `<line x1="${lx0}" y1="${y3}" x2="${lx1}" y2="${y3}" stroke="${PALETTE.ink3}" stroke-width="1.2"/>`,
    `<polygon points="${lx1},${y3} ${lx1 - 7},${y3 - 3} ${lx1 - 7},${y3 + 3}" fill="${PALETTE.ink3}"/>`,
    ...[-2, -1, 0, 1, 2].map((v) => [
      `<line x1="${r2(toX(v))}" y1="${y3 - 4}" x2="${r2(toX(v))}" y2="${y3 + 4}" stroke="${PALETTE.ink3}" stroke-width="1"/>`,
      `<text class="fig-tick" x="${r2(toX(v))}" y="${y3 + 16}" text-anchor="middle">${v}</text>`,
    ].join('\n')),
    seg(-1, 1, y3, PALETTE.brand, '③ 交集解集：[−1, 1]'),
    `<text class="sub-note" x="172" y="268" text-anchor="middle">漏查定义域会错写成 (−∞, 1]</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm03-abstract-ineq',
    width: W, height: H,
    style: figStyle('m03-abstract-ineq', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 3 双面板图：左为偶函数 ln(9减x平方) 在正负 3 内越近原点值越大；右为抽象奇函数不等式脱去 f 后与定义域负 1 到 2 取交得负 1 到 1',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'func-abstract-ineq.svg'), doc);
}

/* ---------------- 图 4：例 5 双对称三角波周期 T=8 与反周期求值 ---------------- */
function makeFig4() {
  const W = 660, H = 275;
  const m = mapper({
    xMin: -4.4, xMax: 10.4, yMin: -2.8, yMax: 3.1,
    width: W, height: H,
    pad: { left: 48, right: 20, top: 34, bottom: 38 },
  });
  const f = (x) => {
    let u = ((x % 8) + 8) % 8;
    if (u > 4) u = 8 - u;
    return 2 - u;
  };
  assert.strictEqual(f(0), 2);
  assert.strictEqual(f(2), 0);
  assert.strictEqual(f(4), -2);
  assert.strictEqual(f(8), 2);

  // 用精确折点画三角波，避免锯齿采样误差
  const pts = [-4, 0, 4, 8, 10].map((x) => `${r2(m.x(x))},${r2(m.y(f(x)))}`).join(' ');

  const body = [
    `<text class="panel-title" x="${r2(m.pad.left + m.iw / 2)}" y="18" text-anchor="middle">例 5：偶函数（轴 x = 0）+ 中心 (2, 0) ⇒ 反周期 4、最小正周期 T = 8</text>`,
    grid(m, { xStep: 2, yStep: 1 }),
    axes(m, { xStep: 2, yStep: 1, xLabel: 'x', yLabel: 'f(x)' }),
    // 一个周期 [0, 8] 淡底色
    `<rect x="${r2(m.x(0))}" y="${r2(m.y(2.5))}" width="${r2(m.x(8) - m.x(0))}" height="${r2(m.y(-2.4) - m.y(2.5))}" fill="${PALETTE.brandSoft}" opacity="0.10"/>`,
    `<polyline points="${pts}" fill="none" stroke="${PALETTE.brand}" stroke-width="2"/>`,
    // 标出对称轴 x=0 提示与关键点
    auxLine(m, 0, -2.5, 0, 2.7),
    auxLine(m, 8, -2.5, 8, 2.7),
    dot(m, 0, 2, { label: '(0, 2)', dx: 8, dy: -8 }),
    dot(m, 2, 0, { color: 'warn', label: '中心 (2, 0)', dx: 8, dy: -10 }),
    dot(m, 4, -2, { label: '(4, −2)', dx: 8, dy: 4 }),
    dot(m, 6, 0, { color: 'warn' }),
    dot(m, 8, 2, { label: '(8, 2)', dx: 8, dy: -8 }),
    dot(m, 1, 1, { open: true, color: 'brand' }),
    dot(m, 3, -1, { open: true, color: 'warn', label: 'f(3) = −f(1) = −1', dx: -10, dy: 6, anchor: 'end' }),
    // 顶部周期双箭头标注
    `<line x1="${r2(m.x(0) + 4)}" y1="${r2(m.y(2.65))}" x2="${r2(m.x(8) - 4)}" y2="${r2(m.y(2.65))}" stroke="${PALETTE.brand}" stroke-width="1.3"/>`,
    text(m, 4, 2.75, '一个完整周期 T = 8（每 8 项之和 = 0）', { color: 'brand', bold: true, size: 11, anchor: 'middle' }),
  ].join('\n');

  const doc = svgDoc({
    slug: 'm03-sym-period',
    width: W, height: H,
    style: figStyle('m03-sym-period', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
    }),
    ariaLabel: '例 5 三角波周期图像：关于 y 轴对称且关于点 2 逗号 0 中心对称，形成反周期 4 与最小正周期 8，标注 f(3) 等于负 1',
    body,
  });
  return writeSvg(resolve(outDir, 'func-sym-period.svg'), doc);
}

/* ---------------- 图 5：例 6 不等高双中心纵向漂移与共存速查矩阵 ---------------- */
function makeFig5() {
  const W = 680, H = 290;
  const mL = mapper({
    xMin: -1.4, xMax: 3.4, yMin: -3.2, yMax: 6.8,
    width: 332, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 48 },
  });
  const shiftR = 348;

  const drift = (x) => 2 * x + 0.5 * Math.sin(Math.PI * x);
  assert.strictEqual(drift(0), 0);
  assert.strictEqual(drift(1), 2);
  assert.strictEqual(drift(2), 4);

  const leftPanel = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：例 6(1) 不等高双中心 ⇒ 纵向漂移</text>`,
    grid(mL, { xStep: 1, yStep: 2 }),
    axes(mL, { xStep: 1, yStep: 2, xLabel: 'x', yLabel: 'f(x)' }),
    plot(mL, drift, { x0: -1.25, x1: 3.15 }),
    // 步长阶梯 (0,0) -> (2,0) -> (2,4)
    auxLine(mL, 0, 0, 2, 0),
    auxLine(mL, 2, 0, 2, 4),
    dot(mL, 0, 0, { color: 'warn', label: '中心 (0, 0)', dx: -6, dy: -10, anchor: 'end' }),
    dot(mL, 1, 2, { color: 'warn', label: '中心 (1, 2)', dx: 10, dy: 8 }),
    dot(mL, 2, 4, { color: 'brand', label: '(2, 4)', dx: -8, dy: -8, anchor: 'end' }),
    text(mL, 2.55, 2.1, 'Δy = +4', { color: 'warn', bold: true, size: 11, anchor: 'middle' }),
    `<text class="fig-label" x="${r2(mL.pad.left + mL.iw / 2)}" y="276" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.6" font-weight="600">f(x+2) = f(x) + 4（非周期）</text>`,
  ].join('\n');

  // 右面板：双对称共存与失效速查矩阵（4 行卡片）
  const rows = [
    { y: 42, title: '两对称轴 x = a, x = b', res: '正周期 T = 2|b − a|', color: PALETTE.brand, fill: PALETTE.ivory },
    { y: 98, title: '两等高中心 (a, c), (b, c)', res: '正周期 T = 2|b − a|', color: PALETTE.brand, fill: PALETTE.ivory },
    { y: 154, title: '异横一轴 x = a + 一中心 (b, c)', res: '反周期 2|b−a| ⇒ T = 4|b − a|', color: PALETTE.ink2, fill: PALETTE.ivory },
    { y: 210, title: '失效：不等高双中心 / 同横轴+中心', res: '纵向漂移（无周期） / 退化常函数', color: PALETTE.warn, fill: PALETTE.warnSoft },
  ];
  const rightPanel = [
    `<text class="panel-title" x="166" y="18" text-anchor="middle">右：双对称共存结果与失效速查</text>`,
    ...rows.map((r) => [
      `<rect x="14" y="${r.y}" width="304" height="46" rx="3" fill="${r.fill}" stroke="${r.color}" stroke-width="1.3"/>`,
      `<text class="fig-label" x="26" y="${r.y + 19}" fill="${r.color}" font-size="11" font-weight="600">${r.title}</text>`,
      `<text class="sub-note" x="26" y="${r.y + 37}">${r.res}</text>`,
    ].join('\n')),
    `<text class="sub-note" x="166" y="274" text-anchor="middle">所得 T 仅为一个周期，最小正周期须另行排除</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm03-coexist-constraints',
    width: W, height: H,
    style: figStyle('m03-coexist-constraints', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '例 6 双面板图：左为关于 0 逗号 0 与 1 逗号 2 不等高双中心对称的函数每右移 2 纵向抬升 4 的非周期漂移图；右为双对称共存与失效四类速查卡片',
    body: `<g>${leftPanel}</g>\n<g transform="translate(${shiftR} 0)">${rightPanel}</g>`,
  });
  return writeSvg(resolve(outDir, 'func-coexist-constraints.svg'), doc);
}

const files = [makeFig1(), makeFig2(), makeFig3(), makeFig4(), makeFig5()];
for (const f of files) console.log('  wrote', f);
console.log(`\n共生成 ${files.length} 张 M-03 配图，全部几何断言通过。`);
