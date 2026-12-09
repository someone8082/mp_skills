#!/usr/bin/env node
/**
 * M-08「三角函数与解三角形」五张同源参数化配图生成脚本。
 * 统一经 svg-kit.mjs 输出 Kami 调色板与 #fig-* 作用域样式，并内嵌几何/数值断言。
 *
 * 图 1：assets/math/trig-unit-circle.svg      单位圆象限符号速查与例 1(2) 缩域排除锐角伪解
 * 图 2：assets/math/triangle-splice-lines.svg 例 2 角平分线与中线双拼接 + SSA 两解圆弧机制
 * 图 3：assets/math/trig-phase-roots.svg      例 3 五点读图定解析式与水平线 y=2 交点闭端计数
 * 图 4：assets/math/omega-phase-bands.svg     例 5 相位扇形带双支反求 ω 与零点卡 3 挡 4 边界
 * 图 5：assets/math/triangle-acute-range.svg  例 6 外接圆锐角优弧约束与 b+c、2b+c 偏心峰值
 *
 * 运行：node lecture_notes/scripts/figures-M-08.mjs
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

/* ---------------- 图 1：单位圆象限符号与例 1(2) 缩域证伪 ---------------- */
function makeFig1() {
  const W = 680, H = 304;
  // 左面板：标准单位圆 + 四象限符号速查（纯像素正圆）
  const cxL = 164, cyL = 152, R = 86;
  const a0 = (52 * Math.PI) / 180;
  const px0 = cxL + R * Math.cos(a0), py0 = cyL - R * Math.sin(a0);

  const left = [
    `<text class="panel-title" x="${cxL}" y="18" text-anchor="middle">左：单位圆定义与四象限符号速查</text>`,
    // 坐标轴
    `<line class="axis-line" x1="${cxL - R - 26}" y1="${cyL}" x2="${cxL + R + 28}" y2="${cyL}"/>`,
    `<line class="axis-line" x1="${cxL}" y1="${cyL + R + 20}" x2="${cxL}" y2="${cyL - R - 22}"/>`,
    `<text class="fig-label" x="${cxL + R + 28}" y="${cyL - 6}" text-anchor="end" fill="${PALETTE.ink3}">x</text>`,
    `<text class="fig-label" x="${cxL + 8}" y="${cyL - R - 12}" fill="${PALETTE.ink3}">y</text>`,
    // 单位圆
    `<circle cx="${cxL}" cy="${cyL}" r="${R}" fill="none" stroke="${PALETTE.ink2}" stroke-width="1.5"/>`,
    // 示例角 α 射线与垂线
    `<line x1="${cxL}" y1="${cyL}" x2="${r2(px0)}" y2="${r2(py0)}" stroke="${PALETTE.brand}" stroke-width="2"/>`,
    `<line x1="${r2(px0)}" y1="${r2(py0)}" x2="${r2(px0)}" y2="${cyL}" stroke="${PALETTE.warn}" stroke-width="1.4" stroke-dasharray="4 3"/>`,
    `<line x1="${cxL}" y1="${cyL}" x2="${r2(px0)}" y2="${cyL}" stroke="${PALETTE.brand}" stroke-width="2.2"/>`,
    `<circle cx="${r2(px0)}" cy="${r2(py0)}" r="3.6" fill="${PALETTE.brand}"/>`,
    `<text x="${r2(px0 + 8)}" y="${r2(py0 - 6)}" fill="${PALETTE.brand}" font-size="10" font-weight="600">P(cos α, sin α)</text>`,
    `<text x="${r2(px0 + 5)}" y="${r2((py0 + cyL) / 2 + 4)}" fill="${PALETTE.warn}" font-size="9.6">sin α</text>`,
    `<text x="${r2((cxL + px0) / 2)}" y="${cyL + 13}" text-anchor="middle" fill="${PALETTE.brand}" font-size="9.6">cos α</text>`,
    // 四象限符号角标（置于圆外四角，完全不压圆）
    `<text x="278" y="64" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.2" font-weight="600">Ⅰ：全 +</text>`,
    `<text x="52" y="64" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.2" font-weight="600">Ⅱ：sin +</text>`,
    `<text x="52" y="246" text-anchor="middle" fill="${PALETTE.ink2}" font-size="10.2" font-weight="600">Ⅲ：tan +</text>`,
    `<text x="278" y="246" text-anchor="middle" fill="${PALETTE.ink2}" font-size="10.2" font-weight="600">Ⅳ：cos +</text>`,
    `<text class="sub-note" x="${cxL}" y="${H - 8}" text-anchor="middle">开平方后必须按终边象限核对 cos、sin 符号</text>`,
  ].join('\n');

  // 右面板：例 1(2) 单位圆纵坐标比对（α 与 y=3/5 两交点）
  const shiftR = 344;
  const cxR = 168, cyR = 152, RR = 86;
  const cosA = 5 / 13, sinA = 12 / 13;
  const ax = cxR + RR * cosA, ay = cyR - RR * sinA;
  const y35 = cyR - RR * 0.6;
  const q1x = cxR + RR * 0.8, q2x = cxR - RR * 0.8;
  assert.ok(sinA > 0.6);

  const right = [
    `<text class="panel-title" x="${cxR}" y="18" text-anchor="middle">右：例 1(2) 单位圆缩域锁定 α+β 为钝角</text>`,
    `<line class="axis-line" x1="${cxR - RR - 26}" y1="${cyR}" x2="${cxR + RR + 28}" y2="${cyR}"/>`,
    `<line class="axis-line" x1="${cxR}" y1="${cyR + RR + 20}" x2="${cxR}" y2="${cyR - RR - 22}"/>`,
    `<circle cx="${cxR}" cy="${cyR}" r="${RR}" fill="none" stroke="${PALETTE.ink2}" stroke-width="1.5"/>`,
    // 水平虚线 y = 3/5
    `<line x1="${cxR - RR - 20}" y1="${r2(y35)}" x2="${cxR + RR + 30}" y2="${r2(y35)}" stroke="${PALETTE.warn}" stroke-width="1.3" stroke-dasharray="4 3"/>`,
    `<text x="${cxR + RR + 30}" y="${r2(y35 - 5)}" text-anchor="end" fill="${PALETTE.warn}" font-size="9.6">y = 3/5</text>`,
    // 射线 α (5/13, 12/13)
    `<line x1="${cxR}" y1="${cyR}" x2="${r2(ax)}" y2="${r2(ay)}" stroke="${PALETTE.brand}" stroke-width="2"/>`,
    `<circle cx="${r2(ax)}" cy="${r2(ay)}" r="3.6" fill="${PALETTE.brand}"/>`,
    `<text x="${r2(ax + 8)}" y="${r2(ay - 4)}" fill="${PALETTE.brand}" font-size="10" font-weight="600">α（y = 12/13）</text>`,
    // 第二象限真解 α+β (-4/5, 3/5)
    `<line x1="${cxR}" y1="${cyR}" x2="${r2(q2x)}" y2="${r2(y35)}" stroke="${PALETTE.warn}" stroke-width="2"/>`,
    `<circle cx="${r2(q2x)}" cy="${r2(y35)}" r="4" fill="${PALETTE.warn}"/>`,
    `<text x="${r2(q2x - 8)}" y="${r2(y35 - 20)}" text-anchor="end" fill="${PALETTE.warn}" font-size="10" font-weight="600">唯一解 α+β</text>`,
    `<text x="${r2(q2x - 8)}" y="${r2(y35 - 7)}" text-anchor="end" fill="${PALETTE.warn}" font-size="9.4">cos = −4/5</text>`,
    // 第一象限伪解 (4/5, 3/5) 空心点
    `<circle cx="${r2(q1x)}" cy="${r2(y35)}" r="4" fill="${PALETTE.parchment}" stroke="${PALETTE.ink4}" stroke-width="1.8"/>`,
    `<text x="${r2(q1x + 17)}" y="${r2(y35 + 16)}" text-anchor="start" fill="${PALETTE.ink4}" font-size="9.5">伪解(β&lt;0)</text>`,
    `<text class="sub-note" x="${cxR}" y="${H - 8}" text-anchor="middle">sin(α+β) &lt; sin α ⇒ 第一象限角小于 α，只能取钝角</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm08-unit',
    width: W, height: H,
    style: figStyle('m08-unit', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 1 单位圆双面板图：左图展示单位圆四象限三角函数符号；右图展示例 1 水平线 y 等于 3/5 与单位圆两交点中第一象限伪解小于角 α 故只能取第二象限钝角',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'trig-unit-circle.svg'), doc);
}

/* ---------------- 图 2：例 2 三角形拼接双线 + SSA 两解机制 ---------------- */
function makeFig2() {
  const W = 680, H = 304;
  // 左面板：例 2 真实比例 △ABC（A=(0,0), B=(6,0), C=(2, 2√3)）
  const sc = 40, ox = 44, oy = 232;
  const P = (x, y) => [r2(ox + x * sc), r2(oy - y * sc)];
  const [Ax, Ay] = P(0, 0);
  const [Bx, By] = P(6, 0);
  const [Cx, Cy] = P(2, 2 * Math.sqrt(3));
  const [D1x, D1y] = P(3.6, 1.2 * Math.sqrt(3)); // 角平分线 BD1:D1C = 6:4
  const [D2x, D2y] = P(4, Math.sqrt(3));         // 中点
  assert.ok(Math.abs(Math.hypot(3.6, 1.2 * Math.sqrt(3)) - 12 * Math.sqrt(3) / 5) < 1e-9);

  const left = [
    `<text class="panel-title" x="166" y="18" text-anchor="middle">左：例 2 角平分线 AD₁ 与中线 AD₂ 拼接</text>`,
    // 三角形主体
    `<polygon points="${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}" fill="${PALETTE.ivory}" stroke="${PALETTE.ink2}" stroke-width="1.8"/>`,
    // 角平分线 AD1（brand 实线）与中线 AD2（warn 虚线）
    `<line x1="${Ax}" y1="${Ay}" x2="${D1x}" y2="${D1y}" stroke="${PALETTE.brand}" stroke-width="2"/>`,
    `<line x1="${Ax}" y1="${Ay}" x2="${D2x}" y2="${D2y}" stroke="${PALETTE.warn}" stroke-width="1.8" stroke-dasharray="5 3"/>`,
    // 顶点与分点
    `<circle cx="${Ax}" cy="${Ay}" r="3.2" fill="${PALETTE.ink}"/>`,
    `<circle cx="${Bx}" cy="${By}" r="3.2" fill="${PALETTE.ink}"/>`,
    `<circle cx="${Cx}" cy="${Cy}" r="3.2" fill="${PALETTE.ink}"/>`,
    `<circle cx="${D1x}" cy="${D1y}" r="3.6" fill="${PALETTE.brand}"/>`,
    `<circle cx="${D2x}" cy="${D2y}" r="3.6" fill="${PALETTE.warn}"/>`,
    // 顶点与边标注
    `<text x="${Ax - 12}" y="${Ay + 14}" fill="${PALETTE.ink}" font-size="11" font-weight="600">A(60°)</text>`,
    `<text x="${Bx + 6}" y="${By + 14}" fill="${PALETTE.ink}" font-size="11" font-weight="600">B</text>`,
    `<text x="${Cx - 6}" y="${Cy - 10}" fill="${PALETTE.ink}" font-size="11" font-weight="600">C</text>`,
    `<text x="${r2((Ax + Bx) / 2)}" y="${Ay + 18}" text-anchor="middle" fill="${PALETTE.ink2}" font-size="10.2">c = 6</text>`,
    `<text x="${r2((Ax + Cx) / 2 - 8)}" y="${r2((Ay + Cy) / 2 - 2)}" text-anchor="end" fill="${PALETTE.ink2}" font-size="10.2">b = 4</text>`,
    `<text x="${D1x + 8}" y="${D1y - 10}" fill="${PALETTE.brand}" font-size="10" font-weight="600">D₁（角平分线）</text>`,
    `<text x="${D2x + 9}" y="${D2y + 4}" fill="${PALETTE.warn}" font-size="10" font-weight="600">D₂（中点）</text>`,
    `<text x="122" y="168" text-anchor="middle" fill="${PALETTE.brand}" font-size="9.6">12√3/5</text>`,
    `<text x="166" y="206" fill="${PALETTE.warn}" font-size="9.6">√19</text>`,
    `<text class="sub-note" x="166" y="${H - 8}" text-anchor="middle">角平分线用面积拆和；中线用互补角余弦抵消</text>`,
  ].join('\n');

  // 右面板：SSA 两解机制（A=30°, b=6, a=4 ∈ (3, 6)）
  const shiftR = 344;
  const sc2 = 34, ox2 = 28, oy2 = 228;
  const Q = (x, y) => [r2(ox2 + x * sc2), r2(oy2 - y * sc2)];
  const cX = 3 * Math.sqrt(3), cY = 3;
  const b1X = cX - Math.sqrt(7), b2X = cX + Math.sqrt(7);
  const [qAx, qAy] = Q(0, 0);
  const [qCx, qCy] = Q(cX, cY);
  const [qHx, qHy] = Q(cX, 0);
  const [qB1x, qB1y] = Q(b1X, 0);
  const [qB2x, qB2y] = Q(b2X, 0);
  const [qEndX, qEndY] = Q(8.55, 0);
  // 两段截弧（仅在 B1、B2 交点附近截出圆规弧，避开底边下方标签）
  const rPx = 4 * sc2;
  const arcPt = (deg) => [r2(qCx + rPx * Math.cos((deg * Math.PI) / 180)), r2(qCy + rPx * Math.sin((deg * Math.PI) / 180))];
  const [a1x, a1y] = arcPt(35), [a2x, a2y] = arcPt(51);
  const [a3x, a3y] = arcPt(129), [a4x, a4y] = arcPt(145);

  const right = [
    `<text class="panel-title" x="168" y="18" text-anchor="middle">右：SSA 两解几何机制（b sin A &lt; a &lt; b）</text>`,
    // 底射线 AB
    `<line x1="${qAx}" y1="${qAy}" x2="${qEndX}" y2="${qEndY}" stroke="${PALETTE.ink3}" stroke-width="1.4"/>`,
    `<polygon points="${qEndX + 4},${qEndY} ${qEndX - 3},${qEndY - 3.5} ${qEndX - 3},${qEndY + 3.5}" fill="${PALETTE.ink3}"/>`,
    // 边 AC = 6 与高 CH = 3
    `<line x1="${qAx}" y1="${qAy}" x2="${qCx}" y2="${qCy}" stroke="${PALETTE.ink2}" stroke-width="1.8"/>`,
    `<line x1="${qCx}" y1="${qCy}" x2="${qHx}" y2="${qHy}" stroke="${PALETTE.ink4}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
    // 半径 a = 4 两段圆规截弧与两条解边 CB1、CB2
    `<path d="M ${a1x} ${a1y} A ${rPx} ${rPx} 0 0 1 ${a2x} ${a2y}" fill="none" stroke="${PALETTE.ink4}" stroke-width="1.2" stroke-dasharray="3 3"/>`,
    `<path d="M ${a3x} ${a3y} A ${rPx} ${rPx} 0 0 1 ${a4x} ${a4y}" fill="none" stroke="${PALETTE.ink4}" stroke-width="1.2" stroke-dasharray="3 3"/>`,
    `<line x1="${qCx}" y1="${qCy}" x2="${qB1x}" y2="${qB1y}" stroke="${PALETTE.warn}" stroke-width="2"/>`,
    `<line x1="${qCx}" y1="${qCy}" x2="${qB2x}" y2="${qB2y}" stroke="${PALETTE.brand}" stroke-width="2"/>`,
    `<circle cx="${qAx}" cy="${qAy}" r="3.2" fill="${PALETTE.ink}"/>`,
    `<circle cx="${qCx}" cy="${qCy}" r="3.2" fill="${PALETTE.ink}"/>`,
    `<circle cx="${qB1x}" cy="${qB1y}" r="3.8" fill="${PALETTE.warn}"/>`,
    `<circle cx="${qB2x}" cy="${qB2y}" r="3.8" fill="${PALETTE.brand}"/>`,
    `<text x="${qAx}" y="${qAy + 16}" text-anchor="middle" fill="${PALETTE.ink}" font-size="10.5" font-weight="600">A(30°)</text>`,
    `<text x="${qCx}" y="${qCy - 10}" text-anchor="middle" fill="${PALETTE.ink}" font-size="10.5" font-weight="600">C</text>`,
    `<text x="${qB1x}" y="${qB1y + 16}" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.2" font-weight="600">B₁(钝角)</text>`,
    `<text x="${qB2x}" y="${qB2y + 16}" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.2" font-weight="600">B₂(锐角)</text>`,
    `<text x="${r2((qAx + qCx) / 2 - 14)}" y="${r2((qAy + qCy) / 2 - 8)}" fill="${PALETTE.ink2}" font-size="10">b = 6</text>`,
    `<text x="${qHx + 5}" y="${r2((qCy + qHy) / 2 + 6)}" fill="${PALETTE.ink4}" font-size="9.6">h = 3</text>`,
    `<text x="${r2((qCx + qB2x) / 2 + 12)}" y="${r2((qCy + qB2y) / 2 - 4)}" fill="${PALETTE.brand}" font-size="10" font-weight="600">a = 4</text>`,
    `<text class="sub-note" x="168" y="${H - 8}" text-anchor="middle">正弦反求角须同时核验 B 与 π − B 两支</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm08-tri',
    width: W, height: H,
    style: figStyle('m08-tri', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 2 解三角形双面板图：左图展示例 2 边长 4 与 6 夹角 60 度三角形的角平分线与中线；右图展示已知两边一对角时圆弧与底边相交形成钝角与锐角两个三角形解',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'triangle-splice-lines.svg'), doc);
}

/* ---------------- 图 3：例 3 五点读图与水平线交点闭端计数 ---------------- */
function makeFig3() {
  const W = 680, H = 304;
  // 横坐标单位取 π（u = x/π），清晰避开小数杂乱
  const fPi = (t) => 2 * Math.sin(2 * Math.PI * t + Math.PI / 3) + 1;
  assert.ok(Math.abs(fPi(1 / 12) - 3) < 1e-12 && Math.abs(fPi(7 / 12) + 1) < 1e-12);

  // 左面板：读图定解析式
  const mL = mapper({
    xMin: -0.15, xMax: 1.05, yMin: -1.7, yMax: 3.8,
    width: 326, height: H,
    pad: { left: 42, right: 16, top: 36, bottom: 48 },
  });
  const xTicksL = [
    [0.25, 'π/4'], [0.5, 'π/2'], [0.75, '3π/4'], [1.0, 'π'],
  ].map(([v, lb]) =>
    `<line class="axis-line" x1="${r2(mL.x(v))}" y1="${r2(mL.y(0)) - 3}" x2="${r2(mL.x(v))}" y2="${r2(mL.y(0)) + 3}"/>` +
    `<text class="tick-label" x="${r2(mL.x(v))}" y="${r2(mL.y(0)) + 14}" text-anchor="middle">${lb}</text>`
  ).join('\n');
  const yTicksL = [-1, 1, 2, 3].map((v) =>
    `<line class="axis-line" x1="${r2(mL.x(0)) - 3}" y1="${r2(mL.y(v))}" x2="${r2(mL.x(0)) + 3}" y2="${r2(mL.y(v))}"/>` +
    `<text class="tick-label" x="${r2(mL.x(0)) - 7}" y="${r2(mL.y(v)) + 3.5}" text-anchor="end">${String(v).replace('-', '−')}</text>`
  ).join('\n');

  const left = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：例 3(1) 峰谷读图定 A、D、ω、φ</text>`,
    grid(mL, { xStep: 0.25, yStep: 1 }),
    axes(mL, { xStep: 0.25, yStep: 1, xLabel: 'x', yLabel: 'f(x)', ticks: false }),
    xTicksL, yTicksL,
    `<text class="tick-label" x="${r2(mL.x(0)) - 7}" y="${r2(mL.y(0)) + 14}" text-anchor="end">0</text>`,
    // 中线 y = 1（避开 y 轴）
    auxLine(mL, 0.04, 1, 1.02, 1),
    // 波形
    plot(mL, fPi, { x0: -0.14, x1: 1.02 }),
    // 峰与谷
    dot(mL, 1 / 12, 3),
    dot(mL, 7 / 12, -1, { warn: true }),
    // 半周期跨距示意线
    auxLine(mL, 1 / 12, 3.35, 7 / 12, 3.35),
    text(mL, 0.19, 2.86, '峰 (π/12, 3)', { color: 'brand', bold: true, size: 9.8, anchor: 'start' }),
    text(mL, 7 / 12 + 0.04, -1.25, '谷 (7π/12, −1)', { color: 'warn', bold: true, size: 9.8, anchor: 'start' }),
    text(mL, 4 / 12, 3.54, 'T/2 = π/2', { color: 'ink2', bold: true, size: 9.8, anchor: 'middle' }),
    text(mL, 0.78, 1.30, '中线 y = 1', { color: 'ink4', size: 9.5, anchor: 'end' }),
    `<text class="sub-note" x="${r2(mL.pad.left + mL.iw / 2)}" y="${H - 8}" text-anchor="middle">A = 2, D = 1, ω = 2，代峰点定 φ = π/3</text>`,
  ].join('\n');

  // 右面板：例 3(3) f(x) = 2 在 [0, 5π/4] 上 3 根
  const shiftR = 344;
  const mR = mapper({
    xMin: -0.08, xMax: 1.38, yMin: -1.7, yMax: 3.8,
    width: 334, height: H,
    pad: { left: 42, right: 16, top: 36, bottom: 48 },
  });
  const xTicksR = [
    [0.25, 'π/4'], [0.75, '3π/4'], [1.25, '5π/4'],
  ].map(([v, lb]) =>
    `<line class="axis-line" x1="${r2(mR.x(v))}" y1="${r2(mR.y(0)) - 3}" x2="${r2(mR.x(v))}" y2="${r2(mR.y(0)) + 3}"/>` +
    `<text class="tick-label" x="${r2(mR.x(v))}" y="${r2(mR.y(0)) + 14}" text-anchor="middle">${lb}</text>`
  ).join('\n');
  const yTicksR = [-1, 1, 2, 3].map((v) =>
    `<line class="axis-line" x1="${r2(mR.x(0)) - 3}" y1="${r2(mR.y(v))}" x2="${r2(mR.x(0)) + 3}" y2="${r2(mR.y(v))}"/>` +
    `<text class="tick-label" x="${r2(mR.x(0)) - 7}" y="${r2(mR.y(v)) + 3.5}" text-anchor="end">${String(v).replace('-', '−')}</text>`
  ).join('\n');

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：例 3(3) f(x) = 2 在 [0, 5π/4] 的 3 根</text>`,
    grid(mR, { xStep: 0.25, yStep: 1 }),
    // 区间 [0, 5π/4] 极淡底色
    `<rect x="${r2(mR.x(0))}" y="${r2(mR.y(3.7))}" width="${r2(mR.x(1.25) - mR.x(0))}" height="${r2(mR.y(-1.6) - mR.y(3.7))}" fill="${PALETTE.brandTint}" opacity="0.55"/>`,
    axes(mR, { xStep: 0.25, yStep: 1, xLabel: 'x', yLabel: 'y', ticks: false }),
    xTicksR, yTicksR,
    `<text class="tick-label" x="${r2(mR.x(0)) - 7}" y="${r2(mR.y(0)) + 14}" text-anchor="end">0</text>`,
    // 水平线 y = 2（避开 y 轴）与右边界 x = 5π/4（止于 y=2 上方）
    `<line x1="${r2(mR.x(0.03))}" y1="${r2(mR.y(2))}" x2="${r2(mR.x(1.34))}" y2="${r2(mR.y(2))}" stroke="${PALETTE.warn}" stroke-width="1.5" stroke-dasharray="5 3"/>`,
    auxLine(mR, 1.25, 2.15, 1.25, 3.65),
    // 对称轴 x = 7π/12（止于谷底上方，避开底部标签）
    auxLine(mR, 7 / 12, -1.02, 7 / 12, 2.65),
    plot(mR, fPi, { x0: 0, x1: 1.25 }),
    // 三个实根
    dot(mR, 0.25, 2, { warn: true }),
    dot(mR, 11 / 12, 2, { warn: true }),
    dot(mR, 1.25, 2, { warn: true }),
    text(mR, 0.27, 2.48, 'x₁=π/4', { color: 'warn', bold: true, size: 9.6, anchor: 'start' }),
    text(mR, 11 / 12 - 0.04, 2.48, 'x₂=11π/12', { color: 'warn', bold: true, size: 9.6, anchor: 'end' }),
    text(mR, 1.22, 1.38, 'x₃=5π/4', { color: 'warn', bold: true, size: 9.6, anchor: 'end' }),
    text(mR, 7 / 12, -1.44, '轴 x=7π/12', { color: 'ink4', size: 9.5, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mR.pad.left + mR.iw / 2)}" y="${H - 8}" text-anchor="middle">x₁+x₂ = 7π/6，加闭端点 x₃ = 5π/4 得 29π/12</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm08-phase',
    width: W, height: H,
    style: figStyle('m08-phase', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
      '.tick-label': `font-family:"JetBrains Mono",Consolas,"SF Mono","Courier New",monospace;font-size:10px;fill:${PALETTE.ink4};paint-order:stroke;stroke:${PALETTE.parchment};stroke-width:3px;stroke-linejoin:round`,
    }),
    ariaLabel: '图 3 三角读图与计根双面板图：左图展示峰谷半周期定参数；右图展示水平线 y 等于 2 与波形在闭区间 0 到 5π/4 上的三个交点及对称轴配对',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'trig-phase-roots.svg'), doc);
}

/* ---------------- 图 4：例 5 相位扇形带双支反求 ω 与零点卡 3 挡 4 ---------------- */
function makeFig4() {
  const W = 680, H = 304;
  // 左面板：ω vs 相位 u/π 的双增带扫过图
  const mL = mapper({
    xMin: 0, xMax: 8.2, yMin: -0.6, yMax: 3.0,
    width: 326, height: H,
    pad: { left: 46, right: 16, top: 36, bottom: 48 },
  });
  assert.ok(Math.abs(1 / 3 + 1 / 6 - 0.5) < 1e-12 && Math.abs((1 / 4) * (16 / 3) + 1 / 6 - 1.5) < 1e-12 && Math.abs((1 / 3) * 7 + 1 / 6 - 2.5) < 1e-12);

  const left = [
    `<text class="panel-title" x="${r2(mL.pad.left + mL.iw / 2)}" y="18" text-anchor="middle">左：例 5(1) 相位扇形落入双增带求 ω</text>`,
    // 两条正弦递增带 [-0.5, 0.5] 与 [1.5, 2.5]（淡色横条）
    `<rect x="${r2(mL.x(0))}" y="${r2(mL.y(0.5))}" width="${r2(mL.iw)}" height="${r2(mL.y(-0.5) - mL.y(0.5))}" fill="${PALETTE.tagBg}" opacity="0.65"/>`,
    `<rect x="${r2(mL.x(0))}" y="${r2(mL.y(2.5))}" width="${r2(mL.iw)}" height="${r2(mL.y(1.5) - mL.y(2.5))}" fill="${PALETTE.tagBg}" opacity="0.65"/>`,
    grid(mL, { xStep: 2, yStep: 1 }),
    axes(mL, { xStep: 2, yStep: 1, xLabel: 'ω', yLabel: 'u/π' }),
    // 上下相位射线 uL = w/4 + 1/6, uR = w/3 + 1/6
    plot(mL, (w) => w / 4 + 1 / 6, { x0: 0, x1: 8.1 }),
    plot(mL, (w) => w / 3 + 1 / 6, { x0: 0, x1: 8.1 }),
    // 反例 ω = 2 的竖线段（落入中间白色递减带）与上方指引线
    `<line x1="${r2(mL.x(2))}" y1="${r2(mL.y(2 / 4 + 1 / 6))}" x2="${r2(mL.x(2))}" y2="${r2(mL.y(2 / 3 + 1 / 6))}" stroke="${PALETTE.warn}" stroke-width="3.2"/>`,
    `<line x1="${r2(mL.x(2))}" y1="${r2(mL.y(0.86))}" x2="${r2(mL.x(2))}" y2="${r2(mL.y(1.18))}" stroke="${PALETTE.warn}" stroke-width="1" stroke-dasharray="2 2"/>`,
    // 两段合法 ω 粗条标在横轴上：(0,1] 与 [16/3, 7]
    `<line x1="${r2(mL.x(0.06))}" y1="${r2(mL.y(0))}" x2="${r2(mL.x(1))}" y2="${r2(mL.y(0))}" stroke="${PALETTE.brand}" stroke-width="4"/>`,
    `<line x1="${r2(mL.x(16 / 3))}" y1="${r2(mL.y(0))}" x2="${r2(mL.x(7))}" y2="${r2(mL.y(0))}" stroke="${PALETTE.brand}" stroke-width="4"/>`,
    dot(mL, 1, 0.5),
    dot(mL, 16 / 3, 1.5),
    dot(mL, 7, 2.5),
    text(mL, 3.3, 0.16, 'k=0 增带', { color: 'brand', size: 9.6, anchor: 'middle' }),
    text(mL, 2.5, 2.15, 'k=1 增带 [1.5π, 2.5π]', { color: 'brand', size: 9.6, anchor: 'middle' }),
    text(mL, 1.95, 1.30, 'ω=2 落入减带', { color: 'warn', bold: true, size: 9.6, anchor: 'middle' }),
    text(mL, 6.2, 0.22, '[16/3, 7]', { color: 'brand', bold: true, size: 9.8, anchor: 'middle' }),
    `<text class="sub-note" x="${r2(mL.pad.left + mL.iw / 2)}" y="${H - 8}" text-anchor="middle">射线夹缝整段入增带 ⇒ ω ∈ (0, 1] ∪ [16/3, 7]</text>`,
  ].join('\n');

  // 右面板：例 5(2) 相位右端 uR = ωπ + π/6 在数轴上「卡 3 挡 4」
  const shiftR = 344;
  const sx = (v) => 30 + (v / 4.55) * 282; // v = u/π ∈ [0, 4.55]
  const yBar = 148;

  const right = [
    `<text class="panel-title" x="168" y="18" text-anchor="middle">右：例 5(2) (0, π] 恰有 3 零点（卡 3 挡 4）</text>`,
    // 顶部说明卡片
    `<rect x="24" y="38" width="288" height="44" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.brand}" stroke-width="1.2"/>`,
    `<text x="168" y="56" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.8" font-weight="600">x ∈ (0, π] ⇒ 相位 u ∈ (π/6, ωπ + π/6]</text>`,
    `<text class="sub-note" x="168" y="73" text-anchor="middle">左开右闭：必须含入 π、2π、3π，挡住 4π</text>`,
    // 合法落点带 [3π, 4π)（收窄高度贴近数轴，完全避开上下排标注）
    `<rect x="${r2(sx(3))}" y="${yBar - 9}" width="${r2(sx(4) - sx(3))}" height="18" fill="${PALETTE.warnSoft}" opacity="0.8"/>`,
    `<line x1="${r2(sx(3))}" y1="${yBar - 9}" x2="${r2(sx(3))}" y2="${yBar + 9}" stroke="${PALETTE.warn}" stroke-width="1.8"/>`,
    `<line x1="${r2(sx(4))}" y1="${yBar - 9}" x2="${r2(sx(4))}" y2="${yBar + 9}" stroke="${PALETTE.warn}" stroke-width="1.4" stroke-dasharray="3 2"/>`,
    // 数轴
    `<line x1="22" y1="${yBar}" x2="314" y2="${yBar}" stroke="${PALETTE.ink3}" stroke-width="1.5"/>`,
    `<polygon points="318,${yBar} 311,${yBar - 4} 311,${yBar + 4}" fill="${PALETTE.ink3}"/>`,
    // 端点与零点
    `<circle cx="${r2(sx(1 / 6))}" cy="${yBar}" r="4" fill="${PALETTE.parchment}" stroke="${PALETTE.ink2}" stroke-width="1.8"/>`,
    `<text x="${r2(sx(1 / 6))}" y="${yBar + 20}" text-anchor="middle" fill="${PALETTE.ink2}" font-size="10">π/6</text>`,
    `<text x="${r2(sx(1 / 6))}" y="${yBar - 14}" text-anchor="middle" fill="${PALETTE.ink4}" font-size="9.2">左开</text>`,
    ...[1, 2, 3].map((k) =>
      `<circle cx="${r2(sx(k))}" cy="${yBar}" r="4.2" fill="${PALETTE.brand}"/>` +
      `<text x="${r2(sx(k))}" y="${yBar + 20}" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.2" font-weight="600">${k === 1 ? 'π' : k + 'π'}</text>` +
      `<text x="${r2(sx(k))}" y="${yBar - 13}" text-anchor="middle" fill="${PALETTE.brand}" font-size="9.2">零点${k}</text>`
    ),
    `<circle cx="${r2(sx(4))}" cy="${yBar}" r="4.2" fill="${PALETTE.parchment}" stroke="${PALETTE.warn}" stroke-width="1.8"/>`,
    `<text x="${r2(sx(4))}" y="${yBar + 20}" text-anchor="middle" fill="${PALETTE.warn}" font-size="10.2" font-weight="600">4π</text>`,
    `<text x="${r2(sx(4))}" y="${yBar - 13}" text-anchor="middle" fill="${PALETTE.warn}" font-size="9.2">须排除</text>`,
    // uR 落点标注
    `<text x="${r2(sx(3.5))}" y="${yBar - 30}" text-anchor="middle" fill="${PALETTE.warn}" font-size="10" font-weight="600">uR 合法区</text>`,
    // 底部结论盒
    `<rect x="34" y="198" width="268" height="54" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.warn}" stroke-width="1.3"/>`,
    `<text x="168" y="219" text-anchor="middle" fill="${PALETTE.warn}" font-size="11" font-weight="600">3π ≤ ωπ + π/6 &lt; 4π</text>`,
    `<text x="168" y="240" text-anchor="middle" fill="${PALETTE.ink}" font-size="11" font-weight="600">⇒ 17/6 ≤ ω &lt; 23/6（左闭右开）</text>`,
    `<text class="sub-note" x="168" y="${H - 8}" text-anchor="middle">右端闭区间使 3π 可达而 4π 不可达，边界一字不差</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm08-omega',
    width: W, height: H,
    style: figStyle('m08-omega', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 4 参数 ω 反求双面板图：左图展示相位射线夹缝落入两条递增带得出双支并集解；右图展示右闭相位区间卡住第三个零点 3π 且排除 4π 得左闭右开解集',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'omega-phase-bands.svg'), doc);
}

/* ---------------- 图 5：例 6 外接圆锐角弧约束与 b+c、2b+c 峰值 ---------------- */
function makeFig5() {
  const W = 680, H = 304;
  // 左面板：定边 BC=2√3、定角 A=60° 外接圆（像素正圆 R=84）
  const cx = 166, cy = 154, R = 84;
  const pt = (deg) => {
    const rad = (deg * Math.PI) / 180;
    return [r2(cx + R * Math.cos(rad)), r2(cy - R * Math.sin(rad))];
  };
  const [Bx, By] = pt(-150);
  const [Cx, Cy] = pt(-30);
  const [A0x, A0y] = pt(90);  // 等边峰值
  const [A1x, A1y] = pt(30);  // B=90° 临界（直径 BA1）
  const [A2x, A2y] = pt(150); // C=90° 临界（直径 CA2）

  const left = [
    `<text class="panel-title" x="${cx}" y="18" text-anchor="middle">左：例 6 外接圆定弦定角与锐角优弧</text>`,
    // 整圆淡底
    `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${PALETTE.ruleStrong}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
    // 钝角弧两段（warn 虚线）：-30°..30° 与 150°..210°
    `<path d="M ${Cx} ${Cy} A ${R} ${R} 0 0 0 ${A1x} ${A1y}" fill="none" stroke="${PALETTE.warn}" stroke-width="2" stroke-dasharray="4 3"/>`,
    `<path d="M ${A2x} ${A2y} A ${R} ${R} 0 0 0 ${Bx} ${By}" fill="none" stroke="${PALETTE.warn}" stroke-width="2" stroke-dasharray="4 3"/>`,
    // 锐角弧（brand 实粗弧）：30°..150°
    `<path d="M ${A1x} ${A1y} A ${R} ${R} 0 0 0 ${A2x} ${A2y}" fill="none" stroke="${PALETTE.brand}" stroke-width="3"/>`,
    // 等边三角形 A0BC 与临界直角边 A1B
    `<polygon points="${A0x},${A0y} ${Bx},${By} ${Cx},${Cy}" fill="${PALETTE.brandTint}" opacity="0.45" stroke="${PALETTE.brand}" stroke-width="1.6"/>`,
    `<line x1="${Bx}" y1="${By}" x2="${A1x}" y2="${A1y}" stroke="${PALETTE.warn}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
    `<line x1="${Cx}" y1="${Cy}" x2="${A1x}" y2="${A1y}" stroke="${PALETTE.warn}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
    // 关键点
    `<circle cx="${Bx}" cy="${By}" r="3.4" fill="${PALETTE.ink}"/>`,
    `<circle cx="${Cx}" cy="${Cy}" r="3.4" fill="${PALETTE.ink}"/>`,
    `<circle cx="${A0x}" cy="${A0y}" r="4" fill="${PALETTE.brand}"/>`,
    `<circle cx="${A1x}" cy="${A1y}" r="3.8" fill="${PALETTE.parchment}" stroke="${PALETTE.warn}" stroke-width="1.8"/>`,
    `<circle cx="${A2x}" cy="${A2y}" r="3.8" fill="${PALETTE.parchment}" stroke="${PALETTE.warn}" stroke-width="1.8"/>`,
    `<text x="${A0x}" y="${A0y - 10}" text-anchor="middle" fill="${PALETTE.brand}" font-size="10.2" font-weight="600">锐角弧（等边峰 A₀）</text>`,
    `<text x="${A2x - 8}" y="${A2y - 4}" text-anchor="end" fill="${PALETTE.warn}" font-size="9.5">C=90°</text>`,
    `<text x="${A1x + 8}" y="${A1y - 4}" text-anchor="start" fill="${PALETTE.warn}" font-size="9.5">B=90°</text>`,
    `<text x="${Bx - 12}" y="${By + 14}" fill="${PALETTE.ink}" font-size="10.5" font-weight="600">B</text>`,
    `<text x="${Cx + 6}" y="${Cy + 14}" fill="${PALETTE.ink}" font-size="10.5" font-weight="600">C</text>`,
    `<text x="${cx}" y="${By + 17}" text-anchor="middle" fill="${PALETTE.ink2}" font-size="10.2">定弦 a = 2√3（A = 60°）</text>`,
    `<text x="${Cx + 24}" y="${r2((Cy + A1y) / 2 + 4)}" fill="${PALETTE.warn}" font-size="9.5">钝角弧</text>`,
    `<text class="sub-note" x="${cx}" y="${H - 8}" text-anchor="middle">锐角约束把 A 锁在顶弧：B ∈ (30°, 90°)</text>`,
  ].join('\n');

  // 右面板：B ∈ (0°, 120°) 上 b+c 与 2b+c 的曲线及锐角窗（右留余量避开轴标 B(°)）
  const shiftR = 344;
  const mR = mapper({
    xMin: 0, xMax: 138, yMin: 3, yMax: 11.6,
    width: 334, height: H,
    pad: { left: 44, right: 16, top: 36, bottom: 48 },
  });
  const bc = (deg) => {
    const B = (deg * Math.PI) / 180;
    return 4 * (Math.sin(B) + Math.sin((2 * Math.PI) / 3 - B));
  };
  const bc2 = (deg) => {
    const B = (deg * Math.PI) / 180;
    return 4 * (2 * Math.sin(B) + Math.sin((2 * Math.PI) / 3 - B));
  };
  const bPeak2 = 90 - (Math.atan(Math.sqrt(3) / 5) * 180) / Math.PI; // ~70.89°
  assert.ok(Math.abs(bc(60) - 4 * Math.sqrt(3)) < 1e-9);
  assert.ok(Math.abs(bc2(bPeak2) - 4 * Math.sqrt(7)) < 1e-9);

  const right = [
    `<text class="panel-title" x="${r2(mR.pad.left + mR.iw / 2)}" y="18" text-anchor="middle">右：锐角窗 (30°, 90°) 内 b+c 与 2b+c 范围</text>`,
    // 锐角窗阴影 [30°, 90°]
    `<rect x="${r2(mR.x(30))}" y="${r2(mR.y(11.4))}" width="${r2(mR.x(90) - mR.x(30))}" height="${r2(mR.y(3) - mR.y(11.4))}" fill="${PALETTE.tagBg}" opacity="0.55"/>`,
    grid(mR, { xStep: 30, yStep: 2 }),
    axes(mR, { xStep: 30, yStep: 2, xLabel: 'B(°)', yLabel: '值' }),
    // 锐角窗左右边界虚线
    auxLine(mR, 30, 3.3, 30, 11.4),
    auxLine(mR, 90, 3.3, 90, 11.4),
    // 两条曲线
    plot(mR, bc, { x0: 0, x1: 120 }),
    plot(mR, bc2, { x0: 0, x1: 120, warn: true }),
    // 关键点：峰值与开端点
    dot(mR, 60, 4 * Math.sqrt(3)),
    dot(mR, bPeak2, 4 * Math.sqrt(7), { warn: true }),
    dot(mR, 30, 6, { open: true }),
    dot(mR, 30, 8, { open: true, warn: true }),
    text(mR, 60, 11.05, '峰 4√7≈10.58', { color: 'warn', bold: true, size: 9.8, anchor: 'middle' }),
    text(mR, 106, 9.65, '2b + c', { color: 'warn', bold: true, size: 10.2, anchor: 'middle' }),
    text(mR, 60, 7.55, '峰 4√3≈6.93', { color: 'brand', bold: true, size: 9.8, anchor: 'middle' }),
    text(mR, 108, 5.45, 'b + c', { color: 'brand', bold: true, size: 10.2, anchor: 'middle' }),
    text(mR, 26, 6.0, '6', { color: 'brand', bold: true, size: 9.6, anchor: 'end' }),
    text(mR, 26, 8.2, '8', { color: 'warn', bold: true, size: 9.6, anchor: 'end' }),
    `<text class="sub-note" x="${r2(mR.pad.left + mR.iw / 2)}" y="${H - 8}" text-anchor="middle">b+c ∈ (6, 4√3]；非对称 2b+c ∈ (8, 4√7]（峰偏至 70.9°）</text>`,
  ].join('\n');

  const doc = svgDoc({
    slug: 'm08-range',
    width: W, height: H,
    style: figStyle('m08-range', {
      '.panel-title': `font-size:12px;font-weight:600;fill:${PALETTE.ink}`,
      '.sub-note': `font-size:10.5px;fill:${PALETTE.ink4}`,
    }),
    ariaLabel: '图 5 解三角形锐角域双面板图：左图展示外接圆上锐角弧将顶点 A 锁在顶弧；右图展示锐角窗口 30 度到 90 度内 b 加 c 与 2b 加 c 的取值范围及偏心峰值',
    body: `<g>${left}</g>\n<g transform="translate(${shiftR} 0)">${right}</g>`,
  });
  return writeSvg(resolve(outDir, 'triangle-acute-range.svg'), doc);
}

const files = [makeFig1(), makeFig2(), makeFig3(), makeFig4(), makeFig5()];
for (const f of files) console.log(`✓ 生成 ${f}`);
console.log(`\n✅ M-08 全部 ${files.length} 张同源 Kami 配图生成完毕`);
