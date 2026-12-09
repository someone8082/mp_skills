# M-08 三角函数与解三角形

| 项目 | 内容 |
| --- | --- |
| 知识点 ID | M-08（对应 `docs/handout/outline.json`） |
| 学科 / 模块 | 数学 · 必修·函数 / 必修·几何与代数 |
| 教材对照 | 人教 A 版必修第一册 第五章 三角函数 / 必修第二册 第六章 6.4.3 余弦定理、正弦定理（印刷页码未核验） |
| 先修 | [M-03 · 函数概念与性质](../../deliverables/M-03-function-properties.html)（周期、对称与单调区间口径）、[M-02 · 不等式工具](../../deliverables/M-02-inequalities.html)（二次最值与基本不等式） |
| 建议课时 | 4 课时：课内基础 1.5 课时，高考综合 1.5 课时，选读拓展 1 课时 |
| 版本 | v1.1 · 2026-12-07（补齐三角分式的定义域） |

## 一、学习目标

同一份材料按四种读法组织，读者按自己的缺口选入口。

| 层次 | 学完能做到 | 检验方式 |
| --- | --- | --- |
| 前置补习 | 用单位圆定位四象限符号，避开同角开方丢号；掌握弧度扇形、诱导公式、辅助角象限与平移伸缩的顺序差异 | 诊断题 D1–D4 |
| 课内基础 | 按四类入口拆配角完成恒等变换并规范缩域求角；识别三角形边角齐次式并处理角平分线、中线多三角形拼接与 SSA 双解 | 例 1、例 2，自测 S1、S2 |
| 高考综合 | 由峰谷与方向中线点读图定解析式，整体换元求限定区间值域与交点根和；用三角换元 $t = \sin x + \cos x$ 解二次型根数参数范围 | 例 3、例 4，自测 S3 |
| 选读拓展 | 借相位扇形带反求整段单调的 $\omega$ 双支并集，卡端点求零点个数 $\omega$ 范围；在定边定角与锐角域约束下选用化边或化角求周长与线性组合最值 | 例 5、例 6，自测 S4，开放追问 |

**本讲不做什么**：不展开向量的坐标、数量积与三角形四心体系（归 [M-09 平面向量与复数](../../deliverables/M-09-vector-complex.html)，本讲仅用中线长度公式做独立互校）；不讲反三角函数图像与导数含参三角不等式（归 [M-06 · 导数与单调性、极值、零点](../../deliverables/M-06-derivative-basics.html) 及下游导数进阶）。本讲打通高考两大必考模块——**三角恒等变换与图像性质**、**正余弦定理与解三角形最值**。

## 二、前置补习

三角大题与解三角形的基础丢分常出在四个动作：同角开平方忘看象限符号、诱导公式只背口诀不查原函数符号、辅助角只算 $\tan\varphi$ 乱定象限、以及把横移量直接加在相位 $\varphi$ 上而忘记除以 $\omega$。

:::practice 前置诊断（D1–D4）
- **D1** 已知 $\sin\alpha = \dfrac{3}{5}$，且 $\alpha$ 是第二象限角，求 $\cos\alpha$ 与 $\tan\alpha$；若去掉「第二象限」改为 $\alpha \in (0, \pi)$，结果有几支？
- **D2** $(1)$ 半径 $r = 4$、圆心角 $\theta = \dfrac{2\pi}{3}$ 的扇形，求弧长 $l$ 与面积 $S$；$(2)$ 在 $\sin\alpha\ne0$ 且 $\cos\alpha\ne0$ 时化简：
  $$\dfrac{\sin(\pi + \alpha)\cos\left(\frac{\pi}{2} - \alpha\right)}{\tan(\pi - \alpha)}$$
- **D3** 把 $y = \sqrt{3}\sin x - \cos x$ 化为 $A\sin(x + \varphi)$（$A > 0,\, |\varphi| < \pi$）形式，并写出 $\cos^2 x$ 的降幂公式。
- **D4** 把 $y = \sin x$ 的图像先向左平移 $\dfrac{\pi}{3}$ 个单位，再把横坐标压缩为原来的 $\dfrac{1}{2}$，写出所得函数；若颠倒两步顺序，结果相同吗？

<details>
<summary>诊断答案与缺口提示</summary>

- **D1**：第二象限 $\cos\alpha < 0$，得 $\cos\alpha = -\dfrac{4}{5}$，$\tan\alpha = -\dfrac{3}{4}$；若只给 $\alpha \in (0, \pi)$，第一、二象限均可，有 $\cos\alpha = \pm\dfrac{4}{5}$ **两支**。**缺口信号**：开平方习惯只取正根，忽略单位圆象限符号检查。
- **D2**：$(1)$ $l = r\theta = \dfrac{8\pi}{3}$，$S = \dfrac{1}{2}r^2\theta = \dfrac{16\pi}{3}$；$(2)$ 原式 $= \dfrac{(-\sin\alpha)\sin\alpha}{-\tan\alpha} = \sin\alpha\cos\alpha$。**缺口信号**：诱导公式混淆「原角所在象限决定符号」，或只检查正切有定义，漏查分母不能为零。原式要求 $\cos\alpha$、$\sin\alpha$ 都非零。
- **D3**：提取 $A = 2$，得 $\cos\varphi = \dfrac{\sqrt{3}}{2} > 0$、$\sin\varphi = -\dfrac{1}{2} < 0$（第四象限），故 $y = 2\sin\left(x - \dfrac{\pi}{6}\right)$；降幂公式 $\cos^2 x = \dfrac{1 + \cos 2x}{2}$。**缺口信号**：仅凭 $\tan\varphi = -\dfrac{1}{\sqrt{3}}$ 乱选象限，漏看正余弦双号。
- **D4**：先左移后横缩得 $y = \sin\left(2x + \dfrac{\pi}{3}\right)$；先横缩后左移把 $x$ 换为 $x + \dfrac{\pi}{3}$，得 $y = \sin\left(2x + \dfrac{2\pi}{3}\right)$，**不相同**。**缺口信号**：平移误直接加减相位 $\varphi$，忘记平移只替换自变量 $x$。

四题全对可直接进入第三节；D1–D3 有疑问先读 3.1，D4 有疑问精读 4.1。
</details>
:::

## 三、课内基础

### 3.1 三角恒等变换的四类入口与给值求角

三角恒等变换的公式看似繁多，本质只有一条核心主线——**看角、看名、看次**：先把目标角拆成已知角的和、差、倍、半，再借降幂公式与辅助角公式统一成单一同名函数。其中「给值求角」是最容易阴沟翻船的题型，核心在于**用已知三角值反过来缩紧角域**，删掉伪解。

:::concept 解题步骤：三角恒等变换的四类入口与给值求角
- **审题信号**：弦切齐次式化简、给角求值、给值求值、或给值求角（含多个锐角/钝角组合）。
- **固定步骤**：
  1. **第一步（先写角关系，再选公式）**：把目标角表成已知角的线性组合，例如 $\beta=(\alpha+\beta)-\alpha$。弦切齐次式在 $\cos\alpha\ne0$ 时可同除适当次数的余弦，化为正切式；余弦为零时直接代回原式。
  2. **第二步（降幂升角与辅助角归一）**：用降幂公式处理 $\sin^2t$、$\cos^2t$。同频线性组合的振幅为 $R=\sqrt{a^2+b^2}$。$R=0$ 时原式恒为零；$R>0$ 时，用 $\cos\varphi=\dfrac{a}{R}$ 和 $\sin\varphi=\dfrac{b}{R}$ 一起定相位。
  3. **第三步（给值求角先缩角域）**：把原始角的区间映到新角上；若新角横跨两象限（如 $\alpha + \beta \in (0, \pi)$），**务必拿已知函数值与端点或同族已知角比大小**，排除不可能象限后再开方求另一三角值。
  4. **第四步（选单调函数定唯一角）**：目标角在 $(0, \pi)$ 优先算 $\cos$，在 $\left(-\dfrac{\pi}{2}, \dfrac{\pi}{2}\right)$ 优先算 $\sin$ 或 $\tan$，确保区间内单射唯一。
