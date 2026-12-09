# 分层讲义扩量开发方案与执行节奏

> 适用分支：`feat-handout-four-layer` · 工作目录：`lecture_notes/`  
> 约束基准：[lecture_notes/AGENTS.md](../../lecture_notes/AGENTS.md) · 总纲：[docs/handout/outline.json](outline.json)  
> 定位：本方案面向接手开发的工程师/协作方，提前锁定从「2 讲样板」扩展到「批次 1（6 讲）→ 全套 31 讲」的关键技术选型、移动端与 PDF 交付标准、自动化质量门禁及分阶段推进节奏。

---

## 一、当前基线盘点

| 项目 | 现状 | 备注 |
| --- | --- | --- |
| 已完成样板 | [M-05 分段函数](../../lecture_notes/manuscript/math/M-05-segment-function.md)、[P-04 摩擦力与传送带](../../lecture_notes/manuscript/physics/P-04-friction-belt.md) | 均已通过多轮内容复审、语义容器改造与离线交互实测 |
| 构建流水线 | [build.mjs](../../lecture_notes/scripts/build.mjs)（Node 22+ 零依赖） | 支持 Kami 纸面体例、`:::concept/example/pitfall/practice` 语义块、左侧书签栏、窄屏抽屉、离线全文搜索、刷题模式、跨讲下拉切换 |
| 约束规范 | [AGENTS.md](../../lecture_notes/AGENTS.md) | 已固化 6 条内容正确性硬约束、Kami 版式与导航交互规范、交付验收标准 |
| 已知待修项（Phase 0 处理） | 1. [M-05-segment-function.md](../../lecture_notes/manuscript/math/M-05-segment-function.md) 学习目标表第 21 行误写「例 6」（实际只有例 1–例 5）<br>2. `checks/` 需补记本轮布局与交互回归结果<br>3. 当前工作区未提交改动需先打基线 commit | 修复后即可作为干净的扩量起点 |

---

## 二、六大核心技术方案（扩量前必须一次性敲定）

### 方案 1：零依赖构建期公式渲染（LaTeX 子集 → 原生 MathML）

**解决的问题**：后续 `M-06 导数`、`M-12 解析几何`、`M-10 数列`、`P-07 功与能` 等章节会大量出现分式、多重根式、极限/求和、向量箭头、组合数与联立方程，纯文本与 `<sub>/<sup>` 难以承载。

**技术选型**：在 `lecture_notes/scripts/` 下新增零依赖模块 `math-ml.mjs`，在 `build.mjs` **构建期**将 Markdown 中的 `$...$`（行内）与 `$$...$$`（块级）编译为**浏览器原生 MathML**（`<math xmlns="http://www.w3.org/1998/Math/MathML">`）。

- **选型理由**：
  1. 继续保持 `lecture_notes/` **零第三方包、零构建外链**；
  2. 现代浏览器（Edge/Chrome 109+、Safari 14.1+、Firefox）均原生支持，**单文件体积几乎零增长**（无需内嵌数百 KB 字体）；
  3. 文本可选中可搜索、与 Kami 衬线字体栈视觉协调、Edge 导出 PDF 为纯矢量清晰渲染。
