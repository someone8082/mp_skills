# 双科章节映射

口径：以人教 A 版数学（2019）与人教版物理（2019）的章节次序为对照，内容范围以教育部课标为准。**未持有纸书，印刷页码一律留空（未核验）**，节号按通行目录记录；核对到纸书后补页码并更新 `state/progress.json`。

表内「主线 ID」对应[讲义总纲](../../docs/handout/outline.json)的编号。

## 一、数学

| 教材章节 | 课标模块 | 主线 ID | 主要方法卡 | 讲义 |
| --- | --- | --- | --- | --- |
| 必修一 第一章 1.1–1.5 集合与常用逻辑用语 | 必修·预备知识 | M-01 | `math-01`、`bishua-2027-m01-s01`、`m01-s02`、`k01`、`m01-x01` | [M-01 集合、逻辑与量词](../manuscript/math/M-01-sets-logic.md) |
| 必修一 第二章 2.1–2.3 一元二次函数、方程和不等式 | 必修·预备知识 | M-02 | `math-37`、`math-38`、`math-39`、`bishua-2027-m01-s03`、`m01-s04`、`k02` | [M-02 不等式工具](../manuscript/math/M-02-inequalities.md) |
| 必修一 第三章 3.1 函数的概念及其表示 | 必修·主题二 函数 | M-05 | `bishua-2027-m02-s01`（函数的概念及其表示）、`bishua-2027-k06`（分段函数问题）、`bishua-2027-m01-x01`（分段线性绝对值）、`math-12`（分段函数） | [M-05 分段函数](../manuscript/math/M-05-segment-function.md) |
| 必修一 第三章 3.1 函数的概念及其表示、3.2 函数的基本性质 | 必修·主题二 函数 | M-03 | `math-03` 至 `math-07`、`bishua-2027-m02-s01`、`m02-s02`、`k03`、`k04`、`m02-x01` | [M-03 函数概念与性质](../manuscript/math/M-03-function-properties.md) |
| 必修一 第三章 3.3 幂函数 / 第四章 指数函数与对数函数 | 必修·主题二 函数 | M-04 | `math-09` 至 `math-11`、`bishua-2027-m02-s03`、`k14`、`m03-s05` | [M-04 指数、对数、幂函数与比大小](../manuscript/math/M-04-exp-log-power.md) |
| 必修一 第五章 三角函数 / 必修二 第六章 6.4.3 余弦定理、正弦定理 | 必修·函数 / 几何与代数 | M-08 | `math-18` 至 `math-24`、`bishua-2027-m04-s02`、`m04-s03`、`m04-t07`、`k20`、`k21`、`m05-s01`、`m05-t08`、`k22`、`k23` | [M-08 三角函数与解三角形](../manuscript/math/M-08-trig-triangle.md) |
| 必修第二册第六章「平面向量及其应用」、第七章「复数」 | 必修·几何与代数 | M-09 | `math-02`、`math-26` 至 `math-29`、`bishua-2027-m06-s01` 至 `m06-s03`、`k24`、`k25` | [M-09 平面向量与复数](../manuscript/math/M-09-vector-complex.md) |
| 选择性必修第二册第四章「数列」 | 选择性必修·数列 | M-10 | `math-30` 至 `math-36`、`bishua-2027-m07-s02`、`m07-t09`、`m07-t10`、`m07-t12`、`k26` 至 `k29` | [M-10 数列](../manuscript/math/M-10-sequences.md) |
| 选择性必修第二册第五章 5.1–5.3 一元函数的导数及其应用 | 选择性必修·主题一 函数 | M-06 | `math-15` 至 `math-17`、`bishua-2027-m03-s02`、`m03-s03`、`m03-t02`、`k11`、`k12` | [M-06 导数与单调性、极值、零点](../manuscript/math/M-06-derivative-basics.md) |
| 必修第二册第八章 / 选择性必修第一册第一章 | 立体几何初步 / 空间向量与立体几何 | M-11 | `math-40` 至 `math-45`、`bishua-2027-m08-s01` 至 `m08-s05`、`bishua-2027-m08-t13`、`bishua-2027-m08-t14` | [M-11 立体几何](../manuscript/math/M-11-solid-geometry.md) |
| 选择性必修第一册第二、三章 | 平面解析几何：直线与圆、圆锥曲线 | M-12 | `math-46`、`math-48` 至 `math-53`、`bishua-2027-m10-t16`、`m10-t18`、`m10-t19`、`k43`、`k44` | [M-12 解析几何](../manuscript/math/M-12-analytic-geometry.md) |

本讲与 M-03 的边界：M-03 讲一般函数的单调性定义与证明，M-05 只处理「定义域被切成分支后」多出来的三件事——分支内求值、接缝处的取与不取、跨段比较。凡不涉及分段的单调性判断，归 M-03。

## 二、物理

