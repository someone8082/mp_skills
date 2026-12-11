/** M-07 原创配图。运行 node lecture_notes/scripts/figures-M-07.mjs。 */
import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  axes, auxLine, dot, figStyle, forceArrow, mapper, plot, svgDoc, text, writeSvg,
} from './svg-kit.mjs';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'math');
const width = 490;
const height = 300;
const pad = { top: 24, bottom: 45, left: 46, right: 22 };
const large = { size: 16 };
const mid = { size: 14 };

function frame(xMin, xMax, yMin, yMax, options = {}) {
  return mapper({ xMin, xMax, yMin, yMax, width, height, pad, ...options });
}

function write(name, body, ariaLabel, h = height) {
  const slug = 'deriv-adv-' + name;
  const doc = svgDoc({
    slug, width, height: h, body: body.join('\n'), style: figStyle(slug), ariaLabel,
  });
  console.log(writeSvg(resolve(out, slug + '.svg'), doc));
}

{
  const m = frame(0, 6, -5.5, 32);
  const f = (x) => x ** 2;
  const g = (x) => 2 * (x - 3) ** 2 + 10;
  const ell = (x) => 4 * x - 4;
  assert.equal(f(2), ell(2));
  assert.equal(g(4), ell(4));
  write('common-tangent', [
    axes(m, { xStep: 1, yStep: 10, yLabel: 'y' }),
    plot(m, f), plot(m, g, { warn: true }), plot(m, ell, { dash: '7 4' }),
    dot(m, 2, 4), dot(m, 4, 12),
    text(m, 2, 4, '(2, 4)', { ...large, dx: -11, dy: -10, anchor: 'end' }),
    text(m, 4, 12, '(4, 12)', { ...large, dx: 12, dy: 25 }),
    text(m, 0.60, 27.1, 'y = 2(x−3)² + 10', { ...large, color: 'warn' }),
    text(m, 4.15, 27, 'y = x²', { ...large, color: 'brand' }),
    text(m, 2.80, -8.0, '公切线 y = 4x−4', large),
  ], '图 1。两条抛物线的公切线经过切点 (2,4) 和 (4,12)。');
}

{
  const h = (x) => 2 * x - x ** 2;
  assert.deepEqual([h(0), h(1), h(2)], [0, 1, 0]);
  const panelWidth = 235;
  const panelPad = { left: 42, right: 15, top: 57, bottom: 66 };
  function panel({ start, interval, maxX, end, lastOpen, title, range }) {
    const m = frame(-0.06, maxX, -0.15, 1.22, { width: panelWidth, pad: panelPad });
    return [
      '<g transform="translate(' + start + ' 0)">',
      axes(m, { ticks: false, xLabel: 'x', yLabel: 'h' }),
      plot(m, h, { x0: 0, x1: end }),
      auxLine(m, 0, 1, 1, 1), auxLine(m, 1, 0, 1, 1),
      dot(m, 0, 0, { open: true }), dot(m, 1, 1, { open: lastOpen }),
      end === 2 ? dot(m, 2, 0, { open: true }) : '',
      text(m, 0, 0, '0', { ...mid, dx: -11, dy: 19, anchor: 'end' }),
      text(m, 1, 0, '1', { ...mid, dy: 20, anchor: 'middle' }),
      end === 2 ? text(m, 2, 0, '2', { ...mid, dy: 20, anchor: 'middle' }) : '',
      text(m, 0, 1, '1', { ...mid, dx: -13, dy: 5, anchor: 'end' }),
      text(m, 0, 1.22, title + ' ' + interval, { ...large, dy: -23, bold: true }),
      text(m, 0, -0.15, '值域 ' + range, { ...large, dy: 42 }),
      '</g>',
    ];
  }
  write('quantifiers', [
    ...panel({ start: 0, interval: '(0, 2)', maxX: 2.16, end: 2, lastOpen: false, title: '区间 I', range: '(0, 1]' }),
    ...panel({ start: 250, interval: '(0, 1)', maxX: 1.20, end: 1, lastOpen: true, title: '区间 J', range: '(0, 1)' }),
  ], '图 2。第一幅 I 的最大值 1 取到，第二幅 J 的两个边界都未取到。');
}

{
  const m = frame(0.20, 3.6, 1.55, 4.65);
  const h = (t) => t + 1 / t;
  assert.equal(h(0.5), h(2));
  write('isomorphism', [
    axes(m, { ticks: false, xLabel: 't', yLabel: 'H' }),
    plot(m, h),
    auxLine(m, 0.5, 2.5, 2, 2.5),
    auxLine(m, 0.5, 1.55, 0.5, 2.5), auxLine(m, 2, 1.55, 2, 2.5),
    dot(m, 0.5, 2.5), dot(m, 2, 2.5), dot(m, 1, 2),
    text(m, 0.5, 1.55, '1/2', { ...mid, dy: 20, anchor: 'middle' }),
    text(m, 1, 2, '最低点 (1, 2)', { ...mid, dx: 7, dy: 20 }),
    text(m, 2, 1.55, '2', { ...mid, dy: 20, anchor: 'middle' }),
    text(m, 1.30, 2.5, '同高 5/2', { ...mid, dy: -10, anchor: 'middle' }),
    text(m, 0.58, 3.78, '左支严格减', large),
    text(m, 1.93, 3.72, '右支严格增', large),
    text(m, 1.20, 4.22, 'H(t) = t + 1/t', { ...large, color: 'brand' }),
  ], '图 3。H 的左支递减、右支递增，1/2 与 2 取得同样的函数值。');
}

