import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createBox, createSphere, sectionOf } from '../../solver-lab/kit/geometry.mjs';
import { cross, dot, length, polygonArea3, subtract } from '../../solver-lab/kit/vecmath.mjs';
import { spatialProjector } from '../scripts/svg-kit.mjs';
import { spatialFrame } from '../scripts/spatial-view.mjs';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, actual + ' ≠ ' + expected);
const orthogonal = (a, b) => close(dot(a, b), 0);
const cube = createBox(2, 2, 2);
const [A, B, C, D, topA, , topC, topD] = cube.vertices;

close([4, 3, 2].reduce((volume, side) => volume * side, 1), 24);
close(2 * (4 * 3 + 3 * 2 + 4 * 2), 52);
assert.deepEqual([1, 2, 0].slice(0, 2), [1, 2, 3].slice(0, 2));
const baseNormal = cross(subtract(B, A), subtract(D, A));
orthogonal(baseNormal, subtract(B, A));
orthogonal(baseNormal, subtract(D, A));
const ballSlice = (radius, height) => sectionOf(createSphere(radius), { point: [0, 0, height], normal: [0, 0, 1] });
close(ballSlice(5, 3).area / Math.PI, 16);
assert.equal(ballSlice(5, 5).degeneracy, 'point');

const vertical = subtract(topA, A);
orthogonal(vertical, subtract(B, A));
orthogonal(vertical, subtract(D, A));
assert.deepEqual(subtract(B, topA), subtract(C, topD));
assert.ok([B, topA].every(point => point[1] === 0));
assert.ok([C, D, topD].every(point => point[1] === 2));
orthogonal(baseNormal, [0, 1, 0]);

const diagonal = subtract(topC, A);
const sine = Math.abs(dot(diagonal, baseNormal)) / (length(diagonal) * length(baseNormal));
const projection = [diagonal[0], diagonal[1], 0];
close(sine, 1 / Math.sqrt(3));
close(Math.sqrt(1 - (length(projection) / length(diagonal)) ** 2), sine);

const slantNormal = cross(subtract(D, B), subtract(topA, B));
const foot = [2 / 3, 2 / 3, 2 / 3];
orthogonal(foot, subtract(D, B));
orthogonal(foot, subtract(topA, B));
close(foot.reduce((sum, value) => sum + value, 0), 2);
close(length(foot), 2 / Math.sqrt(3));
close(Math.abs(dot(slantNormal, baseNormal)) / (length(slantNormal) * length(baseNormal)), 1 / Math.sqrt(3));
assert.ok(dot([-1, -1, 0], [-1, -1, 2]) > 0);
close(length([1, 1, 1]), 3 / Math.sqrt(3));

const cut = offset => sectionOf(cube, { point: [offset, 0, 0], normal: [1, 1, 1] });
const hexagon = cut(3);
assert.equal(hexagon.vertices.length, 6);
for (const [index, point] of hexagon.vertices.entries()) {
  close(point.reduce((sum, value) => sum + value, 0), 3);
  close(length(subtract(point, hexagon.vertices[(index + 1) % 6])), Math.sqrt(2));
  close(length(subtract(point, [1, 1, 1])), Math.sqrt(2));
}
close(polygonArea3(hexagon.vertices), 3 * Math.sqrt(3));
assert.equal(cut(0).degeneracy, 'point');
assert.equal(cut(6).degeneracy, 'point');
close(cut(1).area, Math.sqrt(3) / 2);

for (const vertex of cube.vertices) close(length(subtract(vertex, [1, 1, 1])), Math.sqrt(3));
close(Math.min(...[0, 2].map(bound => Math.abs(1 - bound))), 1);
close(ballSlice(Math.sqrt(3), 1).area, 2 * Math.PI);
close(ballSlice(Math.sqrt(3), 0).area, 3 * Math.PI);

