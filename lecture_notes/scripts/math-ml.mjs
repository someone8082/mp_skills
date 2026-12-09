// LaTeX 子集 → 原生 MathML 编译器（零依赖，构建期运行）。
// 支持范围见 docs/handout/scaling-plan.md 方案 1：
//   上下标 x^2 / a_{n+1} / x_1^2 / \lim_{x \to c^-} / \sum_{i=1}^{n}
//   \frac \sqrt \sqrt[n] \vec \overrightarrow \overline \bar \left...\right（含 [] | \| \{）
//   \begin{cases}...\end{cases}（与 ```cases 双向兼容）
//   希腊字母、\pm \times \cdot \le \ge \ne \approx \equiv \in \cup \cap \to \Rightarrow 等
//   集合与数理符号：\subset \subseteq \supset \supseteq \not\subset \nsubseteq \mid \square
//   反三角：\arcsin \arccos \arctan（按函数名补细空格）
//   \text{...} \mathrm{...} \mathbf{...} \mathbb{...}
// 解析失败抛 TexError（带位置与原因），由 build.mjs 转成可见的 .math-error 标记，不中断构建。

export class TexError extends Error {}

/* ---------------- 符号表 ---------------- */

// 渲染为 <mo> 的运算/关系符
const MO_SYMBOLS = {
  pm: '±', mp: '∓', times: '×', div: '÷', cdot: '⋅', ast: '∗', circ: '°',
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', ll: '≪', gg: '≫',
  approx: '≈', equiv: '≡', propto: '∝', sim: '∼', cong: '≅',
  in: '∈', notin: '∉', ni: '∋', subset: '⊂', superset: '⊃', supset: '⊃',
  subseteq: '⊆', supseteq: '⊇', nsubseteq: '⊈', nsupseteq: '⊉', subsetneq: '⊊', supsetneq: '⊋',
  cup: '∪', cap: '∩', setminus: '∖', complement: '∁',
  mid: '∣', nmid: '∤', vert: '|', Vert: '‖',
  emptyset: '∅', varnothing: '∅', square: '□', Box: '□', land: '∧', lor: '∨', neg: '¬',
  to: '→', rightarrow: '→', leftarrow: '←', leftrightarrow: '↔', Rightarrow: '⇒', nRightarrow: '⇏',
  Leftarrow: '⇐', Leftrightarrow: '⇔', iff: '⇔', implies: '⟹', mapsto: '↦',
  longrightarrow: '⟶', Longrightarrow: '⟹', longleftarrow: '⟵', Longleftarrow: '⟸',
  infty: '∞', nabla: '∇', partial: '∂', perp: '⊥', parallel: '∥',
  angle: '∠', triangle: '△', odot: '⊙', forall: '∀', exists: '∃',
  cdots: '⋯', ldots: '…', dots: '…', vdots: '⋮',
  langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉',
  '{': '{', '}': '}', '|': '‖', '||': '‖',
  '%': '%', '&': '&', '#': '#', '_': '_',
};

// 渲染为 <mi mathvariant="normal">（正体）的函数名
const FUNCS = {
  sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc',
  arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan',
  log: 'log', ln: 'ln', lg: 'lg', exp: 'exp',
  max: 'max', min: 'min', sup: 'sup', inf: 'inf', lim: 'lim',
};

// \not 后接的否定关系符（2026-12-05）：预组合字符优先，避免 U+0338 叠加在
// 部分字体下渲染成错位斜线。未列入者直接报错，不静默错渲染。
const NEGATED = {
  subset: '⊄', supset: '⊅', subseteq: '⊈', supseteq: '⊉',
  in: '∉', ni: '∌', mid: '∤', parallel: '∦',
  equiv: '≢', sim: '≁', approx: '≉', cong: '≇', exists: '∄',
};
const NEGATED_CHAR = { '=': '≠', '<': '≮', '>': '≯', '|': '∤', '∈': '∉' };

// 大算子（带上下标时放 under/over）
const BIGOPS = { sum: '∑', prod: '∏', coprod: '∐', bigcup: '⋃', bigcap: '⋂' };

