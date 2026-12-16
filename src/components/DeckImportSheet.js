// A shared flashcard deck opened from a link (deckShare.js): what it holds, where it will go, and Add.
// openDeckImport(urlOrCode) from anywhere; <DeckImportHost /> is rendered once, in App.js.
import React, { useState, useSyncExternalStore } from 'react';
import { Modal, View, Text, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, subjectPalette, themedStyles } from '../theme';
import { t } from '../i18n';
import { dateKey } from '../dates';
import { useStore } from '../store';
import { useToast } from '../toast';
import { usePlan } from '../cloud/plan';
import { roomFor } from '../plans';
import { openPremium } from './PremiumSheet';
import { readDeck, deckPlan } from '../deckShare';

let state = { text: null };
const listeners = new Set();
const setState = (s) => {
  state = s;
  listeners.forEach((f) => f());
};
const subscribe = (f) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
export const openDeckImport = (text) => setState({ text });

const PREVIEW = 3;

export function DeckImportHost() {
  const { text } = useSyncExternalStore(subscribe, () => state, () => state);
  if (!text) return null;
  return <DeckImport text={text} onClose={() => setState({ text: null })} />;
}

function DeckImport({ text, onClose }) {
  const { state: store, dispatch } = useStore();
  const { show } = useToast();
  const plan = usePlan();
  // worked out once, when the link opens (ids and the colour of a new subject stay the same while it's open)
  const [read] = useState(() => readDeck(text));
  const [batch] = useState(() => `deck-${Date.now().toString(36)}`);
  const color = subjectPalette[(store.subjects || []).length % subjectPalette.length];
  const deck = read.deck;
  const p = deck ? deckPlan(deck, store, { batch, color, today: dateKey() }) : null;

  const add = () => {
    if (!p || !p.cards.length) return;
    // the Free plan's flashcard limit (the server refuses more as well)
    if (p.cards.length > roomFor(plan, 'cards', (store.cards || []).length)) {
      show({ tone: 'error', message: t('premium.limits.cards', { count: plan.limits.cards }), actionLabel: t('premium.see'), onAction: () => openPremium('cards') });
      return;
    }
    if (p.newSubject) dispatch({ type: 'IMPORT_RECORDS', batch, subjects: [p.newSubject] });
    dispatch({ type: 'ADD_CARDS', cards: p.cards });
    onClose();
    show({ tone: 'success', message: t('deckShare.added', { count: p.cards.length, name: p.subject ? p.subject.name : t('cards.noSubject') }) });
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={{ flex: 1, alignSelf: 'stretch' }} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.grab} />
          <View style={styles.head}>
            <View style={styles.headIcon}>
              <Ionicons name="albums" size={20} color={colors.onAccent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heading} numberOfLines={1}>{deck ? deck.name || t('deckShare.untitled') : t('deckShare.title')}</Text>
              <Text style={styles.headSub} numberOfLines={1}>
                {deck ? [t('cards.cardsCount', { count: deck.cards.length }), deck.from ? t('deckShare.from', { name: deck.from }) : null].filter(Boolean).join(' · ') : t('deckShare.sub')}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={styles.close} accessibilityRole="button" accessibilityLabel={t('common.closeSheet')}>
              <Ionicons name="close" size={20} color={colors.muted} />
            </Pressable>
          </View>

          {!deck ? (
            <View style={styles.problem}>
              <Ionicons name="alert-circle" size={20} color={colors.danger} />
              <Text style={styles.problemText}>{t(`deckShare.errors.${read.error}`)}</Text>
            </View>
          ) : (
            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              {deck.cards.slice(0, PREVIEW).map((c, i) => (
                <View key={i} style={styles.card}>
                  <Text style={styles.front} numberOfLines={2}>{c.front}</Text>
                  <Text style={styles.back} numberOfLines={2}>{c.back}</Text>
                </View>
              ))}
              {deck.cards.length > PREVIEW ? <Text style={styles.more}>{t('deckShare.more', { count: deck.cards.length - PREVIEW })}</Text> : null}
              <View style={styles.where}>
                <Ionicons name="folder-open-outline" size={16} color={colors.accent} />
                <Text style={styles.whereText}>
                  {!p.subject ? t('deckShare.intoNoSubject') : p.subject.isNew ? t('deckShare.intoNew', { name: p.subject.name }) : t('deckShare.intoExisting', { name: p.subject.name })}
                </Text>
              </View>
              {p.skipped ? <Text style={styles.skipped}>{t('deckShare.skipped', { count: p.skipped })}</Text> : null}
            </ScrollView>
          )}

          <Pressable onPress={deck && p.cards.length ? add : onClose} style={styles.go} accessibilityRole="button">
            <Ionicons name={deck && p.cards.length ? 'add-circle' : 'close'} size={18} color={colors.onAccent} />
            <Text style={styles.goText}>{deck ? (p.cards.length ? t('cards.addCount', { count: p.cards.length }) : t('deckShare.haveAll')) : t('common.close')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = themedStyles(() => ({
  backdrop: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: colors.scrim },
  sheet: { width: '100%', maxWidth: 600, backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 10, paddingBottom: 28 },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  headIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#7A5CFA', alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 20, fontWeight: '800', color: colors.ink, letterSpacing: -0.3 },
  headSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  close: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  card: { padding: 14, borderRadius: 16, backgroundColor: colors.bg, marginBottom: 8 },
  front: { fontSize: 15, fontWeight: '700', color: colors.ink },
  back: { fontSize: 13, color: colors.muted, marginTop: 4 },
  more: { fontSize: 13, color: colors.muted, marginBottom: 8, marginLeft: 4 },
  where: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, backgroundColor: colors.accentSoft, marginTop: 6 },
  whereText: { flex: 1, fontSize: 13, color: colors.ink, fontWeight: '600' },
  skipped: { fontSize: 12, color: colors.muted, marginTop: 8, marginLeft: 4 },
  problem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, backgroundColor: colors.dangerSoft },
  problemText: { flex: 1, fontSize: 14, color: colors.ink },
  go: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 16, paddingVertical: 15, borderRadius: 16, backgroundColor: colors.accentFill },
  goText: { color: colors.onAccent, fontWeight: '800', fontSize: 16 },
}));
