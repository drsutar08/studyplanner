// Smaller copies of some plain app screens for the landing page (public/home.html), from the phone screens of
// scripts/store-screenshots.mjs (run that first). The store's designed slides come from scripts/make-store-showcase.mjs.
//   node scripts/make-landing-screens.mjs     -> public/img/screen-*.jpg
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const img = (f) => `data:image/png;base64,${fs.readFileSync(ROOT + f).toString('base64')}`;

const WEB = { 'screen-dashboard': '01-plan-your-day.png', 'screen-exam-prep': '04-exam-prep.png', 'screen-calendar': '03-calendar.png', 'screen-focus': '05-focus-timer.png', 'screen-flashcards': '06-flashcards.png', 'screen-grades': '09-grades.png' };
const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const p = await browser.newPage({ viewport: { width: 540, height: 960 } });
fs.mkdirSync(`${ROOT}public/img`, { recursive: true });
for (const [name, shot] of Object.entries(WEB)) {
  await p.setContent(`<html><body style="margin:0"><img src="${img('docs/store/screenshots/' + shot)}" style="width:540px;height:960px;display:block"></body></html>`);
  await p.screenshot({ path: `${ROOT}public/img/${name}.jpg`, type: 'jpeg', quality: 82 });
}
console.log('  ✓ public/img/ (landing page screens)');
await browser.close();
