// The store images as the feature guides show them (scripts/build-feature-guide.cjs, both guides): the feature
// graphic, the 8 phone, 8 tablet and 8 Chromebook slides each on one sheet, and a plain tablet screen. Run after
// scripts/make-store-showcase.mjs, make-store-showcase-tablet.mjs (with and without --chromebook) and
// make-feature-graphic-showcase.mjs.
//   node scripts/store-guide-images.mjs   -> docs/feature-guide/screenshots/store-*.png, tablet-dashboard.png
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = `${ROOT}docs/feature-guide/screenshots/`;
const img = (f) => `data:image/png;base64,${fs.readFileSync(ROOT + f).toString('base64')}`;
const pngs = (dir) => fs.readdirSync(ROOT + dir).filter((f) => f.endsWith('.png')).sort().map((f) => `${dir}/${f}`);

// [file, source images, columns, width of one image, height of one image]
const SHEETS = [
  ['store-phone-screenshots.png', pngs('docs/store/listing'), 4, 405, 720],
  ['store-tablet-screenshots.png', pngs('docs/store/listing-tablet'), 2, 800, 450],
  ['store-chromebook-screenshots.png', pngs('docs/store/listing-chromebook'), 2, 800, 450],
  ['store-feature-graphic.png', ['docs/store/feature-graphic-1024x500.png'], 1, 1024, 500],
  ['tablet-dashboard.png', ['docs/store/screenshots-tablet/01-plan-your-day.png'], 1, 1600, 1000],
];
const GAP = 24;

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const p = await browser.newPage();
for (const [name, files, cols, w, h] of SHEETS) {
  const gap = files.length > 1 ? GAP : 0;
  const rows = Math.ceil(files.length / cols);
  const W = cols * w + (cols - 1) * gap, H = rows * h + (rows - 1) * gap;
  await p.setViewportSize({ width: W, height: H });
  await p.setContent(`<html><body style="margin:0;background:#fff">
    <div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:${gap}px">
    ${files.map((f) => `<img src="${img(f)}" style="width:${w}px;height:${h}px;display:block;border-radius:${gap ? 14 : 0}px">`).join('')}</div></body></html>`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: OUT + name });
  console.log(`  ✓ docs/feature-guide/screenshots/${name}`);
}
await browser.close();
