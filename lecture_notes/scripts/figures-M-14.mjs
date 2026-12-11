// 运行：node lecture_notes/scripts/figures-M-14.mjs
import { fileURLToPath } from 'node:url';
import { PALETTE, dot, figStyle, forceArrow, mapper, svgDoc, text, writeSvg } from './svg-kit.mjs';

const width = 620;
const coord = (height) => mapper({ width, height, xMin: 0, xMax: 620, yMin: 0, yMax: height,
  pad: { left: 0, right: 0, top: 0, bottom: 0 } });

function label(height, x, y, value, options = {}) {
  return text(coord(height), x, height - y, value, { size: 16, anchor: 'middle', ...options });
}

function line(x1, y1, x2, y2, style = 'stroke') {
  return `<line class="${style}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

function rect(x, y, w, h, style, corner = 0) {
  return `<rect class="${style}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${corner}"/>`;
}

function circle(x, y, radius, style) {
  return `<circle class="${style}" cx="${x}" cy="${y}" r="${radius}"/>`;
}

function save(slug, height, ariaLabel, body) {
  const style = figStyle(slug, {
    '.grid': `stroke:${PALETTE.ruleStrong};stroke-width:1`,
    '.stroke': `stroke:${PALETTE.ink3};stroke-width:1.5`,
    '.strong': `stroke:${PALETTE.brand};stroke-width:2.4`,
    '.dashed': `fill:none;stroke:${PALETTE.ink3};stroke-width:1.7;stroke-dasharray:5 4`,
    '.solid': `fill:${PALETTE.brand};stroke:${PALETTE.brand};stroke-width:1.2`,
    '.faint': `fill:${PALETTE.rule};stroke:${PALETTE.ruleStrong};stroke-width:1`,
    '.box': `fill:${PALETTE.ivory};stroke:${PALETTE.ink3};stroke-width:1.4`,
    '.open': `fill:${PALETTE.ivory};stroke:${PALETTE.ink};stroke-width:1.4;stroke-dasharray:4 3`,
    '.point': `fill:${PALETTE.brand};stroke:${PALETTE.ivory};stroke-width:1.4`,
  });
  const target = fileURLToPath(new URL(`../assets/math/${slug}.svg`, import.meta.url));
  console.log(writeSvg(target, svgDoc({ slug, width, height, ariaLabel, style, body: body.join('\n') })));
}

{
  const height = 294;
  const items = ['R₁', 'R₂', 'R₃', 'B₁', 'B₂'];
  const left = 167;
  const top = 68;
  const cellWidth = 64;
  const cellHeight = 36;
  const body = [
    label(height, 327, 27, '次张标签', { bold: true }),
    label(height, 96, 164, '首张标签', { bold: true }),
  ];
  for (const [row, first] of items.entries()) {
    body.push(label(height, left - 24, top + row * cellHeight + 23, first));
    body.push(label(height, left + row * cellWidth + cellWidth / 2, top - 13, first));
    for (const [column, second] of items.entries()) {
      const x = left + column * cellWidth;
      const y = top + row * cellHeight;
      const cx = x + cellWidth / 2;
      const cy = y + cellHeight / 2;
      body.push(rect(x, y, cellWidth, cellHeight, first === second ? 'faint' : 'box'));
      body.push(first === second ? line(cx - 8, cy, cx + 8, cy) : circle(cx, cy, 4.5, 'solid'));
    }
  }
  body.push(circle(209, 274, 4.5, 'solid'), label(height, 225, 279, '有效有序对', { anchor: 'start' }),
    line(338, 274, 354, 274), label(height, 369, 279, '同一张不可重领', { anchor: 'start' }));
  save('probability-sample-space', height, '五行五列对应五个标签，非对角的二十个位置是有效有序样本点。', body);
}

{
  const height = 332;
  const sources = [
    { name: '甲线', rate: 0.50, alarm: 0.02, y: 62, branchLabelY: 88 },
    { name: '乙线', rate: 0.30, alarm: 0.10, y: 166, branchLabelY: 154 },
    { name: '丙线', rate: 0.20, alarm: 0.25, y: 270, branchLabelY: 261 },
  ];
  const body = [label(height, 57, 171, '抽一份', { bold: true }), circle(91, 166, 4, 'solid')];
  for (const { name, rate, alarm, y, branchLabelY } of sources) {
    body.push(line(91, 166, 245, y), label(height, 181, branchLabelY, rate.toFixed(2)));
    body.push(rect(245, y - 18, 73, 36, 'box', 3), label(height, 281.5, y + 5, name, { bold: true }));
    for (const { text: leaf, p, dy, css } of [
      { text: '告警', p: alarm, dy: -31, css: 'strong' },
      { text: '无告警', p: 1 - alarm, dy: 31, css: 'dashed' },
    ]) {
      body.push(line(318, y, 508, y + dy, css));
      body.push(label(height, 417, y + dy * 0.55 + (dy < 0 ? -9 : 16), p.toFixed(2)));
      body.push(label(height, 558, y + dy + 5, leaf));
    }
  }
  save('probability-bayes-tree', height, '从抽一份档案分三条流水线，分别再分成告警和无告警两条路径。', body);
}

function choose(n, k) {
  let result = 1;
  for (let i = 1; i <= k; i++) result = result * (n - i + 1) / i;
  return result;
}

{
  const height = 266;
  const base = 213;
  const left = 88;
  const scale = 260;
  const targets = 3;
  const remaining = 5;
  const draws = 3;
  const body = [label(height, left, 30, '概率', { anchor: 'start', bold: true })];
  for (const p of [0, 0.2, 0.4, 0.6]) {
    const y = base - scale * p;
    body.push(line(left, y, 553, y, p ? 'grid' : 'stroke'));
    body.push(label(height, left - 16, y + 5, p.toFixed(1), { anchor: 'end' }));
  }
  body.push(line(left, base, left, base - scale * 0.6));
  for (let k = 0; k <= draws; k++) {
    const x = 152 + 108 * k;
    const without = choose(targets, k) * choose(remaining, draws - k) / choose(targets + remaining, draws);
    const withReplacement = choose(draws, k) * (targets / 8) ** k * (remaining / 8) ** (draws - k);
    body.push(rect(x - 27, base - scale * without, 24, scale * without, 'solid'));
    body.push(rect(x + 3, base - scale * withReplacement, 24, scale * withReplacement, 'open'));
    body.push(label(height, x, base + 23, String(k)));
  }
  body.push(rect(279, 16, 17, 14, 'solid'), label(height, 304, 29, '甲 不放回', { anchor: 'start' }));
  body.push(rect(423, 16, 17, 14, 'open'), label(height, 448, 29, '乙 放回', { anchor: 'start' }));
  body.push(label(height, 550, 240, '成功数 k', { anchor: 'end', bold: true }));
  save('probability-distributions', height, '按成功数零到三比较两套概率柱，甲为实填，乙为空心虚线。', body);
}

{
  const height = 294;
  const points = [[1, 5], [2, 7], [3, 6], [4, 10], [5, 12]];
  const m = mapper({ width, height, xMin: 0.5, xMax: 5.6, yMin: 4, yMax: 13,
    pad: { left: 100, right: 93, top: 42, bottom: 50 } });
  const mean = (axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length;
  const xMean = mean(0);
  const yMean = mean(1);
  const slope = points.reduce((sum, [x, y]) => sum + (x - xMean) * (y - yMean), 0)
    / points.reduce((sum, [x]) => sum + (x - xMean) ** 2, 0);
  const fit = (x) => yMean + slope * (x - xMean);
  const body = [label(height, 100, 26, '得分（分）', { anchor: 'start', bold: true })];
  for (const y of [4, 6, 8, 10, 12]) {
    body.push(line(m.x(0.5), m.y(y), m.x(5.6), m.y(y), y === 4 ? 'stroke' : 'grid'));
    body.push(label(height, 88, m.y(y) + 5, String(y), { anchor: 'end' }));
  }
  body.push(line(m.x(0.5), m.y(4), m.x(0.5), m.y(13)));
  for (const x of [1, 2, 3, 4, 5]) {
    body.push(line(m.x(x), m.y(4), m.x(x), m.y(4) + 5));
    body.push(label(height, m.x(x), m.y(4) + 24, String(x)));
  }
  body.push(line(m.x(1), m.y(fit(1)), m.x(5), m.y(fit(5)), 'strong'));
  body.push(line(m.x(3), m.y(6), m.x(3), m.y(fit(3)), 'dashed'));
  body.push(...points.map(([x, y]) => dot(m, x, y)));
  body.push(label(height, m.x(3) + 16, m.y(6.8), '残差', { anchor: 'start' }));
  body.push(label(height, 527, 283, '练习时数（小时）', { anchor: 'end', bold: true }));
  save('statistics-regression', height, '五个练习时数与得分的散点，实线是带截距的最小二乘线，虚线是三小时观测点的残差。', body);
}

{
  const height = 230;
  const rounds = [
    { p: '1/3', q: '2/3', cost: 2 }, { p: '1/2', q: '1/2', cost: 4 },
    { p: '1/4', q: '3/4', cost: 6 }, { p: '3/4', q: '1/4', cost: 8 },
  ];
  const body = [];
  for (const [i, { p, q, cost }] of rounds.entries()) {
    const x = 67 + i * 148;
    const to = i === rounds.length - 1 ? 584 : x + 108;
    body.push(rect(x - 40, 55, 80, 55, 'box', 4));
    body.push(label(height, x, 76, `第 ${i + 1} 轮`, { bold: true }));
    body.push(label(height, x, 99, `耗费 ${cost} 元`));
    body.push(forceArrow({ from: [x + 40, 82], to: [to, 82], color: 'ink3', head: 7 }));
    body.push(label(height, (x + 40 + to) / 2, i === rounds.length - 1 ? 39 : 66, `败 ${q}`));
    body.push(line(x, 110, x, 167, 'dashed'), circle(x, 167, 4.5, 'solid'));
    body.push(label(height, x + 10, 142, `成 ${p}`, { anchor: 'start' }));
  }
  body.push(label(height, 598, 103, '停'));
  body.push(label(height, 289, 198, '成功即停；达到选定上限也停止', { bold: true }));
  save('probability-stop', height, '四轮尝试，失败可进入下一轮，成功立即停止，各轮标有条件成功率、条件失败率与费用。', body);
}
