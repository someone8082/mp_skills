/**
 * P-02 配图生成：三张图全部由 svg-kit.mjs 与正文同一组参数生成（数据同源）。
 *  - balance-incline.svg       图 1：斜面静止受力图（G = 20 N、N = 16 N、f = 12 N，θ = 37°），
 *                              物块底面随斜面旋转
 *  - balance-dyn-triangle.svg  图 2：闭合矢量三角形，α = 37°（T₂ 最小）与 α = 75° 两状态分列
 *  - balance-pull-push.svg     图 3：斜向上拉 vs 斜向下推（G = 40 N、μs = 0.5、F 与水平成 37°）
 * 每张图自带几何自检（边长 ↔ 力值、倾角 ↔ 题设），不通过即抛错。
 * 运行：node lecture_notes/scripts/figures-P-02.mjs
 */
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import {
  PALETTE, figStyle, forceArrow, angleArc, block, hatch, text, svgDoc, writeSvg,
} from './svg-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '..', 'assets', 'physics');
const DEG = Math.PI / 180;
const S37 = 0.6, C37 = 0.8;                 // 题设口径 sin37° = 0.6、cos37° = 0.8（与正文一致）

/* 画的图一律用像素坐标；text() 需要 mapper 形状，这里给零位移替身，偏移全走 dx/dy。 */
const PX = {
  x: () => 0, y: () => 0, width: 0, height: 0, xMin: 0, xMax: 0, yMin: 0, yMax: 0,
  pad: { left: 0, right: 0, top: 0, bottom: 0 }, iw: 0, ih: 0,
};
const T = (x, y, str, opt = {}) => text(PX, 0, 0, str, { dx: x, dy: y, ...opt });

const near = (a, b, eps, tag) => assert.ok(Math.abs(a - b) <= eps, `${tag}: |${a} − ${b}| > ${eps}`);

/* 图 1：斜面静止受力图（例 1 数据） ------------------------------ */
{
  const slug = 'balance-incline';
  const W = 640, H = 400;
  const K = 4.2;                                  // px / N
  const groundY = 330;
  const foot = [440, groundY];
  const apex = [168, 126];
  const ang = Math.atan2(foot[1] - apex[1], foot[0] - apex[0]);   // 36.87°（屏幕 y 向下）
  near((foot[1] - apex[1]) / (foot[0] - apex[0]), S37 / C37, 2e-3, '图 1 斜面 tanθ（题设口径 0.6/0.8）');

  const u = [C37, S37];                            // 沿斜面下坡（题设口径）
  const n = [S37, -C37];                           // 面外法向（右上）
  const s = 0.45;                                  // 物块在斜面中部偏上
  const onSlope = [apex[0] + (foot[0] - apex[0]) * s, apex[1] + (foot[1] - apex[1]) * s];
  const bH = 38;                                   // 物块厚（沿法向）
  const c = [onSlope[0] + n[0] * bH / 2, onSlope[1] + n[1] * bH / 2];
  const at = (v, k) => [c[0] + v[0] * k, c[1] + v[1] * k];

  // 自检：三力按同一比例尺落图，闭合关系与例 1 一致
  near(Math.hypot(12 * K, 16 * K), 20 * K, 1e-9, '图 1 三力闭合（12² + 16² = 20²）');

  const halfL = 30, halfT = bH / 2;
  const fromN = [c[0] + n[0] * halfT, c[1] + n[1] * halfT];            // 外法向面上
  const fromG = [c[0] - n[0] * halfT, c[1] - n[1] * halfT];            // 底面上
  const fromF = [c[0] - u[0] * halfL, c[1] - u[1] * halfL];            // 坡上面
  const Gtip = at([0, 1], 20 * K);
  const Ntip = [fromN[0] + n[0] * 16 * K, fromN[1] + n[1] * 16 * K];
  const Ftip = [fromF[0] - u[0] * 12 * K, fromF[1] - u[1] * 12 * K];
  const body = [
    hatch({ from: [90, groundY], to: [570, groundY], n: 26 }),
    `<polygon points="${apex.join(',')} ${foot.join(',')} ${apex[0]},${groundY}" fill="${PALETTE.ivory}" stroke="${PALETTE.ink3}" stroke-width="1.4"/>`,
    `<line x1="${apex[0]}" y1="${apex[1]}" x2="${foot[0]}" y2="${foot[1]}" stroke="${PALETTE.ink3}" stroke-width="1.8"/>`,
    block({ c, w: 60, h: bH, rotate: ang / DEG }),
    forceArrow({ from: fromG, to: Gtip, color: 'ink3', width: 1.8 }),
    forceArrow({ from: fromN, to: Ntip, color: 'brand', width: 1.8 }),
    forceArrow({ from: fromF, to: Ftip, color: 'warn', width: 1.8 }),
    T(Gtip[0] - 12, Gtip[1] + 16, 'G = 20 N', { anchor: 'end', size: 13, color: 'ink3' }),
    T(Ntip[0] + 10, Ntip[1] - 2, 'N = 16 N', { size: 13, color: 'brand' }),
    T(Ftip[0] + 9, Ftip[1] - 12, 'f = 12 N', { size: 12.5, color: 'warn' }),
    angleArc({ c: foot, r: 66, a1: Math.PI, a2: Math.PI + ang }),
    T(foot[0] - 120, groundY - 20, 'θ = 37°', { size: 12.5 }),
    T(20, H - 16, 'G = 20 N 竖直向下、N = 16 N 垂直斜面、f = 12 N 沿斜面向上：三力闭合，12 N 未超上限 12.8 N', { size: 12 }),
  ].join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '斜面上静止物块的受力图：物块底面贴合斜面，重力 20 牛竖直向下，支持力 16 牛垂直斜面，静摩擦 12 牛沿斜面向上，倾角 37 度',
  })));
}

