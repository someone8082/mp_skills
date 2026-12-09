// 运行：node lecture_notes/scripts/figures-M-12.mjs
import { fileURLToPath } from 'node:url';
import { PALETTE, axes, dot, figStyle, grid, mapper, svgDoc, text, writeSvg } from './svg-kit.mjs';

const width = 640;
const pad = { left: 32, right: 32, top: 20, bottom: 24 };

function coordinatePlane(yMin, yMax, xMin = -6, xMax = 6) {
  const unit = (width - pad.left - pad.right) / (xMax - xMin);
  return mapper({ xMin, xMax, yMin, yMax, width,
    height: Math.round(unit * (yMax - yMin) + pad.top + pad.bottom), pad });
}

function point(m, [x, y]) {
  return `${m.x(x).toFixed(2)},${m.y(y).toFixed(2)}`;
}

function path(m, points, kind = 'curve') {
  return `<polyline class="${kind}" points="${points.map(p => point(m, p)).join(' ')}"/>`;
}

function ellipse(a, b) {
  return Array.from({ length: 241 }, (_, i) => {
    const angle = i * Math.PI / 120;
    return [a * Math.cos(angle), b * Math.sin(angle)];
  });
}

function save(slug, m, ariaLabel, content, ticks = true) {
  const style = figStyle(slug, {
    '.guide': `fill:none;stroke:${PALETTE.ink3};stroke-width:1.4;stroke-dasharray:6 4`,
    '.curve-dashed': `fill:none;stroke:${PALETTE.brand};stroke-width:2;stroke-dasharray:8 4`,
    '.chord': `fill:none;stroke:${PALETTE.ink};stroke-width:2.6`,
    '.fig-label': 'font-size:15px',
  });
  const body = [grid(m), axes(m, { xStep: 2, yStep: 2, ticks }), ...content].join('\n');
  const target = fileURLToPath(new URL(`../assets/math/${slug}.svg`, import.meta.url));
  console.log(writeSvg(target, svgDoc({ slug, width, height: m.height, ariaLabel, style, body })));
}

function rightAngle(vertex, first, second) {
  const arm = ([x, y]) => {
    const dx = x - vertex[0], dy = y - vertex[1];
    const scale = 0.45 / Math.hypot(dx, dy);
    return [dx * scale, dy * scale];
  };
  const [ux, uy] = arm(first), [vx, vy] = arm(second);
  const [x, y] = vertex;
  return [[x + ux, y + uy], [x + ux + vx, y + uy + vy], [x + vx, y + vy]];
}

{
  const m = coordinatePlane(-8, 5, -6, 14);
  const circle = (cx, cy) => ellipse(5, 5).map(([x, y]) => [x + cx, y + cy]);
  const markP = [6, 3];
  save('conic-circle-chord', m, '例 1，两圆的圆心为 O₁ 和 O₂。竖线连接两个交点，P 为题设中的外点。', [
    path(m, circle(1, -2)),
    path(m, circle(7, -2), 'curve-dashed'),
    path(m, [[4, -6], [4, 2]], 'chord'),
    dot(m, 4, 2, { label: 'A', dx: 0, dy: -22, anchor: 'middle' }),
    dot(m, 4, -6, { label: 'B', dx: 0, dy: 25, anchor: 'middle' }),
    dot(m, 1, -2, { label: 'O₁', dx: 0, dy: -16, anchor: 'middle' }),
    dot(m, 7, -2, { label: 'O₂', dx: 9, dy: -12 }),
    dot(m, ...markP, { label: 'P', dx: 10, dy: -13 }),
  ], false);
}

{
  const m = coordinatePlane(-4, 4);
  const a = 5;
  const c = 4;
  const b = Math.sqrt(a * a - c * c);
  const left = [-c, 0];
  const right = [c, 0];
  const p = [0, b];
  save('conic-ellipse-focus', m, '例 2，椭圆的两个焦点 F₁、F₂ 与短轴端点 P；虚线段 PF₁、PF₂ 等长。', [
    path(m, ellipse(a, b)),
    path(m, [left, p, right], 'guide'),
    dot(m, ...left, { label: 'F₁', dx: -10, dy: -9, anchor: 'end' }),
    dot(m, ...right, { label: 'F₂', dx: 10, dy: 19 }),
    dot(m, ...p, { label: 'P(0, 3)', dx: 10, dy: -12 }),
  ]);
}

