// 运行：node lecture_notes/checks/calc-M-14.mjs
import assert from 'node:assert/strict';

let assertions = 0;
function close(actual, expected, label, epsilon = 1e-11) {
  assert.ok(Math.abs(actual - expected) < epsilon, `${label}: ${actual} ≠ ${expected}`);
  assertions++;
}
function equal(actual, expected, label) {
  assert.deepEqual(actual, expected, label);
  assertions++;
}
const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => sum(values) / values.length;
const count = (records, filter) => records.filter(filter).length;
const isTarget = (tag) => tag < 3;

function orderedDraws(inventory, draws, replace, prefix = []) {
  if (draws === 0) return [prefix];
  return inventory.flatMap((tag, index) => orderedDraws(
    replace ? inventory : inventory.filter((_, other) => index !== other),
    draws - 1, replace, [...prefix, tag],
  ));
}

function distribution(records, value, support) {
  return support.map((k) => count(records, (row) => value(row) === k) / records.length);
}

function step(name) {
  console.log(`PASS ${name}`);
}

{
  const pairs = orderedDraws(['B1', 'B2', 'Y'], 2, false).map((pair) => pair.join(''));
  equal(pairs, ['B1B2', 'B1Y', 'B2B1', 'B2Y', 'YB1', 'YB2'], 'D1: indexed ordered draws');
  equal(count(pairs, (pair) => !pair.includes('Y')), 2, 'D1: two blue sequences');
  const die = Array.from({ length: 6 }, (_, i) => i + 1);
  const a = (value) => value % 2 === 1;
  const b = (value) => value >= 5;
  const c = (value) => value % 2 === 0;
  equal(die.filter((value) => a(value) && b(value)), [5], 'D2: intersection');
  close(count(die, (value) => a(value) && b(value)) / die.length,
    count(die, a) * count(die, b) / die.length ** 2, 'D2: independence');
  equal(die.every((value) => a(value) !== c(value)), true, 'D2: complements');
  const areas = [[2, 0.20], [4, 0.15]].map(([width, density]) => width * density);
  equal(areas, [0.4, 0.6], 'D3: areas');
  close(sum(areas), 1, 'D3: total area');
  const samples = [2, 4, 6];
  const avg = mean(samples);
  const populationVariance = mean(samples.map((value) => value ** 2)) - avg ** 2;
  close(avg, 4, 'D4: mean');
  close(populationVariance, 8 / 3, 'D4: n-divisor');
  close((populationVariance * samples.length) / (samples.length - 1), 4, 'D4: n-1 divisor');
  step('D1–D4: labeled enumeration, probability bounds, histogram areas, variance divisors');
}

{
  const inventory = [0, 1, 2, 3, 4];
  const pairs = orderedDraws(inventory, 2, false);
  const a = ([first]) => isTarget(first);
  const b = ([, second]) => isTarget(second);
  const c = (pair) => !a(pair);
  const d = ([first]) => first === 0;
  equal(pairs.length, 20, 'E1: total without replacement');
  equal([count(pairs, a), count(pairs, b), count(pairs, (pair) => a(pair) && b(pair))], [12, 12, 6], 'E1: red');
  equal(count(pairs, (pair) => a(pair) || b(pair)), 18, 'E1: one or more reds');
  equal(count(pairs, (pair) => a(pair) && c(pair)), 0, 'E1: complementary intersection');
  equal(count(pairs, (pair) => a(pair) || c(pair)), 20, 'E1: complementary union');
  equal(count(pairs, (pair) => c(pair) && d(pair)), 0, 'E1: mutually exclusive');
  equal(count(pairs, (pair) => c(pair) || d(pair)), 12, 'E1: strict subset');
  const unordered = pairs.filter(([first, second]) => first < second);
  equal([unordered.length, count(unordered, (pair) => a(pair) && b(pair)),
    count(unordered, (pair) => !a(pair) && !b(pair))], [10, 3, 1], 'E1: unordered independent count');
  const withReplacement = orderedDraws(inventory, 2, true);
  equal(withReplacement.length, 25, 'E1: total with replacement');
  equal(count(withReplacement, (pair) => a(pair) || b(pair)), 21, 'E1: with replacement union');
  close(count(withReplacement, (pair) => a(pair) && b(pair)) / 25, 9 / 25, 'E1: with replacement intersection');
  close(count(withReplacement, a) * count(withReplacement, b) / 25 ** 2, 9 / 25,
    'E1: with replacement independence');
  step('例 1: ordered and unordered spaces, event relations, replacement');
}

