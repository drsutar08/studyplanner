// The Google Play store listing, through the Google Play Developer API (a service account key with access to the app
// in Play Console, the same one eas submit uses).
//   PLAY_KEY=<path to key.json> node scripts/play-listing.mjs                 show the listing as it is now
//   PLAY_KEY=<path to key.json> node scripts/play-listing.mjs --apply         update it (text, icon, feature graphic,
//                                                                               phone and tablet screenshots) and publish the edit
// Text: docs/store/listing.json (title, shortDescription, website) and docs/play-store-description.txt (the full description).
// Images: docs/store/playstore-icon-512.png, docs/store/feature-graphic-1024x500.png, docs/store/listing/*.png (from scripts/make-store-showcase.mjs),
//         docs/store/listing-tablet/*.png (from scripts/make-store-showcase-tablet.mjs, for the 7- and 10-inch tablet slots).
// Not here: the Chromebook screenshots (docs/store/listing-chromebook/). The API has no Chromebook slot, so upload
// them by hand on the main store listing in Play Console (the Chromebook section under the graphics).
import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PACKAGE = 'com.studyly.studyplanner.app';
const KEY = JSON.parse(fs.readFileSync(process.env.PLAY_KEY, 'utf8'));
const APPLY = process.argv.includes('--apply');
const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}`;
const UPLOAD = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PACKAGE}`;

// an access token from the service account (a signed JWT, exchanged at Google's token endpoint)
async function token() {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: KEY.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: KEY.token_uri, iat: now, exp: now + 3600 })}`;
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(KEY.private_key, 'base64url');
  const r = await fetch(KEY.token_uri, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }) });
  const j = await r.json();
  if (!j.access_token) throw new Error(`token: ${JSON.stringify(j)}`);
  return j.access_token;
}
const AUTH = { Authorization: `Bearer ${await token()}` };
async function call(method, url, body, type = 'application/json') {
  const r = await fetch(url, { method, headers: { ...AUTH, ...(body ? { 'Content-Type': type } : {}) }, body: body && type === 'application/json' ? JSON.stringify(body) : body });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${url.replace(API, '').replace(UPLOAD, '')}: ${r.status} ${text}`);
  return text ? JSON.parse(text) : {};
}

const edit = await call('POST', `${API}/edits`, {});
const E = `${API}/edits/${edit.id}`;
const EU = `${UPLOAD}/edits/${edit.id}`;
const details = await call('GET', `${E}/details`);
const { listings = [] } = await call('GET', `${E}/listings`);
const lang = details.defaultLanguage;
console.log(`Website: ${details.contactWebsite || '(none)'}`);
console.log(`Default language: ${lang}; listings: ${listings.map((l) => l.language).join(', ')}`);
for (const l of listings) {
  console.log(`\n[${l.language}] title: ${l.title}\n  short: ${l.shortDescription}\n  full: ${(l.fullDescription || '').slice(0, 120).replace(/\n/g, ' ')}…`);
  for (const t of ['icon', 'featureGraphic', 'phoneScreenshots', 'sevenInchScreenshots', 'tenInchScreenshots']) {
    const { images = [] } = await call('GET', `${E}/listings/${l.language}/${t}`);
    console.log(`  ${t}: ${images.length}`);
  }
}
// where the app is released: production is public; internal, closed (alpha) and open (beta) testing are not
const { tracks = [] } = await call('GET', `${E}/tracks`);
console.log('\nTracks:');
for (const t of tracks) {
  const rel = (t.releases || []).map((r) => `${r.name || r.versionCodes?.join(',') || '?'} ${r.status}${r.userFraction ? ` ${Math.round(r.userFraction * 100)}%` : ''}`);
  console.log(`  ${t.track}: ${rel.length ? rel.join('; ') : '(no release)'}`);
}

if (!APPLY) {
  await call('DELETE', E); // only looked
  console.log('\n(shown only; nothing changed)');
} else {
  const text = JSON.parse(fs.readFileSync(`${ROOT}docs/store/listing.json`, 'utf8'));
  const fullDescription = fs.readFileSync(`${ROOT}docs/play-store-description.txt`, 'utf8').trim();
  if (text.title.length > 30 || text.shortDescription.length > 80 || fullDescription.length > 4000) throw new Error('text too long for Play');
  await call('PUT', `${E}/listings/${lang}`, { language: lang, title: text.title, shortDescription: text.shortDescription, fullDescription });
  console.log(`\nText updated for ${lang}`);
  // the developer website: AdMob reads app-ads.txt from its root
  if (text.website && text.website !== details.contactWebsite) {
    await call('PATCH', `${E}/details`, { contactWebsite: text.website });
    console.log(`Website set to ${text.website}`);
  }
  const png = (f) => fs.readFileSync(ROOT + f);
  const put = async (type, files) => {
    await call('DELETE', `${E}/listings/${lang}/${type}`);
    for (const f of files) await call('POST', `${EU}/listings/${lang}/${type}?uploadType=media`, png(f), 'image/png');
    console.log(`  ${type}: ${files.length} uploaded`);
  };
  await put('icon', ['docs/store/playstore-icon-512.png']);
  await put('featureGraphic', ['docs/store/feature-graphic-1024x500.png']);
  const SHOTS = 'docs/store/listing';
  await put('phoneScreenshots', fs.readdirSync(ROOT + SHOTS).filter((f) => f.endsWith('.png')).sort().map((f) => `${SHOTS}/${f}`));
  // one tablet set (2560 x 1440) for both tablet slots
  const TABLET = 'docs/store/listing-tablet';
  const tabletShots = fs.readdirSync(ROOT + TABLET).filter((f) => f.endsWith('.png')).sort().map((f) => `${TABLET}/${f}`);
  await put('sevenInchScreenshots', tabletShots);
  await put('tenInchScreenshots', tabletShots);
  const done = await call('POST', `${E}:commit`);
  console.log(`\nPublished (edit ${done.id}). Google reviews listing changes before they show.`);
}
