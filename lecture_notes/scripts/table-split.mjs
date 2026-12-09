// 表格行切分：只按「未受保护的竖线」切列（2026-12-05）。
// 从 build.mjs 抽出来单独成模块，是为了让 checks/calc-table.mjs 能直接回归它——
// M-01 集合、M-02 绝对值、M-09 模长都要在表里写竖线，这条规则会长期被用到。
//
// 三类竖线不切：
//   1. `$...$` 内的 |：绝对值 |AB|、集合描述符 {x | x>0}、范数；
//   2. `` `...` `` 内的 |：行内代码原文；
//   3. `\|`：转义竖线（数学里渲染为 ‖）。
export function splitRow(raw) {
  const s = raw.trim();
  const cells = [];
  let buf = '';
  let inMath = false;
  let inCode = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const nxt = s[i + 1];
    if (c === '\\' && (nxt === '|' || nxt === '$' || nxt === '\\')) {
      buf += c + nxt;
      i++;                                     // 转义序列整体保留，不参与切分
      continue;
    }
    if (!inMath && c === '`') {
      inCode = !inCode;
      buf += c;
      continue;
    }
    if (!inCode && c === '$') {
      inMath = !inMath;
      buf += c;
      continue;
    }
    if (!inMath && !inCode && c === '|') {
      cells.push(buf);
      buf = '';
      continue;
    }
    buf += c;
  }
  cells.push(buf);
  // 行首/行尾的 | 是表格边框，去掉由它切出来的空单元
  if (cells.length > 1 && cells[0].trim() === '') cells.shift();
  if (cells.length > 1 && cells[cells.length - 1].trim() === '') cells.pop();
  return cells.map((c) => c.trim());
}
