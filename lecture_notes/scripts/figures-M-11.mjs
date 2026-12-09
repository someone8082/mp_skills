import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBox, createSphere, sectionOf } from '../../solver-lab/kit/geometry.mjs';
import { PALETTE, figStyle, svgDoc, writeSvg } from './svg-kit.mjs';
import { spatialFrame } from './spatial-view.mjs';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/math');
const cube = createBox(2, 2, 2);
const names = ['A', 'B', 'C', 'D', 'A₁', 'B₁', 'C₁', 'D₁'];
const cubePoints = Object.fromEntries(names.map((name, i) => [name, cube.vertices[i]]));
const edge = (a, b, style = 'edge') => ({ points: [a, b], style });
const face = (points, style = 'face') => ({ points, style, closed: true });
const pointList = points => points.map(point => point.map(value => value.toFixed(2)).join(',')).join(' ');

function boxEdges(points) {
  const edges = [];
  for (const [i, name] of names.entries()) {
    const start = points[name];
    for (const next of names.slice(i + 1)) {
      const end = points[next];
      const faces = [];
      for (let axis = 0; axis < 3; axis++) {
        if (start[axis] === end[axis]) faces.push([axis, start[axis] === 0 ? -1 : 1]);
      }
      if (faces.length === 2) edges.push({ ...edge(name, next), faces });
    }
  }
  return edges;
}

const cubeEdges = boxEdges(cubePoints);
const styles = {
  '.space-edge': 'fill:none;stroke:' + PALETTE.ink2 + ';stroke-width:1.6',
  '.space-hidden': 'fill:none;stroke:' + PALETTE.ink4 + ';stroke-width:1.4;stroke-dasharray:5 4',
  '.space-face': 'fill:' + PALETTE.brand + ';fill-opacity:.09;stroke:' + PALETTE.brand + ';stroke-width:1.6',
  '.space-face-contrast': 'fill:' + PALETTE.warn + ';fill-opacity:.09;stroke:' + PALETTE.warn + ';stroke-width:1.8;stroke-dasharray:8 4',
  '.space-key': 'fill:none;stroke:' + PALETTE.brand + ';stroke-width:3;stroke-linecap:round',
  '.space-aux': 'fill:none;stroke:' + PALETTE.brand + ';stroke-width:2.5;stroke-dasharray:7 4',
  '.space-axis': 'fill:none;stroke:' + PALETTE.warn + ';stroke-width:2.7;stroke-dasharray:2 4',
  '.space-label': 'font-size:20px;font-weight:600;text-anchor:middle;dominant-baseline:central;'
    + 'paint-order:stroke;stroke:' + PALETTE.parchment + ';stroke-width:5px;stroke-linejoin:round',
  '.space-dot': 'fill:' + PALETTE.ink2,
};

function save(slug, ariaLabel, { points = {}, paths, labels = [], center = [1, 1, 1], view = [32, 26],
  scale = 57, origin = [215, 128], bounds = [430, 256], radius, sectionView, fold, supplement = '' }) {
  const scene = { points, paths, labels, center, origin, bounds, scale, view, radius, sectionView, fold };
  const frame = spatialFrame(scene, view);
  const body = ['<metadata>' + JSON.stringify(scene) + '</metadata>'];
  if (radius) {
    body.push('<circle class="space-edge" cx="' + origin[0] + '" cy="' + origin[1] + '" r="' + (scale * radius) + '"/>');
  }
  for (const [i, path] of frame.paths.entries()) {
    const tag = path.closed ? 'polygon' : 'polyline';
    body.push('<' + tag + ' data-space-path="' + i + '" class="space-' + path.style
      + '" points="' + pointList(path.vertices) + '"/>');
  }
  for (const name of labels) {
    const [x, y] = frame.points[name].map(v => v.toFixed(2));
    const [tx, ty] = frame.labels[name].map(v => v.toFixed(2));
    body.push('<circle class="space-dot" data-space-dot="' + name + '" cx="' + x + '" cy="' + y + '" r="3"/>');
    body.push('<text class="space-label" data-space-label="' + name + '" x="' + tx + '" y="' + ty + '">' + name + '</text>');
  }
  body.push(supplement);
  const svg = svgDoc({ slug, width: bounds[0], height: bounds[1], body: body.join('\n'),
    style: figStyle(slug, styles), ariaLabel }).replace(' viewBox=', ' data-spatial-view="" viewBox=');
  console.log(writeSvg(resolve(out, slug + '.svg'), svg));
}

