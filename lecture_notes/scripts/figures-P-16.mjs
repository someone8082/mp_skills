/** 由 P-16 题给参数绘制五张光路与测量示意。 */
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETTE, figStyle, forceArrow, svgDoc, writeSvg } from './svg-kit.mjs';

const output = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'physics');
const width = 570;
const styles = {
  '.glass': 'fill:' + PALETTE.brandTint,
  '.interface': 'fill:none;stroke:' + PALETTE.ink3 + ';stroke-width:1.5',
  '.fringe': 'fill:none;stroke:' + PALETTE.brand + ';stroke-width:5',
  '.measure': 'fill:none;stroke:' + PALETTE.warn + ';stroke-width:1.8',
  '.point': 'fill:' + PALETTE.brand,
  '.alternative': 'fill:none;stroke:' + PALETTE.warn + ';stroke-width:1.6;stroke-dasharray:4 4',
};
const pair = ([x, y]) => x.toFixed(2) + ',' + y.toFixed(2);
const line = (from, to, style = 'interface') =>
  '<polyline class="' + style + '" points="' + pair(from) + ' ' + pair(to) + '"/>';
const dot = ([x, y]) => '<circle class="point" cx="' + x + '" cy="' + y + '" r="3.6"/>';
const label = (x, y, value, anchor = 'start') =>
  '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" style="font-size:15px">' + value + '</text>';
const glass = (y, height) =>
  '<rect class="glass" x="26" y="' + y + '" width="518" height="' + height + '"/>';
const tangent = sine => sine / Math.sqrt(1 - sine ** 2);

function ray(from, to, color = 'brand') {
  return forceArrow({ from, to, color, width: 2.1, head: 8 });
}

function save(name, height, ariaLabel, body) {
  const slug = 'p16-' + name;
  const document = svgDoc({ slug, width, height, body: body.join('\n'), style: figStyle(slug, styles), ariaLabel });
  console.log(writeSvg(resolve(output, slug + '.svg'), document));
}

{
  const boundary = 115;
  const sinIncident = [.50, .625, .70];
  const centers = [104, 279, 453];
  const names = ['折射', '临界', '全反射'];
  save('critical-angle', 247, '材料到空气的三种光路。入射角正弦为 0.50、0.625、0.70，分别可折射、临界、全反射。', [
    glass(boundary, 93),
    line([26, boundary], [544, boundary]),
    label(30, 30, '空气'),
    label(30, 204, '材料  n=1.60'),
    ...sinIncident.flatMap((sine, index) => {
      const x = centers[index];
      const hit = [x, boundary];
      const arriving = [x - 67 * tangent(sine), boundary + 67];
      const transmittedSine = 1.6 * sine;
      const next = index === 0 ? [x + 47 * tangent(transmittedSine), boundary - 47]
        : index === 1 ? [x + 72, boundary] : [x + 67 * tangent(sine), boundary + 67];
      return [
        line([x, 49], [x, 177], 'aux'),
        ray(arriving, hit),
        ray(hit, next, index === 0 ? 'brand' : 'warn'),
        dot(hit),
        label(x, 231, 'sin i=' + sine.toFixed(index === 1 ? 3 : 2) + '　' + names[index], 'middle'),
      ];
    }),
  ]);
}

{
  const depth = .480;
  const index = 4 / 3;
  const scale = 288;
  const ySurface = 104;
  const center = 285;
  const sinAir = .5;
  const hitOffset = depth * tangent(sinAir / index) * scale;
  const apparentDepth = hitOffset / tangent(sinAir);
  const actual = [center, ySurface + depth * scale];
  const apparent = [center, ySurface + apparentDepth];
  assert.ok(apparent[1] < actual[1]);

  save('apparent-depth', 282, '空气侧角度为 30 度。两束折射光反向延长在 0.336 米深处相交，实物在 0.480 米深处。', [
    glass(ySurface, 158),
    line([26, ySurface], [544, ySurface]),
    line([center, 70], [center, 255], 'aux'),
    label(30, 34, '空气'),
    label(30, 140, '水'),
    ...[-1, 1].flatMap(sign => {
      const hit = [center + sign * hitOffset, ySurface];
      const tip = [hit[0] + sign * 54 * tangent(sinAir), ySurface - 54];
      return [
        ray(actual, hit),
        ray(hit, tip),
        line(hit, apparent, 'alternative'),
      ];
    }),
    dot(apparent),
    dot(actual),
    line([apparent[0] + 4, apparent[1]], [358, apparent[1]], 'aux'),
    label(368, apparent[1] + 5, '视深约 0.336 m'),
    label(305, actual[1] + 10, '真实深度 0.480 m'),
    label(391, 85, '空气侧 30°'),
  ]);
}

