# 复算与渲染记录：P-03 牛顿定律与连接体

- 检查日期：2026-12-06（首版成稿与门禁实测）
- 稿件：`manuscript/physics/P-03-newton-systems.md`
- 成品：`deliverables/P-03-newton-systems.html`
- 方法标签：**整体—隔离双路互检**、**参数不变性扫描**、**极端情形**（$m_B \to 0$、$m/M \to 0$）、**三大观点交叉核对**、**量纲检查**、**图形核对**、**渲染核对**
- 可运行复算：`checks/calc-P-03.mjs`（`node lecture_notes/checks/calc-P-03.mjs`，15 组断言全部通过）

## 本讲经典母题覆盖清单

盘点来源三处并列：`docs/handout/outline.json` P-03 四层卡片（L0/L1/L2 `p03-systems` + `physics-04`、L3 `physics-15`、`labs: p03-lab-newton`）；方法卡 `physics-bishua-2027.json` 的 `p03-systems` / `p03-lab-newton` 与 `physics.json` 的 `physics-04` / `physics-15`；微突破素材 `output/material-learning-20261103/physics-04-questions.txt`（动力学图像）与 `physics-15-questions.txt`（三大观点选用）。

| # | 经典母题 | 层级 | 资料库出处 | 本讲落点 | 闭环证据 |
| --- | --- | --- | --- | --- | --- |
| 1 | 单物体合外力列牛顿第二定律 + 视重判超重失重（不看速度方向） | L0/L1 | `p03-systems` | §3.1 `解题步骤：单物体动力学与超重失重` + D1/D2 + 例 1 + S1 | 向下减速示数 720 N 超重、断绳 0 N |
| 2 | **瞬时加速度：轻绳突变 vs 完好轻弹簧不突变**（双构型对比） | L1 | `p03-systems` | §3.2 `解题步骤：约束解除瞬间的瞬时加速度` + 例 2 + S2 | 构型甲 $a_A=30\downarrow, a_B=0$；构型乙 $a_A=20\uparrow, a_B=10\downarrow$；图 1 |
| 3 | **共加速度连接体**：整体求 $a$ → 隔离求内力 + 内力按质量分配（与 $\mu$ 无关） | L2 | `p03-systems` | §4.1 `解题步骤：连接体的整体法与隔离法` + 例 3(1) + S3 | 双路互检 $N_{AB}=15\ \text{N}$；$\mu \in \{0, 0.1, 0.2, 0.4\}$ 内力恒定；图 2 左 |
| 4 | **异方向加速度连接体（定滑轮）**：隔离联立 + 失重 $T < m_B g$ | L2 | `p03-systems` | §4.1 + 例 3(2) | $a=4\ \text{m/s}^2$、$T=12\ \text{N} < 20\ \text{N}$；图 2 右 |
| 5 | **动力学图像解码**：粗糙面 $a\text{–}F$ 斜率截距 + $F\text{–}t$ 反向不立刻调头 | L2 | `physics-04`；微突破 4 | §4.2 `解题步骤：动力学图像解码` + 例 4 + S4 | $m=2, \mu=0.2$；$F$ 反向仍正向减速至 $0$，位移 $12\ \text{m}$；图 3 |
| 6 | **探究牛顿第二定律实验**：$m \ll M$ 系统误差定量核算 + 截距/弯曲诊断 | L3 | outline `labs: p03-lab-newton` | §5.1 `解题步骤：牛顿第二定律实验误差与截距诊断` + 例 5 | $a_{\text{真}}=2.0$ vs $a_{\text{近}}=2.5$（误差 25%）；$m/M=1\%$ 误差 1%；图 4 |
| 7 | **力学三大观点（力、能、动量）选用判据与双路互校** | L3 | `physics-15`；微突破 15 | §5.2 `解题步骤：力学三大观点的选用判据` + 例 6 + 开放追问 | 上滑 $s=4\ \text{m}, t=1\ \text{s}$ 三路一致；往返 $v=4\sqrt{2}$ 双法一致；图 5 |

**覆盖判定**：L1 2 道（例 1、例 2）、L2 2 道（例 3 双构型、例 4 双图像）、L3 2 道（例 5 实验误差、例 6 三大观点 + 开放追问），完整兑现 `outline.json` 全部四层卡片与 `p03-lab-newton` 实验承诺，无占位空洞。与 P-02（叠放体临界）和 P-04（传送带与板块）职责清晰无重复。

