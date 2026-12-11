/** 依据 P-17 题给数据生成五张原图（v1.1：图 1 升级双面板含 I–U 伏安曲线，图 2 补齐六条真实跃迁箭头）。 */
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE, axes, auxLine, dot, figStyle, forceArrow, mapper, plot, svgDoc, text, writeSvg } from './svg-kit.mjs';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'physics');

function write(name, width, height, body, ariaLabel, extraStyles = {}) {
  const slug = 'modern-' + name;
  const style = figStyle(slug, extraStyles);
  console.log(writeSvg(resolve(out, slug + '.svg'), svgDoc({ slug, width, height, style, ariaLabel, body: body.join('\n') })));
}

// 图 1：双面板——左：遏止电压 Us-ν 拟合线（ν0=4.0, h=6.60e-34）；右：光电管 I–U 伏安曲线三束光对照
{
  const W = 620, H = 266;
  const mL = mapper({ xMin: 0, xMax: 11.2, yMin: 0, yMax: 2.95, width: 300, height: H, pad: { left: 48, right: 16, top: 34, bottom: 40 } });
  const pts = [[6, 0.825], [8, 1.65], [10, 2.475]];
  for (const [f, u] of pts) assert.ok(Math.abs(0.4125 * (f - 4) - u) < 1e-12);

  // 右面板偏移到 x=316..620
  const mR = mapper({ xMin: -3.2, xMax: 3.0, yMin: 0, yMax: 48, width: 304, height: H, pad: { left: 26, right: 18, top: 34, bottom: 40 } });
  const shiftR = (svgStr) => `<g transform="translate(316,0)">${svgStr}</g>`;

  // 平滑饱和曲线：I(U) = Im * (1 - exp(-k*(U - (-Us)))) for U >= -Us
  const iuCurve = (Us, Im, k = 1.15) => (u) => {
    if (u < -Us) return 0;
    return Im * (1 - Math.exp(-k * (u + Us))) / (1 - Math.exp(-k * (3.0 + Us)));
  };

  const leftBody = [
    `<text x="160" y="18" text-anchor="middle" style="font-size:13px;font-weight:700">遏止电压随频率变化（h/e 读斜率）</text>`,
    axes(mL, { xStep: 2, yStep: 0.5, xLabel: 'ν / (10¹⁴ Hz)', yLabel: 'Us / V' }),
    plot(mL, f => 0.4125 * (f - 4), { x0: 4, x1: 10.6 }),
    dot(mL, 4, 0, { open: true }),
    text(mL, 4, 0, 'ν₀=4.0', { dx: -6, dy: -12, anchor: 'end', size: 11.5 }),
    ...pts.flatMap(([f, u]) => [
      dot(mL, f, u),
      text(mL, f, u, `(${f}, ${u.toFixed(2)})`, { dx: -7, dy: -8, anchor: 'end', size: 11 }),
    ]),
  ];

  const y0Px = mR.y(0);
  const x0Px = mR.x(0);
  const rightInner = [
    `<text x="152" y="18" text-anchor="middle" style="font-size:13px;font-weight:700">光电管 I–U 曲线（同材三束光）</text>`,
    // 手动绘制带负横轴的清晰十字轴
    `<line class="axis" x1="${mR.x(-3.1).toFixed(1)}" y1="${y0Px.toFixed(1)}" x2="${mR.x(2.9).toFixed(1)}" y2="${y0Px.toFixed(1)}"/>`,
    `<line class="axis" x1="${x0Px.toFixed(1)}" y1="${mR.y(0).toFixed(1)}" x2="${x0Px.toFixed(1)}" y2="${mR.y(46).toFixed(1)}"/>`,
    `<text class="axis-label" x="${mR.x(2.9).toFixed(1)}" y="${(y0Px + 26).toFixed(1)}" text-anchor="end">U / V</text>`,
    `<text class="axis-label" x="${(x0Px - 8).toFixed(1)}" y="${(mR.y(45) + 4).toFixed(1)}" text-anchor="end">I / μA</text>`,
    // 横轴关键刻度：-2.48, -1.65, 0
    `<line class="axis" x1="${mR.x(-2.475).toFixed(1)}" y1="${(y0Px - 3).toFixed(1)}" x2="${mR.x(-2.475).toFixed(1)}" y2="${(y0Px + 3).toFixed(1)}"/>`,
    `<line class="axis" x1="${mR.x(-1.65).toFixed(1)}" y1="${(y0Px - 3).toFixed(1)}" x2="${mR.x(-1.65).toFixed(1)}" y2="${(y0Px + 3).toFixed(1)}"/>`,
    `<text class="tick-label" x="${mR.x(-2.475).toFixed(1)}" y="${(y0Px + 15).toFixed(1)}" text-anchor="middle">−2.48</text>`,
    `<text class="tick-label" x="${mR.x(-1.65).toFixed(1)}" y="${(y0Px + 15).toFixed(1)}" text-anchor="middle">−1.65</text>`,
    `<text class="tick-label" x="${(x0Px + 5).toFixed(1)}" y="${(y0Px + 15).toFixed(1)}" text-anchor="start">0</text>`,
    // 三条曲线：B（ν1 高强，深蓝实线）、A（ν1 低强，细虚线）、C（ν2 更高频低强，赭石实线）
    plot(mR, iuCurve(1.65, 40), { x0: -1.65, x1: 2.7, cls: 'curve' }),
    plot(mR, iuCurve(1.65, 20), { x0: -1.65, x1: 2.7, cls: 'curve-sub' }),
    plot(mR, iuCurve(2.475, 14), { x0: -2.475, x1: 2.7, cls: 'curve-warn' }),
    dot(mR, -1.65, 0, { open: true }),
    dot(mR, -2.475, 0, { open: true, warn: true }),
    // 清晰标注
    text(mR, 1.55, 43.0, 'B：同频高强', { anchor: 'middle', size: 11 }),
    text(mR, 1.55, 23.5, 'A：ν₁ 低强', { anchor: 'middle', size: 11 }),
    text(mR, 1.55, 9.5, 'C：ν₂ 更高频', { anchor: 'middle', size: 11, fill: PALETTE.warn }),
  ].join('\n');

  write('stopping-voltage', W, H, [
    ...leftBody,
    `<line class="aux" x1="308" y1="14" x2="308" y2="${H - 12}"/>`,
    shiftR(rightInner),
  ], '左面板为遏止电压随频率的直线拟合，阈频 4.0×10¹⁴ Hz；右面板为同种材料下三束光的光电管 I–U 曲线对比。', {
    '.curve-sub': `fill:none;stroke:${PALETTE.brand};stroke-width:1.8;stroke-dasharray:6 3`,
  });
}

