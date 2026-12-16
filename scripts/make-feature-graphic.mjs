// The Google Play feature graphic (1024 x 500): the ClassNest icon, name and tagline, with two phone screens from
// the store screenshots. Run scripts/store-screenshots.mjs first if the screens have changed.
//   node scripts/make-feature-graphic.mjs     -> docs/store/feature-graphic-1024x500.png (+ -A, -B to choose from)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const img = (f) => `data:image/png;base64,${fs.readFileSync(ROOT + f).toString('base64')}`;
const ICON = img('assets/splash-icon.png');
const SHOT1 = img('docs/store/screenshots/01-plan-your-day.png');
const SHOT2 = img('docs/store/screenshots/05-focus-timer.png');
const FONT = "'Segoe UI Variable Display', 'Segoe UI', Arial, sans-serif";

const base = `*{box-sizing:border-box;margin:0}body{width:1024px;height:500px;overflow:hidden;font-family:${FONT};color:#fff;
  background:linear-gradient(135deg,#4E5FE8 0%,#6A5CF4 55%,#7B5CF6 100%);position:relative}
  .blob{position:absolute;border-radius:50%;background:rgba(255,255,255,.07)}
  .star{position:absolute;color:#FFC861}
  .chips{display:flex;gap:10px;flex-wrap:wrap}.chip{padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.16);font-size:19px;font-weight:600}
  .phone{position:absolute;width:214px;height:420px;border-radius:34px;background:#151B33;padding:9px;box-shadow:0 24px 50px rgba(20,20,60,.45)}
  .phone img{width:100%;height:100%;border-radius:26px;object-fit:cover;object-position:top}`;
const decor = `<div class="blob" style="width:420px;height:420px;right:-120px;top:-170px"></div>
  <div class="blob" style="width:300px;height:300px;left:-110px;bottom:-150px"></div>`;

// A: name and tagline on the left, two phones on the right
const A = `<style>${base}</style>${decor}
  <div style="position:absolute;left:64px;top:92px;width:560px">
    <div style="display:flex;align-items:center;gap:22px">
      <img src="${ICON}" style="width:112px;height:112px;filter:drop-shadow(0 10px 20px rgba(20,20,60,.35))">
      <div style="font-size:76px;font-weight:800;letter-spacing:-2px;line-height:1">ClassNest</div>
    </div>
    <div style="font-size:36px;font-weight:700;margin-top:30px">Plan. Focus. Grow.</div>
    <div style="font-size:21px;color:#DCE0FF;margin-top:8px">Your classes, homework and exams in one place.</div>
    <div class="chips" style="margin-top:26px"><span class="chip">Planner</span><span class="chip">Exams</span><span class="chip">Focus timer</span><span class="chip">Flashcards</span></div>
  </div>
  <div class="phone" style="left:654px;top:62px;transform:rotate(-7deg)"><img src="${SHOT2}"></div>
  <div class="phone" style="left:790px;top:40px;transform:rotate(6deg)"><img src="${SHOT1}"></div>
  <div class="star" style="left:632px;top:40px;font-size:30px">★</div>`;

// B: everything centred, no phones
const B = `<style>${base}</style>${decor}
  <div class="star" style="left:150px;top:90px;font-size:26px">★</div><div class="star" style="right:170px;bottom:96px;font-size:34px">★</div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
    <div style="display:flex;align-items:center;gap:26px">
      <img src="${ICON}" style="width:132px;height:132px;filter:drop-shadow(0 10px 20px rgba(20,20,60,.35))">
      <div style="text-align:left"><div style="font-size:88px;font-weight:800;letter-spacing:-2px;line-height:1">ClassNest</div>
      <div style="font-size:32px;font-weight:600;margin-top:8px;color:#E6E9FF">Plan. Focus. Grow.</div></div>
    </div>
    <div class="chips" style="margin-top:40px;justify-content:center"><span class="chip">Planner</span><span class="chip">Exams</span><span class="chip">Focus timer</span><span class="chip">Flashcards</span><span class="chip">Study groups</span></div>
  </div>`;

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
for (const [name, html] of [['A', A], ['B', B]]) {
  await page.setContent(`<html><body>${html}</body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${ROOT}docs/store/feature-graphic-${name}.png` });
  console.log(`  ✓ docs/store/feature-graphic-${name}.png`);
}
fs.copyFileSync(`${ROOT}docs/store/feature-graphic-A.png`, `${ROOT}docs/store/feature-graphic-1024x500.png`);
console.log('  ✓ docs/store/feature-graphic-1024x500.png  (= A)');
await browser.close();