// 小写希腊字母 → 斜体 mi；大写 → 正体 mi
const GREEK_LOWER = new Set(['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'zeta',
  'eta', 'theta', 'vartheta', 'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'pi', 'varpi',
  'rho', 'varrho', 'sigma', 'varsigma', 'tau', 'upsilon', 'phi', 'varphi', 'chi', 'psi', 'omega']);
const GREEK_UPPER = new Set(['Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma',
  'Upsilon', 'Phi', 'Psi', 'Omega']);
const GREEK_MAP = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ',
  rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ',
  phi: 'φ', varphi: 'ϕ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
};

const SPACES = { ' ': '0.278em', ',': '0.167em', ':': '0.222em', ';': '0.278em', quad: '1em', qquad: '2em' };

// 函数名与相邻符号之间的细空格（2026-12-05）：MathML 不会自动为 <mi>sin</mi> 补间隙，
// `mg\sin\theta` 会渲染成「mgsinθ」。规则：
//   · 变量/数字/闭括号之后紧跟函数名 → 函数名前补 0.167em；
//   · 函数名（含其上下标）之后若不是括号开符或显式空格 → 参数前补 0.167em。
const THIN_SPACE = '<mspace width="0.167em"/>';
const BARS = { '|': '|', vert: '|', Vert: '‖', lvert: '|', rvert: '|',
  lVert: '‖', rVert: '‖', '||': '‖' };

function barToken(t) {
  if (t?.type === 'char' && t.value === '|') return '|';
  if (t?.type !== 'cmd') return null;
  if (t.name === '|') return '||';
  return Object.hasOwn(BARS, t.name) ? t.name : null;
}

function delimiter(glyph, form) {
  if (glyph === '.') return '';
  const bar = glyph === '|' || glyph === '‖';
  return '<mo' + (bar ? ' form="' + form + '"' : '') + ' fence="true" stretchy="true"'
    + (bar ? ' symmetric="true"' : '') + '>' + escapeXml(glyph) + '</mo>';
}

function barGroup(glyph, nodes) {
  return '<mrow>' + delimiter(glyph, 'prefix') + nodes.join('') + delimiter(glyph, 'postfix') + '</mrow>';
}
// 前一个原子以「操作数」收尾时才补空格（开括号、运算符之后不补）
const OPERAND_TAIL = /<\/(?:mi|mn|msup|msub|msubsup|mfrac|msqrt|mroot|mrow|mover|munder|munderover|mtable|mtext)>$/;

function endsWithOperand(html) {
  if (!html) return false;
  if (OPERAND_TAIL.test(html)) return true;
  // <mo> 收尾：只有闭定界符与常数符号算操作数（`)`、`]`、`}`、`‖`、`∞`、`′`）
  const m = /<mo[^>]*>([^<]*)<\/mo>$/.exec(html);
  return Boolean(m) && ')]}⟩⌋⌉‖∞′'.includes(m[1]);
}

/* ---------------- 词法 ---------------- */

const isDigit = (c) => c >= '0' && c <= '9';
const isLetter = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');

function tokenize(src) {
  const toks = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+|.)/s.exec(src.slice(i));
      if (!m) throw new TexError(`位置 ${i}：孤立的反斜杠`);
      toks.push({ type: 'cmd', name: m[1], pos: i });
      i += m[0].length;
    } else if (c === '{') { toks.push({ type: 'lbrace', pos: i }); i++; }
    else if (c === '}') { toks.push({ type: 'rbrace', pos: i }); i++; }
    else if (c === '[') { toks.push({ type: 'lbrack', pos: i }); i++; }
    else if (c === ']') { toks.push({ type: 'rbrack', pos: i }); i++; }
    else if (c === '^') { toks.push({ type: 'sup', pos: i }); i++; }
    else if (c === '_') { toks.push({ type: 'sub', pos: i }); i++; }
    else if (c === '&') { toks.push({ type: 'amp', pos: i }); i++; }
    else if (c === '~') { toks.push({ type: 'cmd', name: '~', pos: i }); i++; }
    else if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; }
    else { toks.push({ type: 'char', value: c, pos: i }); i++; }
  }
  return toks;
}

/* ---------------- 语法 ---------------- */

class Parser {
  constructor(src) {
    this.src = src;
    this.toks = tokenize(src);
    this.pos = 0;
  }

