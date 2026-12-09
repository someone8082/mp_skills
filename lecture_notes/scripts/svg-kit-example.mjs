/**
 * svg-kit 烟测：生成两张示例 SVG 到 tmp/svgkit/（gitignored），覆盖
 * mapper/grid/axes/plot/dot/text/auxLine/forceArrow/angleArc/block/hatch/svgDoc。
 * 产物仅供人工/截图检查，不入库。用法：node scripts/svg-kit-example.mjs
 */
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, mapper, grid, axes, plot, dot, text, auxLine,
  forceArrow, angleArc, block, hatch, svgDoc, writeSvg, figStyle,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '..', 'tmp', 'svgkit');

/* ---- 图 1：分段函数曲线（数学图标准形态） ---- */
{
  const slug = 'smoke-piecewise';
  const m = mapper({ xMin: -2.5, xMax: 3.5, yMin: -1.5, yMax: 4.5, width: 640, height: 430 });
  const f1 = (x) => x + 1;           // 左支
  const f2 = (x) => (x - 1) ** 2;    // 右支
  const body = [
    grid(m, { xStep: 1, yStep: 1 }),
    axes(m, { xStep: 1, yStep: 1 }),
    plot(m, f1, { x0: -2, x1: 1 }),
    plot(m, f2, { x0: 1, x1: 3.2 }),
    auxLine(m, 1, -1.5, 1, 0),                       // 接缝辅助虚线
    dot(m, 1, 0, { open: true, label: 'f(1) 不取', dx: 6, dy: 14 }),
    dot(m, 1, 2, { open: false, label: 'g(1) = 0', dx: -10, dy: -14, anchor: 'end' }),
    text(m, -1.9, 2.6, 'y = x + 1'),
    text(m, 2.4, 3.4, 'y = (x−1)²'),
  ].join('\n');
  const doc = svgDoc({
    slug, width: 640, height: 430, body,
    style: figStyle(slug),
    ariaLabel: '分段函数：左支一次函数与右支二次函数在 x=1 处的接缝，左端空心右端实心',
  });
  console.log(writeSvg(resolve(out, `${slug}.svg`), doc));
}

/* ---- 图 2：斜面受力图（物理图标准形态） ---- */
{
  const slug = 'smoke-incline-fbd';
  const W = 640, H = 430;
  // 斜面顶点与倾角（30°）
  const apex = [90, 90];
  const foot = [470, 330];
  const ang = Math.atan2(foot[1] - apex[1], foot[0] - apex[0]);
  const s = 0.55;
  const c = [apex[0] + (foot[0] - apex[0]) * s, apex[1] + (foot[1] - apex[1]) * s - 16]; // 物块中心（沿面上方）
  const n = [Math.sin(ang), -Math.cos(ang)]; // 面外法向（屏幕坐标 y 向下，指向右上）
  const scale = 86;
  const G = [0, 1];                           // 重力方向（屏幕坐标 y 向下）
  const fUp = [-Math.cos(ang), -Math.sin(ang)]; // 沿面向上（左上）
  const P = (v, k) => [c[0] + v[0] * k, c[1] + v[1] * k];
  const body = [
    // 斜面三角与地面
    `<polygon points="${apex.join(',')} ${foot.join(',')} ${foot[0]},${apex[1]}" fill="${PALETTE.ivory}" stroke="${PALETTE.ink3}" stroke-width="1.4"/>`,
    hatch({ from: [foot[0], foot[1]], to: [560, foot[1]], n: 9 }),
    hatch({ from: [foot[0], foot[1]], to: [foot[0], apex[1]], n: 6 }),
    block({ c, w: 52, h: 34, label: 'm' }),
    // 三个力：G 竖直向下、N 沿法向、f 沿面向上
    forceArrow({ from: c, to: P(G, scale), color: 'ink3', label: 'G', labelDx: -4, labelDy: 20, anchor: 'end' }),
    forceArrow({ from: c, to: P(n, scale), color: 'brand', label: 'N', labelDx: 12, labelDy: -4 }),
    forceArrow({ from: c, to: P(fUp, scale * 0.72), color: 'warn', label: 'f', labelDx: 16, labelDy: 8 }),
    // 倾角弧：在斜面底角，从水平向左（−π）转到斜边方向（ang−π），夹角恰为 θ
    angleArc({
      c: foot, r: 46, a1: -Math.PI, a2: ang - Math.PI,
      label: 'θ', labelR: 62,
    }),
    text({ x: () => 0, y: () => 0, width: W, height: H, xMin: 0, xMax: W, yMin: 0, yMax: H, pad: { left: 0, right: 0, top: 0, bottom: 0 }, iw: W, ih: H }, 0, 0, '斜面上的物块：重力 G、支持力 N 与摩擦力 f', { dx: 16, dy: H - 14, size: 13 }),
  ].join('\n');
  const doc = svgDoc({
    slug, width: W, height: H, body,
    style: figStyle(slug),
    ariaLabel: '斜面受力图：物块受重力 G、支持力 N 与沿斜面向上的摩擦力 f，底角标 θ',
  });
  console.log(writeSvg(resolve(out, `${slug}.svg`), doc));
}

/* ---- 预览 HTML（截图用） ---- */
const fs = await import('node:fs');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#e9e6dc;display:grid;gap:12px;padding:12px;font-family:serif}
svg{background:#f5f4ed;border:1px solid #d8d4c4;width:640px}
</style></head><body>
${fs.readFileSync(resolve(out, 'smoke-piecewise.svg'), 'utf8')}
${fs.readFileSync(resolve(out, 'smoke-incline-fbd.svg'), 'utf8')}
</body></html>`;
fs.writeFileSync(resolve(out, 'preview.html'), html, 'utf8');
console.log(resolve(out, 'preview.html'));
