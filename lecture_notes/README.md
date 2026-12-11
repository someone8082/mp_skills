# 分层讲义（数学 · 物理）

面向高中知识点，一讲一条主线，四层阅读。稿件为 Markdown，成品为**单文件 HTML**（离线打开，公式、插图、答案折叠都在里面）。约束见 [AGENTS.md](AGENTS.md)。

## 先读哪一篇

| 读者情况 | 入口 |
| --- | --- |
| 数学：分段函数总是漏接缝、不会比跨段大小 | [M-05 分段函数](deliverables/M-05-segment-function.html) |
| 数学：怎样选数量积解法、判断复数轨迹 | [M-09 平面向量与复数](deliverables/M-09-vector-complex.html) |
| 数学：怎样还原数列通项、选求和方法 | [M-10 数列](deliverables/M-10-sequences.html) |
| 数学：空间角、距离和截面在图上怎么找 | [M-11 立体几何](deliverables/M-11-solid-geometry.html) |
| 数学：联立圆锥曲线后容易漏掉边界和退化情形 | [M-12 解析几何](deliverables/M-12-analytic-geometry.html) |
| 物理：传送带共速后不知道摩擦力怎么变 | [P-04 摩擦力与传送带](deliverables/P-04-friction-belt.html) |
| 物理：平抛落点、圆周临界与接轨怎么判 | [P-05 曲线运动](deliverables/P-05-curve-motion.html) |
| 物理：圆卫星轨道、相位与双星质量怎么求 | [P-06 万有引力与航天](deliverables/P-06-gravity-orbits.html) |
| 物理：怎样按阶段列功与能量关系 | [P-07 功与能](deliverables/P-07-work-energy.html) |
| 物理：怎样判断碰后速度、分清碰撞与后续过程 | [P-08 动量、碰撞与反冲](deliverables/P-08-momentum-collisions.html) |
| 物理：怎么看振动和波形两图，怎样判干涉、共振 | [P-09 机械振动与机械波](deliverables/P-09-oscillation-waves.html) |
| 物理：怎样用场强和电势差判断带电粒子的运动 | [P-10 静电场](deliverables/P-10-electrostatics.html) |
| 物理：怎样看电桥节点、仪表偏差和电容换极性 | [P-11 恒定电流与电路分析](deliverables/P-11-dc-circuits.html) |

其他讲义见[全部讲义](deliverables/index.html)。

M-11 的空间图可用鼠标或手指拖动。键盘用户可聚焦图形后按方向键旋转。截面题可切到正视角，翻折题可调整翻折角。教师版和学生版 PDF 使用静态题图。

每讲内部按四层组织，按缺口选入口即可：

- **前置补习**：只补本讲开始前需要的技能，配诊断题，答错会给缺口提示。
- **课内基础**：定义、适用条件、标准解法，配逐步讲解的例题。
- **高考综合**：方法选择、边界条件、多过程衔接，配变式与易错对照。
- **选读拓展**：推广、参数退化、反例，配证明或开放追问。

自测答案默认折叠（`<details>`），先做后看。

## 目录

```text
lecture_notes/
  AGENTS.md              项目约束
  README.md              本文件
  sources/
    registry.json        实际采用的来源登记（ID、定位、许可）
    chapter-map.md       教材章节 ↔ 课标模块 ↔ 主线 ID ↔ 讲义
  manuscript/
    math/                数学可编辑稿
    physics/             物理可编辑稿
  assets/
    math/  physics/      原创 SVG 插图（与正文同数据、同符号）
  scripts/
    build.mjs            Markdown → 单文件 HTML + 自动生成总目录 index.html
    math-ml.mjs          LaTeX 子集 → MathML 公式引擎（build.mjs 依赖）
    svg-kit.mjs          Kami SVG 参数化绘图底座（配色/坐标系/曲线/受力图基元）
    verify.mjs           自动化门禁（静态+浏览器+复算+进度+总目录）
    export-pdf.mjs       A4 PDF 导出（教师/学生/纸色三参数）
  checks/                复算、图形、渲染记录
  state/progress.json    知识点状态与待办
  deliverables/          可直接阅读的成品
  tmp/                   预览与过程文件（可清理，不入库）
```

## 构建

只依赖 Node.js 18+（仓库要求 22+），无第三方包。

```bash
node lecture_notes/scripts/build.mjs          # 全量构建，打印图数与体积；有坏公式或缺图时退出码非零
node lecture_notes/scripts/build.mjs --quiet  # 静默
node lecture_notes/scripts/verify.mjs         # 自动化门禁：静态+浏览器(真实320/390px)+复算+进度对账
node lecture_notes/scripts/verify.mjs --no-browser M-05   # 只跑静态与复算，且只查 M-05
node lecture_notes/checks/calc-M-05.mjs       # 单讲复算脚本，也可单独跑
node lecture_notes/scripts/export-pdf.mjs                     # 全部讲义导出 A4 PDF（教师版）
node lecture_notes/scripts/export-pdf.mjs --student M-05      # 只导 M-05 学生版（隐藏例题复核与自测答案）
node lecture_notes/scripts/export-pdf.mjs --paper-tint        # 保留羊皮纸底色（默认打印白底省墨）
```

