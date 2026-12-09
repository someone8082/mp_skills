#!/usr/bin/env node
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, figStyle, mapper, axes, plot, dot, auxLine, forceArrow, svgDoc, writeSvg,
} from './svg-kit.mjs';

const width = 620;

function label(x, y, value, { anchor = 'start', size = 17, tone = 'ink2', bold = false } = {}) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" style="font-size:' +
    size + 'px;fill:' + PALETTE[tone] + ';font-weight:' + (bold ? 600 : 400) + '">' + value + '</text>';
}

function segment(x1, y1, x2, y2, className = 'axis-line') {
  return '<line class="' + className + '" x1="' + x1 + '" y1="' + y1 +
    '" x2="' + x2 + '" y2="' + y2 + '"/>';
}

function tickX(m, x, value) {
  const px = m.x(x);
  const py = m.y(0);
  return segment(px, py - 4, px, py + 4) + label(px, py + 21, value, { anchor: 'middle', size: 15 });
}

function tickY(m, y, value) {
  const px = m.x(0);
  const py = m.y(y);
  return segment(px - 4, py, px + 4, py) + label(px - 8, py + 5, value, { anchor: 'end', size: 15 });
}

function figure(slug, height, ariaLabel, parts, rules = {}) {
  const scopedSlug = 'p10-' + slug;
  return svgDoc({
    slug: scopedSlug, width, height, ariaLabel,
    body: parts.join('\n'),
    style: figStyle(scopedSlug, {
      '.plate': 'stroke:' + PALETTE.ink2 + ';stroke-width:3',
      '.wire': 'stroke:' + PALETTE.ink3 + ';stroke-width:1.6;fill:none',
      '.terminal': 'fill:' + PALETTE.parchment + ';stroke:' + PALETTE.ink3 + ';stroke-width:1.5',
      ...rules,
    }),
  });
}

function superpositionFigure() {
  const height = 378;
  const midX = 310;
  const baseY = 311;
  const pixelsPerMetre = 420;
  const offset = 0.30;
  const rise = 0.40;
  const sourceDistance = Math.hypot(offset, rise);
  const left = midX - offset * pixelsPerMetre;
  const right = midX + offset * pixelsPerMetre;
  const pointY = baseY - rise * pixelsPerMetre;
  const arrowLength = 74;
  const arrowX = arrowLength * offset / sourceDistance;
  const arrowY = arrowLength * rise / sourceDistance;
  const resultY = pointY - 2 * arrowY;
  assert.equal(sourceDistance, 0.5);
  assert.ok(Math.abs(2 * (9e9 * 4e-9 / sourceDistance ** 2) * rise / sourceDistance - 230.4) < 1e-9);
  return figure('electrostatic-superposition', height, '两等量正电荷相距0.60米，P在中点M正上方0.40米。P点两分场强向斜上方，合场强竖直向上。', [
    forceArrow({ from: [104, baseY], to: [532, baseY], color: 'ink3', head: 8 }),
    label(537, baseY + 5, '+x'),
    segment(midX, baseY, midX, pointY, 'aux'),
    segment(left, baseY, midX, pointY, 'aux'),
    segment(right, baseY, midX, pointY, 'aux'),
    segment(midX - arrowX, pointY - arrowY, midX + arrowX, pointY - arrowY, 'aux'),
    forceArrow({ from: [midX, pointY], to: [midX + arrowX, pointY - arrowY] }),
    forceArrow({ from: [midX, pointY], to: [midX - arrowX, pointY - arrowY] }),
    forceArrow({ from: [midX, pointY], to: [midX, resultY], color: 'warn' }),
    '<circle class="dot-closed" cx="' + midX + '" cy="' + pointY + '" r="4"/>',
    '<circle class="terminal" cx="' + midX + '" cy="' + baseY + '" r="4"/>',
    '<circle class="dot-closed" cx="' + left + '" cy="' + baseY + '" r="6"/>',
    '<circle class="dot-closed" cx="' + right + '" cy="' + baseY + '" r="6"/>',
    label(midX + arrowX + 13, pointY - arrowY + 4, 'E左', { tone: 'brand' }),
    label(midX - arrowX - 13, pointY - arrowY + 4, 'E右', { tone: 'brand', anchor: 'end' }),
    label(midX + 16, resultY + 8, '合场强', { tone: 'warn', bold: true }),
    label(midX + 11, pointY + 12, 'P (0, 0.40 m)'),
    label(midX, baseY + 24, 'M', { anchor: 'middle', bold: true }),
    ...[[left, '−0.30 m'], [right, '+0.30 m']].flatMap(([x, coordinate]) => [
      label(x, baseY + 23, '+4.0 nC', { anchor: 'middle', tone: 'brand' }),
      label(x, baseY + 45, coordinate, { anchor: 'middle' }),
    ]),
  ]);
}