function codedBatch(groups) {
  return groups.flatMap(({ name, total, positives }) => Array.from({ length: total }, (_, position) => ({
    name, alarm: position < positives,
  })));
}
function positiveRates(batch, names) {
  const positives = batch.filter((record) => record.alarm);
  return { chance: positives.length / batch.length,
    posterior: positives.length ? names.map((name) => count(positives, (record) => record.name === name) / positives.length) : null };
}

{
  const names = ['A', 'B', 'C'];
  const groups = [{ name: 'A', total: 500, positives: 10 }, { name: 'B', total: 300, positives: 30 },
    { name: 'C', total: 200, positives: 50 }];
  const batch = codedBatch(groups);
  const stats = positiveRates(batch, names);
  equal(count(batch, ({ alarm }) => !alarm), 910, 'E2: complement count');
  close(stats.chance, 0.09, 'E2: alarm chance');
  equal(stats.posterior, [1 / 9, 1 / 3, 5 / 9], 'E2: posterior');
  equal(names.filter((_, index) => stats.posterior[index] > 0.5), ['C'], 'E2: strict threshold');
  equal(positiveRates(codedBatch(groups.map((group) => ({ ...group, positives: 0 }))), names),
    { chance: 0, posterior: null }, 'E2: zero denominator');
  const secondBatch = codedBatch([{ name: 'A', total: 70, positives: 7 }, { name: 'B', total: 30, positives: 12 }]);
  const next = positiveRates(secondBatch, ['A', 'B']);
  close(next.chance, 0.19, 'S1: chance');
  close(next.posterior[1], 12 / 19, 'S1: conditional chance');
  equal(positiveRates(codedBatch([{ name: 'A', total: 70, positives: 0 }, { name: 'B', total: 30, positives: 0 }]),
    ['A', 'B']).posterior, null, 'S1: undefined posterior');
  step('例 2、S1: equiprobable batch encodings, posterior threshold and zero denominator');
}

{
  const inventory = Array.from({ length: 8 }, (_, i) => i);
  const successCount = (row) => count(row, isTarget);
  const values = [0, 1, 2, 3];
  const first = orderedDraws(inventory, 3, false);
  const second = orderedDraws(inventory, 3, true);
  equal(distribution(first, successCount, values), [10 / 56, 30 / 56, 15 / 56, 1 / 56], 'E3: hypergeometric');
  equal(distribution(second, successCount, values), [125 / 512, 225 / 512, 135 / 512, 27 / 512], 'E3: binomial');
  for (const [records, cost, m2, v, netMean, netVariance, risk] of [
    [first, 8, 99 / 56, 225 / 448, 11 / 2, 2025 / 28, 5 / 28],
    [second, 7, 63 / 32, 45 / 64, 13 / 2, 405 / 4, 125 / 512],
  ]) {
    const counts = records.map(successCount);
    const net = counts.map((value) => 12 * value - cost);
    close(mean(counts), 9 / 8, 'E3: count mean');
    close(mean(counts.map((value) => value ** 2)), m2, 'E3: second moment');
    close(mean(counts.map((value) => (value - 9 / 8) ** 2)), v, 'E3: variance');
    close(mean(net), netMean, 'E3: expected net');
    close(mean(net.map((value) => (value - netMean) ** 2)), netVariance, 'E3: net variance');
    close(count(net, (value) => value < 0) / net.length, risk, 'E3: loss probability');
  }
  const covariance = count(first, ([a, b]) => isTarget(a) && isTarget(b)) / first.length - (3 / 8) ** 2;
  close(3 * (3 / 8) * (5 / 8) + 6 * covariance, 225 / 448, 'E3: indicator covariance');
  const feasible = (limit) => [first, second].map((rows) => count(rows, (p) => successCount(p) === 0) / rows.length <= limit);
  equal(feasible(0.17), [false, false], 'E3: below both limits');
  equal(feasible(5 / 28), [true, false], 'E3: exact first bound');
  equal(feasible(1 / 5), [true, false], 'E3: given limit');
  equal(feasible(125 / 512), [true, true], 'E3: exact switching bound');
  const smaller = [0, 1, 2, 3, 4, 5];
  const spots = (row) => count(row, (tag) => tag < 2);
  const lower = orderedDraws(smaller, 2, false);
  const upper = orderedDraws(smaller, 2, true);
  equal(distribution(lower, spots, [0, 1, 2]), [6 / 15, 8 / 15, 1 / 15], 'S2: hypergeometric');
  equal(distribution(upper, spots, [0, 1, 2]), [4 / 9, 4 / 9, 1 / 9], 'S2: binomial');
  close(mean(lower.map(spots)), 2 / 3, 'S2: hypergeometric mean');
  close(mean(upper.map(spots)), 2 / 3, 'S2: binomial mean');
  const density = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const h = (9 - 2) / 7000;
  const integral = h * sum(Array.from({ length: 7000 }, (_, i) => density(2 + h * (i + 0.5))));
  close(integral, 0.02275, 'S2: normal upper tail calculated by midpoint quadrature', 2e-7);
  step('例 3、S2: finite enumeration, moments, risk limits, normal-tail quadrature');
}