  peek() { return this.toks[this.pos] || null; }
  next() { return this.toks[this.pos++]; }

  fail(msg, tok) {
    const pos = tok ? tok.pos : (this.peek() ? this.peek().pos : this.src.length);
    throw new TexError(`${msg}（位置 ${pos}，上下文 …${this.src.slice(Math.max(0, pos - 12), pos + 12)}…）`);
  }

  stopKey(t) {
    if (!t) return null;
    switch (t.type) {
      case 'rbrace': return 'rbrace';
      case 'rbrack': return 'rbrack';
      case 'amp': return 'amp';
      case 'cmd':
        if (t.name === '\\') return 'rowend';      // \\ 行分隔符
        if (t.name === 'right') return 'right';
        if (t.name === 'end') return 'end';
        return null;
      default: return null;
    }
  }

  // 解析一串原子直到 stop 中的键或末尾；返回 MathML 片段数组
  parseSeq(stop, bar = null) {
    const nodes = [];
    while (this.pos < this.toks.length) {
      const key = this.stopKey(this.peek());
      if (key && stop && stop.has(key)) break;
      if (bar && barToken(this.peek()) === bar.close) {
        const last = nodes.findLast((html) => !html.startsWith('<mspace'));
        // A symmetric bar after an operator opens a nested group, as in |1+|x||.
        if (bar.explicit || endsWithOperand(last)) break;
      }
      // rbrack 不在停止集时放行给 parseAtom（顶层裸 ] 输出 <mo>]</mo>，如区间 [0, 3]）
      if (key && key !== 'rbrack') this.fail(`意外的记号 ${JSON.stringify(this.src.slice(this.peek().pos, this.peek().pos + 6))}`);
      const node = this.parseScripted();
      if (node.isFunc && nodes.length && endsWithOperand(nodes[nodes.length - 1])) {
        nodes.push(THIN_SPACE);
      }
      nodes.push(node.html);
    }
    return nodes;
  }

  parseScriptArg(_tok) {
    const t = this.peek();
    if (!t) this.fail('上下标缺少参数');
    if (t.type === 'lbrace') {
      this.next();
      const nodes = this.parseSeq(new Set(['rbrace']));
      this.expectRbrace();
      return this.wrapRow(nodes);
    }
    if (t.type === 'char') {
      // 单字符参数；对符号 +− 后跟数字的写法（x^-1）整段并入，避免渲染成 x⁻1
      this.next();
      if (t.value === '-' || t.value === '+') {
        let run = t.value === '-' ? '−' : '+';
        while (this.peek() && this.peek().type === 'char' && isDigit(this.peek().value)) {
          run += this.next().value;
        }
        return `<mn>${run}</mn>`;
      }
      // 脚本参数只取一个字符：下标里的 2 不能吞掉后面的 8（\log_2 8 ≠ \log_28）
      if (isDigit(t.value)) return `<mn>${t.value}</mn>`;
      return this.charToMathml(t).html;
    }
    if (t.type === 'cmd') return this.parseAtom().html;
    this.fail('上下标参数不合法');
  }

  expectRbrace() {
    const t = this.next();
    if (!t || t.type !== 'rbrace') this.fail('缺少配对的 }', t);
  }

  parseBars(t, open) {
    if (open === 'rvert' || open === 'rVert') this.fail('右竖线没有配对的左竖线', t);
    const close = open === 'lvert' ? 'rvert' : open === 'lVert' ? 'rVert' : open;
    const nodes = this.parseSeq(new Set(['rbrace', 'right', 'amp', 'rowend', 'end']),
      { close, explicit: open !== close });
    if (!nodes.length || barToken(this.peek()) !== close) this.fail('竖线缺少配对或内容', t);
    this.next();
    return { html: barGroup(BARS[open], nodes) };
  }

  wrapRow(nodes) {
    return `<mrow>${nodes.join('')}</mrow>`;
  }