- **常见分岔与收尾检验**：用正切和差公式时，先查 $\cos\alpha$、$\cos\beta$ 均非零，再查 $1\mp\tan\alpha\tan\beta\ne0$。若单角正切无定义，可先用正弦与余弦的和差公式，再判断和角或差角的正切是否有定义。例如 $\tan(90^\circ+45^\circ)=-1$。开平方前标明终边象限。
:::

:::example 例 1：弦切齐次化简与缩域给值求角（基础）
$(1)$ 已知 $\tan\alpha = 2$，求 $\dfrac{3\sin\alpha - \cos\alpha}{\sin\alpha + 2\cos\alpha}$ 与 $\sin^2\alpha + 2\sin\alpha\cos\alpha$ 的值；

$(2)$ 已知 $\alpha, \beta \in \left(0, \dfrac{\pi}{2}\right)$，且 $\cos\alpha = \dfrac{5}{13}$，$\sin(\alpha + \beta) = \dfrac{3}{5}$，求 $\cos\beta$ 的值，并说明为何不能把 $\cos(\alpha + \beta)$ 取成正值。

**解**

1. **第一步（解 $(1)$：弦切齐次同除 $\cos\alpha$ 与补分母 $1$）**：
   因 $\tan\alpha = 2$，故 $\cos\alpha \ne 0$。
   - 一次齐次分式分子分母同除 $\cos\alpha$：
     $$\dfrac{3\sin\alpha - \cos\alpha}{\sin\alpha + 2\cos\alpha} = \dfrac{3\tan\alpha - 1}{\tan\alpha + 2} = \dfrac{6 - 1}{2 + 2} = \dfrac{5}{4}$$
   - 二次齐次整式补分母 $\sin^2\alpha + \cos^2\alpha = 1$ 后同除 $\cos^2\alpha$：
     $$\sin^2\alpha + 2\sin\alpha\cos\alpha = \dfrac{\tan^2\alpha + 2\tan\alpha}{\tan^2\alpha + 1} = \dfrac{4 + 4}{4 + 1} = \dfrac{8}{5}$$
2. **第二步（解 $(2)$：写角关系并缩紧 $\alpha + \beta$ 的象限）**：
   目标角 $\beta = (\alpha + \beta) - \alpha$。先由 $\alpha \in \left(0, \dfrac{\pi}{2}\right)$ 及 $\cos\alpha = \dfrac{5}{13}$ 得 $\sin\alpha = \dfrac{12}{13}$。
   初看只知 $\alpha + \beta \in (0, \pi)$，似乎锐角、钝角皆有可能；**立即拿正弦值比大小缩域**：
   $$\sin(\alpha + \beta) = \dfrac{3}{5} = \dfrac{39}{65} < \dfrac{60}{65} = \dfrac{12}{13} = \sin\alpha$$
   若 $\alpha + \beta$ 为锐角（落入 $\left(0, \dfrac{\pi}{2}\right]$），因正弦在第一象限严格递增，由 $\alpha + \beta > \alpha$ 必推得 $\sin(\alpha + \beta) > \sin\alpha$，与 $\dfrac{3}{5} < \dfrac{12}{13}$ **矛盾**！
   故 $\alpha + \beta$ 必为**第二象限钝角**，从而 $\cos(\alpha + \beta) = -\dfrac{4}{5}$。
3. **第三步（展开余弦差角公式求 $\cos\beta$）**：
   $$\cos\beta = \cos\left[(\alpha + \beta) - \alpha\right] = \cos(\alpha + \beta)\cos\alpha + \sin(\alpha + \beta)\sin\alpha$$
   代入得
   $$\cos\beta = \left(-\dfrac{4}{5}\right)\cdot\dfrac{5}{13} + \dfrac{3}{5}\cdot\dfrac{12}{13} = \dfrac{-20 + 36}{65} = \dfrac{16}{65}$$

**复核**

- 反算具体角度：$\alpha \approx 67.38^\circ$，钝角支 $\alpha + \beta \approx 143.13^\circ$，得 $\beta \approx 75.75^\circ \in (0, 90^\circ)$，且 $\cos 75.75^\circ \approx 0.2462 = \dfrac{16}{65}$，完全吻合。
- 若漏缩角域误取 $\cos(\alpha + \beta) = +\dfrac{4}{5}$，会算出伪解 $\dfrac{56}{65}$，对应 $\alpha + \beta \approx 36.87^\circ < \alpha$，导致 $\beta \approx -30.51^\circ < 0$，违背锐角条件。
:::

![例 1 单位圆象限符号与缩域证伪](../../assets/math/trig-unit-circle.svg)

*图 1：左面板总结单位圆定义与四象限符号；右面板直观呈现例 1(2) 的缩域机制——水平线 $y = \frac{3}{5}$ 低于 $\alpha$ 的纵坐标 $\frac{12}{13}$，第一象限交点角小于 $\alpha$（导致 $\beta < 0$），故只能取第二象限钝角支。*

### 3.2 解三角形的边角互化与多三角形拼接

解三角形的两大核心工具是**正弦定理** $\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = \dfrac{c}{\sin C} = 2R$ 与**余弦定理** $a^2 = b^2 + c^2 - 2bc\cos A$，配面积公式 $S = \dfrac{1}{2}bc\sin A$。遇到多三角形拼接（高、中线、角平分线或公共边），决胜关键在于锁定子三角形之间的**桥梁边**与**互补角**。

:::concept 解题步骤：解三角形边角路线选择与多三角形拼接
- **审题信号**：边角混合等式求角或边、SSA 判定解的个数、或含角平分线/中线/高的多三角形求解。
- **固定步骤**：
  1. **第一步（看结构选边化角还是角化边）**：
     - 边的**一次齐次式**（如 $\sqrt{3}a\cos C + c\sin A = \sqrt{3}b$）→ 用 $a = 2R\sin A$ **边化角**消去 $2R$，再用 $B = \pi - (A + C)$ 展开消项；
     - 边的**平方组合**或**正弦平方齐次式** → **角化边**套余弦定理直接认出角。
  2. **第二步（SSA 双解核验）**：已知 $a, b, A$ 求 $B$，由 $\sin B = \dfrac{b\sin A}{a}$ 必同时列出 $B$ 与 $\pi - B$ 两候选，检验 $A + B < \pi$；当 $A < 90^\circ$ 且 $b\sin A < a < b$ 时必有**两解**。
  3. **第三步（多三角形锁定桥梁与三线编码）**：
     - **角平分线 $AD$**：首选**面积拆和法** $S_{\triangle ABC} = S_{\triangle ABD} + S_{\triangle ACD}$，一步消去底边分段比；
     - **中线 $AD$**：首选**互补角余弦抵消法**——在 $\triangle ABD$ 与 $\triangle ACD$ 中对互补角 $\theta$ 与 $\pi - \theta$ 各写余弦定理相加，消去 $\cos\theta$ 得 $b^2 + c^2 = 2AD^2 + \dfrac{a^2}{2}$；
     - **一般共边拼接**：先在已知量多的子三角形求桥梁边或桥梁角，再传给另一子三角形。
  4. **第四步（合法性校验）**：约去 $\sin C$ 须说明 $C \in (0, \pi)$ 故 $\sin C > 0$；除以 $\cos A$ 前须单独验 $A = \dfrac{\pi}{2}$ 是否成立。
