import assert from 'node:assert/strict';

const close = (actual, expected, message) => {
  assert.ok(Math.abs(actual - expected) < 1e-9, message ?? [actual, expected].join(' ≠ '));
};
const momentum = (masses, speeds) => masses.reduce((sum, mass, i) => sum + mass * speeds[i], 0);
const energy = (masses, speeds) => masses.reduce((sum, mass, i) => sum + 0.5 * mass * speeds[i] ** 2, 0);
const groups = [];

function check(name, verify) {
  verify();
  groups.push(name);
  console.log('✓ ' + name);
}

check('D1–D4｜动量反向、单力冲量、分量与等动量', () => {
  close(0.25 * (-2 - 4), -1.5);
  const impulses = [3, -3].map(force => 0.10 * force);
  close(impulses[0], 0.30);
  close(impulses[1], -0.30);
  close(impulses[0] + impulses[1], 0);
  const [start, external] = [[2, -1], [0, 2]];
  assert.deepEqual(start.map((p, i) => p + external[i]), [2, 1]);
  close(energy([2], [4 / 2]), 4);
  close(energy([4], [4 / 4]), 2);
});

check('例 1｜逐段积分加速度与缓冲反算', () => {
  const points = [[0, 0], [0.2, 4], [0.4, 0], [0.6, -2], [0.8, 0]];
  const segmentImpulses = points.slice(1).map(([end, force], i) => {
    const [start, initialForce] = points[i];
    return (end - start) * (force + initialForce) / 2;
  });
  for (const [i, expected] of [0.4, 0.4, -0.2, -0.2].entries()) {
    close(segmentImpulses[i], expected);
  }
  const finalSpeed = segmentImpulses.reduce((speed, impulse) => speed + impulse / 0.5, -0.4);
  close(finalSpeed, 0.4);
  close(-2 * 0.10 / 0.5, -finalSpeed);
  close(-0.80 * 0.25 / 0.5, -finalSpeed);
});

check('例 2｜从单体内外冲量重建末速度', () => {
  const initialA = [4, 0];
  const finalA = [0, 1];
  const internalOnB = initialA.map((component, i) => component - finalA[i]);
  const externalOnB = [0, 3];
  const finalB = internalOnB.map((impulse, i) => (impulse + externalOnB[i]) / 2);
  assert.deepEqual(finalB, [2, 1]);
  assert.deepEqual(finalA.map((component, i) => component + 2 * finalB[i]), [4, 3]);
  assert.equal((internalOnB[1] + 1) / 2, 0);
});

check('例 3 (1)｜质心系反射、候选与恢复系数端点', () => {
  const masses = [2, 1];
  const initial = [3, -3];
  const center = momentum(masses, initial) / 3;

  for (const [e, expected, loss] of [
    [0, [1, 1], 12],
    [0.5, [0, 3], 9],
    [1, [-1, 5], 0],
  ]) {
    const speeds = initial.map(speed => center - e * (speed - center));
    assert.deepEqual(speeds, expected);
    close(momentum(masses, speeds), 3);
    close((speeds[1] - speeds[0]) / 6, e);
    close(energy(masses, initial) - energy(masses, speeds), loss);
  }

  const [stillApproaching, energyGain] = [[2, -1], [-1.4, 5.8]];
  close(momentum(masses, stillApproaching), 3);
  assert.ok(stillApproaching[1] < stillApproaching[0]);
  close(energy(masses, stillApproaching), 4.5);
  close(momentum(masses, energyGain), 3);
  close(energy(masses, energyGain) - energy(masses, initial), 5.28);
  close((energyGain[1] - energyGain[0]) / 6, 1.2);
});

check('例 3 (2)｜刷套的相对运动与临界长度', () => {
  const initial = [3, -3];
  const acceleration = [-3 / 2, 3];
  const relativeDisplacement = t => (initial[0] - initial[1]) * t
    + 0.5 * (acceleration[0] - acceleration[1]) * t ** 2;
  const relativeSpeed = t => 6 - 4.5 * t;
  const atExit = 2 / 3;
  close(relativeDisplacement(atExit), 3);
  close(relativeSpeed(atExit), 3);
  assert.deepEqual(initial.map((speed, i) => speed + acceleration[i] * atExit), [2, -1]);
  const atStop = 6 / 4.5;
  close(relativeDisplacement(atStop), 4);
  close(relativeSpeed(atStop), 0);
  assert.ok(relativeDisplacement(atStop) < 4.01);
  close(energy([2, 1], initial) - energy([2, 1], [2, -1]), 9);
});

check('例 4 (1)｜光电门用时间比交叉核对', () => {
  const width = 0.020;
  const first = width / 0.010;
  const predicted = 0.4 * first;
  const observed = width / 0.0252;
  close(first, 2);
  close(predicted, 0.8);
  close(observed, 50 / 63);
  close(width / predicted, 0.025);
  const residual = Math.abs(1 - 0.025 / 0.0252);
  close(residual, 1 / 126);
  assert.ok(residual < 0.010 && residual > 0.007);
});

