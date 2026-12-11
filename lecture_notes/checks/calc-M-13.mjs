import assert from 'node:assert/strict';

function arrangements(items, length = items.length) {
  if (length === 0) return [[]];
  return items.flatMap((item, index) => {
    const remaining = items.filter((_, pos) => pos !== index);
    return arrangements(remaining, length - 1).map(rest => [item, ...rest]);
  });
}

function integerWords(from, until, digits) {
  const result = [];
  for (let value = from; value < until; value += 1) {
    const word = [...String(value)];
    if (new Set(word).size === word.length && word.every(digit => digits.includes(digit))) {
      result.push(value);
    }
  }
  return result;
}

function assignments(groups, objectCount) {
  if (objectCount === 0) return [[]];
  return assignments(groups, objectCount - 1)
    .flatMap(previous => Array.from({ length: groups }, (_, index) => [...previous, index]));
}

function groupingCounts(capacities) {
  const objectCount = capacities.reduce((total, capacity) => total + capacity, 0);
  const unlabeled = new Set();
  let labeled = 0;
  for (const assignment of assignments(capacities.length, objectCount)) {
    const groups = capacities.map(() => []);
    assignment.forEach((group, object) => groups[group].push(object));
    if (!groups.every((group, slot) => group.length === capacities[slot])) continue;
    labeled += 1;
    unlabeled.add(groups.map(group => group.join(',')).sort().join('|'));
  }
  return { unlabeled: unlabeled.size, labeled };
}

function positiveTriples(total, firstUpper = total) {
  const triples = [];
  for (let first = 1; first <= firstUpper; first += 1) {
    for (let second = 1; second < total; second += 1) {
      const third = total - first - second;
      if (third > 0) triples.push([first, second, third]);
    }
  }
  return triples;
}

// Expand by distributing one factor at a time. Map keys can include negative powers.
function expand(factor, count) {
  let current = new Map([[0, 1]]);
  for (let step = 0; step < count; step += 1) {
    const next = new Map();
    for (const [leftExponent, leftCoefficient] of current) {
      for (const [rightExponent, rightCoefficient] of factor) {
        const exponent = leftExponent + rightExponent;
        const coefficient = leftCoefficient * rightCoefficient;
        next.set(exponent, (next.get(exponent) ?? 0) + coefficient);
      }
    }
    current = next;
  }
  return [...current].sort(([left], [right]) => left - right);
}

function paritySums(terms) {
  return terms.reduce(([even, odd], [exponent, coefficient]) => (
    exponent % 2 === 0 ? [even + coefficient, odd] : [even, odd + coefficient]
  ), [0, 0]);
}

function peak(terms, magnitude = false) {
  const values = terms.map(([, coefficient]) => magnitude ? Math.abs(coefficient) : coefficient);
  const value = Math.max(...values);
  const exponents = terms.filter((_, index) => values[index] === value).map(([exponent]) => exponent);
  return { value, exponents };
}

function distance(word, first, second) {
  return Math.abs(word.indexOf(first) - word.indexOf(second));
}

// D1–D4
const hooks = arrangements(['A', 'B', 'C'], 2);
assert.equal(new Set(hooks.map(word => word.slice().sort().join(''))).size, 3);
assert.equal(hooks.length, 6);
const cabinets = [['A1', 'A2'], ['B1', 'B2', 'B3']];
const cabinetPairs = cabinets[0].flatMap(left => cabinets[1].map(right => [left, right]));
assert.equal(new Set(cabinets.flat()).size, 5);
assert.equal(cabinetPairs.length, 6);
assert.deepEqual(integerWords(10, 100, '027').filter(value => value % 2 === 0), [20, 70, 72]);
assert.deepEqual(expand([[0, 2], [1, -1]], 3)[1], [1, -12]);
assert.deepEqual(expand([[0, 1], [1, 1]], 3)[1], [1, 3]);
console.log('D1–D4：3 / 6；5 / 6；20、70、72；−12x，二项式系数 3');

// 例 1：用完整的有序结果枚举，再以无序集合去重。
const showings = arrangements(['A1', 'A2', 'A3', 'V1', 'V2', 'V3', 'V4'], 2)
  .filter(word => word.some(program => program.startsWith('A')));
const sets = new Set(showings.map(word => word.slice().sort().join(',')));
assert.equal(showings.length, 30);
assert.equal(sets.size, 15);
assert.equal([...sets].filter(set => set.split(',').every(program => program.startsWith('A'))).length, 3);
console.log('例 1：节目单 15，排映 30');