- **必须覆盖的高中数理 LaTeX 子集**：
  - 上下标：`x^2`、`a_{n+1}`、`x_1^2`、`\lim_{x \to c^-}`、`\sum_{i=1}^{n}`
  - 结构命令：`\frac{a}{b}`、`\sqrt{x}`、`\sqrt[n]{x}`、`\vec{a}` / `\overrightarrow{AB}`、`\overline{x}`、`\left( ... \right)`（含 `[]`, `\|`, `\{`）、`\begin{cases}...\end{cases}`（与现有 ```` ```cases ```` 双向兼容）
  - 常用符号：`\alpha..\omega`、`\Delta`、`\pm`、`\mp`、`\times`、`\cdot`、`\le/\ge/\ne/\approx/\equiv`、`\in/\notin/\subset/\subseteq/\supset/\supseteq/\not\subset/\nsubseteq/\cup/\cap/\varnothing`、`\mid`（集合描述符）、`\to/\Rightarrow/\Leftarrow/\Leftrightarrow`、`\infty`、`\perp/\parallel/\angle/\triangle/\square`、`\arcsin/\arccos/\arctan`、`\bar{x}`（短重音，区别于长横线 `\overline`）、`\text{...}`、`\mathrm{...}`
- **解析防护边界（防踩坑）**：
  - 行内解析顺序：先剥离行内代码 `` `...` `` 与 HTML 标签，再解析 `$...$`，避免代码或价格符号误触发；提供 `\$` 转义。
  - 原有纯文本 Unicode 上下标（`x₁`、`μₛ`）与 `<sub>/<sup>` 写法继续兼容，新老讲义无缝共存。
  - MathML 字体样式：在 `CSS` 中设置 `math { font-family: "Cambria Math", "STIX Two Math", Georgia, serif; font-size: 1.02em; }`，与 `STSong` 中文正文基线对齐。
  - 离线搜索兼容：`build.mjs` 的 `TreeWalker` 遍历文本节点时跳过 `<math>` 内部的 `<mark>` 注入，改为整块 `<math>` 高亮 `.hl-math`，防止插入 `<mark>` 破坏 MathML 渲染树。

---

### 方案 2：移动端全维度适配规范（320 / 390 / 478 / 760 / 1159 px）

**硬指标**：在 **320 px 与 390 px 真实窄屏**下，所有讲义整页严格满足 `document.documentElement.scrollWidth <= window.innerWidth`（**零整页横向溢出**），局部超宽元素只在容器内部横向滚动。

| 组件 | 移动端（≤ 760 px / ≤ 1159 px）具体适配要求 |
| --- | --- |
| **块级公式（`$$...$$`）** | 外层包 `.math-display { overflow-x: auto; overflow-y: hidden; max-width: 100%; padding: .4em 2px; -webkit-overflow-scrolling: touch; }`，防止长导数/圆锥曲线推导式撑破 320 px 页面；行内公式允许在运算符处自然换行 |
| **分段式（`.cases`）** | 保持 `overflow-x: auto; max-width: 100%;`，窄屏字号收至 `0.95rem`，花括号与条件列不挤压变形 |
| **SVG 插图（`.fig`）** | 延续现有 `.fig-body { overflow-x: auto; }` + `.fig svg { min-width: 540px; }` 策略，确保图内最小标注字号 ≥ 10 px；在图注或图区右上角可附极轻的「可左右滑动看全图」窄屏提示（仅在 `scrollWidth > clientWidth` 时显示） |
| **表格（`.table-wrap`）** | 易错对照三列表与学习目标表在 ≤ 760 px 保持 `table-layout: auto` + 水平滚动兜底；封面规格表左列 `width: 6.2em` 不挤压右侧长路径 |
| **语义区块（`.blk-*`）** | 窄屏内边距收紧至 `.9em .95em`，`.blk-head` 允许 `flex-wrap: wrap` 避免长例题标题把「收起解答」按钮挤出屏外；按钮与吸顶栏控件点击区高度 ≥ 36–40 px |
| **吸顶导航与抽屉** | `≤ 1159 px` 收起为 46 px 吸顶薄栏（左目录抽屉、中当前节名省略号截断、右搜索触发）；抽屉打开时锁定背景滚动、点遮罩或目录项自动收起；锚点跳转 `scroll-margin-top: 64px`（搜索条展开时动态避让） |
| **真实 320/390 px 实测口径** | 注意 Windows 无头 Edge 窗口最小宽度会被系统钳制在 ~478 px；在 `verify.mjs` 中应通过 CDP `Emulation.setDeviceMetricsOverride`（或 Playwright / 内嵌 iframe 320 px & 390 px 容器）做**真实 320 px / 390 px 视口测量**，杜绝 478 px 假通过 |

---

### 方案 3：A4 PDF 导出流水线与打印排版验收

**目标**：彻底清空 `progress.json` 长期挂起的「PDF 未生成、打印分页未实测」遗留项，使每讲都能一键生成印刷级 A4 PDF。

- **脚本路径**：`lecture_notes/scripts/export-pdf.mjs`
- **产物与入库策略**：输出到 `lecture_notes/deliverables/pdf/<ID>-<slug>.pdf`；该目录**已加入根目录 `.gitignore`**，按需本地构建不入库，避免二进制文件撑大仓库（里程碑发布时可另行归档）。
- **用法设计**：
  ```bash
  node lecture_notes/scripts/export-pdf.mjs                  # 导出全部讲义至 deliverables/pdf/
  node lecture_notes/scripts/export-pdf.mjs M-05 P-04        # 指定讲义导出
  node lecture_notes/scripts/export-pdf.mjs --student        # 可选：导出不含折叠答案的学生练习版
  node lecture_notes/scripts/export-pdf.mjs --paper-tint     # 可选：保留羊皮纸暖底（默认白底省墨）
  ```
- **实现机制**：
  - 调用本机 Edge/Chromium 无头模式（`--headless=new --print-to-pdf=<out> --no-pdf-header-footer`），本地 `file://` 加载 `deliverables/*.html`（零外网依赖）。