| 教材章节 | 课标模块 | 主线 ID | 主要方法卡 | 讲义 |
| --- | --- | --- | --- | --- |
| 必修一 第一章 1.1–1.4 / 第二章 2.1–2.3 | 必修 1·机械运动与物理模型 | P-01 | `bishua-2027-physics-p01-describe`、`p01-segments`、`p01-vertical`、`p01-graphs`、`p01-meeting`、`p01-lab-tape`、`physics-01`、`physics-02` | [P-01 运动的描述与图像](../manuscript/physics/P-01-kinematics-graphs.md) |
| 必修一 第三章 3.2、3.4、3.5 | 必修 1·相互作用与运动规律 | P-02 | `bishua-2027-physics-p02-friction`、`p02-forces`、`p02-equilibrium`、`physics-03` | [P-02 摩擦方向、动态平衡与临界](../manuscript/physics/P-02-friction-balance.md) |
| 必修一 第四章 4.1–4.6 运动和力的关系 | 必修 1·相互作用与运动规律 | P-03 | `bishua-2027-physics-p03-systems`、`p03-lab-newton`、`physics-04`、`physics-15` | [P-03 牛顿定律与连接体](../manuscript/physics/P-03-newton-systems.md) |
| 必修一 第三章 3.2 摩擦力、第四章 4.5 应用牛顿运动定律（传送带与板块） | 必修 1·相互作用与运动规律 | P-04 | `bishua-2027-physics-p03-belt`、`p03-board`、`physics-05`、`physics-06` | [P-04 传送带与板块](../manuscript/physics/P-04-friction-belt.md) |
| 必修二 第五章 抛体运动、第六章 圆周运动 | 必修 2·曲线运动与万有引力定律 | P-05 | `physics-07` 至 `physics-09`、`p04-relative`、`p04-projectile`、`p04-circular`、`p04-lab-projectile` | [P-05 曲线运动](../manuscript/physics/P-05-curve-motion.md) |
| 必修二 第七章 7.1–7.5 万有引力与宇宙航行 | 必修 2·曲线运动与万有引力定律 | P-06 | `physics-10`、`p05-orbits`、`p05-transfer` | [P-06 万有引力与航天](../manuscript/physics/P-06-gravity-orbits.md) |
| 必修二 第八章 8.1–8.5 机械能守恒定律 | 必修 2·机械能及其守恒定律 | P-07 | `physics-11`、`physics-12`、`p06-work`、`p06-energy`、`p06-lab-energy` | [P-07 功与能](../manuscript/physics/P-07-work-energy.md) |
| 选择性必修第一册 第一章 1.1–1.6 动量守恒定律 | 选择性必修 1·动量与动量守恒定律 | P-08 | `physics-13` 至 `physics-15`、`p07-impulse`、`p07-collision`、`p07-lab-momentum` | [P-08 动量、碰撞与反冲](../manuscript/physics/P-08-momentum-collisions.md) |
| 选择性必修第一册 第二章 2.1–2.6 机械振动、第三章 3.1–3.5 机械波 | 选择性必修 1·机械振动与机械波 | P-09 | `p08-oscillation`、`p08-waves`、`p08-lab-pendulum` | [P-09 机械振动与机械波](../manuscript/physics/P-09-oscillation-waves.md) |
| 必修第三册 第九章 9.1–9.4 静电场及其应用、第十章 10.1–10.5 静电场中的能量 | 必修 3·静电场 | P-10 | `p09-field`、`p09-potential`、`p09-capacitor`、`p09-particle`、`p09-lab-capacitor` | [P-10 静电场](../manuscript/physics/P-10-electrostatics.md) |
| 必修第三册 第十一章 11.1–11.5 电路及其应用、第十二章 12.1–12.4 电能　能量守恒定律 | 必修 3·电路及其应用 | P-11 | `p10-dc`、`p10-network`、`p10-meters` | [P-11 恒定电流与电路分析](../manuscript/physics/P-11-dc-circuits.md) |

P-02 建立静摩擦的方向和上限判据。P-04 用它判断初始能否保持相对静止，以及共速后能否一直同速。两种情形都先由运动状态求所需静摩擦，再与上限比较。

## 三、外部资料定位

| 来源 ID | 用于 | 定位 | 备注 |
| --- | --- | --- | --- |
| `SRC-STD-MATH-2017` | 数学内容范围 | 必修主题二「函数」 | 只引模块名 |
| `SRC-STD-PHYS-2017` | 物理内容范围 | 必修 1「机械运动与物理模型」「相互作用与运动规律」；必修 3 §3.1–3.2「静电场」「电路及其应用」 | [必修 3 课标内容要求](https://www.pep.com.cn/xw/zt/rjwy/gzkb2020/202205/P020220517520664858048.pdf#page=27) |
| `SRC-OPENSTAX-PRECALC` | 定义域、值域、区间记号与数列的英文对照 | 1.2 Domain and Range、11.1–11.4 | 仅链接，不入稿 |
| `SRC-OPENSTAX-HS-PHYS` | 运动学概念与图像英文对照 | Kinematics | 仅链接，不入稿 |
| `SRC-OPENSTAX-CP` | 静摩擦与滑动摩擦的概念表述 | 5.1 Friction | 仅链接，不入稿 |
| `SRC-TB-MATH-RJA-2019` | 章节次序与术语 | 第一章 1.1–1.5、第二章 2.1–2.3、第三章 3.1、3.2 | 页码未核验 |
| `SRC-TB-MATH-RJA-SELECT2` | M-10 的章节次序与术语 | 第四章「数列」 | 以官方课例目录定位，印刷页码未核验 |
| `SRC-TB-PHYS-RJ-2019` | 章节次序与术语 | 第一章、第二章、第三章 3.2/3.4/3.5、第四章 | 页码未核验 |
| `SRC-TB-PHYS-RJ-2019-VOL3` | 静电场、直流电路、充放电与电学测量 | 第九至第十二章 | 以教材目录定位，印刷页码未核验 |
