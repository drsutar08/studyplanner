// Draws every app icon from one design, "Book in a Nest": an open book resting in a nest, with a gold star.
// Writes the app icon, the Android adaptive layers (foreground, background, monochrome), the splash image, the
// favicon and the web app icons, plus the Development app's versions (with the orange DEV mark).
//   node scripts/make-icons.mjs
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const C = { from: '#5B6CF0', to: '#7B5CF6', gold1: '#FFC861', gold2: '#F29A2E', weave: '#C9731C', page: '#FFFFFF', page2: '#E4E7FF', dev: '#E8590C' };

const defs = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.from}"/><stop offset="1" stop-color="${C.to}"/></linearGradient>
  <linearGradient id="nest" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.gold1}"/><stop offset="1" stop-color="${C.gold2}"/></linearGradient>
</defs>`;
// the design on a 1024 grid: it spans x 222-802, y 205-800, so its middle is (512, 502)
const NEST = 'M222 575 Q512 625 802 575 Q775 800 512 800 Q249 800 222 575Z';
const WEAVE = ['M262 640 Q512 685 762 640', 'M300 712 Q512 748 724 712', 'M330 600 L400 770', 'M470 615 L430 795', 'M560 615 L610 795', 'M700 600 L640 775'];
const LEFT = 'M505 360 Q400 300 270 325 L270 600 Q400 580 505 635Z';
const RIGHT = 'M519 360 Q624 300 754 325 L754 600 Q624 580 519 635Z';
const STAR = 'M512 205 l22 48 52 6 -38 36 10 52 -46 -26 -46 26 10 -52 -38 -36 52 -6z';
const glyph = `<path d="${LEFT}" fill="${C.page}"/><path d="${RIGHT}" fill="${C.page2}"/><path d="${STAR}" fill="${C.gold1}"/>
  <path d="${NEST}" fill="url(#nest)"/>
  <g fill="none" stroke="${C.weave}" stroke-width="16" stroke-linecap="round" opacity=".75">${WEAVE.map((d) => `<path d="${d}"/>`).join('')}</g>`;
// one colour only (Android's themed icons): the same shapes, with the weave and the edges cut out
const mono = `<mask id="m"><path d="${LEFT}" fill="#fff"/><path d="${RIGHT}" fill="#fff"/><path d="${STAR}" fill="#fff"/>
  <path d="${NEST}" fill="#fff" stroke="#000" stroke-width="24"/><path d="M512 355 L512 640" stroke="#000" stroke-width="14"/>
  <g fill="none" stroke="#000" stroke-width="20" stroke-linecap="round">${WEAVE.map((d) => `<path d="${d}"/>`).join('')}</g></mask>
  <rect width="1024" height="1024" fill="#fff" mask="url(#m)"/>`;
// the design scaled by s with its middle at (cx, cy) on a canvas
const place = (s, cx, cy, inner = glyph) => `<g transform="translate(${cx - 512 * s} ${cy - 502 * s}) scale(${s})">${inner}</g>`;
const svg = (size, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${defs}${body}</svg>`;
const bg = (size, r = 0) => `<rect width="${size}" height="${size}" rx="${r}" fill="url(#bg)"/>`;
const devBand = (size) => `<rect y="${size * 0.74}" width="${size}" height="${size * 0.16}" fill="${C.dev}"/>
  <text x="${size / 2}" y="${size * 0.855}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${size * 0.105}" fill="#fff">DEV</text>`;
const devPill = `<rect x="164" y="318" width="184" height="46" rx="23" fill="${C.dev}"/>
  <text x="256" y="352" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="33" fill="#fff">DEV</text>`;

const FILES = [
  // the app icon: square (the stores and launchers round the corners themselves)
  ['assets/icon.png', svg(1024, bg(1024) + place(1, 512, 512))],
  ['assets/icon-dev.png', svg(1024, bg(1024) + place(0.82, 512, 400) + devBand(1024))],
  // Android adaptive icon: the design inside the middle 66% that every launcher mask keeps
  ['assets/android-icon-foreground.png', svg(512, place(0.36, 256, 256))],
  ['assets/android-icon-foreground-dev.png', svg(512, place(0.3, 256, 222) + devPill)],
  ['assets/android-icon-background.png', svg(512, bg(512))],
  ['assets/android-icon-monochrome.png', svg(432, place(0.3, 216, 216, mono))],
  // the design alone, on a clear background: the logo inside the app (side menu, sign-in, splash)
  ['assets/logo-mark.png', svg(256, place(0.42, 128, 128))],
  // the splash screen and the web: rounded
  ['assets/splash-icon.png', svg(1024, bg(1024, 225) + place(1, 512, 512))],
  ['assets/favicon.png', svg(48, bg(48, 11) + place(0.058, 24, 24))],
  ['public/icon-192.png', svg(192, bg(192, 42) + place(0.1875, 96, 96))],
  ['public/icon-512.png', svg(512, bg(512, 112) + place(0.5, 256, 256))],
  ['public/icon-maskable-512.png', svg(512, bg(512) + place(0.45, 256, 256))],
  ['public/apple-touch-icon.png', svg(180, bg(180) + place(0.176, 90, 90))],
  // the Play Store listing's icon: square, Google Play rounds it
  ['docs/store/playstore-icon-512.png', svg(512, bg(512) + place(0.5, 256, 256))],
];

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const page = await browser.newPage();
for (const [file, s] of FILES) {
  const size = Number(s.match(/width="(\d+)"/)[1]);
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
  await page.screenshot({ path: ROOT + file, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  console.log(`  ✓ ${file}  ${size}×${size}`);
}
await browser.close();