function fieldGraph() {
  const height = 262;
  const m = mapper({
    xMin: 0, xMax: 0.343, yMin: -52, yMax: 54, width, height,
    pad: { left: 67, right: 24, top: 21, bottom: 20 },
  });
  function region(points, className) {
    return '<polygon class="' + className + '" points="' +
      points.map(([x, y]) => m.x(x) + ',' + m.y(y)).join(' ') + '"/>';
  }
  assert.equal(400 * 0.10 - 40, 0);
  assert.equal(400 * 0.20 - 40, 40);
  assert.ok(Math.abs((0.30 - 0.20) * 40 - 4) < 1e-12);
  return figure('electrostatic-field-graph', height, 'Eₓ从横坐标0处的负40伏每米线性升至0.20米处的正40伏每米，0.10米处通过零，此后至0.30米保持正40伏每米。', [
    region([[0, 0], [0, -40], [0.10, 0]], 'negative-area'),
    region([[0.10, 0], [0.20, 40], [0.20, 0]], 'positive-area'),
    region([[0.20, 0], [0.20, 40], [0.30, 40], [0.30, 0]], 'positive-area'),
    axes(m, { ticks: false, xLabel: ' ', yLabel: ' ' }),
    label(m.x(0) + 8, 24, 'Eₓ (V/m)'),
    label(m.x(0.343) - 2, m.y(0) - 10, 'x (m)', { anchor: 'end' }),
    label(m.x(0) - 8, m.y(0) + 5, '0', { anchor: 'end', size: 15 }),
    tickY(m, -40, '−40'),
    tickY(m, 40, '40'),
    ...[0.10, 0.20, 0.30].map((value) => tickX(m, value, value.toFixed(2))),
    auxLine(m, 0, 40, 0.20, 40),
    auxLine(m, 0.20, 0, 0.20, 40),
    auxLine(m, 0.30, 0, 0.30, 40),
    plot(m, (x) => 400 * x - 40, { x0: 0, x1: 0.20, n: 1 }),
    plot(m, () => 40, { x0: 0.20, x1: 0.30, n: 1 }),
    dot(m, 0.10, 0),
  ], {
    '.positive-area': 'fill:' + PALETTE.brandTint,
    '.negative-area': 'fill:' + PALETTE.warnSoft,
  });
}

function capacitorPanel({ offset, connected }) {
  const middle = 146;
  const upper = 82;
  const lower = 148;
  const plateStart = 103;
  const plateEnd = 234;
  const terminalY = 115;
  const leftWire = 49;
  const parts = [
    label(middle, 27, connected ? '甲 · 直接接电源' : '乙 · 两板绝缘', { anchor: 'middle', bold: true }),
    segment(plateStart, upper, plateEnd, upper, 'plate'),
    segment(plateStart, lower, plateEnd, lower, 'plate'),
    label(plateEnd + 9, upper + 6, '+'),
    label(plateEnd + 9, lower + 6, '−'),
  ];
  if (connected) {
    parts.push(
      segment(leftWire, upper, plateStart, upper, 'wire'),
      segment(leftWire, lower, plateStart, lower, 'wire'),
      segment(leftWire, upper, leftWire, terminalY - 8, 'wire'),
      segment(leftWire, terminalY + 8, leftWire, lower, 'wire'),
      segment(leftWire - 15, terminalY - 8, leftWire + 15, terminalY - 8, 'plate'),
      segment(leftWire - 9, terminalY + 8, leftWire + 9, terminalY + 8, 'plate'),
    );
  } else {
    parts.push(
      segment(plateStart - 21, upper, plateStart, upper, 'wire'),
      segment(plateStart - 21, lower, plateStart, lower, 'wire'),
      ...[upper, lower].map((y) =>
        '<circle class="terminal" cx="' + (plateStart - 24) + '" cy="' + y + '" r="4"/>'),
    );
  }
  parts.push(label(middle, 181, connected ? 'U 固定' : 'Q 固定', {
    anchor: 'middle', size: 17, tone: 'brand', bold: true,
  }));
  return '<g transform="translate(' + offset + ' 0)">' + parts.join('\n') + '</g>';
}