check('例 4 (2)｜从独立落点换算守恒残差', () => {
  const masses = [0.2, 0.1];
  const initialRanges = [0.60, 0];
  const observedRanges = [0.20, 0.78];
  const before = momentum(masses, initialRanges);
  const after = momentum(masses, observedRanges);
  close(before, 0.120);
  close(after, 0.118);
  close((before - after) / before, 1 / 60);
  assert.ok((before - after) / before < 0.02);
  const predictedB = (initialRanges[0] - observedRanges[0]) * (masses[0] / masses[1]);
  close(predictedB, 0.80);
  close((predictedB - observedRanges[1]) * masses[1], before - after);
  // 相同飞行时间时，动能可按距离代理量 KT² 比较。
  const kineticBefore = energy(masses, initialRanges);
  const kineticAfter = energy(masses, observedRanges);
  close(kineticBefore, 0.03600);
  close(kineticAfter, 0.03442);
  assert.ok(kineticAfter < kineticBefore);
  assert.ok(observedRanges[1] > observedRanges[0]);
});

check('例 5｜质心系反冲、能量转化、稳态水流', () => {
  const masses = [60, 5];
  const relative = -5.2;
  const inCenter = [-relative * 5 / 65, relative * 60 / 65];
  const inLab = inCenter.map(speed => speed + 0.4);
  close(inCenter[0], 0.4);
  close(inCenter[1], -4.8);
  close(momentum(masses, inCenter), 0);
  close(inLab[0], 0.8);
  close(inLab[1], -4.4);
  close(inLab[1] - inLab[0], relative);
  close(momentum(masses, inLab), 26);
  close(energy(masses, [0.4, 0.4]), 5.2);
  close(energy(masses, inLab), 67.6);
  close(energy(masses, inCenter), 62.4);
  // [1 kg, 3 kg] 在质心系的速度为 [−3, +1]；反向那部分的速率才是同向阈值。
  const backwardSpeed = 3;
  const forwardSpeed = 1;
  close(momentum([1, 3], [-backwardSpeed, forwardSpeed]), 0);
  for (const [centerSpeed, expected] of [[2, [-1, 3]], [3, [0, 4]], [4, [1, 5]]]) {
    assert.deepEqual([centerSpeed - backwardSpeed, centerSpeed + forwardSpeed], expected);
  }
  // 任取 2 s 的稳态通流窗口，跟踪其中 1 kg 水的水平动量变化。
  close((0.5 * 2 * (0 - 2)) / 2, -1);
  close(-(0.5 * 2 * (0 - 2)) / 2, 1);
});

check('例 6｜碰撞损失、两种曲轨、自由压簧', () => {
  const before = [2, 4];
  const initial = [6, 0];
  const mass = 6;
  const start = momentum(before, initial) / mass;
  close(start, 2);
  close(energy(before, initial) - energy([mass], [start]), 24);
  const fixedHeight = start ** 2 / (2 * 10);
  close(fixedHeight, 0.20);
  close(mass * (0 - start), -12);

  const platform = 6;
  const centerSpeed = momentum([mass, platform], [start, 0]) / (mass + platform);
  const centerKinetic = energy([mass, platform], [centerSpeed, centerSpeed]);
  close(centerSpeed, 1);
  close(centerKinetic, 6);
  const relativeEnergy = energy([mass], [start]) - centerKinetic;
  const movingHeight = relativeEnergy / (mass * 10);
  close(movingHeight, 0.10);
  const guaranteedUphillHeight = 0.30;
  assert.ok(0 < movingHeight && movingHeight < fixedHeight && fixedHeight < guaranteedUphillHeight);

  // 自由弹簧可按约化质量乘相对速率算形变极值。
  const reducedMass = mass * platform / (mass + platform);
  const compression = start * Math.sqrt(reducedMass / 300);
  close(compression, 0.20);
  close(0.5 * 300 * compression ** 2, relativeEnergy);
  assert.ok(movingHeight < fixedHeight);
});

check('S1–S4｜反弹平均力、等质量正碰、实验阈值、固定压簧', () => {
  const normal = 0.20 * ((1 - (-4)) / 0.050 + 10);
  close(normal, 22);
  close((normal - 0.20 * 10) * 0.05, 1);

  const masses = [1, 1];
  assert.equal(momentum(masses, [3, 0]), momentum(masses, [0, 3]));
  assert.equal(energy(masses, [3, 0]), energy(masses, [0, 3]));
  assert.ok(0 - 3 < 0 && 3 - 0 > 0);

  const initial = momentum([0.3, 0.3], [1.20, 0]);
  const final = momentum([0.3, 0.3], [0.20, 0.95]);
  close(initial, 0.360);
  close(final, 0.345);
  close((initial - final) / initial, 1 / 24);
  assert.ok((initial - final) / initial > 0.03);

  const springEntrySpeed = momentum([1, 2], [6, 0]) / 3;
  close(springEntrySpeed, 2);
  const angularFrequency = Math.sqrt(150 / 3);
  const springAmplitude = springEntrySpeed / angularFrequency;
  close(springAmplitude, Math.sqrt(2) / 5);
  close(0.5 * 150 * springAmplitude ** 2, 6);
  close(3 * (0 - springEntrySpeed), -6);
});

console.log(groups.length + ' 组独立复算通过（D1–D4，例 1–6，S1–S4）');
