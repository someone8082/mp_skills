import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { PALETTE, figStyle, forceArrow, svgDoc, writeSvg } from './svg-kit.mjs';

const width = 620;
const ink = PALETTE.ink2;
const brand = PALETTE.brand;
const warn = PALETTE.warn;
const round = (value) => Number(value.toFixed(3));
const label = (x, y, value, color = ink, anchor = 'start') =>
  '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor +
  '" style="font-size:17px;fill:' + color + '">' + value + '</text>';
const point = ([x, y], color = brand) =>
  '<circle cx="' + round(x) + '" cy="' + round(y) + '" r="4" fill="' + color + '"/>';
const line = (from, to, color = ink, dashed = false) =>
  '<line x1="' + round(from[0]) + '" y1="' + round(from[1]) + '" x2="' + round(to[0]) +
  '" y2="' + round(to[1]) + '" stroke="' + color + '" stroke-width="1.5"' +
  (dashed ? ' stroke-dasharray="5 4"' : '') + '/>';
const path = (fn, end, color = brand, dashed = false) => {
  const points = Array.from({ length: 111 }, (_, i) => fn(end * i / 110).map(round).join(','));
  return '<polyline points="' + points.join(' ') + '" fill="none" stroke="' + color +
    '" stroke-width="2.6"' + (dashed ? ' stroke-dasharray="6 4"' : '') + '/>';
};
const arrow = (from, to, color = 'brand') => forceArrow({ from, to, color, head: 8 });
const map = (x0, y0, scale) => (x, y) => [x0 + scale * x, y0 - scale * y];
const figure = (name, height, ariaLabel, parts) => svgDoc({
  slug: 'p12-' + name, width, height, ariaLabel, body: parts.join('\n'),
  style: figStyle('p12-' + name),
});

function effectiveLength() {
  const a = [170, 232], c = [290, 232], d = [290, 72];
  assert.equal((c[0] - a[0]) / (c[1] - d[1]), 3 / 4);
  return figure('effective-length', 280, '电流从 A 到 C 再到 D，磁场向上，竖直段不受安培力。', [
    arrow(a, c), arrow(c, d), line(a, d, PALETTE.ink4, true),
    point(a), point(c), point(d),
    label(154, 258, 'A'), label(299, 258, 'C'), label(303, 68, 'D'),
    label(211, 258, '3.0 cm'), label(313, 156, '4.0 cm'),
    arrow([464, 160], [464, 80], 'ink3'), label(446, 186, '磁场 B 向上'),
  ]);
}

function halfPlane() {
  const p = map(352, 272, 112);
  const center = [-0.5, Math.sqrt(3) / 2];
  const trajectory = (angle) => p(
    center[0] + Math.cos(angle - Math.PI / 3),
    center[1] + Math.sin(angle - Math.PI / 3),
  );
  assert.ok(Math.abs(trajectory(5 * Math.PI / 3)[0] - p(-1, 0)[0]) < 1e-9);
  return figure('half-plane', 314, '正粒子从 O 逆时针沿上半平面内长弧到达左侧边界。', [
    line([78, 272], [557, 272]), path(trajectory, 5 * Math.PI / 3),
    line(p(0, 0), p(...center), PALETTE.ink4, true),
    arrow(p(0, 0), p(0.52, 0.3)), arrow(p(-1, 0), p(-0.55, -0.25)),
    point(p(0, 0)), point(p(-1, 0)), point(p(...center)),
    label(360, 296, 'O'), label(205, 297, '出射点'), label(306, 187, '圆心'),
    label(442, 58, '磁场向纸内'),
  ]);
}

function scaledArcs() {
  const p = map(120, 57, 112);
  const border = p(1.2, 0)[0];
  const trajectory = (radius) => (theta) => p(radius * Math.sin(theta), -radius * (1 - Math.cos(theta)));
  assert.equal(trajectory(1.2)(Math.PI / 2)[0], border);
  return figure('scaled-arcs', 354, '同一条带中，半径 1.0 米回返，1.2 米相切，2.0 米首次穿越。', [
    line([120, 31], [120, 343]), line([border, 31], [border, 343], ink, true),
    path(trajectory(1), Math.PI), path(trajectory(1.2), Math.PI, warn, true),
    path(trajectory(2), Math.asin(0.6), brand, true),
    point(p(0, 0)), point(p(1.2, -1.2), warn), point(p(1.2, -0.4)),
    label(98, 24, '入口'), label(272, 107, '8.0 m/s · 穿越'),
    label(272, 196, '4.8 m/s · 相切', warn), label(18, 305, '4.0 m/s · 回返'),
    label(275, 270, '右边界 x = 1.20 m'),
  ]);
}

