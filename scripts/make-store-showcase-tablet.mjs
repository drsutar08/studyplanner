// Google Play tablet and Chromebook screenshots (2560 x 1440, 16:9 landscape) in the "showcase" style of the phone
// slides (scripts/make-store-showcase.mjs): a one-line headline (its second half in the brand colour with a swoosh
// under it), the app's wide layout in a landscape tablet or a Chromebook on a podium, and floating 3D-style icons on
// either side. Uses the plain screens from scripts/store-tablet-screenshots.mjs (run that first, with the same flag).
// One tablet set serves both the 7-inch and the 10-inch tablet slots in Play Console. The Play API has no Chromebook
// slot, so the Chromebook set is uploaded by hand (Play Console, Store listing, Chromebook screenshots).
//   node scripts/make-store-showcase-tablet.mjs                -> docs/store/listing-tablet/
//   node scripts/make-store-showcase-tablet.mjs --chromebook   -> docs/store/listing-chromebook/
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { ROOT, FONT, INK, BG, BRAND_TEXT, swoosh, disc, card, books, twinkle, tablet, laptop, LAPTOP_BASE, at } from './store-showcase-parts.mjs';

const CHROMEBOOK = process.argv.includes('--chromebook');
const OUT_DIR = CHROMEBOOK ? 'listing-chromebook' : 'listing-tablet';
const OUT = `${ROOT}docs/store/${OUT_DIR}/`;
fs.mkdirSync(OUT, { recursive: true });
const W = 2560, H = 1440;

// the same 8 as the phone listing, in the same order. [screen, first half, second half (brand colour), line under it,
// left disc, right card, books side]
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

// device geometry: the width of the part that stands on the podium (the tablet, or the Chromebook's lid) and where the
// whole drawing goes (matches tablet() and laptop() in store-showcase-parts.mjs with their default widths)
const TW = CHROMEBOOK ? 1440 + 48 : 1460 + 60;
const TX = (W - TW) / 2, TY = CHROMEBOOK ? 372 : 372;
const device = (shot) => (CHROMEBOOK ? `<div style="position:absolute;left:${TX - LAPTOP_BASE}px;top:${TY}px">${laptop(shot)}</div>` : `<div style="position:absolute;left:${TX}px;top:${TY}px">${tablet(shot)}</div>`);

const page = ([shot, l1, l2, sub, left, right, booksSide], i) => `<html><body style="margin:0">
<div style="width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:${FONT};background:${BG}">
  <svg width="${W}" height="${H}" style="position:absolute;inset:0">
    <path d="M0 0h420C330 170 160 250 0 270z" fill="#DCD0FF" opacity=".7"/>
    <path d="M${W} 0v330c-160-20-270-140-300-330z" fill="#D9CCFF" opacity=".55"/>
    <path d="M0 ${H}v-300c150 10 260 120 300 300z" fill="#D9CCFF" opacity=".5"/>
    <path d="M${W} ${H}v-380c-170 20-280 180-280 380z" fill="#D9CCFF" opacity=".45"/></svg>
  <div style="position:absolute;width:1700px;height:1100px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,255,255,.75),rgba(255,255,255,0) 70%);left:430px;top:330px"></div>
  ${twinkle(330, 330, 44)}${twinkle(2230, 300, 34, '#FFC861')}${twinkle(2380, 1180, 38)}${twinkle(170, 980, 30, '#FFC861')}${twinkle(560, 1250, 26)}

  <div style="position:absolute;left:60px;right:60px;top:56px;text-align:center">
    <div class="fit" style="font-size:128px;font-weight:900;line-height:1.1;letter-spacing:-3px;white-space:nowrap;display:inline-block">
      <span style="color:${INK}">${l1}</span>
      <span style="position:relative;display:inline-block"><span style="${BRAND_TEXT}">${l2}</span>
        <span style="position:absolute;left:12%;right:12%;bottom:-18px">${swoosh(400, 26, 9).replace('width="400"', 'width="100%"')}</span></span></div>
    <div style="font-size:48px;font-weight:600;color:#5A5873;margin-top:34px">${sub}</div>
  </div>

  <!-- podium -->
  <div style="position:absolute;left:${TX - 120}px;top:1236px;width:${TW + 240}px;height:250px;border-radius:50%;background:linear-gradient(180deg,#C4B2FF,#A992F7);box-shadow:0 30px 60px rgba(80,50,180,.25)"></div>
  <div style="position:absolute;left:${TX - 120}px;top:1196px;width:${TW + 240}px;height:230px;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#F7F3FF,#D9CCFF 75%)"></div>

  ${device(shot)}

  ${at(150, 470, 1.25, disc(left, 'left', 0))}
  ${at(2140, i % 2 ? 560 : 700, 1.25, card(right, 'left', 0, i % 2 ? -10 : 10))}
  ${booksSide === 'left' ? at(40, 1000, 1.25, books('left'), '', 320, 430) : at(2120, 1000, 1.25, books('right'), '', 320, 430)}
</div></body></html>`;

// shrink the headline until it fits the width
const FIT = () => {
  for (const el of document.querySelectorAll('.fit')) {
    let s = parseFloat(el.style.fontSize);
    while (el.scrollWidth > 2380 && s > 70) el.style.fontSize = `${(s -= 2)}px`;
  }
};

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const p = await browser.newPage({ viewport: { width: W, height: H } });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(OUT + f);
for (const [i, slide] of SLIDES.entries()) {
  await p.setContent(page(slide, i));
  await p.evaluate(FIT);
  await p.waitForTimeout(300);
  const name = `${String(i + 1).padStart(2, '0')}-${slide[0].slice(3)}`;
  await p.screenshot({ path: OUT + name });
  console.log(`  ✓ docs/store/${OUT_DIR}/${name}`);
}
await browser.close();
