// The ClassNest website (Cloudflare Pages, public/): the address on share cards, and the invite page that opens
// the app (or sends someone without it to Google Play). public/join.html reads what follows the #.
export const SITE = 'https://classnest-2hy.pages.dev';
export const SITE_LABEL = 'classnest-2hy.pages.dev';

// a live study group: …/join#g=<id>.<code> (the app reads #g= as well as #group= and ?g=)
export const groupInviteUrl = (group) => `${SITE}/join#g=${group.id}.${group.join_code}`;
// a classroom's join code: …/join#c=ABCDEFGH
export const classroomInviteUrl = (code) => `${SITE}/join#c=${String(code || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase()}`;