save('solid-line-face', '正方体八个顶点。底面 ABCD 浅填充，侧面 DCC₁D₁ 用虚边框，AA₁、A₁B 和 D₁C 加粗或用虚线标出。', {
  points: cubePoints, labels: names, view: [-35, 23],
  paths: [
    face(['A', 'B', 'C', 'D']), face(['D', 'C', 'C₁', 'D₁'], 'face-contrast'),
    ...cubeEdges, edge('A', 'A₁', 'key'), edge('A₁', 'B', 'key'), edge('D₁', 'C', 'aux'),
  ],
});

save('solid-line-plane', '正方体内连接 A 与 C₁；AC 用虚线表示，竖棱连接 C 与 C₁。', {
  points: cubePoints, labels: ['A', 'C', 'C₁'], view: [-65, 30],
  paths: [
    ...cubeEdges, edge('A', 'C', 'aux'), edge('A', 'C₁', 'key'), edge('C', 'C₁', 'axis'),
  ],
});

save('solid-dihedral', '棱长为 2 的正方体。底面对角线 BD 与 AC 相交于 M，三角形 BDA₁ 表示过 B、D、A₁ 的平面。', {
  points: { ...cubePoints, M: [1, 1, 0] }, labels: ['A', 'A₁', 'B', 'D', 'M'], view: [-40, 29],
  paths: [
    face(['B', 'D', 'A₁']), ...cubeEdges, edge('B', 'D', 'key'),
    edge('A', 'C', 'aux'), edge('M', 'A₁', 'aux'),
  ],
});

{
  const normalElevation = Math.asin(1 / Math.sqrt(3)) * 180 / Math.PI;
  const section = sectionOf(cube, { point: [1, 1, 1], normal: [1, 1, 1] });
  if (section.kind !== 'polygon' || section.vertices.length !== 6) throw new Error('应有六个截点');
  const sectionFace = face(section.vertices);
  const view = [35, 24];
  const sectionView = [45, normalElevation];
  const inset = { center: [1, 1, 1], origin: [349, 119], scale: 40, paths: [sectionFace], points: {}, labels: [] };
  const insetFace = spatialFrame(inset, sectionView).paths[0];
  save('solid-cube-section', '左图为平面 x+y+z=3 与棱长为 2 的正方体相交。右图沿截平面的法向观察。', {
    points: cubePoints, paths: [...cubeEdges, sectionFace], view, scale: 52, origin: [136, 119],
    bounds: [442, 243], sectionView,
    supplement: '<polygon class="space-face" points="' + pointList(insetFace.vertices)
      + '"/><text class="space-label" x="349" y="210">沿法向观察</text>',
  });
}

{
  const radius = Math.sqrt(3);
  const O = [0, 0, 0], H = [0, 0, 1], P = [Math.sqrt(2), 0, 1];
  const section = sectionOf(createSphere(radius), { point: H, normal: [0, 0, 1] });
  if (section.kind !== 'circle') throw new Error('应有圆截面');
  save('solid-sphere-section', '球心 O、截圆圆心 H、圆周点 P。虚线连接 O、H、P。', {
    points: { O, H, P }, labels: ['O', 'H', 'P'], center: O, radius, scale: 53, view: [18, 32],
    paths: [face(section.vertices), edge('O', 'H', 'axis'), edge('H', 'P', 'aux'), edge('O', 'P', 'aux')],
  });
}

save('solid-hinge', '三角板 ABQ 固定，三角板 ABP 沿公共边 AB 翻折到 ABP′。虚线表示翻折前的位置。', {
  points: { A: [0, 0, 0], B: [1.55, 0, 0], P: [0, 1, 0], Q: [0, -1, 0], 'P′': [0, 0, 1] },
  labels: ['A', 'B', 'P', 'Q', 'P′'], fold: true, center: [0.45, 0, 0.45], scale: 81, view: [39, 28],
  paths: [
    face(['A', 'B', 'Q']), face(['A', 'B', 'P′']), edge('A', 'B', 'key'),
    edge('A', 'P', 'aux'), edge('B', 'P', 'aux'), edge('P′', 'Q', 'axis'),
  ],
});