- **`@media print` 专项精细化约束（需在 `build.mjs` CSS 中同步加固）**：
  1. `@page { size: A4; margin: 18mm 16mm 20mm 16mm; }`；
  2. **交互元素清零**：`.mbar, .mbar-search, .drawer-backdrop, .rail, .ex-toggle { display: none !important; }`；
  3. **完整内容兜底**：即使刷题模式开启或单题收起，打印态强制展开 `.ex-sol` 与 `.ex-check`；对 `<details>`（诊断与自测答案）默认导出完整版（导出前自动展开），加 `--student` 参数时保持折叠/隐藏答案；
  4. **防孤行与防半截断块**：
     - `h2, h3, h4, .blk-head { break-after: avoid; page-break-after: avoid; }`
     - `.fig, .cases, .math-display, .blk-pitfall, table.tbl tr { break-inside: avoid; page-break-inside: avoid; }`
     - **注意长例题**：跨页的超长 `.blk-example` 不强加 `break-inside: avoid`（避免上一页底部大段留白），改为仅保护 `.blk-head + .ex-stem` 与 `.ex-check` 不断开，允许长解答自然分页；
     - **注意长步骤卡**：`.blk-concept` 同理不整体 avoid（四五步的「解题步骤」区块整块跳页时，一页只放得下一条，页数虚高），只保护 `.blk-head` 与 `.blk-concept li`、其中的 `.math-display`；
  5. **打印实测验收**：导出后逐页抽查是否存在标题孤行、公式截断、SVG 超出页宽、表格右列被裁切。

---

### 方案 4：自动化防错门禁（`verify.mjs`）+ 每讲独立复算脚本

将 [lecture_notes/AGENTS.md](../../lecture_notes/AGENTS.md) 第 4 节的 6 条内容正确性硬约束落为可执行的自动化门禁：

1. **统一验收脚本：`lecture_notes/scripts/verify.mjs`**（由 `tmp/verify-layout.mjs` 升级转正）
   - **静态检查**：
     - 零残留 `:::` 容器标记、内联 `<script>` 语法校验通过；
     - **学习目标表题号对账**：解析「一、学习目标」表中的 `D1–DN`、`例 1–N`、`S1–SN`，逐一校验正文是否存在对应题号（杜绝「M-05 幽灵例 6」类问题）；
     - 全部页内 `#anchor` 与相对路径文件链接 100% 有效；
     - 全部内联 SVG 含 `#fig-*` 前缀隔离、且无违规亮蓝/纯红硬编码色值；
     - 公式校验：检查无未闭合 `$` / `$$`，无 `<math>` 解析错误标记。
   - **浏览器交互与视口检查**：
     - 桌面（1440 px）、平板（900 px）、真实窄屏（390 px / 320 px）零横向溢出；
     - 搜索高亮、命中折叠 `<details>` 自动展开、刷题模式全局隐藏与单题恢复、跨讲切换选项数一致、窄屏抽屉开关正常。
   - **复算脚本聚合执行**：自动扫描并运行 `lecture_notes/checks/calc-*.mjs`，任一 `assert` 失败即返回非零退出码。
   - **进度对账**：校验 `node scripts/validate-handout-outline.mjs` 与 `lecture_notes/state/progress.json` JSON 合法性。