{
  const m = frame(0.76, 4.25, 2.96, 4.35);
  const z = (x) => x * (8 - x) / (1 + x);
  const upper = 4;
  const lower = 16 / 5;
  assert.deepEqual([z(1), z(2), z(4)], [7 / 2, upper, lower]);
  write('feasible-product', [
    axes(m, { ticks: false, xLabel: 'x', yLabel: 'z' }),
    plot(m, z, { x0: 1, x1: 4 }),
    auxLine(m, m.xMin, upper, 2, upper), auxLine(m, 2, upper, 2, m.yMin),
    auxLine(m, m.xMin, lower, 4, lower), auxLine(m, 4, lower, 4, m.yMin),
    dot(m, 1, z(1)), dot(m, 2, upper), dot(m, 4, lower, { open: true }),
    text(m, 1, m.yMin, '1', { ...mid, dy: 20, anchor: 'middle' }),
    text(m, 2, m.yMin, '2', { ...mid, dy: 20, anchor: 'middle' }),
    text(m, 4, m.yMin, '4', { ...mid, dy: 20, anchor: 'middle' }),
    text(m, 1, z(1), '(1, 7/2)', { ...mid, dx: 10, dy: 22 }),
    text(m, 2, 4, '最大值 (2, 4)', { ...large, dx: 11, dy: -11 }),
    text(m, 4, lower, '(4, 16/5) 不取到', { ...large, dx: -7, dy: -16, anchor: 'end' }),
    text(m, 2.74, 4.18, 'z = xy', { ...large, color: 'brand' }),
  ], '图 4。积的值域为左开右闭，最大值在 x=2 取得，未取到的下界对应 x=4。');
}

{
  const m = frame(0.36, 2.24, -1.42, -0.91);
  const f = (x) => Math.log(x) - x;
  const x1 = 0.5;
  const additiveMirror = 2 - x1;
  const multiplicativeMirror = 1 / x1;
  const c = f(x1);
  let left = additiveMirror;
  let right = multiplicativeMirror;
  for (let i = 0; i < 52; i++) {
    const mid = (left + right) / 2;
    if (f(mid) > c) left = mid;
    else right = mid;
  }
  const x2 = (left + right) / 2;
  assert.ok(additiveMirror < x2 && x2 < multiplicativeMirror);
  assert.ok(Math.abs(f(x2) - c) < 1e-12);
  const arrowY = -1.346;
  const deltaX = (additiveMirror + x2) / 2;
  const gapX = 1.44;
  const gapY = (c + f(additiveMirror)) / 2;
  const p = (x, y) => [m.x(x), m.y(y)];
  write('extrema-shift', [
    axes(m, { ticks: false, xLabel: 'x', yLabel: 'f' }),
    plot(m, f),
    auxLine(m, m.xMin, c, x2, c),
    auxLine(m, x1, c, x1, m.yMin),
    auxLine(m, additiveMirror, f(additiveMirror), additiveMirror, m.yMin),
    auxLine(m, x2, c, x2, m.yMin),
    auxLine(m, multiplicativeMirror, f(multiplicativeMirror), multiplicativeMirror, m.yMin),
    dot(m, x1, c), dot(m, x2, c), dot(m, 1, -1),
    dot(m, additiveMirror, f(additiveMirror), { color: 'warn' }),
    dot(m, multiplicativeMirror, f(multiplicativeMirror), { color: 'warn' }),
    forceArrow({ from: p(deltaX, arrowY), to: p(x2, arrowY), color: 'warn', head: 6 }),
    forceArrow({ from: p(deltaX, arrowY), to: p(additiveMirror, arrowY), color: 'warn', head: 6 }),
    forceArrow({ from: p(gapX, gapY), to: p(gapX, c), color: 'warn', head: 6 }),
    forceArrow({ from: p(gapX, gapY), to: p(gapX, f(additiveMirror)), color: 'warn', head: 6 }),
    auxLine(m, gapX, f(additiveMirror), additiveMirror, f(additiveMirror)),
    text(m, deltaX, arrowY, 'δ', { ...large, dy: 20, anchor: 'middle', color: 'warn' }),
    text(m, x1, c, '左根', { ...mid, dx: 11, dy: 18 }),
    text(m, x2, c, '右根', { ...mid, dx: 11, dy: -9 }),
    text(m, 1, -1, '峰 (1, −1)', { ...mid, dx: 5, dy: -13 }),
    text(m, gapX, gapY, 'H(t)', { ...mid, dx: -9, dy: 3, anchor: 'end' }),
    text(m, x1, m.yMin, '0.5', { ...mid, dy: 20, anchor: 'middle' }),
    text(m, additiveMirror, m.yMin, '1.5', { ...mid, dy: 20, anchor: 'middle' }),
    text(m, multiplicativeMirror, m.yMin, '2', { ...mid, dy: 20, anchor: 'middle' }),
  ], '图 5。左根为 0.5 时，右根介于两个镜像点 1.5 和 2 之间。');
}
