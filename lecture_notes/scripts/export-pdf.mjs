#!/usr/bin/env node
/**
 * 讲义 A4 PDF 导出流水线（Phase 1 之 3，见 docs/handout/scaling-plan.md 方案 3）。
 * 调用本机 Chromium 浏览器无头 --print-to-pdf，本地 file:// 加载 deliverables/*.html。
 *
 * 用法：
 *   node scripts/export-pdf.mjs                    # 导出全部讲义（教师完整版）
 *   node scripts/export-pdf.mjs M-05 P-04          # 指定讲义
 *   node scripts/export-pdf.mjs --student          # 学生练习版（隐藏解答与答案）
 *   node scripts/export-pdf.mjs --paper-tint       # 保留羊皮纸暖底（默认白底省墨）
 *
 * 产物：deliverables/pdf/<ID>-<slug>[.student].pdf（该目录已 gitignore，按需本地构建）。
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, renameSync, rmSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const browser = process.env.LECTURE_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const argv = process.argv.slice(2);
const ids = argv.filter((a) => !a.startsWith('--'));
const student = argv.includes('--student');
const paperTint = argv.includes('--paper-tint');

const outDir = resolve(root, 'deliverables', 'pdf');
const tmpDir = resolve(root, 'tmp');
mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const lectures = [];
for (const rel of ['manuscript/math', 'manuscript/physics']) {
  const dir = resolve(root, rel);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
    const id = f.match(/^([MP]-\d+)/)?.[1] ?? f.replace(/\.md$/, '');
    if (ids.length && !ids.includes(id)) continue;
    lectures.push({
      id,
      slug: f.replace(/^([MP]-\d+)-/, '').replace(/\.md$/, ''),
      htmlPath: resolve(root, 'deliverables', f.replace(/\.md$/, '.html')),
    });
  }
}

if (!lectures.length) {
  console.error('没有匹配的讲义。可选：', collectIds().join(' '));
  process.exit(1);
}
function collectIds() {
  const all = [];
  for (const rel of ['manuscript/math', 'manuscript/physics']) {
    const dir = resolve(root, rel);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
      all.push(f.match(/^([MP]-\d+)/)?.[1] ?? f.replace(/\.md$/, ''));
    }
  }
  return all;
}

let failed = 0;
for (const lec of lectures) {
  if (!existsSync(lec.htmlPath)) {
    console.error(`[跳过] ${lec.id}: 缺少成品 HTML（先跑 build.mjs）`);
    failed++;
    continue;
  }
  let html = readFileSync(lec.htmlPath, 'utf8');
  const inject = [];

  if (student) {
    // 学生练习版：例题解答与复核段整体移除（打印态兜底规则也要压住），details 保持折叠
    inject.push(`<style>@media print{.ex-sol,.ex-check,.ex-toggle{display:none !important}}</style>`);
  } else {
    // 教师完整版：导出前自动展开全部折叠答案
    inject.push(`<script>window.addEventListener('load',()=>{document.querySelectorAll('details').forEach(d=>{d.open=true;});});</script>`);
  }
  if (paperTint) {
    inject.push(`<style>@media print{
      *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
      body{background:#e9e6dc !important}
      .page{background:#f5f4ed !important;border:0 !important;box-shadow:none !important}
      .blk-concept,.blk-example,.blk-pitfall{background:#f2efe4 !important}
      details{background:#faf9f5 !important}
    }</style>`);
  }

  html = html.replace('</body>', inject.join('\n') + '</body>');
  const srcPath = join(tmpDir, `pdf-src-${lec.id}${student ? '.student' : ''}-${process.pid}.html`);
  writeFileSync(srcPath, html, 'utf8');

  const suffix = student ? '.student' : '';
  const outPath = join(outDir, `${lec.id}-${lec.slug}${suffix}.pdf`);
  const pendingPath = join(outDir, `.${lec.id}${suffix}-${process.pid}.pdf`);
  const res = spawnSync(browser, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    '--no-pdf-header-footer',
    '--virtual-time-budget=8000',
    `--print-to-pdf=${pendingPath}`,
    'file:///' + srcPath.replace(/\\/g, '/'),
  ], { encoding: 'utf8', timeout: 120_000 });

  try {
    if (res.error) throw res.error;
    if (res.status !== 0) throw new Error(`浏览器退出状态：${res.status ?? res.signal}`);
    const pdf = readFileSync(pendingPath);
    if (pdf.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Error('生成文件缺少 PDF 文件头');
    renameSync(pendingPath, outPath);
    console.log(`[OK] ${lec.id}${suffix} → deliverables/pdf/${lec.id}-${lec.slug}${suffix}.pdf（${(pdf.length / 1024).toFixed(0)} KB）`);
  } catch (error) {
    failed++;
    console.error(`[FAIL] ${lec.id}${suffix}: PDF 未生成（${error.message}）`);
    if (res.stderr) console.error('  stderr 尾部：', res.stderr.trim().split('\n').slice(-3).join(' | '));
  } finally {
    rmSync(pendingPath, { force: true });
    rmSync(srcPath, { force: true });
  }
}

process.exitCode = failed ? 1 : 0;
