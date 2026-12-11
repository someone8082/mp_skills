/** P-14 原创图。运行 node lecture_notes/scripts/figures-P-14.mjs。 */
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PALETTE, axes, auxLine, dot, figStyle, forceArrow, mapper, plot, svgDoc, writeSvg,
} from './svg-kit.mjs';

const output = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'physics');
const width = 510;
const styles = {
  '.wire': 'fill:none;stroke:' + PALETTE.ink2 + ';stroke-width:2;stroke-linejoin:round;stroke-linecap:round',
  '.part': 'fill:' + PALETTE.parchment + ';stroke:' + PALETTE.ink2 + ';stroke-width:2',
  '.core': 'fill:none;stroke:' + PALETTE.ink4 + ';stroke-width:2.3',
  '.node': 'fill:' + PALETTE.ink2,
};

function svg(slug, height, ariaLabel, parts) {
  return svgDoc({
    slug, width, height, ariaLabel, body: parts.join('\n'), style: figStyle(slug, styles),
  });
}

function save(slug, height, ariaLabel, parts) {
  const doc = svg(slug, height, ariaLabel, parts);
  console.log(writeSvg(resolve(output, slug + '.svg'), doc));
}

function label(x, y, value, { anchor = 'start', tone = 'ink2', size = 15, weight = 400 } = {}) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" style="font-size:' +
    size + 'px;fill:' + PALETTE[tone] + ';font-weight:' + weight + '">' + value + '</text>';
}

function path(d, kind = 'wire') {
  return '<path class="' + kind + '" d="' + d + '"/>';
}

function node(x, y) {
  return '<circle class="node" cx="' + x + '" cy="' + y + '" r="3.6"/>';
}

function resistor(x, y, { horizontal = false, length = 34 } = {}) {
  const w = horizontal ? length : 15;
  const h = horizontal ? 15 : length;
  return '<rect class="part" x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '"/>';
}

function meter(x, y, name) {
  return [
    '<circle class="part" cx="' + x + '" cy="' + y + '" r="15"/>',
    label(x, y + 5, name, { anchor: 'middle', weight: 600 }),
  ];
}

function source(x, y) {
  return [
    '<circle class="part" cx="' + x + '" cy="' + y + '" r="15"/>',
    path('M ' + (x - 9) + ' ' + y + ' q 4 -7 9 0 t 9 0'),
  ];
}

function coil(x, top, pitch, bulge) {
  const d = ' q ' + bulge + ' ' + pitch / 2 + ' 0 ' + pitch;
  return path('M ' + x + ' ' + top + d.repeat(4));
}

function legend(x, y, title, { warn = false, dash = '' } = {}) {
  const klass = warn ? 'curve-warn' : 'curve';
  return [
    '<path class="' + klass + '" stroke-dasharray="' + dash + '" d="M ' + x + ' ' + y + ' h 27"/>',
    label(x + 35, y + 5, title),
  ];
}

function graph(height, bounds, pad) {
  return mapper({ ...bounds, width, height, pad });
}

{
  const height = 365;
  const panelHeight = 145;
  const pad = { left: 47, right: 22, top: 17, bottom: 19 };
  const phase = (ms) => 50 * Math.PI * ms / 1000 + Math.PI / 6;
  const flux = (ms) => 4 * Math.cos(phase(ms));
  const emf = (ms) => 2 * Math.PI * Math.sin(phase(ms));
  const peakAt = 1000 / 150;
  assert.ok(Math.abs(flux(peakAt)) < 1e-12);
  assert.equal(emf(peakAt), 2 * Math.PI);

  function panel(top, amplitude, fun, name, warn) {
    const m = graph(panelHeight, { xMin: 0, xMax: 40, yMin: -amplitude * 1.15, yMax: amplitude * 1.15 }, pad);
    return [
      '<g transform="translate(0 ' + top + ')">',
      axes(m, { ticks: false, xLabel: '', yLabel: '' }),
      label(9, 11, name, { weight: 600 }),
      label(m.x(0) - 8, m.y(0) + 5, '0', { anchor: 'end', size: 13 }),
      auxLine(m, peakAt, m.yMin, peakAt, m.yMax),
      plot(m, fun, { warn, dash: warn ? '8 4' : null }),
      dot(m, peakAt, fun(peakAt), { color: warn ? 'warn' : 'brand' }),
      label(m.x(peakAt) + 8, m.y(fun(peakAt)) + (warn ? 42 : -11),
        warn ? '正峰 2π V' : '过零下降', { tone: warn ? 'warn' : 'brand' }),
      ...(warn ? [
        label(m.x(0), panelHeight + 15, '0', { anchor: 'middle' }),
        label(m.x(peakAt), panelHeight + 15, '6.67', { anchor: 'middle' }),
        label(m.x(20), panelHeight + 15, '20', { anchor: 'middle' }),
        label(m.x(40), panelHeight + 15, '40', { anchor: 'middle' }),
      ] : []),
      '</g>',
    ];
  }

  save('ac-coil-phase', height, '图 1：同一时刻磁通从正变负，电动势达到正峰。磁通纵轴单位为万分之一韦伯。', [
    ...panel(10, 4, flux, '单匝磁通 Φ（10⁻⁴ Wb）', false),
    ...panel(174, 2 * Math.PI, emf, '电动势 e（V）', true),
    label(width - 17, 357, '时间 t（ms）', { anchor: 'end', weight: 600 }),
  ]);
}

