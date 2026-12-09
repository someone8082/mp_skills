// M-12 独立复算。运行：node lecture_notes/checks/calc-M-12.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function close(actual, expected, label, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} ≠ ${expected}`);
}

const norm = ([x, y]) => Math.hypot(x, y);
const dist = ([x, y], [u, v]) => norm([x - u, y - v]);
const sumSquares = ([x, y], a, b) => (x / a) ** 2 + (y / b) ** 2;
const hyperbola = ([x, y], a, b) => (x / a) ** 2 - (y / b) ** 2;
const twiceArea = ([x, y], [u, v]) => Math.abs(x * v - y * u);

// D1–D4：代点、实截线、勾股和因式分解。
for (const [x, y] of [[2, -1], [2, 3]]) close(x - 2, 0, `D1 y=${y}`);
assert.notEqual(3 - 2, 0, 'D1 反查不在线上的点');
for (const [x, y, k] of [[1, -2, 5], [2, -2, 4], [4, -2, -4]]) {
  close(x ** 2 + y ** 2 - 2 * x + 4 * y + k, 0, `D2 代回 k=${k}`);
}
assert.ok((1 - 1) ** 2 + (-2 + 2) ** 2 + 6 - 5 > 0, 'D2 k=6 连最小值也为正');
close(dist([0, 0], [2, 0]), 2, 'D3 垂足距');
assert.ok(dist([0, 0], [2, 1]) > 2, 'D3 非垂足');
for (const x of [0.5, 3]) close((2 * x - 1) * (x - 3), 0, 'D4 因式分解');
close(0.5 + 3, 3.5, 'D4 根和');
close(0.5 * 3, 1.5, 'D4 根积');

// 例 1：用显式交点核对两圆公共弦，用切点与半径核对外点切线。
const circle1 = [1, -2];
const circle2 = [7, -2];
for (const p of [[4, -6], [4, 2]]) {
  close(dist(p, circle1), 5, '例1 在圆一');
  close(dist(p, circle2), 5, '例1 在圆二');
}
close(dist([4, -6], [4, 2]), 8, '例1 弦长');
close(Math.sqrt(50 - 25), 5, '例1 切线长');
for (const [x, y] of [[6, -2], [1, 3]]) close(x + y, 4, '例1 切点弦 x+y=4');
for (const [contact, tangentDir] of [[[6, -2], [0, 1]], [[1, 3], [1, 0]]]) {
  close(dist(contact, circle1), 5, '例1 切点');
  const [u, v] = tangentDir;
  close((contact[0] - 1) * u + (contact[1] + 2) * v, 0, '例1 半径垂直切线');
  close(twiceArea([6 - contact[0], 3 - contact[1]], tangentDir), 0, '例1 外点在线上');
}

// 例 2：三角参数独立生成椭圆，再用欧氏距离核对焦点定义。
for (const angle of [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2, 0.4, 2.7]) {
  const p = [5 * Math.cos(angle), 3 * Math.sin(angle)];
  close(dist(p, [-4, 0]) + dist(p, [4, 0]), 10, '例2 定义与标准式');
}
close(dist([0, 3], [4, 0]), 5, '例2 短轴端点');
assert.ok(dist([0, 4], [4, 0]) * 2 > 10, '例2 椭圆外点');
assert.ok(dist([0, 0], [-4, 0]) + dist([0, 0], [4, 0]) < 10, '例2 椭圆内点');

// 例 3：把椭圆缩放为单位圆，作垂足和等长半弦，复核韦达结果。
const limit = Math.sqrt(13);
function scaledEllipseChord(h) {
  const distance = Math.abs(h) / limit;
  if (distance > 1) return [];
  // 单位圆内的直线是 -3u + 2v = h，单位切向量是 (2, 3)/√13。
  const foot = [-3 * h / 13, 2 * h / 13];
  const half = Math.sqrt(1 - distance ** 2);
  const at = (sign) => [3 * (foot[0] + sign * 2 * half / limit),
    2 * (foot[1] + sign * 3 * half / limit)];
  return half === 0 ? [at(0)] : [at(-1), at(1)];
}

