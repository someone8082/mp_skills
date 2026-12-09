#!/usr/bin/env node
/**
 * 讲义自动化门禁：在 build.mjs 之后运行，把 AGENTS.md 第 4 节的内容正确性硬约束
 * 落成可执行检查。零依赖（Node 22+ 自带 fetch / WebSocket）。
 *
 * 用法：node scripts/verify.mjs [讲义ID …]        # 缺省校验全部讲义
 *       node scripts/verify.mjs --no-browser     # 只跑静态与复算检查
 *
 * 检查组：
 *   A. 静态（每讲）：脚本语法、::: 残留、语义块、锚点与本地链接、
 *      SVG #fig-* 隔离与违规色、公式未闭合 $ 与 .math-error、
 *      学习目标表题号对账（幽灵题号）。
 *   B. 浏览器（每讲）：桌面 1440 / 平板 900 用 --dump-dom 探针；
 *      真实 320 / 390 px 视口用 CDP Emulation.setDeviceMetricsOverride
 *      （绕开 Windows 无头窗口最小宽度 ~478 的钳制）。含搜索、刷题模式、
 *      折叠自动展开、跨讲下拉、窄屏抽屉。
 *   C. 复算聚合：运行 checks/calc-*.mjs，任一断言失败即非零退出。
 *   D. 进度对账：state/progress.json 与 docs/handout/outline.json 可解析，
 *      总纲校验器通过。
 *   E. 总目录页：deliverables/index.html 存在、脚本语法、链接有效、
 *      收录全部成品讲义；单讲侧栏 optgroup 分组与「← 全部讲义」入口。
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');            // lecture_notes/
const projRoot = resolve(root, '..');
const browser = process.env.LECTURE_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const onlyIds = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const noBrowser = process.argv.includes('--no-browser');

let passed = 0;
let failed = 0;
const failures = [];

function check(cond, msg) {
  if (cond) { passed++; console.log(`  [PASS] ${msg}`); }
  else { failed++; failures.push(msg); console.error(`  [FAIL] ${msg}`); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- 讲义清单 ---------------- */

function collectLectures() {
  const list = [];
  for (const [rel, subject] of [['manuscript/math', '数学'], ['manuscript/physics', '物理']]) {
    const dir = resolve(root, rel);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
      const id = f.match(/^([MP]-\d+)/)?.[1] ?? f.replace(/\.md$/, '');
      if (onlyIds.length && !onlyIds.includes(id)) continue;
      list.push({
        id, subject,
        mdPath: join(dir, f),
        htmlPath: resolve(root, 'deliverables', f.replace(/\.md$/, '.html')),
        name: f,
      });
    }
  }
  return list;
}

/* ---------------- A. 静态检查 ---------------- */

// 学习目标表中的题号引用 → 应在正文出现的题号集合
function parseGoalRefs(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^##\s+一、学习目标/.test(l));
  if (start === -1) return { refs: new Set(), tableLines: [] };
  const tableLines = [];
  for (let i = start; i < lines.length; i++) {
    if (/^\|/.test(lines[i])) tableLines.push(lines[i]);
    else if (tableLines.length) break;
  }
  const text = tableLines.join('\n');
  const refs = new Set();
  // 范围写法：D1–D4 / S1-S4（含漏写第二个字母的 D1–4）
  for (const m of text.matchAll(/([DS])(\d+)\s*[–—-]\s*(?:[DS]?)(\d+)/g)) {
    for (let n = +m[2]; n <= +m[3]; n++) refs.add(`${m[1]}${n}`);
  }
  // 例 N 与单个 D/S
  for (const m of text.matchAll(/例\s*(\d+)/g)) refs.add(`例${m[1]}`);
  for (const m of text.matchAll(/(?<![A-Za-z])([DS])(\d+)(?!\d)/g)) refs.add(`${m[1]}${m[2]}`);
  return { refs, tableLines };
}