function directWeighted(groups) {
  const points = groups.flatMap(({ avg, radius, weight }) => [
    [avg - radius, weight / 2], [avg + radius, weight / 2],
  ]);
  const avg = sum(points.map(([value, weight]) => value * weight));
  return [avg, sum(points.map(([value, weight]) => (value - avg) ** 2 * weight))];
}

{
  const proportions = [900, 300].map((count) => (count / 1200) * 80);
  equal(proportions, [60, 20], 'E4: proportional allocation');
  const groups = [{ avg: 12, radius: 2, weight: 0.75 }, { avg: 20, radius: 4, weight: 0.25 }];
  equal(directWeighted(groups), [14, 19], 'E4: expanded original positions by layer weights');
  equal(directWeighted(groups.map((group) => ({ ...group, weight: 0.5 }))), [16, 26], 'E4: equal weights');
  equal(directWeighted([{ avg: 9, radius: 1, weight: 0.75 }, { avg: 17, radius: 3, weight: 0.25 }]),
    [11, 15], 'S3: weighted data moments');
  step('例 4、S3①: proportional allocation, direct weighted observations');
}

function leastSquares(points) {
  const n = points.length;
  const sx = sum(points.map(([x]) => x));
  const sy = sum(points.map(([, y]) => y));
  const xx = sum(points.map(([x]) => x ** 2));
  const yy = sum(points.map(([, y]) => y ** 2));
  const xy = sum(points.map(([x, y]) => x * y));
  const determinant = n * xx - sx ** 2;
  const yVarianceFactor = n * yy - sy ** 2;
  const covFactor = n * xy - sx * sy;
  return { intercept: determinant ? (xx * sy - sx * xy) / determinant : null,
    slope: determinant ? covFactor / determinant : null,
    correlation: determinant && yVarianceFactor ? covFactor / Math.sqrt(determinant * yVarianceFactor) : null };
}

function tableStats(table) {
  const rows = table.map(sum);
  const columns = [0, 1].map((column) => sum(table.map((row) => row[column])));
  const n = sum(rows);
  const expected = rows.map((row) => columns.map((column) => row * column / n));
  const statistic = sum(table.flatMap((row, i) => row.map((cell, j) => (cell - expected[i][j]) ** 2 / expected[i][j])));
  return { expected, statistic };
}

{
  const points = [[1, 5], [2, 7], [3, 6], [4, 10], [5, 12]];
  const fit = leastSquares(points);
  close(fit.intercept, 2.9, 'E5: intercept from normal equations');
  close(fit.slope, 1.7, 'E5: slope from normal equations');
  close(fit.correlation, 17 / Math.sqrt(340), 'E5: correlation from raw sums');
  close(fit.intercept + 4.5 * fit.slope, 10.55, 'E5: in-range prediction');
  const residuals = points.map(([x, y]) => y - fit.intercept - fit.slope * x);
  close(sum(residuals), 0, 'E5: residual sum');
  close(sum(points.map(([x], i) => x * residuals[i])), 0, 'E5: predictor weighted residual sum');
  close(sum(residuals.map((e) => e ** 2)), 5.10, 'E5: least-squares residual squares');
  close(fit.correlation ** 2, 0.85, 'E5: R squared');
  equal(leastSquares([[2, 4], [2, 8], [2, 12]]).slope, null, 'E5: constant predictor edge');
  const flat = leastSquares([[1, 2], [2, 2], [3, 2]]);
  equal([flat.slope, flat.correlation], [0, null], 'E5: constant response edge');
  const table = tableStats([[34, 16], [22, 28]]);
  equal(table.expected, [[28, 22], [28, 22]], 'E5: expected table');
  close(table.statistic, 450 / 77, 'E5: four individual chi-squared contributions');
  equal([table.statistic >= 3.841, table.statistic >= 6.635], [true, false], 'E5: decision at two levels');
  const next = leastSquares([[1, 2], [2, 2], [3, 5]]);
  close(next.intercept, 0, 'S3: intercept');
  close(next.slope, 1.5, 'S3: slope');
  close(next.correlation, Math.sqrt(3) / 2, 'S3: correlation');
  close(next.intercept + 2.5 * next.slope, 3.75, 'S3: prediction');
  equal(tableStats([[3, 1], [1, 3]]).expected, [[2, 2], [2, 2]], 'S3: too small for approximation');
  step('例 5、S3②–③: raw-sum normal equations, residuals, expected cells and chi-square');
}

