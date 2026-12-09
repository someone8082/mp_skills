#!/usr/bin/env node
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE, figStyle, mapper, axes, plot, dot, auxLine, svgDoc, writeSvg } from './svg-kit.mjs';

const width = 560;
const circuitStyles = {
  '.wire': 'fill:none;stroke:' + PALETTE.ink2 + ';stroke-width:2.2;stroke-linejoin:round',
  '.part': 'fill:' + PALETTE.parchment + ';stroke:' + PALETTE.ink2 + ';stroke-width:2.2',
  '.electrode': 'fill:none;stroke:' + PALETTE.brand + ';stroke-width:3',
  '.junction': 'fill:' + PALETTE.ink2,
};

function label(x, y, value, { anchor = 'start', size = 17, tone = 'ink2', weight = 400 } = {}) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor +
    '" style="font-size:' + size + 'px;fill:' + PALETTE[tone] + ';font-weight:' + weight + '">' + value + '</text>';
}

function figure(slug, height, description, parts) {
  const scoped = 'p11-' + slug;
  return svgDoc({
    slug: scoped,
    width,
    height,
    ariaLabel: description,
    body: parts.join('\n'),
    style: figStyle(scoped, circuitStyles),
  });
}

function wire(data, kind = 'wire') {
  return '<path class="' + kind + '" d="' + data + '"/>';
}

function node(x, y) {
  return '<circle class="junction" cx="' + x + '" cy="' + y + '" r="3.4"/>';
}

function resistor(x, y, vertical = false) {
  const w = vertical ? 16 : 46;
  const h = vertical ? 36 : 16;
  return '<rect class="part" x="' + (x - w / 2) + '" y="' + (y - h / 2) +
    '" width="' + w + '" height="' + h + '"/>';
}

function meter(x, y, symbol) {
  return '<circle class="part" cx="' + x + '" cy="' + y + '" r="13"/>' +
    label(x, y + 5, symbol, { anchor: 'middle', size: 16, weight: 600 });
}

function graphMapper(height, xMax, yMax) {
  return mapper({
    xMin: 0, xMax, yMin: 0, yMax, width, height,
    pad: { left: 58, right: 28, top: 56, bottom: 42 },
  });
}

function ticks(m, xs, ys) {
  const x0 = m.x(0);
  const y0 = m.y(0);
  return [
    label(x0 - 8, y0 + 17, '0', { anchor: 'end', size: 14 }),
    ...xs.flatMap((val) => [
      wire('M ' + m.x(val) + ' ' + (y0 - 3) + ' v 6', 'axis-line'),
      label(m.x(val), y0 + 20, String(val), { size: 14, anchor: 'middle' }),
    ]),
    ...ys.flatMap((val) => [
      wire('M ' + (x0 - 3) + ' ' + m.y(val) + ' h 6', 'axis-line'),
      label(x0 - 9, m.y(val) + 5, String(val), { size: 14, anchor: 'end' }),
    ]),
  ];
}

function keySample(x, y, title, { warn = false, dash = '' } = {}) {
  return [
    '<path class="' + (warn ? 'curve-warn' : 'curve') +
      '" stroke-dasharray="' + dash + '" d="M ' + x + ' ' + y + ' h 28"/>',
    label(x + 35, y + 5, title, { size: 15 }),
  ];
}

function loadLines() {
  const height = 262;
  const m = graphMapper(height, 2.18, 4.48);
  const source = (current) => 4 - 2 * current;
  const bulb = (current) => current + current ** 2;
  const resistorLine = (current) => 4 * current;
  assert.equal(bulb(1), source(1));
  assert.ok(Math.abs(resistorLine(2 / 3) - source(2 / 3)) < 1e-12);
  return figure('load-lines', height, '图 1：4 V 电源线和两种负载的工作点，圆点对应灯泡，方点对应定值电阻', [
    ...keySample(59, 20, '电源端电压'),
    ...keySample(216, 20, '灯泡', { warn: true, dash: '7 4' }),
    ...keySample(354, 20, '4 Ω 电阻', { dash: '2 4' }),
    axes(m, { ticks: false, xLabel: '', yLabel: '' }),
    ...ticks(m, [0.5, 1, 1.5, 2], [1, 2, 3, 4]),
    label(10, 48, 'U (V)', { size: 15 }),
    label(width - 12, height - 5, 'I (A)', { anchor: 'end', size: 15 }),
    auxLine(m, 1, 0, 1, bulb(1)),
    auxLine(m, 0, bulb(1), 1, bulb(1)),
    plot(m, source, { x0: 0, x1: 2 }),
    plot(m, bulb, { x0: 0, x1: (-1 + Math.sqrt(17)) / 2, warn: true, dash: '7 4' }),
    plot(m, resistorLine, { x0: 0, x1: 1, dash: '2 4' }),
    dot(m, 1, bulb(1), { color: 'warn' }),
    '<rect x="' + (m.x(2 / 3) - 3) + '" y="' + (m.y(8 / 3) - 3) +
      '" width="6" height="6" fill="' + PALETTE.brand + '"/>',
  ]);
}

const bridgeTerms = {
  normal: { upperLeft: '2 Ω', lowerLeft: '4 Ω', upperRight: '3 Ω', lowerRight: '6 Ω' },
  capacitor: { upperLeft: '2 Ω → 8 Ω', lowerLeft: '4 Ω', upperRight: '6 Ω', lowerRight: '6 Ω' },
};