- **常见分岔与收尾检验**：中线长亦可用向量式 $4AD^2 = b^2 + c^2 + 2bc\cos A$ 做独立互校；收尾核查三角形三边不等式与「大边对大角」。
:::

:::example 例 2：边角互化与角平分线/中线拼接（基础）
在 $\triangle ABC$ 中，内角 $A, B, C$ 的对边分别为 $a, b, c$，满足
$$\sqrt{3}a\cos C + c\sin A = \sqrt{3}b$$
$(1)$ 求角 $A$ 的大小；

$(2)$ 若 $b = 4,\, c = 6$，点 $D$ 在边 $BC$ 上，分别求：① $AD$ 为 $\angle BAC$ 内角平分线时 $AD$ 的长；② $AD$ 为边 $BC$ 上中线时 $AD$ 的长。

**解**

1. **第一步（解 $(1)$：边的一次齐次式 → 边化角消项）**：
   由正弦定理把 $a, b, c$ 换为 $2R\sin A,\, 2R\sin B,\, 2R\sin C$ 并消去 $2R > 0$，得
   $$\sqrt{3}\sin A\cos C + \sin C\sin A = \sqrt{3}\sin B$$
   由 $B = \pi - (A + C)$ 展开 $\sin B = \sin(A + C)$，即 $\sin A\cos C + \cos A\sin C$，代入消去两侧的 $\sqrt{3}\sin A\cos C$：
   $$\sin C\left(\sin A - \sqrt{3}\cos A\right) = 0$$
   因 $C \in (0, \pi)$，故 $\sin C > 0$，得 $\sin A = \sqrt{3}\cos A$。若 $\cos A = 0$ 则 $\sin A = 0$（矛盾），故 $\cos A \ne 0$，得 $\tan A = \sqrt{3}$。又 $A \in (0, \pi)$，所以 $A = \dfrac{\pi}{3}$。
2. **第二步（解 $(2)$①：内角平分线用面积拆和法）**：
   因 $AD$ 平分 $\angle BAC = 60^\circ$，故 $\angle BAD = \angle CAD = 30^\circ$。由 $S_{\triangle ABC} = S_{\triangle ABD} + S_{\triangle ACD}$ 得
   $$\dfrac{1}{2}bc\sin 60^\circ = \dfrac{1}{2}c\cdot AD\sin 30^\circ + \dfrac{1}{2}b\cdot AD\sin 30^\circ$$
   两边消去 $\dfrac{1}{4}$ 并代入 $b = 4,\, c = 6$：
   $$\sqrt{3}bc = (b + c)\cdot AD \implies AD = \dfrac{24\sqrt{3}}{10} = \dfrac{12\sqrt{3}}{5}$$
3. **第三步（解 $(2)$②：中线用互补角余弦抵消法）**：
   先由余弦定理算底边：
   $$a^2 = b^2 + c^2 - 2bc\cos 60^\circ = 16 + 36 - 24 = 28$$
   故 $a = 2\sqrt{7}$，$BD = DC = \sqrt{7}$。
   记 $\angle ADB = \theta$，则 $\angle ADC = \pi - \theta$。在 $\triangle ABD$ 与 $\triangle ACD$ 中分别写余弦定理并相加（利用 $\cos\theta + \cos(\pi - \theta) = 0$）：
   $$c^2 + b^2 = 2AD^2 + 2BD^2 \implies 36 + 16 = 2AD^2 + 14$$
   解得 $AD^2 = 19$，故 $AD = \sqrt{19}$。

**复核**

- 建系独立互校：设 $A(0, 0)$、$B(6, 0)$、$C(2, 2\sqrt{3})$。中点 $D_2(4, \sqrt{3})$，长 $\sqrt{16 + 3} = \sqrt{19}$ ✓；角平分线分点按 $BD_1 : D_1C = 6 : 4 = 3 : 2$，得 $D_1(3.6,\, 1.2\sqrt{3})$，长 $\sqrt{17.28} = \dfrac{12\sqrt{3}}{5} \approx 4.157$ ✓。
- 角平分线 $4.157$ 小于中线 $4.359$（且介于短边 $4$ 与长边 $6$ 之间），几何直觉完全合理。
:::

![例 2 角平分线与中线拼接及 SSA 两解机制](../../assets/math/triangle-splice-lines.svg)

*图 2：左面板按真实比例画出例 2 的 $\triangle ABC$、内角平分线 $AD_1$ 与中线 $AD_2$；右面板展示 SSA 两解几何机制——当 $b\sin A < a < b$ 时，以 $C$ 为圆心、$a$ 为半径的圆弧与底射线交于钝角 $B_1$ 与锐角 $B_2$ 两点。*

## 四、高考综合

### 4.1 五点读图定解析式、图像变换顺序与交点计数

研究 $f(x) = A\sin(\omega x + \varphi) + D$（$A > 0,\, \omega > 0$）的所有题型都围绕一个动作展开：**把 $u = \omega x + \varphi$ 当作整体相位**。读图、平移伸缩、限定区间值域、单调区间与水平线交点计数，全都可以翻译成「相位 $u$ 在标准正弦波上扫过的区间」。

:::concept 解题步骤：五点读图定解析式与相位整体代换
- **审题信号**：由局部波形求 $A, \omega, \varphi, D$、比较先平移后伸缩与先伸缩后平移、或在限定区间求值域/单调区间/方程根和。
- **固定步骤**：
  1. **第一步（由峰谷定 $A, D$）**：设最高点纵坐标 $M$、最低点 $m$，立得 $A = \dfrac{M - m}{2}$、$D = \dfrac{M + m}{2}$。
  2. **第二步（辨清间距定 $T, \omega$）**：同向过中线点或峰到峰间距为 $T$；峰到相邻谷或相邻两中线交点间距为 $\dfrac{T}{2}$；峰到相邻中线交点为 $\dfrac{T}{4}$；由 $\omega = \dfrac{2\pi}{T}$ 定频率。
  3. **第三步（优先代峰/谷定 $\varphi$）**：把最高点代入 $\omega x_{\max} + \varphi = \dfrac{\pi}{2} + 2k\pi$（或最低点 $-\dfrac{\pi}{2} + 2k\pi$），再用 $|\varphi|$ 范围唯一锁定；若用中线点，必须先判是**上升支**（$2k\pi$）还是**下降支**（$(2k+1)\pi$）。
  4. **第四步（自变量替换做变换 + 整体换元算区间）**：右移 $h$ 永远把 $x$ 换为 $x - h$，横坐标伸长为 $b$ 倍把 $x$ 换为 $\dfrac{x}{b}$；求限定区间值域或根数时，把 $x$ 区间（保留开闭！）映到 $u = \omega x + \varphi$ 后在标准正弦波上读数，利用相邻等高两根关于**中间极值对称轴**成对求和。
- **常见分岔与收尾检验**：若化简后 $\omega < 0$，先借诱导公式把 $\omega$ 化正再读区间；定出解析式后必须代回图上另一个标记点核验，防止选错上升/下降零点。
:::

:::example 例 3：五点读图、变换顺序值域与水平线根和（综合）
已知函数 $f(x) = A\sin(\omega x + \varphi) + D$（$A > 0,\, \omega > 0,\, |\varphi| < \dfrac{\pi}{2}$）的图像上有一个最高点 $\left(\dfrac{\pi}{12},\, 3\right)$，与其相邻的最低点为 $\left(\dfrac{7\pi}{12},\, -1\right)$。