PDF 写入 `deliverables/pdf/<ID>-<slug>[.student].pdf`（按需构建，不入库）。门禁与导出默认使用本机 Edge。如 Edge 无头模式不输出，在 PowerShell 中可用 `$env:LECTURE_BROWSER = 'C:\Program Files\Google\Chrome\Application\chrome.exe'` 指定 Chrome。教师版展开诊断和自测答案，`--student` 隐藏例题解答、复核与答案正文。长例题允许跨页，默认打印白底，`--paper-tint` 可保留纸色。

每次全量构建还会生成 `deliverables/index.html` **总目录页**（数据源 `docs/handout/outline.json` + `state/progress.json`，不要手改）：按学科/状态筛选、标题与知识点搜索（`/` 聚焦）、每条主线四层目标摘要、先修关系（已建成的可点直达）与成品链接。单讲侧栏的跨讲切换下拉按学科 `<optgroup>` 分组，顶部有 `← 全部讲义` 返回入口。

配图脚本统一走 `scripts/svg-kit.mjs`（Kami 调色板 + `#fig-<slug>` 样式隔离 + 坐标系/函数曲线采样/空实心端点/受力箭头/角度弧线基元），保证「同一组方程参数 → 图形」数据同源；跑 `node lecture_notes/scripts/svg-kit-example.mjs` 可在 `tmp/svgkit/` 生成两张示例图自检。

产物写入 `deliverables/`，同名 HTML。改稿后必须重新构建再检查，不要手改成品。提交前门禁 `verify.mjs` 必须全绿（含学习目标表题号对账，杜绝「幽灵例 6」类引用）。