  // 一个原子 + 附加的上下标
  parseScripted() {
    const base = this.parseAtom();
    let sub = null, sup = null;
    for (;;) {
      const t = this.peek();
      if (!t || (t.type !== 'sub' && t.type !== 'sup')) break;
      if (t.type === 'sub') {
        if (sub !== null) this.fail('重复的下标 _', t);
        this.next(); sub = this.parseScriptArg(t);
      } else {
        if (sup !== null) this.fail('重复的上标 ^', t);
        this.next(); sup = this.parseScriptArg(t);
      }
    }
    if (!sub && !sup) return this.withFuncSpace(base, base.html);
    if (base.limStyle) {
      if (sub && sup) return this.withFuncSpace(base, `<munderover>${base.html}${sub}${sup}</munderover>`);
      if (sub) return this.withFuncSpace(base, `<munder>${base.html}${sub}</munder>`);
      return this.withFuncSpace(base, `<mover>${base.html}${sup}</mover>`);
    }
    if (sub && sup) return this.withFuncSpace(base, `<msubsup>${base.html}${sub}${sup}</msubsup>`);
    if (sub) return this.withFuncSpace(base, `<msub>${base.html}${sub}</msub>`);
    return this.withFuncSpace(base, `<msup>${base.html}${sup}</msup>`);
  }

  // 函数名（含上下标）之后若紧跟非括号参数，补细空格；返回值统一为 {html, isFunc}
  withFuncSpace(base, html) {
    if (!base.isFunc) return { html };
    return { html: this.funcArgFollows() ? html + THIN_SPACE : html, isFunc: true };
  }

  funcArgFollows() {
    const t = this.peek();
    if (!t) return false;
    if (t.type === 'lbrack' || t.type === 'lbrace') return false;
    if (t.type === 'char') return !'([{'.includes(t.value);
    if (t.type === 'cmd') {
      if (SPACES[t.name] !== undefined) return false;
      if (t.name === '~' || t.name === '!' || t.name === 'left' || t.name === 'right') return false;
      return true;
    }
    return false;
  }

  parseGroup(tok) {
    const t = this.next();
    if (!t || t.type !== 'lbrace') this.fail('缺少 {', t || tok);
    const nodes = this.parseSeq(new Set(['rbrace']));
    this.expectRbrace();
    return this.wrapRow(nodes);
  }

  // 可选参数 [n]
  tryOptArg() {
    if (this.peek() && this.peek().type === 'lbrack') {
      this.next();
      const nodes = this.parseSeq(new Set(['rbrack']));
      const t = this.next();
      if (!t || t.type !== 'rbrack') this.fail('缺少配对的 ]', t);
      return this.wrapRow(nodes);
    }
    return null;
  }

  parseAtom() {
    const t = this.next();
    if (!t) throw new TexError('公式意外结束');
    if (t.type === 'lbrace') {
      const nodes = this.parseSeq(new Set(['rbrace']));
      this.expectRbrace();
      return { html: `<mrow>${nodes.join('')}</mrow>` };
    }
    const bar = barToken(t);
    if (bar) return this.parseBars(t, bar);
    if (t.type === 'char') return this.charToMathml(t);
    if (t.type === 'lbrack') return { html: '<mo>[</mo>' };
    if (t.type === 'rbrack') return { html: '<mo>]</mo>' };
    if (t.type !== 'cmd') this.fail(`意外的记号 ${JSON.stringify(t.value ?? t.type)}`, t);
    return this.parseCommand(t);
  }

  charToMathml(t) {
    const c = t.value;
    if (isLetter(c)) return { html: `<mi>${c}</mi>` };
    if (isDigit(c)) {
      let run = c;
      while (this.peek() && this.peek().type === 'char' && (isDigit(this.peek().value) || this.peek().value === '.')) {
        run += this.next().value;
      }
      return { html: `<mn>${run}</mn>` };
    }
    const map = { '-': '−', '*': '⋅', "'": '′', '`': '‵' };
    const out = map[c] ?? c;
    return { html: `<mo>${escapeXml(out)}</mo>` };
  }

  parseDelim(tok) {
    const t = this.peek();
    if (!t) this.fail('\\left/\\right 后缺少定界符', tok);
    const bar = barToken(t);
    if (bar) { this.next(); return BARS[bar]; }
    if (t.type === 'cmd' && ['{', '}', '|', '||', 'langle', 'rangle', 'lfloor', 'rfloor', 'lceil', 'rceil'].includes(t.name)) {
      this.next();
      return MO_SYMBOLS[t.name];
    }
    if (t.type === 'char' && '()[]|.'.includes(t.value)) { this.next(); return t.value; }
    if (t.type === 'lbrack') { this.next(); return '['; }
    if (t.type === 'rbrack') { this.next(); return ']'; }
    this.fail('\\left/\\right 后不是定界符', tok);
  }