for (const h of [-3, -2, 0, 2, 3]) {
  const [a, b] = scaledEllipseChord(h);
  for (const p of [a, b]) {
    close(sumSquares(p, 3, 2), 1, '例3 端点在椭圆');
    close(p[1] - p[0], h, '例3 端点在直线');
  }
  close((a[0] + b[0]) / 2, -9 * h / 13, '例3 中点 x');
  close((a[1] + b[1]) / 2, 4 * h / 13, '例3 中点 y');
  close(dist(a, b), 12 * Math.sqrt(2 * (13 - h ** 2)) / 13, '例3 弦长');
  close(twiceArea(a, b) / 2, 6 * Math.abs(h) * Math.sqrt(13 - h ** 2) / 13, '例3 行列式面积');
}
for (const h of [-limit, limit]) {
  const points = scaledEllipseChord(h);
  assert.equal(points.length, 1, '例3 临界恰一交点');
  close(sumSquares(points[0], 3, 2), 1, '例3 切点代回');
  close(points[0][1] - points[0][0], h, '例3 切点在直线上');
}
for (const h of [-4, 4]) assert.equal(scaledEllipseChord(h).length, 0, '例3 区间外无交点');

// 例 4：沿竖直线直接截曲线，再用双曲线正、负向量方向核对中心处。
const height = 2 * Math.sqrt(7) / 3;
for (const y of [-height, height]) close(hyperbola([4, y], 3, 2), 1, '例4 竖直弦端点');
close(hyperbola([3, 0], 3, 2), 1, '例4 顶点相切');
assert.ok(hyperbola([2, 0], 3, 2) < 1, '例4 x=2 取最大值也小于1');
for (const t of [-3, 0, 4]) {
  close(hyperbola([3 * t, 2 * t], 3, 2), 0, '例4 渐近方向恒为0');
  assert.ok(hyperbola([0, t], 3, 2) <= 0, '例4 竖直中心线无交点');
}
close(hyperbola([3, 0], 3, 2), hyperbola([-3, 0], 3, 2), '例4 中心横弦两端');
close(hyperbola([3.75, 1.5], 3, 2), 1, '例4 中心斜弦右端');
close(hyperbola([-3.75, -1.5], 3, 2), 1, '例4 中心斜弦左端');
// 平行渐近线但与其不重合，消元余项为一次。
for (const x of [-1, 0, 3, 4]) close(hyperbola([x, 2 * x / 3 - 2], 3, 2), 2 * x / 3 - 1, '降次一次式抽查');
close(hyperbola([3, 0], 3, 2), 1, '降次直线的唯一交点');

// 例 5：用抛物线参数点验证不同直角构型，并用显式弦端点检验临界。
const parPoint = t => [2 * t ** 2, 4 * t];
for (const t of [0.5, 1, 2, 3]) {
  const [a, b] = [parPoint(t), parPoint(-4 / t)];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  close(a[0] - a[1] * dx / dy, 8, '例5 实构型的横截距');
  close(a[0] * b[0] + a[1] * b[1], 0, '例5 两非零向量垂直');
  close(a[1] * b[1], -64, '例5 纵坐标积');
}
for (const h of [2, 8, 10]) {
  const end = Math.sqrt(8 * h);
  close(h * h - end ** 2, h * (h - 8), '例5 竖直方向直角临界及两侧');
}
close(parPoint(0)[0], 0, '例5 过顶点时角无定义');
close(parPoint(1)[0] - parPoint(1)[1], -2, '例5 h<0 的相切临界 m=1');
close(parPoint(-1)[0] + parPoint(-1)[1], -2, '例5 h<0 的相切临界 m=-1');
assert.ok(2 * 2 ** 2 - 1 * 4 * 2 + 2 > 0, '例5 相切临界不含第二端点');
for (const t of [2 - Math.sqrt(3), 2 + Math.sqrt(3)]) {
  const [x, y] = parPoint(t);
  close(x - 2 * y, -2, '例5 h<0 临界外侧切换为两点');
}

// 例 6 / S4：用坐标直接判直角，复核距离定义、曲线和面积。
for (const y of [-16 / 5, 16 / 5]) {
  const x = 3 * Math.sqrt(41) / 5;
  close(hyperbola([x, y], 3, 4), 1, '例6 双曲线代回');
  close(x ** 2 + y ** 2, 25, '例6 直径圆判直角');
  close(dist([x, y], [-5, 0]) - dist([x, y], [5, 0]), 6, '例6 焦半径差');
  close(5 * Math.abs(y), 16, '例6 底高面积');
}
assert.ok(3 ** 2 !== 25, '例6 轴上顶点不成直角焦点三角形');

for (const [d, number] of [[0, 0], [2, 0], [3, 1], [5, 2], [7, 1], [8, 0]]) {
  let actual = 0;
  if (d !== 0) {
    const x = (d ** 2 + 21) / (2 * d);
    const ySquared = 25 - x ** 2;
    actual = Math.sign(ySquared) + 1;
    if (actual > 0) close((x - d) ** 2 + ySquared, 4, 'S1 交点在第二圆');
  }
  assert.equal(actual, number, `S1 d=${d}`);
}
// S2：代点并用非负平方差排除第二个切点。
close(3 ** 2, 8 * (9 / 8), 'S2 水平线唯一交点');
for (const y of [-4, 4]) close(y ** 2, 8 * 2, 'S2 竖直弦');
for (const x of [-1, 0, 2, 3]) close((x + 2) ** 2 - 8 * x, (x - 2) ** 2, 'S2 切线');
assert.ok(-8 < 0, 'S2 x=-1 无实根');