// 棱锥顶点的投影与底面外心相距 √2。由通式求球心，再直接验四个顶点。
const pyramidBase = [[0, 0, 0], [2, 0, 0], [0, 2, 0]];
const pyramidApex = [0, 0, 2];
const baseCircumcenter = [1, 1, 0];
const baseRadiusVector = subtract(pyramidBase[0], baseCircumcenter);
const apexOffset = subtract([pyramidApex[0], pyramidApex[1], 0], baseCircumcenter);
const baseRadiusSquared = dot(baseRadiusVector, baseRadiusVector);
const offsetSquared = dot(apexOffset, apexOffset);
assert.ok(offsetSquared > 0);
const height = pyramidApex[2];
const sphereHeight = (offsetSquared + height ** 2 - baseRadiusSquared) / (2 * height);
const pyramidSphereCenter = [1, 1, sphereHeight];
close(sphereHeight, 1);
for (const vertex of [...pyramidBase, pyramidApex]) {
  close(length(subtract(vertex, pyramidSphereCenter)), Math.sqrt(3));
}

const fold = [0, 0, 1], hinge = [2, 0, 0];
close(length(fold), length([0, 1, 0]));
close(length(subtract(fold, hinge)), length(subtract([0, 1, 0], hinge)));
close(length(subtract(fold, [0, -1, 0])), Math.sqrt(2));
close(Math.hypot(3, 4, 5), 5 * Math.sqrt(2));
close(2 * (3 * 4 + 3 * 5 + 4 * 5), 94);
close(3 * 4 * 5, 60);

const project = spatialProjector(cube.vertices, { width: 320, height: 260, pad: 24 });
assert.throws(() => spatialProjector([], { width: 300, height: 230 }), RangeError);
for (const vertex of cube.vertices) {
  const [x, y] = project(vertex);
  assert.ok(x >= 24 - 1e-9 && x <= 296 + 1e-9 && y >= 24 - 1e-9 && y <= 236 + 1e-9);
}
const projectedMiddle = project([1, 1, 1]);
projectedMiddle.forEach((value, axis) => close(value, (project(A)[axis] + project(topC)[axis]) / 2));
const faceView = spatialProjector(hexagon.vertices, {
  width: 260, height: 260, azimuth: 45, elevation: Math.asin(1 / Math.sqrt(3)) * 180 / Math.PI,
});
const projectedSides = hexagon.vertices.map((point, index, vertices) => {
  const a = faceView(point), b = faceView(vertices[(index + 1) % vertices.length]);
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
});
projectedSides.forEach(side => close(side, projectedSides[0]));

// 从实际交付的图读取模型，验证旋转和翻折沿用题设坐标。
function model(slug) {
  const asset = readFileSync(new URL(`../assets/math/${slug}.svg`, import.meta.url), 'utf8');
  assert.match(asset, /data-spatial-view/);
  return JSON.parse(asset.match(/<metadata>([^<]+)<\/metadata>/)[1]);
}
const proofCube = model('solid-line-face');
assert.deepEqual(proofCube.points['A₁'], topA);
assert.deepEqual(proofCube.points['D₁'], topD);
const front = spatialFrame(proofCube, [45, 30]);
const back = spatialFrame(proofCube, [225, -30]);
assert.notDeepEqual(front.points, back.points);
assert.notDeepEqual(front.paths.map(p => p.style), back.paths.map(p => p.style));
const sectionScene = model('solid-cube-section');
const sectionFrame = spatialFrame(sectionScene, sectionScene.sectionView);
const corners = sectionFrame.paths.at(-1).vertices;
for (const [i, [x, y]] of corners.entries()) {
  const [nextX, nextY] = corners[(i + 1) % 6];
  close(Math.hypot(x - nextX, y - nextY), sectionScene.scale * Math.sqrt(2));
}
const foldScene = model('solid-hinge');
const flat = spatialFrame(foldScene, [0, 0], 0);
assert.deepEqual(flat.points.P, flat.points['P′']);
const quarterTurn = spatialFrame(foldScene, [0, 0], 90);
close(quarterTurn.points.A[1] - quarterTurn.points['P′'][1], foldScene.scale);
console.log('calc-M-11：逐题复算、旋转可见棱、正视截面、翻折边界通过。');