{
  const height = 269;
  save('ac-transformer-test', height, '图 2：左右交流电压表分别跨接原绕组和副绕组的端口，电阻接在副边。', [
    label(134, 27, '原绕组 300 匝', { anchor: 'middle', weight: 600 }),
    label(373, 27, '副绕组 150 匝', { anchor: 'middle', weight: 600 }),
    path('M 50 128 V 57 H 208 V 90 M 50 160 V 227 H 208 V 186'),
    path('M 136 57 V 128 M 136 160 V 227'),
    path('M 302 90 V 57 H 460 V 127 M 302 186 V 227 H 460 V 161'),
    path('M 375 57 V 128 M 375 160 V 227'),
    coil(208, 90, 24, 29), coil(302, 90, 24, -29),
    path('M 246 92 V 184 M 263 92 V 184', 'core'),
    ...source(50, 144),
    ...meter(136, 144, 'V₁'), ...meter(375, 144, 'V₂'),
    resistor(460, 144),
    node(136, 57), node(136, 227), node(375, 57), node(375, 227),
    label(50, 250, '低压交流源', { anchor: 'middle' }),
    label(460, 250, '待比较负载', { anchor: 'middle' }),
  ]);
}

{
  const height = 278;
  save('ac-transmission', height, '图 3：两台变压器之间输电，一个串联回路包含两根各 1 欧姆的导线。', [
    label(123, 28, '升压 1:2', { anchor: 'middle', weight: 600 }),
    label(387, 28, '降压 2:1', { anchor: 'middle', weight: 600 }),
    path('M 44 139 V 90 H 102 V 110 M 44 171 V 229 H 102 V 206'),
    coil(102, 110, 24, 16), coil(149, 110, 24, -16),
    path('M 121 110 V 206 M 130 110 V 206', 'core'),
    path('M 149 110 V 90 H 239 M 271 90 H 361 V 110'),
    path('M 149 206 V 229 H 239 M 271 229 H 361 V 206'),
    resistor(255, 90, { horizontal: true, length: 32 }),
    resistor(255, 229, { horizontal: true, length: 32 }),
    coil(361, 110, 24, 16), coil(408, 110, 24, -16),
    path('M 380 110 V 206 M 389 110 V 206', 'core'),
    path('M 408 110 V 90 H 467 V 139 M 408 206 V 229 H 467 V 171'),
    resistor(467, 155, { length: 32 }),
    ...source(44, 155),
    label(44, 259, '6.0 V 输入', { anchor: 'middle' }),
    label(467, 259, '2.5 Ω 负载', { anchor: 'middle' }),
    forceArrow({ from: [171, 70], to: [222, 70], color: 'brand', label: 'I线', labelDx: -15, labelDy: -10, labelSize: 15 }),
    label(255, 76, '1.0 Ω', { anchor: 'middle' }),
    label(255, 253, '1.0 Ω', { anchor: 'middle' }),
    label(169, 163, '送端 Uₛ'),
    label(341, 163, '受端 Uᵣ', { anchor: 'end' }),
  ]);
}

