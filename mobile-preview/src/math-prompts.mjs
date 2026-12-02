// Shared by the web composer and the exported subject supplements.
export const mathSubjects = {
  basics: {
    label: '集合、逻辑与复数', file: 'math-basics.md',
    checks: [
      '集合题先明确全集，区分元素属于集合与集合包含于另一集合。写出交、并或补的元素条件，核对空集、端点和重复元素。',
      '充分条件与必要条件分别验证各自的推出方向。否定全称或存在命题时改变相应量词并否定结论，保留变量范围。推不出时可用满足前提的反例说明。',
      '复数先化成 x+yi，区分虚部 y、共轭和模，除法先确认分母非零。等距轨迹先检查两个定点是否重合。|z|=|z−c| 在 c≠0 时给出垂直平分线，在 c=0 时对所有 z 成立。',
    ],
    diagram: '集合数轴标明开闭端点。韦恩图只表示归属关系，面积不自动代表元素个数。复平面分清实轴、虚轴和模长，退化轨迹按实际集合展示。',
  },
  functions: {
    label: '函数、导数、数列与不等式', file: 'math-functions.md',
    checks: [
      '先检查分母非零、对数真数为正且底数为正并不等于 1，以及根式的实数条件。商的对数可拆成同底对数差。换元时保留新变量范围，变形后回到原式筛解。含参最高次项系数为零时单列。',
      '分段函数按自变量选分支，整段单调性需要跨段比较。求极值或最值时核对驻点、不可导点、分界点和可达端点。开端点的极限只用于判断界与可达性。外点切线另求实际切点，复合求导保留内层因子。',
      '三角求角先列给定范围内的全部候选，再用原条件筛选。弧长用所选弧的非负圆心角（弧度）。涉及 sin(ωx+φ) 的平移量时先确认 ω≠0。',
      '由 Sₙ 求 aₙ 时，a₁=S₁，n≥2 才用差分。仿射递推先查零系数、系数为 1 和初值恰在固定点的分支。等比求和区分公比为 1 与其他情况，负公比查奇偶下标。结果回代递推与初值，有限项数据不足以唯一确定通项时说明缺口。',
      '不等式先查乘除因子的正负与零，并说明恒成立还是存在解。基本不等式要求各量非负，涉及倒数的量须为正。等号不可达时，重新检查原目标的内部候选、分界点以及端点或极限。',
    ],
    diagram: '按题意用函数图、数轴、符号表或数列点。区分开闭端点，不跨过无定义区间、跳跃或渐近线连线。数列下标保持整数。参数变化后重新计算定义域和分支。',
  },
  geometry: {
    label: '平面与立体几何', file: 'math-geometry.md',
    checks: [
      '保留点名、点序、单位和延长线。解三角形核对三角不等式和非退化条件，反三角函数主值只给候选，按内角和与题设筛完所有分支。',
      '空间问题先确认真实坐标与关联关系。用三点唯一确定平面才要求三点不共线，四点共面可用三重积判定。翻折后要用两条相交直线证明折痕垂直于平面，两线都须垂直折痕。',
      '方向向量、法向量须非零。线线角和线面角包括 0°、90°。求指定二面角时，用两个半平面内垂直公共棱的射线确认角度；任意翻转法向量不能决定所求角。',
      '非退化凸多面体截面可找各面实际交线并按点序闭合。截平面与一个面重合时保留整个面，切触时区分点和线段，曲面实体按实际交线处理。表面轨迹求平面与允许表面的交集。',
    ],
    diagram: '投影仅供观察，区分隐藏边、延长线、辅助线与实际边。逐步作图应高亮当前点线，并提供前后步切换。仅在标准实体及截平面都满足现有 section 契约时使用该模板。正棱柱与正棱锥用 radius 表示底面外接圆半径，正棱台用 rBottom、rTop 分别表示下、上底面外接圆半径，模板的底面边数为 3–8。',
  },
  conics: {
    label: '解析几何与圆锥曲线', file: 'math-conics.md',
    checks: [
      '先识别曲线的轴向、开口、参数和分支。椭圆上动点到两焦点的距离之和为 2a，两焦点之间的距离为 2c。两圆相减前检查是否同心或重合。',
      '直线优先用一般式或点加方向向量。斜截式补查竖直线。联立后先检查消元次数，只在二次项系数非零时用判别式或韦达。切线、切点弦与退化情形分别处理。',
      '范围题回验原式和各分支，证明边界及中间值的可达性。计数题还原原构型，按题意核对交换、对称和重复对象，再计数。',
    ],
    diagram: '坐标轴保持同尺度。用有范围的参数控制动点或动弦，标出相切、竖直线和交点数变化。退化或越界时清除失效构型。绘图采样用于展示，证明另给推导。',
  },
  probability: {
    label: '计数、概率与统计', file: 'math-probability.md',
    checks: [
      '按所求明确对象、顺序、标签、样本空间或统计口径。计数分类须互斥且完备，分步说明各步为什么能相乘。分组去重须核对顺序是否区分。',
      '按等可能性、独立性和放回规则选择模型，区分互斥与独立。条件概率的条件事件须有正概率。二项分布要求固定试验次数、独立且同成功率。超几何分布要求固定总体、固定样本量及等可能不放回抽样。核对取值范围、非负与总概率为 1。',
      '在相应矩存在时，期望可直接相加，方差合并需考虑协方差。连续型区间概率取密度积分。统计题核对方差分母、抽样口径和直方图纵轴所用的密度。',
      '带截距的最小二乘回归斜率要求 S_xx>0，Pearson 相关系数还要求 S_yy>0。相关和回归不能直接推出因果，显著性水平不表示原假设为真的概率。',
    ],
    diagram: '按题意选树图、表格、散点图、分布图或直方图。频率密度图的柱面积表示频率，频数密度图的柱面积表示频数。离散取值不要用连续曲线连接。模拟注明抽样机制、次数和波动，并保留能得到的理论结果。',
  },
}

function cardTopic(card) {
  if (card.category) return card.category
  const legacy = /^math-(\d+)$/.exec(card.id)
  if (!legacy) return undefined
  const chapter = Number(legacy[1])
  if (chapter <= 2) return 'basics'
  if ((chapter >= 25 && chapter <= 29) || (chapter >= 40 && chapter <= 45)) return 'geometry'
  if (chapter <= 39) return 'functions'
  return chapter <= 53 ? 'conics' : 'probability'
}

export function mathPromptContext(subjects, cards = [], mode = 'study') {
  const resolved = Array.isArray(subjects) ? subjects : [subjects]
  const selected = resolved.filter(subject => Object.hasOwn(mathSubjects, subject))
  if (!selected.length && resolved[0] === 'auto' && cards.every(card => card.subject === 'math')) {
    for (const card of cards) {
      const topic = cardTopic(card)
      if (Object.hasOwn(mathSubjects, topic)) selected.push(topic)
    }
  }
  if (!selected.length) return ''
  const topics = [...new Set(selected)].map(subject => mathSubjects[subject])
  return [
    '数学解题核验：先区分题设、所求和方法的适用条件。只展开本题相关条目，保留精确值并回验原式。证明、数值检验和示意图各自说明能支持的结论。',
    ...topics.flatMap(topic => [`${topic.label}核验：`, ...topic.checks.map(check => `- ${check}`)]),
    ...(mode === 'diagram' ? ['数学图解核验：', ...topics.map(topic => `- ${topic.diagram}`)] : []),
  ].join('\n')
}