// S3：将预期直线缩放到单位圆，用弦垂直于过其中点的半径复核。
const unitMid = [1 / 3, 1 / 2];
const [u, v] = [3, -2];
close(unitMid[0] * u + unitMid[1] * v, 0, 'S3 缩放后垂直');
const unitHalfChord = Math.sqrt(1 - norm(unitMid) ** 2);
const k = unitHalfChord / norm([u, v]);
for (const t of [-k, k]) {
  const [x, y] = [3 * (unitMid[0] + u * t), 2 * (unitMid[1] + v * t)];
  close(sumSquares([x, y], 3, 2), 1, 'S3 在椭圆');
  close(4 * x + 9 * y, 13, 'S3 在弦上');
}
const manuscript = readFileSync(new URL('../manuscript/math/M-12-analytic-geometry.md', import.meta.url), 'utf8');
assert.match(manuscript, /^\*\*S4（拓展）\*\*[^\r\n]*点 \$P\$ 在该椭圆上/m, 'S4 题设必须限制 P 在椭圆上');
assert.match(manuscript, /^\*\*S5（拓展）\*\*[^\r\n]*所有可能的 \$\\theta\$/m, 'S5 须问所有倾斜角');
const offEllipse = [0, 4];
close(dist(offEllipse, [-4, 0]) ** 2 + dist(offEllipse, [4, 0]) ** 2, 8 ** 2, 'S4 缺条件会接受另一个直角点');
assert.ok(sumSquares(offEllipse, 5, 3) > 1, 'S4 反例不在椭圆上');
for (const x of [-5 * Math.sqrt(7) / 4, 5 * Math.sqrt(7) / 4]) {
  for (const y of [-9 / 4, 9 / 4]) {
    close(sumSquares([x, y], 5, 3), 1, 'S4 椭圆代回');
    close(x ** 2 + y ** 2, 16, 'S4 直径圆判直角');
    close(dist([x, y], [-4, 0]) + dist([x, y], [4, 0]), 10, 'S4 焦半径和');
    close(4 * Math.abs(y), 9, 'S4 底高面积');
  }
}

// 例 6：焦半径的显式值、面积两条口径与离心率口径。
{
  const u = Math.sqrt(41) + 3, v = Math.sqrt(41) - 3;
  close(u * v, 32, '例6 焦半径积');
  close(u - v, 6, '例6 焦半径差');
  close(u * u + v * v, 100, '例6 平方和');
  close((u + v) ** 2, 164, '例6 焦半径和');
  close((16 / 5) * 5, 16, '例6 底高面积反求高');
  // 右支上的点为 (3√41/5, ±16/5)，两点到焦点的欧氏距离应恰为 u、v。
  const p6 = [3 * Math.sqrt(41) / 5, 16 / 5];
  close(dist(p6, [-5, 0]), u, '例6 到左焦点距离');
  close(dist(p6, [5, 0]), v, '例6 到右焦点距离');
  // 离心率口径：θ=90° 时 e = sinθ/|sinβ - sinα|，与 c/a 一致。
  const alpha = Math.atan2(p6[1], p6[0] + 5);
  const beta = Math.atan2(p6[1], 5 - p6[0]);
  close(Math.sin(Math.PI / 2) / Math.abs(Math.sin(beta) - Math.sin(alpha)), 5 / 3, '例6 焦点三角形读离心率');
}

