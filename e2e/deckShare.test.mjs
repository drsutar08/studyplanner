// Unit tests for shared flashcard decks (deckShare.js). Pure logic: `npm run test:decks`
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'decks-'));
const src = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const pako = new URL('../node_modules/pako/dist/pako.mjs', import.meta.url).href;
fs.writeFileSync(path.join(tmp, 'classes.mjs'), src('classes.js'));
fs.writeFileSync(
  path.join(tmp, 'dates.mjs'),
  `const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const key = (d) => \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, '0')}-\${String(d.getDate()).padStart(2, '0')}\`;
export const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };`
);
fs.writeFileSync(path.join(tmp, 'share.mjs'), src('share.js').replace("'./classes'", "'./classes.mjs'").replace("from 'pako'", `from '${pako}'`));
fs.writeFileSync(path.join(tmp, 'flashcards.mjs'), src('flashcards.js').replace("'./dates'", "'./dates.mjs'"));
fs.writeFileSync(path.join(tmp, 'deckShare.mjs'), src('deckShare.js').replace("'./share'", "'./share.mjs'").replace("'./flashcards'", "'./flashcards.mjs'"));
const { deckCode, deckLink, readDeck, deckPlan, MAX_DECK_CODE } = await import(pathToFileURL(path.join(tmp, 'deckShare.mjs')).href);
const { shareCode } = await import(pathToFileURL(path.join(tmp, 'share.mjs')).href);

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
const today = '2026-12-16';
const cards = [
  { id: 'a', subjectId: 's1', front: 'Mitochondria', back: 'The powerhouse of the cell', reps: 5, ease: 2.8, due: '2027-01-01' },
  { id: 'b', subjectId: 's1', front: 'Osmosis', back: 'Water moving across a membrane', reps: 0 },
  { id: 'c', subjectId: 's1', front: 'प्रकाश संश्लेषण', back: 'Photosynthesis ✓', reps: 1 },
];
const SITE = 'https://classnest-2hy.pages.dev';

test('a deck goes round a link: name, sender and card text, never review progress', () => {
  const { code, count, total } = deckCode(cards, { name: 'Biology', from: 'Asha' });
  assert.equal(count, 3);
  assert.equal(total, 3);
  const link = deckLink(code, SITE);
  assert.ok(link.startsWith(`${SITE}/join#deck=Z`));
  const { deck } = readDeck(link);
  assert.equal(deck.name, 'Biology');
  assert.equal(deck.from, 'Asha');
  assert.deepEqual(deck.cards[2], { front: 'प्रकाश संश्लेषण', back: 'Photosynthesis ✓' });
  assert.ok(!/ease|reps|due/.test(JSON.stringify(deck)));
});
test('the app link from the website reads the same', () => {
  const { code } = deckCode(cards, { name: 'Biology' });
  assert.equal(readDeck(`studyplanner://deck?d=${code}`).deck.cards.length, 3);
  assert.equal(readDeck(code).deck.cards.length, 3);
});
test('a very big deck shares the first cards that fit', () => {
  const many = Array.from({ length: 2000 }, (_, i) => ({ front: `Question ${i} ${'x'.repeat(40 + (i % 13))}`, back: `Answer ${i} ${Math.sin(i).toString(36)}` }));
  const r = deckCode(many, { name: 'Huge' });
  assert.ok(r.count > 10 && r.count < 2000, `count ${r.count}`);
  assert.ok(r.code.length <= MAX_DECK_CODE);
  assert.equal(readDeck(r.code).deck.cards.length, r.count);
});
test('not a deck: a timetable share, rubbish, or an empty deck', () => {
  assert.equal(readDeck(`${SITE}/join#deck=${shareCode({ id: 'x', v: 1, classes: [] })}`).error, 'notDeck');
  assert.equal(readDeck('hello').error, 'notDeck');
  assert.equal(readDeck(shareCode({ t: 'deck', v: 1, n: 'X', c: [['', 'b']] })).error, 'empty');
  assert.equal(readDeck(shareCode({ t: 'deck', v: 99, n: 'X', c: [['a', 'b']] })).error, 'newer');
});
test('adding a deck: into the subject of the same name, skipping cards already there', () => {
  const { deck } = readDeck(deckCode(cards, { name: 'biology' }).code);
  const mine = { subjects: [{ id: 's9', name: 'Biology', color: '#000' }], cards: [{ id: 'm', subjectId: 's9', front: 'osmosis ', back: 'Water moving across a membrane' }] };
  const p = deckPlan(deck, mine, { batch: 'deck-1', color: '#123456', today });
  assert.deepEqual(p.subject, { id: 's9', name: 'Biology', isNew: false });
  assert.equal(p.newSubject, null);
  assert.equal(p.cards.length, 2);
  assert.equal(p.skipped, 1);
  assert.equal(p.cards[0].subjectId, 's9');
  assert.equal(p.cards[0].reps, 0);
  assert.equal(p.cards[0].due, today);
});
test('adding a deck with a new name makes the subject', () => {
  const { deck } = readDeck(deckCode(cards, { name: 'Chemistry' }).code);
  const p = deckPlan(deck, { subjects: [], cards: [] }, { batch: 'deck-2', color: '#123456', today });
  assert.deepEqual(p.newSubject, { id: 'deck-2-s', name: 'Chemistry', color: '#123456' });
  assert.ok(p.cards.every((c) => c.subjectId === 'deck-2-s' && c.id.startsWith('deck-2-')));
});
test('a deck without a name goes in with no subject', () => {
  const { deck } = readDeck(deckCode(cards, { name: '' }).code);
  const p = deckPlan(deck, { subjects: [], cards: [] }, { batch: 'deck-3', color: '#123456', today });
  assert.equal(p.subject, null);
  assert.ok(p.cards.every((c) => c.subjectId === null));
});

console.log(`\n${pass} passed`);