/* 图 2：矢量三角形两状态分列（例 2 数据） ------------------------------ */
{
  const slug = 'balance-dyn-triangle';
  const W = 640, H = 365;
  const K = 9;                                     // px / N
  const Oy = 90, Ay = 270;                         // G 边：O 在上、A 在下
  const d1 = [-S37, -C37];                                       // T₁ 方向（沿 OA 斜向上，题设口径）
  const cos38 = Math.cos(38 * DEG);
  const states = [
    { x: 165, t1: 16, t2: 12, t1Text: '16', t2Text: '12', tag: 'α = 37°' },
    { x: 475, t1: 20 * Math.cos(75 * DEG) / cos38, t2: 12 / cos38, t1Text: '6.6', t2Text: '15.2', tag: 'α = 75°' },
  ];
  const parts = [];

  for (const [i, st] of states.entries()) {
    const O = [st.x, Oy];
    const A = [st.x, Ay];
    const B = [A[0] + d1[0] * st.t1 * K, A[1] + d1[1] * st.t1 * K];
    const t2px = Math.hypot(O[0] - B[0], O[1] - B[1]);
    near(t2px, st.t2 * K, 0.8, `图 2 ${st.tag} T₂ 边长 ↔ 力值`);
    near(Math.hypot(B[0] - A[0], B[1] - A[1]), st.t1 * K, 1e-9, `图 2 ${st.tag} T₁ 边长`);
    near(O[0] - B[0], st.t2 * K * Math.cos(st.tag === 'α = 75°' ? 75 * DEG : 37 * DEG), 1, `图 2 ${st.tag} T₂ 倾角`);

    // B 的滑动线：过 A、沿 T₁ 方向，两端各延伸一小段
    const far = [A[0] + d1[0] * (st.t1 * K + 30), A[1] + d1[1] * (st.t1 * K + 30)];
    const back = [A[0] - d1[0] * 16, A[1] - d1[1] * 16];
    parts.push(`<line class="aux" x1="${back[0].toFixed(2)}" y1="${back[1].toFixed(2)}" x2="${far[0].toFixed(2)}" y2="${far[1].toFixed(2)}"/>`);

    parts.push(forceArrow({ from: O, to: A, color: 'ink3', width: 1.9 }));
    parts.push(forceArrow({ from: A, to: B, color: 'brand', width: 2 }));
    parts.push(forceArrow({ from: B, to: O, color: 'brand', width: 2 }));

    // G 标注（竖直线右侧）、T₁（斜边左侧）、T₂（滑移边左侧）
    parts.push(T(O[0] + 12, 180, 'G = 20 N', { size: 12.5, color: 'ink3' }));
    parts.push(T(st.x - 56, 205, `T₁ = ${st.t1Text} N`, { anchor: 'end', size: 12.5, color: 'brand' }));
    {
      const mid = [(O[0] + B[0]) / 2, (O[1] + B[1]) / 2];
      const ex = (O[0] - B[0]) / t2px, ey = (O[1] - B[1]) / t2px;      // T₂ 边方向
      const lx = mid[0] + ey * 14, ly = mid[1] - ex * 14;               // 向边外（左上）让 14 px
      parts.push(T(lx, ly, `T₂ = ${st.t2Text} N`, { anchor: 'end', size: 12.5, color: 'brand' }));
    }

    if (i === 0) {
      // 直角记号：B 处 OB ⊥ T₁
      const u1 = [(A[0] - B[0]) / (st.t1 * K), (A[1] - B[1]) / (st.t1 * K)];
      const u2 = [(O[0] - B[0]) / t2px, (O[1] - B[1]) / t2px];
      near(u1[0] * u2[0] + u1[1] * u2[1], 0, 1e-6, '图 2 α=37° 直角条件');
      const a = 12;
      const p1 = [B[0] + u1[0] * a, B[1] + u1[1] * a];
      const p2 = [B[0] + (u1[0] + u2[0]) * a, B[1] + (u1[1] + u2[1]) * a];
      const p3 = [B[0] + u2[0] * a, B[1] + u2[1] * a];
      parts.push(`<polyline class="aux" fill="none" points="${p1.map(v => v.toFixed(2)).join(',')} ${p2.map(v => v.toFixed(2)).join(',')} ${p3.map(v => v.toFixed(2)).join(',')}" stroke="${PALETTE.brand}"/>`);

      // θ：OA 与竖直方向夹角（O 处补一段竖直向上虚线作为量角基准）
      parts.push(`<line class="aux" x1="${O[0]}" y1="${O[1]}" x2="${O[0]}" y2="${O[1] - 44}"/>`);
      parts.push(angleArc({ c: O, r: 40, a1: Math.PI * 233.13 / 180, a2: Math.PI * 270 / 180 }));
      parts.push(T(O[0] + 7, O[1] - 34, 'θ = 37°', { size: 12, color: 'ink3' }));
    } else {
      // α：T₂ 与水平方向夹角（B 处补一段水平向右虚线作为量角基准）
      parts.push(`<line class="aux" x1="${B[0].toFixed(2)}" y1="${B[1].toFixed(2)}" x2="${(B[0] + 58).toFixed(2)}" y2="${B[1].toFixed(2)}"/>`);
      parts.push(angleArc({ c: B, r: 30, a1: 0, a2: -75 * DEG }));
      parts.push(T(B[0] + 62, B[1] - 6, 'α = 75°', { size: 12, color: 'ink3' }));
    }

    parts.push(T(st.x, 302, i === 0 ? 'α = 37°：T₂ = 12 N（最小）、T₁ = 16 N' : 'α = 75°：T₂ ≈ 15.2 N、T₁ ≈ 6.6 N',
      { anchor: 'middle', size: 11.5 }));
  }

  parts.push(T(20, H - 18, '虚线为 T₁ 方向：T₂ 的端点 B 沿虚线滑动，B 到 O 的距离即 T₂；OB ⊥ OA 时最短', { size: 11.5 }));

  const body = parts.join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '例 2 的闭合矢量三角形两状态分列：左图两绳垂直、T2 最小 12 牛、T1 为 16 牛；右图 T2 约 15.2 牛、T1 约 6.6 牛；重力边固定，T2 端点沿 T1 方向线滑动',
  })));
}

