// Unit tests for the rating prompt's rules (review.js) and the invite links (site.js), and that the app reads
// the links the website hands it back. Pure logic: `npm run test:growth`
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'growth-'));
const src = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const load = async (name, text) => {
  fs.writeFileSync(path.join(tmp, name), text);
  return import(pathToFileURL(path.join(tmp, name)).href);
};
// review.js without its phone-only imports (only the pure rule is tested)
const review = await load(
  'review.mjs',
  src('review.js')
    .replace(/^import .*$/gm, '')
    .replace("if (Platform.OS !== 'web') {", 'if (false) {')
    .replace(/\bAsyncStorage\b/g, 'globalThis.__noStorage')
);
const site = await load('site.mjs', src('site.js'));
const { linkTarget } = await load('appLinks.mjs', src('appLinks.js'));
// readGroupLink from liveGroups.js (the rest of that file needs the cloud)
const readGroupLink = new Function(`return ${src('cloud/liveGroups.js').match(/export const readGroupLink = (\(text\) => \{[\s\S]*?\n\});/)[1]}`)();

let pass = 0;
const test = (name, fn) => {
  try {
    fn();
    pass += 1;
    console.log('  PASS', name);
  } catch (e) {
    console.log('  FAIL', name, '\n      ', e.message);
    process.exitCode = 1;
  }
};
const DAY = 24 * 60 * 60 * 1000;
const t0 = Date.UTC(2026, 11, 1);

test('no rating prompt before 3 days of use', () => {
  assert.equal(review.shouldAsk({ firstSeen: t0, lastAsked: 0, asks: 0 }, t0 + 2 * DAY), false);
  assert.equal(review.shouldAsk({ firstSeen: t0, lastAsked: 0, asks: 0 }, t0 + 3 * DAY), true);
});
test('at most once every 120 days', () => {
  const rec = { firstSeen: t0, lastAsked: t0 + 10 * DAY, asks: 1 };
  assert.equal(review.shouldAsk(rec, t0 + 100 * DAY), false);
  assert.equal(review.shouldAsk(rec, t0 + 130 * DAY), true);
});
test('never more than 3 times', () => {
  assert.equal(review.shouldAsk({ firstSeen: t0, lastAsked: t0, asks: 3 }, t0 + 1000 * DAY), false);
});
test('nothing recorded yet: no prompt', () => {
  assert.equal(review.shouldAsk(null, t0), false);
});

const group = { id: '0f8e6a52-3c1d-4b7e-9a10-5d2c7e8f9b31', join_code: '9f1c2b3a4d5e6f70' };
test('a group invite goes to the website’s join page', () => {
  assert.equal(site.groupInviteUrl(group), `https://classnest-2hy.pages.dev/join#g=${group.id}.${group.join_code}`);
});
test('the app reads a group invite link, and the app link the join page opens', () => {
  const want = { id: group.id, code: group.join_code };
  assert.deepEqual(readGroupLink(site.groupInviteUrl(group)), want);
  assert.deepEqual(readGroupLink(`studyplanner://share?g=${group.id}.${group.join_code}`), want);
});
test('a classroom invite carries the code, cleaned', () => {
  assert.equal(site.classroomInviteUrl('k7qm-2xhd'), 'https://classnest-2hy.pages.dev/join#c=K7QM2XHD');
});
test('the join page reads the same links', () => {
  const page = fs.readFileSync(new URL('../public/join.html', import.meta.url), 'utf8');
  const g = page.match(/var g = hash\.match\((\/.*\/i?)\);/)[1];
  const c = page.match(/var c = hash\.match\((\/.*\/)\);/)[1];
  const re = (lit) => new Function(`return ${lit}`)();
  const hashOf = (u) => u.split('#')[1];
  assert.equal(hashOf(site.groupInviteUrl(group)).match(re(g))[1], `${group.id}.${group.join_code}`);
  assert.equal(hashOf(site.classroomInviteUrl('K7QM2XHD')).match(re(c))[1], 'K7QM2XHD');
});

const L = { scheme: 'studyplanner', site: 'https://classnest-2hy.pages.dev' };
test('opened links: the app’s own', () => {
  assert.deepEqual(linkTarget('studyplanner://share?g=abc.def', L), { kind: 'join', url: 'studyplanner://share?g=abc.def' });
  assert.deepEqual(linkTarget('studyplanner://classroom?c=K7QM2XHD', L), { kind: 'classroom', code: 'K7QM2XHD' });
  assert.deepEqual(linkTarget('studyplanner://deck?d=Zabc', L), { kind: 'deck', url: 'studyplanner://deck?d=Zabc' });
  assert.equal(linkTarget('studyplanner://shortcut/focus', L), null);
  assert.equal(linkTarget('', L), null);
});
test('opened links: the website’s invite page, opened in the app (App Links)', () => {
  const g = `${L.site}/join#g=${group.id}.${group.join_code}`;
  assert.deepEqual(linkTarget(g, L), { kind: 'join', url: g });
  assert.deepEqual(linkTarget(`${L.site}/join#c=K7QM2XHD`, L), { kind: 'classroom', code: 'K7QM2XHD' });
  assert.equal(linkTarget(`${L.site}/join#deck=Zabc`, L).kind, 'deck');
  assert.equal(linkTarget(`${L.site}/join`, L), null);
  assert.equal(linkTarget(`${L.site}/teachers#how`, L), null);
});
test('opened links: the web app’s own hash links', () => {
  assert.equal(linkTarget('http://localhost:8081/#group=abc.def', L).kind, 'join');
  assert.equal(linkTarget('http://localhost:8081/#share=Zabc', L).kind, 'join');
  assert.equal(linkTarget('http://localhost:8081/#deck=Zabc', L).kind, 'deck');
  // a classroom code only counts on the invite page
  assert.equal(linkTarget('http://localhost:8081/#c=K7QM2XHD', L), null);
});
test('the website names the app for App Links', () => {
  const links = JSON.parse(fs.readFileSync(new URL('../public/.well-known/assetlinks.json', import.meta.url), 'utf8'));
  assert.equal(links[0].target.package_name, 'com.studyly.studyplanner.app');
  assert.match(links[0].target.sha256_cert_fingerprints[0], /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  const app = JSON.parse(fs.readFileSync(new URL('../app.json', import.meta.url), 'utf8'));
  const f = app.expo.android.intentFilters[0];
  assert.equal(f.autoVerify, true);
  assert.deepEqual(f.data[0], { scheme: 'https', host: 'classnest-2hy.pages.dev', pathPrefix: '/join' });
});

console.log(`\n${pass} passed`);
