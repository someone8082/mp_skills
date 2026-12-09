import assert from 'node:assert/strict';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const pair = (a, b) => a.forEach((x, i) => near(x, b[i]));
const plus = (a, b) => a.map((x, i) => x + b[i]);
const minus = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, k) => a.map((x) => k * x);
const norm = (a) => Math.hypot(...a);
const cross = ([x, y], [u, v]) => x * v - y * u;
const distance = (a, b) => norm(minus(a, b));
const lineDistance = (p, a, b) => Math.abs(cross(minus(p, a), minus(b, a))) / distance(a, b);
const complexProduct = ([x, y], [u, v]) => [x * u - y * v, x * v + y * u];

{
  pair(plus([1, -2], mul([3, 4], 2)), [7, 6]);
  near(distance([4, 2], [7, 6]), 5);
  assert.deepEqual(mul([2, -1], -3), [-6, 3]);
  near(cross([2, -1], [0, 0]), 0);
  pair(complexProduct([-3, 4], [-3, -4]), [25, 0]);
  pair(complexProduct([-0.5, 3.5], [1, -1]), [3, 4]);
  pair(minus(minus([1, 0], complexProduct([0, 1], [0, 1])), [2, 0]), [0, 0]);
}
{
  const P = [1, 1], Q = [5, 6], R = [9, 11];
  pair(plus(plus(P, [2, 1]), mul([1, 2], 2)), Q);
  pair(mul(plus(P, R), 0.5), Q);
  assert.ok(distance(P, R) > distance(P, Q));
  assert.ok(cross([2, 1], [1, 2]) !== 0);
}
{
  const A = [-3, 4], foot = [-3, 0];
  const angle = Math.atan2(A[1], A[0]);
  near(Math.cos(angle), -0.6);
  near(Math.cos(Math.PI - angle), 0.6);
  near(distance(A, foot), 4);
  near(cross(minus(A, foot), [0, 1]), 0);
  for (const x of [-8, -3.1, -2.9, 0, 4]) assert.ok(distance(A, [x, 0]) > 4);
  const point = [1, 4];
  near(Math.cos(Math.PI - Math.atan2(point[1], point[0])), -1 / Math.sqrt(17));
  near(lineDistance(point, [0, 0], [-3, 0]), 4);
}
{
  const e = [2, 0], f = [3 * Math.cos(Math.PI / 3), 3 * Math.sin(Math.PI / 3)];
  const a = plus(e, f), b = minus(mul(e, 2), f);
  const angle = Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]);
  near(norm(a) * norm(b) * Math.cos(angle), 2);
  near(norm(plus(a, b)) ** 2, 36);
  near(distance(a, b) ** 2, 28);
  const c = minus(e, f), d = plus(e, f);
  near(norm(c) * norm(d) * Math.cos(Math.atan2(c[1], c[0]) - Math.atan2(d[1], d[0])), -5);
}
{
  const A = [1, 2], B = [5, -2], midpoint = mul(plus(A, B), 0.5);
  const radius = distance(A, B) / 2;
  const power = (x) => distance([x, 0], midpoint) ** 2 - radius ** 2;
  const scan = (end) => {
    const values = Array.from({ length: 401 }, (_, index) => power(end * index / 400));
    return [Math.min(...values), Math.max(...values), values.filter((n, i) => i && n * values[i - 1] < 0).length];
  };
  pair(scan(4), [-8, 1, 1]);
  pair(scan(2), [-7, 1, 1]);
  const x = 3 - 2 * Math.sqrt(2);
  const y = 3 + 2 * Math.sqrt(2);
  near(power(x), 0);
  near(power(y), 0);
  assert.ok(x > 0 && x < 2 && y > 4);
  near(distance([x, 0], A) ** 2 + distance([x, 0], B) ** 2, distance(A, B) ** 2);
}
{
  const A = [0, 0], B = [6, 0], C = [2, 4];
  const lengths = [distance(B, C), distance(C, A), distance(A, B)];
  const perimeter = lengths.reduce((sum, x) => sum + x);
  const G = [8 / 3, 4 / 3], O = [3, 1], H = [2, 2];
  const I = [(6 * Math.sqrt(20) + 12) / perimeter, 24 / perimeter];
  for (const [p, q, r] of [[A, B, C], [B, C, A], [C, A, B]]) {
    const center = mul(plus(q, r), 0.5);
    pair(G, plus(p, mul(minus(center, p), 2 / 3)));
    near(distance(p, O) ** 2, 10);
    near(distance(H, p) ** 2 + distance(p, q) ** 2 - distance(H, q) ** 2,
      distance(H, p) ** 2 + distance(p, r) ** 2 - distance(H, r) ** 2);
    near(lineDistance(I, p, q), 24 / perimeter);
    assert.ok(cross(minus(q, p), minus(I, p)) > 0);
  }
  for (const p of [A, B, [0, 4]]) near(distance([3, 2], p), Math.sqrt(13));
  near(cross(minus([0, 4], A), minus(B, A)), -24);
}
{
  const center = [1, 2];
  for (const direction of [-1, 1]) {
    const z = mul(center, 1 + direction * 2 / norm(center));
    near(distance(z, center), 2);
    near(norm(z), Math.sqrt(5) + direction * 2);
  }
  for (const [a, r] of [[3, 2], [2, 3], [2, 2], [0, 2], [3, 0], [0, 0]]) {
    const lo = Math.abs(a - r), hi = a + r;
    for (let i = 0; i <= 20; i++) {
      const rho = lo + (hi - lo) * i / 20;
      const theta = 0.7 * i;
      const z = [rho * Math.cos(theta), rho * Math.sin(theta)];
      const x = rho ? (rho ** 2 + a ** 2 - r ** 2) / (2 * rho) : a;
      const y = Math.sqrt(Math.max(0, a ** 2 - x ** 2));
      const w = complexProduct([x, y], [Math.cos(theta), Math.sin(theta)]);
      near(norm(w), a);
      near(distance(z, w), r);
    }
  }
  for (let j = 0; j <= 500; j++) {
    const t = (j / 500 - 0.5) * Math.PI;
    const w = mul([Math.cos(t), Math.sin(t)], 2);
    assert.ok(distance([-5, 0], w) > 3);
  }
  near(distance([-5, 0], [-2, 0]), 3);
}
console.log('calc-M-09：D1–D4、例 1–6 与 S1–S4 的 7 组独立复算通过');