2. **每讲独立复算脚本：`lecture_notes/checks/calc-<ID>.mjs`**
   - 用纯 Node `node:assert/strict` 编写，覆盖本讲全部诊断题、例题、变式分支、自测题的独立数值计算、解集端点代回、区间外特值证伪、极端情形与量纲核对。
   - 后续修改文稿任一参数，跑 `node lecture_notes/scripts/verify.mjs` 即可第一时间拦截计算或跨处同步不一致。

---

### 方案 5：Kami SVG 参数化绘图底座（`svg-kit.mjs`）

**目标**：避免后续写 `M-06`（导数图像）、`M-11`（立体几何截面/外接球）、`M-12`（圆锥曲线）、`P-09`（振动与波）时手算 SVG 坐标出错或风格走样。

- **模块路径**：`lecture_notes/scripts/svg-kit.mjs`
- **职责**：
  1. 导出唯一 Kami 调色板常量（`parchment: #f5f4ed`, `ink: #141413`, `ink2: #3d3d3a`, `ink4: #6b6a64`, `brand: #1B365D`, `warn: #8b4513`, `rule: #d8d4c4`）与标准 `<style>` 模板，**自动注入 `#fig-<slug>` 前缀**；
  2. 提供通用坐标系/函数曲线采样器、空实心端点标注器、受力箭头/角度弧线绘制器，直接从同一组方程参数生成 SVG 文件，实现**数据与图形 100% 同源**；
  3. 立体几何章节（`M-11`）直接调用仓库已验证的 [skills/solver-lab/kit/](../../skills/solver-lab/kit/geometry.mjs) 空间投影与截面算法，输出套用 Kami 配色模板的干净静态 SVG。

---

### 方案 6：多讲总目录首页与跨讲互链

- **自动生成总目录页**：`build.mjs` 每次全量构建时，读取 `docs/handout/outline.json`、`lecture_notes/state/progress.json` 与已构建讲义清单，在 `lecture_notes/deliverables/index.html` 生成一份遵循 Kami 纸面体例的**总入口页**：
  - 顶部带按学科（全部 / 数学 / 物理）、按状态（已验证 / 编写中 / 未开始）筛选与标题/知识点搜索；
  - 展示每条主线的四层目标摘要、先修关系与成品直达链接；
  - 兼容手机窄屏与离线直接打开（相对链接 `./M-05-segment-function.html`）。
- **单讲侧栏联动**：
  - 跨讲 `<select>` 按学科使用 `<optgroup label="数学">` / `<optgroup label="物理">` 分组，扩展到 31 讲依然清晰；
  - 侧栏顶部增加 `← 全部讲义` 链接指向 `./index.html`。

---

## 三、开发节奏与阶段排期

```mermaid
flowchart LR
    P0["Phase 0\n样板基线收尾"] --> P1["Phase 1\n基础设施一次性到位"]
    P1 --> P2["Phase 2\n批次 1 剩余 4 讲跑通"]
    P2 --> P25["Phase 2.5\n引擎小修 + 批次 1 实战升维"]
    P25 --> P3["Phase 3\n批次 2(13讲) 与 批次 3(12讲) 双轨铺开"]
```

### Phase 0 · 样板基线收尾（优先做，打干净起点）
- **任务**：
  1. 修正 [M-05-segment-function.md](../../lecture_notes/manuscript/math/M-05-segment-function.md) 目标表第 21 行的「例 6」（改为 `例 5、命题 5.2，开放追问`）并重新构建；
  2. 在 `checks/math-M-05.md` 与 `checks/physics-P-04.md` 补记本轮语义容器与导航搜索回归结果；
  3. 提交当前已验证改动，形成干净的样板基线 commit。
