// Shared flashcard decks: a deck travels inside its link (the same compact code as a timetable share, share.js), so
// nothing is stored on a server. Only the card text goes in: never the sender's review progress. Pure, tested in
// e2e/deckShare.test.mjs.
//   link: https://classnest-2hy.pages.dev/join#deck=<code>  (the website opens the app: studyplanner://deck?d=<code>)
import { shareCode, decodeShare } from './share';
import { newCard } from './flashcards';

export const DECK_VERSION = 1;
// short enough for a chat message and an Android link; a deck of a few hundred cards fits
export const MAX_DECK_CODE = 30000;

// { t: 'deck', v, n: name, f: from, c: [[front, back], ...] } from cards (in their order)
export const deckPayload = (cards, { name, from }) => ({
  t: 'deck',
  v: DECK_VERSION,
  n: String(name || '').slice(0, 60),
  f: String(from || '').slice(0, 60),
  c: cards.map((c) => [String(c.front).slice(0, 500), String(c.back).slice(0, 1000)]),
});

// The code for a deck, as many cards as fit (the first ones): { code, count, total }
export function deckCode(cards, meta) {
  let count = cards.length;
  let code = shareCode(deckPayload(cards, meta));
  // too long: cut down to the cards that fit (a binary search on how many)
  if (code.length > MAX_DECK_CODE) {
    let lo = 1;
    let hi = cards.length - 1;
    count = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const c = shareCode(deckPayload(cards.slice(0, mid), meta));
      if (c.length <= MAX_DECK_CODE) {
        count = mid;
        code = c;
        lo = mid + 1;
      } else hi = mid - 1;
    }
  }
  return { code, count, total: cards.length };
}

export const deckLink = (code, site) => `${site}/join#deck=${code}`;

// A pasted or opened link (or the code alone) -> { deck: { name, from, cards: [{ front, back }] } } or
// { error: 'notDeck' | 'newer' | 'empty' }
export function readDeck(text) {
  const raw = String(text || '').trim();
  const m = raw.match(/[#?&](?:deck|d)=([A-Za-z0-9_-]+)/);
  const code = m ? m[1] : /^Z[A-Za-z0-9_-]+$/.test(raw) ? raw : null;
  if (!code || code.length > MAX_DECK_CODE * 2) return { error: 'notDeck' };
  let p;
  try {
    p = JSON.parse(decodeShare(code));
  } catch {
    return { error: 'notDeck' };
  }
  if (!p || p.t !== 'deck' || !Array.isArray(p.c)) return { error: 'notDeck' };
  if (p.v > DECK_VERSION) return { error: 'newer' };
  const cards = p.c
    .filter((x) => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string' && x[0].trim() && x[1].trim())
    .map(([front, back]) => ({ front: front.trim().slice(0, 500), back: back.trim().slice(0, 1000) }));
  if (!cards.length) return { error: 'empty' };
  return { deck: { name: String(p.n || '').trim().slice(0, 60), from: String(p.f || '').trim().slice(0, 60), cards } };
}

// What adding a deck does: { subject: { id, name, isNew } | null, newSubject (for IMPORT_RECORDS) | null, cards (new
// cards to ADD_CARDS), skipped (already there) }. The deck goes in the subject of the same name (case ignored), or a
// new one; cards with the same front and back already in that subject are skipped.
export function deckPlan(deck, { subjects = [], cards: mine = [] }, { batch, color, today }) {
  const name = deck.name;
  const found = name ? subjects.find((s) => s.name.trim().toLowerCase() === name.toLowerCase()) : null;
  const newSubject = name && !found ? { id: `${batch}-s`, name, color } : null;
  const subjectId = found ? found.id : newSubject ? newSubject.id : null;
  const key = (c) => `${c.front.trim().toLowerCase()}\n${c.back.trim().toLowerCase()}`;
  const have = new Set(mine.filter((c) => (c.subjectId || null) === subjectId).map(key));
  const fresh = [];
  for (const c of deck.cards) {
    if (have.has(key(c))) continue;
    have.add(key(c));
    fresh.push(newCard({ id: `${batch}-${fresh.length + 1}`, subjectId, front: c.front, back: c.back, today }));
  }
  return {
    subject: found ? { id: found.id, name: found.name, isNew: false } : newSubject ? { id: newSubject.id, name, isNew: true } : null,
    newSubject,
    cards: fresh,
    skipped: deck.cards.length - fresh.length,
  };
}