$(1)$ 求 $f(x)$ 的解析式；

$(2)$ 将 $y = f(x)$ 的图像先向右平移 $\dfrac{\pi}{6}$ 个单位，再把横坐标伸长为原来的 $2$ 倍（纵坐标不变），得到 $g(x)$，求 $g(x)$ 在 $\left[\dfrac{\pi}{6},\, \dfrac{4\pi}{3}\right]$ 上的值域；

$(3)$ 求方程 $f(x) = 2$ 在 $\left[0,\, \dfrac{5\pi}{4}\right]$ 上的实根个数及所有实根之和。

**解**

1. **第一步（解 $(1)$：峰谷定 $A, D, \omega$，代峰点定 $\varphi$）**：
   - 振幅与中线：$A = \dfrac{3 - (-1)}{2} = 2$，$D = \dfrac{3 + (-1)}{2} = 1$。
   - 周期与频率：相邻峰谷距 $\dfrac{T}{2} = \dfrac{7\pi}{12} - \dfrac{\pi}{12} = \dfrac{\pi}{2}$，故 $T = \pi$，$\omega = \dfrac{2\pi}{T} = 2$。
   - 初相：代最高点 $x = \dfrac{\pi}{12}$ 得 $2\cdot\dfrac{\pi}{12} + \varphi = \dfrac{\pi}{2} + 2k\pi$，即 $\varphi = \dfrac{\pi}{3} + 2k\pi$；由 $|\varphi| < \dfrac{\pi}{2}$ 唯一取 $\varphi = \dfrac{\pi}{3}$。
   - 综上，$f(x) = 2\sin\left(2x + \dfrac{\pi}{3}\right) + 1$。
2. **第二步（解 $(2)$：按自变量替换逐步变换，再查峰谷覆盖）**：
   - 先右移 $\dfrac{\pi}{6}$：$x \mapsto x - \dfrac{\pi}{6}$，得
     $$y_1 = 2\sin\left[2\left(x - \dfrac{\pi}{6}\right) + \dfrac{\pi}{3}\right] + 1 = 2\sin 2x + 1$$
   - 再横坐标伸长为 $2$ 倍：$x \mapsto \dfrac{x}{2}$，得 $g(x) = 2\sin x + 1$。
   - 当 $x \in \left[\dfrac{\pi}{6},\, \dfrac{4\pi}{3}\right]$ 时，区间包含峰点 $\dfrac{\pi}{2}$（$\sin = 1$），但**未到达**谷点 $\dfrac{3\pi}{2}$；比较两端点 $\sin\dfrac{\pi}{6} = \dfrac{1}{2}$ 与 $\sin\dfrac{4\pi}{3} = -\dfrac{\sqrt{3}}{2}$，得 $\sin x \in \left[-\dfrac{\sqrt{3}}{2},\, 1\right]$，故 $g(x)$ 的值域为 $[1 - \sqrt{3},\, 3]$。
3. **第三步（解 $(3)$：相位整体换元数根，对称轴配对求和）**：
   $f(x) = 2 \iff \sin\left(2x + \dfrac{\pi}{3}\right) = \dfrac{1}{2}$。令 $u = 2x + \dfrac{\pi}{3}$：
   当 $x \in \left[0,\, \dfrac{5\pi}{4}\right]$ 时，$u \in \left[\dfrac{\pi}{3},\, \dfrac{17\pi}{6}\right]$。
   在该闭区间内，满足 $\sin u = \dfrac{1}{2}$ 的相位有且仅有 $3$ 个：
   $$u_1 = \dfrac{5\pi}{6},\qquad u_2 = \dfrac{13\pi}{6},\qquad u_3 = \dfrac{17\pi}{6}$$
   （注意 $u_3$ 恰好踩在右闭端点上，必须计入！）。反解得 $3$ 个实根：
   $$x_1 = \dfrac{\pi}{4},\qquad x_2 = \dfrac{11\pi}{12},\qquad x_3 = \dfrac{5\pi}{4}$$
   实根之和为 $\dfrac{\pi}{4} + \dfrac{11\pi}{12} + \dfrac{5\pi}{4} = \dfrac{29\pi}{12}$（其中 $x_1, x_2$ 关于谷对称轴 $x = \dfrac{7\pi}{12}$ 对称，故 $x_1 + x_2 = \dfrac{7\pi}{6}$，再加 $x_3$ 同得 $\dfrac{29\pi}{12}$）。

**复核**

- 交叉验 $(1)$ 谷点：$f\left(\dfrac{7\pi}{12}\right) = 2\sin\dfrac{3\pi}{2} + 1 = -1$ ✓。
- 验 $(2)$ 顺序敏感性：若误把「右移 $\frac{\pi}{6}$」直接写成 $\varphi - \frac{\pi}{6}$，会错得 $2\sin(2x + \frac{\pi}{6}) + 1$，完全偏离原题。
- 验 $(3)$ 三个根代回：$f(\frac{\pi}{4}) = 2\sin\frac{5\pi}{6} + 1 = 2$，$f(\frac{11\pi}{12}) = 2\sin\frac{13\pi}{6} + 1 = 2$，$f(\frac{5\pi}{4}) = 2\sin\frac{17\pi}{6} + 1 = 2$ ✓。
:::

![例 3 五点读图与水平线交点闭端计数](../../assets/math/trig-phase-roots.svg)

*图 3：左面板展示峰谷半周期锁定解析式；右面板展示 $f(x) = 2$ 在 $\left[0, \frac{5\pi}{4}\right]$ 上精确命中 3 个交点，$x_1, x_2$ 关于对称轴 $x = \frac{7\pi}{12}$ 配对，$x_3$ 恰好落在闭端点上。*

### 4.2 三角复合二次型与一对多换元计根

含 $\sin 2x$ 与 $\sin x \pm \cos x$（或 $\cos 2x$ 与 $\sin x$）的混合函数，常通过**换元转化为二次函数**求解最值与方程根数。与一般二次函数相比，这里多了两道必检关卡：**第一关是锁死新元 $t$ 在给定 $x$ 区间上的真实值域**；**第二关是统计每个 $t$ 根映回 $x$ 时对应的实根个数**（衔接 [M-05 · 分段函数](../../deliverables/M-05-segment-function.html) 的分层计数思想）。

:::concept 解题步骤：三角复合二次型值域与根数分层计数
- **审题信号**：函数同时出现 $\sin 2x$ 与 $\sin x \pm \cos x$，或 $\cos 2x$ 与 $\sin x / \cos x$，问限定区间上的值域、恒成立或「恰有 $m$ 个不同实根」的参数范围。
- **固定步骤**：
  1. **第一步（同名同角换元）**：令 $t = \sin x \pm \cos x$，由 $t^2 = 1 \pm \sin 2x$ 消去 $\sin 2x$；或用 $\cos 2x = 1 - 2\sin^2 x$ 统一化为关于 $t$ 的二次式 $p(t)$。
  2. **第二步（算清 $t$ 的真实区间与重数分布）**：借助辅助角 $t = \sqrt{2}\sin\left(x \pm \dfrac{\pi}{4}\right)$ 求出给定 $x$ 区间上 $t$ 的精确值域，并标出「哪些 $t$ 只对应 $1$ 个 $x$（峰/谷点），哪些 $t$ 对应 $2$ 个 $x$（对称双支）」。
  3. **第三步（二次函数闭区间求值域）**：按对称轴位置判断 $p(t)$ 在 $t$ 区间上的单调性与极值，得「有解」的参数范围。
  4. **第四步（按重数反推原方程根数）**：把题目要求的 $x$ 根数拆成「外层 $t$ 根个数 × 各 $t$ 根对应 $x$ 重数」，特别核对 $t$ 的边界点是否落入闭区间端点。