/* 图 3：斜向上拉 vs 斜向下推（例 3 数据） ------------------------------ */
{
  const slug = 'balance-pull-push';
  const W = 640, H = 430;
  const K = 2.0;                                   // px / N
  const gy = 300;                                  // 地面
  const pull = [165, gy - 18];                     // 左：斜向上拉
  const push = [465, gy - 18];                     // 右：斜向下推
  const dU = [C37, -S37];                          // 37° 斜向上（题设口径）
  const dD = [C37, S37];                           // 37° 斜向下
  const bw = 56, bh = 36;

  // 自检：例 3 两组临界值（题设口径 sin37 = 0.6、cos37 = 0.8、μs = 0.5、G = 40）
  const Fp = 200 / 11, Fs = 40;
  near(0.8 * Fp, 0.5 * (40 - 0.6 * Fp), 1e-9, '图 3 拉临界取等');
  near(0.8 * Fs, 0.5 * (40 + 0.6 * Fs), 1e-9, '图 3 推临界取等');

  const Np = 40 - 0.6 * Fp, Ns = 40 + 0.6 * Fs;
  const fp = 0.8 * Fp, fs = 0.8 * Fs;
  const body = [
    hatch({ from: [25, gy], to: [615, gy], n: 40 }),
    // 左面板：斜向上拉
    block({ c: pull, w: bw, h: bh, label: 'm' }),
    forceArrow({ from: [pull[0], pull[1] + bh / 2], to: [pull[0], pull[1] + bh / 2 + 40 * K], color: 'ink3', width: 1.6 }),
    forceArrow({ from: [pull[0], pull[1] - bh / 2], to: [pull[0], pull[1] - bh / 2 - Np * K], color: 'brand', width: 1.8 }),
    forceArrow({ from: [pull[0] - bw / 2, pull[1]], to: [pull[0] - bw / 2 - fp * K, pull[1]], color: 'warn', width: 1.8 }),
    forceArrow({ from: [pull[0] + bw / 2, pull[1] - bh / 2], to: [pull[0] + bw / 2 + dU[0] * Fp * K, pull[1] - bh / 2 + dU[1] * Fp * K], color: 'brand', width: 2.2 }),
    `<line class="aux" x1="${pull[0] + bw / 2}" y1="${pull[1] - bh / 2}" x2="${pull[0] + bw / 2 + 50}" y2="${pull[1] - bh / 2}"/>`,
    angleArc({ c: [pull[0] + bw / 2, pull[1] - bh / 2], r: 26, a1: -37 * DEG, a2: 0 }),
    T(pull[0] + bw / 2 + 53, pull[1] - bh / 2 + 17, '37°', { size: 11, color: 'ink3' }),
    T(pull[0] + 8, pull[1] + bh / 2 + 40 * K + 4, 'G = 40 N', { size: 12, color: 'ink3' }),
    T(pull[0] + 8, pull[1] - bh / 2 - Np * K + 4, `N ≈ ${Np.toFixed(1)} N`, { size: 12, color: 'brand' }),
    T(pull[0] - bw / 2 - fp * K - 8, pull[1] - 4, `f = ${fp.toFixed(1)} N`, { anchor: 'end', size: 12, color: 'warn' }),
    T(pull[0] + bw / 2 + dU[0] * Fp * K + 8, pull[1] - bh / 2 + dU[1] * Fp * K + 4, 'F ≈ 18.2 N', { size: 12, color: 'brand' }),
    T(pull[0], 120, '（1）斜向上拉', { anchor: 'middle', size: 13.5, bold: true }),
    // 右面板：斜向下推
    block({ c: push, w: bw, h: bh, label: 'm' }),
    forceArrow({ from: [push[0], push[1] + bh / 2], to: [push[0], push[1] + bh / 2 + 40 * K], color: 'ink3', width: 1.6 }),
    forceArrow({ from: [push[0], push[1] - bh / 2], to: [push[0], push[1] - bh / 2 - Ns * K], color: 'brand', width: 1.8 }),
    forceArrow({ from: [push[0] - bw / 2, push[1]], to: [push[0] - bw / 2 - fs * K, push[1]], color: 'warn', width: 1.8 }),
    forceArrow({ from: [push[0] - bw / 2 - dD[0] * Fs * K, push[1] - bh / 2 - dD[1] * Fs * K], to: [push[0] - bw / 2, push[1] - bh / 2], color: 'brand', width: 2.2 }),
    `<line class="aux" x1="${push[0] - bw / 2 - dD[0] * Fs * K}" y1="${push[1] - bh / 2 - dD[1] * Fs * K}" x2="${push[0] - bw / 2 - dD[0] * Fs * K + 50}" y2="${push[1] - bh / 2 - dD[1] * Fs * K}"/>`,
    angleArc({ c: [push[0] - bw / 2 - dD[0] * Fs * K, push[1] - bh / 2 - dD[1] * Fs * K], r: 26, a1: 0, a2: 37 * DEG }),
    T(push[0] - bw / 2 - dD[0] * Fs * K + 53, push[1] - bh / 2 - dD[1] * Fs * K + 17, '37°', { size: 11, color: 'ink3' }),
    T(push[0] + 8, push[1] + bh / 2 + 40 * K + 4, 'G = 40 N', { size: 12, color: 'ink3' }),
    T(push[0] + 8, push[1] - bh / 2 - Ns * K + 4, 'N = 64 N', { size: 12, color: 'brand' }),
    T(push[0] - bw / 2 - fs * K / 2, push[1] - 8, `f = ${fs.toFixed(0)} N`, { anchor: 'middle', size: 12, color: 'warn' }),
    T(push[0] - bw / 2 - dD[0] * Fs * K - 6, push[1] - bh / 2 - dD[1] * Fs * K - 8, 'F = 40 N', { anchor: 'end', size: 12, color: 'brand' }),
    T(push[0], 120, '（2）斜向下推', { anchor: 'middle', size: 13.5, bold: true }),
    T(20, H - 16, '两图同一物块 G = 40 N、μs = 0.5：拉使 N 减小、摩擦上限缩水；推使 N 增大、上限扩容，所以拉比推容易', { size: 12 }),
  ].join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '左右对比：斜向上拉时支持力 29.1 牛、临界拉力 18.2 牛；斜向下推时支持力 64 牛、临界推力 40 牛；拉比推更容易让物块滑动',
  })));
}