function fixedQuantityFigure() {
  return figure('capacitor-fixed-quantity', 229, '甲电容器接理想电源所以电压固定，乙两块极板均断开外电路所以电荷固定。两者板距加倍，正对面积增为1.5倍。', [
    capacitorPanel({ offset: 11, connected: true }),
    segment(310, 22, 310, 183, 'aux'),
    capacitorPanel({ offset: 321, connected: false }),
    label(310, 214, '两套均将板距加倍，正对面积增为 1.5 倍', { anchor: 'middle' }),
  ]);
}

function currentTraceFigure() {
  const height = 272;
  const m = mapper({
    xMin: 0, xMax: 5.73, yMin: -5.6, yMax: 5.6, width, height,
    pad: { left: 62, right: 28, top: 28, bottom: 20 },
  });
  const current = (t) => 5 * Math.exp(-t);
  const observations = [5.000, 1.839, 0.677, 0.249, 0.092, 0.034];
  for (const [t, reading] of observations.entries()) {
    assert.ok(Math.abs(current(t) - reading) < 0.0005);
  }
  return figure('capacitor-current-trace', height,
    '同一传感器以流入指定极板为正。充电电流从正5毫安降向零，放电从负5毫安升向零。横轴以秒标注，样点间隔1秒。', [
      axes(m, { ticks: false, xLabel: ' ', yLabel: ' ' }),
      label(m.x(0) + 13, 23, 'I (mA)'),
      label(m.x(5.73) - 3, m.y(0) - 10, 't (s)', { anchor: 'end' }),
      label(m.x(0) - 8, m.y(0) + 5, '0', { anchor: 'end', size: 15 }),
      tickY(m, -5, '−5'),
      tickY(m, 5, '5'),
      ...[1, 2, 3, 4, 5].map((value) =>
        label(m.x(value), 266, String(value), { anchor: 'middle', size: 15 })),
      ...[1, 2, 3, 4, 5].map((value) => segment(m.x(value), m.y(0) + 5, m.x(value), 248, 'time-guide')),
      plot(m, current, { x0: 0, x1: 5, n: 110 }),
      plot(m, (t) => -current(t), { x0: 0, x1: 5, n: 110, dash: '7 4', warn: true }),
      ...observations.flatMap((value, t) => [
        dot(m, t, value), dot(m, t, -value, { open: true, color: 'warn' }),
      ]),
      label(m.x(2.2), m.y(2.3), '充电', { tone: 'brand', bold: true }),
      label(m.x(2.2), m.y(-2.15), '放电', { tone: 'warn', bold: true }),
    ], { '.time-guide': 'stroke:' + PALETTE.ruleStrong + ';stroke-width:1;stroke-dasharray:2 4' });
}