  parseEnv(tok) {
    const name = this.rawGroupName(tok);
    if (name !== 'cases') {
      this.fail(`暂不支持环境 ${name}（当前支持 cases）`, tok);
    }
    const rows = [];
    for (;;) {
      const cells = [];
      for (;;) {
        cells.push(this.parseSeq(new Set(['amp', 'rowend', 'end'])));
        const key = this.stopKey(this.peek());
        if (key === 'amp') { this.next(); continue; }
        break;
      }
      rows.push(cells);
      const key = this.stopKey(this.peek());
      if (key === 'rowend') { this.next(); continue; }
      if (key === 'end') { this.next(); this.rawGroupName(null); break; }
      this.fail('cases 环境未正常结束（缺 \\end{cases}）');
    }
    const trs = rows.map((cells) =>
      `<mtr>${cells.map((c) => `<mtd columnalign="left">${c.join('')}</mtd>`).join('')}</mtr>`).join('');
    return {
      html:
        `<mrow><mo fence="true" stretchy="true" symmetric="true">{</mo>` +
        `<mtable rowspacing="0.35em" columnspacing="1.4em 0.6em" columnalign="left left">${trs}</mtable></mrow>`,
    };
  }

  rawGroupName(tok) {
    const t = this.next();
    if (!t || t.type !== 'lbrace') this.fail('环境名缺少 {', t || tok);
    return this.rawTextUntil('}');
  }

  rawTextUntil(endChar) {
    let out = '';
    for (;;) {
      const t = this.peek();
      if (!t) this.fail(`缺少 ${endChar}`);
      if (t.type === 'rbrace' || (t.type === 'char' && t.value === endChar)) { this.next(); break; }
      if (t.type === 'char') { out += this.next().value; }
      else if (t.type === 'cmd') { out += this.next().name; }
      else { this.next(); }
    }
    return out;
  }