{
  const thickness = 24;
  const scale = 5;
  const incidentSine = .6;
  const incidentCosine = .8;
  const glassSine = incidentSine / 1.5;
  const top = 82;
  const bottom = top + thickness * scale;
  const a = [218, top];
  const b = [a[0] + thickness * scale * tangent(glassSine), bottom];
  const delta = (a[0] + thickness * scale * tangent(incidentSine) - b[0]) * incidentCosine;
  const projection = [b[0] + delta * incidentCosine, b[1] - delta * incidentSine];
  const begin = [a[0] - 59 * tangent(incidentSine), top - 59];
  const end = [b[0] + 54 * tangent(incidentSine), bottom + 54];
  const straight = [a[0] + (thickness * scale + 54) * tangent(incidentSine), bottom + 54];
  const [dx, dy] = [projection[0] - b[0], projection[1] - b[1]];
  assert.ok(Math.abs(dx * incidentSine + dy * incidentCosine) < 1e-12);
  const q = [projection[0] - 7 * incidentCosine, projection[1] + 7 * incidentSine];
  const w = [q[0] + 7 * incidentSine, q[1] + 7 * incidentCosine];

  save('parallel-slab', 282, '厚 24 毫米的平行板。出射光与入射光直线延长方向相同，最短侧移约 6.02 毫米。', [
    glass(top, thickness * scale),
    line([26, top], [544, top]),
    line([26, bottom], [544, bottom]),
    label(30, 40, '空气'),
    label(30, 147, '玻璃'),
    label(30, 251, '空气'),
    line([a[0], top - 33], [a[0], top + 50], 'aux'),
    line([b[0], bottom - 47], [b[0], bottom + 43], 'aux'),
    line(a, straight, 'aux'),
    ray(begin, a), ray(a, b), ray(b, end),
    line(b, projection, 'measure'),
    line(q, w, 'measure'),
    line(w, [projection[0] + 7 * incidentSine, projection[1] + 7 * incidentCosine], 'measure'),
    label(350, 173, '垂直侧移约 6.02 mm'),
    line([350, 181], [299, projection[1] + 4], 'measure'),
    label(391, 248, '入射线延长线'),
    line([384, 242], [straight[0] - 14, straight[1] - 17], 'aux'),
  ]);
}

{
  const firstOrder = 2;
  const lastOrder = 8;
  const fringes = Array.from({ length: lastOrder - firstOrder + 1 }, (_, i) => 306 + 36 * i);
  save('double-slit', 236, '双缝到屏的光路示意。第 2 到第 8 条亮纹累计六个间隔，读数差 14.40 毫米。', [
    label(102, 35, '双缝', 'middle'),
    label(229, 35, '屏', 'middle'),
    label(414, 35, '同侧亮纹（近轴）', 'middle'),
    ...[[45, 74], [98, 128], [153, 177]].map(([lo, hi]) => line([102, lo], [102, hi])),
    line([229, 52], [229, 170]),
    ray([27, 85], [102, 86]),
    ray([27, 142], [102, 141]),
    ray([102, 86], [229, 108]),
    ray([102, 141], [229, 108]),
    line([102, 195], [229, 195], 'measure'),
    line([102, 189], [102, 201], 'measure'),
    line([229, 189], [229, 201], 'measure'),
    label(165, 220, '屏距 1.25 m', 'middle'),
    line([264, 47], [264, 207], 'aux'),
    ...fringes.map(x => line([x, 81], [x, 138], 'fringe')),
    label(fringes[0], 67, '第 2 条', 'middle'),
    label(fringes.at(-1), 67, '第 8 条', 'middle'),
    line([fringes[0], 159], [fringes.at(-1), 159], 'measure'),
    line([fringes[0], 151], [fringes[0], 166], 'measure'),
    line([fringes.at(-1), 151], [fringes.at(-1), 166], 'measure'),
    label(fringes[0], 189, '3.20 mm', 'middle'),
    label(fringes.at(-1), 189, '17.60 mm', 'middle'),
    label(414, 219, '六个间隔', 'middle'),
  ]);
}

