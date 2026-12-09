/**
 * Kami SVG 参数化绘图底座：讲义配图的唯一出口。
 *
 * 设计约束（docs/handout/scaling-plan.md 方案 5）：
 *  - 数据与图形 100% 同源：坐标/曲线/端点/箭头全部由参数生成，不手算像素。
 *  - 配色只来自 PALETTE（与 build.mjs 的 CSS :root 同一组 hex），verify.mjs
 *    的违规色检查（亮蓝/纯红/亮绿/亮紫）因此天然通过。
 *  - 每张图根节点带 id="fig-<slug>"，所有样式经 figStyle() 注入并以
 *    #fig-<slug> 为作用域前缀，满足单文件 HTML 的样式隔离要求。
 *  - 零依赖纯 ESM，Node 18+。
 *
 * 典型用法：
 *   import { PALETTE, mapper, grid, axes, plot, dot, arrow, angleArc,
 *            svgDoc, writeSvg, text } from './svg-kit.mjs';
 *   const m = mapper({ xMin: -1, xMax: 4, yMin: -2, yMax: 3, width: 640, height: 420 });
 *   const body = [
 *     grid(m, { xStep: 1, yStep: 1 }),
 *     axes(m, { xLabel: 'x', yLabel: 'y' }),
 *     plot(m, (x) => x * x - 1, { xMin: -1, xMax: 2 }),
 *     dot(m, 2, 3, { open: true, label: '(2, 3)' }),
 *   ].join('\n');
 *   writeSvg('assets/math/demo.svg', svgDoc({ slug: 'demo', width: 640, height: 420, body }));
 */

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createCamera } from '../../solver-lab/kit/figure.mjs';

/* ---------------- Kami 调色板（与 build.mjs CSS :root 逐字一致） ---------------- */

export const PALETTE = {
  parchment: '#f5f4ed',
  ivory: '#faf9f5',
  ground: '#e9e6dc',
  ink: '#141413',
  ink2: '#3d3d3a',
  ink3: '#504e49',
  ink4: '#6b6a64',
  brand: '#1B365D',
  brandTint: '#EEF2F7',
  tagBg: '#E4ECF5',
  rule: '#e8e6dc',
  ruleSoft: '#e5e3d8',
  ruleStrong: '#d8d4c4',
  warn: '#8b4513',
  warnBg: '#f0e0d8',
  warnSoft: '#f7efe9',
  warnRule: '#dfcabd',
};

export const FONT_SERIF = '"STSong","SimSun",Georgia,serif';
export const FONT_MONO = '"JetBrains Mono",Consolas,"SF Mono","Courier New",monospace';

/* ---------------- 样式注入（#fig-<slug> 作用域隔离） ---------------- */

/**
 * 生成作用域限定的 <style>。rules 里的选择器不需要写前缀，
 * 统一挂在 #fig-<slug> 下；顶层图内公共样式（字体、文字色）已默认给出。
 * @param {string} slug  图的唯一短名（同讲内不得重复）
 * @param {Record<string,string>} [rules]  选择器 → CSS 声明块
 */
