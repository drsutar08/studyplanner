// Share cards: a good-looking picture of a win (a badge just earned, a study streak) to post on a story or send
// in a chat, with ClassNest's name and website on it. openShareCard(card) from anywhere; <ShareCardHost /> is
// rendered once, in App.js. On a phone the card is saved as a picture (react-native-view-shot) and handed to the
// share panel; on the web, where there's no picture to share, the same words and the link go instead.
//   card: { kind: 'badge', id: 'streak-7' } | { kind: 'streak', days: 12 } | { kind: 'week', focus: minutes, done: tasks }
import React, { useRef, useState, useSyncExternalStore } from 'react';
import { Modal, View, Text, Pressable, Image, Platform, PixelRatio, Share, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import { colors, themedStyles } from '../theme';
import { t } from '../i18n';
import { BADGE_ICONS } from '../achievements';
import { SITE, SITE_LABEL } from '../site';
import { hoursText } from '../durations';

let captureRef = null;
if (Platform.OS !== 'web') {
  try {
    captureRef = require('react-native-view-shot').captureRef;
  } catch {
    captureRef = null; // a build without the module: the words and the link are shared instead
  }
}

let state = { card: null };
const listeners = new Set();
const setState = (s) => {
  state = s;
  listeners.forEach((f) => f());
};
const subscribe = (f) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
export const openShareCard = (card) => setState({ card });

export const BADGE_TINT = { streak: '#E8590C', hours: '#2E86DE', sessions: '#5B3FD9', tasks: '#157A52', prep: '#B93636', cards: '#7A5CFA' };

// what the card says: { icon, tint, big, title, line } (pure, for tests)
export function cardContent(card) {
  if (!card) return null;
  if (card.kind === 'streak') {
    const n = Math.max(1, card.days | 0);
    return { icon: 'flame', tint: BADGE_TINT.streak, big: String(n), title: t('badges.names.streak', { count: n }), line: t('shareCard.lines.streak', { count: n }) };
  }
  if (card.kind === 'week') {
    const focus = Math.max(0, card.focus | 0);
    const done = Math.max(0, card.done | 0);
    if (!focus && !done) return null;
    return focus
      ? { icon: 'calendar', tint: BADGE_TINT.hours, big: hoursText(focus), small: true, title: t('shareCard.week.focusTitle'), line: done ? t('shareCard.week.tasks', { count: done }) : t('shareCard.week.keepGoing') }
      : { icon: 'calendar', tint: BADGE_TINT.tasks, big: String(done), title: t('shareCard.week.tasksTitle', { count: done }), line: t('shareCard.week.keepGoing') };
  }
  const [group, target] = String(card.id || '').split('-');
  if (!BADGE_ICONS[group]) return null;
  const n = Number(target) || 1;
  return { icon: BADGE_ICONS[group], tint: BADGE_TINT[group], big: String(n), title: t(`badges.names.${group}`, { count: n }), line: t(`shareCard.lines.${group}`, { count: n }) };
}

// 4:5, the shape a story or a feed post shows whole; saved at 1080 × 1350
const W = 300;
const H = 375;

function Card({ c }) {
  return (
    <LinearGradient colors={['#5B6CF0', '#7B5CF6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={[styles.circle, { width: 240, height: 240, top: -80, right: -90 }]} />
      <View style={[styles.circle, { width: 160, height: 160, bottom: -60, left: -50 }]} />
      <View style={styles.brandRow}>
        <Image source={require('../../assets/logo-mark.png')} style={styles.logo} />
        <Text style={styles.brand}>ClassNest</Text>
      </View>
      <View style={styles.middle}>
        <View style={[styles.medal, { backgroundColor: c.tint }]}>
          <Ionicons name={c.icon} size={40} color="#fff" />
        </View>
        <Text style={[styles.big, c.small && styles.bigSmall]} numberOfLines={1} adjustsFontSizeToFit>{c.big}</Text>
        <Text style={styles.title}>{c.title}</Text>
        <Text style={styles.line}>{c.line}</Text>
      </View>
      <View style={styles.foot}>
        <Text style={styles.footText}>{t('shareCard.tagline')}</Text>
        <Text style={styles.footLink}>{SITE_LABEL}</Text>
      </View>
    </LinearGradient>
  );
}

export function ShareCardHost() {
  const { card } = useSyncExternalStore(subscribe, () => state, () => state);
  const shot = useRef(null);
  const [busy, setBusy] = useState(false);
  const c = cardContent(card);
  if (!c) return null;
  const close = () => setState({ card: null });
  const text = t('shareCard.text', { line: c.line, url: SITE });

  const share = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (captureRef && (await Sharing.isAvailableAsync())) {
        const scale = PixelRatio.get();
        const uri = await captureRef(shot, { format: 'png', quality: 1, result: 'tmpfile', width: 1080 / scale, height: 1350 / scale });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('shareCard.title'), UTI: 'public.png' });
      } else if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'ClassNest', text, url: SITE });
      } else if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      } else {
        await Share.share({ message: text });
      }
    } catch {
      // closed the share panel
    }
    setBusy(false);
  };

  return (
    <Modal visible animationType="fade" transparent onRequestClose={close}>
      <View style={styles.backdrop}>
        <Pressable style={StyleFill} onPress={close} accessibilityLabel={t('common.closeSheet')} />
        <View style={styles.box}>
          <View ref={shot} collapsable={false} style={styles.shot}>
            <Card c={c} />
          </View>
          <View style={styles.actions}>
            <Pressable onPress={close} style={styles.later} accessibilityRole="button">
              <Text style={styles.laterText}>{t('shareCard.notNow')}</Text>
            </Pressable>
            <Pressable onPress={share} style={styles.share} accessibilityRole="button" accessibilityLabel={t('shareCard.shareA11y', { name: c.title })}>
              {busy ? <ActivityIndicator color="#fff" /> : <Ionicons name="share-social" size={18} color="#fff" />}
              <Text style={styles.shareText}>{t('shareCard.share')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const StyleFill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };

const styles = themedStyles(() => ({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.scrim, padding: 20 },
  box: { alignItems: 'center', gap: 16 },
  shot: { width: W, height: H, borderRadius: 24, overflow: 'hidden' },
  card: { width: W, height: H, padding: 22, justifyContent: 'space-between', overflow: 'hidden' },
  circle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.09)' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 28, height: 28, borderRadius: 8 },
  brand: { color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  middle: { alignItems: 'center' },
  medal: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.35)' },
  big: { color: '#fff', fontSize: 64, fontWeight: '900', letterSpacing: -2, marginTop: 6, lineHeight: 70 },
  bigSmall: { fontSize: 50, lineHeight: 60, letterSpacing: -1.5 },
  title: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  line: { color: 'rgba(255,255,255,0.88)', fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 19, paddingHorizontal: 8 },
  foot: { alignItems: 'center', gap: 2 },
  footText: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' },
  footLink: { color: '#FFC861', fontSize: 13, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: 10, width: W },
  later: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 999, backgroundColor: colors.surface },
  laterText: { color: colors.ink, fontWeight: '700', fontSize: 15 },
  share: { flex: 1.4, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 999, backgroundColor: colors.accentFill },
  shareText: { color: '#fff', fontWeight: '800', fontSize: 15 },
}));
