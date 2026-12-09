#!/usr/bin/env node
// P-06 同源几何示意图，运行于 lecture_notes/scripts/。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { angleArc, figStyle, forceArrow, PALETTE, svgDoc, writeSvg } from './svg-kit.mjs';

const WIDTH = 390;
const { PI, sqrt } = Math;
const round = (number) => Number(number.toFixed(3));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8);

function label(x, y, str, anchor = 'middle') {
  return `<text class="fig-label" x="${x}" y="${y}" text-anchor="${anchor}">${str}</text>`;
}

function line([x1, y1], [x2, y2], cls = 'guide') {
  return `<line class="${cls}" x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}"/>`;
}

function circle([cx, cy], radius, cls = 'orbit') {
  return `<circle class="${cls}" cx="${round(cx)}" cy="${round(cy)}" r="${round(radius)}"/>`;
}

function figure(slug, height, ariaLabel, elements) {
  const style = figStyle(slug, {
    '.fig-label': 'font-size:17px',
    '.guide': `stroke:${PALETTE.ink4};stroke-width:1.2`,
    '.dimension': `stroke:${PALETTE.brand};stroke-width:1.4`,
    '.orbit': `fill:none;stroke:${PALETTE.ink3};stroke-width:1.5;stroke-dasharray:5 4`,
    '.body': `fill:${PALETTE.ruleSoft};stroke:${PALETTE.ink3};stroke-width:1.2`,
    '.point': `fill:${PALETTE.brand};stroke:${PALETTE.parchment};stroke-width:1`,
    '.arc-transfer': `fill:none;stroke:${PALETTE.brand};stroke-width:3.1;stroke-linecap:round`,
  });
  return svgDoc({ slug, width: WIDTH, height, ariaLabel, style, body: elements.join('\n') });
}

function radiusFigure() {
  const radius = 8000, altitude = 2000;
  const left = 44, axis = 72, scale = 0.029;
  const surface = left + radius * scale;
  const satellite = left + (radius + altitude) * scale;
  close((surface - left) / (satellite - surface), radius / altitude);
  const ticks = [left, surface, satellite].map((x) => line([x, axis - 10], [x, axis + 8]));
  return figure('p06-radius', 158, '星心 O、星球表面和卫星 S 同处一条径向，R 为星球半径，h 为高度，r 为中心距。', [
    label(154, 49, 'R = 8000 km'),
    label((surface + satellite) / 2, 31, 'h = 2000 km'),
    line([left, axis], [surface, axis], 'dimension'),
    line([surface, axis], [satellite, axis], 'guide'),
    ...ticks,
    label(left, 104, 'O'),
    label(surface, 104, '表面'),
    label(satellite, 104, 'S'),
    line([left, 122], [satellite, 122], 'dimension'),
    line([left, 117], [left, 127], 'dimension'),
    line([satellite, 117], [satellite, 127], 'dimension'),
    label((left + satellite) / 2, 148, 'r = 10000 km'),
  ]);
}

function transferFigure() {
  const r1 = 4000, r2 = 16000;
  const scale = 0.006;
  const [x, y] = [194, 117];
  const A = [x + r1 * scale, y], B = [x - r2 * scale, y];
  const a = (r1 + r2) / 2, focalDistance = (r2 - r1) / 2;
  const b = sqrt(r1 * r2);
  const ellipseCenter = x - scale * focalDistance;
  close(A[0] - ellipseCenter, a * scale);
  close(ellipseCenter - B[0], a * scale);
  close(a ** 2 - b ** 2, focalDistance ** 2);
  return figure('p06-transfer', 238, '切向升轨示意：从右侧 A 沿椭圆上半弧到左侧 B。两圆同心，转移椭圆的右焦点在 O。', [
    circle([x, y], r2 * scale),
    circle([x, y], r1 * scale),
    `<path class="arc-transfer" d="M ${A[0]} ${A[1]} A ${a * scale} ${b * scale} 0 0 0 ${B[0]} ${B[1]}"/>`,
    forceArrow({ from: A, to: [A[0], y - 28] }),
    forceArrow({ from: B, to: [B[0], y + 28] }),
    circle(A, 4, 'point'),
    circle(B, 4, 'point'),
    circle([x, y], 3, 'point'),
    label(78, 121, 'B'),
    label(236, 134, 'A'),
    label(x, 159, 'O'),
    label(160, 55, '转移弧'),
    label(307, 119, '外圆', 'start'),
  ]);
}