function rotatedArcs() {
  const p = map(81, 211, 210);
  const edge = 1.7;
  const trajectory = (alpha) => (theta) => p(
    Math.cos(alpha) - Math.cos(alpha + theta),
    Math.sin(alpha) - Math.sin(alpha + theta),
  );
  const alpha30 = Math.PI / 6;
  const alpha60 = Math.PI / 3;
  const hit = Math.acos(Math.cos(alpha30) - edge) - alpha30;
  const right = p(edge, 0)[0];
  assert.ok(Math.abs(trajectory(alpha30)(hit)[0] - right) < 1e-9);
  return figure('rotated-arcs', 330, '三十度方向的固定半径轨迹穿越右边界；六十度方向的最大进深小于条带宽度。', [
    line([81, 36], [81, 322]), line([right, 36], [right, 322], ink, true),
    path(trajectory(alpha30), hit), path(trajectory(alpha60), Math.PI - alpha60, warn, true),
    point(p(0, 0)), point(trajectory(alpha30)(hit)), point(trajectory(alpha60)(Math.PI - alpha60), warn),
    label(64, 203, 'O'), label(460, 127, '30° · 穿越'),
    label(267, 43, '60° · 最右点', warn), label(453, 307, 'x = 1.70 m'),
  ]);
}

function massAnalysis() {
  const p = map(294, 66, 28);
  const orbit = (radius) => (theta) => p(radius * Math.sin(theta), radius * (Math.cos(theta) - 1));
  assert.equal(orbit(2)(Math.PI)[1], p(0, -4)[1]);
  assert.equal(orbit(4)(Math.PI)[1], p(0, -8)[1]);
  return figure('mass-analysis', 331, '狭缝右侧是分析场，两支粒子走半圆，分别在入口下方四毫米与八毫米返回。', [
    line([294, 31], [294, 309]),
    arrow([79, 66], p(0, 0)), path(orbit(2), Math.PI), path(orbit(4), Math.PI, warn, true),
    point(p(0, 0)), point(p(0, -4)), point(p(0, -8), warn),
    label(84, 49, '选速后的直行束'), label(417, 50, '分析磁场向纸外'),
    label(218, 183, '4.0 mm'), label(218, 295, '8.0 mm', warn),
  ]);
}

function circularFocus() {
  // 图 6：圆形有界磁场（R=0.20 m）磁聚焦（r=R 两条轨迹均过最高点 Q）+ r=√3 R 不聚焦对照
  const p = map(280, 178, 560); // R=0.20 -> 112 px
  const R = 0.20;
  const O = p(0, 0);
  const Q = p(0, R);
  const P1 = p(-R, 0);
  const P2 = p(-R * Math.sqrt(3) / 2, -R / 2);
  // 轨迹 1：圆心 (-R, R)，从 -π/2 逆时针转 π/2 到 0 -> Q(0, R)
  const arc1 = (th) => p(-R + R * Math.cos(-Math.PI / 2 + th), R + R * Math.sin(-Math.PI / 2 + th));
  // 轨迹 2：圆心 (-√3/2 R, 1/2 R)，从 -π/2 逆时针转 2π/3 到 π/6 -> Q(0, R)
  const arc2 = (th) => p(
    -R * Math.sqrt(3) / 2 + R * Math.cos(-Math.PI / 2 + th),
    R / 2 + R * Math.sin(-Math.PI / 2 + th),
  );
  // 轨迹 3（对照）：r = √3 R，从 (-R,0) 入射，圆心 (-R, √3 R)，转 π/3
  const rB = Math.sqrt(3) * R;
  const arcBig = (th) => p(-R + rB * Math.cos(-Math.PI / 2 + th), rB + rB * Math.sin(-Math.PI / 2 + th));
  const exitBig = arcBig(Math.PI / 3);
  assert.ok(Math.hypot(arc1(Math.PI / 2)[0] - Q[0], arc1(Math.PI / 2)[1] - Q[1]) < 1e-6);
  assert.ok(Math.hypot(arc2(2 * Math.PI / 3)[0] - Q[0], arc2(2 * Math.PI / 3)[1] - Q[1]) < 1e-6);

  return figure('circular-focus', 324, '圆形匀强磁场中 r=R 时两条平行入射轨迹均汇聚于最高点 Q，而 r=√3 R 时偏转 60° 从右侧出界。', [
    `<circle cx="${round(O[0])}" cy="${round(O[1])}" r="${round(R * 560)}" fill="${PALETTE.brandTint}" stroke="${PALETTE.ink3}" stroke-width="1.6" stroke-dasharray="6 4"/>`,
    // 水平入射箭头
    arrow([p(-R - 0.13, 0)[0], P1[1]], P1, 'brand'),
    arrow([p(-R - 0.13, 0)[0], P2[1]], P2, 'brand'),
    // 三条弧线
    path(arc1, Math.PI / 2, brand),
    path(arc2, 2 * Math.PI / 3, brand),
    path(arcBig, Math.PI / 3, warn, true),
    // 菱形辅助半径 O-Q 与 P1-O'1
    line(O, Q, PALETTE.ink4, true),
    point(O, PALETTE.ink3), point(P1), point(P2), point(Q), point(exitBig, warn),
    label(O[0] + 8, O[1] + 18, 'O', ink),
    label(Q[0] - 8, Q[1] - 12, '聚焦点 Q(0, R)', brand, 'end'),
    label(P1[0] - 12, P1[1] - 10, 'P₁（沿直径）', brand, 'end'),
    label(P2[0] - 10, P2[1] + 22, 'P₂（φ=−30°）', brand, 'end'),
    label(exitBig[0] + 10, exitBig[1] + 4, 'r=√3 R（偏转 60°）', warn, 'start'),
    label(454, 46, '磁场 B 向纸内', ink, 'start'),
    label(454, 294, 'r = R 时平行束过同一点 Q', brand, 'middle'),
  ]);
}