支持的 Markdown 子集：标题、段落、表格、有序/无序列表、引用、围栏代码、`**粗体**`、行内代码、`<sup>/<sub>` 等少量标签、`[文字](相对路径)` 链接（构建时改写成成品可点的相对路径）、`![说明](相对路径.svg)` 图片内联、`<details>` 折叠、```` ```cases ```` 分段函数排版，以及四种 `:::` 语义容器（`:::concept` 知识点 / `:::example` 例题讲解 / `:::pitfall` 易错点 / `:::practice` 诊断与自测）。列表项必须与上一段之间留空行。

公式写法：行内 `$...$`、块级独立成段的 `$$...$$`（或 `$$` 独占一行开闭的多行块），构建期由 `scripts/math-ml.mjs` 把 LaTeX 子集编译为原生 MathML（零依赖、零外链、离线可选中可搜索）。支持的命令：上下标、`\frac`、`\sqrt[n]`、`\vec/\overrightarrow/\overline`、`\left...\right`（含 `[] | \| \{`）、`\begin{cases}`、希腊字母、常用关系/集合/箭头符号、`\text/\mathrm/\mathbf/\mathbb`。解析失败的公式会在构建摘要报错（退出码非零）并在成品里以 `.math-error` 标出，不会静默出错图。与 ```` ```cases ```` 双向兼容；`\$` 转义普通美元号。

```markdown
:::example 例 1（原创）
题干内容……

**解**
推导步骤……

**复核**
验算过程……
:::
```

`:::example` 内部会自动将题干、`**解**` 与 `**复核**` 切分为三层，支持单题收起解答或开启全局「隐藏例题解答」（刷题模式）。插图放在容器外，直接落在羊皮纸面上不加框。

```cases
f(x) =
x+2, | x<1
2x+a, | x≥1
```

第一行不含 `|` 时作函数名，其余每行「表达式 | 条件」。

## 版式

成品用的是 kami（纸）那套约束：暖纸底、单一藏青强调色、衬线撑层级、只用横线的表、图直接落在纸面上不加框。所有颜色、字号、间距都写在 `scripts/build.mjs` 顶部的 `const CSS` 里，改版式只改这一处，五张 SVG 内的配色随之一致（同一组 hex）。

| 令牌 | 值 | 用在哪 |
| --- | --- | --- |
| `--parchment` | `#f5f4ed` | 纸张底色（不用纯白） |
| `--ground` | `#e9e6dc` | 纸张外的桌面 |
| `--ink` / `--ink-2` / `--ink-3` / `--ink-4` | `#141413` / `#3d3d3a` / `#504e49` / `#6b6a64` | 正文、次级、说明、元信息（四级都带黄褐底色，不用冷灰） |
| `--brand` | `#1B365D` | 唯一强调色：眉标短线、目录序号、列表符号、链接、折叠标题；总面积控制在 5% 以内 |
| `--rule` / `--rule-soft` / `--rule-strong` | `#e8e6dc` / `#e5e3d8` / `#d8d4c4` | 分隔线、表格行线、表头线 |
| `--warn` / `--warn-bg` | `#8b4513` / `#f0e0d8` | 图里「错的那一支」（跳跃下降、不能同速）；唯一被允许的第二个色 |

版式要点：`h1` 上有眉标「分层讲义 · 学科」；紧跟标题的信息表按条目式规格表排（隐藏表头、标签列石色、行间细线）；**目录排在信息表之后**，两栏、序号用藏青等宽数字；`h2` 上方一条通栏细线，`h3` 加粗不换色；图注前有一小段藏青短横。

语义区分与导航交互（单文件纯原生 JS，离线可用，打印自动隐藏）：
- **内容区分**：知识点（藏青书眉块）、例题讲解（象牙纸笺 + 藏青左脊 + 题/解/复核分层）、易错点（赭石左脊 + 淡暖赭底；易错对照表标 `✕`/`✓`）、诊断与自测（虚线试卷框）。
- **快捷导航与搜索**：桌面宽屏（≥ 1160 px）左侧常驻 252 px 书签栏，窄屏收起为吸顶薄栏 + 抽屉；内含实时全文搜索（`/` 或 `Ctrl+K` 聚焦、高亮与 `↑/↓` 步进、命中折叠答案自动展开）、跨讲义切换、两级目录 ScrollSpy、一键「隐藏例题解答」与「展开全部答案」。

三处**有意识的偏离**，改回去之前先读这段：

1. **字体不用 TsangerJinKai02**（商业字体，本机没有）。落 `STSong` → `SimSun` → `Georgia`：宋体排中文，Georgia 只兜宋体缺的数学符号。Windows 上 `STSong` 是唯一稳定可用的简体宋体；不要再往栈里加 `Source Han Serif SC`——本机只装了 Heavy 单字重，整页会变粗体。
2. **标题与粗体用 600/700，不是 kami 的 500**。`STSong` 没有 500 档，500 会被当成 400（粗体直接消失）；浏览器合成的 600 在 17 px 正文里够用，标题用 700。
3. **打印用白底**。屏幕是羊皮纸，`@media print` 里改成白底省墨；要纸面一致的 PDF 就把这一条删掉。

正文里的 Unicode 上下标（x₁、μₛ、2⁻¹）由构建器统一改写成 `<sub>`/`<sup>`：宋体本身没有这些字形，落到后备字体会按全角常规字号排（x₁ 会变成 x1）。SVG 里的同类写法用 `<tspan baseline-shift>`。

## 新增一讲

1. 在 `sources/chapter-map.md` 登记章节、课标模块、主线 ID 与主要卡号。
2. 写 `manuscript/<学科>/<ID>-<slug>.md`，按 AGENTS.md 第 3 节的七段结构。
3. 图放 `assets/<学科>/`，正文用相对路径 `../../assets/...` 引用；图与正文共用一组数据。
4. 构建，按 [交付验收](AGENTS.md#6-交付验收) 逐题复算并核对成品。改图后在桌面和 320/390 px 窄屏逐张检查该讲的图；有 PDF 时重导并查看改图页的灰度效果。
5. 把复算结论写进 `checks/`，更新 `state/progress.json`。

## 当前范围与限制

- 2026-12-11 已验证全部 31 讲（数学 14 讲、物理 17 讲），批次 1～3 全部收官。状态见 [进度台账](state/progress.json)，专题分界见 [互链复核](checks/cross-links.md)，整批复核见 [2026-12-11 复核记录](checks/corpus-review-2026-12-11.md)。
- 批次 1 的 M-05、M-06、M-11、M-12、P-02、P-04 共六讲均已验证。M-05、P-04 经过一轮外部离线审核（320/390/478/900 px 四档），问题已修正并重建，明细见 `checks/`。
- 二轮修正的要点：数学例 4 的分段端点两端同时改、连续性与单调性分开判、5.4 斜率增量改为 2∑kᵢ；物理例 3 补齐 μ<sub>k</sub>/μ<sub>s</sub> 与带长、S4 答案栏与正文对齐、例 1 划痕算式改正；两张图的内联样式加 `#fig-*` 前缀隔离；窄屏图内字号提到约 10 px（图内横向滚动）。
- 章节按人教 A 版数学、人教版物理 2019 年版对照；**印刷页码未核验**（无纸书），`registry.json` 中留空并注明。
- PDF 由 `scripts/export-pdf.mjs` 导出（成品不入库）。改动共用构建器、公式或打印样式后，重导已发布的教师版和学生版，再比对页数、图注与答案遮蔽。各讲本轮实测页数记在 `checks/` 对应复核表。
- 外部资料（OpenStax 等）只核章节号，未逐段比对；正文、例题、图均为原创，未复制原书题干与题图。
- 未做学生试读，四层难度为按课标与卡片的推断，需真实反馈校准。