- **常见分岔与收尾检验**：切忌把 $t = \sin x + \cos x$ 的范围默认写成 $[-\sqrt{2}, \sqrt{2}]$；收尾分别代入区间闭端点与极值点核对根数是否突变。
:::

:::example 例 4：换元二次型最值与恰两根左闭右开（综合）
已知函数
$$h(x) = \sin 2x + 2(\sin x + \cos x) - k$$
其中 $x \in \left[0,\, \dfrac{\pi}{2}\right]$。

$(1)$ 令 $t = \sin x + \cos x$，求 $t$ 的取值范围，并把 $h(x)$ 写成关于 $t$ 的二次函数；

$(2)$ 若方程 $h(x) = 0$ 在 $\left[0,\, \dfrac{\pi}{2}\right]$ 上有实根，求实数 $k$ 的取值范围；若要求**恰有两个不同实根**，求实数 $k$ 的取值范围。

**解**

1. **第一步（解 $(1)$：辅助角锁 $t$ 范围并消去 $\sin 2x$）**：
   $$t = \sin x + \cos x = \sqrt{2}\sin\left(x + \dfrac{\pi}{4}\right)$$
   因 $x \in \left[0,\, \dfrac{\pi}{2}\right]$，故 $x + \dfrac{\pi}{4} \in \left[\dfrac{\pi}{4},\, \dfrac{3\pi}{4}\right]$，从而 $\sin\left(x + \dfrac{\pi}{4}\right) \in \left[\dfrac{\sqrt{2}}{2},\, 1\right]$，得 $t \in [1,\, \sqrt{2}]$。
   又 $t^2 = 1 + \sin 2x$，即 $\sin 2x = t^2 - 1$，代入得
   $$h(x) = t^2 + 2t - 1 - k$$
2. **第二步（求有实根的 $k$ 范围）**：
   方程 $h(x) = 0$ 等价于 $k = p(t) = t^2 + 2t - 1$ 在 $t \in [1, \sqrt{2}]$ 上有解。
   抛物线 $p(t) = (t + 1)^2 - 2$ 对称轴为 $t = -1 < 1$，故 $p(t)$ 在 $[1, \sqrt{2}]$ 上**严格递增**。
   两端值：$p(1) = 2$，$p(\sqrt{2}) = 1 + 2\sqrt{2}$。
   因此方程有实根的充要条件是 $k \in [2,\, 1 + 2\sqrt{2}]$。
3. **第三步（按 $t \mapsto x$ 重数筛选「恰有两个不同实根」）**：
   由于 $p(t)$ 在 $[1, \sqrt{2}]$ 上严格递增，每个 $k \in [2,\, 1 + 2\sqrt{2}]$ 都只对应**唯一**的 $t \in [1, \sqrt{2}]$。再看内层 $t = \sqrt{2}\sin\left(x + \dfrac{\pi}{4}\right)$ 在 $x \in \left[0,\, \dfrac{\pi}{2}\right]$ 上的原像个数：
   - 当 $t = \sqrt{2}$ 时，仅对应峰点 $x = \dfrac{\pi}{4}$（**$1$ 个实根**）；
   - 当 $t \in [1,\, \sqrt{2})$ 时，关于对称轴 $x = \dfrac{\pi}{4}$ 两侧对称恰有 **$2$ 个不同实根**（含 $t = 1$ 对应闭端点 $x = 0$ 与 $x = \dfrac{\pi}{2}$）。
   因此方程恰有两个不同实根的充要条件为 $k \in [2,\, 1 + 2\sqrt{2})$（**左闭右开**！）。

**复核**

- 边界实测：$k = 2$ 时 $h(0) = 0$ 且 $h\left(\dfrac{\pi}{2}\right) = 0$，确为 $2$ 个不同实根（闭含）；$k = 1 + 2\sqrt{2}$ 时唯一根 $x = \dfrac{\pi}{4}$，只有 $1$ 个根（开除）。
:::

## 五、选读拓展

### 5.1 反求参数 $\omega$：整段单调多支并集与零点边界卡点

反求频率参数 $\omega > 0$ 是高考三角选填压轴的高频重难点。最常见的失分原因有两个：一是把「区间长度 $\le \dfrac{T}{2}$」这个**必要条件**误当成充分条件，放出落在递减支上的反例；二是数零点时弄混原区间的**开闭括号**，把端点多含或漏含一个。

:::concept 解题步骤：三角参数 ω 范围反求的三条路径
- **审题信号**：已知 $f(x) = A\sin(\omega x + \varphi)$（$\omega > 0$）满足「两对称标志间距为 $d$」「在 $[a, b]$ 上整段单调」或「在某区间恰有 $m$ 个零点/极值点」，反求 $\omega$ 的取值范围。
- **固定步骤**：
  1. **第一步（对称间距翻译周期）**：相邻两对称轴/两对称中心距 $\dfrac{T}{2}$，最近轴与中心距 $\dfrac{T}{4}$；若未明说「相邻」，只给 $d = m\cdot\dfrac{T}{2}$（或 $\dfrac{2m-1}{4}T$），切勿直接令 $m = 1$。
  2. **第二步（整段单调：半周期初筛 + 逐 $k$ 支含入）**：先用 $b - a \le \dfrac{\pi}{\omega}$ 得必要上界 $\omega \le \dfrac{\pi}{b - a}$；再将相位区间 $[\omega a + \varphi,\, \omega b + \varphi]$ 整段塞进母函数第 $k$ 条递增支 $\left[-\dfrac{\pi}{2} + 2k\pi,\, \dfrac{\pi}{2} + 2k\pi\right]$（或递减支），对每个整数 $k$ 解左右不等式取交，再把非空各支**取并集**（直至左界大于右界自然终止）。
  3. **第三步（零点/极值计数：卡第 $m$ 颗、挡第 $m + 1$ 颗）**：把原 $x$ 区间（严格保开闭！）映成相位区间 $(u_L, u_R]$（或其他开闭组合），依序写出大于 $u_L$ 的特殊点列 $p_1 < p_2 < \cdots$，用右端 $u_R$ 满足「纳入 $p_m$、排除 $p_{m+1}$」。
  4. **第四步（边界开闭回代验证）**：把解出的 $\omega$ 边界代回相位区间，检查 $u_R$ 踩在 $p_m$ 或 $p_{m+1}$ 时原区间是否闭合，确定 $\le$ 还是 $<$。
- **常见分岔与收尾检验**：当 $a > 0$ 且区间很短时，整段单调往往存在**多段不连通的合法 $\omega$ 区间**（如 $k = 0$ 与 $k = 1$ 皆非空），必须逐一列到空集为止，不可算出 $k = 0$ 就停笔！
:::

:::example 例 5：整段单调反求 ω 双支并集与零点卡 3 挡 4（拓展）
设 $\omega > 0$，函数 $f(x) = \sin\left(\omega x + \dfrac{\pi}{6}\right)$。

$(1)$ 若 $f(x)$ 在区间 $\left[\dfrac{\pi}{4},\, \dfrac{\pi}{3}\right]$ 上单调递增，求 $\omega$ 的取值范围，并举反例说明为何不能只靠「区间长 $\le \dfrac{T}{2}$」作答；

$(2)$ 若 $f(x)$ 在区间 $(0,\, \pi]$ 上**恰有 $3$ 个零点**，求 $\omega$ 的取值范围。

**解**

