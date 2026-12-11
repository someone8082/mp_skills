import assert from 'node:assert/strict';

const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' != ' + expected);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];

near(3 * cross([0.20, 0, 0], [0, 0, -0.20])[1], 0.12);
assert.equal(cross([0, 1, 0], [0, 0, 1])[0], 1);
assert.equal(-cross([0, 1, 0], [0, 0, 1])[0], -1);
assert.deepEqual(cross([0, 0, 1], [0, 0, 1]), [0, 0, 0]);
near(6 ** 2 / (8 * 6 * 0.5), 1.5);
near(6 / 1.5, 4);
near(30 + cross([60, 0, 0], [0, 0, 0.5])[1], 0);
assert.ok(-30 + cross([60, 0, 0], [0, 0, 0.5])[1] < 0);

// 例 1、S1：逐条边取叉积，回路求和验证有效长度结论。
const wire = [[0.03, 0, 0], [0, 0.04, 0]];
const sumZForce = (segments, field) =>
  segments.reduce((sum, segment) => sum + 3 * cross(segment, field)[2], 0);
near(sumZForce(wire, [0, 0.4, 0]), 0.036);
near(sumZForce([...wire, [-0.03, -0.04, 0]], [0, 0.4, 0]), 0);
near(sumZForce(wire, [0.4, 0, 0]), -0.048);

// 用速度中点积分独立还原圆弧，避免用正文的圆心交点公式求结果。
function integrateArc(speed, initialAngle, angularRate, time) {
  const steps = 5000;
  const dt = time / steps;
  let x = 0, y = 0;
  for (let step = 0; step < steps; step++) {
    const angle = initialAngle + angularRate * (step + 0.5) * dt;
    x += speed * Math.cos(angle) * dt;
    y += speed * Math.sin(angle) * dt;
  }
  return [x, y];
}

const positive = integrateArc(5, Math.PI / 6, 5, Math.PI / 3);
const negative = integrateArc(5, Math.PI / 6, -5, Math.PI / 15);
near(positive[0], -1, 1e-6);
near(positive[1], 0, 1e-6);
near(negative[0], 1, 1e-6);
near(negative[1], 0, 1e-6);
for (const [rate, stop] of [[5, Math.PI / 3], [-5, Math.PI / 15]]) {
  for (const fraction of [0.01, 0.25, 0.5, 0.75, 0.99]) {
    assert.ok(integrateArc(5, Math.PI / 6, rate, fraction * stop)[1] > 0);
  }
}

// 例 3、S3：直接测试右边界左右与首次出场的速度符号。
for (const [speed, furthest] of [[4, 1], [4.8, 1.2], [8, 2]]) {
  near(integrateArc(speed, 0, -4, Math.PI / 8)[0], furthest, 1e-6);
}
const [x8, y8] = integrateArc(8, 0, -4, Math.asin(0.6) / 4);
near(x8, 1.2, 1e-6);
near(y8, -0.4, 1e-6);
near(integrateArc(6, 0, -4, Math.asin(0.8) / 4)[1], -0.6, 1e-6);
near(6 * Math.cos(Math.asin(0.8)), 3.6);
assert.ok(integrateArc(4.8, 0, -4, Math.PI / 8 + 0.01)[0] < 1.2);

const entranceAngle = Math.PI / 6 - Math.PI / 2;
const position = (t) => integrateArc(5, entranceAngle, 5, t)[0];
let low = 0, high = (Math.PI - Math.PI / 6) / 5;
for (let step = 0; step < 35; step++) {
  const middle = (low + high) / 2;
  if (position(middle) < 1.7) low = middle;
  else high = middle;
}
near((low + high) / 2, 0.4066939, 1e-6);
const grazing = Math.acos(0.7);
for (const [angle, expected] of [[grazing - 0.01, 1], [grazing, 0], [grazing + 0.01, -1]]) {
  const x = integrateArc(5, angle - Math.PI / 2, 5, (Math.PI - angle) / 5)[0];
  if (expected === 0) near(x, 1.7, 1e-6);
  else assert.equal(Math.sign(x - 1.7), expected);
}

// 例 5：按角速度独立求半圈时长，再验证实际终点间距。
near(2000 + cross([20000, 0, 0], [0, 0, 0.1])[1], 0);
const landings = [2e-8, 4e-8].map((massPerCharge) => {
  const rate = 0.2 / massPerCharge;
  const [x, y] = integrateArc(20000, 0, -rate, Math.PI / rate);
  near(x, 0);
  return y;
});
near(landings[0], -0.004);
near(landings[1], -0.008);
near(Math.abs(landings[1] - landings[0]), 0.004);

// 例 6、S4：磁段积分，再从电势差求临界厚度和能量。
const entrySpeed = Math.sqrt(2 * 18e6);
near(entrySpeed, 6000);
const exit = integrateArc(entrySpeed, 0, -3e5, Math.PI / 6e5);
near(exit[0], 0.02);
near(exit[1], -0.02);
near((entrySpeed ** 2 / 2) / 9e8, 0.02);
near(18e6 - 9e8 * 0.012, 7.2e6);
assert.ok(18e6 - 9e8 * 0.030 < 0);

