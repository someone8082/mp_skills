#!/usr/bin/env node
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, figStyle, mapper, axes, plot, dot, auxLine,
  block, forceArrow, hatch, svgDoc, writeSvg,
} from './svg-kit.mjs';

const W = 620;

function label(x, y, value, { anchor = 'start', size = 15, strong = false, tone = 'ink2' } = {}) {
  const weight = strong ? 600 : 400;
  return '<text class="p07-label" x="' + x + '" y="' + y + '" text-anchor="' + anchor +
    '" style="font-size:' + size + 'px;font-weight:' + weight + ';fill:' + PALETTE[tone] + '">' + value + '</text>';
}

function svg(slug, height, ariaLabel, elements) {
  return svgDoc({
    slug: 'p07-' + slug,
    width: W,
    height,
    body: elements.join('\n'),
    ariaLabel,
    style: figStyle('p07-' + slug, {
      '.energy-conserved': 'fill:none;stroke:' + PALETTE.ink3 + ';stroke-width:1.8;stroke-dasharray:3 4',
      '.track': 'fill:none;stroke:' + PALETTE.ink3 + ';stroke-width:1.4',
    }),
  });
}

function horizontalLine(m, x1, x2, y, className) {
  return '<line class="' + className + '" x1="' + m.x(x1) + '" x2="' + m.x(x2) +
    '" y1="' + m.y(y) + '" y2="' + m.y(y) + '"/>';
}

function vertices(m, points) {
  return points.map(([x, y]) => [m.x(x).toFixed(2), m.y(y).toFixed(2)].join(',')).join(' ');
}

function graphTick(m, x, value) {
  const px = m.x(x);
  const axisY = m.y(0);
  return '<line class="axis-line" x1="' + px + '" x2="' + px + '" y1="' + (axisY - 3) +
    '" y2="' + (axisY + 3) + '"/>' + label(px, axisY + 18, value, { anchor: 'middle', size: 13 });
}

function workGraph() {
  const H = 250;
  const points = [[0, 8], [2, 0], [4, -4], [5, -4]];
  const stripWorks = points.slice(1).map(([x, y], index) => {
    const [leftX, leftY] = points[index];
    return (x - leftX) * (y + leftY) / 2;
  });
  assert.deepEqual(stripWorks, [8, -4, -4]);
  const m = mapper({
    xMin: 0, xMax: 5.45, yMin: -5.4, yMax: 10, width: W, height: H,
    pad: { left: 49, right: 22, top: 17, bottom: 18 },
  });
  const shapes = [
    [[0, 0], points[0], points[1]],
    [points[1], points[2], [4, 0]],
    [[4, 0], points[2], points[3], [5, 0]],
  ];
  return svg('force-displacement', H, '力位移折线及其与横轴之间的三块有向面积', [
    ...shapes.map((shape, i) => '<polygon fill="' + (i === 0 ? PALETTE.brandTint : PALETTE.warnSoft) +
      '" points="' + vertices(m, shape) + '"/>'),
    ...[0, 2, 4, 5].map((x) => graphTick(m, x, String(x))),
    axes(m, { xLabel: 'x (m)', yLabel: 'Fₓ (N)', ticks: false }),
    label(m.x(0) - 8, m.y(8) + 4, '8', { anchor: 'end', size: 13 }),
    label(m.x(0) - 8, m.y(-4) + 4, '−4', { anchor: 'end', size: 13 }),
    auxLine(m, 4, 0, 4, -4), auxLine(m, 5, 0, 5, -4),
    '<polyline class="curve" points="' + vertices(m, points) + '"/>',
    ...points.map(([x, y]) => dot(m, x, y)),
    label(m.x(0.48), m.y(2.7), '正功', { tone: 'brand', anchor: 'middle', strong: true }),
    label(m.x(3.68), m.y(-1.5), '负功', { tone: 'warn', anchor: 'middle', strong: true }),
    label(m.x(4.5), m.y(-2.3), '负功', { tone: 'warn', anchor: 'middle', strong: true }),
  ]);
}