1. **第一步（解 $(1)$：半周期初筛与逐支含入）**：
   先算半周期必要条件：区间长 $\dfrac{\pi}{3} - \dfrac{\pi}{4} = \dfrac{\pi}{12} \le \dfrac{\pi}{\omega} \implies \omega \le 12$。
   再写充要支含入：要求存在整数 $k$，使相位区间 $\left[\dfrac{\pi}{4}\omega + \dfrac{\pi}{6},\, \dfrac{\pi}{3}\omega + \dfrac{\pi}{6}\right]$ 整段落入正弦第 $k$ 条递增支：
   $$-\dfrac{\pi}{2} + 2k\pi \le \dfrac{\pi}{4}\omega + \dfrac{\pi}{6} \qquad\text{且}\qquad \dfrac{\pi}{3}\omega + \dfrac{\pi}{6} \le \dfrac{\pi}{2} + 2k\pi$$
   消去 $\pi$ 化简得
   $$8k - \dfrac{8}{3} \le \omega \le 6k + 1$$
   由左界 $\le$ 右界得 $2k \le \dfrac{11}{3} \implies k \le 1$；结合 $\omega > 0$ 逐个枚举整数 $k$：
   - $k = 0$：$-\dfrac{8}{3} \le \omega \le 1$，交 $\omega > 0$ 得 $(0,\, 1]$；
   - $k = 1$：$\dfrac{16}{3} \le \omega \le 7$，非空，得 $\left[\dfrac{16}{3},\, 7\right]$；
   - $k \ge 2$ 左界大于右界（如 $k = 2$ 为 $\frac{40}{3} \le \omega \le 13$，空集），$k \le -1$ 右界为负（空集）。
   取并集得 $\omega \in (0,\, 1] \cup \left[\dfrac{16}{3},\, 7\right]$。
   - **半周期初筛反例**：取 $\omega = 2$（远小于上界 $12$），相位区间为 $\left[\dfrac{2\pi}{3},\, \dfrac{5\pi}{6}\right]$，整段落入**递减支**——$f\left(\dfrac{\pi}{4}\right) = \dfrac{\sqrt{3}}{2} > \dfrac{1}{2} = f\left(\dfrac{\pi}{3}\right)$，单调递增失败！
2. **第二步（解 $(2)$：相位右闭区间卡第 3 零点、挡第 4 零点）**：
   当 $x \in (0,\, \pi]$ 时，相位 $u = \omega x + \dfrac{\pi}{6}$ 扫过**左开右闭**区间：
   $$u \in \left(\dfrac{\pi}{6},\, \omega\pi + \dfrac{\pi}{6}\right]$$
   正弦零点列中严格大于 $\dfrac{\pi}{6}$ 的前四颗依次为 $\pi,\, 2\pi,\, 3\pi,\, 4\pi$。因右端闭合，恰包含前 $3$ 颗且排除第 $4$ 颗的充要条件为
   $$3\pi \le \omega\pi + \dfrac{\pi}{6} < 4\pi$$
   消去 $\pi$ 并移项得 $\dfrac{17}{6} \le \omega < \dfrac{23}{6}$，即 $\omega \in \left[\dfrac{17}{6},\, \dfrac{23}{6}\right)$。

**复核**

- 验 $(1)$ 第二支边界：$\omega = \dfrac{16}{3}$ 时相位为 $\left[\dfrac{3\pi}{2},\, \dfrac{35\pi}{18}\right] \subset \left[\dfrac{3\pi}{2}, \dfrac{5\pi}{2}\right]$（递增 ✓）；$\omega = 7$ 时相位为 $\left[\dfrac{23\pi}{12},\, \dfrac{5\pi}{2}\right]$（递增 ✓）。
- 验 $(2)$ 端点：$\omega = \dfrac{17}{6}$ 时 $u \in \left(\dfrac{\pi}{6}, 3\pi\right]$，闭端点含 $3\pi$，恰 $3$ 零点 ✓；$\omega = \dfrac{23}{6}$ 时 $u \in \left(\dfrac{\pi}{6}, 4\pi\right]$，多出 $4\pi$ 变 $4$ 零点，故右端必开 ✓。
:::

![例 5 相位扇形带反求 ω 与零点卡 3 挡 4 边界](../../assets/math/omega-phase-bands.svg)

*图 4：左面板把相位上下界画成关于 $\omega$ 的两条射线，射线夹缝整段落入两条淡蓝递增带时恰给出 $(0, 1] \cup \left[\frac{16}{3}, 7\right]$，而 $\omega = 2$ 落入中间白色递减带；右面板直观展示左开右闭区间卡住 $3\pi$、挡住 $4\pi$ 的边界逻辑。*

### 5.2 解三角形范围与最值：化边 vs 化角与锐角域陷阱

「定边定角」求三角形周长、面积或边线性组合的范围，是高考解三角形解答题的压轴常客。真正拉开分差的，不是算不出上界，而是**何时选化边、何时选化角**，以及遇到「**锐角三角形**」时能否把三个角的锐角不等式联立封死——一旦漏列 $C < \dfrac{\pi}{2}$，下界就会整段放宽并混入钝角三角形。

:::concept 解题步骤：解三角形范围最值的双路线选型与锐角域封口
- **审题信号**：已知一边与其对角（如 $a, A$），求 $b + c$、周长 $L$、面积 $S$ 或非对称线性组合 $\lambda b + \mu c$ 的范围与最值（常带「锐角三角形」条件）。
- **固定步骤**：
  1. **第一步（按对称性与锐角条件选路线）**：
     - 目标对称（$b + c$、$bc$、$S$）且为一般三角形 → **化边路线**最快：由余弦定理 $b^2 + c^2 - 2bc\cos A = a^2$ 联立均值不等式 $bc \le \left(\dfrac{b + c}{2}\right)^2$ 求上界，由 $b + c > a$ 定开下界；
     - 目标非对称（如 $2b + c$）或带**锐角三角形约束** → **化角路线**万能：正弦定理写 $b = 2R\sin B$、$c = 2R\sin(\pi - A - B)$，合一元辅助角 $K\sin(B + \varphi)$。
  2. **第二步（锐角三角形必列三重限制）**：已知锐角 $A$ 后，必须同时要求其余两角均小于 $\dfrac{\pi}{2}$：
     $$0 < B < \dfrac{\pi}{2} \quad\text{且}\quad 0 < \pi - A - B < \dfrac{\pi}{2} \implies \dfrac{\pi}{2} - A < B < \dfrac{\pi}{2}$$
  3. **第三步（映射角域判峰可达性与端点开闭）**：把 $B$ 的真实开区间映到 $B + \varphi$，检查峰值 $\dfrac{\pi}{2}$ 是否落入内部；退化为直角或零角的端点一律取**开括号**。
  4. **第四步（双路互校与可达性检验）**：化边路线由均值不等式推出的等号（$b = c$）必须回代确认该等腰三角形符合锐角/钝角条件。
- **常见分岔与收尾检验**：对于非对称目标 $\lambda b + \mu c$（$\lambda \ne \mu$），最大值**不在**等腰 $b = c$ 处取到，而是向系数较大的一侧偏移；收尾用两个直角临界端点与峰值点核验范围。
:::

:::example 例 6：定边定角双路线互校与锐角域偏心峰值（拓展）
在 $\triangle ABC$ 中，已知 $A = \dfrac{\pi}{3}$，$a = 2\sqrt{3}$。

$(1)$ 求周长 $L = a + b + c$ 与面积 $S$ 的取值范围（用化边与化角两条路线互校）；

$(2)$ 若增加条件「$\triangle ABC$ 为**锐角三角形**」，分别求 $b + c$ 与 $2b + c$ 的取值范围，并举反例说明为何「$b + c > 2\sqrt{3}$」在此失效。

**解**

