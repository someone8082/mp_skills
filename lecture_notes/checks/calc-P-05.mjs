import assert from 'node:assert/strict';

const g = 10;
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' vs ' + b);
const parabola = (vx, t) => [vx * t, -g * t * t / 2];
const projection = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const rope = (horizontal, height, shortening) =>
  shortening * Math.hypot(horizontal, height) / horizontal;

close(projection([10, 0], [0.5, Math.sqrt(3) / 2]), 5);
close(Math.hypot(2, 3), Math.sqrt(13));
const returnTime = 2 * 4 / g;
close(returnTime, 0.8);
close(3 * returnTime, 2.4);
close(4 ** 2 / (2 * g), 0.8);
close(3 * 0.4, 1.2);
close(3 ** 2 * 0.4, 3.6);

const sliderSpeed = rope(4, 3, 0.8);
close(sliderSpeed, 1);
const dt = 1e-5;
close((Math.hypot(4 + dt, 3) - Math.hypot(4 - dt, 3)) * sliderSpeed / (2 * dt), 0.8);
close(90 / 3, 30);
close(2 * 30, 60);
close(Math.hypot(2, Math.sqrt(5)), 3);
close(90 / Math.sqrt(5) * Math.sqrt(5), 90);

const photos = [0, 0.2, 0.4, 0.6].map(t => parabola(4, t));
photos.forEach(([x, y], i) => {
  close(x, [0, 0.8, 1.6, 2.4][i]);
  close(-y, [0, 0.2, 0.8, 1.8][i]);
});
close(-photos[3][1] + 2 * photos[2][1] - photos[1][1], 0.4);
assert.deepEqual(parabola(4, 1), [4, -5]);
close(Math.hypot(4, 10), 2 * Math.sqrt(29));
close(10 / 4, 2 * 5 / 4);

const turntableForce = (mass, radius, omega) => mass * (omega * radius) ** 2 / radius;
close(turntableForce(0.4, 0.5, 2), 0.8);
close(turntableForce(0.4, 0.5, Math.sqrt(10)), 2);
assert.ok(turntableForce(0.4, 0.5, Math.sqrt(10) + 0.01) > 2);

const R = 0.8;
const m = 0.5;
close(m * (2 ** 2 / R - g), -2.5);
const ropeLoad = (baseSpeedSquared, theta) => {
  const rise = R * (1 - Math.cos(theta));
  const speedSquared = baseSpeedSquared - 2 * g * rise;
  return m * (speedSquared / R + g * Math.cos(theta));
};
close(ropeLoad(40, Math.PI), 0);
assert.ok(ropeLoad(39, Math.PI) < 0);
for (let i = 0; i <= 120; i++) assert.ok(ropeLoad(40, i * Math.PI / 60) >= -1e-9);
close(32 - 2 * g * 2 * R, 0);

const slope = x => 2.5 * x - 3.75;
const intersections = [0.5, 1.5].map(t => parabola(4, t));
intersections.forEach(([x, y]) => close(-y, slope(x)));
assert.deepEqual(intersections.filter(([x]) => 4 <= x && x <= 8), [[6, -11.25]]);
assert.ok(5 < slope(4));
assert.ok(15 > 2.5 * 4);

const [px, py] = parabola(8, 0.6);
const pc = [7.8 - px, 2.2 - py];
close(Math.hypot(...pc), 5);
close(projection([8, -6], pc), 0);
const inwardGravity = projection([0, -0.2 * g], pc) / 5;
close(0.2 * (8 ** 2 + 6 ** 2) / 5 - inwardGravity, 5.6);
assert.ok(g - 8 ** 2 / 5 < 0 && g - 6 ** 2 / 5 > 0);
const topThresholdSpeedSquared = g * R;
for (const theta of [0, 0.01, 0.2]) {
  const speedSquared = topThresholdSpeedSquared + 2 * g * R * (1 - Math.cos(theta));
  const normalForce = m * (g * Math.cos(theta) - speedSquared / R);
  close(normalForce, 3 * m * g * (Math.cos(theta) - 1));
  if (theta > 0) assert.ok(normalForce < 0);
}

close(rope(12, 5, 1.2), 1.3);
close(parabola(5, 0.8)[0], 4);
close(parabola(5, 0.8)[1], -3.2);
close(g * 0.8, 8);
close(0.2 * (3 ** 2 / 0.5 - g), 1.6);
assert.deepEqual(intersections.filter(([x]) => 2.5 <= x && x <= 5.5), []);

console.log('P-05：D1–D4、例 1–6、S1–S4 运动方程与边界复算通过。');