function particleFigure() {
  const height = 393;
  const length = 10;
  const halfGap = 1;
  const charge = 4e-9;
  const mass = 2e-9;
  const gap = 0.002;
  const entryVelocity = Math.sqrt(2 * charge * 25 / mass);
  const m = mapper({
    xMin: 0, xMax: 10, yMin: -1, yMax: 1, width, height,
    pad: { left: 84, right: 54, top: 171, bottom: 102 },
  });
  function offsetAt(voltage, x) {
    const time = x * 0.001 / entryVelocity;
    return 1000 * (charge * voltage / (mass * gap)) * time ** 2 / 2;
  }
  const hitX = 1000 * entryVelocity * Math.sqrt(2 * (halfGap / 1000) / (charge * 3 / (mass * gap)));
  assert.equal(entryVelocity, 10);
  assert.ok(Math.abs(offsetAt(1, length) - 0.5) < 1e-12);
  assert.ok(Math.abs(offsetAt(2, length) - halfGap) < 1e-12);
  assert.ok(Math.abs(offsetAt(3, hitX) - halfGap) < 1e-12);
  assert.ok(Math.abs(hitX - 8.164966) < 1e-6);
  return figure('electrostatic-particle-stages', height,
    '粒子从静止沿正x加速，通过偏转入口。偏转板长10毫米、板距2毫米，偏转电压1伏时穿出，2伏触上板端角点，3伏在约8.16毫米处先触上板。', [
      label(45, 30, '加速区', { bold: true }),
      label(309, 30, '入口比出口高 25 V', { anchor: 'middle' }),
      segment(126, 71, 126, 116, 'aux'),
      segment(495, 71, 495, 116, 'aux'),
      forceArrow({ from: [126, 88], to: [488, 88] }),
      '<circle class="dot-closed" cx="126" cy="88" r="4"/>',
      label(126, 63, '由静止出发', { anchor: 'middle' }),
      label(309, 116, '加速距离 0.050 m', { anchor: 'middle' }),
      label(495, 63, '偏转入口', { anchor: 'middle' }),
      label(45, 149, '偏转区', { bold: true }),
      label(563, 149, 'x、y 的绘图比例不同', { anchor: 'end', size: 15 }),
      segment(m.x(0), m.y(1), m.x(length), m.y(1), 'plate'),
      segment(m.x(0), m.y(-1), m.x(length), m.y(-1), 'plate'),
      auxLine(m, 0, 0, length, 0),
      auxLine(m, length, -1, length, 1),
      label(m.x(0) - 9, m.y(1) + 6, '+1.0', { anchor: 'end', size: 15 }),
      label(m.x(0) - 9, m.y(0) + 6, '0', { anchor: 'end', size: 15 }),
      label(m.x(0) - 9, m.y(-1) + 6, '−1.0', { anchor: 'end', size: 15 }),
      label(m.x(0), m.y(-1) + 24, '0', { anchor: 'middle', size: 15 }),
      label(m.x(length), m.y(-1) + 24, '10', { anchor: 'middle', size: 15 }),
      label(m.x(length) - 29, m.y(-1) + 24, 'x (mm)', { anchor: 'end', size: 15 }),
      label(m.x(0) + 30, m.y(1) - 11, 'y (mm)', { size: 15 }),
      ...[1, 2, 3].map((voltage) => plot(m, (x) => Math.min(halfGap, offsetAt(voltage, x)), {
        x0: 0, x1: voltage === 3 ? hitX : length, n: 70,
        dash: voltage === 1 ? null : voltage === 2 ? '7 4' : '2 4',
        warn: voltage === 3,
      })),
      dot(m, 0, 0),
      dot(m, length, offsetAt(1, length)),
      dot(m, length, halfGap),
      dot(m, hitX, halfGap, { color: 'warn' }),
      ...[
        [95, '1.0 V', '', 'curve'],
        [258, '2.0 V', '7 4', 'curve'],
        [421, '3.0 V', '2 4', 'curve-warn'],
      ].flatMap(([x, voltage, dash, className]) => [
        '<line class="' + className + '" x1="' + x + '" x2="' + (x + 43) +
          '" y1="354" y2="354"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>',
        label(x + 51, 360, voltage),
      ]),
    ]);
}

const figures = [
  ['electrostatic-superposition', superpositionFigure()],
  ['electrostatic-field-graph', fieldGraph()],
  ['capacitor-fixed-quantity', fixedQuantityFigure()],
  ['capacitor-current-trace', currentTraceFigure()],
  ['electrostatic-particle-stages', particleFigure()],
];

assert.equal(figures.length, new Set(figures.map(([slug]) => slug)).size);
for (const [slug, markup] of figures) {
  assert.ok(markup.startsWith('<svg id="fig-p10-' + slug + '"'));
  assert.ok(markup.includes('aria-label="'));
  assert.ok(markup.includes('#fig-p10-' + slug + ' .curve'));
  assert.ok(!/NaN|[-+]?Infinity/.test(markup));
}

if (process.argv.includes('--check')) {
  console.log('P-10：5 张配图完成内存检查，未写出 SVG。');
} else {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const assetDir = resolve(scriptDir, '../assets/physics');
  for (const [slug, markup] of figures) {
    writeSvg(resolve(assetDir, slug + '.svg'), markup);
  }
}