export function figStyle(slug, rules = {}) {
  const esc = slug.replace(/[^a-zA-Z0-9_-]/g, '-');
  const base = {
    '': `font-family:${FONT_SERIF};color:${PALETTE.ink}`,
    'text': `font-family:${FONT_SERIF};fill:${PALETTE.ink2}`,
    '.tick-label': `font-family:${FONT_MONO};font-size:10px;fill:${PALETTE.ink4}`,
    '.axis-line': `stroke:${PALETTE.ink3};stroke-width:1.2`,
    '.grid-line': `stroke:${PALETTE.ruleStrong};stroke-width:1;stroke-dasharray:none;opacity:.55`,
    '.curve': `fill:none;stroke:${PALETTE.brand};stroke-width:2;stroke-linecap:round;stroke-linejoin:round`,
    '.curve-warn': `fill:none;stroke:${PALETTE.warn};stroke-width:2;stroke-linecap:round;stroke-linejoin:round`,
    '.aux': `fill:none;stroke:${PALETTE.ink4};stroke-width:1;stroke-dasharray:4 3`,
    '.dot-open': `fill:${PALETTE.parchment};stroke:${PALETTE.brand};stroke-width:1.8`,
    '.dot-closed': `fill:${PALETTE.brand};stroke:${PALETTE.brand};stroke-width:1.8`,
    '.dot-warn-open': `fill:${PALETTE.parchment};stroke:${PALETTE.warn};stroke-width:1.8`,
    '.dot-warn-closed': `fill:${PALETTE.warn};stroke:${PALETTE.warn};stroke-width:1.8`,
    '.fig-label': `font-size:12px`,
    '.arrow': `stroke-width:1.8;stroke-linecap:round`,
  };
  const merged = { ...base, ...rules };
  const body = Object.entries(merged)
    .map(([sel, decl]) => `#fig-${esc}${sel ? ' ' + sel : ''}{${decl}}`)
    .join('\n');
  return `<style>\n${body}\n</style>`;
}

/* ---------------- 坐标映射 ---------------- */

/**
 * 建立数学坐标（x 右、y 上）→ SVG 像素坐标的映射。
 * pad 默认 left 44 / right 16 / top 16 / bottom 32，给轴标签与刻度留位。
 */
export function mapper({ xMin, xMax, yMin, yMax, width, height,
  pad = { left: 44, right: 16, top: 16, bottom: 32 } }) {
  const iw = width - pad.left - pad.right;
  const ih = height - pad.top - pad.bottom;
  if (iw <= 0 || ih <= 0) throw new Error(`svg-kit.mapper: 画布内区为空（${width}x${height}, pad=${JSON.stringify(pad)}）`);
  const x = (v) => pad.left + ((v - xMin) / (xMax - xMin)) * iw;
  const y = (v) => pad.top + ih - ((v - yMin) / (yMax - yMin)) * ih;
  return { x, y, xMin, xMax, yMin, yMax, width, height, pad, iw, ih };
}

const r2 = (v) => Math.round(v * 100) / 100;

/* ---------------- 网格与坐标轴 ---------------- */

/** 网格线。xStep/yStep 为数学坐标步长。 */
export function grid(m, { xStep = 1, yStep = 1 } = {}) {
  const lines = [];
  for (let v = Math.ceil(m.xMin / xStep) * xStep; v <= m.xMax + 1e-9; v += xStep) {
    lines.push(`<line class="grid-line" x1="${r2(m.x(v))}" y1="${r2(m.y(m.yMin))}" x2="${r2(m.x(v))}" y2="${r2(m.y(m.yMax))}"/>`);
  }
  for (let v = Math.ceil(m.yMin / yStep) * yStep; v <= m.yMax + 1e-9; v += yStep) {
    lines.push(`<line class="grid-line" x1="${r2(m.x(m.xMin))}" y1="${r2(m.y(v))}" x2="${r2(m.x(m.xMax))}" y2="${r2(m.y(v))}"/>`);
  }
  return lines.join('\n');
}

/**
 * 坐标轴（含刻度与轴名）。ticks 可省略刻度数字（如图过密）。
 * zeroLine: 为 true 时 x/y 轴都画（默认），false 时只画通过原点的部分已由网格承担。
 */