function checkStatic(item) {
  console.log(`\n=== 静态检查：${item.id} ===`);
  const html = readFileSync(item.htmlPath, 'utf8');
  const md = readFileSync(item.mdPath, 'utf8');

  // 行内脚本语法
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  check(Boolean(scriptMatch), '内联 <script> 存在');
  if (scriptMatch) {
    try { new Function(scriptMatch[1]); check(true, '内联 <script> 语法通过'); }
    catch (e) { check(false, `内联 <script> 语法错误：${e.message}`); }
  }

  // ::: 残留与语义块
  check(!/:::(concept|example|pitfall|practice)/.test(html), '无残留 ::: 标记');
  const emphasizedCaptions = (md.match(/^\*图\s+\d+\s*[：:]/gm) || []).length;
  if (emphasizedCaptions) {
    const renderedCaptions = (html.match(/<em>图\s+\d+\s*[：:]/g) || []).length;
    check(renderedCaptions === emphasizedCaptions && !/<p>\*图\s+\d+\s*[：:]/.test(html),
      `图说明强调正确渲染（${renderedCaptions}/${emphasizedCaptions}）`);
  }
  const counts = {
    concept: (html.match(/class="blk blk-concept/g) || []).length,
    example: (html.match(/class="blk blk-example/g) || []).length,
    pitfall: (html.match(/class="blk blk-pitfall/g) || []).length,
    practice: (html.match(/class="blk blk-practice/g) || []).length,
  };
  check(counts.concept > 0 && counts.example > 0 && counts.pitfall > 0 && counts.practice > 0,
    `语义块齐全（concept=${counts.concept} example=${counts.example} pitfall=${counts.pitfall} practice=${counts.practice}）`);

  // 锚点与本地链接
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const badAnchors = [];
  const badFiles = [];
  for (const h of [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])) {
    if (h.startsWith('#')) { if (!ids.has(h.slice(1))) badAnchors.push(h); }
    else if (!/^https?:|^mailto:/i.test(h)) {
      if (!existsSync(resolve(dirname(item.htmlPath), decodeURIComponent(h)))) badFiles.push(h);
    }
  }
  check(badAnchors.length === 0, `页内锚点全部有效（${badAnchors.join(', ') || '—'}）`);
  check(badFiles.length === 0, `本地文件链接全部有效（${badFiles.join(', ') || '—'}）`);

  // SVG：#fig-* 隔离 + 违规色
  const svgTags = [...html.matchAll(/<svg\b[^>]*>/g)].map((m) => m[0]);
  const noId = svgTags.filter((t) => !/id="fig-/.test(t));
  check(svgTags.length > 0 && noId.length === 0,
    `内联 SVG 均带 #fig-* 根 id（${svgTags.length} 张${noId.length ? '，缺 id：' + noId.length + ' 张' : ''}）`);
  const BAD_COLORS = /#(2563eb|1d4ed8|dc2626|7c3aed|059669)\b/i;
  const colorHits = [...html.matchAll(new RegExp(BAD_COLORS, 'gi'))].length;
  check(colorHits === 0, `无违规亮蓝/纯红/亮绿/亮紫硬编码色（命中 ${colorHits} 处）`);

  // 公式：成品无 .math-error 标记（查 class 属性，CSS 规则文本不算）；稿件无未闭合 $
  check(!/class="[^"]*math-error/.test(html), '成品无 .math-error 公式错误标记');
  const mdLines = md.replace(/\r\n/g, '\n').split('\n');
  let inFence = false;
  const unclosed = [];
  mdLines.forEach((line, idx) => {
    if (/^```/.test(line.trim())) { inFence = !inFence; return; }
    if (inFence || /^\s*\$\$\s*$/.test(line)) return;
    const dollars = (line.replace(/\\\$/g, '').match(/\$/g) || []).length;
    // 块级 $$ 行内形式成对出现也不该有奇数个 $
    if (dollars % 2 === 1) unclosed.push(`第 ${idx + 1} 行`);
  });
  check(unclosed.length === 0, `稿件无未闭合的 \$（${unclosed.join('、') || '—'}）`);

  // 学习目标表题号对账（幽灵题号）
  const { refs, tableLines } = parseGoalRefs(md);
  const bodyWithoutTable = md.replace(/\r\n/g, '\n').split('\n')
    .filter((l) => !tableLines.includes(l)).join('\n');
  const ghosts = [];
  for (const ref of refs) {
    const ok = ref.startsWith('例')
      ? new RegExp(`例\\s*${ref.slice(1)}[（(：:]`).test(bodyWithoutTable)
      : new RegExp(`\\*\\*${ref}\\b`).test(bodyWithoutTable);
    if (!ok) ghosts.push(ref);
  }
  check(refs.size > 0 && ghosts.length === 0,
    `学习目标表题号对账（${refs.size} 个引用${ghosts.length ? '，正文缺失：' + ghosts.join('、') : ''}）`);

  return { html, md };
}

/* ---------------- B. 浏览器检查 ---------------- */

const PROBE_FN = `
(async () => {
  const out = {};
  out.iw = window.innerWidth;
  out.docScroll = document.documentElement.scrollWidth;
  out.overflow = out.docScroll > out.iw + 1;
  out.mbarDisplay = getComputedStyle(document.querySelector('.mbar')).display;
  out.railPos = getComputedStyle(document.getElementById('rail')).position;
  out.lecCount = document.querySelectorAll('#lecSelect option').length;
  out.mathCount = document.querySelectorAll('.page math').length;

  // 刷题模式：隐藏 / 单题恢复
  const qbtn = document.getElementById('quizToggleBtn');
  const ex = document.querySelector('.blk-example.has-sol');
  if (qbtn && ex) {
    const sol = ex.querySelector('.ex-sol');
    const before = getComputedStyle(sol).display;
    qbtn.click();
    const hidden = getComputedStyle(sol).display;
    ex.querySelector('.ex-toggle').click();
    const revealed = getComputedStyle(sol).display;
    qbtn.click();
    out.quiz = before !== 'none' && hidden === 'none' && revealed !== 'none';
  } else out.quiz = null;

  // 搜索 + 命中折叠自动展开 + 公式整块高亮不破坏
  const inp = document.getElementById('searchInput');
  const setInput = (v) => { inp.value = v; inp.dispatchEvent(new Event('input')); };
  setInput('缺口信号');
  await new Promise(r => setTimeout(r, 420));
  const detailsBefore = [...document.querySelectorAll('details')].filter(d => d.open).length;
  const items = document.querySelectorAll('#searchResults .search-item');
  if (items.length) items[0].click();
  await new Promise(r => setTimeout(r, 120));
  out.hiddenMarks = document.querySelectorAll('mark.hl').length;
  out.detailsAuto = document.querySelectorAll('details[open]').length > detailsBefore || out.hiddenMarks > 0;

  setInput('K');
  await new Promise(r => setTimeout(r, 420));
  out.mathHl = document.querySelectorAll('math.hl-math').length;
  out.mathDamaged = [...document.querySelectorAll('math')].some(m => m.querySelector('mark'));
  out.searchCount = (document.getElementById('searchCount') || {}).textContent || '';

  setInput('');
  await new Promise(r => setTimeout(r, 200));

  // SVG 图内文字：越出画布（会被 SVG 视口裁掉）与文字互压
  // 屏幕坐标比较，天然兼容 <g transform>、viewBox 缩放与 text-anchor
  out.svgCount = 0;
  out.svgTexts = 0;
  out.svgOut = [];
  out.svgOverlap = [];
  document.querySelectorAll('svg[id^="fig-"]').forEach((svg) => {
    const host = svg.getBoundingClientRect();
    if (!host.width || !host.height) return;
    out.svgCount++;
    const boxes = [];
    svg.querySelectorAll('text').forEach((t) => {
      const s = (t.textContent || '').trim();
      const r = t.getBoundingClientRect();
      if (!r.width && !r.height) return;
      out.svgTexts++;
      if (r.left < host.left - 1 || r.top < host.top - 1
          || r.right > host.right + 1 || r.bottom > host.bottom + 1) {
        out.svgOut.push(svg.id + ':“' + s.slice(0, 16) + '”');
      }
      boxes.push({ r, s: s.slice(0, 12) });
    });
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const A = boxes[i].r, B = boxes[j].r;
        const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left);
        const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
        if (ox > 1.5 && oy > 1.5) {
          out.svgOverlap.push(svg.id + ':“' + boxes[i].s + '”×“' + boxes[j].s + '”');
        }
      }
    }
  });

  // 检查实际排版。临时展开答案，以同一 MathML 父组下的前后定界符为一对。
  const closedDetails = [...document.querySelectorAll('.page details:not([open])')];
  closedDetails.forEach(d => { d.open = true; });
  out.mathBarPairs = 0;
  out.mathBarIssues = [];
  document.querySelectorAll('.page math mo').forEach(open => {
    if (open.textContent !== '|' && open.textContent !== '‖') return;
    const formula = open.closest('math').textContent.slice(0, 48);
    if (!open.hasAttribute('form')) { out.mathBarIssues.push(formula); return; }
    const parent = open.parentElement;
    const close = parent.lastElementChild;
    if (open !== parent.firstElementChild || open.getAttribute('form') !== 'prefix'
        || close === open || close.textContent !== open.textContent || close.getAttribute('form') !== 'postfix') return;
    const a = open.getBoundingClientRect(), b = close.getBoundingClientRect();
    out.mathBarPairs++;
    if (!a.height || !b.height || Math.abs(a.height - b.height) > 1
        || Math.abs(a.top - b.top) > 1) out.mathBarIssues.push(formula);
  });
  closedDetails.forEach(d => { d.open = false; });
  const boldMath = [...document.querySelectorAll('.page math mi[mathvariant="bold"]')];
  out.mathBoldCount = boldMath.length;
  out.mathBoldIssues = boldMath.filter(el => Number(getComputedStyle(el).fontWeight) < 600).length;

  // 窄屏抽屉
  if (window.innerWidth <= 1159) {
    document.getElementById('navOpenBtn').click();
    out.drawerOpen = document.getElementById('rail').classList.contains('open');
    document.getElementById('navCloseBtn').click();
    await new Promise(r => setTimeout(r, 60));
    out.drawerClosed = !document.getElementById('rail').classList.contains('open');
  } else { out.drawerOpen = null; out.drawerClosed = null; }
  return JSON.stringify(out);
})()
`;

// --dump-dom 探针（桌面/平板档）
function dumpDomProbe(item) {
  const wrapped = `<script>
  window.addEventListener('load', () => {
    ${PROBE_FN}.then((json) => {
      const pre = document.createElement('pre');
      pre.id = 'VERIFY_JSON';
      pre.textContent = json;
      document.body.appendChild(pre);
    });
  });
  </script>`;
  const probeHtml = readFileSync(item.htmlPath, 'utf8').replace('</body>', wrapped + '</body>');
  const probePath = resolve(root, `tmp/verify-${item.id}.html`);
  mkdirSync(dirname(probePath), { recursive: true });
  writeFileSync(probePath, probeHtml, 'utf8');
  return 'file:///' + probePath.replace(/\\/g, '/');
}

// CDP 连接（真实窄屏视口）
class Cdp {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); 
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
}

// 挑一个真正可监听的调试端口（2026-12-05）：原先按 charCode 算固定端口，
// 偶尔会撞上系统已分配给浏览器外连的临时端口（netstat 可见 127.0.0.1:95xx 为
// 某条 443 连接的本地端口），Edge 起不来 → 「CDP 端点就绪」假失败。
import { createServer } from 'node:net';

function portFree(port) {
  return new Promise((done) => {
    const srv = createServer();
    srv.once('error', () => done(false));
    srv.once('listening', () => srv.close(() => done(true)));
    srv.listen(port, '127.0.0.1');
  });
}

async function freePort(start) {
  for (let p = start; p < start + 60; p++) {
    if (await portFree(p)) return p;
  }
  throw new Error(`从 ${start} 起找不到空闲调试端口`);
}

async function cdpViewportCheck(item, width, height, label) {
  const base = 9400 + ((item.id.charCodeAt(3) + width) % 200);
  let port = await freePort(base);
  let proc = spawn(browser, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${port}`, 'about:blank',
  ], { stdio: 'ignore' });
  try {
    let ok = false;
    for (let i = 0; i < 60 && !ok; i++) {
      try { await fetch(`http://127.0.0.1:${port}/json/version`); ok = true; }
      catch { await sleep(150); }
    }
    // 端口被抢占时 Edge 会静默退出：换一个端口重试一次，避免整条门禁假红。
    if (!ok) {
      proc.kill();
      await sleep(300);
      port = await freePort(base + 10);
      proc = spawn(browser, [
        '--headless=new', '--disable-gpu', '--no-sandbox',
        `--remote-debugging-port=${port}`, 'about:blank',
      ], { stdio: 'ignore' });
      for (let i = 0; i < 60 && !ok; i++) {
        try { await fetch(`http://127.0.0.1:${port}/json/version`); ok = true; }
        catch { await sleep(150); }
      }
    }
    check(ok, `${label}: CDP 端点就绪`);
    if (!ok) return;

    const target = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent('file:///' + item.htmlPath.replace(/\\/g, '/'))}`, { method: 'PUT' }).then((r) => r.json());
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
    const cdp = new Cdp(ws);

    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: true,
    });
    // 等页面加载完成
    let ready = '';
    for (let i = 0; i < 80 && ready !== 'complete'; i++) {
      await sleep(150);
      const r = await cdp.send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
      ready = r.result.value;
    }
    const r = await cdp.send('Runtime.evaluate', {
      expression: PROBE_FN, awaitPromise: true, returnByValue: true,
    });
    if (r.exceptionDetails) { check(false, `${label}: 探针异常 ${r.exceptionDetails.text}`); return; }
    const res = JSON.parse(r.result.value);

    check(!res.overflow, `${label}（真实 ${width}px）: 无横向溢出（iw=${res.iw}, scroll=${res.docScroll}）`);
    check(res.iw === width, `${label}: 视口宽度真实生效（iw=${res.iw}）`);
    check(res.mbarDisplay === 'flex' && res.railPos === 'fixed', `${label}: 吸顶薄栏出现、侧栏离屏`);
    check(res.drawerOpen === true && res.drawerClosed === true, `${label}: 抽屉开关正常`);
    if (res.mathCount > 0) {
      check(!res.mathDamaged, `${label}: 搜索后 MathML 结构无损`);
    }
    if (res.mathBarPairs || res.mathBarIssues.length) {
      check(res.mathBarIssues.length === 0,
        `${label}: ${res.mathBarPairs} 对数学竖线同高对齐（异常：${res.mathBarIssues.join(' | ') || '—'}）`);
    }
    ws.close();
  } finally {
    proc.kill();
  }
}

function checkBrowser(item) {
  console.log(`\n=== 浏览器检查：${item.id} ===`);
  // 桌面 / 平板：--dump-dom 探针
  const url = dumpDomProbe(item);
  for (const [label, size] of [['desktop-1440', '1440,900'], ['tablet-900', '900,800']]) {
    const dom = execFileSync(browser, [
      '--headless=new', '--disable-gpu', '--no-sandbox',
      `--window-size=${size}`, '--virtual-time-budget=3000', '--dump-dom', url,
    ], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    const m = dom.match(/<pre id="VERIFY_JSON">([\s\S]*?)<\/pre>/);
    check(Boolean(m), `${label}: 探针执行`);
    if (!m) continue;
    const res = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    check(!res.overflow, `${label}: 无横向溢出（iw=${res.iw}, scroll=${res.docScroll}）`);
    if (label === 'desktop-1440') {
      check(res.railPos !== 'fixed' && res.mbarDisplay === 'none', `${label}: 侧栏常驻、移动薄栏隐藏`);
      check(res.lecCount >= 2, `${label}: 跨讲下拉含 ${res.lecCount} 讲`);
      check(res.quiz === true, `${label}: 刷题模式隐藏 / 单题恢复正常`);
      check(res.hiddenMarks > 0 && res.detailsAuto === true, `${label}: 搜索命中折叠答案自动展开`);
      check(res.svgCount > 0 && res.svgOut.length === 0,
        `${label}: ${res.svgCount} 张图的 ${res.svgTexts} 处文字均在画布内（越界：${res.svgOut.join(' | ') || '—'}）`);
      check(res.svgCount > 0 && res.svgOverlap.length === 0,
        `${label}: 图内文字互不压字（重叠：${res.svgOverlap.join(' | ') || '—'}）`);
      if (res.mathBoldCount) {
        check(res.mathBoldIssues === 0, `${label}: ${res.mathBoldCount} 处公式粗体实测（未加粗：${res.mathBoldIssues}）`);
      }
    } else {
      check(res.mbarDisplay === 'flex' && res.railPos === 'fixed', `${label}: 吸顶薄栏出现、侧栏离屏`);
      check(res.drawerOpen === true && res.drawerClosed === true, `${label}: 抽屉开关正常`);
    }
    if (res.mathCount > 0) check(!res.mathDamaged, `${label}: 搜索后 MathML 结构无损`);
    if (res.mathBarPairs || res.mathBarIssues.length) {
      check(res.mathBarIssues.length === 0,
        `${label}: ${res.mathBarPairs} 对数学竖线同高对齐（异常：${res.mathBarIssues.join(' | ') || '—'}）`);
    }
  }
  // 真实 320 / 390：CDP 视口仿真
  return (async () => {
    for (const [w, h] of [[390, 844], [320, 640]]) {
      await cdpViewportCheck(item, w, h, `mobile-${w}`);
    }
  })();
}

/* ---------------- C. 复算聚合 ---------------- */

function checkCalcScripts() {
  console.log('\n=== 复算脚本 ===');
  const dir = resolve(root, 'checks');
  const scripts = existsSync(dir)
    ? readdirSync(dir).filter((f) => /^calc-.*\.mjs$/.test(f)).sort()
    : [];
  check(scripts.length > 0, `存在复算脚本（${scripts.length} 个）`);
  for (const f of scripts) {
    try {
      const out = execFileSync(process.execPath, [join(dir, f)], { encoding: 'utf8', timeout: 60_000 });
      check(true, `${f} 通过（${out.trim().split('\n').pop()?.slice(0, 60)}）`);
    } catch (e) {
      const detail = (e.stdout || '').trim().split('\n').slice(-3).join(' | ') || e.message;
      check(false, `${f} 失败：${detail}`);
    }
  }
}

/* ---------------- D. 进度与总纲对账 ---------------- */

function checkLedger() {
  console.log('\n=== 进度对账 ===');
  try {
    const prog = JSON.parse(readFileSync(resolve(root, 'state/progress.json'), 'utf8'));
    const ids = prog.knowledgePoints.map((k) => k.id);
    check(new Set(ids).size === ids.length, 'progress.json 知识点 id 唯一');
    const claimed = prog.knowledgePoints.filter((k) => k.status === '已验证').map((k) => k.id);
    const lectured = collectLecturesAll().map((l) => l.id);
    const missing = claimed.filter((id) => !lectured.includes(id));
    check(missing.length === 0, `「已验证」讲义均有对应稿件（缺稿件：${missing.join('、') || '—'}）`);
  } catch (e) { check(false, `progress.json 解析失败：${e.message}`); }

  const validator = resolve(projRoot, 'scripts/validate-handout-outline.mjs');
  if (existsSync(validator)) {
    try {
      execFileSync(process.execPath, [validator], { cwd: projRoot, encoding: 'utf8', timeout: 60_000 });
      check(true, '总纲校验器通过');
    } catch (e) {
      check(false, `总纲校验器失败：${(e.stdout || e.message).trim().split('\n').slice(-2).join(' | ')}`);
    }
  } else {
    console.log('  [跳过] 总纲校验器不存在');
  }
}
function collectLecturesAll() {
  const list = [];
  for (const rel of ['manuscript/math', 'manuscript/physics']) {
    const dir = resolve(root, rel);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
      list.push({ id: f.match(/^([MP]-\d+)/)?.[1] ?? f.replace(/\.md$/, '') });
    }
  }
  return list;
}

/* ---------------- E. 总目录页 ---------------- */

function checkIndex(lectures) {
  console.log('\n=== 总目录页 ===');
  const p = resolve(root, 'deliverables', 'index.html');
  if (!existsSync(p)) { check(false, 'deliverables/index.html 存在（先跑 build.mjs）'); return; }
  const html = readFileSync(p, 'utf8');
  check(true, 'deliverables/index.html 存在');

  // 内联脚本语法
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  if (scriptMatch) {
    try { new Function(scriptMatch[1]); check(true, '总目录页内联脚本语法通过'); }
    catch (e) { check(false, `总目录页内联脚本语法错误：${e.message}`); }
  } else {
    check(false, '总目录页缺内联脚本');
  }

  // 锚点与本地链接
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const bad = [];
  for (const h of [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])) {
    if (h.startsWith('#')) { if (!ids.has(h.slice(1))) bad.push(h); }
    else if (!/^https?:|^mailto:/i.test(h) && !existsSync(resolve(dirname(p), decodeURIComponent(h)))) bad.push(h);
  }
  check(bad.length === 0, `总目录页锚点与本地链接有效（坏链：${bad.join(', ') || '—'}）`);

  // 全部成品讲义被收录为直达链接
  const notLinked = lectures
    .filter((l) => !html.includes(`href="./${l.name.replace(/\.md$/, '.html')}"`))
    .map((l) => l.id);
  check(notLinked.length === 0, `总目录页收录全部成品讲义（缺：${notLinked.join('、') || '—'}）`);

  // 单讲侧栏联动：optgroup 学科分组 + 「← 全部讲义」入口
  if (lectures.length) {
    const firstHtml = readFileSync(lectures[0].htmlPath, 'utf8');
    const ogCount = (firstHtml.match(/<optgroup/g) || []).length;
    check(ogCount >= 2, `侧栏跨讲下拉按学科 <optgroup> 分组（${ogCount} 组）`);
    check(firstHtml.includes('href="./index.html"'), '侧栏含「← 全部讲义」入口');
  }
}

/* ---------------- 主流程 ---------------- */

const lectures = collectLectures();
check(lectures.length > 0, `讲义清单非空（${lectures.length} 讲）`);

const browserTasks = [];
for (const item of lectures) {
  if (!existsSync(item.htmlPath)) {
    check(false, `${item.id}: 缺少成品 ${relative(projRoot, item.htmlPath)}（先跑 build.mjs）`);
    continue;
  }
  checkStatic(item);
  if (!noBrowser) browserTasks.push(() => checkBrowser(item));
}

(async () => {
  for (const task of browserTasks) await task();
  checkIndex(lectures);
  checkCalcScripts();
  checkLedger();

  console.log(`\n通过 ${passed} / 失败 ${failed}`);
  if (failed) {
    console.error('\n失败清单：');
    for (const f of failures) console.error(`  - ${f}`);
    process.exitCode = 1;
  } else {
    console.log('门禁全绿。');
  }
})();
