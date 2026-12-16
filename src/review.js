// The store's own "Rate this app" prompt (expo-store-review), asked for at a happy moment: a badge just earned,
// a flashcard review finished. Google and Apple decide whether it really shows (they limit how often), so this
// only asks when it is worth it: the app in use for 3 days or more, at most once every 120 days, 3 times in all.
// Never from a button, never during a session, never in the same moment as a full-screen ad. Phones only.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

let StoreReview = null;
if (Platform.OS !== 'web') {
  try {
    StoreReview = require('expo-store-review');
  } catch {
    StoreReview = null; // a build without the module
  }
}

const KEY = 'studyplanner:review';
const DAY = 24 * 60 * 60 * 1000;
export const REVIEW_RULES = { minDays: 3, gapDays: 120, maxAsks: 3 };

// { firstSeen, lastAsked, asks } + now -> whether to ask now (pure, for tests)
export const shouldAsk = (rec, now, rules = REVIEW_RULES) =>
  !!rec &&
  now - rec.firstSeen >= rules.minDays * DAY &&
  (rec.asks || 0) < rules.maxAsks &&
  (!rec.lastAsked || now - rec.lastAsked >= rules.gapDays * DAY);

const read = async () => {
  try {
    const rec = JSON.parse((await AsyncStorage.getItem(KEY)) || 'null');
    if (rec && typeof rec.firstSeen === 'number') return rec;
  } catch {
    // unreadable: start again
  }
  const rec = { firstSeen: Date.now(), lastAsked: 0, asks: 0 };
  await AsyncStorage.setItem(KEY, JSON.stringify(rec)).catch(() => {});
  return rec;
};

// on start: remembers when the app was first used (the 3 days count from then)
export const noteAppOpened = () => {
  if (StoreReview) read();
};

let asking = false;
export async function askForReview() {
  if (!StoreReview || asking) return false;
  asking = true;
  try {
    const rec = await read();
    const now = Date.now();
    if (!shouldAsk(rec, now) || !(await StoreReview.isAvailableAsync())) return false;
    await AsyncStorage.setItem(KEY, JSON.stringify({ ...rec, lastAsked: now, asks: (rec.asks || 0) + 1 }));
    await StoreReview.requestReview();
    return true;
  } catch {
    return false;
  } finally {
    asking = false;
  }
}