/* 图 4：叠放体两种拉法（例 4 数据） ------------------------------ */
{
  const slug = 'stack-critical';
  const W = 640, H = 330;
  const K = 3;                                   // px / N（与图注一致）
  const groundY = 250;
  const bW = 120, bH = 46, aW = 80, aH = 36;
  const panels = [
    { cx: 150, f: 10, f1: 8, f2: 5, tag: '拉上块 A', onTop: true },
    { cx: 450, f: 25, f1: 8, f2: 5, tag: '拉下块 B', onTop: false },
  ];
  // 自检：两处上限一致，两个临界力按 25 : 10 落图
  near(panels[1].f / panels[0].f, 2.5, 1e-9, '图 4 两临界比 25/10 = 2.5');
  near(panels[0].f1 * K, 24, 1e-9, '图 4 界面摩擦 8 N ↔ 24 px');
  near(panels[0].f2 * K, 15, 1e-9, '图 4 地面摩擦 5 N ↔ 15 px');

  const parts = [hatch({ from: [24, groundY], to: [616, groundY], n: 26 })];
  for (const p of panels) {
    const bX = p.cx - bW / 2, bY = groundY - bH;
    const aX = p.cx - aW / 2, aY = bY - aH;
    parts.push(`<rect x="${bX}" y="${bY}" width="${bW}" height="${bH}" rx="3" fill="${PALETTE.ivory}" stroke="${PALETTE.ink2}" stroke-width="1.6"/>`);
    parts.push(T(bX + bW - 12, bY + bH / 2 + 12, 'B', { anchor: 'end', size: 13 }));
    parts.push(`<rect x="${aX}" y="${aY}" width="${aW}" height="${aH}" rx="3" fill="${PALETTE.parchment}" stroke="${PALETTE.ink}" stroke-width="1.6"/>`);
    parts.push(T(aX + 14, aY + aH / 2 + 5, 'A', { size: 13 }));

    // 界面静摩擦：沿界面线向右（作用在被动块上）
    const f1From = [p.cx - 34, bY];
    parts.push(forceArrow({ from: f1From, to: [f1From[0] + p.f1 * K, bY], color: 'warn', width: 1.8 }));
    parts.push(T(f1From[0] + p.f1 * K + 6, bY + 22, 'f₁', { size: 12, color: 'warn' }));
    // 地面摩擦：沿地面向左
    const f2From = [p.cx + 34, groundY];
    parts.push(forceArrow({ from: f2From, to: [f2From[0] - p.f2 * K, groundY], color: 'ink3', width: 1.8 }));
    parts.push(T(f2From[0] - p.f2 * K - 6, groundY - 8, 'f₂', { anchor: 'end', size: 12, color: 'ink3' }));
    // 拉力 F：拉哪块就从哪块右侧引出
    const fY = p.onTop ? aY + aH / 2 : bY + bH / 2;
    const fX = p.onTop ? aX + aW : bX + bW;
    parts.push(forceArrow({ from: [fX, fY], to: [fX + p.f * K, fY], color: 'brand', width: 2 }));
    parts.push(T(fX + p.f * K + 8, fY - 6, 'F', { size: 12.5, color: 'brand' }));
    // 面板标题
    parts.push(T(p.cx, groundY + 44, p.tag, { anchor: 'middle', size: 12.5 }));
  }
  parts.push(T(20, H - 8, 'f₁max = 8 N、f₂max = 5 N；临界拉力：拉上块 10 N、拉下块 25 N（箭头同一 3 px/N）', { size: 11.5, color: 'ink3' }));

  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body: parts.join('\n'), style: figStyle(slug),
    ariaLabel: '双物块叠放的两种拉法：A 叠在 B 上。拉上块 A 时临界拉力 10 牛，拉下块 B 时临界拉力 25 牛；界面最大静摩擦 8 牛，地面 5 牛',
  })));
}