- **验收标志**：`git status` 干净，两讲 HTML 无遗留引用错漏。

### Phase 1 · 基础设施一次性到位（铺好 31 讲轨道）
建议按依赖顺序拆成 4 个可独立验收的小提交：
1. **公式引擎 + 手机适配加固**：实现 `scripts/math-ml.mjs`，在 `build.mjs` 接入 `$...$` / `$$...$$`，补齐 `.math-display` 窄屏滚动与 `<math>` 搜索避让；在 320 / 390 / 1440 px 实测通过。
2. **自动化门禁 + 复算示范**：落地 `scripts/verify.mjs`（含真实 320/390 px 视口测量与目标表题号对账），为 `M-05`、`P-04` 补齐 `checks/calc-M-05.mjs` 与 `checks/calc-P-04.mjs` 并全部跑通。
3. **PDF 导出流水线**：落地 `scripts/export-pdf.mjs`（含教师完整版 / `--student` 学生版选项）与 `@media print` 长例题分页优化，导出 `M-05`、`P-04` A4 PDF 并逐页抽检分页与公式清晰度，消掉 `progress.json` 里的 PDF 待办。
4. **总目录页 + SVG 绘图底座**：`build.mjs` 自动生成 `deliverables/index.html` 与侧栏 `<optgroup>` 分组；沉淀 `scripts/svg-kit.mjs`。

### Phase 2 · 攻克批次 1 剩余 4 讲（按难度递增压测全套能力）
坚持**一讲一闭环一提交**（每讲必须过 `build → verify → export-pdf → 对抗复审 → commit`）：

| 顺序 | 主线 | 重点压测的新能力 |
| --- | --- | --- |
| **1** | **P-02 摩擦与平衡** | 力学受力图复用 `svg-kit.mjs`；与 `P-04` 打通跨讲互链与边界衔接 |
| **2** | **M-06 导数基础** | 首个重度公式讲义，全面检验 MathML 分式/极限/导数在手机与 PDF 的渲染效果 + 方程驱动函数图像 |
| **3** | **M-11 立体几何** | 复用 `skills/solver-lab/kit/` 投影内核自动生成 Kami 风格 3D 截面与球模型 SVG |
| **4** | **M-12 解析几何** | 压测重代数运算的 `calc-M-12.mjs` 独立复算 + 圆锥曲线参数化出图 + 长推导跨页 PDF 分页 |

- **里程碑验收**：批次 1 共 6 讲全部进入「已验证」，覆盖代数、微积分、立几、解几、力学五类核心场景，基础流水线跑通。

### Phase 2.5 · 引擎小修与批次 1 实战升维（进入 Phase 3 前置门禁）

试读复盘发现批次 1 偏概念解说、缺少可直接照搬的分步解题流程与部分高考经典母题（资料库中已有沉淀但被压薄或延后）。在铺开剩余 25 讲前，先完成一轮引擎收口与批次 1 内容升维，将 6 讲样板拉齐至新标准（遵循 [AGENTS.md](../../lecture_notes/AGENTS.md) 新增的「实战深度、解题步骤与经典母题标准」）：

#### 1. 前置工程小修（1 个独立提交，此时仅 6 讲改造成本最低）
- **修复 `math-ml.mjs` 函数名细空格**：在变量/数字后的函数名前、以及非括号参数前自动补 `<mspace width="0.167em"/>`（解决 `mg\sin\theta` 粘连成 `mgsinθ`），补进 `checks/calc-mathml.mjs` 回归用例，重建现有 6 讲、过全量 `verify` 并重导 PDF。
- **固化 SVG 图形自动检测**：把 P-02 重做时用到的 `getBBox` 标注越界/重叠检测收进 `scripts/verify.mjs`，成为全套 31 讲的默认门禁。
- **台账清理**：清除 `state/progress.json` 中 `M-05`/`P-04` 过期的「生成 PDF」待办项，补齐二者的 `artifacts.calc` 字段并刷新 `tooling.verify.baseline`。