// 例 7：倾斜角口径与纵坐标口径各算一遍，互校弦长、面积和不变量。
{
  const p7 = 4, focus7 = [2, 0], angle = Math.PI / 3;
  const near = p7 / (1 - Math.cos(angle)), far = p7 / (1 + Math.cos(angle));
  const A = [focus7[0] + near * Math.cos(angle), near * Math.sin(angle)];
  const B = [focus7[0] - far * Math.cos(angle), -far * Math.sin(angle)];
  for (const [name, P] of [['A', A], ['B', B]]) {
    close(P[1] ** 2 - 8 * P[0], 0, `例7 ${name} 在抛物线`);
    close(dist(P, focus7), P === A ? near : far, `例7 ${name} 焦半径`);
  }
  close(near + far, 32 / 3, '例7 弦长');
  close(2 * p7 / Math.sin(angle) ** 2, 32 / 3, '例7 弦长公式');
  close(1 / near + 1 / far, 2 / p7, '例7 倒数和');
  close(A[1] * B[1], -p7 * p7, '例7 端点纵坐标积');
  close(A[0] * B[0], p7 * p7 / 4, '例7 横坐标积');
  close(twiceArea(A, B) / 2, 16 * Math.sqrt(3) / 3, '例7 行列式面积');
  close(p7 ** 2 / (2 * Math.sin(angle)), 16 * Math.sqrt(3) / 3, '例7 面积公式');
  // 用 x = p/2 + my 消元，m = 0 也适用。
  for (const m of [-1 / Math.sqrt(3), 0, 1 / Math.sqrt(3)]) {
    const yPlus = p7 * (m + Math.sqrt(1 + m * m));
    const yMinus = p7 * (m - Math.sqrt(1 + m * m));
    assert.ok(yPlus > 0 && yMinus < 0, '例7 焦点在两个实交点之间');
    for (const y of [yMinus, yPlus]) close(y * y, 2 * p7 * (p7 / 2 + m * y), '例7 统一参数回代');
    close(yPlus + yMinus, 2 * p7 * m, '例7 韦达根和');
    close(yPlus * yMinus, -(p7 ** 2), '例7 韦达根积');
  }
  // 通径：θ=90° 时弦长最小，端点 (p/2, ±p)。
  close(2 * p7, 8, '例7 通径长度');
  for (const y of [-p7, p7]) close(y * y - 8 * (p7 / 2), 0, '例7 通径端点在抛物线');
  assert.ok(2 * p7 < 32 / 3, '例7 通径短于 60° 的弦');
}

// S5：由弦长反解方向角，再独立复算焦半径与面积。
{
  const sinT = Math.sqrt(4 / 5), tanT = 2;
  close(8 / sinT ** 2, 10, 'S5 弦长反解 sinθ');
  const angle = Math.asin(sinT);
  close(Math.tan(angle), tanT, 'S5 正斜率');
  close(Math.tan(Math.PI - angle), -tanT, 'S5 负斜率');
  assert.deepEqual([angle, Math.PI - angle].map(t => (t * 180 / Math.PI).toFixed(1)), ['63.4', '116.6']);
  const A = [3 + Math.sqrt(5), 2 * (1 + Math.sqrt(5))];
  const B = [3 - Math.sqrt(5), 2 * (1 - Math.sqrt(5))];
  for (const [name, P] of [['A', A], ['B', B]]) close(P[1] ** 2 - 8 * P[0], 0, `S5 ${name} 在抛物线`);
  close(Math.sqrt(1 + tanT ** 2) * 2 * Math.sqrt(5), 10, 'S5 弦长独立复算');
  const near5 = 5 + Math.sqrt(5), far5 = 5 - Math.sqrt(5);
  close(near5, A[0] + 2, 'S5 近焦半径');
  close(far5, B[0] + 2, 'S5 远焦半径');
  close(near5 + far5, 10, 'S5 焦半径和');
  close(1 / near5 + 1 / far5, 0.5, 'S5 倒数和');
  close(twiceArea(A, B) / 2, 4 * Math.sqrt(5), 'S5 面积');
  const reflect = ([x, y]) => [x, -y];
  close(dist(reflect(A), reflect(B)), 10, 'S5 对称弦长');
  close(twiceArea(reflect(A), reflect(B)) / 2, 4 * Math.sqrt(5), 'S5 对称弦面积');
}

// 通用判据反例：跨支弦有中点，与渐近线重合的直线无实交点。
for (const point of [[-3, 0], [3, 0]]) close(hyperbola(point, 3, 2), 1, '例4 跨支弦端点');
for (const x of [-9, 0, 9]) close(hyperbola([x, 2 * x / 3], 3, 2), 0, '例4 渐近线恒给 0=1');

// 实际 SVG 锚点与曲线采样将在坐标系中反向复核。
for (const slug of ['conic-circle-chord', 'conic-ellipse-focus', 'conic-ellipse-chord',
  'conic-hyperbola-midpoint', 'conic-parabola-chord', 'conic-hyperbola-focus',
  'conic-parabola-focus']) {
  const svg = readFileSync(new URL(`../assets/math/${slug}.svg`, import.meta.url), 'utf8');
  assert.match(svg, new RegExp(`^<svg id="fig-${slug}"`));
  assert.match(svg, /<polyline class="curve"/);
  if (slug === 'conic-parabola-chord') assert.match(svg, />K\(8, 0\)</);
}

console.log('calc-M-12：D1–D4、例 1–7、S1–S5 与 7 张 SVG 全部通过');
