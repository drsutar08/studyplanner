// Google Play phone screenshots as designed slides (1080 x 1920): a headline on the ClassNest colours and the app's
// screen in a phone frame. Uses the plain screens from scripts/store-screenshots.mjs (run that first).
//   node scripts/make-store-graphics.mjs      -> docs/store/listing/
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = `${ROOT}docs/store/listing/`;
fs.mkdirSync(OUT, { recursive: true });
const img = (f) => `data:image/png;base64,${fs.readFileSync(ROOT + f).toString('base64')}`;
const ICON = img('assets/splash-icon.png');
const FONT = "'Segoe UI Variable Display', 'Segoe UI', Arial, sans-serif";

// Google Play shows up to 8: the order they appear in the listing
const SLIDES = [
  ['01-plan-your-day.png', 'Plan your day', 'in one place', 'Tasks, classes and exams on one screen'],
  ['02-smart-plan.png', 'A smart plan', 'for today', 'Made from your deadlines and free time'],
  ['04-exam-prep.png', 'Exam prep,', 'planned for you', 'Revision spread over the days you have left'],
  ['03-calendar.png', 'Your whole term', 'at a glance', 'Classes, exams and breaks in one calendar'],
  ['05-focus-timer.png', 'Focus better', 'with a timer', 'Study sessions that count towards your goal'],
  ['06-flashcards.png', 'Flashcards that', 'come back on time', 'Review each card just before you would forget it'],
  ['08-progress.png', 'See your', 'progress grow', 'Streaks, focus time and goals'],
  ['09-grades.png', 'Track grades', 'and GPA', 'Know the score you need in the next exam'],
];
// two background colours, taking turns
const BGS = ['linear-gradient(160deg,#4E5FE8 0%,#6A5CF4 55%,#7B5CF6 100%)', 'linear-gradient(160deg,#2B2F8F 0%,#4A3FC9 60%,#6A5CF4 100%)'];

const page = (shot, l1, l2, sub, i) => `<html><body style="margin:0"><div style="width:1080px;height:1920px;overflow:hidden;position:relative;
  background:${BGS[i % 2]};font-family:${FONT};color:#fff">
  <div style="position:absolute;width:640px;height:640px;border-radius:50%;background:rgba(255,255,255,.07);right:-260px;top:-240px"></div>
  <div style="position:absolute;width:520px;height:520px;border-radius:50%;background:rgba(255,255,255,.06);left:-260px;top:900px"></div>
  <div style="position:absolute;left:90px;top:110px;display:flex;align-items:center;gap:18px">
    <img src="${ICON}" style="width:72px;height:72px"><span style="font-size:38px;font-weight:700;opacity:.95">ClassNest</span></div>
  <div style="position:absolute;left:90px;right:90px;top:230px">
    <div style="font-size:92px;font-weight:800;line-height:1.05;letter-spacing:-2px">${l1}<br><span style="color:#FFC861">${l2}</span></div>
    <div style="font-size:40px;color:#DDE1FF;margin-top:26px;line-height:1.3">${sub}</div>
  </div>
  <div style="position:absolute;left:150px;top:640px;width:780px;height:1387px;border-radius:84px;background:#151B33;padding:22px;
    box-shadow:0 40px 90px rgba(15,15,60,.5)">
    <div style="width:100%;height:100%;border-radius:64px;overflow:hidden;background:#fff;display:flex;flex-direction:column">
      <div style="height:72px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 50px;color:#151B33;font-size:28px;font-weight:600;position:relative">
        <span>9:41</span>
        <span style="position:absolute;left:50%;top:22px;width:30px;height:30px;margin-left:-15px;border-radius:50%;background:#151B33"></span>
        <span style="letter-spacing:4px">▲ ▮</span>
      </div>
      <img src="${img('docs/store/screenshots/' + shot)}" style="width:100%;flex:1;min-height:0;object-fit:cover;object-position:top;display:block">
    </div>
  </div>
</div></body></html>`;

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(OUT + f);
for (const [i, [shot, l1, l2, sub]] of SLIDES.entries()) {
  await p.setContent(page(shot, l1, l2, sub, i));
  await p.waitForTimeout(300);
  const name = `${String(i + 1).padStart(2, '0')}-${shot.slice(3)}`;
  await p.screenshot({ path: OUT + name });
  console.log(`  ✓ docs/store/listing/${name}`);
}
await browser.close();
