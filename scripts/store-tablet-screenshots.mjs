// Google Play tablet and Chromebook screens, the app on the showcase demo account, in English and Light. At these
// widths the app shows its sidebar and two columns (src/layout.js).
//   tablet:     2560 x 1600 (a 10-inch tablet in landscape, 1280 x 800 at 2x)
//   Chromebook: 2880 x 1620 (a 16:9 laptop screen, 1440 x 810 at 2x, no touch)
// Needs the web app running (npx expo start --web --port 8081) and the demo accounts (scripts/seed-demo.mjs).
//   node scripts/store-tablet-screenshots.mjs              -> docs/store/screenshots-tablet/
//   node scripts/store-tablet-screenshots.mjs --chromebook -> docs/store/screenshots-chromebook/
// (then scripts/make-store-showcase-tablet.mjs, with --chromebook for the second)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const CHROMEBOOK = process.argv.includes('--chromebook');
const DEVICE = CHROMEBOOK
  ? {
      dir: 'screenshots-chromebook',
      viewport: { width: 1440, height: 810 },
      hasTouch: false,
      userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 15917.71.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    }
  : {
      dir: 'screenshots-tablet',
      viewport: { width: 1280, height: 800 },
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    };
const APP = process.env.APP_URL || 'http://localhost:8081/';
const OUT = new URL(`../docs/store/${DEVICE.dir}/`, import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const file = (f) => fileURLToPath(new URL(f, OUT));

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge', headless: true });
const ctx = await browser.newContext({
  viewport: DEVICE.viewport,
  deviceScaleFactor: 2,
  hasTouch: DEVICE.hasTouch,
  colorScheme: 'light',
  userAgent: DEVICE.userAgent,
});
const page = await ctx.newPage();
await page.goto(APP, { waitUntil: 'load', timeout: 120000 });
try {
  await page.getByText('Skip', { exact: true }).first().click({ timeout: 60000 });
} catch {
  /* no intro */
}
await page.getByPlaceholder('you@example.com').first().fill('demo.showcase@example.com');
await page.getByPlaceholder('Your password').first().fill('DemoPass123!');
await page.getByText('Sign in', { exact: true }).last().click();
await page.getByText('QUOTE OF THE DAY').first().waitFor({ timeout: 60000 });
await page.waitForTimeout(2500);

// the sidebar's links: "Dashboard 6, 6 alerts", "Calendar page", "Focus Timer page", "Flashcards page", "Progress page"
const go = async (label) => {
  await page.locator(`[aria-label^="${label}"]`).first().click();
  await page.waitForTimeout(900);
};
const closeSheets = async () => {
  for (let i = 0; i < 3; i++) {
    const c = page.locator('[aria-label="Close sheet"]');
    if (!(await c.count())) break;
    await c.last().click().catch(() => {});
    await page.waitForTimeout(400);
  }
};
let ok = 0;
const shot = async (f, title, steps) => {
  try {
    if (steps) await steps();
    await page.waitForTimeout(900);
    await page.screenshot({ path: file(f) });
    ok++;
    console.log(`  ✓ ${f}  ${title}`);
  } catch (e) {
    console.log(`  ✗ ${f}  ${title}: ${String(e.message).split('\n')[0]}`);
  }
};

await shot('01-plan-your-day.png', 'Dashboard');
await shot('02-smart-plan.png', 'Smart plan', () => page.getByText('Smart plan for today').first().scrollIntoViewIfNeeded());
await go('Calendar page');
await shot('03-calendar.png', 'Calendar', () => page.getByText('Month', { exact: true }).first().click());
await shot('04-exam-prep.png', 'Exam prep plan', async () => {
  await page.getByText('Upcoming exams', { exact: true }).first().click(); // a tab beside the month on a tablet
  await page.waitForTimeout(600);
  await page.locator('[aria-label^="Make a prep plan for"]').first().click();
  await page.locator('[aria-label="Topics (optional)"]').last().fill('Limits, Derivatives, Integrals');
});
await closeSheets();
await go('Focus Timer page');
await shot('05-focus-timer.png', 'Focus timer');
await go('Flashcards page');
await shot('06-flashcards.png', 'Flashcards');
await go('Progress page');
await shot('08-progress.png', 'Progress');
await shot('09-grades.png', 'Grades', () => page.getByText('Grades', { exact: true }).first().scrollIntoViewIfNeeded());
await browser.close();
console.log(`${ok} screenshots in docs/store/${DEVICE.dir}/`);