// 例 7：圆形有界磁场（R = 0.20 m, 磁聚焦 r = R 及 r = √3 R 对照）
{
  const R = 0.20, omega = 10;
  // 验证任意 φ ∈ (-π/2, π/2) 在 r = R 时均过磁场最高点 Q(0, R)
  for (const deg of [-45, -30, 0, 30, 45]) {
    const phi = deg * Math.PI / 180;
    const px = -R * Math.cos(phi), py = R * Math.sin(phi);
    const ox = px, oy = py + R; // 沿 +y 移动 r = R
    near(Math.hypot(0 - ox, R - oy), R, 1e-12);
  }
  // 用速度积分独立复核两条轨迹：P1(-R,0) 转 90° 与 P2(-√3/2 R, -1/2 R) 转 120°
  const vFocus = omega * R; // 2.0 m/s
  const [dx1, dy1] = integrateArc(vFocus, 0, omega, (Math.PI / 2) / omega);
  near(-R + dx1, 0, 1e-6);
  near(0 + dy1, R, 1e-6);
  const p2x = -R * Math.sqrt(3) / 2, p2y = -R / 2;
  const [dx2, dy2] = integrateArc(vFocus, 0, omega, (2 * Math.PI / 3) / omega);
  near(p2x + dx2, 0, 1e-6);
  near(p2y + dy2, R, 1e-6);
  // 速率增至 r = √3 R 时沿直径入射的偏转角恰为 60°
  const rBig = Math.sqrt(3) * R;
  const thetaBig = 2 * Math.atan(R / rBig);
  near(thetaBig, Math.PI / 3, 1e-12);
  const [dxB, dyB] = integrateArc(omega * rBig, 0, omega, thetaBig / omega);
  near(Math.hypot(-R + dxB, dyB), R, 1e-5); // 出射点确在磁场圆周上
}

// 例 8：重力+电场+磁场叠加场匀速圆周 + 最高点撤去电场后的动能定理与配速法/ODE 互校
{
  const m = 2.0e-4, q = 4.0e-4, g = 10, B = 0.50, v0 = 2.0;
  const qm = q / m; // 2.0 C/kg
  const E = (m * g) / q;
  near(E, 5.0);
  const r = (m * v0) / (q * B);
  near(r, 2.0);
  const T = (2 * Math.PI * m) / (q * B);
  near(T, 2 * Math.PI);
  // 撤去电场后：从 C(0, 4.0) 以 vx = -2.0, vy = 0 出发，RK4 积分运动方程 ax = qm*vy*B, ay = -g - qm*vx*B
  // 检查：v × B = (vx, vy, 0) × (0, 0, -B) = (-vy*B, vx*B, 0)!!
  // 检验初态 vx=-2, vy=0 -> ay_mag = qm * (-2) * 0.5 = -2 < 0（向下！对！）
  const omega = qm * B; // 1.0 rad/s
  let x = 0, y = 4.0, vx = -2.0, vy = 0;
  const dt = 1e-4;
  let crossedSpeed = null;
  for (let i = 0; i < 20000; i++) {
    const f = (vx0, vy0) => [-omega * vy0, -g + omega * vx0];
    const [a1x, a1y] = f(vx, vy);
    const [a2x, a2y] = f(vx + 0.5 * dt * a1x, vy + 0.5 * dt * a1y);
    const [a3x, a3y] = f(vx + 0.5 * dt * a2x, vy + 0.5 * dt * a2y);
    const [a4x, a4y] = f(vx + dt * a3x, vy + dt * a3y);
    const yPrev = y, vPrev = Math.hypot(vx, vy);
    x += (dt / 6) * (vx + 2 * (vx + 0.5 * dt * a1x) + 2 * (vx + 0.5 * dt * a2x) + (vx + dt * a3x));
    y += (dt / 6) * (vy + 2 * (vy + 0.5 * dt * a1y) + 2 * (vy + 0.5 * dt * a2y) + (vy + dt * a3y));
    vx += (dt / 6) * (a1x + 2 * a2x + 2 * a3x + a4x);
    vy += (dt / 6) * (a1y + 2 * a2y + 2 * a3y + a4y);
    if (yPrev >= 2.0 && y < 2.0) {
      const frac = (yPrev - 2.0) / (yPrev - y);
      crossedSpeed = vPrev + frac * (Math.hypot(vx, vy) - vPrev);
      break;
    }
  }
  assert.ok(crossedSpeed !== null, 'E8 must reach y=2.0 m');
  near(crossedSpeed, Math.sqrt(44), 1e-4);
  // 配速法独立验证漂移速度与最大下落深度
  const vd = g / omega; // 10 m/s (+x 方向)
  const rc = (vd + v0) / omega; // 12 m
  near(vd, 10.0);
  near(2 * rc, 24.0);
}

console.log('P-12：D1–D4、例 1–8、S1–S4 与场区边界独立复算通过。');
