import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figStyle, forceArrow, PALETTE, svgDoc, writeSvg } from './svg-kit.mjs';

const dir = fileURLToPath(new URL('../assets/physics/', import.meta.url));
const width = 520;
const { brand, warn, ink2, ink4, ivory } = PALETTE;
const round = (n) => Number(n.toFixed(2));
const coords = ([x, y]) => [round(x), round(y)];
const mark = ([x, y], color = brand, r = 4) =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${color}"/>`;
const line = (a, b, color = ink2, dashed = false) => {
  const [x1, y1] = coords(a);
  const [x2, y2] = coords(b);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.6"${dashed ? ' stroke-dasharray="5 5"' : ''}/>`;
};
const label = (x, y, str, anchor = 'middle') =>
  `<text x="${round(x)}" y="${round(y)}" text-anchor="${anchor}">${str}</text>`;
const arrow = (from, to, color = 'brand') => forceArrow({ from: coords(from), to: coords(to), color, head: 8 });
const path = (points, color) =>
  `<polyline points="${points.map(p => coords(p).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5"/>`;

function put(name, height, ariaLabel, parts) {
  const slug = 'p05-' + name;
  writeSvg(resolve(dir, 'curve-' + name + '.svg'), svgDoc({
    slug, width, height, ariaLabel,
    body: parts.join('\n'),
    style: figStyle(slug, { text: 'font-size:15px;fill:' + ink2 }),
  }));
}

{
  const A = [142, 177], H = [318, 177], O = [318, 45];
  assert.equal((H[0] - A[0]) / (H[1] - O[1]), 4 / 3);
  put('rope-projection', 216, '绳的水平投影 4 米，轮到滑块的高差 3 米，滑块沿桌面向轮下方移动', [
    line([42, 177], [466, 177], ink4), line(A, O, brand),
    line(H, O, ink4, true), mark(O, warn, 7),
    `<rect x="127" y="157" width="29" height="20" rx="2" fill="${ivory || PALETTE.paper2}" stroke="${ink2}"/>`,
    arrow([180, 155], [252, 155]),
    label(142, 149, '滑块'), label(352, 49, '滑轮', 'start'),
    label(218, 94, '斜绳'), label(358, 113, '3 m'), label(232, 201, '4 m'),
  ]);
}

{
  const map = (x, drop) => [54 + 101 * x, 43 + 31 * drop];
  const sample = (t) => map(4 * t, 5 * t * t);
  assert.deepEqual(coords(sample(1)), [458, 198]);
  put('projectile-samples', 232, '平抛每 0.2 秒记录一次，横向等距，竖直落差逐渐增大', [
    arrow(map(0, 0), map(4.25, 0), 'ink3'),
    arrow(map(0, 0), map(0, 5.24), 'ink3'),
    path(Array.from({ length: 31 }, (_, i) => sample(i / 30)), brand),
    ...[0, 0.2, 0.4, 0.6, 0.8, 1].flatMap(t => [
      mark(sample(t)),
      label(sample(t)[0] + (t === 1 ? -12 : 5), sample(t)[1] + (t === 0 ? -14 : 21), t.toFixed(1) + ' s'),
    ]),
    line(map(0, 5), map(4.2, 5), ink4),
    label(492, 37, 'x'), label(49, 219, 'y'), label(390, 218, '地面'),
  ]);
}

{
  const cases = [
    ['轻绳', [[88, 131]]],
    ['轻杆', [[204, 44], [204, 131]]],
    ['圆环内侧', [[320, 131]]],
    ['凸圆外侧', [[436, 44]]],
  ];
  put('loop-constraints', 178, '四种约束在顶点允许施加的力方向：绳和内轨向下，轻杆双向，外轨向上。径向正向向下', [
    label(262, 21, '顶点处约束力可取的方向'),
    ...cases.flatMap(([name, ends], i) => {
      const x = 88 + 116 * i;
      return [
        path([[x - 31, 100], [x - 20, 88], [x, 81], [x + 20, 88], [x + 31, 100]], ink4),
        mark([x, 80], ink2),
        ...ends.map(y => arrow([x, y[1] > 80 ? 87 : 73], y, y[1] > 80 ? 'brand' : 'warn')),
        label(x, 155, name),
      ];
    }),
  ]);
}

{
  const p = (x, y) => [54 + x * 49, 64 + y * 8];
  const drop = (x) => 5 * (x / 4) ** 2;
  const incline = (x) => 2.5 * x - 3.75;
  [2, 6].forEach(x => assert.equal(drop(x), incline(x)));
  put('slope-window', 246, '平抛轨迹与斜板所在直线有两个交点，只有横坐标 6 米位于实际板面 4 到 8 米之间', [
    arrow(p(0, 0), p(8.45, 0), 'ink3'), arrow(p(0, 0), p(0, 19.5), 'ink3'),
    path(Array.from({ length: 29 }, (_, i) => p(i / 4, drop(i / 4))), brand),
    line(p(0, incline(0)), p(4, incline(4)), warn, true),
    line(p(4, incline(4)), p(8, incline(8)), warn),
    line([250, 118], [250, 137], ink4),
    mark(p(4, incline(4)), warn, 2.5),
    mark(p(2, drop(2)), warn), mark(p(6, drop(6)), warn),
    label(143, 112, '延长线交点'), label(323, 181, '板面接触点'),
    label(250, 154, '板面起端'), label(453, 210, '板面终端'),
    label(487, 68, 'x'), label(47, 233, 'y'),
  ]);
}

{
  const map = (x, y) => [54 + 39 * x, 131 - 39 * y];
  const point = map(4.8, -1.8);
  const center = map(7.8, 2.2);
  const phi = Math.atan2(-4, -3);
  assert.equal(8 * 3 - 6 * 4, 0);
  put('arc-entry', 257, '抛体沿圆弧 P 处切线进入，支持力朝圆心 C，弧只从 P 起向右下延伸', [
    arrow(map(0, 0), map(9.6, 0), 'ink3'),
    path(Array.from({ length: 21 }, (_, i) => {
      const t = 0.6 * i / 20;
      return map(8 * t, -5 * t ** 2);
    }), brand),
    path(Array.from({ length: 25 }, (_, i) => {
      const angle = phi + (-Math.PI / 2 - phi) * i / 24;
      return map(7.8 + 5 * Math.cos(angle), 2.2 + 5 * Math.sin(angle));
    }), warn),
    line(point, center, ink4, true),
    arrow(point, [point[0] + 54, point[1] + 40.5]),
    mark(point, warn), mark(center),
    label(point[0] - 17, point[1] + 9, 'P'),
    label(center[0] + 18, center[1] + 3, 'C'),
    label(300, 209, '入轨速度', 'start'), label(446, 132, 'x'),
  ]);
}