{
  const scale = 3.75;
  const point = ([x, y]) => [247 + x * scale, 123 + y * scale];
  const pins = [[-15, -20], [-7.5, -10], [15.5, 30], [23, 40]];
  const upper = 0;
  const lower = 20;
  const drawnLower = 22;
  const [pin1, pin2, pin3, pin4] = pins;
  const meet = ([x, y], [x2, y2], boundary) => [x + (x2 - x) * (boundary - y) / (y2 - y), boundary];
  const a = point(meet(pin1, pin2, upper));
  const d = point(meet(pin3, pin4, lower));
  const dAlt = point(meet(pin3, pin4, drawnLower));
  const [, top] = a;
  const [, bottom] = d;
  const [, wrong] = dAlt;
  save('pin-method', 317, '四个针孔重建入射线和出射线。实际出射点 D 为 (8,20)，下界面误描后交点 D′ 为 (9.5,22)，坐标单位为毫米。', [
    glass(top, bottom - top),
    line([26, top], [544, top]),
    line([26, bottom], [544, bottom]),
    line([26, wrong], [544, wrong], 'alternative'),
    line([29, 82], [106, 82], 'interface'),
    label(38, 73, '上界面 y=0'),
    line([29, 160], [106, 160], 'interface'),
    label(38, 151, '正确下界面 y=20'),
    line([29, 232], [106, 232], 'alternative'),
    label(38, 252, '误描下界面 y=22'),
    ray(point(pin1), a), ray(a, d), ray(d, point(pin4)),
    line(a, dAlt, 'alternative'),
    ...[pin1, pin2, pin3, pin4].flatMap((pin, index) => {
      const p = point(pin);
      return [dot(p), label(p[0] + 13, p[1] - 9, ['P₁', 'P₂', 'P₃', 'P₄'][index])];
    }),
    dot(a), dot(d), dot(dAlt),
    label(a[0] + 12, a[1] - 12, 'A'),
    line(d, [327, 175], 'interface'),
    label(335, 176, 'D (8, 20)'),
    line(dAlt, [407, 226], 'alternative'),
    label(414, 229, 'D′ (9.5, 22)'),
  ]);
}