export function axes(m, { xStep = 1, yStep = 1, xLabel = 'x', yLabel = 'y', ticks = true } = {}) {
  const parts = [];
  const y0 = r2(m.y(0));
  const x0 = r2(m.x(0));
  const yAxisX = Math.min(Math.max(x0, m.pad.left), m.width - m.pad.right);
  const xAxisY = Math.min(Math.max(y0, m.pad.top), m.height - m.pad.bottom);
  // x 轴（水平）
  parts.push(`<line class="axis-line" x1="${r2(m.x(m.xMin))}" y1="${xAxisY}" x2="${r2(m.x(m.xMax))}" y2="${xAxisY}"/>`);
  // y 轴（竖直）
  parts.push(`<line class="axis-line" x1="${yAxisX}" y1="${r2(m.y(m.yMin))}" x2="${yAxisX}" y2="${r2(m.y(m.yMax))}"/>`);
  if (ticks) {
    for (let v = Math.ceil(m.xMin / xStep) * xStep; v <= m.xMax + 1e-9; v += xStep) {
      if (Math.abs(v) < 1e-9) continue;
      parts.push(`<line class="axis-line" x1="${r2(m.x(v))}" y1="${xAxisY - 3}" x2="${r2(m.x(v))}" y2="${xAxisY + 3}"/>`);
      parts.push(`<text class="tick-label" x="${r2(m.x(v))}" y="${Number(xAxisY) + 14}" text-anchor="middle">${fmtNum(v)}</text>`);
    }
    for (let v = Math.ceil(m.yMin / yStep) * yStep; v <= m.yMax + 1e-9; v += yStep) {
      if (Math.abs(v) < 1e-9) continue;
      parts.push(`<line class="axis-line" x1="${Number(yAxisX) - 3}" y1="${r2(m.y(v))}" x2="${Number(yAxisX) + 3}" y2="${r2(m.y(v))}"/>`);
      parts.push(`<text class="tick-label" x="${Number(yAxisX) - 7}" y="${r2(m.y(v)) + 3.5}" text-anchor="end">${fmtNum(v)}</text>`);
    }
    parts.push(`<text class="tick-label" x="${Number(yAxisX) - 7}" y="${Number(xAxisY) + 14}" text-anchor="end">0</text>`);
  }
  parts.push(`<text class="fig-label" x="${r2(m.x(m.xMax)) - 4}" y="${Number(xAxisY) - 8}" text-anchor="end" fill="${PALETTE.ink3}">${xLabel}</text>`);
  parts.push(`<text class="fig-label" x="${Number(yAxisX) + 10}" y="${r2(m.y(m.yMax)) + 12}" fill="${PALETTE.ink3}">${yLabel}</text>`);
  return parts.join('\n');
}

function fmtNum(v) {
  const s = Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-4 && v !== 0) ? v.toExponential(1) : String(r2(v));
  return s.replace('-', '−');
}

/* ---------------- 曲线采样 ---------------- */

/**
 * 函数曲线：在 [x0, x1] 均匀采样 n 点（默认 240），生成 polyline。
 * 超出 y 值域的点被丢弃并断笔（分段函数/渐近线安全）：连续可看点串成折线。
 * @param {object} m   mapper()
 * @param {function} f 数学函数 f(x)
 * @param {object} opt { x0, x1, n, warn, dash, clip }
 */
export function plot(m, f, { x0 = m.xMin, x1 = m.xMax, n = 240, warn = false, dash = null } = {}) {
  if (!(x1 > x0)) throw new Error(`svg-kit.plot: 区间无效 [${x0}, ${x1}]`);
  const pts = [];
  let seg = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = f(x);
    if (Number.isFinite(y) && y >= m.yMin && y <= m.yMax) {
      seg.push(`${r2(m.x(x))},${r2(m.y(y))}`);
    } else if (seg.length) {
      pts.push(seg); seg = [];
    }
  }
  if (seg.length) pts.push(seg);
  const cls = warn ? 'curve-warn' : 'curve';
  return pts
    .filter((s) => s.length >= 2)
    .map((s) => `<polyline class="${cls}"${dash ? ` stroke-dasharray="${dash}"` : ''} points="${s.join(' ')}"/>`)
    .join('\n');
}

/* ---------------- 端点 / 标注 ---------------- */

/**
 * 空心（open）/实心（closed）端点。label 沿 dx,dy 偏移（数学坐标的像素偏移）。
 * color: 'brand'（默认）| 'warn' | 'ink'
 */
