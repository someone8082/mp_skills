// 运行：node lecture_notes/scripts/figures-P-15.mjs
import { fileURLToPath } from 'node:url';
import { PALETTE, figStyle, forceArrow, mapper, svgDoc, text, writeSvg } from './svg-kit.mjs';

const width = 620;
const canvas = (height) => mapper({ width, height, xMin: 0, xMax: width, yMin: 0, yMax: height,
  pad: { left: 0, right: 0, top: 0, bottom: 0 } });
const label = (height, x, y, value, options = {}) => text(canvas(height), x, height - y, value,
  { size: 16, anchor: 'middle', ...options });
const path = (d, style = 'stroke') => `<path class="${style}" d="${d}"/>`;
const line = (x1, y1, x2, y2, style = 'stroke') => `<line class="${style}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const circle = (x, y, r, style = 'point') => `<circle class="${style}" cx="${x}" cy="${y}" r="${r}"/>`;
const box = (x, y, w, h, style = 'outline', rx = 0) => `<rect class="${style}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;

function save(slug, height, ariaLabel, body) {
  const style = figStyle(slug, {
    '.dash': `fill:none;stroke:${PALETTE.ink3};stroke-width:1.8;stroke-dasharray:7 4`,
    '.stroke': `fill:none;stroke:${PALETTE.ink3};stroke-width:1.8`,
    '.grid': `fill:none;stroke:${PALETTE.ruleStrong};stroke-width:1`,
    '.strong': `fill:none;stroke:${PALETTE.brand};stroke-width:2.4`,
    '.outline': `fill:${PALETTE.ivory};stroke:${PALETTE.ink3};stroke-width:1.6`,
    '.layer': `fill:${PALETTE.tagBg};stroke:${PALETTE.brand};stroke-width:1.6`,
    '.film': `fill:${PALETTE.brandTint};stroke:${PALETTE.brand};stroke-width:1.8`,
    '.mute': `fill:${PALETTE.rule};stroke:${PALETTE.ink3};stroke-width:1.4`,
    '.point': `fill:${PALETTE.brand};stroke:${PALETTE.brand};stroke-width:1`,
  });
  const target = fileURLToPath(new URL(`../assets/physics/${slug}.svg`, import.meta.url));
  console.log(writeSvg(target, svgDoc({ slug, width, height, ariaLabel, body: body.join('\n'), style })));
}

{
  const h = 248;
  const body = [
    label(h, 153, 29, '水面侧视', { bold: true }),
    label(h, 445, 29, '方格俯视', { bold: true }),
    path('M53 149 L62 194 H241 L251 149'), line(57, 165, 247, 165, 'strong'),
    path('M137 48 L175 48 175 71 162 87 162 105 150 105 150 87 137 71 Z', 'outline'),
    path('M156 113 Q169 130 156 137 Q143 130 156 113 Z', 'layer'),
    path('M123 165 Q154 157 189 165 Q156 174 123 165 Z', 'film'),
    label(h, 174, 221, '水面上形成油膜'),
    label(h, 87, 110, '一滴溶液'),
    box(340, 52, 210, 140, 'outline'),
    path('M369 133 C358 112 382 72 422 76 C451 59 472 86 495 82 C522 87 528 118 511 134 C522 154 478 173 452 164 C422 180 382 158 369 133 Z', 'film'),
  ];
  for (let x = 375; x < 550; x += 35) body.push(line(x, 52, x, 192, 'grid'));
  for (let y = 87; y < 192; y += 35) body.push(line(340, y, 550, y, 'grid'));
  body.push(path('M369 133 C358 112 382 72 422 76 C451 59 472 86 495 82 C522 87 528 118 511 134 C522 154 478 173 452 164 C422 180 382 158 369 133 Z', 'strong'));
  body.push(label(h, 445, 221, '边界穿过的方格按占比折算'));
  save('thermal-oil-film', h, '侧视图示一滴油酸溶液落到水面，俯视图以网格框住不规则油膜。', body);
}

{
  const h = 272;
  const body = [];
  for (const state of [{ x: 160, top: 106, stop: false }, { x: 461, top: 168, stop: true }]) {
    const { x, top, stop } = state;
    body.push(label(h, x, 27, stop ? '到下限位' : '自由静止', { bold: true }));
    body.push(box(x - 45, top + 12, 90, 219 - top - 12, 'film'));
    body.push(path(`M${x - 47} 50 V220 H${x + 47} V50`));
    body.push(box(x - 48, top, 96, 12, 'mute'));
    body.push(box(x - 47, 180, 13, 12, 'mute'), box(x + 34, 180, 13, 12, 'mute'));
    body.push(box(x - 12, top - 22, 24, 22, 'outline'));
    const downStart = top - 62;
    body.push(forceArrow({ from: [x - 24, downStart], to: [x - 24, top - 3], color: 'ink3', head: 8 }));
    body.push(forceArrow({ from: [x + 24, downStart], to: [x + 24, top - 3], color: 'ink3', head: 8 }));
    body.push(label(h, x - 35, downStart + 19, '大气压力', { anchor: 'end' }));
    body.push(label(h, x + 35, downStart + 19, '重力', { anchor: 'start' }));
    body.push(forceArrow({ from: [x, top + (stop ? 43 : 55)], to: [x, top + 13], head: 8 }));
    body.push(label(h, x + 56, top + (stop ? 43 : 45), '气体推力', { anchor: 'start' }));
    if (stop) {
      body.push(forceArrow({ from: [x - 39, 219], to: [x - 39, top + 14], head: 7, color: 'ink3' }));
      body.push(label(h, x - 55, 211, '支持力', { anchor: 'end' }));
    }
    body.push(label(h, x, 249, stop ? '增加接触支持力' : '用三力求气压'));
  }
  save('thermal-piston-stop', h, '两幅竖直气缸对照。左图活塞自由静止，右图活塞到达下限位，增加向上的支持力。', body);
}