function superposedCircle() {
  // 图 7：双面板——左：重力与电场力平衡，洛伦兹力充当向心力；右：竖直面匀速圆周（最低点 A → 最高点 C）及撤去电场后下落示意
  const p = map(468, 258, 45); // r = 2.0 m -> 90 px, 圆左缘 x=378，圆右缘 x=558，C(0,4) -> y=78
  const A = p(0, 0), center = p(0, 2), C = p(0, 4);
  const fullCircle = (th) => p(2 * Math.cos(-Math.PI / 2 + th), 2 + 2 * Math.sin(-Math.PI / 2 + th));
  // 撤去电场后的摆线段（解析参数方程：x(t) = 10t - 12 sin(t), y(t) = 4 - 12(1 - cos(t))）取到 y=2 (cos t = 5/6, t≈0.5857)
  const tDrop = Math.acos(5 / 6);
  const dropArc = (t) => p(10 * t - 12 * Math.sin(t), 4 - 12 * (1 - Math.cos(t)));
  const hitMid = dropArc(tDrop);
  assert.ok(Math.abs(hitMid[1] - p(0, 2)[1]) < 1e-6);
  const sm = (x, y, val, color = ink, anchor = 'start') =>
    `<text x="${round(x)}" y="${round(y)}" text-anchor="${anchor}" style="font-size:14px;fill:${color}">${val}</text>`;

  return figure('superposed-circle', 306, '左面板为 qE 与 mg 平衡受力图；右面板为半径 2 米的竖直圆轨迹及最高点 C 撤去电场后的下偏轨迹。', [
    line([224, 18], [224, 290], PALETTE.ink4, true),
    sm(112, 28, '受力平衡（qE = mg）', ink, 'middle'),
    sm(456, 28, '竖直面轨迹（r = 2.0 m）', ink, 'middle'),
    // 左面板：微粒与三力
    point([106, 162]),
    arrow([106, 162], [106, 82], 'brand'),
    arrow([106, 162], [106, 242], 'ink3'),
    arrow([106, 162], [170, 162], 'warn'),
    sm(118, 96, 'qE（向上）', brand),
    sm(118, 242, 'mg（向下）', ink),
    sm(174, 150, 'qvB', warn),
    sm(112, 276, '合力仅为洛伦兹力', ink, 'middle'),
    // 右面板：完整圆周 + 撤去电场后的下偏段 + 水平线 y=2.0 m
    line([242, center[1]], [592, center[1]], PALETTE.ink4, true),
    path(fullCircle, 2 * Math.PI, brand),
    path(dropArc, tDrop, warn, true),
    arrow(A, p(1.0, 0), 'brand'),
    arrow(C, p(-1.0, 4), 'brand'),
    point(A), point(C), point(center, PALETTE.ink3), point(hitMid, warn),
    sm(A[0] + 10, A[1] + 22, 'A(0, 0)  v₀=2 m/s', brand),
    sm(C[0] + 10, C[1] - 10, 'C(0, 4) 撤去 E', brand),
    sm(center[0], center[1] + 22, '圆心 (0, 2)', ink, 'middle'),
    sm(358, hitMid[1] + 20, 'y = 2.0 m', warn, 'end'),
    sm(358, hitMid[1] + 38, 'v ≈ 6.63 m/s', warn, 'end'),
    line([362, hitMid[1] + 15], [hitMid[0] - 5, hitMid[1] + 3], warn, true),
  ]);
}

const diagrams = {
  'magnetic-effective-length': effectiveLength(),
  'magnetic-half-plane': halfPlane(),
  'magnetic-scaled-arcs': scaledArcs(),
  'magnetic-rotated-arcs': rotatedArcs(),
  'magnetic-mass-analysis': massAnalysis(),
  'magnetic-circular-focus': circularFocus(),
  'magnetic-superposed-circle': superposedCircle(),
};
for (const [name, svg] of Object.entries(diagrams)) {
  assert.ok(svg.includes('id="fig-p12-') && svg.includes('aria-label="'));
  assert.ok(!/NaN|Infinity/.test(svg));
  if (!process.argv.includes('--check')) {
    writeSvg(fileURLToPath(new URL('../assets/physics/' + name + '.svg', import.meta.url)), svg);
  }
}
console.log('P-12：七张配图参数、边界与标记通过检查。');