## 一、逐题复算

统一取 $g = 10\ \text{m/s}^2$，$\sin 37^\circ = 0.6$，$\cos 37^\circ = 0.8$。

| 编号 | 题目要点 | 答案 | 复核方式 | 结果 |
| --- | --- | --- | --- | --- |
| D1 | $2\ \text{kg}$ 受右 $10\ \text{N}$、左 $4\ \text{N}$ | $a = 3\ \text{m/s}^2$ 向右 | 合力除以质量 | 通过 |
| D2 | 「向上运动一定超重」 | 错，只看加速度方向 | 概念判据 | 通过 |
| D3 | 原长 $10\ \text{cm}$、$2\ \text{N}$ 拉至 $14\ \text{cm}$ | $k = 50\ \text{N/m}$ | $F/\Delta l$ | 通过 |
| D4 | 剪断细绳后加速度是否仍相等 | 否，需解除约束后重算 | 约束性质 | 通过 |
| 例 1 | $60\ \text{kg}$ 升降机三状态 | $(1)$ $480\ \text{N}$ 失重；$(2)$ $720\ \text{N}$ 超重；$(3)$ $0\ \text{N}$ 完全失重 | $N = m(g+a)$ | 通过 |
| 例 2 | $m_A=1, m_B=2$ 绳—弹簧双构型剪绳 | 甲：$a_A=30\downarrow, a_B=0$；乙：$a_A=20\uparrow, a_B=10\downarrow$ | 剪前静力 + $m_B \to 0$ 极端检验 | 通过 |
| 例 3(1) | 粗糙面 $\mu=0.2$ 推 $2\ \text{kg}+3\ \text{kg}$，$F=25\ \text{N}$ | $a=3\ \text{m/s}^2$，$N_{AB}=15\ \text{N}$ | 整体/隔离 A、B 双路 + 多 $\mu$ 不变性验证 | 通过 |
| 例 3(2) | 定滑轮连光滑桌面 $3\ \text{kg}$ 与悬挂 $2\ \text{kg}$ | $a=4\ \text{m/s}^2$，$T=12\ \text{N} < 20\ \text{N}$ | 隔离联立 + 失重检验 | 通过 |
| 例 4(1) | $a\text{–}F$ 过 $(4,0)$ 与 $(14,5)$ | $m=2\ \text{kg}$，$\mu=0.2$（延拓纵截距 $-2$） | 斜率 $1/m$、横截距 $\mu mg$ 代回 | 通过 |
| 例 4(2) | $2\ \text{kg}$ 光滑面受 $+6\ \text{N}$（$0\text{–}2\ \text{s}$）与 $-6\ \text{N}$（$2\text{–}4\ \text{s}$） | $v(2)=6$、$v(4)=0$、$x=12\ \text{m}$（$2\ \text{s}$ 不反向） | 分段运动学 + $v\text{–}t$ 三角形面积 | 通过 |
| 例 5 | $M=0.40, m=0.10\ \text{kg}$ 实验误差 | $a_{\text{真}}=2.0$、$T=0.80\ \text{N}$、相对误差 $25\%$ | 联立解 + $m/M=1\%$ 极端验证 | 通过 |
| 例 6 | $2\ \text{kg}$ 以 $8\ \text{m/s}$ 冲上 $37^\circ$ 斜面（$\mu_k=0.25$） | $a=-8\ \text{m/s}^2$、$s=4\ \text{m}$、$t=1\ \text{s}$ | 动力学 / 动能定理 / 动量定理三路一致 | 通过 |
| 开放追问 | 例 6 最高点补设 $\mu_s=\mu_k$ 下滑回底端 | $a_{\text{下}}=4\ \text{m/s}^2$，$v=4\sqrt{2}\approx 5.66\ \text{m/s}$ | 动力学与全程动能定理双法互校 | 通过 |
| S1 | $50\ \text{kg}$ 向上减速 $3\ \text{m/s}^2$ | $350\ \text{N}$ 失重 | $N = m(g-3)$ | 通过 |
| S2 | 两 $2\ \text{kg}$ 球绳—弹簧剪顶部绳 | $a_A=20\ \text{m/s}^2\downarrow$，$a_B=0$ | 瞬时突变法 | 通过 |
| S3 | 光滑面 $3\ \text{kg}+5\ \text{kg}$ 互换 $16\ \text{N}$ 推力侧 | $a=2$；推 A 得 $10\ \text{N}$，推 B 得 $6\ \text{N}$ | 质量分配 | 通过 |
| S4 | $a\text{–}F$ 过 $(6,0)$ 与 $(18,4)$ | $m=3\ \text{kg}$，$\mu=0.2$ | 斜率与横截距 | 通过 |