  parseCommand(t) {
    const n = t.name;

    // 逐字命令
    if (['{', '}', '%', '&', '#', '_', '|', '||'].includes(n)) {
      return { html: `<mo>${escapeXml(MO_SYMBOLS[n])}</mo>` };
    }
    if (n === '~') return { html: '<mspace width="0.35em"/>' };
    if (SPACES[n] !== undefined) return { html: `<mspace width="${SPACES[n]}"/>` };
    if (n === '!') return { html: '' };

    // 否定关系符：\not\subset → ⊄（见 NEGATED 表）
    if (n === 'not') {
      const t2 = this.peek();
      if (!t2) this.fail('\\not 后缺少被否定的符号', t);
      if (t2.type === 'cmd' && NEGATED[t2.name] !== undefined) {
        this.next();
        return { html: `<mo>${NEGATED[t2.name]}</mo>` };
      }
      if (t2.type === 'char' && NEGATED_CHAR[t2.value] !== undefined) {
        this.next();
        return { html: `<mo>${NEGATED_CHAR[t2.value]}</mo>` };
      }
      this.fail(`\\not 后只支持 ${Object.keys(NEGATED).join('/')} 或 = < > | ∈`, t2);
    }

    // 左右定界
    if (n === 'left') {
      const open = this.parseDelim(t);
      const nodes = this.parseSeq(new Set(['right']));
      const rt = this.next();
      if (!rt || rt.type !== 'cmd' || rt.name !== 'right') this.fail('\\left 缺少配对的 \\right', t);
      const close = this.parseDelim(rt);
      if ((open === '|' || open === '‖') && open === close) return { html: barGroup(open, nodes) };
      const openMo = delimiter(open, 'prefix');
      const closeMo = delimiter(close, 'postfix');
      return { html: `<mrow>${openMo}${nodes.join('')}${closeMo}</mrow>` };
    }

    // 分式
    if (n === 'frac' || n === 'dfrac' || n === 'tfrac') {
      const a = this.parseGroup(t);
      const b = this.parseGroup(t);
      return { html: `<mfrac>${a}${b}</mfrac>` };
    }

    // 根式
    if (n === 'sqrt') {
      const idx = this.tryOptArg();
      const body = this.parseGroup(t);
      return { html: idx ? `<mroot>${body}${idx}</mroot>` : `<msqrt>${body}</msqrt>` };
    }

    // 上下缀饰
    if (n === 'vec') {
      return { html: `<mover accent="true">${this.parseGroup(t)}<mo stretchy="false">→</mo></mover>` };
    }
    if (n === 'overrightarrow') {
      return { html: `<mover accent="true">${this.parseGroup(t)}<mo stretchy="true">→</mo></mover>` };
    }
    // \overline 是长横线（随内容伸展），\bar 是短重音（单字符帽）
    if (n === 'overline') {
      return { html: `<mover>${this.parseGroup(t)}<mo stretchy="true">‾</mo></mover>` };
    }
    if (n === 'bar') {
      return { html: `<mover accent="true">${this.parseGroup(t)}<mo stretchy="false">¯</mo></mover>` };
    }
    if (n === 'hat') {
      return { html: `<mover accent="true">${this.parseGroup(t)}<mo stretchy="false">^</mo></mover>` };
    }
    if (n === 'widehat' || n === 'widetilde') {
      return { html: `<mover>${this.parseGroup(t)}<mo stretchy="true">${n === 'widehat' ? '^' : '~'}</mo></mover>` };
    }

    // 文本
    if (n === 'text' || n === 'textrm' || n === 'operatorname') {
      return { html: `<mtext>${escapeXml(this.bracedRawText(t))}</mtext>` };
    }
    if (n === 'mathrm' || n === 'mathbf' || n === 'mathbb' || n === 'mathit' || n === 'mathcal') {
      const raw = this.bracedRawText(t);
      const variant = { mathrm: 'normal', mathbf: 'bold', mathbb: 'double-struck', mathit: 'italic', mathcal: 'script' }[n];
      return { html: `<mi mathvariant="${variant}">${escapeXml(raw)}</mi>` };
    }

    // 环境
    if (n === 'begin') return this.parseEnv(t);
    if (n === 'right') this.fail('\\right 出现在 \\left 之前', t);
    if (n === 'end') this.fail('多余的 \\end', t);
    if (n === '\\') this.fail('行分隔符 \\\\ 出现在环境之外', t);

    // 大算子
    if (BIGOPS[n] !== undefined) return { html: `<mo movablelimits="true">${BIGOPS[n]}</mo>`, limStyle: true };

    // 函数名（lim/max/min/sup/inf 的上下标放 under/over）
    if (FUNCS[n] !== undefined) {
      const limStyle = ['lim', 'max', 'min', 'sup', 'inf'].includes(n);
      return { html: `<mi mathvariant="normal">${FUNCS[n]}</mi>`, limStyle, isFunc: true };
    }

    // 希腊字母
    if (GREEK_MAP[n] !== undefined) {
      if (GREEK_LOWER.has(n)) return { html: `<mi>${GREEK_MAP[n]}</mi>` };
      return { html: `<mi mathvariant="normal">${GREEK_MAP[n]}</mi>` };
    }

    // 运算/关系符
    if (MO_SYMBOLS[n] !== undefined) return { html: `<mo>${escapeXml(MO_SYMBOLS[n])}</mo>` };

    this.fail(`未知命令 \\${n}`, t);
  }

  bracedRawText(tok) {
    const t = this.next();
    if (!t || t.type !== 'lbrace') this.fail('缺少 {', t || tok);
    return this.rawTextUntil('}');
  }
}

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---------------- 对外接口 ---------------- */

// 编译单个 LaTeX 片段为 MathML 内部标记（不含 <math> 外壳）
export function texToMathml(tex) {
  const p = new Parser(tex);
  const nodes = p.parseSeq(null);
  if (!nodes.length) throw new TexError('公式为空');
  return nodes.join('');
}

// 行内公式
export function texInline(tex) {
  return `<math>${texToMathml(tex)}</math>`;
}

// 块级公式（是否包 .math-display 容器由调用方决定）
export function texDisplay(tex) {
  return `<math display="block">${texToMathml(tex)}</math>`;
}