export function dot(m, x, y, { open = false, label = null, dx = 8, dy = -10, color = 'brand', anchor = 'start' } = {}) {
  const tone = color === 'warn' ? 'warn-' : '';   // brand/ink 走默认配色
  const cls = `dot-${tone}${open ? 'open' : 'closed'}`;
  const parts = [`<circle class="${cls}" cx="${r2(m.x(x))}" cy="${r2(m.y(y))}" r="4"/>`];
  if (label) {
    parts.push(`<text class="fig-label" x="${r2(m.x(x)) + dx}" y="${r2(m.y(y)) + dy}" text-anchor="${anchor}">${label}</text>`);
  }
  return parts.join('\n');
}

/** 自由文字标注（数学坐标定位）。 */
export function text(m, x, y, str, { dx = 0, dy = 0, size = 12, color = 'ink2', anchor = 'start', bold = false, rotate = 0 } = {}) {
  const px = r2(m.x(x)) + dx;
  const py = r2(m.y(y)) + dy;
  const rot = rotate ? ` transform="rotate(${r2(rotate)} ${r2(px)} ${r2(py)})"` : '';
  return `<text class="fig-label" x="${r2(px)}" y="${r2(py)}" text-anchor="${anchor}" fill="${PALETTE[color] ?? color}" font-size="${size}"${bold ? ' font-weight="600"' : ''}${rot}>${str}</text>`;
}

/** 辅助虚线（水平/竖直/任意两点，数学坐标）。 */
export function auxLine(m, x1, y1, x2, y2) {
  return `<line class="aux" x1="${r2(m.x(x1))}" y1="${r2(m.y(y1))}" x2="${r2(m.x(x2))}" y2="${r2(m.y(y2))}"/>`;
}

export function spatialProjector(points, { width, height, pad = 32, azimuth = 45, elevation = 30 }) {
  if (!points.length || width <= 2 * pad || height <= 2 * pad) {
    throw new RangeError('空间投影需要参考点集与有效画布');
  }
  const camera = createCamera({ azimuth, elevation });
  const projected = camera.projectAll(points);
  const [xs, ys] = [0, 1].map(axis => projected.map(point => point[axis]));
  const spanX = Math.max(...xs) - Math.min(...xs);
  const spanY = Math.max(...ys) - Math.min(...ys);
  const scale = Math.min(spanX ? (width - 2 * pad) / spanX : Infinity, spanY ? (height - 2 * pad) / spanY : Infinity);
  const zoom = Number.isFinite(scale) ? scale : 1;
  const midX = Math.min(...xs) + spanX / 2;
  const midY = Math.min(...ys) + spanY / 2;
  return point => {
    const [x, y] = camera.project(point);
    return [width / 2 + (x - midX) * zoom, height / 2 + (y - midY) * zoom];
  };
}

/* ---------------- 受力图基元（数学坐标任意起点，不经 mapper 也可用） ---------------- */

/**
 * 力箭头。from/to 为 [px, py] SVG 像素坐标（受力图通常自管坐标，不走 mapper）。
 * color: 'brand'（默认）| 'warn' | 'ink3'；label 与字号可调；labelPos 控制标注在箭头哪一侧。
 */
export function forceArrow({ from, to, color = 'brand', width = 1.8, label = null,
  labelDx = 6, labelDy = -6, labelSize = 12, head = 9, anchor = 'start' } = {}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const back = ang + Math.PI;
  const wing = 0.42;
  const hx1 = x2 + head * Math.cos(back + wing);
  const hy1 = y2 + head * Math.sin(back + wing);
  const hx2 = x2 + head * Math.cos(back - wing);
  const hy2 = y2 + head * Math.sin(back - wing);
  const stroke = PALETTE[color] ?? color;
  const parts = [
    `<line class="arrow" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${stroke}" stroke-width="${width}"/>`,
    `<polygon points="${r2(x2)},${r2(y2)} ${r2(hx1)},${r2(hy1)} ${r2(hx2)},${r2(hy2)}" fill="${stroke}"/>`,
  ];
  if (label) {
    parts.push(`<text class="fig-label" x="${r2(x2) + labelDx}" y="${r2(y2) + labelDy}" fill="${stroke}" font-size="${labelSize}" text-anchor="${anchor}">${label}</text>`);
  }
  return parts.join('\n');
}

