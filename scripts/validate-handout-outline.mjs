#!/usr/bin/env node
/**
 * 讲义主线总纲校验器。
 * 校验 docs/handout/outline.json 中所有卡号、仿真入口、外部来源是否真实存在，
 * 防止引用编造或拼写漂移；同时统计 282 张方法卡的覆盖情况。
 *
 * 用法：
 *   node scripts/validate-handout-outline.mjs           # 校验，出错退出码 1
 *   node scripts/validate-handout-outline.mjs --table   # 附带主线总表
 *   node scripts/validate-handout-outline.mjs --coverage # 附带未引用卡清单
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));

const argv = new Set(process.argv.slice(2));
const errors = [];
const warnings = [];

const outline = readJson('docs/handout/outline.json');
const sourceIndex = readJson(outline.sourceIndex);

/* ---------- 建立卡库索引 ---------- */
const cards = new Map(); // id -> { subject, bank }
const bankTotals = new Map();
for (const bank of outline.cardBanks) {
  const abs = resolve(root, bank.path);
  if (!existsSync(abs)) {
    warnings.push(`卡库缺失，已跳过：${bank.path}（应为 ${bank.count} 张）`);
    continue;
  }
  const raw = readJson(bank.path);
  const list = Array.isArray(raw) ? raw : Object.values(raw);
  bankTotals.set(bank.id, list.length);
  if (list.length !== bank.count) {
    errors.push(`卡库数量不符：${bank.path} 实际 ${list.length}，总纲声明 ${bank.count}`);
  }
  for (const card of list) {
    if (!card.id) {
      errors.push(`卡库 ${bank.id} 中存在无 id 的卡片`);
      continue;
    }
    if (cards.has(card.id)) {
      errors.push(`卡号重复定义：${card.id}（${cards.get(card.id).bank} 与 ${bank.id}）`);
    }
    cards.set(card.id, { subject: card.subject, bank: bank.id, title: card.title });
  }
}

const sourceIds = new Set((sourceIndex.publicSources || []).map((s) => s.id));
const simKeys = new Set(Object.keys(sourceIndex.simulationLinks || {}));
const layerKeys = Object.keys(outline.layerDefinitions || {});

if (layerKeys.join(',') !== 'L0,L1,L2,L3') {
  errors.push(`层定义应为 L0,L1,L2,L3，实际为 ${layerKeys.join(',')}`);
}

/* ---------- 逐条主线校验 ---------- */
const trackIds = new Set();
const usedCards = new Set();
const usedGlobal = [];

const checkCard = (id, ctx, subject, seen) => {
  if (!id) {
    errors.push(`${ctx} 出现空卡号`);
    return;
  }
  if (seen.has(id)) errors.push(`${ctx} 同层重复引用 ${id}`);
  seen.add(id);
  const meta = cards.get(id);
  if (!meta) {
    errors.push(`${ctx} 卡号不存在：${id}`);
    return;
  }
  if (meta.subject && meta.subject !== subject) {
    errors.push(`${ctx} 学科不符：${id} 属 ${meta.subject}，主线为 ${subject}`);
  }
  usedCards.add(id);
};

for (const track of outline.tracks || []) {
  const ctxBase = track.id || '(无 id 的主线)';
  if (!track.id) errors.push('存在缺少 id 的主线');
  if (trackIds.has(track.id)) errors.push(`主线 id 重复：${track.id}`);
  trackIds.add(track.id);
  if (!track.title) errors.push(`${ctxBase} 缺少标题`);
  if (!['math', 'physics'].includes(track.subject)) errors.push(`${ctxBase} subject 非法：${track.subject}`);
  if (![1, 2, 3].includes(track.batch)) errors.push(`${ctxBase} batch 应为 1/2/3，实际 ${track.batch}`);

  for (const layer of layerKeys) {
    const node = (track.layers || {})[layer];
    const ctx = `${ctxBase}/${layer}`;
    if (!node) {
      errors.push(`${ctx} 缺失`);
      continue;
    }
    if (!node.goal || String(node.goal).trim().length < 12) {
      errors.push(`${ctx} 目标过短或缺失，需写成可检验的一句话`);
    }
    if (!Array.isArray(node.cards) || node.cards.length === 0) {
      errors.push(`${ctx} 未引用任何方法卡`);
      continue;
    }
    const seen = new Set();
    for (const id of node.cards) checkCard(id, ctx, track.subject, seen);
  }

  for (const lab of track.labs || []) checkCard(lab, `${ctxBase}/实验`, track.subject, new Set());
  for (const sim of track.sims || []) {
    if (!simKeys.has(sim)) errors.push(`${ctxBase} 仿真入口不存在：${sim}（可选：${[...simKeys].join('、')}）`);
  }
  for (const ext of track.external || []) {
    if (!sourceIds.has(ext.id)) errors.push(`${ctxBase} 外部来源不存在：${ext.id}`);
    if (!ext.loc) errors.push(`${ctxBase} 外部来源 ${ext.id} 缺少定位`);
  }
  for (const pre of track.prereq || []) {
    if (!trackIds_all().includes(pre)) errors.push(`${ctxBase} 先修主线不存在：${pre}`);
  }
  usedGlobal.push({ ...track, cardCount: countCards(track) });
}

function trackIds_all() {
  return (outline.tracks || []).map((t) => t.id);
}
function countCards(track) {
  const set = new Set();
  for (const layer of layerKeys) for (const id of (track.layers?.[layer]?.cards || [])) set.add(id);
  for (const id of track.labs || []) set.add(id);
  return set.size;
}

const preOrder = trackIds_all();
for (const track of outline.tracks || []) {
  for (const pre of track.prereq || []) {
    const pi = preOrder.indexOf(pre);
    const ti = preOrder.indexOf(track.id);
    if (pi > ti) warnings.push(`${track.id} 的先修 ${pre} 排在其后，阅读顺序可能倒置`);
  }
}

/* ---------- 输出 ---------- */
const totalCards = cards.size;
const coverPct = totalCards ? ((usedCards.size / totalCards) * 100).toFixed(1) : '0.0';

if (argv.has('--table')) {
  console.log('\n主线总表');
  console.log('编号  | 批次 | 学科 | 卡数 | 标题');
  console.log('------|------|------|------|------');
  for (const t of usedGlobal) {
    console.log(`${t.id.padEnd(5)} | ${String(t.batch).padEnd(4)} | ${t.subject === 'math' ? '数学' : '物理'} | ${String(t.cardCount).padStart(4)} | ${t.title}`);
  }
}

if (argv.has('--coverage')) {
  const unused = [...cards.keys()].filter((id) => !usedCards.has(id)).sort();
  console.log(`\n未被主线引用的卡（${unused.length} 张）：`);
  for (const id of unused) console.log(`  ${id}  ${cards.get(id).title || ''}`);
}

console.log('');
console.log(`主线 ${outline.tracks.length} 条 | 批次1 ${usedGlobal.filter((t) => t.batch === 1).length} 条`);
console.log(`卡库 ${bankTotals.size} 个 / ${totalCards} 张 | 已引用 ${usedCards.size} 张（${coverPct}%）`);
for (const [id, n] of bankTotals) console.log(`  ${id.padEnd(18)} ${n}`);

if (warnings.length) {
  console.log(`\n提示 ${warnings.length} 条：`);
  for (const w of warnings) console.log(`  ! ${w}`);
}
if (errors.length) {
  console.log(`\n错误 ${errors.length} 条：`);
  for (const e of errors) console.log(`  x ${e}`);
  process.exit(1);
}
console.log('\n校验通过。');