// 图 2：氢原子能级跃迁图（真正绘制 6 条带箭头的竖向跃迁线 + 电离界 E=0，视觉清晰间距并注明示意）
{
  const W = 580, H = 316;
  const levels = [
    { n: '∞', E: '0（电离界）', y: 46, dash: true },
    { n: '4', E: '−0.85 eV', y: 84 },
    { n: '3', E: '−1.51 eV', y: 132 },
    { n: '2', E: '−3.40 eV', y: 192 },
    { n: '1', E: '−13.60 eV', y: 274 },
  ];
  const yByN = Object.fromEntries(levels.map(l => [l.n, l.y]));
  const xL = 114, xR = 520;

  // 6 条向下跃迁：分三组排布，水平错开保证标签绝不互压
  const transitions = [
    { from: '4', to: '1', x: 164, dE: '12.75', labelY: 224, warn: false },
    { from: '3', to: '1', x: 228, dE: '12.09', labelY: 244, warn: false },
    { from: '2', to: '1', x: 292, dE: '10.20', labelY: 234, warn: false },
    { from: '4', to: '2', x: 368, dE: '2.55', labelY: 158, warn: true },
    { from: '3', to: '2', x: 430, dE: '1.89', labelY: 164, warn: true },
    { from: '4', to: '3', x: 490, dE: '0.66', labelY: 109, warn: false },
  ];
  assert.equal(transitions.length, 6);

  const body = [
    `<text x="${xL}" y="22" text-anchor="start" style="font-size:13px;font-weight:700">氢原子 n=1–4 能级与全部 6 条向下跃迁（纵轴非等比示意，单位 eV）</text>`,
    // 能级水平线与左右标注
    ...levels.flatMap(l => [
      `<line class="${l.dash ? 'aux' : 'lvl'}" x1="${xL}" y1="${l.y}" x2="${xR}" y2="${l.y}"/>`,
      `<text x="${xL - 10}" y="${l.y + 4}" text-anchor="end" style="font-size:12px">${l.E}</text>`,
      `<text x="${xR + 8}" y="${l.y + 4}" text-anchor="start" style="font-size:12px;font-weight:600">n=${l.n}</text>`,
    ]),
    // 6 条真实竖向跃迁箭头 + 带纸色描边留白的光子能量标注
    ...transitions.flatMap(tr => {
      const y1 = yByN[tr.from];
      const y2 = yByN[tr.to];
      return [
        forceArrow({ from: [tr.x, y1 + 2], to: [tr.x, y2 - 2], color: tr.warn ? 'warn' : 'brand', width: 1.9, head: 7 }),
        `<text class="halo" x="${tr.x + 6}" y="${tr.labelY}" text-anchor="start" style="font-size:11.5px;fill:${tr.warn ? PALETTE.warn : PALETTE.ink2}">${tr.dE}</text>`,
      ];
    }),
    // 底部三系分组提示
    `<text x="228" y="302" text-anchor="middle" style="font-size:11.5px;fill:${PALETTE.ink3}">落回 n=1（3 条，紫外区）</text>`,
    `<text x="399" y="302" text-anchor="middle" style="font-size:11.5px;fill:${PALETTE.warn}">落回 n=2（2 条）</text>`,
    `<text x="490" y="302" text-anchor="middle" style="font-size:11.5px;fill:${PALETTE.ink3}">4→3（1 条）</text>`,
  ];

  write('energy-levels', W, H, body, '氢原子 n=1 至 4 四条能级与电离界 E=0，以及 6 条向下跃迁箭头和对应光子能量（eV）。', {
    '.lvl': `fill:none;stroke:${PALETTE.ink2};stroke-width:1.6`,
    '.halo': `paint-order:stroke;stroke:${PALETTE.parchment};stroke-width:4px;stroke-linejoin:round`,
  });
}

