import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE, figStyle, forceArrow, svgDoc, writeSvg } from './svg-kit.mjs';

const dir = fileURLToPath(new URL('../assets/math/', import.meta.url));
const ink = PALETTE.ink2;
const blue = PALETTE.brand;
const warn = PALETTE.warn;
const width = 520;
const height = 246;
const round = (x) => Number(x.toFixed(3));
const plot = (ox, oy, scale) => ([x, y]) => [round(ox + scale * x), round(oy - scale * y)];
const segment = ([x1, y1], [x2, y2], color = ink, dash = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.6"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const ring = ([cx, cy], r, color = ink, dash = '', fill = 'none') =>
  `<circle cx="${cx}" cy="${cy}" r="${round(r)}" fill="${fill}" stroke="${color}" stroke-width="1.55"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const mark = ([cx, cy], color = ink) => `<circle cx="${cx}" cy="${cy}" r="3.15" fill="${color}"/>`;
const label = ([x, y], content, dx = 0, dy = 0, anchor = 'start') =>
  `<text x="${x + dx}" y="${y + dy}" text-anchor="${anchor}">${content}</text>`;
const arrow = (from, to, color = 'brand') => forceArrow({ from, to, color, head: 7 });
const put = (slug, name, ariaLabel, parts) => writeSvg(resolve(dir, name), svgDoc({
  slug, width, height, ariaLabel,
  style: figStyle(slug, { text: `font-size:13px;fill:${ink}` }),
  body: parts.join('\n'),
}));
const split = segment([260, 22], [260, 232], PALETTE.ink4, '3 5');

{
  const map = plot(115, 220, 18);
  const P = map([1, 1]);
  const T = map([3, 2]);
  const Q = map([5, 6]);
  const R = map([9, 11]);
  put('m09-basis', 'vector-basis.svg', '基底位移从 P 经 T 到 Q，射线延长至 R', [
    segment(P, Q, ink, '4 4'), segment(Q, R, ink, '5 4'),
    arrow(P, T), arrow(T, Q, 'warn'),
    mark(P), mark(Q), mark(R),
    label(P, 'P (1, 1)', -12, 18, 'end'),
    label(T, 'e', 1, 22),
    label(map([4, 4]), '2f', 15, 4),
    label(Q, 'Q (5, 6)', 12, 4),
    label(R, 'R (9, 11)', 14, 4),
  ]);
}

{
  const map = plot(260, 175, 30);
  const O = map([0, 0]);
  const A = map([-3, 4]);
  const H = map([-3, 0]);
  put('m09-projection', 'vector-projection.svg', '向量 a 在正横轴上的投影向量由 O 指向 H', [
    segment([105, 175], [410, 175], PALETTE.ink3),
    segment(A, H, ink, '4 4'),
    arrow(O, A), arrow(O, H, 'warn'), arrow(O, map([2, 0]), 'ink3'),
    mark(A), mark(H), mark(O),
    label(A, 'A (−3, 4)', -8, -11, 'end'),
    label(H, 'H (−3, 0)', -4, 22, 'end'),
    label(O, 'O', 2, 21),
    label(map([2, 0]), 'b 方向', 12, -7),
  ]);
}

{
  const first = plot(85, 130, 25);
  const second = plot(301, 129, 25);
  const O = first([0, 0]);
  const top = 3 * Math.sqrt(3) / 2;
  const a = first([3.5, top]);
  const b = first([2.5, -top]);
  const sum = first([6, 0]);
  const center = second([3, 0]);
  const radius = Math.hypot(2, 2);
  const xLeft = 3 - radius;
  const xRight = 3 + radius;
  const A = second([1, 2]);
  const B = second([5, -2]);
  assert.ok(xLeft > 0 && xRight > 4);
  put('m09-methods', 'vector-methods.svg', '左为和差向量，右为直径圆与有效线段', [
    split,
    label([130, 18], '例 3  和差向量', 0, 0, 'middle'),
    label([390, 18], '例 4  线段与直径圆', 0, 0, 'middle'),
    segment(a, sum, ink, '4 4'), segment(b, sum, ink, '4 4'),
    arrow(O, a), arrow(O, b), arrow(O, sum), arrow(b, a, 'warn'),
    label(a, 'a', 1, -9), label(b, 'b', 2, 18),
    label(sum, 'a + b', -57, -11), label(first([3, -1]), 'a − b', 4, 0),
    ring(center, radius * 25, ink),
    segment(second([-0.6, 0]), second([6.55, 0])),
    segment(second([0, 0]), second([4, 0]), blue),
    ...[0, 4].map((x) => segment(second([x, -0.17]), second([x, 0.17]), blue)),
    segment(A, B, PALETTE.ink3, '4 4'),
    mark(A), mark(B), mark(second([xLeft, 0]), blue),
    ring(second([xRight, 0]), 3.1, warn, '', PALETTE.parchment),
    label(A, 'A', -11, -7), label(B, 'B', 5, 17),
    label(second([xLeft, 0]), '有效交点', 11, 20),
    label(second([xRight, 0]), '越界', 12, 10),
  ]);
}

{
  const map = plot(115, 202, 47);
  const A = [0, 0], B = [6, 0], C = [2, 4];
  const perimeter = Math.hypot(4, 4) + Math.hypot(2, 4) + 6;
  const centers = [
    [[8 / 3, 4 / 3], 'G', 6, 5], [[3, 1], 'O', 9, 13],
    [[2, 2], 'H', -15, -8], [[(6 * Math.sqrt(20) + 12) / perimeter, 24 / perimeter], 'I', -15, 15],
  ];
  put('m09-centers', 'vector-centers.svg', '三角形的重心 G、外心 O、垂心 H、内心 I 及内切圆', [
    segment(map(A), map(B)), segment(map(B), map(C)), segment(map(C), map(A)),
    ring(map(centers[3][0]), 24 / perimeter * 47, PALETTE.ink4, '4 4'),
    ...[[A, 'A', -8, 19], [B, 'B', 8, 17], [C, 'C', 9, 0], ...centers]
      .flatMap(([xy, name, dx, dy]) => [mark(map(xy), blue), label(map(xy), name, dx, dy)]),
  ]);
}

{
  const sc1 = 24;
  const sc2 = 17;
  const left = plot(114, 177, sc1);
  const right = plot(389, 134, sc2);
  const O = left([0, 0]);
  const center = left([1, 2]);
  const n = Math.sqrt(5);
  const near = left([1 - 2 / n, 2 - 4 / n]);
  const far = left([1 + 2 / n, 2 + 4 / n]);
  put('m09-circles', 'complex-circles.svg', '固定圆的最近与最远点，移动圆的闭圆环', [
    split,
    label([130, 18], '固定圆心', 0, 0, 'middle'),
    label([386, 18], '移动圆心', 0, 0, 'middle'),
    ring(center, 2 * sc1),
    segment(O, far, blue, '4 4'),
    mark(O), mark(center), mark(near, warn), mark(far, warn),
    label(O, '原点', -9, 16, 'end'),
    label(near, '最近点', 9, 22), label(far, '最远点', 10, -6),
    label(center, 'w', 10, 8),
    ring(right([0, 0]), 5 * sc2, blue, '', PALETTE.ivory),
    ring(right([0, 0]), sc2, blue, '', PALETTE.parchment),
    ring(right([3, 0]), 2 * sc2, warn, '4 4'),
    mark(right([0, 0])), mark(right([3, 0]), warn),
    label(right([0, 0]), 'O', -5, 12), label(right([3, 0]), 'w', 4, 15),
    label([389, 238], '从半径 1 到半径 5 的圆环', 0, 0, 'middle'),
  ]);
}