| 量纲抽查 | 结果 |
| --- | --- |
| $a\text{–}F$ 斜率 $k = 1/m$ | $(\text{m/s}^2)/\text{N} = \text{kg}^{-1}$ ✓ |
| 动能定理 $F_{\text{合}}s = \Delta E_k$ | $\text{N}\cdot\text{m} = \text{J}$ ✓ |
| 动量定理 $F_{\text{合}}t = \Delta p$ | $\text{N}\cdot\text{s} = \text{kg}\cdot\text{m/s}$ ✓ |

## 二、图形与渲染核对

- **配图脚本**：`scripts/figures-P-03.mjs` 同源生成 5 张内联 SVG（`newton-instant-cut.svg`、`newton-connected-bodies.svg`、`newton-dynamics-graphs.svg`、`newton-lab-errors.svg`、`newton-three-views.svg`），全部带 `#fig-p03-*` 作用域样式，通过内嵌几何/数值断言。
- **配图双检 + 拼版目检**：Edge 1440 px 实测 5 张图共 103 处 `<text>` 越界 0 处、互压 0 处。首轮自动门禁抓出图 3 右面板 `F = +6 N` 压纵轴标签、次轮抓出左面板 `(4, 0) = μmg` 压横轴刻度 `8`；拼版截图（`tmp/p03-figs-sheet.png`）目检另发现图 3 左面板斜率标注近线、右面板 `v(4) = 0` 近虚线、图 4 `过度平衡` 虚线末端穿 `理想 a = F/M`——全部坐标微调并二次截图复验清零。
- **静态与浏览器门禁**：成品 `deliverables/P-03-newton-systems.html`（161.4 KB，5 图 / 目录 7 项 / 语义块 15 处：concept=6, example=6, pitfall=1, practice=2）；`.math-error` 0 处（本轮为 `math-ml.mjs` 补齐物理高频符号 `\ll` → `≪`、`\gg` → `≫` 并入 `calc-mathml.mjs` 回归）。
- **四档视口零溢出**：desktop-1440（`iw=1414, scroll=1399`）、tablet-900（`iw=874, scroll=859`）、mobile-390（真实 `iw=390, scroll=390`）、mobile-320（首轮 4 条长行内算式把视口撑至 `iw=364`，拆短后实测真实 `iw=320, scroll=320`）。
- **A4 双版 PDF 导出**：
  - 教师版 `deliverables/pdf/P-03-newton-systems.pdf`：**16 页**，MediaBox `0 0 594.96 841.92`（A4）。
  - 学生版 `deliverables/pdf/P-03-newton-systems.student.pdf`：**13 页**，MediaBox `0 0 594.96 841.92`（A4，折叠解答隐藏，比教师版少 3 页）。

## 三、对抗自查与修正记录

1. **公式符号缺口**：首轮构建发现 `math-ml.mjs` 缺少 `\ll`（7 处 `m \ll M` 报 `.math-error`）。未在正文绕写，而是在共享引擎 `MO_SYMBOLS` 补齐 `ll: '≪'`、`gg: '≫'` 并加 2 条 `calc-mathml.mjs` 回归用例，惠及后续物理电路与天体各讲。
2. **320 px 极窄视口撑宽**：首轮 `mobile-320` 实测 `iw=364`，用探针定位 4 条超宽行内公式（例 3 总摩擦力、例 3 隔离回代、开放追问根式、S1 视重连等式，宽 236–360 px），全部拆分为紧凑短式后回到 `iw=320, scroll=320`。
3. **题设缺口显式声明**：开放追问中只给 $\mu_k = 0.25$ 时显式按 P-02 §5.3 口径先判题设缺口，不静默默认 $\mu_s = \mu_k$。

## 四、跨讲互链

与 P-01 / P-02 / P-04 闭合力学四讲主干，全量互链核对见批次台账 [`checks/cross-links.md`](cross-links.md)（2026-12-06「力学主干闭环」节）。