// 图 3：符号衰变链（保留原清晰版，补断言）
{
  const m = mapper({ xMin: 0, xMax: 10, yMin: 0, yMax: 6, width: 510, height: 148, pad: { left: 48, right: 32, top: 20, bottom: 36 } });
  const chain = [[224, 90], [220, 88], [216, 86], [216, 87], [216, 88]];
  const names = ['α', 'α', 'β⁻', 'β⁻'];
  const x = i => 2.47 * i;
  write('decay-chain', 510, 148, [
    text(m, 0, 5.2, '核素 (A, Z)'),
    ...chain.map(([a, z], i) => text(m, x(i), 2, '(' + a + ', ' + z + ')', { anchor: 'middle' })),
    ...names.flatMap((name, i) => {
      const start = x(i) + 0.66;
      const end = x(i + 1) - 0.66;
      return [
        forceArrow({ from: [m.x(start), m.y(2) + 2], to: [m.x(end), m.y(2) + 2] }),
        text(m, (start + end) / 2, 3.4, name, { anchor: 'middle' }),
      ];
    }),
  ], '两次 α 和两次 β⁻ 的一条符号衰变链。');
}

// 图 4：带背景半衰期曲线（优化纵轴标签位置，移近 y 轴顶部）
{
  const m = mapper({ xMin: 0, xMax: 24, yMin: 0, yMax: 210, width: 510, height: 258, pad: { left: 52, right: 32, top: 24, bottom: 38 } });
  const total = t => 20 + 160 * 2 ** (-t / 6);
  const times = [0, 6, 12, 18];
  assert.equal(total(18), 40);
  write('decay-background', 510, 258, [
    axes(m, { xStep: 6, yStep: 40, xLabel: '时间 / h', yLabel: '' }),
    text(m, 0.5, 208, '计数率 / (次/分钟)', { anchor: 'start' }),
    plot(m, total),
    auxLine(m, 0, 20, 24, 20),
    text(m, 12, 20, '恒定背景 20', { dy: 12, anchor: 'middle', size: 11.5 }),
    ...times.flatMap(t => [dot(m, t, total(t)), text(m, t, total(t), '(' + t + ', ' + total(t) + ')', { dx: 9, dy: -10, size: 11.5 })]),
  ], '计数率从 180 逐步趋近背景 20；18 小时时恰为每分钟 40 次。');
}

// 图 5：物质波对数尺度（保留原清晰版）
{
  const m = mapper({ xMin: -29, xMax: -8, yMin: 0, yMax: 6, width: 510, height: 174, pad: { left: 48, right: 32, top: 20, bottom: 36 } });
  const entries = [
    { meters: 6.63e-34 / (5e-5 * 0.080), name: '小球 1.66×10⁻²⁸ m', y: 1.0, markerY: 2.5, anchor: 'start' },
    { meters: 6.63e-34 / Math.sqrt(2 * 9.11e-31 * 1.60e-19 * 100), name: '电子 1.23×10⁻¹⁰ m', y: 1.0, markerY: 2.5, anchor: 'end' },
    { meters: 2e-10, name: '晶面间距 2.0×10⁻¹⁰ m', y: 5.4, markerY: 4.2, anchor: 'end' },
  ];
  write('matter-waves', 510, 174, [
    auxLine(m, -29, 3, -8, 3),
    text(m, -29, 5.4, '以米为单位的对数横轴'),
    ...entries.flatMap(({ meters, name, y, markerY, anchor }) => {
      const x = Math.log10(meters);
      return [auxLine(m, x, 3, x, markerY), dot(m, x, markerY, { open: y > 3 }), text(m, x, y, name, { anchor })];
    }),
  ], '按以米为单位的对数尺度标出小球、电子与晶面间距。');
}
