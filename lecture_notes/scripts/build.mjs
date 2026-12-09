#!/usr/bin/env node
/**
 * 讲义构建器：manuscript/**\/*.md → deliverables/*.html（单文件离线可读）。
 * 只支持本项目实际用到的 Markdown 子集，避免引入渲染依赖。
 *
 * 支持：标题、段落、表格、有序/无序列表、引用、分隔线、围栏代码、
 *       行内 **粗体**、`代码`、少量 HTML 标签（sup/sub/em/strong/span）、
 *       ![说明](相对路径.svg) 图片内联、<details>/<summary> 折叠块、
 *       ```cases 分段函数排版、$...$ 行内公式与 $$...$$ 块级公式（LaTeX 子集 → MathML，见 math-ml.mjs）、
 *       :::concept / :::example / :::pitfall / :::practice 语义容器。
 *
 * 用法：node scripts/build.mjs [--quiet]
 *
 * 每次全量构建还会读取 docs/handout/outline.json 与 state/progress.json，
 * 自动生成 deliverables/index.html 总目录页（学科/状态筛选 + 搜索 + 四层目标摘要 + 先修关系）。
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { texInline, texDisplay, TexError } from './math-ml.mjs';
import { splitRow } from './table-split.mjs';
import { mountSpatialViews, spatialFrame } from './spatial-view.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const quiet = process.argv.includes('--quiet');

/* ---------------- 行内处理 ---------------- */
const INLINE_RE = /(?<!`)(`+)(?!`)(.*?)(?<!`)\1(?!`)|(?<!!)\[([^\]]+)\]\(([^()]+)\)|<\/?(?:sup|sub|em|strong|code|span|br)\b[^>]*>/g;

const SUBSCRIPT = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6',
  '₇': '7', '₈': '8', '₉': '9', 'ᵢ': 'i', 'ₙ': 'n', 'ₖ': 'k', 'ₛ': 's', 'ₓ': 'x' };
const SUPERSCRIPT = { '⁺': '+', '⁻': '−', 'ⁿ': 'n' };

// 当前构建上下文：链接从中解析「稿件目录 → deliverables」的相对路径
let ctxRef = null;

function renderLink(text, href) {
  const shown = inline(text);
  if (/^(https?:|mailto:|#)/i.test(href)) {
    const ext = /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(href)}"${ext}>${shown}</a>`;
  }
  const outDir = resolve(root, 'deliverables');
  const abs = resolve(ctxRef ? ctxRef.dir : root, decodeURIComponent(href));
  const rel = relative(outDir, abs).split('\\').join('/');
  return `<a href="${escapeHtml(rel)}">${shown}</a>`;
}

function inline(text) {
  const fragments = [];
  let s = text.replace(INLINE_RE, (match, _delimiter, code, label, href) => {
    let fragment = match;
    if (code !== undefined) fragment = `<code>${escapeHtml(code)}</code>`;
    else if (href !== undefined) fragment = renderLink(label, href);
    return `\u0000${fragments.push(fragment) - 1}\u0000`;
  });
  // 转义的美元号先摘出，避免被当作公式定界符
  s = s.replace(/\\\$/g, '\u0001');
  // 行内 $...$ 与单行块级 $$...$$：在转义之前提取（代码与链接已先行转为占位符，不会误触发）
  s = s.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, dd, ii) => {
    const display = dd !== undefined;
    const tex = display ? dd : ii;
    let html;
    try {
      html = display ? `<span class="math-display">${texDisplay(tex)}</span>` : texInline(tex);
    } catch (e) {
      if (ctxRef) ctxRef.mathErrors.push({ tex: m, message: String(e.message) });
      html = `<span class="math-error" title="${escapeHtml(String(e.message))}">${escapeHtml(m)}</span>`;
    }
    return `\u0000${fragments.push(html) - 1}\u0000`;
  });
  s = s
    .replace(/&(?!amp;|lt;|gt;|nbsp;|quot;|#\d+;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(?<![\\*])\*(?![\s*])([^*\n]*?[^\s*])\*(?!\*)/g, '<em>$1</em>');
  // Unicode 上下标在宋体里会落到后备字体的常规字号（x₁ 变成 x1），
  // 统一改写成 sub/sup，保证与正文里手写的 <sub> 同高同大小。
  s = s.replace(/[₀-₉ᵢₙₖₛₓ]+/g, (m) =>
    '<sub>' + [...m].map((c) => SUBSCRIPT[c] ?? c).join('') + '</sub>');
  s = s.replace(/⁻¹/g, '<sup>−1</sup>');
  s = s.replace(/[⁺⁻ⁿ]+/g, (m) =>
    '<sup>' + [...m].map((c) => SUPERSCRIPT[c] ?? c).join('') + '</sup>');
  return s.replace(/\u0001/g, '$').replace(/\u0000(\d+)\u0000/g, (_, index) => fragments[Number(index)]);
}

const slug = (s, i) =>
  'h' + i + '-' + s.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);

/* ---------------- 语义容器渲染 ---------------- */
const KIND_META = {
  concept:  { badge: '知识点', defaultTitle: '核心要点' },
  example:  { badge: '例题',   defaultTitle: '例题讲解' },
  pitfall:  { badge: '易错点', defaultTitle: '易错警示' },
  practice: { badge: '练习',   defaultTitle: '随堂练习' },
};