{
  const height = 453;
  const r = (t) => t <= 35 ? 6 - 0.2 * (t - 15) : 2 - 0.1 * (t - 35);
  const raw = (t) => 12 / (r(t) + 2);
  const visible = (t) => Math.min(3.6, raw(t));
  const at = 125 / 3;
  assert.equal(raw(31), 2.5);
  assert.ok(Math.abs(raw(at) - 3.6) < 1e-12);
  const m = graph(232, { xMin: 14, xMax: 46, yMin: 1.15, yMax: 4.25 },
    { left: 49, right: 26, top: 29, bottom: 47 });
  save('ac-sensor-calibration', height, '图 4：传感器在上臂，读取下臂电压。31 摄氏度报警，约 41.67 摄氏度起显示达到上限。', [
    label(29, 28, '读下臂电压', { weight: 600 }),
    path('M 80 91 V 53 H 243 V 65 M 80 116 V 185 H 243 V 175'),
    path('M 63 91 H 97 M 70 103 H 90 M 80 103 V 116'),
    label(56, 97, '+', { weight: 600 }),
    label(80, 141, '6.0 V', { anchor: 'middle' }),
    resistor(243, 82),
    resistor(243, 158),
    path('M 243 99 V 141 M 243 119 H 358 V 137 M 358 167 V 185 H 243'),
    ...meter(358, 152, 'V'),
    node(243, 119), node(243, 185),
    label(225, 87, 'NTC', { anchor: 'end' }),
    label(223, 165, '2.0 kΩ', { anchor: 'end' }),
    label(380, 157, '显示 U', { tone: 'brand' }),
    '<g transform="translate(0 216)">',
    axes(m, { ticks: false, xLabel: '', yLabel: '' }),
    label(10, 17, '显示电压（V）', { weight: 600 }),
    label(width - 24, 229, '温度（℃）', { anchor: 'end', weight: 600 }),
    ...legend(251, 19, '钳位前的电压', { warn: true, dash: '6 4' }),
    auxLine(m, m.xMin, 2.5, 31, 2.5),
    auxLine(m, 31, 2.5, 31, m.yMin),
    auxLine(m, m.xMin, 3.6, at, 3.6),
    auxLine(m, at, 3.6, at, m.yMin),
    plot(m, raw, { x0: at, x1: 45, warn: true, dash: '6 4' }),
    plot(m, visible, { x0: 15, x1: 45 }),
    dot(m, 31, 2.5), dot(m, at, 3.6),
    ...[1.5, 2.5, 3.6].map((v) => label(m.x(14) - 8, m.y(v) + 4, String(v), { anchor: 'end', size: 13 })),
    ...[15, 31, 45].map((v) => label(m.x(v), 204, String(v), { anchor: 'middle', size: 13 })),
    label(m.x(at) - 4, 204, '41.67', { anchor: 'end', size: 13 }),
    label(m.x(31) + 12, m.y(2.5) + 17, '报警起点', { tone: 'brand' }),
    label(m.x(at) - 12, m.y(3.6) - 12, '钳位起点', { tone: 'brand', anchor: 'end' }),
    '</g>',
  ]);
}

{
  const height = 285;
  const m = graph(height, { xMin: 0, xMax: 1, yMin: -1.24, yMax: 1.26 },
    { left: 49, right: 25, top: 43, bottom: 49 });
  const q = (fraction) => Math.cos(2 * Math.PI * fraction);
  const i = (fraction) => Math.sin(2 * Math.PI * fraction);
  assert.ok(Math.abs(q(0.25)) < 1e-12);
  assert.equal(i(0.25), 1);
  assert.equal(q(0.5), -1);
  save('ac-lc-phase', height, '图 5：归一化电荷与电流相差四分之一周期。四分之一周期时只有磁场能，半周期时只有电场能。', [
    ...legend(53, 21, '电荷 q/q₀'),
    ...legend(215, 21, '电流 i/iₘ', { warn: true, dash: '7 4' }),
    axes(m, { ticks: false, xLabel: '', yLabel: '' }),
    ...[0.25, 0.5, 0.75].map((x) => auxLine(m, x, m.yMin, x, m.yMax)),
    plot(m, q),
    plot(m, i, { warn: true, dash: '7 4' }),
    dot(m, 0.25, 1, { color: 'warn' }), dot(m, 0.5, -1),
    ...[1, 0, -1].map((v) => label(m.x(0) - 9, m.y(v) + 5, String(v), { anchor: 'end' })),
    ...['0', 'T/4', 'T/2', '3T/4', 'T'].map((str, j) => label(m.x(j / 4), 257, str, { anchor: 'middle' })),
    label(width - 12, 279, '时间 t', { anchor: 'end', weight: 600 }),
  ]);
}