// 例 2：遍历四位整数，按末位记录合法结果。
const words = integerWords(1000, 10000, '02358');
const endingCounts = [0, 2, 8].map(ending => words.filter(word => word % 10 === ending).length);
assert.deepEqual(endingCounts, [24, 18, 18]);
assert.equal(words.filter(word => word % 2 === 0).length, 60);
assert.equal(words.filter(word => word % 2 === 1).length, 36);
assert.equal(words.length, 96);
console.log('例 2：末位分支 24 + 18 + 18 = 60，补集 36');

// 例 3：枚举全排列并直接检查相邻及禁位。
const exhibits = arrangements([...('ABCDEF')]);
const adjacent = exhibits.filter(word => distance(word, 'A', 'B') === 1);
const separated = exhibits.filter(word => (
  distance(word, 'A', 'B') > 1 && distance(word, 'A', 'C') > 1 && distance(word, 'B', 'C') > 1
));
assert.equal(exhibits.length, 720);
assert.equal(adjacent.length, 240);
assert.equal(exhibits.filter(word => distance(word, 'A', 'B') > 1).length, 480);
assert.equal(separated.length, 144);
assert.equal(separated.filter(word => word.indexOf('A') < word.indexOf('B') && word.indexOf('B') < word.indexOf('C')).length, 24);
assert.ok(separated.some(word => word.join('') === 'BDAECF' && word[0] !== 'A'));
assert.ok(separated.some(word => word.join('') === 'ADBECF' && word[0] === 'A'));
console.log('例 3：240、144、24；补集及禁位反例一致');

// 例 4：给每个志愿者枚举台位；对无标签结果使用排序确定代表。
assert.deepEqual(groupingCounts([2, 2, 2]), { unlabeled: 15, labeled: 90 });
assert.equal(positiveTriples(8).length, 21);
console.log('例 4：无标签 15，有标签 90，贴纸 21');

// 例 5：直接卷积正负整数指数；缺项由映射中没有对应键确定。
const laurent = new Map(expand([[2, 2], [-1, -3]], 6));
assert.deepEqual([...laurent.keys()], [-6, -3, 0, 3, 6, 9, 12]);
assert.equal(laurent.get(0), 4860);
assert.equal(laurent.get(3), -4320);
assert.equal(laurent.get(-6), 729);
assert.equal(laurent.get(12), 64);
assert.equal(laurent.has(1), false);
assert.equal(laurent.has(-9), false);
console.log('例 5：常数 4860，三次系数 −4320，一次与 −9 次缺项');

// 例 6：完整卷积后依次数分组，逐项寻找峰顶并保留并列索引。
const positive = expand([[0, 4], [1, 2]], 5);
const signed = expand([[0, 4], [1, -2]], 5);
const binomial = expand([[0, 1], [1, 1]], 5);
assert.deepEqual(positive.map(([, coefficient]) => coefficient), [1024, 2560, 2560, 1280, 320, 32]);
assert.deepEqual(paritySums(positive), [3904, 3872]);
assert.equal(positive.reduce((sum, [, coefficient]) => sum + coefficient, 0), 7776);
assert.deepEqual(peak(positive), { value: 2560, exponents: [1, 2] });
assert.deepEqual(peak(signed), { value: 2560, exponents: [2] });
assert.deepEqual(peak(signed, true), { value: 2560, exponents: [1, 2] });
assert.deepEqual(peak(binomial), { value: 10, exponents: [2, 3] });
console.log('例 6：总和 7776，偶和 3904，奇和 3872；并列与符号核对');

// S1–S4
assert.equal(integerWords(1000, 10000, '0146').filter(value => value % 2 === 0).length, 14);
const cards = arrangements([...('ABCDE')]);
assert.equal(cards.filter(word => distance(word, 'A', 'B') === 1 && word.indexOf('C') < word.indexOf('D')).length, 24);
assert.equal(cards.filter(word => word.every((card, index) => index === 0 || card === 'E' || word[index - 1] === 'E')).length, 0);
assert.deepEqual(groupingCounts([2, 2, 1]), { unlabeled: 15, labeled: 30 });
assert.equal(positiveTriples(7, 2).length, 9);
const fourth = expand([[0, 2], [1, -1]], 4);
assert.deepEqual(paritySums(fourth), [41, -40]);
assert.deepEqual(peak(fourth), { value: 24, exponents: [2] });
assert.deepEqual(peak(fourth, true), { value: 32, exponents: [1] });
assert.deepEqual(peak(expand([[0, 1], [1, 1]], 4)), { value: 6, exponents: [2] });
console.log('S1–S4：14；24 / 0；15 / 30 / 9；41 / −40，峰值 24 / 32 / 6');