function phaseFigure() {
  const [x, y] = [190, 119];
  const outer = 85, inner = outer / 4;
  const departure = [x + inner, y];
  const target = [x, y - outer];
  const initialGap = PI / 2;
  close((departure[0] - x) / (y - target[1]), 1 / 4);
  close(Math.atan2(y - target[1], target[0] - x), initialGap);
  return figure('p06-phase', 218, '飞船位于内轨最右侧，外轨目标位于上方，逆时针领先四分之一周。', [
    circle([x, y], outer),
    circle([x, y], inner),
    line([x, y], target),
    line([x, y], [x + outer, y]),
    angleArc({ c: [x, y], r: 42, a1: 0, a2: -initialGap, color: 'brand' }),
    circle(departure, 4, 'point'),
    circle(target, 4, 'point'),
    circle([x, y], 3, 'point'),
    label(204, 28, '外轨目标', 'start'),
    label(214, 166, '内轨飞船'),
    label(237, 81, 'π/2'),
    label(169, 154, 'O'),
  ]);
}

function binaryFigure() {
  const distance = 6e8, radiusA = 2e8, radiusB = distance - radiusA;
  const scale = 200 / distance;
  const A = [92, 221], B = [A[0] + scale * distance, A[1]];
  const O = [A[0] + scale * radiusA, A[1]];
  const P = [(A[0] + B[0]) / 2, A[1] - scale * distance * sqrt(3) / 2];
  close(Math.hypot(P[0] - A[0], P[1] - A[1]), B[0] - A[0]);
  close(Math.hypot(P[0] - B[0], P[1] - B[1]), B[0] - A[0]);
  close((B[0] - O[0]) / (O[0] - A[0]), radiusB / radiusA);
  return figure('p06-binary', 273, 'A、B、P 构成等边三角形。质心 O 在 A、B 之间，A 的绕转半径是 B 的一半。', [
    line(A, B, 'dimension'),
    line(A, P),
    line(B, P),
    `<line class="aux" x1="${round(P[0])}" y1="${round(P[1])}" x2="${round(O[0])}" y2="${round(O[1])}"/>`,
    circle(A, 5, 'point'),
    circle(B, 5, 'point'),
    circle(O, 4, 'point'),
    circle(P, 4, 'point'),
    label(A[0] - 12, A[1] + 6, 'A'),
    label(B[0] + 12, B[1] + 6, 'B'),
    label(O[0], O[1] + 24, 'O'),
    label(P[0], P[1] - 12, 'P'),
    label((A[0] + O[0]) / 2, A[1] + 24, 'rA'),
    label((O[0] + B[0]) / 2, B[1] + 24, 'rB'),
  ]);
}

function massFigure() {
  const y = 102, radius = 26, orbitalRadius = 2 * radius, arrowLength = 21;
  const cases = [{ x: 90, mass: 2 }, { x: 286, mass: 6 }];
  close(orbitalRadius / radius, 2);
  assert.ok(orbitalRadius - arrowLength > radius);
  assert.equal(cases[1].mass / cases[0].mass, 3);
  const panels = cases.flatMap(({ x, mass }) => {
    const start = [x + orbitalRadius, y];
    const end = [start[0] - arrowLength, y];
    return [
      circle([x, y], orbitalRadius),
      circle([x, y], radius, 'body'),
      circle([x, y], 3, 'point'),
      forceArrow({ from: start, to: end }),
      circle(start, 4, 'point'),
      label(x, 31, `${mass} kg`),
      label(start[0] + 17, y - 15, 'g₀/4'),
      label(x, y + 80, '轨道半径 2R'),
    ];
  });
  return figure('p06-test-mass', 196, '在两次独立飞行中，质量 2 千克和 6 千克的探测器分别处于相同半径的圆轨道，向心加速度同为 g₀/4。', panels);
}

const figures = new Map([
  ['gravity-radius', radiusFigure()],
  ['gravity-transfer', transferFigure()],
  ['gravity-phase', phaseFigure()],
  ['gravity-binary', binaryFigure()],
  ['gravity-test-mass', massFigure()],
]);

for (const [name, svg] of figures) {
  const file = fileURLToPath(new URL(`../assets/physics/${name}.svg`, import.meta.url));
  console.log(writeSvg(file, svg));
}
