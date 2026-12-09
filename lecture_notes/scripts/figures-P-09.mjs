#!/usr/bin/env node
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, figStyle, mapper, axes, plot, dot, auxLine, forceArrow, svgDoc, writeSvg,
} from './svg-kit.mjs';

const width = 620;

function label(x, y, value, { anchor = 'start', size = 14, tone = 'ink2', weight = 400 } = {}) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" style="font-size:' +
    size + 'px;fill:' + PALETTE[tone] + ';font-weight:' + weight + '">' + value + '</text>';
}

function tickX(m, x, value, anchor = 'middle') {
  const px = m.x(x);
  const py = m.y(0);
  return '<line class="axis-line" x1="' + px + '" x2="' + px + '" y1="' + (py - 3) +
    '" y2="' + (py + 3) + '"/>' + label(px + (anchor === 'start' ? 5 : 0), py + 19, value, { anchor, size: 13 });
}

function tickY(m, y, value) {
  const px = m.x(0);
  const py = m.y(y);
  return '<line class="axis-line" x1="' + (px - 3) + '" x2="' + (px + 3) + '" y1="' + py +
    '" y2="' + py + '"/>' + label(px - 8, py + 4, value, { anchor: 'end', size: 13 });
}

function figure(slug, height, ariaLabel, parts) {
  const scopedSlug = 'p09-' + slug;
  return svgDoc({
    slug: scopedSlug,
    width,
    height,
    ariaLabel,
    body: parts.join('\n'),
    style: figStyle(scopedSlug),
  });
}

function springMotionFigure() {
  const height = 240;
  const period = Math.PI / 3;
  const displacement = (t) => 8 * Math.cos(6 * t + Math.PI / 3);
  assert.ok(Math.abs(displacement(0) - 4) < 1e-9);
  assert.equal(displacement(Math.PI / 9), -8);
  const m = mapper({
    xMin: 0, xMax: 1.17, yMin: -10, yMax: 10.5, width, height,
    pad: { left: 48, right: 21, top: 12, bottom: 13 },
  });
  return figure('oscillation-phase', height, '弹簧振子首周期的位移时间曲线，初态位移4厘米并向负方向运动', [
    axes(m, { ticks: false, xLabel: 't (s)', yLabel: 'x (cm)' }),
    label(m.x(0) - 8, m.y(0) + 16, '0', { anchor: 'end', size: 13 }),
    tickX(m, period, 'T'),
    ...[-8, 4, 8].map((value) => tickY(m, value, String(value).replace('-', '−'))),
    auxLine(m, 0, 8, period, 8), auxLine(m, 0, -8, period, -8),
    auxLine(m, period, 0, period, 4),
    plot(m, displacement, { x0: 0, x1: period }),
    dot(m, 0, displacement(0)), dot(m, period, displacement(period)),
  ]);
}

function wavePanel({ temporal, offset }) {
  const period = temporal ? 0.8 : 6;
  const signal = (u) => 4 * Math.sin(2 * Math.PI * u / period);
  assert.ok(Math.abs(signal(period / 4) - 4) < 1e-9);
  assert.ok(Math.abs(signal(period)) < 1e-9);
  const m = mapper({
    xMin: 0, xMax: 1.17 * period, yMin: -5.2, yMax: 6, width: 292, height: 214,
    pad: { left: 34, right: 8, top: 34, bottom: 11 },
  });
  const title = temporal ? 'P 点振动图' : 't = 0 波形';
  return '<g transform="translate(' + offset + ' 0)">' + [
    label(145, 23, title, { anchor: 'middle', size: 16, weight: 600 }),
    axes(m, { ticks: false, xLabel: temporal ? 't (s)' : 'x (m)', yLabel: 'y (cm)' }),
    tickY(m, 4, '4'), tickY(m, -4, '−4'),
    label(m.x(0) - 8, m.y(0) + 16, '0', { anchor: 'end', size: 13 }),
    tickX(m, period, temporal ? '0.80' : '6.00', 'start'),
    ...(!temporal ? [tickX(m, period / 4, '1.50')] : []),
    auxLine(m, 0, 4, period / 4, 4),
    plot(m, signal, { x0: 0, x1: period }),
    dot(m, 0, 0),
  ].join('\n') + '</g>';
}

function waveComparison() {
  return figure('wave-two-graphs', 221, '一列横波的空间波形与P点振动图，横轴分别为米与秒', [
    wavePanel({ temporal: false, offset: 4 }),
    '<line class="aux" x1="308" x2="308" y1="28" y2="214"/>',
    wavePanel({ temporal: true, offset: 318 }),
  ]);
}