function tractionGraph() {
  const H = 254;
  const power = 20; // kW
  const maxTraction = 4; // kN
  const drag = 1; // kN
  const switchSpeed = power / maxTraction;
  const limitSpeed = power / drag;
  assert.deepEqual([switchSpeed, limitSpeed, power / 10], [5, 20, 2]);
  const m = mapper({
    xMin: 0, xMax: 23.5, yMin: 0, yMax: 5.1, width: W, height: H,
    pad: { left: 50, right: 25, top: 13, bottom: 31 },
  });
  return svg('engine-start', H, '机车牵引力随速率变化，先为4千牛，随后按恒功率降低并趋近阻力', [
    axes(m, { xLabel: 'v (m/s)', yLabel: 'F (kN)', ticks: false }),
    ...[0, switchSpeed, 10, limitSpeed].map((x) => graphTick(m, x, String(x))),
    label(m.x(0) - 9, m.y(maxTraction) + 3, '4', { anchor: 'end', size: 13 }),
    label(m.x(0) - 9, m.y(drag) + 3, '1', { anchor: 'end', size: 13 }),
    horizontalLine(m, 0, 22, drag, 'aux'),
    auxLine(m, switchSpeed, 0, switchSpeed, maxTraction),
    auxLine(m, limitSpeed, 0, limitSpeed, drag),
    horizontalLine(m, 0, switchSpeed, maxTraction, 'curve'),
    plot(m, (v) => power / v, { x0: switchSpeed, x1: limitSpeed }),
    dot(m, switchSpeed, maxTraction), dot(m, 10, power / 10),
    dot(m, limitSpeed, drag, { open: true }),
    label(m.x(2.5), m.y(4.39), '恒牵引力', { anchor: 'middle', tone: 'brand', strong: true }),
    label(m.x(10.5), m.y(2.94), '恒功率', { anchor: 'middle', tone: 'brand', strong: true }),
    label(m.x(2.5), m.y(0.54), '恒阻力', { anchor: 'middle', size: 13 }),
    label(m.x(19.3), m.y(1.63), '极限车速', { anchor: 'middle', size: 13 }),
  ]);
}

function springShape(x1, x2, y) {
  const steps = 14;
  const lead = 8;
  const points = [[x1, y], [x1 + lead, y]];
  for (let index = 1; index <= steps; index += 1) {
    const x = x1 + lead + ((x2 - x1 - 2 * lead) * index) / (steps + 1);
    points.push([x.toFixed(2), y + (index % 2 === 0 ? 7 : -7)]);
  }
  points.push([x2 - lead, y], [x2, y]);
  return '<polyline class="curve" points="' + points.map((point) => point.join(',')).join(' ') + '"/>';
}

function beltAndSpring() {
  const H = 238;
  const blockMass = 2;
  const entrySpeed = 4;
  const beltSpeed = 2;
  const slidingForce = 2;
  const beltLength = 3;
  const springK = 80;
  const exitSpeedSquared = entrySpeed ** 2 - 2 * (slidingForce / blockMass) * beltLength;
  const compression = Math.sqrt(blockMass * exitSpeedSquared / springK);
  assert.equal(compression, 0.5);
  assert.ok(exitSpeedSquared > beltSpeed ** 2);
  const wallX = 577;
  const springStartX = 462;
  const compressedStartX = springStartX + 60 * compression;
  return svg('belt-spring', H, '水平传送带后接固定弹簧，物块先减速滑出，再由原长压至最大形变', [
    '<line class="aux" x1="310" x2="310" y1="25" y2="216"/>',
    label(151, 26, '甲　传送带段', { anchor: 'middle', strong: true }),
    label(465, 26, '乙　光滑压簧段', { anchor: 'middle', strong: true }),
    '<rect x="34" y="127" width="243" height="43" rx="21.5" fill="' + PALETTE.ground +
      '" stroke="' + PALETTE.ink3 + '" stroke-width="1.4"/>',
    block({ c: [103, 112], w: 46, h: 30, label: '物块' }),
    forceArrow({ from: [80, 76], to: [159, 76] }),
    label(119, 64, '起始 4 m/s', { anchor: 'middle', tone: 'brand' }),
    forceArrow({ from: [80, 112], to: [43, 112], color: 'warn' }),
    label(62, 99, 'fₖ', { anchor: 'middle', tone: 'warn' }),
    forceArrow({ from: [123, 148], to: [204, 148] }),
    label(164, 190, '带速 2 m/s', { anchor: 'middle', tone: 'brand' }),
    label(52, 217, '入口', { anchor: 'middle' }),
    label(254, 217, '出口', { anchor: 'middle' }),
    ...[92, 178].flatMap((y) => [
      '<path class="track" d="M 348 ' + (y + 15) + ' H ' + wallX + '"/>',
      hatch({ from: [wallX, y - 23], to: [wallX, y + 15], n: 5, len: 7 }),
    ]),
    block({ c: [springStartX - 23, 92], w: 46, h: 30 }),
    springShape(springStartX, wallX, 92),
    forceArrow({ from: [361, 92], to: [404, 92] }),
    label(509, 60, '接触原长', { anchor: 'middle', tone: 'brand' }),
    block({ c: [compressedStartX - 23, 178], w: 46, h: 30 }),
    springShape(compressedStartX, wallX, 178),
    forceArrow({ from: [compressedStartX - 46, 178], to: [399, 178], color: 'warn' }),
    label(425, 162, 'a 向左', { anchor: 'middle', tone: 'warn' }),
    label(505, 219, '最短，压缩 0.50 m', { anchor: 'middle', tone: 'brand' }),
  ]);
}