function bridge(capacitive) {
  const parts = capacitive ? bridgeTerms.capacitor : bridgeTerms.normal;
  const height = 249;
  return figure(capacitive ? 'capacitor-switch' : 'bridge', height, capacitive
    ? '图 5：电容接在 B C 中点之间，左上臂由 2 Ω 换到 8 Ω'
    : '图 2：五个电阻的平衡电桥，正端 A 接 12 V，D 为参考节点', [
    wire('M 280 36 H 157 V 59 M 280 36 H 403 V 59 M 280 213 H 157 V 190 M 280 213 H 403 V 190'),
    wire('M 157 95 V 154 M 403 95 V 154'),
    resistor(157, 77, true), resistor(157, 172, true), resistor(403, 77, true), resistor(403, 172, true),
    ...[ [280, 36], [280, 213], [157, 124], [403, 124] ].map(([x, y]) => node(x, y)),
    label(280, 23, 'A', { anchor: 'middle', weight: 600 }),
    label(280, 237, 'D', { anchor: 'middle', weight: 600 }),
    label(143, 128, 'B', { anchor: 'end', weight: 600 }),
    label(417, 128, 'C', { weight: 600 }),
    label(136, 82, parts.upperLeft, { anchor: 'end' }),
    label(136, 177, parts.lowerLeft, { anchor: 'end' }),
    label(424, 82, parts.upperRight),
    label(424, 177, parts.lowerRight),
    ...(capacitive ? [
      wire('M 157 124 H 273 M 287 124 H 403'),
      wire('M 273 110 V 138 M 287 110 V 138', 'electrode'),
      label(280, 160, '7.0 μF', { anchor: 'middle' }),
      label(296, 24, 'E = 12 V，r = 1 Ω', { size: 15 }),
    ] : [
      wire('M 157 124 H 257 M 303 124 H 403'),
      resistor(280, 124),
      label(280, 158, '5 Ω', { anchor: 'middle' }),
      label(296, 24, 'UAD = 12 V', { size: 15 }),
    ]),
  ]);
}

function meterLayouts() {
  const height = 210;
  const panel = (offset, external) => '<g transform="translate(' + offset + ' 0)">' + [
    label(124, 22, external ? '外接：V 只跨待测丝' : '内接：V 跨 A 和待测丝', { anchor: 'middle', weight: 600 }),
    wire('M 21 78 H 48 M 74 78 H 124 M 170 78 H 226'),
    wire('M ' + (external ? 103 : 33) + ' 78 V 134 H 137 M 163 134 H 203 V 78'),
    meter(61, 78, 'A'), meter(150, 134, 'V'),
    resistor(147, 78),
    node(external ? 103 : 33, 78), node(203, 78),
    label(147, 59, 'Rₓ', { anchor: 'middle', size: 17 }),
    ...(external ? [
      wire('M 103 154 V 179 M 203 154 V 179 M 105 173 H 201', 'axis-line'),
      label(153, 199, 'L = 0.50 或 0.75 m', { anchor: 'middle', size: 15 }),
    ] : [
      label(124, 174, 'A：Rₐ = 1.0 Ω', { anchor: 'middle', size: 15 }),
      label(124, 197, 'V：Rᵥ = 80 Ω', { anchor: 'middle', size: 15 }),
    ]),
  ].join('\n') + '</g>';
  return figure('meters', height, '图 3：外接伏安表测量接点和有效长度，及内接法电压表的两端', [
    panel(18, true),
    wire('M 280 15 V 196', 'aux'),
    panel(291, false),
  ]);
}

function sourceFits() {
  const height = 253;
  const m = graphMapper(height, 0.63, 3.48);
  const actual = (current) => 3 - 2 * current;
  const apparent = (current) => 2.4 - 1.6 * current;
  const samples = [[0.10, 2.24], [0.20, 2.08], [0.30, 1.92]];
  for (const [current, voltage] of samples) {
    assert.ok(Math.abs(apparent(current) - voltage) < 1e-12);
    assert.ok(Math.abs(actual(current + voltage / 8) - voltage) < 1e-12);
  }
  return figure('source-fits', height, '图 4：构造数据的实线与真实电源关系的虚线，纵截距分别为 2.4 V 和 3.0 V', [
    ...keySample(60, 20, '表读数据（Iₐ，Uᵥ）'),
    ...keySample(290, 20, '真实关系（I，U）', { warn: true, dash: '7 4' }),
    axes(m, { ticks: false, xLabel: '', yLabel: '' }),
    ...ticks(m, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6], [1, 2, 2.4, 3]),
    label(10, 48, '电压 (V)', { size: 15 }),
    label(width - 12, height - 5, '电流 (A)', { anchor: 'end', size: 15 }),
    plot(m, actual, { x0: 0, x1: 0.60, warn: true, dash: '7 4' }),
    plot(m, apparent, { x0: 0, x1: 0.60 }),
    ...samples.map(([current, voltage]) => dot(m, current, voltage)),
  ]);
}

const figures = [
  ['dc-load-lines.svg', loadLines()],
  ['dc-balanced-bridge.svg', bridge(false)],
  ['dc-meter-layouts.svg', meterLayouts()],
  ['dc-source-fitting.svg', sourceFits()],
  ['dc-capacitor-switch.svg', bridge(true)],
];
const ids = new Set();
for (const [name, doc] of figures) {
  const match = doc.match(/id="(fig-p11-[a-z-]+)"/);
  assert.ok(match && !ids.has(match[1]), name);
  ids.add(match[1]);
  assert.match(doc, /aria-label="图 [1-5]：/, name);
  assert.doesNotMatch(doc, /(?:undefined|NaN|Infinity)/, name);
}

if (process.argv.includes('--check')) {
  console.log('P-11: five SVGs passed data, markup and scope assertions.');
} else {
  const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/physics');
  for (const [name, doc] of figures) writeSvg(resolve(outDir, name), doc);
}