{
  const m = coordinatePlane(-3, 4);
  const a = 3;
  const b = 2;
  const h = 2;
  const aSquared = a * a;
  const bSquared = b * b;
  const denominator = aSquared + bSquared;
  const mx = -aSquared * h / denominator;
  const halfWidth = a * b * Math.sqrt(denominator - h * h) / denominator;
  const onLine = x => [x, x + h];
  const left = onLine(mx - halfWidth);
  const right = onLine(mx + halfWidth);
  const mid = onLine(mx);
  save('conic-ellipse-chord', m, '例 3，直线 y＝x＋2 截椭圆所得弦 AB；粗实线为弦，虚线为直线延长和三角形辅助边。', [
    path(m, ellipse(a, b)),
    path(m, [onLine(m.yMin - h), onLine(m.yMax - h)], 'guide'),
    path(m, [left, [0, 0], right], 'guide'),
    path(m, [left, right], 'chord'),
    dot(m, ...left, { label: 'A', dx: -18, dy: -6, anchor: 'end' }),
    dot(m, ...right, { label: 'B', dx: -18, dy: -17, anchor: 'end' }),
    dot(m, ...mid, { label: 'M', dx: -13, dy: -8, anchor: 'end' }),
    dot(m, 0, 0, { label: 'O', dx: -14, dy: 24, anchor: 'end' }),
    text(m, 1.85, 3.28, 'y = x + 2', { dx: 8 }),
  ], false);
}

{
  const m = coordinatePlane(-9, 10, -3, 16);
  const h = 8, slope = 1 / 4;
  const mid = 4 * slope;
  const radius = Math.sqrt(mid * mid + 8 * h);
  const onChord = y => [h + slope * y, y];
  const low = onChord(mid - radius), high = onChord(mid + radius);
  const O = [0, 0];
  const parabola = Array.from({ length: 121 }, (_, i) => {
    const y = m.yMin + i * (m.yMax - m.yMin) / 120;
    return [y * y / 8, y];
  });
  save('conic-parabola-chord', m, '例 5 的一条斜弦 AB。O 是顶点，OA 与 OB 垂直，弦穿过定点 K(8, 0)。', [
    path(m, parabola),
    path(m, [low, O, high], 'guide'),
    path(m, [low, high], 'chord'),
    path(m, rightAngle(O, low, high)),
    dot(m, ...low, { label: 'A', dx: 18, dy: -12 }),
    dot(m, ...high, { label: 'B', dx: 20, dy: 12 }),
    dot(m, ...O, { label: 'O', dx: -13, dy: 19, anchor: 'end' }),
    dot(m, ...onChord(0), { label: 'K(8, 0)', dx: 15, dy: 18 }),
  ], false);
}

{
  const m = coordinatePlane(-3.2, 4.5, -6.5, 6.5);
  const first = [-5, 0], second = [5, 0], vertex = [3 * Math.sqrt(41) / 5, 16 / 5];
  const branch = sign => Array.from({ length: 141 }, (_, i) => {
    const y = m.yMin + i * (m.yMax - m.yMin) / 140;
    return [sign * 3 * Math.sqrt(1 + (y / 4) ** 2), y];
  });
  save('conic-hyperbola-focus', m, '例 6，双曲线上右支点 P 与两个焦点 F₁、F₂ 构成直角三角形。', [
    path(m, branch(-1)), path(m, branch(1)),
    path(m, [first, vertex, second], 'chord'),
    path(m, rightAngle(vertex, first, second), 'guide'),
    dot(m, ...first, { label: 'F₁', dx: -10, dy: 19, anchor: 'end' }),
    dot(m, ...second, { label: 'F₂', dx: 10, dy: 19 }),
    dot(m, ...vertex, { label: 'P', dx: 16, dy: -8 }),
  ], false);
}

