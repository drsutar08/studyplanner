// Google Play phone screenshots as designed slides (1080 x 1920) in the feature graphic's style: the icon and name, a
// headline with tags, and the app's screen in a tilted phone. Uses the plain screens from scripts/store-screenshots.mjs (run that first).
//   node scripts/make-store-graphics.mjs      -> docs/store/listing/ (and the landing page's screens in public/img/)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = `${ROOT}docs/store/listing/`;
fs.mkdirSync(OUT, { recursive: true });
const img = (f) => `data:image/png;base64,${fs.readFileSync(ROOT + f).toString('base64')}`;
const ICON = img('assets/splash-icon.png');
const FONT = "'Segoe UI Variable Display', 'Segoe UI', Arial, sans-serif";

// Google Play shows up to 8: the order they appear in the listing. [screen, headline, line under it, tags]
const SLIDES = [
  ['01-plan-your-day.png', 'Plan your day<br>in one place', 'Your classes, homework and exams together.', ['Tasks', 'Classes', 'Exams']],
  ['02-smart-plan.png', 'A smart plan<br>for today', 'Made from your deadlines and free time.', ['Deadlines', 'Free time']],
  ['04-exam-prep.png', 'Exam prep,<br>planned for you', 'Revision spread over the days you have left.', ['Revision', 'Topics']],
  ['03-calendar.png', 'Your whole term<br>at a glance', 'Classes, exams and breaks in one calendar.', ['Month', 'Week', 'Breaks']],
  ['05-focus-timer.png', 'Focus better<br>with a timer', 'Study sessions that count towards your goal.', ['Focus timer', 'Streaks']],
  ['06-flashcards.png', 'Flashcards that<br>come back on time', 'Review each card just before you forget it.', ['Flashcards', 'Review']],
  ['08-progress.png', 'See your<br>progress grow', 'Focus time, streaks and goals, week by week.', ['Progress', 'Goals']],
  ['09-grades.png', 'Track grades<br>and GPA', 'Know the score you need in the next exam.', ['Grades', 'GPA']],
];

// the feature graphic's look (scripts/make-feature-graphic.mjs), in portrait
const page = (shot, title, sub, tags, i) => {
  const tilt = i % 2 ? 5 : -5;
  return `<html><body style="margin:0"><div style="width:1080px;height:1920px;overflow:hidden;position:relative;font-family:${FONT};color:#fff;
  background:linear-gradient(135deg,#4E5FE8 0%,#6A5CF4 55%,#7B5CF6 100%)">
  <div style="position:absolute;width:820px;height:820px;border-radius:50%;background:rgba(255,255,255,.07);right:-300px;top:-330px"></div>
  <div style="position:absolute;width:600px;height:600px;border-radius:50%;background:rgba(255,255,255,.07);left:-260px;bottom:-280px"></div>
  <div style="position:absolute;color:#FFC861;font-size:56px;${i % 2 ? 'left:84px' : 'right:96px'};top:640px">★</div>
  <div style="position:absolute;left:84px;top:104px;display:flex;align-items:center;gap:22px">
    <img src="${ICON}" style="width:104px;height:104px;filter:drop-shadow(0 10px 20px rgba(20,20,60,.35))">
    <span style="font-size:56px;font-weight:800;letter-spacing:-1px">ClassNest</span></div>
  <div style="position:absolute;left:84px;right:84px;top:262px">
    <div style="font-size:84px;font-weight:800;line-height:1.08;letter-spacing:-1.5px">${title}</div>
    <div style="font-size:38px;color:#DCE0FF;margin-top:22px;line-height:1.3">${sub}</div>
    <div style="display:flex;gap:14px;margin-top:30px">${tags.map((t) => `<span style="padding:12px 26px;border-radius:999px;background:rgba(255,255,255,.16);font-size:30px;font-weight:600">${t}</span>`).join('')}</div>
  </div>
  <div style="position:absolute;left:160px;top:760px;width:760px;height:1350px;border-radius:118px;background:#151B33;padding:32px;
    box-shadow:0 40px 90px rgba(20,20,60,.45);transform:rotate(${tilt}deg)">
    <img src="${img('docs/store/screenshots/' + shot)}" style="width:100%;height:100%;border-radius:90px;object-fit:cover;object-position:top;display:block">
  </div>
</div></body></html>`;
};

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(OUT + f);
for (const [i, [shot, title, sub, tags]] of SLIDES.entries()) {
  await p.setContent(page(shot, title, sub, tags, i));
  await p.waitForTimeout(300);
  const name = `${String(i + 1).padStart(2, '0')}-${shot.slice(3)}`;
  await p.screenshot({ path: OUT + name });
  console.log(`  ✓ docs/store/listing/${name}`);
}
// smaller copies of some screens for the landing page (public/home.html)
fs.mkdirSync(`${ROOT}public/img`, { recursive: true });
const WEB = { 'screen-dashboard': '01-plan-your-day.png', 'screen-exam-prep': '04-exam-prep.png', 'screen-calendar': '03-calendar.png', 'screen-focus': '05-focus-timer.png', 'screen-flashcards': '06-flashcards.png', 'screen-grades': '09-grades.png' };
await p.setViewportSize({ width: 540, height: 960 });
for (const [name, shot] of Object.entries(WEB)) {
  await p.setContent(`<html><body style="margin:0"><img src="${img('docs/store/screenshots/' + shot)}" style="width:540px;height:960px;display:block"></body></html>`);
  await p.screenshot({ path: `${ROOT}public/img/${name}.jpg`, type: 'jpeg', quality: 82 });
}
fs.copyFileSync(`${ROOT}docs/store/feature-graphic-1024x500.png`, `${ROOT}public/img/feature-graphic.png`);
console.log('  ✓ public/img/ (landing page screens)');
await browser.close();
