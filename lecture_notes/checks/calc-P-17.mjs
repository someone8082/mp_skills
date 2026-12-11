// 运行：node lecture_notes/checks/calc-P-17.mjs
import assert from 'node:assert/strict';

let assertions = 0;
function close(actual, expected, label, relTol = 1e-9) {
  const scale = Math.max(Math.abs(expected), 1);
  assert.ok(Math.abs(actual - expected) <= scale * relTol, `${label}: ${actual} != ${expected}`);
  assertions++;
}
function check(cond, label) {
  assert.ok(cond, label);
  assertions++;
}

// 1. D1–D4
close(600 / 300, 2, 'D1 wavelength ratio');
close(1.2 * 1.60e-19 / 1.60e-19, 1.2, 'D2 stopping voltage');
close(-2.0 - (-5.0), 3.0, 'D3 level gap');
assert.deepEqual([25 - 2, 25 + 31 - 4], [23, 52], 'D4 alpha decay A,Z');
assertions++;

// 2. 例 1 与 S1：遏止电压拟合线（h = 6.60e-34 J·s）+ 光电管 I–U 三束光对照
{
  const e = 1.60e-19;
  const pts = [[6.0e14, 0.825], [8.0e14, 1.650], [10.0e14, 2.475]];
  // 普通最小二乘独立拟合，不依赖正文两点差
  const n = pts.length;
  const sx = pts.reduce((s, [x]) => s + x, 0);
  const sy = pts.reduce((s, [, y]) => s + y, 0);
  const sxx = pts.reduce((s, [x]) => s + x * x, 0);
  const sxy = pts.reduce((s, [x, y]) => s + x * y, 0);
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const intercept = (sy - slope * sx) / n;
  const nu0 = -intercept / slope;
  const hEst = slope * e;
  const w0_eV = -intercept;
  const w0_J = w0_eV * e;

  close(slope, 4.125e-15, 'E1 slope h/e');
  close(hEst, 6.60e-34, 'E1 Planck h');
  close(nu0, 4.0e14, 'E1 cutoff frequency');
  close(w0_eV, 1.65, 'E1 work function eV');
  close(w0_J, 2.64e-19, 'E1 work function J');
  for (const [f, u] of pts) {
    close(slope * (f - nu0), u, `E1 residual at ${f}`);
  }
  // 低于阈值：无单光子发射
  check(3.5e14 < nu0, 'E1 below threshold');
  // 三束光 I–U 参数：A(8e14, 低强), B(8e14, 双倍光强), C(10e14, 更低光子流)
  const uA = slope * (8.0e14 - nu0);
  const uB = slope * (8.0e14 - nu0);
  const uC = slope * (10.0e14 - nu0);
  close(uA, 1.65, 'E1 beam A Us');
  close(uB, uA, 'E1 beam B same Us as A');
  close(uC, 2.475, 'E1 beam C higher Us');
  check(uC > uA, 'E1 beam C shifts intercept further left');
  // S1：nu = 12.0e14 Hz
  const uS1 = slope * (12.0e14 - nu0);
  close(uS1, 3.30, 'S1 Us at 12e14 Hz');
  close(hEst * 12.0e14 / e - w0_eV, 3.30, 'S1 energy ledger check');
}

// 3. 例 2 与 S2：四能级谱线枚举 + 光子吸收/电离/自由电子碰撞三向判定
{
  const levels = [-13.60, -3.40, -1.51, -0.85];
  const intLevels = levels.map(v => Math.round(v * 100));
  const gaps = (arr) => [...new Set(arr.flatMap((lo, i) => arr.slice(i + 1).map(hi => hi - lo)))].sort((a, b) => a - b);
  assert.deepEqual(gaps(intLevels), [66, 189, 255, 1020, 1209, 1275], 'E2 6 distinct gaps');
  assert.deepEqual(gaps(intLevels.slice(0, 3)), [189, 1020, 1209], 'S2 3 distinct gaps for n=3');
  assertions += 2;
  // 级联能量守恒
  close(0.66 + 1.89 + 10.20, 12.75, 'E2 cascade sum');

  // 基态吸收/电离/电子碰撞判据函数
  const excFromGround = levels.slice(1).map(E => Number((E - levels[0]).toFixed(2)));
  assert.deepEqual(excFromGround, [10.20, 12.09, 12.75], 'E2 excitation thresholds from n=1');
  assertions++;
  const ionization = -levels[0]; // 13.60 eV

  function photonOutcome(E) {
    if (E >= ionization - 1e-9) return { type: 'ionize', ke: Number((E - ionization).toFixed(4)) };
    const hit = excFromGround.findIndex(dE => Math.abs(E - dE) < 1e-6);
    if (hit >= 0) return { type: 'excite', toLevel: hit + 2 };
    return { type: 'none' };
  }
  function electronOutcome(Ek) {
    const reachable = [];
    for (let i = 0; i < excFromGround.length; i++) {
      if (Ek >= excFromGround[i] - 1e-9) {
        reachable.push({ toLevel: i + 2, residualKe: Number((Ek - excFromGround[i]).toFixed(4)) });
      }
    }
    return reachable;
  }

  assert.deepEqual(photonOutcome(12.50), { type: 'none' }, 'E2 12.50 eV photon not absorbed');
  assert.deepEqual(electronOutcome(12.50), [
    { toLevel: 2, residualKe: 2.30 },
    { toLevel: 3, residualKe: 0.41 },
  ], 'E2 12.50 eV electron excites n=2 or n=3');
  assert.deepEqual(photonOutcome(14.00), { type: 'ionize', ke: 0.40 }, 'E2 14.00 eV photon ionizes with 0.40 eV');
  assert.deepEqual(photonOutcome(12.09), { type: 'excite', toLevel: 3 }, 'E2 exact match 12.09 eV photon');
  assertions += 4;
}