function interferencePaths() {
  const height = 200;
  const axisY = 107;
  const left = 69;
  const right = 551;
  const observation = left + (right - left) * 3.4 / 8;
  const pointOptions = { anchor: 'middle', size: 15, weight: 600 };
  assert.ok(left < observation && observation < right);
  function pathBracket(x1, x2, yy, title, direction) {
    return [
      '<line class="aux" x1="' + x1 + '" x2="' + x1 + '" y1="' + axisY + '" y2="' + yy + '"/>',
      '<line class="aux" x1="' + x2 + '" x2="' + x2 + '" y1="' + axisY + '" y2="' + yy + '"/>',
      forceArrow({ from: direction > 0 ? [x1, yy] : [x2, yy], to: direction > 0 ? [x2, yy] : [x1, yy] }),
      label((x1 + x2) / 2, yy - 11, title, { anchor: 'middle', tone: 'brand' }),
    ];
  }
  return figure('wave-interference-paths', height, '两波源朝中间发波，观察点到左源和右源分别有路径r1和r2', [
    '<line class="axis-line" x1="40" x2="573" y1="' + axisY + '" y2="' + axisY + '"/>',
    ...pathBracket(left, observation, 52, '路径 r₁', 1),
    ...pathBracket(observation, right, 72, '路径 r₂', -1),
    ...[left, observation, right].map((x) => '<circle class="dot-closed" cx="' + x +
      '" cy="' + axisY + '" r="5"/>'),
    label(left, 131, '波源 1', pointOptions),
    label(observation, 131, '观察点', pointOptions),
    label(right, 131, '波源 2', pointOptions),
    label(left, 154, '0 m', pointOptions),
    label(observation, 154, 'x', pointOptions),
    label(right, 154, '8 m', pointOptions),
    label(310, 181, '两列波在两个波源之间重叠', { anchor: 'middle', size: 13 }),
  ]);
}

function pendulumData() {
  const height = 265;
  const samples = [[0.36, 24], [0.64, 32], [1, 40]].map(([length, total]) => [length, (total / 20) ** 2]);
  assert.ok(samples.every(([length, square]) => Math.abs(4 * length - square) < 1e-12));
  const m = mapper({
    xMin: 0, xMax: 1.15, yMin: 0, yMax: 4.8, width, height,
    pad: { left: 53, right: 26, top: 21, bottom: 37 },
  });
  return figure('pendulum-length-period', height, '原创演算数据的周期平方与摆长图，三个点落在斜率为4的直线上', [
    axes(m, { ticks: false, xLabel: 'L (m)', yLabel: 'T² (s²)' }),
    label(m.x(0) - 8, m.y(0) + 16, '0', { anchor: 'end', size: 13 }),
    ...samples.flatMap(([length, square]) => [
      auxLine(m, length, 0, length, square), tickX(m, length, length.toFixed(2)),
      auxLine(m, 0, square, length, square), tickY(m, square, square.toFixed(2)),
    ]),
    plot(m, (length) => 4 * length, { x0: 0, x1: 1.05 }),
    ...samples.map(([length, square]) => dot(m, length, square)),
    label(m.x(0.82), m.y(1.09), '原创演算数据', { anchor: 'middle', tone: 'ink3' }),
  ]);
}

function resonanceCurves() {
  const height = 279;
  const amplitude = (omega, b) => 2 / Math.hypot(25 - omega ** 2, b * omega);
  const naturalFrequency = Math.sqrt(25 / 1);
  assert.equal(amplitude(naturalFrequency, 1), 0.4);
  assert.equal(amplitude(naturalFrequency, 4), 0.1);
  const peakFrequency = (b) => Math.sqrt(25 - b ** 2 / 2);
  for (const b of [1, 4]) assert.ok(amplitude(peakFrequency(b), b) > amplitude(naturalFrequency, b));
  const m = mapper({
    xMin: 0, xMax: 7.3, yMin: 0, yMax: 0.47, width, height,
    pad: { left: 52, right: 24, top: 42, bottom: 40 },
  });
  return figure('oscillation-resonance', height, '线性振子的两条阻尼振幅曲线与无阻尼固有角频率参照线', [
    '<path class="curve" d="M 122 19 h 25"/>', label(156, 24, 'b = 1.0 kg/s'),
    '<path class="curve-warn" stroke-dasharray="6 3" d="M 345 19 h 25"/>', label(380, 24, 'b = 4.0 kg/s'),
    axes(m, { ticks: false, xLabel: 'ω (rad/s)', yLabel: 'A (m)' }),
    label(m.x(0) - 8, m.y(0) + 16, '0', { anchor: 'end', size: 13 }),
    ...[2, 4, 5, 6].map((value) => tickX(m, value, String(value))),
    ...[0.1, 0.2, 0.3, 0.4].map((value) => tickY(m, value, value.toFixed(1))),
    auxLine(m, naturalFrequency, 0, naturalFrequency, 0.44),
    label(m.x(5.19), m.y(0.43), 'ω₀', { tone: 'ink3' }),
    plot(m, (omega) => amplitude(omega, 1), { x0: 0, x1: 7 }),
    plot(m, (omega) => amplitude(omega, 4), { x0: 0, x1: 7, warn: true, dash: '6 3' }),
    dot(m, peakFrequency(1), amplitude(peakFrequency(1), 1)),
    dot(m, peakFrequency(4), amplitude(peakFrequency(4), 4), { color: 'warn' }),
  ]);
}

const figures = [
  ['oscillation-phase.svg', springMotionFigure()],
  ['wave-two-graphs.svg', waveComparison()],
  ['wave-interference-paths.svg', interferencePaths()],
  ['pendulum-length-period.svg', pendulumData()],
  ['oscillation-resonance.svg', resonanceCurves()],
];

for (const [name, doc] of figures) {
  assert.match(doc, /id="fig-p09-[a-z-]+"/, name);
  assert.doesNotMatch(doc, /(?:undefined|NaN|Infinity)/, name);
}

if (process.argv.includes('--check')) {
  console.log('P-09: five SVGs passed data and markup assertions.');
} else {
  const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/physics');
  for (const [name, doc] of figures) writeSvg(resolve(outDir, name), doc);
}