{
  const m = coordinatePlane(-9, 10, -3, 16);
  const p = 4;
  const focus = [p / 2, 0];
  const theta = Math.PI / 3;
  const near = (actual, expected, eps, msg) => {
    if (!(Math.abs(actual - expected) <= eps)) throw new Error(`${msg}: ${actual} ≠ ${expected}`);
  };
  // 方向角口径：两条焦半径由 p/(1∓cosθ) 给出，端点必须落在抛物线上。
  const near0 = p / (1 - Math.cos(theta));
  const far0 = p / (1 + Math.cos(theta));
  const A = [focus[0] + near0 * Math.cos(theta), near0 * Math.sin(theta)];
  const B = [focus[0] - far0 * Math.cos(theta), -far0 * Math.sin(theta)];
  for (const [name, [x, y]] of [['A', A], ['B', B]]) near(y * y - 8 * x, 0, 1e-9, `图7 ${name} 在抛物线上`);
  near(A[1] * B[1], -p * p, 1e-9, '图7 端点纵坐标积');
  near(Math.hypot(A[0] - focus[0], A[1]) + Math.hypot(B[0] - focus[0], B[1]),
    2 * p / Math.sin(theta) ** 2, 1e-9, '图7 弦长');
  // 通径：θ = 90° 的弦，端点 (±p/2, ±p)。
  near((p) ** 2 - 8 * p / 2, 0, 1e-9, '图7 通径端点在抛物线上');
  const parabola = Array.from({ length: 161 }, (_, i) => {
    const y = m.yMin + i * (m.yMax - m.yMin) / 160;
    return [y * y / (2 * p), y];
  });
  save('conic-parabola-focus', m, '例 7，过焦点 F 的弦 AB 与 x 轴成 60 度；虚线竖段为通径 CD，即弦长最小处。', [
    path(m, parabola),
    path(m, [[focus[0], -p], [focus[0], p]], 'curve-dashed'),
    path(m, [[0, 0], A], 'guide'),
    path(m, [[0, 0], B], 'guide'),
    path(m, [A, B], 'chord'),
    dot(m, ...A, { label: 'A', dx: -12, dy: -6, anchor: 'end' }),
    dot(m, ...B, { label: 'B', dx: -12, dy: 18, anchor: 'end' }),
    dot(m, focus[0], p, { label: 'C', dx: -10, dy: 0, anchor: 'end' }),
    dot(m, focus[0], -p, { label: 'D', dx: -10, dy: 16, anchor: 'end' }),
    dot(m, ...focus, { label: 'F', dx: -10, dy: -14, anchor: 'end' }),
    dot(m, 0, 0, { label: 'O', dx: -13, dy: 19, anchor: 'end' }),
    text(m, 3.95, 1.05, '60°', { anchor: 'middle' }),
  ], false);
}

{
  const m = coordinatePlane(-4, 4);
  const a = 3;
  const b = 2;
  const mx = 4;
  const yEnd = b * Math.sqrt((mx / a) ** 2 - 1);
  const branch = sign => Array.from({ length: 201 }, (_, i) => {
    const y = m.yMin + i * (m.yMax - m.yMin) / 200;
    return [sign * a * Math.sqrt(1 + (y / b) ** 2), y];
  }).filter(([x]) => Math.abs(x) <= m.xMax);
  const low = [mx, -yEnd];
  const high = [mx, yEnd];
  save('conic-hyperbola-midpoint', m, '例 4，左右两支双曲线；右支上的竖直弦 AB 以 M(4,0) 为中点。', [
    path(m, branch(-1)),
    path(m, branch(1)),
    path(m, [[mx, m.yMin], [mx, m.yMax]], 'guide'),
    path(m, [low, high], 'chord'),
    dot(m, ...low, { label: 'A', dx: -10, dy: 18, anchor: 'end' }),
    dot(m, ...high, { label: 'B', dx: -10, dy: -10, anchor: 'end' }),
    dot(m, mx, 0, { label: 'M(4, 0)', dx: 10, dy: -9 }),
    text(m, mx, 3.72, 'x = 4', { dx: -12, anchor: 'end' }),
  ], false);
}