// 图 6：双面板——左：等腰直角三棱镜全反射与浸液漏出；右：半圆柱玻璃砖偏心垂直入射临界
{
  const W = 620, H = 268;
  const slug = 'p16-prism-semicircle';
  // 左面板：直角顶点 B(66, 222)，A(66, 72)，C(216, 222)，边长 150
  const A = [66, 72], B = [66, 222], C = [216, 222];
  const hitP = [141, 147]; // 斜边 AC 中点（y=147 水平入射）
  const outQ = [141, 222]; // 垂直出射底边 BC
  // 浸液折射角 r'≈62.1°（相对斜边外法线 (+1/√2, -1/√2) 向斜边下方偏转）
  const rPrime = Math.asin((1.5 / 1.2) * Math.SQRT1_2);
  // 入射光沿 +x，斜边外法线角为 -45°（屏幕坐标 y 向下），切向向下为 +45°；折射方向与外法线成 r' 向 +x/+y 侧
  // 入射向量 (1,0) 在切向 (1/√2, 1/√2) 上投影为 +1/√2 > 0，故折射线方向为 cos(r')*nOut + sin(r')*tDown
  const nOut = [Math.SQRT1_2, -Math.SQRT1_2];
  const tDown = [Math.SQRT1_2, Math.SQRT1_2];
  const refractDir = [
    Math.cos(rPrime) * nOut[0] + Math.sin(rPrime) * tDown[0],
    Math.cos(rPrime) * nOut[1] + Math.sin(rPrime) * tDown[1],
  ];
  const refractTip = [hitP[0] + 64 * refractDir[0], hitP[1] + 64 * refractDir[1]];
  // 法线两端
  const normA = [hitP[0] - 28 * nOut[0], hitP[1] - 28 * nOut[1]];
  const normB = [hitP[0] + 32 * nOut[0], hitP[1] + 32 * nOut[1]];

  // 右面板：半圆柱圆心 O(462, 212)，半径 R=120，圆弧在上方 y <= 212
  const O = [462, 212], R = 120;
  // d1 = 6 cm → 0.6 R 向左（x = O.x - 72），d2 = 8 cm → 0.8 R 向右（x = O.x + 96），分别展示折射与全反射，互不交叉！
  const d1 = -0.6 * R, y1 = O[1] - Math.sqrt(R * R - d1 * d1); // (-72, 212-96=116)
  const P1 = [O[0] + d1, y1];
  // 在 P1 外法线 u1 = (-0.6, -0.8)，切向向左下 t1 = (-0.8, 0.6)；入射方向 (0, -1) 与 u1 夹角 sin i = 0.6，在 t1 分量为 -0.6（朝左偏离法线）
  // 折射角 sin r = 0.9, cos r = √0.19 ≈ 0.4359，方向 = cos r * u1 + sin r * (-t1)? 检查：入射 (0,-1) = 0.8*u1 + 0.6*(-t1)?
  // 算一下：0.8*(-0.6,-0.8) + 0.6*(0.8,-0.6) = (0, -1)! 对！切向分量沿 (+0.8, -0.6)！
  // 所以折射向外方向 = cos r * (-0.6,-0.8) + sin r * (0.8,-0.6) -> 偏向右侧？Wait: 光从玻璃射向空气应偏离法线！
  // 在 P1(左半圆弧)，法线向左上 (-0.6,-0.8)，入射光竖直向上 (0,-1) 在法线右侧，故折射光应更偏向右上方（更远离左上法线）！
  const u1 = [-0.6, -0.8];
  const t1 = [0.8, -0.6]; // 顺时针切向（右上）
  const cosR1 = Math.sqrt(1 - 0.81);
  const out1Dir = [cosR1 * u1[0] + 0.9 * t1[0], cosR1 * u1[1] + 0.9 * t1[1]];
  assert.ok(Math.abs(Math.hypot(...out1Dir) - 1) < 1e-12);
  const P1Out = [P1[0] + 54 * out1Dir[0], P1[1] + 54 * out1Dir[1]];
  const P1Norm = [P1[0] + 34 * u1[0], P1[1] + 34 * u1[1]];

  // d2 = +0.8 R 向右（x = O.x + 96, y = 212 - 72 = 140），发生全反射！
  const d2 = 0.8 * R, y2 = O[1] - Math.sqrt(R * R - d2 * d2);
  const P2 = [O[0] + d2, y2];
  const u2 = [0.8, -0.6]; // 外法线（右上）
  // 入射方向 v = (0, -1)，反射方向 v' = v - 2(v·u2)u2；v·u2 = 0.6 → v' = (-0.96, -0.28)（向左上方横穿玻璃）
  const ref2Dir = [-0.96, -0.28];
  const P2Ref = [P2[0] + 68 * ref2Dir[0], P2[1] + 68 * ref2Dir[1]];

  const prismSemiBody = [
    `<text x="150" y="24" text-anchor="middle" style="font-size:13px;font-weight:700">等腰直角三棱镜（n=1.50）</text>`,
    `<text x="462" y="24" text-anchor="middle" style="font-size:13px;font-weight:700">半圆柱玻璃砖（R=10 cm, n=1.50）</text>`,
    `<line class="aux" x1="306" y1="16" x2="306" y2="${H - 14}"/>`,
    // 左面板：三棱镜
    `<polygon class="glass" points="${pair(A)} ${pair(B)} ${pair(C)}"/>`,
    `<polygon class="interface" points="${pair(A)} ${pair(B)} ${pair(C)}"/>`,
    line(normA, normB, 'aux'),
    ray([24, 147], hitP, 'brand'),
    ray(hitP, [outQ[0], 254], 'brand'),
    line(hitP, refractTip, 'alternative'),
    dot(hitP),
    `<text x="56" y="74" text-anchor="end" style="font-size:13px;font-weight:600">A</text>`,
    `<text x="56" y="226" text-anchor="end" style="font-size:13px;font-weight:600">B</text>`,
    `<text x="224" y="226" text-anchor="start" style="font-size:13px;font-weight:600">C</text>`,
    `<text x="122" y="138" text-anchor="end" style="font-size:12px">45°</text>`,
    `<text x="206" y="108" text-anchor="start" style="font-size:11.5px;fill:${PALETTE.warn}">浸液 n=1.20</text>`,
    `<text x="206" y="124" text-anchor="start" style="font-size:11.5px;fill:${PALETTE.warn}">折射 r′≈62.1°</text>`,
    `<text x="154" y="252" text-anchor="start" style="font-size:11.5px;fill:${PALETTE.brand}">空气中全反射</text>`,
    // 右面板：半圆柱
    `<path class="glass" d="M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 1 ${O[0] + R} ${O[1]} Z"/>`,
    `<path class="interface" d="M ${O[0] - R} ${O[1]} A ${R} ${R} 0 0 1 ${O[0] + R} ${O[1]} Z"/>`,
    dot(O),
    `<text x="${O[0]}" y="${O[1] + 18}" text-anchor="middle" style="font-size:12px;font-weight:600">O</text>`,
    `<text x="${O[0] - R - 6}" y="${O[1] + 5}" text-anchor="end" style="font-size:12px">M</text>`,
    `<text x="${O[0] + R + 6}" y="${O[1] + 5}" text-anchor="start" style="font-size:12px">N</text>`,
    // 左侧 d=6 cm 折射
    line(O, P1Norm, 'aux'),
    ray([P1[0], 254], P1, 'brand'),
    ray(P1, P1Out, 'brand'),
    dot(P1),
    `<text x="${P1[0] - 8}" y="250" text-anchor="end" style="font-size:11.5px;fill:${PALETTE.brand}">d=6 cm</text>`,
    `<text x="352" y="64" text-anchor="start" style="font-size:11.5px;fill:${PALETTE.brand}">折射出射</text>`,
    // 右侧 d=8 cm 全反射
    line(O, P2, 'aux'),
    ray([P2[0], 254], P2, 'warn'),
    ray(P2, P2Ref, 'warn'),
    dot(P2),
    `<text x="${P2[0] + 8}" y="250" text-anchor="start" style="font-size:11.5px;fill:${PALETTE.warn}">d=8 cm</text>`,
    `<text x="530" y="96" text-anchor="start" style="font-size:11.5px;fill:${PALETTE.warn}">全反射</text>`,
    `<text x="462" y="252" text-anchor="middle" style="font-size:11px;fill:${PALETTE.ink3}">临界偏心距 ≈ 6.67 cm</text>`,
  ];
  const doc6 = svgDoc({
    slug, width: W, height: H, body: prismSemiBody.join('\n'),
    style: figStyle(slug, styles),
    ariaLabel: '左面板为等腰直角三棱镜斜边全反射与浸液折射对比；右面板为半圆柱玻璃砖垂直直径入射时 d=6 cm 折射与 d=8 cm 全反射对比。',
  });
  console.log(writeSvg(resolve(output, slug + '.svg'), doc6));
}