function terminalPaths(rates, costs, cap, prize, rounds = 0, probability = 1, spent = 0) {
  if (rounds === cap) return [{ rounds, probability, net: -spent, success: false }];
  return [{ rounds: rounds + 1, probability: probability * rates[rounds], net: prize - spent - costs[rounds], success: true },
    ...terminalPaths(rates, costs, cap, prize, rounds + 1, probability * (1 - rates[rounds]), spent + costs[rounds])];
}

const expectation = (leaves, field) => sum(leaves.map((leaf) => leaf.probability * leaf[field]));

{
  const rates = [1 / 3, 1 / 2, 1 / 4, 3 / 4];
  const costs = [2, 4, 6, 8];
  const maxima = [0, 1, 2, 3, 4];
  const leaves = maxima.map((cap) => terminalPaths(rates, costs, cap, 15));
  for (const paths of leaves) close(sum(paths.map((leaf) => leaf.probability)), 1, 'E6: terminal total');
  const third = leaves[3];
  for (const step of [1, 2, 3]) {
    close(sum(third.filter((leaf) => leaf.rounds === step).map((leaf) => leaf.probability)), 1 / 3, 'E6: stopping mass');
  }
  close(expectation(third, 'rounds'), 2, 'E6: average rounds');
  close(expectation(third, 'success'), 3 / 4, 'E6: chance of actual reading');
  close(third.at(-1).probability, 1 / 4, 'E6: terminal failure at cap 3');
  close(third.at(-2).probability, 1 / 12, 'E6: terminal success at cap 3');
  equal(leaves[4].map((leaf) => leaf.net), [13, 9, 3, -5, -20], 'E6: terminal payoffs');
  const profits = leaves.map((paths) => expectation(paths, 'net'));
  [0, 3, 16 / 3, 55 / 12, 259 / 48].forEach((value, index) => close(profits[index], value, 'E6: gain by cap'));
  equal(profits.indexOf(Math.max(...profits)), 4, 'E6: nonmonotone optimum');
  const change = (fourth) => expectation(terminalPaths(rates, [2, 4, 6, fourth], 4, 15), 'net') - profits[2];
  close(change(8), 1 / 16, 'E6: left of tie');
  close(change(33 / 4), 0, 'E6: tie');
  close(change(9), -3 / 16, 'E6: right of tie');
  const advance = (p, a, b) => p * a + (1 - p) * b;
  close(advance(2 / 5, 1, 0), 2 / 5, 'L3: frozen state');
  close(advance(2 / 5, 0, 1), 3 / 5, 'L3: alternating first step');
  close(advance(advance(2 / 5, 0, 1), 0, 1), 2 / 5, 'L3: alternating second step');
  const pStar = 0.2 / (1 - 0.7 + 0.2);
  close(advance(pStar, 0.7, 0.2), pStar, 'L3: nondegenerate fixed point');
  const fair = orderedDraws([false, true], 3, true);
  const stops = fair.map((path) => path.includes(true) ? path.indexOf(true) + 1 : 3);
  close(count(stops, (time) => time === 3) / stops.length, 1 / 4, 'S4: cap stopping probability');
  close(mean(stops), 7 / 4, 'S4: mean capped time');
  close(count(fair, (path) => path.includes(true)) / fair.length, 7 / 8, 'S4: actual success');
  const colors = orderedDraws(['R1', 'R2', 'B'], 3, false);
  const colorStops = colors.map((path) => path.slice(0, 2).includes('B') ? 2 : 3);
  close(count(colorStops, (time) => time === 3) / colorStops.length, 1 / 3, 'S4: same color survival');
  close(mean(colorStops), 7 / 3, 'S4: no replacement average');
  step('例 6、S4: exhaustive stopping paths, objective comparison and fixed-point boundaries');
}

console.log(`M-14 独立复算通过 ${assertions} 条断言`);