{
  const h = 240;
  const body = [
    label(h, 198, 34, '气筒刻度', { bold: true }),
    label(h, 486, 34, '表压传感器', { bold: true }),
    box(113, 79, 163, 63, 'outline', 4),
    box(159, 80, 116, 61, 'film'),
    box(146, 80, 14, 61, 'mute'),
    line(74, 110, 146, 110), line(74, 96, 74, 124),
    box(277, 103, 153, 16, 'outline'), box(430, 65, 106, 94, 'outline', 8),
    circle(486, 109, 28, 'outline'), line(486, 109, 499, 94, 'strong'),
    path('M276 170 V183 H522 V170', 'dash'),
    label(h, 402, 211, '固定气路容积也计入系统', { bold: true }),
    label(h, 200, 174, '刻度容积'),
  ];
  for (let x = 169; x < 275; x += 13) body.push(line(x, 80, x, 88));
  save('thermal-gas-apparatus', h, '气筒和传感器以刚性细管相接，气筒刻度以外的部分由下方虚线括住。', body);
}

function graph(height, boxLimits, xAxis, yAxis) {
  const [xMax, yMax] = boxLimits;
  const m = mapper({ width, height, xMin: 0, xMax, yMin: 0, yMax,
    pad: { left: 100, right: 85, top: 42, bottom: 53 } });
  const body = [
    line(m.x(0), m.y(0), m.x(xMax), m.y(0)), line(m.x(0), m.y(0), m.x(0), m.y(yMax)),
    label(height, 99, 25, 'p（kPa）', { anchor: 'start', bold: true }),
    label(height, 536, height - 10, 'V（L）', { anchor: 'end', bold: true }),
  ];
  for (const x of xAxis) {
    body.push(line(m.x(x), m.y(0), m.x(x), m.y(yMax), 'grid'));
    body.push(label(height, m.x(x), m.y(0) + 20, String(x)));
  }
  for (const y of yAxis) {
    body.push(line(m.x(0), m.y(y), m.x(xMax), m.y(y), 'grid'));
    body.push(label(height, m.x(0) - 14, m.y(y) + 5, String(y), { anchor: 'end' }));
  }
  return { m, body };
}

function segment(m, [vx, py], [ux, qy], style = 'strong') {
  return line(m.x(vx), m.y(py), m.x(ux), m.y(qy), style);
}

function direction(m, [vx, py], [ux, qy], color = 'brand') {
  const px = m.x(vx);
  const pyPx = m.y(py);
  const dx = m.x(ux) - px;
  const dy = m.y(qy) - pyPx;
  return forceArrow({ from: [px + dx * 0.47, pyPx + dy * 0.47], to: [px + dx * 0.61, pyPx + dy * 0.61], color, head: 9 });
}

function mark(h, m, [x, y], name, dx, dy) {
  return `${circle(m.x(x), m.y(y), 4)}${label(h, m.x(x) + dx, m.y(y) + dy, name, { bold: true })}`;
}

{
  const h = 290;
  const A = [2, 120];
  const B = [5, 120];
  const C = [5, 80];
  const { m, body } = graph(h, [6, 146], [2, 5], [80, 120]);
  body.push(segment(m, A, B), segment(m, B, C), segment(m, A, C, 'dash'));
  body.push(direction(m, A, B), direction(m, B, C), direction(m, A, C, 'ink3'));
  body.push(mark(h, m, A, 'A', -13, -12), mark(h, m, B, 'B', 12, -12), mark(h, m, C, 'C', 13, 18));
  save('thermal-two-paths', h, 'A 在二升一百二十千帕，B 在五升一百二十千帕，C 在五升八十千帕。', body);
}

{
  const h = 306;
  const points = [[1, 200], [1, 400], [2, 400], [2, 200]];
  const { m, body } = graph(h, [2.65, 460], [1, 2], [200, 400]);
  for (const [i, point] of points.entries()) {
    const next = points[(i + 1) % points.length];
    body.push(segment(m, point, next), direction(m, point, next));
  }
  const labels = [['A', -17, 21], ['B', -16, -11], ['C', 17, -11], ['D', 18, 21]];
  labels.forEach(([name, dx, dy], index) => body.push(mark(h, m, points[index], name, dx, dy)));
  save('thermal-cycle', h, '一升至二升、二百至四百千帕的矩形路径，沿 A、B、C、D 顺时针循环。', body);
}
