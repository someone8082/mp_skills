import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE, block, figStyle, forceArrow, svgDoc, writeSvg } from './svg-kit.mjs';

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/physics');
const width = 520;

function label(x, y, copy, { anchor = 'start', kind = 'annotation' } = {}) {
  return `<text class="${kind}" x="${x}" y="${y}" text-anchor="${anchor}">${copy}</text>`;
}

function line(x1, y1, x2, y2, kind = 'outline') {
  return `<line class="${kind}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

function path(d, kind = 'outline') {
  return `<path class="${kind}" d="${d}"/>`;
}

function arrow(x1, y1, x2, y2, color = 'brand') {
  return forceArrow({ from: [x1, y1], to: [x2, y2], color, head: 9, width: 1.9 });
}

function box(x, y, copy, w = 60, color = 'ink2') {
  return block({ c: [x, y], w, h: 30, label: copy, color });
}

function figure(name, height, ariaLabel, body) {
  const slug = 'p08-' + name;
  const style = figStyle(slug, {
    '.fig-label': 'font-size:17px;font-weight:600',
    '.annotation': 'font-size:18px',
    '.panel-name': 'font-size:19px;font-weight:700',
    '.outline': `stroke:${PALETTE.ink3};stroke-width:1.6;fill:none`,
    '.guide': `stroke:${PALETTE.ink4};stroke-width:1.1;stroke-dasharray:5 4;fill:none`,
    '.separator': `stroke:${PALETTE.ruleStrong};stroke-width:1.2`,
    '.accent': `stroke:${PALETTE.brand};stroke-width:2.2;fill:none`,
    '.accent-dash': `stroke:${PALETTE.brand};stroke-width:2;stroke-dasharray:7 4;fill:none`,
    '.warn': `stroke:${PALETTE.warn};stroke-width:2.1;fill:none`,
    '.positive-area': `fill:${PALETTE.brandTint};stroke:none`,
    '.negative-area': `fill:${PALETTE.warnBg};stroke:none`,
  });
  const markup = svgDoc({ slug, width, height, ariaLabel, style, body: body.join('\n') });
  return [resolve(outDir, 'momentum-' + name + '.svg'), markup];
}

function impulseGraph() {
  const points = [[0, 0], [0.20, 4], [0.40, 0], [0.60, -2], [0.80, 0]];
  const x = t => Math.round(67 + 490 * t);
  const y = force => 126 - 16 * force;
  const coord = ([t, force]) => `${x(t)},${y(force)}`;
  const upper = points.slice(0, 3).map(coord).join(' ');
  const lower = points.slice(2).map(coord).join(' ');
  return figure('impulse-graph', 224, '例 1 水平合力图。时间零至 0.40 s 为正三角形，高 4.0 N；0.40 至 0.80 s 为负三角形，谷值 −2.0 N。', [
    `<polygon class="positive-area" points="${upper}"/>`,
    `<polygon class="negative-area" points="${lower}"/>`,
    arrow(67, y(0), 493, y(0), 'ink3'),
    arrow(67, 183, 67, 37, 'ink3'),
    label(22, 27, 'Fₓ（N）'),
    label(504, 108, 't（s）', { anchor: 'end' }),
    ...[4, -2].flatMap(force => [
      line(61, y(force), 73, y(force)),
      label(54, y(force) + 6, force === 4 ? '4.0' : '−2.0', { anchor: 'end' }),
    ]),
    line(x(0), y(4), x(0.20), y(4), 'guide'),
    line(x(0), y(-2), x(0.60), y(-2), 'guide'),
    ...points.map(([t, force]) => line(x(t), y(force), x(t), 186, 'guide')),
    `<polyline class="accent" points="${upper}"/>`,
    `<polyline class="warn" points="${lower}"/>`,
    ...points.map(([t]) => label(x(t), 209, t ? t.toFixed(2) : '0', { anchor: 'middle' })),
  ]);
}

function collisionOrder() {
  return figure('collision-order', 273, '例 3 的两种结构。A 初始向右，B 初始向左。同轨车体在接触时维持原先左右次序，平行导向结构具有左、右两个刷套端口。', [
    label(25, 30, '同轨车体', { kind: 'panel-name' }),
    arrow(414, 28, 471, 28, 'ink3'),
    label(488, 34, '+x', { anchor: 'end' }),
    label(119, 65, '3.0 m/s', { anchor: 'middle' }),
    label(398, 65, '3.0 m/s', { anchor: 'middle' }),
    box(133, 100, 'A'), box(384, 100, 'B'),
    arrow(173, 101, 219, 101), arrow(343, 101, 297, 101),
    line(35, 121, 485, 121), line(25, 140, 495, 140, 'separator'),
    label(25, 170, '可通过的平行导向结构', { kind: 'panel-name' }),
    line(41, 224, 479, 224, 'guide'),
    box(111, 224, 'A', 49),
    arrow(147, 224, 193, 224),
    arrow(448, 224, 402, 224),
    path('M 232 201 H 356 M 232 247 H 356 M 232 201 V 213 M 232 235 V 247 M 356 201 V 213 M 356 235 V 247'),
    label(294, 192, 'B 的刷套', { anchor: 'middle' }),
    label(232, 267, '左口', { anchor: 'middle' }),
    label(356, 267, '右口', { anchor: 'middle' }),
  ]);
}

function labMethods() {
  const launchX = 81;
  const top = 190;
  const bottom = 279;
  const landings = [
    { cm: 20, name: '碰后 A', style: 'accent' },
    { cm: 60, name: '无碰撞 A', style: 'accent-dash' },
    { cm: 78, name: '碰后 B', style: 'warn' },
  ];
  const toX = centimeters => launchX + centimeters * 4.35;
  const flight = (cm, kind) => {
    const endX = toX(cm);
    return path(`M ${launchX} ${top} Q ${(launchX + endX) / 2} ${top}, ${endX} ${bottom}`, kind);
  };
  const readingList = landings.map(({ cm }) => cm.toFixed(1)).join('、');
  return figure('lab-methods', 332, `例 4 的气垫光电门与等高平抛。碰后 A、无碰撞 A 与碰后 B 的平均水平位移分别为 ${readingList} cm。`, [
    label(23, 29, '气垫导轨与光电门', { kind: 'panel-name' }),
    line(42, 99, 477, 99),
    box(181, 81, 'A', 66),
    box(397, 81, 'B', 68),
    `<rect x="170" y="46" width="20" height="19" class="outline"/>`,
    line(192, 51, 242, 51, 'guide'),
    label(250, 57, '挡光片'),
    path('M 310 92 V 65 Q 310 51 325 51 H 348 V 92'),
    line(318, 68, 340, 68, 'guide'),
    label(329, 124, '光电门', { anchor: 'middle' }),
    line(23, 139, 497, 139, 'separator'),
    label(23, 166, '等高平抛落点', { kind: 'panel-name' }),
    line(30, top, launchX, top),
    line(launchX, top + 7, launchX, bottom, 'guide'),
    ...landings.map(({ cm, style }) => flight(cm, style)),
    line(70, bottom, 491, bottom),
    ...landings.flatMap(({ cm, name }) => {
      const x = toX(cm);
      return [line(x, bottom - 3, x, bottom + 4),
        label(x, 304, name, { anchor: 'middle' }), label(x, 326, `${cm.toFixed(1)} cm`, { anchor: 'middle' })];
    }),
  ]);
}

function skaterRecoil() {
  return figure('recoil-skater', 235, '例 5 滑板反冲。分离前滑袋同学生一同向右；分离结束时滑袋相对学生向左。', [
    label(22, 32, '分离前', { kind: 'panel-name' }),
    box(200, 60, '滑袋', 73),
    box(291, 60, '学生与板', 106),
    line(50, 83, 483, 83),
    arrow(357, 60, 459, 60),
    label(407, 43, '0.40 m/s', { anchor: 'middle' }),
    line(23, 109, 497, 109, 'separator'),
    label(22, 139, '分离结束', { kind: 'panel-name' }),
    box(146, 173, '滑袋', 73),
    box(362, 173, '学生与板', 106),
    line(50, 195, 483, 195),
    arrow(285, 169, 201, 169),
    label(245, 222, '滑袋相对学生 −5.2 m/s', { anchor: 'middle' }),
  ]);
}

function stageModels() {
  const ramp = y => path(`M 235 ${y} H 293 Q 373 ${y}, 456 ${y - 48}`, 'accent');
  return figure('stage-models', 387, '例 6 的分段图。A、B 先接合，随后分别接入固定曲轨、可水平滑动的曲轨或 C 车附带的轻弹簧。', [
    label(23, 30, '短时接合', { kind: 'panel-name' }),
    box(206, 38, 'A', 49), box(280, 38, 'B', 49),
    arrow(114, 38, 172, 38), arrow(320, 38, 377, 38),
    box(434, 38, 'A 与 B', 88),
    line(23, 67, 497, 67, 'separator'),
    label(23, 104, '（1）固定曲轨', { kind: 'panel-name' }),
    box(273, 123, 'A 与 B', 74), ramp(140),
    path('M 300 147 l -9 12 M 340 142 l -9 12 M 380 129 l -9 12 M 420 111 l -9 12'),
    line(23, 169, 497, 169, 'separator'),
    label(23, 204, '（2）可动曲轨', { kind: 'panel-name' }),
    label(45, 234, '底座 6.0 kg'),
    box(273, 232, 'A 与 B', 74), ramp(249),
    path('M 329 249 V 259 H 456 V 201'),
    arrow(360, 267, 333, 267, 'ink3'), arrow(426, 267, 453, 267, 'ink3'),
    line(23, 281, 497, 281, 'separator'),
    label(23, 315, '（3）自由压簧', { kind: 'panel-name' }),
    label(45, 345, 'C 车 6.0 kg'),
    line(232, 352, 477, 352),
    box(270, 333, 'A 与 B', 75), box(439, 333, 'C', 60),
    path('M 322 333 H 330 l 5 -8 l 10 16 l 10 -16 l 10 16 l 10 -16 l 10 16 l 5 -8 H 410', 'accent'),
    label(370, 377, '轻弹簧 300 N/m', { anchor: 'middle' }),
  ]);
}

const figures = [impulseGraph(), collisionOrder(), labMethods(), skaterRecoil(), stageModels()];
assert.equal(new Set(figures.map(([target]) => target)).size, 5);
for (const [target, markup] of figures) {
  assert.match(markup, /^<svg id="fig-p08-[a-z-]+" /);
  assert.match(markup, /role="img" aria-label="[^"]+"/);
  writeSvg(target, markup);
  console.log(target);
}