// 4. 例 3：核素方程整数守恒有限穷举
{
  const channels = [];
  for (let alpha = 0; alpha <= 10; alpha++) {
    for (let beta = 0; beta <= 10; beta++) {
      if (216 + 4 * alpha === 224 && 88 + 2 * alpha - beta === 90) channels.push([alpha, beta]);
    }
  }
  assert.deepEqual(channels, [[2, 2]], 'E3 unique alpha/beta counts');
  const chain = [[224, 90], [220, 88], [216, 86], [216, 87], [216, 88]];
  assert.deepEqual(
    chain.slice(1).map(([a, z], i) => [a - chain[i][0], z - chain[i][1]]),
    [[-4, -2], [-4, -2], [0, 1], [0, 1]],
    'E3 step deltas',
  );
  assertions += 2;
}

// 5. 例 4 与 S3：带背景半衰期反推与阈值两侧扰动
{
  const [y0, y1, y2] = [180, 100, 60];
  const ratio = (y1 - y2) / (y0 - y1);
  const bg = (y1 - ratio * y0) / (1 - ratio);
  close(bg, 20, 'E4 background');
  close(-6 / Math.log2(ratio), 6, 'E4 half-life 6 h');
  const rate = t => bg + (y0 - bg) * (0.5 ** (t / 6));
  close(rate(12), y2, 'E4 t=12 check');
  close(rate(18), 40, 'E4 threshold at 18 h');
  check(rate(17.99) > 40 && rate(18.01) < 40, 'E4 threshold bracket');
  // 反证：不扣背景直接作比无法解释第 3 点
  const naiveRatio = y1 / y0;
  check(Math.abs(y0 * naiveRatio * naiveRatio - y2) > 4, 'E4 naive ratio counterexample');
  // S3
  close(rate(24), 30, 'S3 t=24 total rate');
  close((rate(24) - bg) / (y0 - bg), 1 / 16, 'S3 net fraction');
}

// 6. 例 5：静质量亏损与比结合能双口径互校 + 实验室系逆反应动量门槛
{
  const U_MEV = 931.5;
  const mp = 1.00728;
  const mn = 1.00866;
  const mD = 2.01355;
  const mT = 3.01550;
  const mHe = 4.00151;

  // 质量数与电荷数守恒
  assert.equal(2 + 3, 4 + 1, 'E5 mass number conservation');
  assert.equal(1 + 1, 2 + 0, 'E5 charge conservation');
  assertions += 2;

  // 口径一：静质量差
  const dm = (mD + mT) - (mHe + mn);
  const qMass = dm * U_MEV;
  close(dm, 0.01888, 'E5 mass defect u');
  close(qMass, 17.58672, 'E5 Q from mass defect');

  // 口径二：各核结合能与比结合能
  const bD = (mp + mn - mD) * U_MEV;
  const bT = (mp + 2 * mn - mT) * U_MEV;
  const bHe = (2 * mp + 2 * mn - mHe) * U_MEV;
  const bN = 0; // 自由中子结合能为 0
  close(bD, 2.226285, 'E5 B(2H)');
  close(bT, 8.47665, 'E5 B(3H)');
  close(bHe, 28.289655, 'E5 B(4He)');
  close(bD / 2, 1.1131425, 'E5 eps(2H)');
  close(bT / 3, 2.82555, 'E5 eps(3H)');
  close(bHe / 4, 7.07241375, 'E5 eps(4He)');

  const qBind = (bHe + bN) - (bD + bT);
  close(qBind, qMass, 'E5 dual-path Q exact agreement');

  // 逆反应门槛：质心系需 >= |Q|，实验室系（4He 静止，中子入射）由动量守恒得更高门槛
  const eLabThresh = ((mn + mHe) / mHe) * qMass;
  check(eLabThresh > qMass, 'E5 lab threshold strictly exceeds |Q|');
  close(eLabThresh, 22.020, 'E5 lab threshold ~22.02 MeV', 2e-4);
}

// 7. 例 6 与 S4：德布罗意波长与非相对论校验
{
  const h = 6.63e-34;
  const me = 9.11e-31;
  const e = 1.60e-19;
  const lambdaU = U => h / Math.sqrt(2 * me * e * U);
  const vU = U => Math.sqrt(2 * e * U / me);

  close(lambdaU(100), 1.227e-10, 'E6 electron wavelength at 100 V', 3e-3);
  close(vU(100) / 3.0e8, 0.0198, 'E6 electron v/c ~2%', 0.02);
  close(h / (5.0e-5 * 0.080), 1.6575e-28, 'E6 macroscopic ball wavelength');
  close(Math.log10(2.0e-10 / (h / (5.0e-5 * 0.080))), 18.08, 'E6 ~18 orders of magnitude', 0.01);
  close(lambdaU(25) / lambdaU(100), 2, 'S4 25V vs 100V wavelength ratio');
  close(lambdaU(400) / lambdaU(100), 0.5, 'E6 review 400V vs 100V ratio');
}

console.log(`P-17 独立复算通过 ${assertions} 条断言`);
