// What an opened link asks for: the app's own links (studyplanner://share?g=…, classroom?c=…, deck?d=…), the
// website's invite page when Android opens it in the app (App Links: https://classnest-2hy.pages.dev/join#g=…,
// #c=…, #deck=…), and the web app's own #share= / #group= / #deck= links. Pure (tested in e2e/growth.test.mjs).
//   -> { kind: 'join', url } a study group or timetable share (JoinGroupSheet reads the url)
//    | { kind: 'classroom', code } | { kind: 'deck', url } | null
export function linkTarget(url, { scheme, site }) {
  const u = String(url || '');
  if (!u) return null;
  const own = (path) => u.startsWith(`${scheme}://${path}`);
  if (own('share') && /[?&][dg]=/.test(u)) return { kind: 'join', url: u };
  if (own('deck') && /[?&]d=/.test(u)) return { kind: 'deck', url: u };
  if (own('classroom')) {
    const m = u.match(/[?&]c=([A-Za-z0-9-]{4,12})/);
    return m ? { kind: 'classroom', code: m[1] } : null;
  }
  // a hash link: the website's /join page, or the web app itself
  const hash = u.includes('#') ? u.slice(u.indexOf('#')) : '';
  if (!hash || u.startsWith(`${scheme}://`)) return null;
  const onSite = u.startsWith(`${site}/join`);
  if (/[#&]deck=/.test(hash)) return { kind: 'deck', url: u };
  if (/[#&](share|group)=/.test(hash) || (onSite && /[#&]g=/.test(hash))) return { kind: 'join', url: u };
  const c = onSite && hash.match(/[#&]c=([A-Za-z0-9]{4,12})/);
  return c ? { kind: 'classroom', code: c[1] } : null;
}
