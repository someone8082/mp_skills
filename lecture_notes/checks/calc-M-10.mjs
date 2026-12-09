import assert from 'node:assert/strict';

const terms = (n, value) => Array.from({ length: n }, (_, i) => value(i + 1));
const sum = (values) => values.reduce((total, x) => total + x, 0);
const prefixes = (values) => {
  let total = 0;
  return values.map((value) => (total += value));
};
const iterate = (n, first, next) => {
  const values = [first];
  for (let k = 1; k < n; k++) values.push(next(values[k - 1], k));
  return values;
};
const close = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) <= 1e-12, [actual, expected].join(' ≠ '));
const maxima = (values) => {
  const largest = Math.max(...values);
  return values.flatMap((value, i) => value === largest ? [i + 1] : []);
};

// D1–D4：负公差、负公比、由和取项、公比退化。
const arithmetic = iterate(4, 7, (x) => x - 2);
const geometric = iterate(4, 3, (x) => -2 * x);
assert.deepEqual([arithmetic.at(-1), sum(arithmetic)], [1, 16]);
assert.deepEqual([geometric.at(-1), sum(geometric)], [-24, -15]);
assert.equal(3 * (1 - (-2) ** geometric.length) / (1 - (-2)), sum(geometric));
assert.deepEqual(prefixes(terms(12, (n) => 2 * n + 1)), terms(12, (n) => n * n + 2 * n));
assert.equal(sum(iterate(5, 3, (x) => x)), 15);
assert.equal(sum(iterate(5, 3, (x) => 0 * x)), 3);

// 例 1、2：直接累加，验证并列最大值与首项接缝。
const peak = prefixes(terms(24, (n) => 12 - 2 * n));
assert.deepEqual(peak, terms(24, (n) => n * (11 - n)));
assert.deepEqual(maxima(peak), [5, 6]);
assert.equal(peak[4], 30);
assert.deepEqual(maxima(peak.slice(0, 4)), [4]);
assert.equal(peak[3], 28);
const allowed = [1, 4, 7, 8];
const allowedSums = allowed.map((n) => peak[n - 1]);
assert.deepEqual(maxima(allowedSums).map((position) => allowed[position - 1]), [4, 7]);
assert.equal(Math.max(...allowedSums), 28);
assert.deepEqual(prefixes(terms(20, (n) => 2 ** -n)), terms(20, (n) => 1 - 2 ** -n));
const restored = [4, ...terms(20, (k) => 4 * (k + 1) - 3)];
assert.deepEqual(restored.slice(0, 3), [4, 5, 9]);
assert.deepEqual(prefixes(restored), terms(21, (n) => 2 * n * n - n + 3));
assert.notEqual(restored[1] - restored[0], restored[2] - restored[1]);

// 例 3：从原递推逐步生成，并与四个通项逐项比较。
iterate(20, 2, (x, n) => x + 2 * n).forEach((x, i) => assert.equal(x, 2 + i * (i + 1)));
iterate(20, 2, (x, n) => x * (n + 2) / (n + 1)).forEach((x, i) => close(x, i + 2));
iterate(20, 1, (x) => 2 * x + 3).forEach((x, i) => assert.equal(x, 4 * 2 ** i - 3));
iterate(20, 1, (x) => x / (1 + x)).forEach((x, i) => close(x, 1 / (i + 1)));
assert.ok(iterate(20, -3, (x) => 2 * x + 3).every((x) => x === -3));
assert.deepEqual(iterate(4, 2, (x) => x + 1), [2, 3, 4, 5]);
assert.deepEqual(iterate(4, 2, () => 3), [2, 3, 3, 3]);

// 例 4、5：逐项相加，对照闭式、上界与边界见证。
const b = (n) => sum(terms(n, (k) => 1 / (k * (k + 1))));
for (const n of [1, 2, 3, 8, 18, 100, 101]) {
  close(sum(terms(n, (k) => k / 2 ** k)), 2 - (n + 2) / 2 ** n);
  close(b(n), 1 - 1 / (n + 1));
  assert.ok(b(n) >= 0.5 && b(n) < 1);
  const squares = sum(terms(n, (k) => 1 / k ** 2));
  if (n === 1) assert.equal(squares, 1);
  else assert.ok(squares < 2 - 1 / n);
}
assert.ok(b(1) < 0.5001 && b(100) > 0.99);

// 例 6：逐次递推，再按奇偶核对通项及部分和。
const parity = iterate(40, 2, (x, n) => x + (-1) ** n * (2 * n - 1));
const paritySums = prefixes(parity);
assert.deepEqual(parity.slice(0, 6), [2, 1, 4, -1, 6, -3]);
for (const m of terms(20, (n) => n)) {
  assert.equal(parity[2 * m - 2], 2 * m);
  assert.equal(parity[2 * m - 1], 3 - 2 * m);
  assert.equal(paritySums[2 * m - 2], 5 * (m - 1) + 2);
  assert.equal(paritySums[2 * m - 1], 3 * m);
}

// S1–S4：验证自测结果。
const testPeak = prefixes(iterate(16, 9, (x) => x - 3));
assert.deepEqual(maxima(testPeak), [3, 4]);
assert.equal(testPeak[2], 18);
assert.ok(iterate(12, 2, (x) => 3 * x - 4).every((x) => x === 2));
iterate(12, 0, (x) => 3 * x - 4).forEach((x, i) => assert.equal(x, 2 - 2 * 3 ** i));
for (const n of [1, 2, 5, 12, 25]) {
  close(sum(terms(n, (k) => k / 3 ** k)), (3 - (2 * n + 3) / 3 ** n) / 4);
  close(sum(terms(n, (k) => 1 / (k * (k + 2)))), 0.75 - 1 / (2 * (n + 1)) - 1 / (2 * (n + 2)));
}
assert.deepEqual(paritySums.slice(8, 10), [22, 15]);
const fromEmpty = [0, ...paritySums];
for (let m = 0; m < 20; m++) assert.equal(fromEmpty[2 * m + 1] - fromEmpty[2 * m], 2 * m + 2);
console.log('M-10：D1–D4、例 1–6、S1–S4 复算通过。');
