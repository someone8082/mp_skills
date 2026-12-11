// 运行：node lecture_notes/scripts/figures-P-13.mjs
import { fileURLToPath } from 'node:url';
import { PALETTE, figStyle, svgDoc, writeSvg } from './svg-kit.mjs';

const width = 500;

function label(x, y, value, { anchor = 'middle', tone = 'ink2', size = 20, weight = 400 } = {}) {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px;fill:${PALETTE[tone]};font-weight:${weight}">${value}</text>`;
}

function line(x1, y1, x2, y2, kind = 'wire') {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${kind}"/>`;
}

function path(d, kind = 'wire') {
  return `<path d="${d}" class="${kind}"/>`;
}

function rect(x, y, w, h, kind = 'part') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${kind}"/>`;
}

function dot(x, y, kind = 'node') {
  return `<circle cx="${x}" cy="${y}" r="3.6" class="${kind}"/>`;
}

function arrow(x1, y1, x2, y2, kind = 'flow') {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = [angle + Math.PI / 6, angle - Math.PI / 6]
    .map(turn => [x2 - 10 * Math.cos(turn), y2 - 10 * Math.sin(turn)]);
  return path(`M${x1} ${y1}L${x2} ${y2}M${head[0].join(' ')}L${x2} ${y2}L${head[1].join(' ')}`, kind);
}

function crosses(xs, ys) {
  return xs.flatMap(x => ys.flatMap(y => [line(x - 4, y - 4, x + 4, y + 4, 'fieldMark'),
    line(x - 4, y + 4, x + 4, y - 4, 'fieldMark')]));
}

function save(name, height, ariaLabel, pieces) {
  const slug = `p13-${name}`;
  const style = figStyle(slug, {
    '.wire': `fill:none;stroke:${PALETTE.ink2};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round`,
    '.axis': `fill:none;stroke:${PALETTE.ink3};stroke-width:1.5`,
    '.part': `fill:${PALETTE.parchment};stroke:${PALETTE.ink2};stroke-width:2`,
    '.field': `fill:${PALETTE.brandTint};stroke:${PALETTE.brand};stroke-width:1.4;stroke-dasharray:5 4`,
    '.fieldMark': `fill:none;stroke:${PALETTE.ink4};stroke-width:1.35`,
    '.main': `fill:none;stroke:${PALETTE.brand};stroke-width:3;stroke-linecap:round;stroke-linejoin:round`,
    '.dash': `fill:none;stroke:${PALETTE.ink4};stroke-width:1.6;stroke-dasharray:5 4`,
    '.node': `fill:${PALETTE.ink2}`,
    '.endpoint': `fill:${PALETTE.brand}`,
    '.flow': `fill:none;stroke:${PALETTE.brand};stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round`,
    '.force': `fill:none;stroke:${PALETTE.warn};stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round`,
    '.outline': `fill:none;stroke:${PALETTE.brand};stroke-width:2.6`,
  });
  const doc = svgDoc({ slug, width, height, ariaLabel, style, body: pieces.join('\n') });
  const target = fileURLToPath(new URL(`../assets/physics/${slug}.svg`, import.meta.url));
  console.log(writeSvg(target, doc));
}

const fluxX = time => 78 + 144 * time;
const fluxY = flux => 143 - 54 * flux;
const fluxReadings = [.30, .10, -.10, -.30, -.30, -.10].map((field, index) => [index * .5, field * 5]);
save('signed-flux', 278, '单匝磁通曲线依次在六个采样点取正一点五、正零点五、负零点五、负一点五、负一点五和负零点五毫韦伯。零点七五秒穿零。', [
  arrow(fluxX(0), 230, fluxX(0), 43, 'axis'),
  arrow(fluxX(0), fluxY(0), 451, fluxY(0), 'axis'),
  label(19, 31, 'Φ / mWb', { anchor: 'start' }),
  label(460, 135, 't / s'),
  ...[-1.5, -.5, .5, 1.5].flatMap(value => [
    line(fluxX(0) - 5, fluxY(value), fluxX(0) + 5, fluxY(value), 'axis'),
    label(64, fluxY(value) + 6, String(value).replace('-', '−'), { anchor: 'end' }),
  ]),
  ...fluxReadings.map(([t]) => line(fluxX(t), fluxY(0) - 4, fluxX(t), fluxY(0) + 4, 'axis')),
  ...[0, .5, 1, 1.5, 2, 2.5].map(time => label(fluxX(time), 259, time)),
  line(fluxX(.75), 231, fluxX(.75), fluxY(0), 'dash'),
  `<polyline class="main" points="${fluxReadings.map(([t, value]) => `${fluxX(t)},${fluxY(value)}`).join(' ')}"/>`,
  ...fluxReadings.map(([t, value]) => dot(fluxX(t), fluxY(value), 'endpoint')),
  dot(fluxX(.75), fluxY(0), 'endpoint'),
  label(fluxX(.75) + 15, fluxY(0) - 18, '0.75 s 穿零', { anchor: 'start', tone: 'brand', size: 19 }),
]);

