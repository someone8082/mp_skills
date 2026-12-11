// 运行：node lecture_notes/scripts/figures-M-13.mjs
import { fileURLToPath } from 'node:url';
import { PALETTE, figStyle, svgDoc, writeSvg } from './svg-kit.mjs';

const width = 440;

function label(x, y, value, kind = '') {
  return `<text x="${x}" y="${y}" text-anchor="middle" class="${kind}">${value}</text>`;
}

function token(x, y, value, { marked = false, tokenWidth = 40 } = {}) {
  const kind = marked ? 'marked' : 'open';
  return [
    `<rect x="${x - tokenWidth / 2}" y="${y - 28}" width="${tokenWidth}" height="38" rx="4" class="${kind}"/>`,
    label(x, y, value, marked ? 'strong' : ''),
  ].join('\n');
}

function line(x1, y1, x2, y2, kind = 'rule') {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${kind}"/>`;
}

function save(slug, height, ariaLabel, drawing) {
  const style = figStyle(slug, {
    text: `font-family:STSong,SimSun,Georgia,serif;font-size:21px;fill:${PALETTE.ink2}`,
    '.small': 'font-size:18px',
    '.strong': `fill:${PALETTE.brand};font-weight:700`,
    '.rule': `fill:none;stroke:${PALETTE.ink3};stroke-width:1.5`,
    '.open': `fill:none;stroke:${PALETTE.ink4};stroke-width:1.5`,
    '.marked': `fill:${PALETTE.brandTint};stroke:${PALETTE.brand};stroke-width:2`,
    '.gap': `fill:${PALETTE.ivory};stroke:${PALETTE.brand};stroke-width:1.6;stroke-dasharray:3 2`,
    '.bar': `fill:${PALETTE.brandTint};stroke:${PALETTE.brand};stroke-width:1.2`,
    '.peak': `fill:${PALETTE.brand};stroke:${PALETTE.brand};stroke-width:1.2`,
  });
  const doc = svgDoc({ slug, width, height, ariaLabel, style, body: drawing.join('\n') });
  const target = fileURLToPath(new URL(`../assets/math/${slug}.svg`, import.meta.url));
  console.log(writeSvg(target, doc));
}

const showings = [
  { x: 116, title: '两段音频', count: '3 组' },
  { x: 324, title: '音频与短片各一段', count: '3 × 4 = 12 组' },
];
save('counting-choice-tree', 189,
  '节目单按音频段数分支。两段音频有三组，音频和短片各一段有十二组。', [
    label(220, 28, '至少一段音频', 'strong'),
    line(220, 39, 220, 56),
    line(showings[0].x, 56, showings[1].x, 56),
    ...showings.flatMap(({ x, title, count }) => [
      line(x, 56, x, 74),
      label(x, 108, title),
      label(x, 139, count, 'strong'),
    ]),
    line(54, 155, 386, 155),
    label(220, 179, '合计 15 组', 'strong'),
  ]);

const branches = [
  { lastDigit: 0, firstChoices: 4 },
  { lastDigit: 2, firstChoices: 3 },
  { lastDigit: 8, firstChoices: 3 },
];
const slotPositions = [64, 151, 231, 307];
save('counting-restricted-slots', 216,
  '个位先定为零、二、八。千位选项数分别为四、三、三，百位均有三种，十位均有两种。', [
    ...['千位', '百位', '十位', '个位'].map((name, index) => label(slotPositions[index], 27, name)),
    label(396, 27, '总数'),
    ...branches.flatMap(({ lastDigit, firstChoices }, index) => {
      const y = 74 + index * 55;
      const entries = [`${firstChoices} 种`, '3 种', '2 种', lastDigit];
      return [
        ...entries.map((value, slot) => token(slotPositions[slot], y, value, {
          tokenWidth: slot === 3 ? 41 : 60,
          marked: slot === 0 || slot === 3,
        })),
        label(396, y, firstChoices * 3 * 2, 'strong'),
      ];
    }),
  ]);

const block = ['AB', 'C', 'D', 'E', 'F'];
const supports = ['D', 'E', 'F'];
const positions = [91, 220, 349];
const gaps = [27, 155, 284, 413];
save('counting-block-gaps', 213,
  '相邻的 A、B 合作一块，和另外四件一起排。另一行先放 D、E、F，圆形虚线标出四个可用空隙。', [
    label(220, 28, '成块：AB 与其余四件一起排', 'strong'),
    ...block.map((value, index) => token(73 + index * 73, 68, value, { marked: index === 0, tokenWidth: 55 })),
    line(32, 97, 408, 97),
    label(220, 126, '插空：先排底座，连同两端数空隙', 'strong'),
    ...supports.map((value, index) => token(positions[index], 170, value)),
    ...gaps.map(x => `<circle cx="${x}" cy="162" r="11" class="gap"/>`),
    label(220, 204, '四个空隙，各至多插入一件', 'small'),
  ]);

const powerTerms = Array.from({ length: 7 }, (_, r) => ({ r, exponent: 12 - 3 * r, x: 71 + 54 * r }));
save('binomial-exponent-track', 158,
  '第二项取用次数 r 为零到六，幂指数为十二、九、六、三、零、负三、负六。r 等于四为常数项。', [
    label(27, 38, 'r', 'strong'),
    label(27, 94, '幂', 'strong'),
    line(52, 54, 414, 54),
    ...powerTerms.flatMap(({ r, exponent, x }) => [
      label(x, 38, r, r === 4 ? 'strong' : ''),
      token(x, 94, String(exponent).replace('-', '−'), { marked: r === 4, tokenWidth: 43 }),
    ]),
    line(powerTerms[4].x, 108, powerTerms[4].x, 119),
    label(powerTerms[4].x, 146, '常数项', 'strong'),
  ]);

const order = 5;
const binomial = [1];
for (let r = 0; r < order; r += 1) {
  binomial.push(binomial[r] * (order - r) / (r + 1));
}
const actual = binomial.map((coefficient, r) => coefficient * 4 ** (order - r) * 2 ** r);
function bars(values, baseline, heading) {
  const maximum = Math.max(...values);
  return [
    label(220, baseline - 104, heading, 'strong'),
    line(29, baseline, 411, baseline),
    ...values.flatMap((value, r) => {
      const x = 56 + 65 * r;
      const barHeight = Math.max(2, Math.round(58 * value / maximum));
      const y = baseline - barHeight;
      return [
        `<rect x="${x - 18}" y="${y}" width="36" height="${barHeight}" class="${value === maximum ? 'peak' : 'bar'}"/>`,
        label(x, y - 7, value, 'small'),
        label(x, baseline + 23, r, 'small'),
      ];
    }),
    label(425, baseline + 23, 'r', 'small'),
  ];
}
save('binomial-coefficient-peaks', 337,
  '二项式系数在 r 为二和三时达到十；实际系数在 r 为一和二时达到二千五百六十。两行纵尺度分别设定。', [
    ...bars(binomial, 129, '二项式系数'),
    ...bars(actual, 297, '实际系数（另用纵尺度）'),
  ]);
