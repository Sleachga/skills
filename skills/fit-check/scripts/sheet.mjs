#!/usr/bin/env node
// Renders a fit-check contact sheet: every figure code from every angle, on one image.
//
//   node sheet.mjs --page <url or file> --codes <a,b,c> --out <dir> [--angles 0,90,180,270] [--canvas <css>]
//
// The page must draw one figure for `#<code>@<yawDegrees>` and redraw on hashchange.
// Optional: window.fitCheck.floating(code) -> parts touching nothing; window.fitCheck.describe(code) -> labels.
// Playwright is resolved from the current directory, so run this from a project that has it installed.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []));
if (!args.page || !args.codes || !args.out) {
  console.error('usage: node sheet.mjs --page <url|file> --codes <a,b,c> --out <dir> [--angles 0,90,180,270] [--canvas <css>]');
  process.exit(2);
}
const { chromium } = createRequire(resolve('package.json'))('playwright');
const page_ = /^[a-z]+:\/\//.test(args.page) ? args.page : pathToFileURL(resolve(args.page)).href;
const codes = args.codes.split(',');
const angles = (args.angles ?? '0,90,180,270').split(',').map(Number);
const out = resolve(args.out);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`${page_}#${codes[0]}@${angles[0]}`);
await page.waitForTimeout(1200);
const canvas = page.locator(args.canvas ?? 'canvas').first();

const report = [];
const cells = [];
for (const code of codes) {
  const label = await page.evaluate((c) => window.fitCheck?.describe?.(c) ?? null, code);
  const floating = await page.evaluate((c) => window.fitCheck?.floating?.(c) ?? null, code);
  const row = [];
  for (const yaw of angles) {
    await page.evaluate((h) => { location.hash = h; }, `${code}@${yaw}`);
    await page.waitForTimeout(750);
    const file = `${code}-${yaw}.png`;
    await canvas.screenshot({ path: `${out}/${file}` });
    row.push(file);
  }
  report.push({ code, label, floating, views: row });
  cells.push({ code, label, row });
}

const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;font:14px system-ui;background:#fff}table{border-collapse:collapse}td{padding:4px;text-align:center;vertical-align:top}img{width:220px;height:220px;object-fit:contain;border:1px solid #ddd}th{font-weight:600;padding:6px}</style><table><tr><th></th>${angles.map((a) => `<th>${a}°</th>`).join('')}</tr>${cells.map(({ code, label, row }) => `<tr><td style="width:160px;text-align:left"><b>${code}</b><br>${label ? Object.values(label).join('<br>') : ''}</td>${row.map((f) => `<td><img src="${f}"></td>`).join('')}</tr>`).join('')}</table>`;
writeFileSync(`${out}/sheet.html`, html);
await page.setViewportSize({ width: 200 + angles.length * 232, height: 60 + codes.length * 240 });
await page.goto(pathToFileURL(`${out}/sheet.html`).href);
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/sheet.png`, fullPage: true });
writeFileSync(`${out}/report.json`, JSON.stringify({ page: page_, angles, errors, figures: report }, null, 2));
await browser.close();

const floaters = report.filter((r) => r.floating?.length);
console.log(`sheet ${out}/sheet.png — ${codes.length} figures × ${angles.length} angles`);
console.log(`floating parts: ${floaters.length ? floaters.map((r) => `${r.code} (${r.floating.length})`).join(', ') : 'none'}${report.some((r) => r.floating === null) ? ' (page has no fitCheck.floating for some codes)' : ''}`);
console.log(`page errors: ${errors.length}${errors.length ? '\n' + errors.join('\n') : ''}`);