save('switching-rail', 266, '导轨在纸面内，右端滑杆向右运动。磁场向里。导轨左端的开关和定值电阻串联。滑杆上端 a 电位比下端 b 高。', [
  rect(172, 50, 203, 151, 'field'),
  ...crosses([201, 243, 285, 327], [116, 145, 174]),
  path('M94 77H354V188H94V161M94 113V127'),
  rect(84, 127, 20, 34),
  line(94, 77, 94, 86),
  dot(94, 86),
  dot(94, 113),
  line(94, 113, 109, 91),
  line(354, 77, 354, 188, 'main'),
  dot(354, 77, 'endpoint'),
  dot(354, 188, 'endpoint'),
  label(368, 74, 'a（+）', { anchor: 'start', tone: 'brand' }),
  label(368, 200, 'b（−）', { anchor: 'start', tone: 'brand' }),
  arrow(375, 133, 452, 133),
  label(425, 120, 'v'),
  label(269, 33, 'B 垂直纸面向里', { tone: 'brand' }),
  label(62, 151, 'R'),
  label(55, 105, '开关', { size: 19 }),
  label(273, 242, '闭合时，杆内电流由 b 到 a'),
]);

function stageCircuit(center, top, bottom, verticalSides, name) {
  const left = center - 43;
  const right = center + 43;
  const midpoint = (top + bottom) / 2;
  const segments = [
    path(`M${left} ${top}H${center - 13}M${center + 13} ${top}H${right}M${left} ${bottom}H${right}`),
    rect(center - 13, top - 7, 26, 14),
    label(center, top - 13, 'R', { size: 16 }),
    label(center, bottom + 25, name, { size: 18 }),
  ];
  for (const [side, x] of [['left', left], ['right', right]]) {
    if (!verticalSides.includes(side)) {
      segments.push(line(x, top, x, bottom));
    } else {
      segments.push(line(x, top, x, midpoint - 12), line(x, midpoint + 12, x, bottom));
      segments.push(`<circle cx="${x}" cy="${midpoint}" r="12" class="part"/>`);
      const polarityX = x + (side === 'left' ? -21 : 21);
      segments.push(label(polarityX, midpoint - 7, '+', { size: 13 }), label(polarityX, midpoint + 17, '−', { size: 13 }));
    }
  }
  return segments;
}

const currentX = t => 78 + 88 * t;
const currentY = value => 348 - 490 * value;
save('finite-loop', 438, '上方为线框进入磁场时的重叠图及三阶段等效电路。下方电流图在零至一秒为正零点一安，一至三秒为零，三至四秒为负零点一安。', [
  rect(216, 29, 188, 76, 'field'),
  ...crosses([244, 271, 304, 335, 365, 391], [43, 62, 88]),
  rect(171, 42, 91, 50, 'outline'),
  arrow(91, 66, 151, 66),
  label(123, 52, 'v', { tone: 'brand', size: 20 }),
  label(307, 22, '磁场区', { tone: 'brand', size: 18 }),
  ...stageCircuit(83, 144, 194, ['right'], '进场'),
  ...stageCircuit(250, 144, 194, ['left', 'right'], '完全在场内'),
  ...stageCircuit(417, 144, 194, ['left'], '离场'),
  arrow(currentX(0), 408, currentX(0), 253, 'axis'),
  arrow(currentX(0), currentY(0), 452, currentY(0), 'axis'),
  label(16, 258, 'i / A', { anchor: 'start' }),
  label(465, currentY(0) - 9, 't / s'),
  label(67, currentY(.1) + 5, '+0.10', { anchor: 'end', size: 17 }),
  label(67, currentY(-.1) + 5, '−0.10', { anchor: 'end', size: 17 }),
  label(67, currentY(0) + 5, '0', { anchor: 'end', size: 17 }),
  ...[0, 1, 3, 4].map(t => label(currentX(t), 427, t, { size: 17 })),
  ...[1, 3, 4].map(t => line(currentX(t), currentY(-.1) + 9, currentX(t), currentY(.1) - 5, 'dash')),
  line(currentX(0), currentY(.1), currentX(1), currentY(.1), 'main'),
  line(currentX(1), currentY(0), currentX(3), currentY(0), 'main'),
  line(currentX(3), currentY(-.1), currentX(4), currentY(-.1), 'main'),
]);

