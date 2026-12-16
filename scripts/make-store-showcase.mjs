// Google Play phone screenshots in the "showcase" style (1080 x 1920): a light lavender background, a centred two-line
// headline (the second line in the brand colour with a swoosh under it), the app's screen in an upright phone on a
// podium, and floating 3D-style icons around it. Uses the plain screens from scripts/store-screenshots.mjs (run that first).
//   node scripts/make-store-showcase.mjs      -> docs/store/listing/
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { ROOT, FONT, INK, BG, BRAND_TEXT, swoosh, disc, card, books, twinkle, phone, PX, PY } from './store-showcase-parts.mjs';

const OUT = `${ROOT}docs/store/listing/`;
fs.mkdirSync(OUT, { recursive: true });

// Google Play shows up to 8: the order they appear in the listing.
// [screen, first line, second line (brand colour), line under it, left disc, right card, books side]
const SLIDES = [
  ['01-plan-your-day.png', 'Plan Your Day', 'In One Place', 'Classes, homework and exams, all together.', 'check', 'cal', 'left'],
  ['02-smart-plan.png', 'A Smart Plan', 'For Every Day', 'Built from your deadlines and free time.', 'bulb', 'timer', 'right'],
  ['04-exam-prep.png', 'Exam Prep,', 'Planned For You', 'Revision spread over the days you have left.', 'cap', 'cal', 'left'],
  ['03-calendar.png', 'Your Whole Term', 'At a Glance', 'Classes, exams and breaks in one calendar.', 'cal', 'check', 'right'],
  ['05-focus-timer.png', 'Focus Better', 'With a Timer', 'Study sessions that build your daily streak.', 'timer', 'flame', 'left'],
  ['06-flashcards.png', 'Remember More', 'With Flashcards', 'Each card comes back just before you forget it.', 'cards', 'bulb', 'right'],
  ['08-progress.png', 'Watch Your', 'Progress Grow', 'Focus time, streaks and goals, week by week.', 'chart', 'trophy', 'left'],
  ['09-grades.png', 'Track Grades', 'And Your GPA', 'Know the score you need in the next exam.', 'grade', 'chart', 'right'],
];


const page = ([shot, l1, l2, sub, left, right, booksSide], i) => `<html><body style="margin:0">
<div style="width:1080px;height:1920px;overflow:hidden;position:relative;font-family:${FONT};
  background:${BG}">
  <div style="position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.75),rgba(255,255,255,0) 70%);left:90px;top:520px"></div>
  <svg width="1080" height="1920" style="position:absolute;inset:0">
    <path d="M0 0h260C200 120 90 190 0 220z" fill="#DCD0FF" opacity=".7"/>
    <path d="M1080 520c-140 40-200 160-170 320 20 110 110 170 170 190z" fill="#D9CCFF" opacity=".55"/>
    <path d="M1080 1380c-120 10-210 120-200 260 6 90 70 170 200 200z" fill="#D9CCFF" opacity=".5"/></svg>
  ${twinkle(110, 470, 40)}${twinkle(930, 540, 30, '#FFC861')}${twinkle(960, 1290, 34)}${twinkle(70, 1150, 26, '#FFC861')}

  <div style="position:absolute;left:40px;right:40px;top:86px;text-align:center">
    <div class="fit" style="font-size:122px;font-weight:900;line-height:1.02;letter-spacing:-3px;color:${INK};white-space:nowrap">${l1}</div>
    <div class="fit" style="font-size:122px;font-weight:900;line-height:1.08;letter-spacing:-3px;white-space:nowrap;display:inline-block;
      ${BRAND_TEXT}">${l2}</div>
    <div style="width:320px;margin:2px auto 0">${swoosh()}</div>
    <div style="font-size:40px;font-weight:600;color:#5A5873;margin-top:20px">${sub}</div>
  </div>

  <!-- podium -->
  <div style="position:absolute;left:100px;top:1610px;width:880px;height:220px;border-radius:50%;background:linear-gradient(180deg,#C4B2FF,#A992F7);box-shadow:0 30px 60px rgba(80,50,180,.25)"></div>
  <div style="position:absolute;left:100px;top:1570px;width:880px;height:200px;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#F7F3FF,#D9CCFF 75%)"></div>

  <!-- phone -->
  <div style="position:absolute;left:${PX}px;top:${PY}px">${phone(shot)}</div>

  ${disc(left, 'left', 760)}
  ${card(right, 'right', i % 2 ? 840 : 980, i % 2 ? -10 : 10)}
  ${books(booksSide)}
</div></body></html>`;

// shrink a headline line until it fits the width
const FIT = () => {
  for (const el of document.querySelectorAll('.fit')) {
    let s = parseFloat(el.style.fontSize);
    while (el.scrollWidth > 1000 && s > 60) el.style.fontSize = `${(s -= 2)}px`;
  }
};

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(OUT + f);
for (const [i, slide] of SLIDES.entries()) {
  await p.setContent(page(slide, i));
  await p.evaluate(FIT);
  await p.waitForTimeout(300);
  const name = `${String(i + 1).padStart(2, '0')}-${slide[0].slice(3)}`;
  await p.screenshot({ path: OUT + name });
  console.log(`  ✓ docs/store/listing/${name}`);
}
await browser.close();