function splitExampleSections(innerLines) {
  const stem = [];
  const sol = [];
  const check = [];
  let mode = 'stem';
  let checkTitle = '复核';
  let inFence = false;

  for (const raw of innerLines) {
    if (/^```/.test(raw.trim())) {
      inFence = !inFence;
      (mode === 'stem' ? stem : mode === 'sol' ? sol : check).push(raw);
      continue;
    }
    if (!inFence) {
      const trimmed = raw.trim();
      const solMatch = trimmed.match(/^\*\*解(?:答)?\*\*[:：]?\s*(.*)$/);
      if (solMatch && mode === 'stem') {
        mode = 'sol';
        if (solMatch[1]) sol.push(solMatch[1]);
        continue;
      }
      const checkMatch = trimmed.match(/^\*\*(复核(?:（[^）]*）)?)\*\*[:：]?\s*(.*)$/);
      if (checkMatch) {
        mode = 'check';
        checkTitle = checkMatch[1];
        if (checkMatch[2]) check.push(checkMatch[2]);
        continue;
      }
    }
    (mode === 'stem' ? stem : mode === 'sol' ? sol : check).push(raw);
  }
  return { stem, sol, check, checkTitle };
}

function renderContainer(kind, rawTitle, innerLines, ctx) {
  const normKind = KIND_META[kind] ? kind : 'concept';
  const meta = KIND_META[normKind];
  const titleText = (rawTitle || '').trim();
  const id = `blk-${ctx.blkIndex++}`;
  const label = titleText || meta.defaultTitle;

  ctx.blocks.push({ id, kind: normKind, badge: meta.badge, label });

  if (normKind === 'example') {
    const { stem, sol, check, checkTitle } = splitExampleSections(innerLines);
    const hasSol = sol.some((l) => l.trim()) || check.some((l) => l.trim());
    // 拆分「例 1（原创）」→ 编号徽标 + 副标签
    const titleMatch = label.match(/^(例\s*\d+)(?:[（(]([^）)]+)[）)])?(.*)$/);
    let headHtml = '';
    if (titleMatch) {
      const num = escapeHtml(titleMatch[1].trim());
      const tag = titleMatch[2] ? `<span class="ex-tag">${inline(titleMatch[2].trim())}</span>` : '';
      const rest = titleMatch[3] ? `<span class="ex-sub">${inline(titleMatch[3].trim())}</span>` : '';
      headHtml = `<span class="ex-num">${num}</span>${tag}${rest}`;
    } else {
      headHtml = `<span class="ex-num">${inline(label)}</span>`;
    }
    const toggleBtn = hasSol
      ? `<button class="ex-toggle" type="button" aria-expanded="true">收起解答</button>`
      : '';

    const stemHtml = renderBlocks(stem, ctx, true);
    const solHtml = sol.some((l) => l.trim())
      ? `<div class="ex-sol"><div class="ex-part-label">解</div><div class="ex-part-body">${renderBlocks(sol, ctx, true)}</div></div>`
      : '';
    const checkHtml = check.some((l) => l.trim())
      ? `<div class="ex-check"><div class="ex-check-label">${inline(checkTitle)}</div><div class="ex-part-body">${renderBlocks(check, ctx, true)}</div></div>`
      : '';

    return [
      `<section class="blk blk-example${hasSol ? ' has-sol' : ''}" id="${id}" data-kind="example" data-label="${escapeHtml(label)}">`,
      `<header class="blk-head"><div class="blk-head-main">${headHtml}</div>${toggleBtn}</header>`,
      `<div class="ex-stem">${stemHtml}</div>`,
      solHtml,
      checkHtml,
      `</section>`,
    ].filter(Boolean).join('\n');
  }

  const innerHtml = renderBlocks(innerLines, ctx, true, normKind);
  const headParts = titleText && titleText !== meta.badge
    ? `<span class="blk-kicker">${meta.badge}</span><span class="blk-sep" aria-hidden="true">·</span><span class="blk-title">${inline(titleText)}</span>`
    : `<span class="blk-kicker">${escapeHtml(label)}</span>`;

  return [
    `<section class="blk blk-${normKind}" id="${id}" data-kind="${normKind}" data-label="${escapeHtml(label)}">`,
    `<header class="blk-head"><div class="blk-head-main">${headParts}</div></header>`,
    `<div class="blk-body">${innerHtml}</div>`,
    `</section>`,
  ].join('\n');
}

/* ---------------- 块级解析 ---------------- */
function renderBlocks(lines, ctx, inContainer = false, containerKind = '') {
  const out = [];
  let i = 0;

  const isTableStart = (a, b) => /^\|/.test(a) && /^\|[\s:-]+\|/.test(b);
  const isList = (l) => /^[-*]\s+/.test(l);
  const isOrdered = (l) => /^\d+\.\s+/.test(l);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    // 显式语义容器 :::concept / :::example / :::pitfall / :::practice
    const box = !inContainer && line.match(/^:::(\w+)(?:\s+(.*))?\s*$/);
    if (box) {
      const kind = box[1].toLowerCase();
      const title = box[2] || '';
      const buf = [];
      i++;
      let inFence = false;
      while (i < lines.length) {
        if (/^```/.test(lines[i].trim())) inFence = !inFence;
        if (!inFence && /^:::\s*$/.test(lines[i].trim())) { i++; break; }
        buf.push(lines[i++]);
      }
      out.push(renderContainer(kind, title, buf, ctx));
      continue;
    }

    // 围栏
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const lang = fence[1];
      const buf = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      if (lang === 'cases') out.push(renderCases(buf));
      else out.push(`<pre class="code"><code>${escapeHtml(buf.join('\n'))}</code></pre>`);
      continue;
    }

    // 标题
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const text = h[2].trim();
      if (level === 1) { out.push(`<h1>${inline(text)}</h1>`); }
      else {
        const id = slug(text, ctx.hIndex++);
        if (level === 2) {
          ctx.toc.push({ id, text });
          ctx.nav.push({ id, level: 2, text });
        } else if (level === 3) {
          ctx.nav.push({ id, level: 3, text });
        }
        out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      }
      i++;
      continue;
    }

    // 分隔线
    if (/^---+$/.test(line.trim())) { out.push('<hr/>'); i++; continue; }

    // 图片（独占一行）
    const img = line.match(/^!\[(.*)\]\(([^()]+)\)\s*$/);
    if (img) { out.push(renderFigure(img[1], img[2], ctx)); i++; continue; }

    // 表格
    if (isTableStart(line, lines[i + 1] || '')) {
      const rows = [line];
      i += 2;
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      out.push(renderTable(rows, containerKind === 'pitfall'));
      continue;
    }

    // 列表
    if (isList(line) || isOrdered(line)) {
      const ordered = isOrdered(line);
      const items = [];
      const re = ordered ? /^\d+\.\s+/ : /^[-*]\s+/;
      while (i < lines.length && re.test(lines[i])) {
        let item = lines[i].replace(re, '');
        i++;
        // 续行（非列表、非空、非块标记）
        while (i < lines.length && lines[i].trim() && !re.test(lines[i]) &&
               !/^(#{1,4}\s|```|:::|\||>|---)/.test(lines[i].trim()) && !/^</.test(lines[i].trim())) {
          item += ' ' + lines[i].trim();
          i++;
        }
        items.push(`<li>${inline(item)}</li>`);
      }
      out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`);
      continue;
    }

    // 引用
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(buf.join(' '))}</p></blockquote>`);
      continue;
    }

    // 块级公式：单行 $$...$$，或 $$ 独占一行开闭的多行块
    {
      const t = line.trim();
      if (t.startsWith('$$')) {
        if (t.length > 4 && t.endsWith('$$')) {
          out.push(renderDisplayMath(t.slice(2, -2), ctx));
          i++;
          continue;
        }
        if (t === '$$') {
          const buf = [];
          i++;
          while (i < lines.length && lines[i].trim() !== '$$') { buf.push(lines[i].trim()); i++; }
          if (i >= lines.length) {
            ctx.mathErrors.push({ tex: '$$ … $$', message: '块级公式缺少闭合 $$' });
          } else {
            i++; // 消费闭合 $$
          }
          out.push(renderDisplayMath(buf.join(' '), ctx));
          continue;
        }
      }
    }

    // 原生 HTML 行（details / summary / div 等）
    if (/^<\/?[a-zA-Z]/.test(line.trim())) {
      out.push(line.trim());
      i++;
      continue;
    }

    // 段落
    const buf = [];
    while (i < lines.length && lines[i].trim() &&
           !/^(#{1,4}\s|```|:::|>\s?|---)/.test(lines[i].trim()) &&
           !/^!\[/.test(lines[i].trim()) &&
           !/^[-*]\s|^\d+\.\s/.test(lines[i].trim()) &&
           !/^<\/?[a-zA-Z]/.test(lines[i].trim())) {
      buf.push(lines[i].trim());
      i++;
    }
    if (buf.length) {
      const joined = buf.join(' ');
      // 兼容自动识别：容器外以「**注意**」「**开放追问**」「**本讲不做什么**」开头的独立段落
      if (!inContainer && /^\*\*注意\*\*[:：]/.test(joined)) {
        const id = `blk-${ctx.blkIndex++}`;
        ctx.blocks.push({ id, kind: 'pitfall', badge: '易错点', label: '注意' });
        out.push(`<div class="note-pitfall" id="${id}" data-kind="pitfall" data-label="注意"><p>${inline(joined)}</p></div>`);
      } else if (!inContainer && /^\*\*(开放追问|本讲不做什么)\*\*/.test(joined)) {
        out.push(`<div class="note-editorial"><p>${inline(joined)}</p></div>`);
      } else {
        out.push(`<p>${inline(joined)}</p>`);
      }
    } else {
      // 兜底：没有任何分支消费该行时也必须前进，否则死循环
      out.push(`<p>${inline(lines[i].trim())}</p>`);
      i++;
    }
  }
  return out.join('\n');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 按「未受保护的竖线」切分表格行：`$...$` 内、`` `...` `` 内、`\|` 都不作列分隔符。
// 规则与回归见 scripts/table-split.mjs 与 checks/calc-table.mjs。
function renderTable(rows, inPitfall = false) {
  const cells = (r) => splitRow(r);
  const head = cells(rows[0]);
  const body = rows.slice(1).map(cells);
  const isContrast =
    head.length === 3 &&
    /错误/.test(head[0]) &&
    /正确/.test(head[2]);
  const cls = isContrast ? 'tbl tbl-pitfall' : (inPitfall ? 'tbl tbl-warn' : 'tbl');
  return `<div class="table-wrap"><table class="${cls}"><thead><tr>${head
    .map((c) => `<th>${inline(c)}</th>`)
    .join('')}</tr></thead><tbody>${body
    .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></div>`;
}

function renderCases(buf) {
  const rows = [];
  let label = null;
  for (const raw of buf) {
    const line = raw.trim();
    if (!line) continue;
    if (!line.includes('|')) { label = line; continue; }
    const [expr, cond] = line.split('|').map((s) => s.trim());
    rows.push(`<tr><td class="expr">${expr}</td><td class="cond">${cond}</td></tr>`);
  }
  const lab = label ? `<span class="eq-label">${label}</span>` : '';
  return `<div class="cases">${lab}<span class="brace" aria-hidden="true">{</span><table class="case-tbl"><tbody>${rows.join('')}</tbody></table></div>`;
}

function renderDisplayMath(tex, ctx) {
  try {
    return `<div class="math-display">${texDisplay(tex)}</div>`;
  } catch (e) {
    ctx.mathErrors.push({ tex: `$$${tex}$$`, message: String(e.message) });
    return `<div class="math-display math-error" title="${escapeHtml(String(e.message))}">$$${escapeHtml(tex)}$$</div>`;
  }
}

function renderFigure(alt, src, ctx) {
  const abs = resolve(ctx.dir, src);
  if (!existsSync(abs)) {
    ctx.missing.push(relative(root, abs));
    return `<figure class="fig missing"><div class="fig-body">缺少图片：${escapeHtml(src)}</div><figcaption>${inline(alt)}</figcaption></figure>`;
  }
  let svg = readFileSync(abs, 'utf8').replace(/<\?xml[^>]*\?>/g, '').trim();
  svg = svg.replace(/^<svg\b[^>]*>/, tag => tag.replace(/(?<=\s)width="\d+"\s+height="\d+"/, ''));
  const spatial = /^<svg\b[^>]*\bdata-spatial-view/.test(svg);
  if (spatial) ctx.spatial = true;
  ctx.figures++;
  return `<figure class="fig${spatial ? ' fig-spatial' : ''}"><div class="fig-body">${svg}</div><figcaption>${inline(alt)}</figcaption></figure>`;
}

const SPATIAL_CSS = `
.fig-spatial{max-width:540px;margin-inline:auto}
.fig-spatial svg[data-spatial-view]{min-width:0;cursor:grab;touch-action:none}
.fig-spatial svg[data-spatial-view]:active{cursor:grabbing}
.fig-spatial svg:focus-visible,.spatial-controls button:focus-visible{outline:2px solid var(--brand);outline-offset:-2px}
.spatial-controls{display:flex;align-items:center;justify-content:center;gap:.4em .8em;flex-wrap:wrap;
  font-size:.82em;color:var(--ink-3)}
.spatial-controls button{font:inherit;color:var(--brand);background:var(--ivory);
  border:1px solid var(--rule-strong);padding:.2em .65em;cursor:pointer}
.spatial-controls label{display:inline-flex;align-items:center;gap:.4em}
.spatial-controls input{width:min(110px,30vw);accent-color:var(--brand)}
@media print{
  .fig-spatial{max-width:112mm;margin:1em auto}
  .spatial-controls{display:none}
}
`;

/* ---------------- 样式（Kami 纸面体例 + 语义块 + 书签导航栏） ---------------- */
const CSS = `
:root{
  --parchment:#f5f4ed; --ivory:#faf9f5; --ground:#e9e6dc;
  --ink:#141413; --ink-2:#3d3d3a; --ink-3:#504e49; --ink-4:#6b6a64;
  --brand:#1B365D; --brand-tint:#EEF2F7; --tag-bg:#E4ECF5;
  --rule:#e8e6dc; --rule-soft:#e5e3d8; --rule-strong:#d8d4c4;
  --warn:#8b4513; --warn-bg:#f0e0d8; --warn-soft:#f7efe9; --warn-rule:#dfcabd;
  /* STSong 是本机唯一可靠的简体宋体；Georgia 只兜它缺的数学符号 */
  --serif:"Songti SC","STSong","SimSun",Georgia,"Times New Roman",serif;
  --mono:"JetBrains Mono",Consolas,"SF Mono","Courier New",monospace;
}
*{box-sizing:border-box}
[hidden]{display:none !important}
html{scroll-behavior:smooth}
body{margin:0;background:var(--ground);color:var(--ink);
  font-family:var(--serif);font-size:17px;line-height:1.8;letter-spacing:.02em;
  -webkit-font-smoothing:antialiased;overflow-wrap:break-word}
::selection{background:var(--tag-bg);color:var(--ink)}

/* 整体双栏书桌布局：左书签栏 + 右羊皮纸正文 */
.shell{max-width:1200px;margin:0 auto;padding:0 20px;
  display:grid;grid-template-columns:252px minmax(0,880px);gap:32px;
  align-items:start;justify-content:center}
.page{width:100%;max-width:880px;margin:40px 0 72px;background:var(--parchment);
  padding:60px 76px 72px;border:1px solid var(--rule);border-radius:2px;
  box-shadow:0 1px 1px rgba(20,20,19,.04),0 28px 56px -36px rgba(20,20,19,.20);min-width:0}

/* 左侧固定书签栏（融于桌面，不做重卡片） */
.rail{position:sticky;top:32px;max-height:calc(100vh - 64px);
  display:flex;flex-direction:column;font-size:.86rem;line-height:1.55;color:var(--ink-2)}
.rail-inner{display:flex;flex-direction:column;max-height:calc(100vh - 64px);gap:14px}
.rail-top{display:flex;align-items:center;justify-content:space-between;
  padding-bottom:10px;border-bottom:1px solid var(--rule-strong)}
.rail-brand{display:flex;align-items:center;gap:8px;font-size:.74rem;
  color:var(--brand);letter-spacing:.18em;font-weight:600}
.rail-brand .bar{width:16px;height:1px;background:var(--brand);flex:none}
.rail-close{display:none;background:none;border:1px solid var(--rule-strong);
  color:var(--ink-3);font-family:var(--serif);font-size:.82rem;padding:2px 9px;
  border-radius:2px;cursor:pointer}

/* 跨讲义切换 */
.rail-switch{display:flex;flex-direction:column;gap:5px}
.rail-all{font-size:.8rem;color:var(--brand);text-decoration:none;letter-spacing:.05em}
.rail-all:hover{text-decoration:underline}
.rail-label{font-size:.72rem;color:var(--ink-4);letter-spacing:.14em}
.lec-select{width:100%;font-family:var(--serif);font-size:.84rem;color:var(--ink);
  background:var(--parchment);border:1px solid var(--rule-strong);border-radius:2px;
  padding:6px 28px 6px 9px;cursor:pointer;appearance:none;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  background-image:linear-gradient(45deg,transparent 50%,var(--brand) 50%),linear-gradient(135deg,var(--brand) 50%,transparent 50%);
  background-position:calc(100% - 14px) 52%,calc(100% - 9px) 52%;
  background-size:5px 5px,5px 5px;background-repeat:no-repeat}
.lec-select:focus{outline:none;border-color:var(--brand)}

/* 搜索框 */
.search-box{position:relative;display:flex;align-items:center}
.search-input{width:100%;font-family:var(--serif);font-size:.85rem;color:var(--ink);
  background:var(--ivory);border:1px solid var(--rule-strong);border-radius:2px;
  padding:6px 56px 6px 10px;line-height:1.4}
.search-input::placeholder{color:var(--ink-4)}
.search-input:focus{outline:none;border-color:var(--brand);background:var(--parchment)}
.search-kbd{position:absolute;right:8px;font-family:var(--mono);font-size:.72rem;
  color:var(--ink-4);border:1px solid var(--rule-strong);border-radius:2px;
  padding:0 5px;line-height:1.45;pointer-events:none;background:var(--parchment)}
.search-clear{position:absolute;right:6px;background:none;border:0;color:var(--ink-4);
  font-size:1rem;line-height:1;padding:2px 6px;cursor:pointer}
.search-clear:hover{color:var(--ink)}
.search-meta{display:flex;align-items:center;justify-content:space-between;gap:6px;
  margin-top:6px;font-size:.76rem;color:var(--ink-4)}
.search-step{display:flex;gap:4px}
.search-step button{background:var(--parchment);border:1px solid var(--rule-strong);
  color:var(--ink-2);font-family:var(--mono);font-size:.74rem;padding:1px 7px;
  border-radius:2px;cursor:pointer;line-height:1.5}
.search-step button:hover{border-color:var(--brand);color:var(--brand)}
.search-results{margin-top:6px;max-height:240px;overflow-y:auto;
  border:1px solid var(--rule-strong);border-radius:2px;background:var(--parchment)}
.search-item{display:block;width:100%;text-align:left;background:none;border:0;
  border-bottom:1px solid var(--rule-soft);padding:7px 9px;cursor:pointer;
  font-family:var(--serif);color:var(--ink-2)}
.search-item:last-child{border-bottom:0}
.search-item:hover,.search-item.active{background:var(--ivory)}
.search-item-head{display:flex;align-items:center;gap:6px;font-size:.76rem;margin-bottom:2px}
.search-badge{font-size:.68rem;padding:0 5px;border-radius:2px;line-height:1.55;flex:none}
.search-badge.kind-concept{background:var(--brand-tint);color:var(--brand)}
.search-badge.kind-example{background:var(--ivory);color:var(--brand);border:1px solid var(--rule-strong)}
.search-badge.kind-pitfall{background:var(--warn-soft);color:var(--warn)}
.search-badge.kind-practice{background:var(--parchment);color:var(--ink-3);border:1px dashed var(--rule-strong)}
.search-badge.kind-heading{background:var(--rule);color:var(--ink-3)}
.search-item-title{color:var(--ink);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.search-snippet{font-size:.76rem;color:var(--ink-3);line-height:1.45;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.search-snippet mark{background:var(--tag-bg);color:var(--ink);padding:0 2px;border-radius:1px}
.search-empty{padding:10px;font-size:.78rem;color:var(--ink-4);text-align:center}

/* 快捷开关：刷题模式 + 答案折叠 */
.rail-tools{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.tool-btn{font-family:var(--serif);font-size:.76rem;color:var(--ink-2);
  background:var(--parchment);border:1px solid var(--rule-strong);border-radius:2px;
  padding:5px 7px;cursor:pointer;text-align:center;transition:border-color .15s,color .15s,background .15s}
.tool-btn:hover{border-color:var(--brand);color:var(--brand)}
.tool-btn[aria-pressed="true"]{background:var(--brand);border-color:var(--brand);color:var(--parchment)}

/* 侧栏两级目录 */
.rail-nav{flex:1 1 auto;overflow-y:auto;padding-right:4px;
  border-top:1px solid var(--rule-strong);padding-top:10px}
.rail-nav::-webkit-scrollbar{width:4px}
.rail-nav::-webkit-scrollbar-thumb{background:var(--rule-strong);border-radius:2px}
.rail-nav ul{margin:0;padding:0;list-style:none}
.rail-nav li{margin:0}
.rail-nav a{display:block;border:0;color:var(--ink-3);padding:4px 6px 4px 10px;
  border-left:2px solid transparent;text-decoration:none;transition:color .15s,border-color .15s}
.rail-nav a:hover{color:var(--brand)}
.rail-nav a.lv2{font-weight:600;color:var(--ink-2);margin-top:4px;font-size:.84rem}
.rail-nav a.lv3{padding-left:20px;font-size:.79rem;color:var(--ink-4)}
.rail-nav a.active{color:var(--brand);border-left-color:var(--brand);background:rgba(245,244,237,.65)}

.rail-foot{display:flex;align-items:center;justify-content:space-between;
  padding-top:8px;border-top:1px solid var(--rule-strong);font-size:.75rem;color:var(--ink-4)}
.rail-foot a{border:0;color:var(--ink-3)}
.rail-foot a:hover{color:var(--brand)}

/* 窄屏吸顶导航薄栏 */
.mbar{display:none}
.mbar-search{display:none}
.drawer-backdrop{display:none}

/* 眉标：细横线 + 字距拉开的小字，代替「系统标题栏」 */
.eyebrow{display:flex;align-items:center;gap:10px;margin:0 0 22px;
  font-size:.76rem;color:var(--brand);letter-spacing:.2em;line-height:1}
.eyebrow .bar{width:26px;height:1px;background:var(--brand);flex:none}

h1{font-size:2.02rem;font-weight:600;line-height:1.25;letter-spacing:.01em;
  margin:0 0 30px;color:var(--ink);scroll-margin-top:24px}
h2{font-size:1.46rem;font-weight:600;line-height:1.35;letter-spacing:.01em;
  margin:3.1em 0 .95em;padding-top:1.5em;border-top:1px solid var(--rule);
  color:var(--ink);scroll-margin-top:24px}
h3{font-size:1.2rem;font-weight:700;line-height:1.5;margin:2.2em 0 .7em;
  color:var(--ink);scroll-margin-top:24px}
h4{font-size:1rem;font-weight:600;margin:1.6em 0 .6em;color:var(--ink-2)}
p{margin:0 0 1.05em}
strong{font-weight:600;color:var(--ink)}
em{font-style:normal;color:var(--ink-2)}
a{color:var(--brand);text-decoration:none;border-bottom:1px solid var(--tag-bg);
  transition:border-color .18s ease}
a:hover{border-bottom-color:var(--brand)}
hr{border:0;height:1px;background:var(--rule);margin:2.8em 0}
code{font-family:var(--mono);font-size:.86em;background:var(--ivory);
  border:1px solid var(--rule-soft);border-radius:2px;padding:.08em .34em;color:var(--ink-2)}
pre.code{background:var(--ivory);border:1px solid var(--rule);border-radius:3px;
  padding:14px 16px;overflow-x:auto;font-size:.84em;line-height:1.7;color:var(--ink-2)}
blockquote{margin:1.5em 0;padding:.2em 0 .2em 1.15em;border-left:2px solid var(--brand);
  color:var(--ink-3)}
blockquote p:last-child{margin-bottom:0}
ul,ol{margin:1em 0;padding-left:1.5em}
li{margin:.42em 0}
li::marker{color:var(--brand)}
ol li::marker{font-variant-numeric:tabular-nums}

/* ---------------- 语义区分区块（Kami 书籍编辑语法） ---------------- */
.blk{margin:1.75em 0;scroll-margin-top:28px;border-radius:2px}
.blk-head{display:flex;align-items:center;justify-content:space-between;gap:12px;
  margin-bottom:.75em;line-height:1.4}
.blk-head-main{display:flex;align-items:baseline;flex-wrap:wrap;gap:7px;min-width:0}
.blk-kicker{font-size:.76rem;font-weight:700;letter-spacing:.16em}
.blk-sep{color:var(--ink-4);font-size:.8rem}
.blk-title{font-size:.94rem;font-weight:600;color:var(--ink)}
.blk-body > :first-child{margin-top:0}
.blk-body > :last-child{margin-bottom:0}

/* 1) 知识点 / 核心概念 / 命题：藏青上下细线书眉块 */
.blk-concept{padding:1.05em 1.25em 1.1em;background:rgba(250,249,245,.55);
  border-top:1.5px solid var(--brand);border-bottom:1px solid var(--rule-strong);
  border-left:1px solid var(--rule);border-right:1px solid var(--rule)}
.blk-concept .blk-kicker{color:var(--brand)}
.blk-concept .blk-head{padding-bottom:.5em;border-bottom:1px solid var(--rule-soft)}

/* 2) 题目讲解（例题）：象牙纸笺 + 藏青书脊 + 题/解/复核三段分层 */
.blk-example{background:var(--ivory);border:1px solid var(--rule-strong);
  border-left:3.5px solid var(--brand);padding:1.15em 1.35em 1.2em}
.blk-example .blk-head{margin-bottom:.85em;padding-bottom:.6em;
  border-bottom:1px solid var(--rule-soft)}
.ex-num{display:inline-block;font-family:var(--mono);font-size:.82rem;font-weight:700;
  color:var(--brand);background:var(--brand-tint);padding:2px 8px;border-radius:2px;
  letter-spacing:.04em}
.ex-tag{font-size:.78rem;color:var(--ink-4);letter-spacing:.03em}
.ex-sub{font-size:.88rem;color:var(--ink-2);font-weight:600}
.ex-toggle{font-family:var(--serif);font-size:.76rem;color:var(--brand);
  background:var(--parchment);border:1px solid var(--rule-strong);border-radius:2px;
  padding:2px 9px;cursor:pointer;flex:none;line-height:1.6}
.ex-toggle:hover{border-color:var(--brand);background:var(--brand-tint)}
.ex-stem > :first-child{margin-top:0}
.ex-stem > :last-child{margin-bottom:0}
.ex-sol{margin-top:1em;padding-top:.95em;border-top:1px dashed var(--rule-strong)}
.ex-part-label{display:inline-block;font-size:.78rem;font-weight:700;letter-spacing:.14em;
  color:var(--brand);margin-bottom:.55em;padding-bottom:1px;border-bottom:1px solid var(--brand)}
.ex-part-body > :first-child{margin-top:0}
.ex-part-body > :last-child{margin-bottom:0}
.ex-check{margin-top:1em;padding:.75em 0 .1em 1em;border-left:2px solid var(--rule-strong);
  font-size:.92em;color:var(--ink-3)}
.ex-check-label{font-size:.78rem;font-weight:600;color:var(--ink-2);letter-spacing:.08em;
  margin-bottom:.35em}
.ex-check strong{color:var(--ink-2)}
/* 刷题模式 / 单题折叠 */
.blk-example.sol-collapsed .ex-sol,
.blk-example.sol-collapsed .ex-check{display:none}
.page.quiz-mode .blk-example:not(.sol-open) .ex-sol,
.page.quiz-mode .blk-example:not(.sol-open) .ex-check{display:none}

/* 3) 易错点 / 警示 / 易错对照：唯一暖赭石色块，与藏青形成冷暖辨识 */
.blk-pitfall{background:var(--warn-soft);border:1px solid var(--warn-rule);
  border-left:3.5px solid var(--warn);padding:1.05em 1.3em 1.1em}
.blk-pitfall .blk-kicker{color:var(--warn)}
.blk-pitfall .blk-title{color:var(--warn)}
.blk-pitfall .blk-head{padding-bottom:.48em;border-bottom:1px solid var(--warn-rule)}
.blk-pitfall li::marker{color:var(--warn)}
.blk-pitfall .table-wrap{margin:.6em 0 .2em}
.note-pitfall{margin:1.35em 0;padding:.85em 1.15em;background:var(--warn-soft);
  border-left:3px solid var(--warn);border-radius:2px;color:var(--ink-2);scroll-margin-top:28px}
.note-pitfall p:last-child{margin-bottom:0}
.note-pitfall strong:first-child{color:var(--warn)}

/* 4) 诊断题 & 自测题：点线试卷卡片 */
.blk-practice{background:transparent;border:1px dashed var(--rule-strong);
  padding:1.1em 1.3em 1.15em}
.blk-practice .blk-kicker{color:var(--ink-3)}
.blk-practice .blk-head{padding-bottom:.5em;border-bottom:1px dotted var(--rule-strong)}
.blk-practice details{margin-bottom:0}

/* 编者按 / 开放追问（轻量纸面旁注） */
.note-editorial{margin:1.4em 0;padding:.75em 1.1em;border-left:2px solid var(--rule-strong);
  background:rgba(250,249,245,.45);color:var(--ink-3);font-size:.95em}
.note-editorial p:last-child{margin-bottom:0}

/* 搜索高亮 */
mark.hl{background:#e7dfc2;color:var(--ink);padding:0 1px;border-radius:1px}
mark.hl.hl-active{background:var(--brand);color:var(--parchment);padding:0 2px}

/* 表：只留横线，无竖线无外框 */
.table-wrap{width:100%;overflow-x:auto;margin:1.7em 0}
table.tbl{width:100%;border-collapse:collapse;font-size:.93em;table-layout:fixed;
  border-top:1px solid var(--rule-strong);border-bottom:1px solid var(--rule-strong)}
table.tbl th,table.tbl td{padding:9px 12px;text-align:left;vertical-align:top;line-height:1.7;
  word-break:break-word;overflow-wrap:anywhere;border-bottom:1px solid var(--rule-soft)}
table.tbl th{font-weight:600;color:var(--ink-2);letter-spacing:.04em;
  border-bottom:1px solid var(--rule-strong)}
table.tbl tbody tr:last-child td{border-bottom:0}
table.tbl code{word-break:normal;overflow-wrap:anywhere;font-size:.82em}
table.tbl strong{color:var(--ink)}

/* 易错对照三列表增强：赭石 ✕ 与藏青 ✓ */
table.tbl-pitfall{border-top:1.5px solid var(--warn);border-bottom:1px solid var(--warn-rule)}
table.tbl-pitfall th{border-bottom:1px solid var(--warn-rule)}
table.tbl-pitfall td{border-bottom:1px solid var(--warn-rule)}
table.tbl-pitfall th:first-child{color:var(--warn)}
table.tbl-pitfall th:last-child{color:var(--brand)}
table.tbl-pitfall tbody td:first-child::before{content:"✕ ";color:var(--warn);font-weight:700}
table.tbl-pitfall tbody td:last-child::before{content:"✓ ";color:var(--brand);font-weight:700}

/* 封面信息表：紧跟 h1 的第一张表，转成条目式规格表 */
h1 + .table-wrap{margin:0 0 6px}
h1 + .table-wrap table.tbl{border-top:0;border-bottom:0;font-size:.92em;table-layout:auto}
h1 + .table-wrap thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
h1 + .table-wrap table.tbl th{display:none}
h1 + .table-wrap table.tbl td{padding:7px 0;border-bottom:1px solid var(--rule-soft)}
h1 + .table-wrap table.tbl td:first-child{width:1%;color:var(--ink-4);
  font-size:.86em;letter-spacing:.06em;white-space:nowrap;padding-right:28px}
h1 + .table-wrap table.tbl td:last-child{color:var(--ink-2)}
h1 + .table-wrap table.tbl tbody tr:last-child td{border-bottom:0}

/* 图：直接落在纸面上，不加框 */
.fig{margin:2.2em 0;padding:0}
.fig-body{padding:0;background:transparent;border:0;overflow-x:auto}
.fig svg{width:100%;height:auto;display:block}
.fig figcaption{margin-top:1em;font-size:.85em;line-height:1.6;color:var(--ink-4);
  text-align:center;letter-spacing:.03em}
.fig figcaption::before{content:"";display:inline-block;width:14px;height:1px;
  background:var(--brand);vertical-align:middle;margin-right:9px}
.fig.missing .fig-body{padding:28px;text-align:center;color:var(--warn);background:var(--warn-bg)}

/* 分段式 */
.cases{display:flex;align-items:center;gap:4px;margin:1.2em 0;padding:6px 0 6px 4px;
  font-family:var(--serif);font-size:1.12rem}
.cases .eq-label{align-self:center;padding-right:2px;white-space:nowrap}
.cases .brace{font-family:Georgia,"Times New Roman",serif;font-size:3.7em;line-height:1;color:var(--ink);
  align-self:center;transform:scaleX(.68);transform-origin:center;
  margin:0 -4px 0 2px;user-select:none}
.case-tbl{border-collapse:collapse;align-self:center}
.case-tbl td{padding:2px 10px;vertical-align:middle}
.case-tbl td.cond{border-left:1px solid var(--rule-strong);padding-left:13px;margin-left:8px}

/* MathML 公式：Cambria Math 提供数字字形，与宋体正文基线对齐 */
math{font-family:"Cambria Math","STIX Two Math",Georgia,serif;font-size:1.02em;line-height:1.25}
math mi{font-style:italic}
math mi[mathvariant="normal"]{font-style:normal}
math mi[mathvariant="bold"]{font-style:normal;font-weight:700;text-transform:none}
.math-display{display:block;overflow-x:auto;overflow-y:hidden;max-width:100%;padding:.35em 2px;
  margin:1.3em 0;text-align:center;-webkit-overflow-scrolling:touch}
.math-display math{font-size:1.1em;margin:0 auto}
.math-error{color:var(--warn);font-size:.92em;border-bottom:1px dotted var(--warn)}
mark.hl-math,math.hl-math{background:#e7dfc2;color:var(--ink);border-radius:2px}
mark.hl-math.hl-active,math.hl-math.hl-active{background:var(--brand);color:var(--parchment)}

/* 折叠答案 */
details{margin:1.3em 0;border:1px solid var(--rule);border-radius:2px;
  background:var(--ivory);padding:.35em 1.15em}
details summary{cursor:pointer;font-weight:600;color:var(--brand);padding:.55em 0;
  letter-spacing:.02em}
details summary::marker{color:var(--brand)}
details[open]{padding-bottom:.9em}
details[open] summary{margin-bottom:.7em;border-bottom:1px solid var(--rule-soft);padding-bottom:.6em}

.meta{color:var(--ink-4);font-size:.88em;margin:0 0 2em}
/* 纸面内嵌目录：无线框，双栏 + 点线引导 */
.toc{margin:2.2em 0 0;padding:1.2em 0 0;border-top:0}
.toc + h2{margin-top:2.7em;padding-top:0;border-top:0}
.toc h3{margin:0 0 1.1em;font-size:.76rem;font-weight:600;color:var(--ink-4);letter-spacing:.2em}
.toc ol{display:grid;grid-template-columns:1fr 1fr;column-gap:44px;row-gap:0;
  margin:0;padding:0;list-style:none;counter-reset:toc;font-size:.95em}
.toc li{counter-increment:toc;break-inside:avoid;display:flex;gap:.7em;
  padding:.44em 0;border-bottom:1px dotted var(--rule-strong)}
.toc li::before{content:counter(toc,decimal-leading-zero);color:var(--brand);
  font-size:.82em;line-height:1.95;font-variant-numeric:tabular-nums;flex:none}
.toc a{color:var(--ink-2);border:0}
.toc a:hover{color:var(--brand)}
.footer{margin-top:4em;padding-top:1.6em;border-top:1px solid var(--rule);
  color:var(--ink-4);font-size:.8em;line-height:1.8}
.footer p{margin:0 0 .6em}

/* 窄桌面与平板：侧栏收起为吸顶薄栏 + 滑出抽屉 */
@media (max-width:1159px){
  .mbar{display:flex;align-items:center;justify-content:space-between;gap:10px;
    position:sticky;top:0;z-index:40;height:46px;padding:0 14px;
    background:rgba(245,244,237,.95);backdrop-filter:blur(8px);
    border-bottom:1px solid var(--rule-strong)}
  .mbar-btn{font-family:var(--serif);font-size:.84rem;color:var(--brand);
    background:none;border:1px solid var(--rule-strong);border-radius:2px;
    padding:3px 10px;cursor:pointer;white-space:nowrap;flex:none;line-height:1.5}
  .mbar-title{font-size:.86rem;color:var(--ink-2);font-weight:600;
    overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;text-align:center}
  .mbar-search{display:block;position:sticky;top:46px;z-index:39;padding:8px 14px;
    background:var(--parchment);border-bottom:1px solid var(--rule-strong)}
  .mbar-search[hidden]{display:none}
  .drawer-backdrop{display:block;position:fixed;inset:0;z-index:55;
    background:rgba(20,20,19,.28)}
  .drawer-backdrop[hidden]{display:none}

  .shell{display:block;max-width:none;padding:0}
  .page{margin:24px auto 56px}
  .rail{position:fixed;top:0;left:0;bottom:0;z-index:60;width:min(308px,86vw);
    max-height:none;padding:18px 16px;background:var(--parchment);
    border-right:1px solid var(--rule-strong);
    transform:translateX(-104%);transition:transform .22s ease}
  .rail.open{transform:translateX(0);box-shadow:12px 0 36px -16px rgba(20,20,19,.26)}
  .rail-inner{max-height:100%;height:100%}
  .rail-close{display:inline-block}
  h1,h2,h3,.blk,.note-pitfall{scroll-margin-top:64px}
}

@media (max-width:760px){
  body{background:var(--parchment);font-size:16px;line-height:1.78}
  .page{margin:0;max-width:none;width:100%;padding:26px 18px 44px;
    border:0;border-radius:0;box-shadow:none}
  h1{font-size:1.56rem;margin-bottom:22px}
  h2{font-size:1.24rem;margin-top:2.4em;padding-top:1.2em}
  h3{font-size:1.12rem}
  .toc ol{grid-template-columns:1fr}
  .blk-concept,.blk-example,.blk-pitfall,.blk-practice{padding:.95em 1em 1em}
  h1 + .table-wrap table.tbl td:first-child{width:6.6em;font-size:.82em}
  table.tbl{font-size:.88em;table-layout:auto}
  table.tbl th,table.tbl td{padding:7px 9px}
  .cases{font-size:1rem;gap:2px;overflow-x:auto}
  .cases .brace{font-size:3.4em}
  .case-tbl td{padding:2px 6px}
  .case-tbl td.cond{padding-left:9px}
  /* 图内文字不随页面等比缩到看不清：保住约 10px 字号，改为图内横向滚动 */
  .fig svg{min-width:540px}
  pre.code{font-size:.8em}
  /* 长公式窄屏不撑破页面：整块横向滚动 */
  .math-display{margin:.9em 0}
  .math-display math,.cases math{font-size:1em}
}

@media print{
  @page{size:A4;margin:18mm 16mm}
  body{background:#fff;font-size:10.5pt;line-height:1.68;letter-spacing:.1pt}
  .mbar,.mbar-search,.drawer-backdrop,.rail,.ex-toggle{display:none !important}
  .shell{display:block;max-width:none;padding:0}
  .page{max-width:none;margin:0;padding:0;background:#fff;border:0;border-radius:0;box-shadow:none}
  .page.quiz-mode .blk-example .ex-sol,
  .page.quiz-mode .blk-example .ex-check,
  .blk-example.sol-collapsed .ex-sol,
  .blk-example.sol-collapsed .ex-check{display:block !important}
  .blk-concept,.blk-example,.blk-pitfall{background:#fff}
  .fig svg{min-width:0}
  .ex-stem .fig:not(.fig-spatial){margin:1em 0}
  .ex-stem .fig:not(.fig-spatial) svg{max-height:75mm}
  .fig-body{overflow:visible}
  .math-display{overflow:visible}
  .toc ol{grid-template-columns:1fr 1fr}
  .toc{page-break-after:always}
  h2,h3,h4,.blk-head,.ex-stem,.ex-part-label{page-break-after:avoid}
  .ex-part-label{display:block;width:max-content}
  .ex-part-body{break-before:avoid}
  /* 长例题不强加整体防断：只保护题干与复核段，允许长解答自然分页（避免上页大段留白） */
  .blk-example{page-break-inside:auto}
  .fig,table.tbl,.cases,.math-display,details,.blk-pitfall,.ex-stem,.ex-check{page-break-inside:avoid}
  /* 长 SOP（解题步骤）同理允许自然分页：整块 avoid 会让四五步的步骤卡整体跳页，
     一页只放得下一条步骤卡时页数虚高。块头由上面的 page-break-after:avoid 防孤行，
     列表项各自不断开。 */
  .blk-concept{page-break-inside:auto}
  .blk-concept li,.blk-concept .math-display{break-inside:avoid}
  a{color:var(--ink);border:0}
}
`;

/* ---------------- 离线原生交互脚本（搜索 / 导航 / 刷题模式 / 跨讲切换） ---------------- */
const SCRIPT = `
(function(){
  const page = document.getElementById('page');
  const rail = document.getElementById('rail');
  const backdrop = document.getElementById('drawerBackdrop');
  const navOpenBtn = document.getElementById('navOpenBtn');
  const navCloseBtn = document.getElementById('navCloseBtn');
  const mbarTitle = document.getElementById('mbarTitle');
  const mbarSearchBtn = document.getElementById('mbarSearchBtn');
  const mbarSearchBar = document.getElementById('mbarSearchBar');
  const lecSelect = document.getElementById('lecSelect');
  const quizBtn = document.getElementById('quizToggleBtn');
  const ansBtn = document.getElementById('ansToggleBtn');

  const railInput = document.getElementById('searchInput');
  const railClear = document.getElementById('searchClear');
  const railKbd = document.getElementById('searchKbd');
  const railMeta = document.getElementById('searchMeta');
  const railCount = document.getElementById('searchCount');
  const railPrev = document.getElementById('searchPrev');
  const railNext = document.getElementById('searchNext');
  const railResults = document.getElementById('searchResults');

  const mobInput = document.getElementById('mobSearchInput');
  const mobClear = document.getElementById('mobSearchClear');
  const mobMeta = document.getElementById('mobSearchMeta');
  const mobCount = document.getElementById('mobSearchCount');
  const mobPrev = document.getElementById('mobSearchPrev');
  const mobNext = document.getElementById('mobSearchNext');
  const mobResults = document.getElementById('mobSearchResults');

  const navLinks = Array.from(document.querySelectorAll('.rail-nav a'));
  const headings = navLinks
    .map((a) => ({ a, el: document.getElementById(a.getAttribute('href').slice(1)) }))
    .filter((x) => x.el);

  /* ---- 1. 跨讲义切换 ---- */
  if (lecSelect) {
    lecSelect.addEventListener('change', () => {
      if (lecSelect.value) window.location.href = lecSelect.value;
    });
  }

  /* ---- 2. 窄屏抽屉 ---- */
  function setDrawer(open) {
    rail.classList.toggle('open', open);
    backdrop.hidden = !open;
    if (navOpenBtn) navOpenBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (navOpenBtn) navOpenBtn.addEventListener('click', () => setDrawer(!rail.classList.contains('open')));
  if (navCloseBtn) navCloseBtn.addEventListener('click', () => setDrawer(false));
  if (backdrop) backdrop.addEventListener('click', () => setDrawer(false));
  navLinks.forEach((a) => a.addEventListener('click', () => {
    if (window.innerWidth <= 1159) setDrawer(false);
  }));

  /* ---- 3. 窄屏快捷搜索栏 ---- */
  if (mbarSearchBtn && mbarSearchBar) {
    mbarSearchBtn.addEventListener('click', () => {
      const opening = mbarSearchBar.hidden;
      mbarSearchBar.hidden = !opening;
      if (opening && mobInput) {
        mobInput.focus();
        mobInput.select();
      }
    });
  }

  /* ---- 4. 刷题模式（隐藏/显示全部例题解答）与单题开关 ---- */
  const exampleBlocks = Array.from(page.querySelectorAll('.blk-example.has-sol'));

  function syncExampleButton(ex) {
    const btn = ex.querySelector('.ex-toggle');
    if (!btn) return;
    const isQuiz = page.classList.contains('quiz-mode');
    const hidden = isQuiz ? !ex.classList.contains('sol-open') : ex.classList.contains('sol-collapsed');
    btn.textContent = hidden ? '查看解答' : '收起解答';
    btn.setAttribute('aria-expanded', String(!hidden));
  }

  exampleBlocks.forEach((ex) => {
    const btn = ex.querySelector('.ex-toggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (page.classList.contains('quiz-mode')) {
        ex.classList.toggle('sol-open');
      } else {
        ex.classList.toggle('sol-collapsed');
      }
      syncExampleButton(ex);
    });
  });

  if (quizBtn) {
    quizBtn.addEventListener('click', () => {
      const active = page.classList.toggle('quiz-mode');
      quizBtn.setAttribute('aria-pressed', String(active));
      quizBtn.textContent = active ? '显示例题解答' : '隐藏例题解答';
      exampleBlocks.forEach((ex) => {
        ex.classList.remove('sol-open', 'sol-collapsed');
        syncExampleButton(ex);
      });
    });
  }

  /* ---- 5. 一键展开/收起全部折叠答案 ---- */
  const detailsList = Array.from(page.querySelectorAll('details'));
  function syncAnsButton() {
    if (!ansBtn) return;
    const allOpen = detailsList.length > 0 && detailsList.every((d) => d.open);
    ansBtn.setAttribute('aria-pressed', String(allOpen));
    ansBtn.textContent = allOpen ? '收起全部答案' : '展开全部答案';
  }
  if (ansBtn) {
    ansBtn.addEventListener('click', () => {
      const openAll = !detailsList.every((d) => d.open);
      detailsList.forEach((d) => { d.open = openAll; });
      syncAnsButton();
    });
    detailsList.forEach((d) => d.addEventListener('toggle', syncAnsButton));
    syncAnsButton();
  }

  /* ---- 6. ScrollSpy（目录高亮 + 窄屏顶部当前节名） ---- */
  let spyTick = false;
  function updateSpy() {
    spyTick = false;
    if (!headings.length) return;
    const offset = window.innerWidth <= 1159 ? 88 : 56;
    let cur = headings[0];
    for (const h of headings) {
      if (h.el.getBoundingClientRect().top <= offset) cur = h;
      else break;
    }
    navLinks.forEach((a) => a.classList.toggle('active', a === cur.a));
    if (mbarTitle) mbarTitle.textContent = cur.a.textContent.trim();
  }
  window.addEventListener('scroll', () => {
    if (!spyTick) { spyTick = true; requestAnimationFrame(updateSpy); }
  }, { passive: true });
  updateSpy();

  /* ---- 7. 离线全文搜索（支持 1:1 符号归一化、高亮、自动展开折叠、步进跳转） ---- */
  const KIND_LABELS = { concept: '知识点', example: '例题', pitfall: '易错', practice: '练习', heading: '章节' };
  let marks = [];
  let activeIdx = -1;

  // 等长归一化：把全角/数学减号统一为半角，保证索引 1:1 对应原文
  function norm(str) {
    return str.toLowerCase().replace(/[−–—]/g, '-');
  }

  function clearMarks() {
    for (const m of marks) {
      // 整块高亮的 <math> 只摘类名，不能被展开成文本节点（会毁掉 MathML 渲染树）
      if (m.classList && m.classList.contains('hl-math')) {
        m.classList.remove('hl-math', 'hl-active');
        continue;
      }
      const parent = m.parentNode;
      if (!parent) continue;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    }
    marks = [];
    activeIdx = -1;
  }

  function revealAncestor(el) {
    let cur = el;
    while (cur && cur !== page) {
      if (cur.tagName === 'DETAILS' && !cur.open) cur.open = true;
      if (cur.classList && cur.classList.contains('blk-example')) {
        if (page.classList.contains('quiz-mode')) cur.classList.add('sol-open');
        else cur.classList.remove('sol-collapsed');
        syncExampleButton(cur);
      }
      cur = cur.parentElement;
    }
    syncAnsButton();
  }

  function nearestContext(node) {
    const el = node.parentElement;
    const blk = el.closest('.blk, .note-pitfall');
    if (blk) {
      const kind = blk.getAttribute('data-kind') || 'concept';
      return { kind, title: blk.getAttribute('data-label') || KIND_LABELS[kind] };
    }
    let prev = el.closest('h2, h3');
    if (!prev) {
      for (let i = headings.length - 1; i >= 0; i--) {
        if (headings[i].el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) {
          prev = headings[i].el;
          break;
        }
      }
    }
    return { kind: 'heading', title: prev ? prev.textContent.trim() : document.title };
  }

  function makeSnippet(text, start, len) {
    const s = Math.max(0, start - 16);
    const e = Math.min(text.length, start + len + 26);
    const pre = (s > 0 ? '…' : '') + text.slice(s, start);
    const hit = text.slice(start, start + len);
    const post = text.slice(start + len, e) + (e < text.length ? '…' : '');
    const esc = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return esc(pre) + '<mark>' + esc(hit) + '</mark>' + esc(post);
  }

  function renderResultPanels(items) {
    const html = items.length
      ? items.slice(0, 30).map((it) =>
          '<button type="button" class="search-item" data-mark="' + it.markIdx + '">' +
          '<div class="search-item-head">' +
          '<span class="search-badge kind-' + it.kind + '">' + (KIND_LABELS[it.kind] || '正文') + '</span>' +
          '<span class="search-item-title">' + it.title.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>' +
          '</div>' +
          '<div class="search-snippet">' + it.snippet + '</div>' +
          '</button>'
        ).join('')
      : '<div class="search-empty">未找到匹配内容</div>';

    [railResults, mobResults].forEach((panel) => {
      if (!panel) return;
      panel.innerHTML = html;
      panel.hidden = false;
      panel.querySelectorAll('.search-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          jumpToMark(Number(btn.getAttribute('data-mark')));
          if (window.innerWidth <= 1159) setDrawer(false);
        });
      });
    });
  }

  function jumpToMark(idx) {
    if (!marks.length) return;
    const prev = marks[activeIdx];
    if (prev) prev.classList.remove('hl-active');
    activeIdx = ((idx % marks.length) + marks.length) % marks.length;
    const target = marks[activeIdx];
    revealAncestor(target);
    target.classList.add('hl-active');
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    updateSearchCounters();
  }

  function updateSearchCounters() {
    const text = marks.length ? (activeIdx + 1) + ' / ' + marks.length : '0 处';
    if (railCount) railCount.textContent = text;
    if (mobCount) mobCount.textContent = text;
  }

  function runSearch(rawQuery) {
    clearMarks();
    const q = norm(rawQuery.trim());

    if (railInput && railInput.value !== rawQuery) railInput.value = rawQuery;
    if (mobInput && mobInput.value !== rawQuery) mobInput.value = rawQuery;

    const empty = !q;
    if (railClear) railClear.hidden = empty;
    if (railKbd) railKbd.hidden = !empty;
    if (mobClear) mobClear.hidden = empty;
    if (railMeta) railMeta.hidden = empty;
    if (mobMeta) mobMeta.hidden = empty;
    if (empty) {
      if (railResults) railResults.hidden = true;
      if (mobResults) mobResults.hidden = true;
      return;
    }

    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest('svg, script, style, button, math, .toc, .footer, .eyebrow')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    const items = [];
    for (const node of nodes) {
      const orig = node.nodeValue;
      const normalized = norm(orig);
      let pos = normalized.indexOf(q);
      if (pos === -1) continue;

      const frag = document.createDocumentFragment();
      let cursor = 0;
      const ctxInfo = nearestContext(node);
      while (pos !== -1) {
        if (pos > cursor) frag.appendChild(document.createTextNode(orig.slice(cursor, pos)));
        const m = document.createElement('mark');
        m.className = 'hl';
        m.textContent = orig.slice(pos, pos + q.length);
        const markIdx = marks.push(m) - 1;
        if (items.length < 30 && (items.length === 0 || items[items.length - 1].title !== ctxInfo.title || pos === normalized.indexOf(q))) {
          items.push({ markIdx, kind: ctxInfo.kind, title: ctxInfo.title, snippet: makeSnippet(orig, pos, q.length) });
        }
        frag.appendChild(m);
        cursor = pos + q.length;
        pos = normalized.indexOf(q, cursor);
      }
      if (cursor < orig.length) frag.appendChild(document.createTextNode(orig.slice(cursor)));
      node.parentNode.replaceChild(frag, node);
    }

    // 公式整块高亮：文本节点已跳过 <math> 内部，改对整个 <math> 加类（避免 <mark> 破坏 MathML）
    for (const mel of page.querySelectorAll('math')) {
      const nt = norm(mel.textContent);
      const pos = nt.indexOf(q);
      if (pos === -1) continue;
      mel.classList.add('hl-math');
      const markIdx = marks.push(mel) - 1;
      if (items.length < 30) {
        const ctxInfo = nearestContext(mel);
        items.push({ markIdx, kind: ctxInfo.kind, title: ctxInfo.title, snippet: makeSnippet(nt, pos, q.length) });
      }
    }

    renderResultPanels(items);
    if (marks.length) {
      activeIdx = 0;
      marks[0].classList.add('hl-active');
    }
    updateSearchCounters();
  }

  let debounceTimer = null;
  function onInput(val) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => runSearch(val), 110);
  }
  if (railInput) {
    railInput.addEventListener('input', (e) => onInput(e.target.value));
    railInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && marks.length) { e.preventDefault(); jumpToMark(activeIdx + (e.shiftKey ? -1 : 1)); }
      if (e.key === 'Escape') { runSearch(''); railInput.blur(); }
    });
  }
  if (mobInput) {
    mobInput.addEventListener('input', (e) => onInput(e.target.value));
    mobInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && marks.length) { e.preventDefault(); jumpToMark(activeIdx + (e.shiftKey ? -1 : 1)); }
      if (e.key === 'Escape') { runSearch(''); mbarSearchBar.hidden = true; }
    });
  }
  if (railClear) railClear.addEventListener('click', () => { runSearch(''); railInput.focus(); });
  if (mobClear) mobClear.addEventListener('click', () => { runSearch(''); mobInput.focus(); });
  if (railPrev) railPrev.addEventListener('click', () => jumpToMark(activeIdx - 1));
  if (railNext) railNext.addEventListener('click', () => jumpToMark(activeIdx + 1));
  if (mobPrev) mobPrev.addEventListener('click', () => jumpToMark(activeIdx - 1));
  if (mobNext) mobNext.addEventListener('click', () => jumpToMark(activeIdx + 1));

  /* 全局快捷键：/ 或 Ctrl+K 聚焦搜索；Esc 收起 */
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      if (window.innerWidth <= 1159) {
        if (mbarSearchBar) mbarSearchBar.hidden = false;
        if (mobInput) { mobInput.focus(); mobInput.select(); }
      } else if (railInput) {
        railInput.focus();
        railInput.select();
      }
    } else if (e.key === 'Escape' && rail.classList.contains('open')) {
      setDrawer(false);
    }
  });
})();
`;

/* ---------------- 文档装配 ---------------- */
function collectLectures() {
  const topics = [
    ['manuscript/math', '数学'],
    ['manuscript/physics', '物理'],
  ];
  const list = [];
  for (const [rel, subject] of topics) {
    const dir = resolve(root, rel);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
      const file = join(dir, f);
      const raw = readFileSync(file, 'utf8');
      const titleLine = raw.replace(/\r\n/g, '\n').split('\n').find((l) => /^#\s+/.test(l)) || '# 未命名讲义';
      const title = titleLine.replace(/^#\s+/, '').trim();
      const shortTitle = title.split(/[：:]/)[0].trim();
      list.push({
        file,
        subject,
        id: f.match(/^([MP]-\d+)/)?.[1] ?? f.replace(/\.md$/, ''),
        name: f,
        href: f.replace(/\.md$/, '.html'),
        title,
        shortTitle,
      });
    }
  }
  return list;
}

function build(item, lectures) {
  const { file, subject, name, href, title, shortTitle } = item;
  const dir = dirname(file);
  const raw = readFileSync(file, 'utf8');
  const lines = raw.replace(/\r\n/g, '\n').split('\n');

  const ctx = { dir, toc: [], nav: [], blocks: [], figures: 0, spatial: false, missing: [], hIndex: 0, blkIndex: 0, mathErrors: [] };
  ctxRef = ctx;
  const body = renderBlocks(lines, ctx);
  ctxRef = null;

  const toc = ctx.toc.length
    ? `<nav class="toc"><h3>本讲目录</h3><ol>${ctx.toc
        .map((t) => `<li><a href="#${t.id}">${escapeHtml(t.text)}</a></li>`)
        .join('')}</ol></nav>`
    : '';

  // 目录排在封面信息表之后，读者不必滚到底部才看见结构
  const metaEnd = body.indexOf('</table></div>');
  const lead =
    metaEnd > -1
      ? body.slice(0, metaEnd + '</table></div>'.length) + '\n' + toc + body.slice(metaEnd + '</table></div>'.length)
      : toc + body;

  const eyebrow = subject
    ? `<p class="eyebrow"><span class="bar" aria-hidden="true"></span>分层讲义 · ${escapeHtml(subject)}</p>`
    : '';

  // 跨讲下拉按学科分组（<optgroup>），扩展到 31 讲依然清晰
  const lectureOptions = ['数学', '物理']
    .map((subj) => {
      const items = lectures.filter((l) => l.subject === subj);
      if (!items.length) return '';
      return `<optgroup label="${subj}">${items
        .map((l) => `<option value="./${escapeHtml(l.href)}"${l.href === href ? ' selected' : ''}>${escapeHtml(l.id)} · ${escapeHtml(l.shortTitle)}</option>`)
        .join('')}</optgroup>`;
    })
    .join('');

  const railNavItems = ctx.nav
    .map((n) => `<li><a class="lv${n.level}" href="#${n.id}">${escapeHtml(n.text)}</a></li>`)
    .join('');

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${CSS}${ctx.spatial ? SPATIAL_CSS : ''}</style>
</head>
<body>
<header class="mbar" aria-label="快捷导航栏">
  <button class="mbar-btn" id="navOpenBtn" type="button" aria-label="打开目录" aria-expanded="false">☰ 目录</button>
  <span class="mbar-title" id="mbarTitle">${escapeHtml(shortTitle)}</span>
  <button class="mbar-btn" id="mbarSearchBtn" type="button" aria-label="搜索讲义">搜索</button>
</header>
<div class="mbar-search" id="mbarSearchBar" hidden>
  <div class="search-box">
    <input class="search-input" id="mobSearchInput" type="search" placeholder="搜知识点、例题、易错点…" autocomplete="off" aria-label="搜索讲义">
    <button class="search-clear" id="mobSearchClear" type="button" aria-label="清空" hidden>×</button>
  </div>
  <div class="search-meta" id="mobSearchMeta" hidden>
    <span id="mobSearchCount">0 处</span>
    <div class="search-step">
      <button type="button" id="mobSearchPrev" aria-label="上一处">↑</button>
      <button type="button" id="mobSearchNext" aria-label="下一处">↓</button>
    </div>
  </div>
  <div class="search-results" id="mobSearchResults" hidden></div>
</div>
<div class="drawer-backdrop" id="drawerBackdrop" hidden></div>

<div class="shell">
  <aside class="rail" id="rail" aria-label="讲义导航">
    <div class="rail-inner">
      <div class="rail-top">
        <span class="rail-brand"><span class="bar" aria-hidden="true"></span>分层讲义</span>
        <button class="rail-close" id="navCloseBtn" type="button">关闭</button>
      </div>
      <div class="rail-switch">
        <a class="rail-all" href="./index.html">← 全部讲义</a>
        <label class="rail-label" for="lecSelect">切换讲义</label>
        <select class="lec-select" id="lecSelect">${lectureOptions}</select>
      </div>
      <div class="rail-search">
        <div class="search-box">
          <input class="search-input" id="searchInput" type="search" placeholder="搜索本讲内容…" autocomplete="off" aria-label="搜索本讲内容">
          <span class="search-kbd" id="searchKbd">/</span>
          <button class="search-clear" id="searchClear" type="button" aria-label="清空" hidden>×</button>
        </div>
        <div class="search-meta" id="searchMeta" hidden>
          <span id="searchCount">0 处</span>
          <div class="search-step">
            <button type="button" id="searchPrev" aria-label="上一处">↑</button>
            <button type="button" id="searchNext" aria-label="下一处">↓</button>
          </div>
        </div>
        <div class="search-results" id="searchResults" hidden></div>
      </div>
      <div class="rail-tools">
        <button class="tool-btn" id="quizToggleBtn" type="button" aria-pressed="false">隐藏例题解答</button>
        <button class="tool-btn" id="ansToggleBtn" type="button" aria-pressed="false">展开全部答案</button>
      </div>
      <nav class="rail-nav" aria-label="章节导航">
        <ul>${railNavItems}</ul>
      </nav>
      <div class="rail-foot">
        <a href="#top">↑ 返回顶部</a>
        <span>按 / 检索</span>
      </div>
    </div>
  </aside>

  <main class="page" id="page">
    <a id="top"></a>
    ${eyebrow}
    ${lead}
    <section class="footer">
      <p>本讲为原创讲义，正文、例题、变式与配图由本项目编写与复算；参考资料仅作定位与术语核对，不复制原文与题图。来源登记见 <code>sources/registry.json</code>，复算记录见 <code>checks/</code>。</p>
      <p>构建：<code>node lecture_notes/scripts/build.mjs</code> · 源文件：<code>manuscript/${name.replace(/\.md$/, '')}.md</code> · ${new Date().toISOString().slice(0, 10)}</p>
    </section>
  </main>
</div>
<script>${SCRIPT}</script>
${ctx.spatial ? `<script>(${mountSpatialViews})(${spatialFrame});</script>` : ''}
</body>
</html>`;

  const outDir = resolve(root, 'deliverables');
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, href);
  writeFileSync(outFile, html, 'utf8');

  return {
    subject,
    name,
    href,
    title,
    outFile,
    toc: ctx.toc.length,
    blocks: ctx.blocks.length,
    figures: ctx.figures,
    missing: ctx.missing,
    mathErrors: ctx.mathErrors,
    bytes: html.length,
  };
}

/* ---------------- 总目录页（方案 6）：读 outline.json + progress.json 自动生成 ---------------- */

const INDEX_CSS = `
:root{
  --parchment:#f5f4ed; --ivory:#faf9f5; --ground:#e9e6dc;
  --ink:#141413; --ink-2:#3d3d3a; --ink-3:#504e49; --ink-4:#6b6a64;
  --brand:#1B365D; --brand-tint:#EEF2F7; --tag-bg:#E4ECF5;
  --rule:#e8e6dc; --rule-soft:#e5e3d8; --rule-strong:#d8d4c4;
  --warn:#8b4513; --warn-bg:#f0e0d8;
  --serif:"Songti SC","STSong","SimSun",Georgia,"Times New Roman",serif;
  --mono:"JetBrains Mono",Consolas,"SF Mono","Courier New",monospace;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--ground);color:var(--ink);font-family:var(--serif);
  font-size:17px;line-height:1.8;letter-spacing:.02em;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:48px 20px 72px}
.eyebrow{display:flex;align-items:center;gap:10px;font-size:.78rem;color:var(--brand);
  letter-spacing:.2em;font-weight:600;margin:0 0 10px}
.eyebrow .bar{width:18px;height:1px;background:var(--brand)}
h1{font-size:1.7rem;line-height:1.35;font-weight:700;margin:0 0 8px}
.lead{color:var(--ink-3);margin:0 0 20px}
.lead b{color:var(--ink);font-weight:600}

/* 筛选栏 */
.filters{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;
  padding:12px 14px;border:1px solid var(--rule-strong);border-radius:2px;
  background:var(--parchment);margin-bottom:6px}
.fgroup{display:flex;align-items:center;gap:4px}
.flabel{font-size:.72rem;color:var(--ink-4);letter-spacing:.12em;margin-right:2px}
.fbtn{background:none;border:1px solid transparent;border-radius:2px;cursor:pointer;
  font-family:var(--serif);font-size:.82rem;color:var(--ink-2);padding:2px 9px}
.fbtn:hover{border-color:var(--rule-strong)}
.fbtn[aria-pressed="true"]{background:var(--brand-tint);color:var(--brand);
  border-color:var(--brand);font-weight:600}
.fsearch{flex:1;min-width:180px;display:flex;align-items:center;gap:6px}
.finput{flex:1;font-family:var(--serif);font-size:.85rem;color:var(--ink);
  background:var(--ivory);border:1px solid var(--rule-strong);border-radius:2px;padding:5px 10px}
.finput::placeholder{color:var(--ink-4)}
.finput:focus{outline:none;border-color:var(--brand)}
.kbd{font-family:var(--mono);font-size:.72rem;color:var(--ink-4);
  border:1px solid var(--rule-strong);border-radius:2px;padding:0 5px;background:var(--parchment)}
.count{font-size:.8rem;color:var(--ink-4);margin:8px 2px 26px}

/* 主线卡片 */
.group-title{display:flex;align-items:center;gap:10px;font-size:1.02rem;font-weight:700;
  margin:30px 0 12px;scroll-margin-top:24px}
.group-title .bar{width:16px;height:1px;background:var(--brand)}
.track{background:var(--parchment);border:1px solid var(--rule);border-radius:2px;
  padding:16px 20px 14px;margin-bottom:12px;
  box-shadow:0 1px 1px rgba(20,20,19,.04)}
.t-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.t-id{font-family:var(--mono);font-size:.82rem;font-weight:600;color:var(--brand);
  letter-spacing:.06em}
.t-title{font-weight:600;font-size:1.02rem}
.t-head .spacer{flex:1}
.tag{font-size:.72rem;padding:1px 8px;border-radius:2px;white-space:nowrap;letter-spacing:.06em}
.tag.st-done{background:var(--brand-tint);color:var(--brand);border:1px solid var(--brand)}
.tag.st-doing{background:var(--warn-bg);color:var(--warn);border:1px solid var(--warn)}
.tag.st-todo{background:var(--ivory);color:var(--ink-4);border:1px solid var(--rule-strong)}
.t-meta{font-size:.8rem;color:var(--ink-4);margin:4px 0 0}
.t-goals{margin:8px 0 0;font-size:.9rem}
.t-goals summary{cursor:pointer;color:var(--ink-3);font-size:.86rem;user-select:none}
.t-goals summary:hover{color:var(--brand)}
.t-goals ul{margin:8px 0 2px;padding-left:0;list-style:none}
.t-goals li{display:flex;gap:10px;padding:5px 0;border-top:1px solid var(--rule-soft);line-height:1.65}
.t-goals .lname{flex:none;width:62px;color:var(--brand);font-size:.82rem;padding-top:2px}
.t-goals .lgoal{flex:1;color:var(--ink-2)}
.t-pre{font-size:.84rem;color:var(--ink-3);margin:8px 0 0}
.t-pre a{color:var(--brand)}
.t-pre .pre-todo{color:var(--ink-4)}
.t-act{margin:10px 0 0;font-size:.92rem}
.t-act a{color:var(--brand);text-decoration:none;border-bottom:1px solid var(--brand);padding-bottom:1px}
.t-act a:hover{background:var(--brand-tint)}
.t-act .t-none{color:var(--ink-4);font-size:.86rem}
footer{margin-top:44px;padding-top:14px;border-top:1px solid var(--rule-strong);
  font-size:.78rem;color:var(--ink-4)}
footer code{font-family:var(--mono);font-size:.74rem}
@media (max-width:560px){
  .wrap{padding:30px 14px 56px}
  .page-pad{padding:0}
  .t-goals li{flex-direction:column;gap:2px}
}
@media print{
  body{background:#fff}
  .filters,.kbd{display:none}
  .track{box-shadow:none;break-inside:avoid}
}
`;

const LAYER_NAMES = { L0: '前置补习', L1: '课内基础', L2: '高考综合', L3: '选读拓展' };

/** 状态三桶：已验证 / 编写中（编写中·待复核·受阻）/ 未开始 */
function statusBucket(status) {
  if (status === '已验证') return { key: 'done', label: '已验证', cls: 'st-done' };
  if (status && status !== '未开始') return { key: 'doing', label: status, cls: 'st-doing' };
  return { key: 'todo', label: '未开始', cls: 'st-todo' };
}

function buildIndex(lectures) {
  const outlinePath = resolve(root, '..', 'docs', 'handout', 'outline.json');
  const outline = JSON.parse(readFileSync(outlinePath, 'utf8'));
  let progress = { knowledgePoints: [] };
  const progressPath = resolve(root, 'state', 'progress.json');
  if (existsSync(progressPath)) progress = JSON.parse(readFileSync(progressPath, 'utf8'));
  const statusById = new Map(progress.knowledgePoints.map((k) => [k.id, k.status]));
  const hrefById = new Map(lectures.map((l) => [l.id, l.href]));

  const bucketOf = (id) => statusBucket(statusById.get(id));
  const counts = { done: 0, doing: 0, todo: 0 };
  for (const t of outline.tracks) counts[bucketOf(t.id).key]++;

  const groups = ['math', 'physics'].map((subj) => {
    const tracks = outline.tracks.filter((t) => t.subject === subj);
    if (!tracks.length) return '';
    const subjectLabel = subj === 'math' ? '数学' : '物理';
    const cards = tracks.map((t) => {
      const st = bucketOf(t.id);
      const goals = ['L0', 'L1', 'L2', 'L3']
        .filter((k) => t.layers?.[k]?.goal)
        .map((k) => `<li><span class="lname">${LAYER_NAMES[k]}</span><span class="lgoal">${escapeHtml(t.layers[k].goal)}</span></li>`)
        .join('');
      const searchText = escapeHtml(
        [t.id, t.title, t.curriculum, `批次${t.batch}`, subjectLabel,
          ...Object.values(t.layers ?? {}).map((l) => l.goal ?? ''), ...(t.prereq ?? [])].join(' '),
      );
      const prereq = (t.prereq ?? []).length
        ? `<p class="t-pre">先修：${t.prereq.map((pid) => hrefById.has(pid)
            ? `<a href="./${escapeHtml(hrefById.get(pid))}">${escapeHtml(pid)}</a>`
            : `<span class="pre-todo">${escapeHtml(pid)}（未开始）</span>`).join('、')}</p>`
        : '';
      const action = hrefById.has(t.id)
        ? `<a href="./${escapeHtml(hrefById.get(t.id))}">阅读本讲 →</a>`
        : `<span class="t-none">未开始，暂无成品</span>`;
      return `<section class="track" data-subject="${subj}" data-bucket="${st.key}" data-text="${searchText}">
  <div class="t-head">
    <span class="t-id">${escapeHtml(t.id)}</span>
    <span class="t-title">${escapeHtml(t.title)}</span>
    <span class="spacer"></span>
    <span class="tag ${st.cls}">${st.label}</span>
  </div>
  <p class="t-meta">${escapeHtml(t.curriculum)} · 批次 ${t.batch} · ${subjectLabel}</p>
  <details class="t-goals"><summary>四层目标摘要</summary><ul>${goals}</ul></details>
  ${prereq}
  <p class="t-act">${action}</p>
</section>`;
    }).join('\n');
    return `<h2 class="group-title" id="g-${subj}"><span class="bar" aria-hidden="true"></span>${subjectLabel}主线（${tracks.length} 条）</h2>\n${cards}`;
  }).join('\n');

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>分层讲义 · 总目录</title>
<style>${INDEX_CSS}</style>
</head>
<body>
<div class="wrap">
  <header>
    <p class="eyebrow"><span class="bar" aria-hidden="true"></span>分层讲义 · 总目录</p>
    <h1>${escapeHtml(outline.title)}</h1>
    <p class="lead">共 <b>${outline.tracks.length}</b> 条主线，每条一个知识点四层进阶。当前 <b>已验证 ${counts.done}</b> · 编写中 ${counts.doing} · 未开始 ${counts.todo}。</p>
    <div class="filters" role="group" aria-label="筛选">
      <div class="fgroup" id="fSubject">
        <span class="flabel">学科</span>
        <button class="fbtn" data-f="subject" data-v="all" aria-pressed="true" type="button">全部</button>
        <button class="fbtn" data-f="subject" data-v="math" aria-pressed="false" type="button">数学</button>
        <button class="fbtn" data-f="subject" data-v="physics" aria-pressed="false" type="button">物理</button>
      </div>
      <div class="fgroup" id="fStatus">
        <span class="flabel">状态</span>
        <button class="fbtn" data-f="status" data-v="all" aria-pressed="true" type="button">全部</button>
        <button class="fbtn" data-f="status" data-v="done" aria-pressed="false" type="button">已验证</button>
        <button class="fbtn" data-f="status" data-v="doing" aria-pressed="false" type="button">编写中</button>
        <button class="fbtn" data-f="status" data-v="todo" aria-pressed="false" type="button">未开始</button>
      </div>
      <div class="fsearch">
        <input class="finput" id="q" type="search" placeholder="搜主线编号、标题、知识点、先修…" autocomplete="off" aria-label="搜索主线">
        <span class="kbd">/</span>
      </div>
    </div>
    <p class="count" id="count"></p>
  </header>
  <main id="list">
${groups}
  </main>
  <footer>
    <p>总目录由 <code>node lecture_notes/scripts/build.mjs</code> 自动生成（数据源 <code>docs/handout/outline.json</code> + <code>state/progress.json</code>），不要手改。成品讲义见同目录各 HTML；状态以 <code>state/progress.json</code> 为准。</p>
    <p>${new Date().toISOString().slice(0, 10)}</p>
  </footer>
</div>
<script>
(function () {
  'use strict';
  var state = { subject: 'all', status: 'all', q: '' };
  var tracks = Array.prototype.slice.call(document.querySelectorAll('.track'));
  var groupTitles = Array.prototype.slice.call(document.querySelectorAll('.group-title'));
  var count = document.getElementById('count');
  var input = document.getElementById('q');

  function visible(el) { return el.style.display !== 'none'; }
  function apply() {
    var n = 0;
    tracks.forEach(function (t) {
      var ok = (state.subject === 'all' || t.dataset.subject === state.subject)
        && (state.status === 'all' || t.dataset.bucket === state.status)
        && (!state.q || t.dataset.text.toLowerCase().indexOf(state.q) !== -1);
      t.style.display = ok ? '' : 'none';
      if (ok) n++;
    });
    groupTitles.forEach(function (g) {
      var subj = g.id === 'g-math' ? 'math' : 'physics';
      var any = tracks.some(function (t) {
        return t.dataset.subject === subj && visible(t);
      });
      g.style.display = any ? '' : 'none';
    });
    count.textContent = '显示 ' + n + ' / ' + tracks.length + ' 条主线';
  }
  document.querySelectorAll('.fbtn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.dataset.f;
      state[key] = btn.dataset.v;
      document.querySelectorAll('.fbtn[data-f="' + key + '"]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      apply();
    });
  });
  input.addEventListener('input', function () {
    state.q = input.value.trim().toLowerCase();
    apply();
  });
  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      input.focus();
      input.select();
    } else if (e.key === 'Escape' && document.activeElement === input) {
      input.value = '';
      state.q = '';
      apply();
      input.blur();
    }
  });
  apply();
})();
</script>
</body>
</html>`;

  const outDir = resolve(root, 'deliverables');
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, 'index.html');
  writeFileSync(outFile, html, 'utf8');
  return outFile;
}

const lectures = collectLectures();
const results = lectures.map((item) => build(item, lectures));
const indexFile = buildIndex(lectures);

if (!quiet) {
  for (const r of results) {
    console.log(`${r.subject} | ${r.name} → deliverables/${r.href}`);
    console.log(`  ${r.figures} 图 / 目录 ${r.toc} 项 / 语义块 ${r.blocks} 处 / ${(r.bytes / 1024).toFixed(1)} KB`);
    if (r.missing.length) console.log(`  ! 缺图：${r.missing.join('、')}`);
    for (const me of r.mathErrors) console.log(`  ! 公式解析失败：${me.message}（${me.tex.slice(0, 40)}…）`);
    if (r.mathErrors.length) console.log(`  ! 共 ${r.mathErrors.length} 处公式错误，已在成品中以 .math-error 标出`);
  }
  console.log(`总目录 → deliverables/index.html（${(readFileSync(indexFile, 'utf8').length / 1024).toFixed(1)} KB）`);
  console.log(`\n共 ${results.length} 讲。`);
}
process.exitCode = results.some((r) => r.mathErrors.length || r.missing.length) ? 1 : 0;