1. **第一步（解 $(1)$：化边路线求 $L$ 与 $S$，化角路线独立互校）**：
   - **化边路线**：由余弦定理得 $12 = b^2 + c^2 - bc$，配方为 $(b + c)^2 - 3bc = 12$。利用基本不等式 $bc \le \dfrac{(b + c)^2}{4}$ 得
     $$12 \ge (b + c)^2 - \dfrac{3}{4}(b + c)^2 = \dfrac{1}{4}(b + c)^2 \implies b + c \le 4\sqrt{3}$$
     等号在 $b = c = 2\sqrt{3}$（等边三角形）处合法可达。又三角形不等式给出开下界 $b + c > a = 2\sqrt{3}$，故 $b + c \in (2\sqrt{3},\, 4\sqrt{3}]$，周长 $L \in (4\sqrt{3},\, 6\sqrt{3}]$。
     同时由 $b^2 + c^2 \ge 2bc$ 得 $12 = b^2 + c^2 - bc \ge bc$，即 $bc \le 12$，故面积 $S = \dfrac{\sqrt{3}}{4}bc \in (0,\, 3\sqrt{3}]$。
   - **化角路线互校**：外接圆直径 $2R = \dfrac{a}{\sin A} = 4$，故
     $$b + c = 4\left[\sin B + \sin\left(\dfrac{2\pi}{3} - B\right)\right] = 4\sqrt{3}\sin\left(B + \dfrac{\pi}{6}\right)$$
     一般三角形中 $B \in \left(0, \dfrac{2\pi}{3}\right)$，得 $B + \dfrac{\pi}{6} \in \left(\dfrac{\pi}{6}, \dfrac{5\pi}{6}\right)$，正弦值域 $\left(\dfrac{1}{2}, 1\right]$，同样得 $b + c \in (2\sqrt{3},\, 4\sqrt{3}]$ ✓。
2. **第二步（解 $(2)$：封死锐角域 $B \in \left(\dfrac{\pi}{6},\, \dfrac{\pi}{2}\right)$）**：
   由 $0 < B < \dfrac{\pi}{2}$ 与 $0 < C = \dfrac{2\pi}{3} - B < \dfrac{\pi}{2}$，联立得锐角域 $B \in \left(\dfrac{\pi}{6},\, \dfrac{\pi}{2}\right)$。
   - **求 $b + c$**：此时 $B + \dfrac{\pi}{6} \in \left(\dfrac{\pi}{3},\, \dfrac{2\pi}{3}\right)$，正弦值域收紧为 $\left(\dfrac{\sqrt{3}}{2},\, 1\right]$，故
     $$b + c \in (6,\, 4\sqrt{3}]$$
     **钝角失效反例**：若取 $B = \dfrac{\pi}{12}$（$15^\circ$），则 $b + c \approx 4.90 \in (2\sqrt{3}, 6)$，但 $C = \dfrac{7\pi}{12} = 105^\circ > 90^\circ$，已是钝角三角形！锐角条件把下界从 $2\sqrt{3} \approx 3.464$ 严厉抬高至直角临界值 $6$。
   - **求非对称目标 $2b + c$（必须化角）**：
     $$2b + c = 4\left[2\sin B + \sin\left(\dfrac{2\pi}{3} - B\right)\right] = 10\sin B + 2\sqrt{3}\cos B$$
     提 $R_1 = \sqrt{10^2 + (2\sqrt{3})^2} = 4\sqrt{7}$，得
     $$2b + c = 4\sqrt{7}\sin(B + \varphi),\quad \tan\varphi = \dfrac{\sqrt{3}}{5}\ (\varphi \approx 19.1^\circ)$$
     当 $B \in (30^\circ, 90^\circ)$ 时，$B + \varphi \in (49.1^\circ,\, 109.1^\circ)$，恰包含峰值 $90^\circ$（对应 $B \approx 70.9^\circ$，偏离等腰 $60^\circ$！）。计算两开端点值：
     - $B = \dfrac{\pi}{6}$：$2b + c = 5 + 3 = 8$；
     - $B = \dfrac{\pi}{2}$：$2b + c = 10 + 0 = 10$。
     故 $2b + c$ 的精确取值范围为 $(8,\, 4\sqrt{7}]$。

**复核**

- 验偏心峰高于等边值：等边 $B = 60^\circ$ 处 $2b + c = 6\sqrt{3} \approx 10.392$，严格小于偏心峰 $4\sqrt{7} \approx 10.583$，说明非对称目标绝不能盲套「等腰取最大」。
- 验直角临界：$B = 30^\circ, C = 90^\circ$ 时 $b = 2, c = 4$，恰得 $b + c = 6$、$2b + c = 8$，因直角不算锐角故左端全开 ✓。
:::

![例 6 外接圆锐角优弧约束与 b+c、2b+c 偏心峰值](../../assets/math/triangle-acute-range.svg)

*图 5：左面板从外接圆视角揭示锐角约束——顶点 $A$ 必须落在两直径端点 $A_1, A_2$ 之间的顶弧上；右面板在锐角窗 $(30^\circ, 90^\circ)$ 内对比 $b + c$（对称峰 $60^\circ$）与 $2b + c$（偏心峰 $70.9^\circ$）。*

### 5.3 开放追问

把例 6(1) 的已知条件从「$A = \dfrac{\pi}{3}$ 且定边 $a = 2\sqrt{3}$」改成「$A = \dfrac{\pi}{3}$ 且 $a$ 不固定，仅给定**面积 $S = 3\sqrt{3}$**」：

1. 求此时周长 $L = a + b + c$ 的最值——它是存在**最大值**还是**最小值**？数值是多少？
2. 同样在等边三角形 $b = c = 2\sqrt{3}$ 处取等（周长恰都是 $6\sqrt{3}$），为什么「定边定角」给出的是周长**上界**，而「定面积定角」给出的是周长**下界**？

> 提示：由 $S = \frac{\sqrt{3}}{4}bc = 3\sqrt{3}$ 得定积 $bc = 12$，余弦定理 $a = \sqrt{(b + c)^2 - 36}$ 与均值不等式 $b + c \ge 2\sqrt{bc} = 4\sqrt{3}$ 同向给出**最小值 $6\sqrt{3}$**。几何本质在于约束曲线的形状不同：定边定角把点 $A$ 锁在有界圆弧上，向等腰靠拢周长拉到最大；定面积把 $(b, c)$ 锁在无界双曲线 $bc = 12$ 上，两翼越扁周长趋于 $+\infty$，唯有等边最紧凑！

:::pitfall 本讲易错点与防错清单
| 易错现象 | 典型错写 | 正确做法 |
| --- | --- | --- |
| 同角开方丢负号 | 由 $\sin\alpha = \frac{3}{5}$ 直接写 $\cos\alpha = \frac{4}{5}$ | 先看终边象限定号；未给象限时必须分正负两支讨论 |
| 平移直接改初相 | $y = \sin 2x$ 右移 $\frac{\pi}{6}$ 错写成 $\sin(2x - \frac{\pi}{6})$ | 平移永远只换自变量 $x \mapsto x - \frac{\pi}{6}$，得 $\sin(2x - \frac{\pi}{3})$ |
| 给值求角漏缩域 | $\alpha,\beta$ 锐角时直接默认 $\alpha+\beta$ 为锐角 | 必用已知三角值比大小缩小 $\alpha+\beta$ 范围，删去伪解 |
| 中线零点不辨向 | 见图像过中线就套 $\omega x_0 + \varphi = 0$ | 优先代入峰/谷点；用中线点必分上升支 $2k\pi$ 与下降支 $(2k+1)\pi$ |
| 半周期当充分条件 | 在 $[a,b]$ 单调只解 $b - a \le \frac{\pi}{\omega}$ 就停笔 | 半周期只是必要初筛，必须逐支解相位含入并取非空并集 |
| SSA 漏钝角第二解 | 由 $\sin B = \frac{4}{5}$ 只写 $B = \arcsin\frac{4}{5}$ | 必枚举 $B$ 与 $\pi - B$，当 $b\sin A < a < b$ 时两解皆有效 |
| 锐角域漏列第三角 | 已知锐角 $A$ 时只写 $0 < B < \frac{\pi}{2}$ | 必同时联立 $C = \pi - A - B < \frac{\pi}{2}$，下界抬升至 $\frac{\pi}{2} - A$ |
:::

