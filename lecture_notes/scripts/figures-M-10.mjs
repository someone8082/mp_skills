import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { axes, dot, figStyle, forceArrow, mapper, PALETTE, svgDoc, text, writeSvg } from './svg-kit.mjs';

const dir = fileURLToPath(new URL('../assets/math/', import.meta.url));
const width = 520;
const { ink2, ink4, brand, warn } = PALETTE;
const line = (x1, y1, x2, y2, color = ink4) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.6"/>`;
const label = (x, y, value, color = ink2) =>
  `<text x="${x}" y="${y}" fill="${color}" text-anchor="middle">${value}</text>`;
const arrow = (x1, y1, x2, y2, color) => forceArrow({ from: [x1, y1], to: [x2, y2], color, head: 7 });

function put(name, height, ariaLabel, body) {
  const slug = `m10-${name}`;
  writeSvg(resolve(dir, `${name}.svg`), svgDoc({
    slug, width, height, ariaLabel,
    style: figStyle(slug, { text: 'font-size:16px' }),
    body: body.join('\n'),
  }));
}

function stemPlot(name, { first, last, value, min, max, yLabel, ariaLabel }) {
  const height = 212;
  const m = mapper({
    xMin: 0, xMax: last + 0.75, yMin: min, yMax: max, width, height,
    pad: { left: 62, right: 36, top: 13, bottom: 31 },
  });
  const parts = [axes(m, { ticks: false, xLabel: 'n', yLabel }),
    text(m, 0, 0, '0', { dx: -15, dy: 5, anchor: 'end', size: 15 })];
  for (let n = first; n <= last; n++) {
    const y = value(n);
    assert.ok(y > min && y < max, name + ': plot must leave room beyond each endpoint');
    const color = y < 0 ? 'warn' : 'brand';
    parts.push(line(m.x(n), m.y(0), m.x(n), m.y(y), PALETTE[color]));
    parts.push(dot(m, n, y, { color }));
    if (n > 0) {
      const side = y < 0 ? -9 : 18;
      parts.push(text(m, n, 0, n, { dy: side, anchor: 'middle', size: 15 }));
    }
    if (n > 0 || y !== 0) {
      parts.push(text(m, n, y, String(y).replace('-', '−'), {
        dy: y < 0 ? 17 : -9, anchor: 'middle', size: 15, color,
      }));
    }
  }
  put(name, height, ariaLabel, parts);
}

stemPlot('seq-increments', {
  first: 1, last: 8, value: (n) => 12 - 2 * n, min: -6, max: 12, yLabel: 'aₙ',
  ariaLabel: '数列项值从 10 按公差 −2 下降，第 6 项位于零线上，之后的项为负',
});

stemPlot('seq-restore', {
  first: 0, last: 4, value: (n) => n === 0 ? 0 : 2 * n * n - n + 3, min: -4, max: 37, yLabel: 'Sₙ',
  ariaLabel: '空和 S₀ 为 0，给定前项和在下标 1 到 4 处分别为 4、9、18、31',
});

{
  const powers = [115, 160, 205, 250];
  const indices = [310, 400, 490];
  put('seq-sum-alignment', 162, '左图以 n=3 为例按分母幂次对齐，末端幂次 4 对应一般式的 n+1。右图显示两段相邻项共用下标 k+1', [
    label(150, 26, '错位：以 n = 3 为例'), label(399, 26, '裂项：共用一个下标'),
    line(275, 17, 275, 147), line(92, 59, 261, 59), line(300, 94, 501, 94),
    ...powers.map((x, i) => label(x, 50, i + 1)),
    label(56, 90, '原式'), label(53, 130, '乘 1/2'),
    ...powers.slice(0, 3).map((x) => label(x, 90, '●', brand)),
    ...powers.slice(1).map((x) => label(x, 130, '●', warn)),
    ...indices.map((x, i) => label(x, 122, ['k', 'k+1', 'k+2'][i])),
    ...indices.map((x) => line(x, 90, x, 98)),
    arrow(320, 76, 390, 76, 'brand'), arrow(410, 76, 480, 76, 'warn'),
  ]);
}

{
  const k = 3;
  const factors = [k * (k - 1), k ** 2, k * (k + 1)];
  assert.ok(factors[0] > 0 && factors[0] < factors[1] && factors[1] < factors[2]);
  const m = mapper({ xMin: 5, xMax: 13, yMin: 0, yMax: 1, width, height: 132 });
  const points = [
    { value: factors[0], expression: 'k(k−1)' },
    { value: factors[1], expression: 'k²' },
    { value: factors[2], expression: 'k(k+1)' },
  ];
  put('seq-bounds', 132, '以 k=3 为例，三个分母 k(k−1)、k²、k(k+1) 由小到大为 6、9、12', [
    label(width / 2, 24, '取 k = 3，比较三个分母'),
    arrow(36, 88, 487, 88, 'ink3'),
    ...points.flatMap(({ value, expression }) => [
      label(m.x(value), 70, expression),
      line(m.x(value), 83, m.x(value), 93, brand),
      label(m.x(value), 117, value, brand),
    ]),
  ]);
}

stemPlot('seq-parity', {
  first: 1, last: 6, value: (n) => (-1) ** n * (2 * n - 1), min: -12, max: 13, yLabel: 'aₙ₊₁ − aₙ',
  ariaLabel: '前六次有向变化量依次是 −1、3、−5、7、−9、11',
});