#### 2. 批次 1 六讲实战升维清单（一讲一闭环一提交，全用原创数据 + 独立复算 + 同源 SVG）

| 讲次 | 必补的实战解题步骤（SOP）与经典母题 | 对应仓库参考资料（仅取模型与范式，不抄原题） |
| --- | --- | --- |
| **P-02 摩擦与平衡** | 补经典**「水平/斜面双物块 A、B 叠放静摩擦与临界滑动」**（区分水平拉上块 A vs 拉下块 B：整体求加速度 → 隔离判界面静摩擦谁先达上限 → 比较地面与界面两处临界力的 4 步解题 SOP + 受力图 + 复算） | `physics-04-answers.txt`、`physics-06-answers.txt`、`bishua-2027-physics-p02-friction` |
| **P-04 传送带与板块** | 兑现 `outline.json` L3 承诺，补齐**「滑块—木板」双物块叠放相对滑动模型**（覆盖无外力初速度型 + 有外力拉动临界分离型、整体/隔离加速度关系、共速防滑离最小板长、v–t 双线面积差与摩擦生热 + 4 步解题 SOP + SVG + 复算） | `output/material-learning-20261103/physics-06-answers.txt`、`bishua-2027-physics-p03-board`、`physics-06` |
| **M-05 分段函数** | 补高考高频母题**「分段/复合嵌套方程 $f(f(x))=k$ 根的个数」**（外层画图/求值定 $t$ → 内层逐 $t$ 截水平线数 $x$ → 合并去重检端点的 3 步 SOP + 原创例题与图像 + 复算） | `bishua-2027-k06`、`bishua-2027-k07`、`bishua-2027-m02-s05` |
| **M-06 导数基础** | ① 为含参单调分类讨论、数根、隐零点补齐结构化「审题信号 → Step 1..N → 分岔判据」解题步骤卡，并在例题解答中标出步骤对应；② 隐零点补一道**指对同构/含参极值代换**进阶母题；③ L3 选读拓展新增**「隐函数求导与曲线切线」**（对 $F(x,y)=0$ 两边关于 $x$ 求导求圆/椭圆/二次曲线切线，显式注明选读与适用条件，并衔接到 `M-12`） | `bishua-2027-m03-t02`、`bishua-2027-k12`、`bishua-2027-m03-s02`、`math.txt` |
| **M-11 立体几何** | 对照方法卡补齐各核心考向的实战解题步骤卡片（如线面平行/垂直转化链、空间建系选原点与法向量 4 步、外接球球心定位 3 步、截面作图交线延长法 3 步），核查例题与步骤一一对应 | `bishua-2027-k30`~`k34`、`math.txt` |
| **M-12 解析几何** | 补齐核心考向实战步骤卡（直线设法避斜率不存在 3 步、联立韦达设而不求 5 步、中点弦点差法 4 步、定点定值主元恒等式 4 步），核查与 `M-06` 隐函数切线互链 | `bishua-2027-k38`~`k44`、`bishua-2027-m10-t16`~`t19` |

- **Phase 2.5 验收标志**：6 讲全部补齐 `checks/<学科>-<ID>.md` 顶部「经典母题覆盖清单」、全量 `verify` 0 失败（含 `getBBox` 检查）、重导全部教师/学生 PDF 抽检通过、追加一节 `checks/cross-links.md`。