/* 图 5：斜面叠放（例 5 数据） ------------------------------ */
{
  const slug = 'stack-incline';
  const W = 640, H = 398;
  const K = 2.2;                                   // px / N
  const apex = [150, 120];
  const groundY = 345;
  const foot = [450, groundY];
  const ang = Math.atan2(foot[1] - apex[1], foot[0] - apex[0]);
  near((foot[1] - apex[1]) / (foot[0] - apex[0]), S37 / C37, 2e-3, '图 5 斜面 tanθ（题设口径）');

  const u = [C37, S37];
  const n = [S37, -C37];
  const s = 0.42;
  const onSlope = [apex[0] + (foot[0] - apex[0]) * s, apex[1] + (foot[1] - apex[1]) * s];
  const bH = 40, aH = 34;
  const bC = [onSlope[0] + n[0] * bH / 2, onSlope[1] + n[1] * bH / 2];
  const aC = [onSlope[0] + n[0] * (bH + aH / 2), onSlope[1] + n[1] * (bH + aH / 2)];
  const F = 36;
  // 力作用在 B 的下坡端，箭头自下坡方向指向物块（上坡为正）
  const fTip = [bC[0] + u[0] * 54, bC[1] + u[1] * 54];
  const fStart = [fTip[0] + u[0] * F * K, fTip[1] + u[1] * F * K];
  near(Math.hypot(fTip[0] - fStart[0], fTip[1] - fStart[1]), F * K, 1e-9, '图 5 拉力 36 N ↔ 79.2 px');

  const body = [
    hatch({ from: [60, groundY], to: [560, groundY], n: 24 }),
    `<polygon points="${apex.join(',')} ${foot.join(',')} ${apex[0]},${groundY}" fill="${PALETTE.ivory}" stroke="${PALETTE.ink3}" stroke-width="1.4"/>`,
    `<line x1="${apex[0]}" y1="${apex[1]}" x2="${foot[0]}" y2="${foot[1]}" stroke="${PALETTE.ink3}" stroke-width="1.8"/>`,
    block({ c: bC, w: 120, h: bH, rotate: ang / DEG }),
    block({ c: aC, w: 84, h: aH, rotate: ang / DEG }),
    T(bC[0] + 26, bC[1] + 16, 'B', { size: 13 }),
    T(aC[0] - 6, aC[1] + 4, 'A', { anchor: 'middle', size: 13 }),
    forceArrow({ from: fStart, to: fTip, color: 'brand', width: 2 }),
    T(fStart[0] + n[0] * 24 + 6, fStart[1] + n[1] * 24, 'F = 36 N', { size: 12.5, color: 'brand' }),
    angleArc({ c: foot, r: 64, a1: Math.PI, a2: Math.PI + ang }),
    T(foot[0] - 116, groundY - 18, 'θ = 37°', { size: 12.5 }),
    T(20, H - 26, '沿斜面向上拉 B：36 N 时 A 刚要相对 B 下滑（a = 0.4 m/s²）', { size: 11.5, color: 'ink3' }),
    T(20, H - 8, '同样的力作用在 A 上带不动 B：需 μ₁ ≥ 1.375', { size: 11.5, color: 'ink3' }),
  ].join('\n');
  console.log(writeSvg(resolve(out, `${slug}.svg`), svgDoc({
    slug, width: W, height: H, body, style: figStyle(slug),
    ariaLabel: '斜面叠放：A 叠在 B 上，沿斜面向上拉 B，临界拉力 36 牛时 A 刚要相对 B 下滑；界面最大静摩擦 12.8 牛，斜面摩擦 4 牛',
  })));
}