function energyPanel({ offset, timeAxis }) {
  const energy = 16;
  const periodQuarter = Math.PI / 8;
  const end = timeAxis ? periodQuarter : 1;
  const mid = timeAxis ? Math.PI / 24 : 0.5;
  const elastic = (s) => energy * (timeAxis ? Math.sin(4 * s) : s) ** 2;
  assert.ok(Math.abs(elastic(mid) - 4) < 1e-10);
  assert.ok(Math.abs(elastic(end) - energy) < 1e-10);
  const m = mapper({
    xMin: 0, xMax: end * 1.14, yMin: 0, yMax: 20, width: 292, height: 234,
    pad: { left: 43, right: 10, top: 49, bottom: 32 },
  });
  return '<g transform="translate(' + offset + ' 0)">' + [
    label(145, 49, timeAxis ? '随时间' : '随压缩量', { anchor: 'middle', strong: true }),
    axes(m, { xLabel: timeAxis ? 't (s)' : 'x (m)', yLabel: 'E (J)', ticks: false }),
    ...[[0, '0'], [mid, timeAxis ? 'π/24' : '0.50'], [end, timeAxis ? 'π/8' : '1.00']]
      .map(([x, value]) => graphTick(m, x, value)),
    ...[4, 12, 16].map((e) => label(m.x(0) - 7, m.y(e) + 4, String(e), { anchor: 'end', size: 12 })),
    auxLine(m, mid, 0, mid, 12),
    horizontalLine(m, 0, end, energy, 'energy-conserved'),
    plot(m, (s) => energy - elastic(s), { x0: 0, x1: end }),
    plot(m, elastic, { x0: 0, x1: end, warn: true, dash: '6 3' }),
    dot(m, mid, 12), dot(m, mid, 4, { color: 'warn' }),
  ].join('\n') + '</g>';
}

function energyGraphs() {
  return svg('energy-slopes', 244, '弹簧首压缩期间的能量位移图与能量时间图，机械能均保持16焦耳', [
    '<path class="curve" d="M 69 16 h 22"/>', label(98, 21, '动能'),
    '<path class="curve-warn" stroke-dasharray="6 3" d="M 224 16 h 22"/>', label(253, 21, '弹性势能'),
    '<path class="energy-conserved" d="M 409 16 h 22"/>', label(438, 21, '机械能'),
    '<line class="aux" x1="309" x2="309" y1="50" y2="230"/>',
    energyPanel({ offset: 0, timeAxis: false }),
    energyPanel({ offset: 313, timeAxis: true }),
  ]);
}

function paperTape() {
  const H = 245;
  const marks = [
    ['O', 0, '0'], ['A', 2.592, '2.592'], ['第 2 点', 5.568, '5.568'],
    ['B', 8.928, '8.928'], ['C', 12.672, '12.672'], ['第 5 点', 16.8, '16.800'],
  ];
  const scale = 30.3;
  const mX = (index) => 52 + scale * marks[index][1];
  const speed = (index) => (marks[index + 1][1] - marks[index - 1][1]) / 100 / 0.04;
  assert.deepEqual([1, 3, 4].map((i) => Number(speed(i).toFixed(3))), [1.392, 1.776, 1.968]);

  function bracket(left, right, y, value, above = false) {
    const x1 = mX(left);
    const x2 = mX(right);
    const cap = above ? 7 : -7;
    return [
      '<path class="track" d="M ' + x1 + ' ' + (y + cap) + ' V ' + y +
        ' H ' + x2 + ' V ' + (y + cap) + '"/>',
      label((x1 + x2) / 2, y + (above ? -7 : 19), value, { anchor: 'middle', size: 14 }),
    ];
  }

  return svg('paper-tape', H, '六个等时间隔纸带点共用原点O，三条括号标出估计A、B和C速度所用的邻点', [
    label(35, 24, '从 O 向下量距（cm）', { strong: true }),
    ...bracket(0, 2, 65, 'A 点估速', true),
    ...bracket(2, 4, 50, 'B 点估速', true),
    '<rect x="29" y="91" width="561" height="72" rx="4" fill="' + PALETTE.ivory +
      '" stroke="' + PALETTE.ruleStrong + '"/>',
    '<path class="aux" d="M 42 123 H 574"/>',
    ...marks.flatMap(([name, , distance], index) => [
      '<circle cx="' + mX(index) + '" cy="123" r="3.8" fill="' + PALETTE.brand + '"/>',
      label(mX(index), 112, name, { anchor: 'middle', size: 13 }),
      label(mX(index), 148, distance, { anchor: 'middle', size: 13 }),
    ]),
    ...bracket(3, 5, 181, 'C 点估速'),
    forceArrow({ from: [52, 212], to: [249, 212] }),
    label(151, 233, '重锤下落方向（沿纸带）', { anchor: 'middle', size: 13 }),
  ]);
}

const figures = [
  ['work-force-displacement.svg', workGraph()],
  ['work-engine-start.svg', tractionGraph()],
  ['work-belt-spring.svg', beltAndSpring()],
  ['work-energy-slopes.svg', energyGraphs()],
  ['work-paper-tape.svg', paperTape()],
];

for (const [name, doc] of figures) {
  assert.match(doc, /id="fig-p07-[a-z-]+"/, name);
  assert.doesNotMatch(doc, /(?:undefined|NaN|Infinity)/, name);
}

if (process.argv.includes('--check')) {
  console.log('P-07: five SVGs passed data and markup assertions.');
} else {
  const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/physics');
  for (const [name, doc] of figures) writeSvg(resolve(outDir, name), doc);
}