save('switching-coil', 283, '左侧电源支路开关断开，右侧线圈支路与中间指示灯形成回路。瞬时电流在线圈向下、在灯向上，大小均为三安。', [
  path('M74 68H369V112M369 148V165M369 199V229H74V172M74 142V117'),
  line(74, 68, 74, 82),
  dot(74, 82),
  dot(74, 117),
  line(74, 117, 92, 93),
  line(74, 172, 74, 162),
  line(74, 142, 74, 151),
  line(55, 151, 93, 151),
  line(62, 162, 86, 162),
  label(32, 164, '6 V'),
  path('M225 68V126M225 172V229'),
  `<circle cx="225" cy="149" r="23" class="part"/>`,
  path('M213 137L237 161M237 137L213 161'),
  label(178, 145, '6 Ω 灯', { anchor: 'end', size: 19 }),
  path('M369 112 q20 3 0 9 q20 3 0 9 q20 3 0 9 q20 3 0 9'),
  rect(359, 165, 20, 34),
  label(399, 134, 'L', { anchor: 'start', size: 19 }),
  label(399, 189, '2 Ω', { anchor: 'start', size: 19 }),
  arrow(266, 185, 266, 116),
  arrow(449, 111, 449, 186),
  label(258, 209, '3 A', { tone: 'brand', size: 18 }),
  label(446, 209, '3 A', { tone: 'brand', size: 18 }),
  dot(225, 68), dot(225, 229),
  label(221, 269, '断开后，灯支路电流向上', { tone: 'brand' }),
]);

const terminal = .3;
const exit = .5 * Math.log(2);
const velocity = time => terminal * (1 - Math.exp(-time / .5));
const velocityX = time => 94 + (time / .67) * 348;
const velocityY = speed => 229 - 510 * speed;
const curve = Array.from({ length: 71 }, (_, index) => {
  const t = exit * index / 70;
  return `${velocityX(t)},${velocityY(velocity(t))}`;
}).join(' ');
save('rail-terminal', 274, '速度在场内从零逐渐升至零点一五米每秒，约零点三四七秒离场；离场后速度直线上升。水平虚线零点三米每秒为始终留在磁场内的平衡速度。', [
  arrow(velocityX(0), velocityY(0), 455, velocityY(0), 'axis'),
  arrow(velocityX(0), velocityY(0), velocityX(0), 44, 'axis'),
  label(15, 34, 'v / (m/s)', { anchor: 'start' }),
  label(468, velocityY(0) - 6, 't / s'),
  line(velocityX(0), velocityY(terminal), velocityX(.67), velocityY(terminal), 'dash'),
  line(velocityX(0), velocityY(.15), velocityX(exit), velocityY(.15), 'dash'),
  line(velocityX(exit), velocityY(0), velocityX(exit), velocityY(.15), 'dash'),
  label(81, velocityY(terminal) + 6, '0.30', { anchor: 'end' }),
  label(81, velocityY(.15) + 6, '0.15', { anchor: 'end' }),
  label(80, velocityY(0) + 6, '0', { anchor: 'end' }),
  label(velocityX(exit), 258, '0.347', { size: 18 }),
  label(211, 64, '一直在场内的平衡速度', { size: 17 }),
  `<polyline class="main" points="${curve}"/>`,
  line(velocityX(exit), velocityY(.15), velocityX(.65), velocityY(.15 + .60 * (.65 - exit)), 'force'),
  dot(velocityX(exit), velocityY(.15), 'endpoint'),
  label(velocityX(exit) - 21, 136, '离场', { tone: 'brand', size: 18 }),
  label(382, 143, '场外加速', { tone: 'warn', size: 18 }),
]);
