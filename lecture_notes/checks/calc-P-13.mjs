import assert from 'node:assert/strict';

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `expected ${expected}, got ${actual}`);
}

function cross([ax, ay, az], [bx, by, bz]) {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

function dot(left, right) {
  return left.reduce((sum, value, index) => sum + value * right[index], 0);
}

function midpointIntegral(f, from, to, steps = 1000) {
  const step = (to - from) / steps;
  let total = 0;
  for (let index = 0; index < steps; index += 1) total += f(from + (index + .5) * step) * step;
  return total;
}

function railCircuit({ field, gap, speed, rodResistance, load }) {
  const emf = dot(cross([speed, 0, 0], [0, 0, -field]), [0, gap, 0]);
  const current = load === Infinity ? 0 : emf / (rodResistance + load);
  const force = cross([0, current * gap, 0], [0, 0, -field])[0];
  const voltage = load === Infinity ? emf : current * load;
  near(-force * speed, (emf - voltage) * current + voltage * current);
  return { emf, current, force, voltage };
}

// Compute only from the actual area overlap. Use a symmetric difference away from corners.
function lineLoop({ width, travelLength, across, field, speed, resistance }) {
  const flux = t => {
    const front = speed * t;
    const back = front - travelLength;
    return -field * across * Math.max(0, Math.min(width, front) - Math.max(0, back));
  };
  const current = t => -(flux(t + 1e-5) - flux(t - 1e-5)) / (2e-5 * resistance);
  const split = [0, travelLength / speed, width / speed, (width + travelLength) / speed];
  const areas = split.slice(1).map((right, index) => [split[index], right]);
  const charges = areas.map(([left, right]) => midpointIntegral(current, left, right));
  const heats = areas.map(([left, right]) => midpointIntegral(t => current(t) ** 2 * resistance, left, right));
  const force = t => {
    const front = speed * t;
    const back = front - travelLength;
    const inField = x => x > 0 && x < width;
    const signedCuttingSides = Number(inField(front)) - Number(inField(back));
    return -field * current(t) * across * signedCuttingSides;
  };
  return { split, current, charges, heats, force };
}

// Integrate measured state variables together: time, rod position, velocity, charge, heat and force impulse.
function solveRail({ field, gap, resistance, mass, drive, initialSpeed, boundary, stopTime }) {
  const step = 0.0001;
  let state = [0, initialSpeed, 0, 0, 0];
  let time = 0;
  const derivative = ([, speed]) => {
    const current = cross([speed, 0, 0], [0, 0, -field])[1] * gap / resistance;
    const force = cross([0, current * gap, 0], [0, 0, -field])[0];
    return [speed, (drive + force) / mass, current, current * current * resistance, force];
  };
  const add = (base, change, factor) => base.map((value, index) => value + factor * change[index]);
  while (time < stopTime) {
    const used = Math.min(step, stopTime - time);
    const midpoint = add(state, derivative(state), used / 2);
    const next = add(state, derivative(midpoint), used);
    if (next[0] >= boundary) {
      const portion = (boundary - state[0]) / (next[0] - state[0]);
      const atBoundary = add(state, next.map((value, index) => value - state[index]), portion);
      return { time: time + portion * used, state: atBoundary, reached: true };
    }
    state = next;
    time += used;
  }
  return { time, state, reached: false };
}

near(dot([.3 * Math.sin(Math.PI / 3), 0, .3 * .5], [0, 0, .02]), .003);
assert.equal(Math.sign(-(.001 - (-.002))), -1);
near(-[1.5, 1.5].reduce((sum, value) => sum + value, 0), -3);
const seriesCurrent = .8 / (.5 + 1.5);
near(seriesCurrent, .4);
near((seriesCurrent ** 2 * 1.5) / (seriesCurrent ** 2 * .5), 3);
console.log('D1–D4：+0.003 Wb，顺时针，−3 V，0.40 A 与产热比 1:3');

const observations = [.3, .1, -.1, -.3, -.3, -.1].map(field => .005 * field);
const slopes = observations.slice(1).map((value, index) => (value - observations[index]) / .5);
[.0015, .0005, -.0005, -.0015, -.0015, -.0005].forEach((value, index) => near(observations[index], value));
assert.deepEqual(slopes.map(slope => -Math.sign(slope) || 0), [1, 1, 1, 0, -1]);
near(.5 - observations[1] / slopes[1], .75);
console.log('例 1：磁通跨零时刻 0.75 s，正向 / 零 / 反向');

const chain = t => Array.from({ length: 30 }, () => .004 * (.2 + .3 * t ** 2)).reduce((sum, flux) => sum + flux, 0);
const emf = t => -(chain(t + .00001) - chain(t - .00001)) / .00002;
near(midpointIntegral(emf, 0, 1), -.036, 1e-8);
near(emf(.25), -.018, 1e-8);
near(midpointIntegral(t => emf(t) / 3, 0, 1), -.012, 1e-8);
console.log('例 2：−0.036 V，−0.018 V，−0.012 C');

const input = { field: .75, gap: .4, speed: 2, rodResistance: .5 };
const open = railCircuit({ ...input, load: Infinity });
near(open.current, 0);
near(open.voltage, .6);
const closed = railCircuit({ ...input, load: 1.5 });
near(closed.voltage, .45);
near(closed.current, .3);
near(closed.force, -.09);
near(-closed.force * input.speed, .18);
console.log('例 3：开路 0.60 V；闭路 0.45 V、0.30 A、向左 0.090 N，两种功率账 0.18 W');

const ordinaryLoop = { width: .6, travelLength: .2, across: .3, field: .5, speed: .2, resistance: .3 };
const loop = lineLoop(ordinaryLoop);
[0, 1, 3, 4].forEach((value, index) => near(loop.split[index], value));
[.1, 0, -.1].forEach((value, index) => near(loop.current([.5, 2, 3.5][index]), value));
[.1, 0, -.1].forEach((value, index) => near(loop.charges[index], value));
near(loop.heats.reduce((sum, heat) => sum + heat, 0), .006);
near(loop.force(.5), -.015);
near(loop.force(3.5), -.015);
near(midpointIntegral(t => -loop.force(t) * .2, 0, 4), .006);
console.log('例 4：1、3、4 s；+0.10、0、−0.10 A；热与功均为 0.0060 J，净电荷 0');

const source = 6;
const coilR = 2;
const lampR = 6;
const inductance = .6;
const after = source / coilR;
near(source / lampR, 1);
near(after, 3);
near(-after * lampR, -18);
near(-after * lampR - after * coilR, -24);
near(lampR * after ** 2, 54);
const decay = t => after * Math.exp(-(coilR + lampR) * t / inductance);
near((decay(.00001) - decay(-.00001)) / .00002, -40, 1e-6);
near(midpointIntegral(t => (coilR + lampR) * decay(t) ** 2, 0, 2, 20000), 2.7, 1e-5);
assert.ok(decay(.001) < decay(0));
console.log('例 5：灯支路 +1 A → −3 A，电感初始压降 −24 V，储能转热 2.7 J');

const boundary = .15 * (Math.log(2) - .5);
const run = solveRail({ field: .5, gap: .4, resistance: .2, mass: .1, drive: .06, initialSpeed: 0, boundary, stopTime: 1 });
const [distance, exitSpeed, charge, heat, impulse] = run.state;
assert.ok(run.reached);
near(distance, boundary);
near(run.time, .5 * Math.log(2), 1e-6);
near(exitSpeed, .15, 1e-6);
near(charge, .02897207708, 1e-6);
near(heat, .00061332463, 1e-6);
near(.06 * distance - .1 * exitSpeed ** 2 / 2, heat, 1e-7);
near(.06 * run.time + impulse, .1 * exitSpeed, 1e-8);
const unbounded = solveRail({ field: .5, gap: .4, resistance: .2, mass: .1, drive: .06, initialSpeed: 0, boundary: Infinity, stopTime: 9 });
near(unbounded.state[1], .3, 1e-7);
console.log('例 6：平衡 0.30 m/s，离场 0.15 m/s、0.347 s，功热和冲量闭合');

const frontEmf = railCircuit({ field: .4, gap: .5, speed: 1.2, rodResistance: 0, load: 2 }).emf;
const backEmf = railCircuit({ field: .4, gap: .5, speed: .7, rodResistance: 0, load: 2 }).emf;
near((frontEmf - backEmf) / 2, .05);
near((frontEmf - frontEmf) / 2, 0);
const reversed = { field: .4, gap: .25, speed: 3, rodResistance: .2 };
near(railCircuit({ ...reversed, load: Infinity }).voltage, .30);
near(railCircuit({ ...reversed, load: .8 }).current, .30);
near(railCircuit({ ...reversed, load: .8 }).voltage, .24);
near(railCircuit({ ...reversed, speed: -3, load: .8 }).voltage, -.24);
const fastLoop = lineLoop({ ...ordinaryLoop, speed: .4, resistance: .6 });
[0, .5, 1.5, 2].forEach((value, index) => near(fastLoop.split[index], value));
[.1, 0, -.1].forEach((value, index) => near(fastLoop.current([.25, 1, 1.75][index]), value));
near(fastLoop.heats.reduce((sum, value) => sum + value, 0), .006);
const coast = { field: .5, gap: .4, resistance: .2, mass: .2, drive: 0, initialSpeed: .4 };
const coastShort = solveRail({ ...coast, boundary: .3, stopTime: 10 });
assert.ok(coastShort.reached);
near(coastShort.state[1], .1, 1e-6);
near(coastShort.state[3], .015, 1e-6);
assert.equal(solveRail({ ...coast, boundary: .4, stopTime: 15 }).reached, false);
assert.equal(solveRail({ ...coast, boundary: .5, stopTime: 15 }).reached, false);
const unboundedCoast = solveRail({ ...coast, boundary: Infinity, stopTime: 15 });
near(unboundedCoast.state[0], .4, 1e-6);
console.log('S1–S4：双杆差速、开闭与反向、线框缩时、无驱动边界与热量均通过');