## 六、自测

:::practice 课后自测（S1–S4，建议 15 分钟独立完成）
- **S1**（课内基础）$(1)$ 已知 $\cos\alpha = -\dfrac{5}{13}$ 且 $\alpha$ 为第三象限角，求 $\sin\left(\alpha + \dfrac{\pi}{4}\right)$；$(2)$ 化简 $\dfrac{\sin 2\alpha}{1 + \cos 2\alpha}$ 并写出定义域。
- **S2**（课内基础）在 $\triangle ABC$ 中，已知 $A = \dfrac{\pi}{6}$、$a = 5$、$b = 8$，判断该三角形有几解，并求 $\sin B$ 与最大可能面积。
- **S3**（高考综合）将 $y = \cos 2x$ 的图像先向左平移 $\dfrac{\pi}{6}$ 个单位，再把横坐标压缩为原来的 $\dfrac{1}{2}$（纵坐标不变）得 $y = f(x)$，求 $f(x)$ 在 $\left[0,\, \dfrac{\pi}{4}\right]$ 上的单调区间与值域。
- **S4**（选读拓展）$(1)$ 设 $\omega > 0$，若 $f(x) = \cos\left(\omega x - \dfrac{\pi}{3}\right)$ 在 $(0,\, \pi]$ 上恰有 $2$ 个零点，求 $\omega$ 的取值范围；$(2)$ 在锐角 $\triangle ABC$ 中，已知 $A = \dfrac{\pi}{6}$、$a = 1$，求 $b + c$ 的取值范围。

<details>
<summary>参考答案与检验要点</summary>

- **S1**：$(1)$ 第三象限得 $\sin\alpha = -\dfrac{12}{13}$，展开得
  $$\sin\left(\alpha + \dfrac{\pi}{4}\right) = \dfrac{\sqrt{2}}{2}\left(-\dfrac{12}{13} - \dfrac{5}{13}\right) = -\dfrac{17\sqrt{2}}{26}$$
  $(2)$ 分子分母用二倍角化简为 $\dfrac{2\sin\alpha\cos\alpha}{2\cos^2\alpha} = \tan\alpha$，定义域要求 $\cos\alpha \ne 0$，即 $\alpha \ne \dfrac{\pi}{2} + k\pi$（$k \in \mathbb{Z}$）。
- **S2**：由 $b\sin A = 4 < 5 = a < 8 = b$ 知有**两解**；正弦定理得 $\sin B = \dfrac{4}{5}$。由余弦定理 $25 = 64 + c^2 - 8\sqrt{3}c$ 解得 $c = 4\sqrt{3} \pm 3$，最大边 $c_{\max} = 4\sqrt{3} + 3$，故最大面积 $S_{\max} = 2c_{\max} = 8\sqrt{3} + 6$。
- **S3**：先左移 $\dfrac{\pi}{6}$ 得 $\cos\left(2x + \dfrac{\pi}{3}\right)$，再横缩为 $\dfrac{1}{2}$ 得 $f(x) = \cos\left(4x + \dfrac{\pi}{3}\right)$。当 $x \in \left[0, \dfrac{\pi}{4}\right]$ 时，$u = 4x + \dfrac{\pi}{3} \in \left[\dfrac{\pi}{3}, \dfrac{4\pi}{3}\right]$；余弦在 $\left[\dfrac{\pi}{3}, \pi\right]$ 递减、$\left[\pi, \dfrac{4\pi}{3}\right]$ 递增，回映得递减区间 $\left[0, \dfrac{\pi}{6}\right]$、递增区间 $\left[\dfrac{\pi}{6}, \dfrac{\pi}{4}\right]$；值域为 $\left[-1,\, \dfrac{1}{2}\right]$。
- **S4**：$(1)$ 相位 $u \in \left(-\dfrac{\pi}{3},\, \omega\pi - \dfrac{\pi}{3}\right]$，大于 $-\dfrac{\pi}{3}$ 的余弦零点依次为 $\dfrac{\pi}{2},\, \dfrac{3\pi}{2},\, \dfrac{5\pi}{2},\dots$，右闭端卡 $2$ 挡 $3$ 得 $\dfrac{3\pi}{2} \le \omega\pi - \dfrac{\pi}{3} < \dfrac{5\pi}{2}$，解得 $\omega \in \left[\dfrac{11}{6},\, \dfrac{17}{6}\right)$；$(2)$ $2R = 2$，锐角域 $B \in \left(\dfrac{\pi}{3},\, \dfrac{\pi}{2}\right)$，和差化积得
  $$b + c = 2\left[\sin B + \sin\left(\dfrac{5\pi}{6} - B\right)\right] = (\sqrt{6} + \sqrt{2})\cos\left(B - \dfrac{5\pi}{12}\right)$$
  峰 $B = \dfrac{5\pi}{12}$ 落入锐角域内，两开端点均给 $2 + \sqrt{3}$，故 $b + c \in (2 + \sqrt{3},\, \sqrt{6} + \sqrt{2}]$。
</details>
:::

## 七、来源与复核

| 项目 | 出处与定位 | 备注 |
| --- | --- | --- |
| 教材对照 | 人教 A 版必修第一册 第五章 三角函数 / 必修第二册 第六章 6.4.3 | 印刷页码未核验（无纸书） |
| 课标模块 | 普通高中数学课程标准（2017 年版 2020 年修订）必修·函数 / 几何与代数 | 只引模块与主题名 |
| 方法卡参考 | `math-18` 至 `math-24`、`bishua-2027-m04-s02`、`m04-s03`、`m04-t07`、`k20`、`k21`、`m05-s01`、`m05-t08`、`k22`、`k23` | 定位经典母题与易错陷阱，全部例题与图形均为原创 |
| 外部定位 | OpenStax *Precalculus* 第 5–8 章 三角与三角恒等变换 | 仅作术语与节奏对照，不搬运原文 |

**复核记录**：全部诊断题、六道例题、开放追问与四道自测题已由独立脚本 [checks/calc-M-08.mjs](../../checks/calc-M-08.mjs)（8 组断言：恒等抽样、坐标几何双路互校、细格点计根去重、多支 $\omega$ 扫描与锐角域万点值域验真）复算通过，详见 [checks/math-M-08.md](../../checks/math-M-08.md)。五张配图均由 [scripts/figures-M-08.mjs](../../scripts/figures-M-08.mjs) 同源生成并经门禁与目检核验。

**已知限制**：人教 A 版教材印刷页码未核验（无纸书）；题目均为原创数据，未标注真题年份与卷别；未做学生试读。前置函数与不等式工具见 [M-03 · 函数概念与性质](../../deliverables/M-03-function-properties.html) 与 [M-02 · 不等式工具](../../deliverables/M-02-inequalities.html)；下游向量四心与坐标法见 M-09 平面向量与复数，导数含参三角进阶见 [M-06 · 导数与单调性、极值、零点](../../deliverables/M-06-derivative-basics.html)。