/**
 * 角度弧线：圆心 c，半径 r（像素），从角 a1 到 a2（弧度，SVG 坐标系顺时针为正）。
 * 可带角名标注（放在弧中点外侧 labelR 处）。
 */
export function angleArc({ c, r, a1, a2, color = 'ink3', label = null, labelR = null, labelSize = 12, dash = null } = {}) {
  const [cx, cy] = c;
  const large = Math.abs(a2 - a1) > Math.PI ? 1 : 0;
  const sweep = a2 > a1 ? 1 : 0;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy + r * Math.sin(a2);
  const mid = (a1 + a2) / 2;
  const lr = labelR ?? r + 12;
  const stroke = PALETTE[color] ?? color;
  const parts = [
    `<path class="aux" d="M ${r2(x1)} ${r2(y1)} A ${r2(r)} ${r2(r)} 0 ${large} ${sweep} ${r2(x2)} ${r2(y2)}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke="${stroke}"/>`,
  ];
  if (label) {
    parts.push(`<text class="fig-label" x="${r2(cx + lr * Math.cos(mid))}" y="${r2(cy + lr * Math.sin(mid)) + 4}" text-anchor="middle" fill="${stroke}" font-size="${labelSize}">${label}</text>`);
  }
  return parts.join('\n');
}

/**
 * 物块矩形（受力图用，像素坐标，w×h，中心 c）。
 * rotate: 绕中心顺时针旋转的角度（度），斜面上的物块取斜面倾角，默认 0 不旋转。
 */
export function block({ c, w = 44, h = 28, label = null, color = 'ink2', fill = PALETTE.ivory, rotate = 0 } = {}) {
  const [cx, cy] = c;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const parts = [
    `<rect x="${r2(x)}" y="${r2(y)}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${PALETTE[color] ?? color}" stroke-width="1.4"/>`,
  ];
  if (label) {
    parts.push(`<text class="fig-label" x="${r2(cx)}" y="${r2(cy) + 4}" text-anchor="middle" fill="${PALETTE[color] ?? color}">${label}</text>`);
  }
  const body = parts.join('\n');
  if (!rotate) return body;
  return `<g transform="rotate(${r2(rotate)} ${r2(cx)} ${r2(cy)})">\n${body}\n</g>`;
}

/** 地面/斜面影线（沿一条线段画短斜杠，像素坐标）。 */
export function hatch({ from, to, n = 8, len = 7, color = 'ink4' } = {}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const stroke = PALETTE[color] ?? color;
  const parts = [`<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${stroke}" stroke-width="1.4"/>`];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    parts.push(`<line x1="${r2(px)}" y1="${r2(py)}" x2="${r2(px - len * Math.cos(ang - Math.PI / 2))}" y2="${r2(py - len * Math.sin(ang - Math.PI / 2))}" stroke="${stroke}" stroke-width="1"/>`);
  }
  return parts.join('\n');
}

/* ---------------- SVG 文档包装与落盘 ---------------- */

/**
 * 组装完整 <svg>。root id="fig-<slug>"；aria-label 必填（可访问性）。
 * @param {object} opt { slug, width, height, body, style, ariaLabel, viewBox }
 */
export function svgDoc({ slug, width, height, body, style = '', ariaLabel }) {
  if (!ariaLabel) throw new Error(`svg-kit.svgDoc: 图 fig-${slug} 缺少 ariaLabel（无障碍要求）`);
  const esc = slug.replace(/[^a-zA-Z0-9_-]/g, '-');
  return `<svg id="fig-${esc}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeAttr(ariaLabel)}" preserveAspectRatio="xMidYMid meet">
${style}
${body}
</svg>`;
}

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 写 SVG 文件（自动建目录），返回写入路径。 */
export function writeSvg(file, doc) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, doc.replace(/\r\n/g, '\n'), 'utf8');
  return file;
}