### Phase 3 · 批次 2（13 讲）与批次 3（12 讲）双轨铺开
优先按**「先闭合已建主干先修链，再双轨铺开」**顺序推进（参考 [outline.json](outline.json) 先修拓扑序）：
1. **第一段（闭合力学前四讲主干）**：`P-01`（运动描述与图像）→ `P-03`（牛顿定律与连接体，重点覆盖多体连接/叠放整体隔离与瞬时加速度），打通 `P-01 → P-02 → P-03 → P-04` 连续 4 讲零断点；
2. **第二段（闭合函数与导数主干）**：`M-01 → M-02 → M-03 → M-04`（`M-03` 覆盖抽象函数与函数性质综合），打通 `M-01 → M-02 → M-03 → M-04 / M-05 → M-06` 连续 6 讲零断点；
3. **第三段（剩余批次 2）**：先收尾数学线，再按总纲的先修顺序推进物理线。
   - 数学线：`M-08`（三角）→ `M-09`（向量复数，同时闭合 `M-09 → M-11 → M-12` 几何链）→ `M-10`（数列）；
   - 物理按 `P-05`（曲线运动）→ `P-06`（万有引力）→ `P-07`（功与能）→ `P-08`（动量）→ `P-09`（振动与波）推进。这五讲跨批次 2、3，批次归属沿用总纲。
4. **第四段**：接续交付批次 2 的 `P-10`（静电场）、`P-11`（恒定电流），安排小范围学生试读，再按总纲推进 `M-07`、`M-13`、`M-14` 和 `P-12`～`P-17`。
- **阶段回归**：每完成 3 讲执行一次全量 `build.mjs + verify.mjs + export-pdf.mjs` 回归，并追加一节 `checks/cross-links.md`。

批次 2 的 13 讲均已通过成品验收。P-10、P-11 的先修与教材范围已复核，学生试读待采集。[批次 2 互链台账](../../lecture_notes/checks/cross-links.md)

---

## 四、单讲标准作业 SOP（给接手执行者的检查清单）

编写或升维每一条主线时，严格按以下 7 步推进（遵循 [lecture_notes/AGENTS.md](../../lecture_notes/AGENTS.md)）：

1. **双资料库盘点与定清单**：核对 `outline.json` 四层目标与方法卡，同时查阅 `skills/solver-lab/references/study/` 卡片和 `output/material-learning-20261103/` 对应专题提取文本；在 `checks/<学科>-<ID>.md` 顶部写出**「本讲经典母题覆盖清单」**，确认总纲承诺模型无一遗漏，并在 `sources/chapter-map.md` 与 `sources/registry.json` 登记来源（无纸书页码留空标「未核验」）。
2. **写解题步骤 SOP 与文稿**：在 `manuscript/<学科>/<ID>-<slug>.md` 按固定七段编写，用 `:::concept / :::example / :::pitfall / :::practice` 划定区块；L1/L2 每个核心考向必配 `:::concept 解题步骤：<考向名>`（审题信号 → Step 1..N → 分岔判据 → 收尾检验），例题 `**解**` 与步骤编号显式对应；复杂公式写 `$...$` / `$$...$$`。读题必需的图放进题干，尽量与题干同页；解法对照和方法总结图可以独立排版。
3. **写脚本独立复算与出图**：编写 `checks/calc-<ID>.mjs` 独立验证全部例题/诊断/自测/端点/反例/量纲；用 `svg-kit.mjs` 同源生成配图，附 `#fig-*` 隔离并在出图脚本内嵌几何断言。
4. **对抗式自查**：按 `AGENTS.md` 第 4 节逐项挑刺（端点归属、临界取等、缺条件伪结论、反例前提完整性、四处跨处同步一致、解题步骤与例题是否脱节），将复算表与修正记录写入 `checks/<学科>-<ID>.md`。
5. **构建、自动化门禁与配图目检**：执行 `build.mjs` → `verify.mjs`（确认 0 失败、真实 320/390 px 零溢出、`getBBox` 无压字越界），并在桌面与手机窄屏打开成品逐图目检。
6. **PDF 导出与分页抽检**：执行 `export-pdf.mjs`（教师版 + `--student` 学生版），核查 A4 分页、长推导衔接、公式矢量渲染、学生版隐藏解答与灰度可辨识度。
7. **更新状态与提交**：仅在全部门禁与母题覆盖验收通过后更新 `state/progress.json` 为「已验证」，坚持一讲一闭环一提交。
