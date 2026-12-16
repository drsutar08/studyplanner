// The Google Play feature graphic (1024 x 500) in the "showcase" style of scripts/make-store-showcase.mjs: the icon and
// name, a two-line headline (the second line in the brand colour with a swoosh), and two phones on a podium with
// floating icons. Uses the plain screens from scripts/store-screenshots.mjs (run that first).
//   node scripts/make-feature-graphic-showcase.mjs   -> docs/store/feature-graphic-showcase.png, copied to
//   docs/store/feature-graphic-1024x500.png (the Play listing's, uploaded by scripts/play-listing.mjs) and
//   public/img/feature-graphic.png (the landing pages' link preview)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { ROOT, FONT, INK, BG, BRAND_TEXT, img, swoosh, disc, card, twinkle, phone, at } from './store-showcase-parts.mjs';

const OUT = `${ROOT}docs/store/feature-graphic-showcase.png`;
const ICON = img('assets/splash-icon.png');

const html = `<html><body style="margin:0">
<div style="width:1024px;height:500px;overflow:hidden;position:relative;font-family:${FONT};background:${BG}">
  <svg width="1024" height="500" style="position:absolute;inset:0">
    <path d="M0 0h190C150 70 80 110 0 120z" fill="#DCD0FF" opacity=".7"/>
    <path d="M1024 0v150c-70-10-120-60-130-150z" fill="#D9CCFF" opacity=".55"/>
    <path d="M0 500v-110c60 0 120 40 150 110z" fill="#D9CCFF" opacity=".5"/></svg>
  <div style="position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.8),rgba(255,255,255,0) 70%);left:520px;top:-10px"></div>
  ${twinkle(500, 60, 22)}${twinkle(980, 200, 18, '#FFC861')}${twinkle(470, 420, 16, '#FFC861')}${twinkle(560, 300, 14)}

  <div style="position:absolute;left:56px;top:62px;width:540px">
    <div style="display:flex;align-items:center;gap:14px">
      <img src="${ICON}" style="width:62px;height:62px;filter:drop-shadow(0 8px 14px rgba(91,63,224,.30))">
      <span style="font-size:34px;font-weight:800;letter-spacing:-.5px;color:${INK}">ClassNest</span></div>
    <div style="margin-top:26px;font-size:62px;font-weight:900;line-height:1.02;letter-spacing:-1.8px;color:${INK}">Study Smarter,</div>
    <div style="font-size:62px;font-weight:900;line-height:1.1;letter-spacing:-1.8px;display:inline-block;${BRAND_TEXT}">Stress Less</div>
    <div style="width:200px;margin:2px 0 0 60px">${swoosh(200, 18, 7)}</div>
    <div style="font-size:22px;font-weight:600;color:#5A5873;margin-top:18px;line-height:1.4">Homework, exams, timetable and a focus timer,<br>all planned for you in one app.</div>
  </div>

  <!-- podium -->
  <div style="position:absolute;left:560px;top:432px;width:420px;height:92px;border-radius:50%;background:linear-gradient(180deg,#C4B2FF,#A992F7);box-shadow:0 16px 30px rgba(80,50,180,.25)"></div>
  <div style="position:absolute;left:560px;top:414px;width:420px;height:84px;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#F7F3FF,#D9CCFF 75%)"></div>

  <!-- phones: the focus timer behind, the dashboard in front -->
  ${at(800, 78, 0.29, phone('05-focus-timer.png'), 'transform:rotate(7deg);transform-origin:top left')}
  ${at(650, 34, 0.33, phone('01-plan-your-day.png'))}

  ${at(546, 96, 0.4, disc('check', 'left', 60))}
  ${at(870, 286, 0.36, card('timer', 'left', 0, 10))}
</div></body></html>`;

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const p = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await p.setContent(html);
await p.waitForTimeout(300);
await p.screenshot({ path: OUT });
await browser.close();
console.log('  ✓ docs/store/feature-graphic-showcase.png');
fs.copyFileSync(OUT, `${ROOT}docs/store/feature-graphic-1024x500.png`);
fs.mkdirSync(`${ROOT}public/img`, { recursive: true });
fs.copyFileSync(OUT, `${ROOT}public/img/feature-graphic.png`);
console.log('  ✓ docs/store/feature-graphic-1024x500.png and public/img/feature-graphic.png (= showcase)');
