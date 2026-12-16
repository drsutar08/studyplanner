// The drawing parts shared by the "showcase" store images: scripts/make-store-showcase.mjs (phone screenshots) and
// scripts/make-feature-graphic-showcase.mjs (feature graphic). Every size here is for a 1080 x 1920 slide: scale with CSS zoom.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const img = (f) => `data:image/png;base64,${fs.readFileSync(ROOT + f).toString('base64')}`;
export const FONT = "'Segoe UI Variable Display', 'Segoe UI', Arial, sans-serif";
export const INK = '#17164A';
export const BG = 'linear-gradient(180deg,#F1ECFF 0%,#E9E1FF 45%,#E2D8FF 100%)';
export const BRAND_TEXT = 'background:linear-gradient(90deg,#6A4BF0,#8E3CF7);-webkit-background-clip:text;color:transparent';
export const swoosh = (w = 320, h = 26, sw = 9) => `<svg width="${w}" height="${h}" viewBox="0 0 320 26" preserveAspectRatio="none" style="display:block">
  <path d="M6 20C90 4 230 2 314 14" stroke="#7B3FF2" stroke-width="${sw}" fill="none" stroke-linecap="round"/></svg>`;

// ---- glyphs: white-on-purple line icons, drawn in a 100 x 100 box -------------------------------------------------
const G = {
  check: `<rect x="22" y="16" width="56" height="70" rx="10" fill="url(#pg)"/><rect x="38" y="10" width="24" height="14" rx="5" fill="#C9B8FF"/>
    <path d="M33 44l7 7 13-14M33 66h34" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  bulb: `<path d="M50 12a28 28 0 0 0-16 51v9h32v-9a28 28 0 0 0-16-51z" fill="url(#pg)"/><rect x="36" y="76" width="28" height="9" rx="4" fill="#C9B8FF"/>
    <path d="M50 26c2 10 5 13 14 14-9 1-12 4-14 14-2-10-5-13-14-14 9-1 12-4 14-14z" fill="#fff"/><ellipse cx="38" cy="30" rx="6" ry="9" fill="#fff" opacity=".45"/>`,
  cap: `<path d="M50 18L6 38l44 20 44-20z" fill="url(#pg)"/><path d="M24 48v18c0 8 12 14 26 14s26-6 26-14V48L50 60z" fill="#7B4DF2"/>
    <path d="M88 40v24" stroke="#C9B8FF" stroke-width="5" stroke-linecap="round"/><circle cx="88" cy="68" r="6" fill="#FFC861"/>`,
  cal: `<rect x="12" y="20" width="76" height="66" rx="12" fill="url(#pg)"/><rect x="12" y="20" width="76" height="20" rx="10" fill="#7B4DF2"/>
    <path d="M32 12v16M68 12v16" stroke="#C9B8FF" stroke-width="7" stroke-linecap="round"/>
    <g fill="#fff"><rect x="24" y="50" width="12" height="10" rx="3"/><rect x="44" y="50" width="12" height="10" rx="3"/><rect x="64" y="50" width="12" height="10" rx="3" fill="#FFC861"/>
    <rect x="24" y="68" width="12" height="10" rx="3"/><rect x="44" y="68" width="12" height="10" rx="3"/></g>`,
  timer: `<circle cx="50" cy="56" r="34" fill="url(#pg)"/><rect x="42" y="8" width="16" height="10" rx="4" fill="#C9B8FF"/>
    <path d="M50 56V36" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M50 56l12 10" stroke="#FFC861" stroke-width="7" stroke-linecap="round"/>`,
  cards: `<rect x="14" y="24" width="52" height="64" rx="10" fill="#C9B8FF" transform="rotate(-12 40 56)"/>
    <rect x="34" y="16" width="52" height="64" rx="10" fill="url(#pg)" transform="rotate(8 60 48)"/>
    <text x="60" y="62" text-anchor="middle" font-family="Segoe UI" font-weight="800" font-size="36" fill="#fff" transform="rotate(8 60 48)">?</text>`,
  chart: `<rect x="14" y="54" width="18" height="32" rx="5" fill="#C9B8FF"/><rect x="41" y="38" width="18" height="48" rx="5" fill="url(#pg)"/>
    <rect x="68" y="18" width="18" height="68" rx="5" fill="url(#pg)"/><path d="M14 40l26-18 18 10 26-20" stroke="#FFC861" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  grade: `<circle cx="50" cy="50" r="38" fill="url(#pg)"/><text x="50" y="64" text-anchor="middle" font-family="Segoe UI" font-weight="900" font-size="40" fill="#fff">A+</text>`,
  flame: `<path d="M50 8c4 18 26 26 26 50a26 26 0 0 1-52 0c0-12 6-20 12-26 0 10 6 16 10 16-4-14 0-28 4-40z" fill="url(#og)"/>
    <path d="M50 54c2 8 12 10 12 20a12 12 0 0 1-24 0c0-6 6-12 12-20z" fill="#FFE29A"/>`,
  trophy: `<path d="M30 14h40v26a20 20 0 0 1-40 0z" fill="url(#gg)"/><path d="M30 22H16c0 14 8 22 18 22M70 22h14c0 14-8 22-18 22" stroke="#F2B53A" stroke-width="6" fill="none"/>
    <rect x="44" y="58" width="12" height="14" fill="#E9A42A"/><rect x="30" y="72" width="40" height="12" rx="4" fill="url(#pg)"/>`,
};
const DEFS = `<defs>
  <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9B7BFF"/><stop offset="1" stop-color="#5B3FE0"/></linearGradient>
  <linearGradient id="og" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB25B"/><stop offset="1" stop-color="#FF6A3D"/></linearGradient>
  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#F4A72C"/></linearGradient></defs>`;
const glyph = (k, size) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" style="display:block;filter:drop-shadow(0 8px 10px rgba(91,63,224,.35))">${DEFS}${G[k]}</svg>`;

// left: a glossy disc with a glyph and three "pop" lines over it
export const disc = (k, side, top) => `<div style="position:absolute;${side}:28px;top:${top}px;width:230px;height:230px">
  <svg width="120" height="60" viewBox="0 0 120 60" style="position:absolute;left:52px;top:-58px">
    <path d="M24 44L10 18M60 36V4M96 44l14-26" stroke="#7B4DF2" stroke-width="10" stroke-linecap="round"/></svg>
  <div style="width:230px;height:230px;border-radius:50%;display:flex;align-items:center;justify-content:center;
    background:radial-gradient(circle at 35% 30%,#fff 0%,#F1EBFF 55%,#DCCFFF 100%);
    box-shadow:0 30px 60px rgba(91,63,224,.28), inset 0 -10px 24px rgba(123,77,242,.18), inset 0 6px 12px #fff">${glyph(k, 140)}</div></div>`;

// right: a tilted white card with a glyph, like a sticker standing out of the page
export const card = (k, side, top, tilt) => `<div style="position:absolute;${side}:22px;top:${top}px;width:220px;height:260px;border-radius:34px;
  transform:rotate(${tilt}deg);display:flex;align-items:center;justify-content:center;
  background:linear-gradient(160deg,#fff 0%,#F3EEFF 100%);border:6px solid #8C6BFA;
  box-shadow:0 30px 60px rgba(91,63,224,.30), inset 0 -8px 18px rgba(123,77,242,.12)">${glyph(k, 150)}</div>`;

// bottom: a stack of books with an apple, standing on the floor next to the podium
export const books = (side) => `<svg width="300" height="260" viewBox="0 0 300 260" style="position:absolute;${side}:10px;bottom:170px;filter:drop-shadow(0 24px 24px rgba(60,40,140,.30))${side === 'right' ? ';transform:scaleX(-1)' : ''}">
  <rect x="30" y="196" width="230" height="46" rx="10" fill="#5B3FE0"/><rect x="30" y="196" width="230" height="12" rx="6" fill="#8C6BFA"/><rect x="236" y="204" width="16" height="32" rx="4" fill="#EDE6FF"/>
  <rect x="46" y="150" width="200" height="46" rx="10" fill="#FF8A3D"/><rect x="46" y="150" width="200" height="12" rx="6" fill="#FFB27A"/><rect x="224" y="158" width="14" height="32" rx="4" fill="#FFF1E6"/>
  <rect x="24" y="104" width="214" height="46" rx="10" fill="#19B39A"/><rect x="24" y="104" width="214" height="12" rx="6" fill="#5FD9C4"/><rect x="216" y="112" width="14" height="32" rx="4" fill="#E8FFFA"/>
  <circle cx="132" cy="70" r="34" fill="#FF4D5E"/><circle cx="120" cy="60" r="10" fill="#FF8C97"/><path d="M134 38c0-10 6-18 16-20" stroke="#6B3E1E" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M140 30c10-12 26-10 30-4-10 10-22 10-30 4z" fill="#33C16B"/></svg>`;

// a few twinkles in the background
export const twinkle = (x, y, s, c = '#B79CFF') => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" style="position:absolute;left:${x}px;top:${y}px">
  <path d="M20 0C22 14 26 18 40 20 26 22 22 26 20 40 18 26 14 22 0 20 14 18 18 14 20 0z" fill="${c}"/></svg>`;

// phone geometry: the screen is a status bar plus the 9:16 app screen
export const SW = 600, SBH = 52, SH = Math.round(SW * 16 / 9) + SBH, BZ = 20;
export const PW = SW + BZ * 2, PH = SH + BZ * 2, PX = (1080 - PW) / 2, PY = 468;

const statusBar = `<div style="height:${SBH}px;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 34px 0 44px;
  font:600 24px ${FONT};color:${INK};position:relative">
  <span>9:41</span>
  <div style="position:absolute;left:50%;top:13px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#0B0B14;box-shadow:inset 0 0 0 5px #1E1E2C"></div>
  <svg width="104" height="24" viewBox="0 0 104 24" fill="${INK}">
    <path d="M2 20l16-16v16z"/><path d="M26 20l16-16v16z" opacity=".9"/>
    <path d="M58 9a16 16 0 0 1 22 0l-3 3a12 12 0 0 0-16 0zM63 14a9 9 0 0 1 12 0l-6 6z"/>
    <rect x="86" y="5" width="14" height="16" rx="3" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="89" y="10" width="8" height="8" rx="1"/></svg></div>`;

// the phone: a purple-edged frame with side buttons, a status bar with a punch-hole camera, the app screen and a home bar
export const phone = (shot) => `<div style="position:relative;width:${PW}px;height:${PH}px;border-radius:92px;
  background:linear-gradient(135deg,#6E57C9 0%,#2B2350 18%,#191530 60%,#4A3B8F 100%);
  box-shadow:0 50px 90px rgba(50,30,130,.40), inset 0 0 0 3px rgba(255,255,255,.18)">
  <div style="position:absolute;right:-7px;top:260px;width:8px;height:110px;border-radius:4px;background:#3A2F70"></div>
  <div style="position:absolute;right:-7px;top:400px;width:8px;height:70px;border-radius:4px;background:#3A2F70"></div>
  <div style="position:absolute;left:${BZ}px;top:${BZ}px;width:${SW}px;height:${SH}px;border-radius:74px;overflow:hidden;background:#fff">
    ${statusBar}
    <img src="${img('docs/store/screenshots/' + shot)}" style="width:${SW}px;display:block">
    <div style="position:absolute;left:50%;bottom:16px;width:200px;height:8px;margin-left:-100px;border-radius:4px;background:${INK};opacity:.85"></div>
  </div></div>`;

// a part drawn for the 1080 x 1920 slides, placed on a canvas of another size: (x, y) in that canvas's pixels, then
// scaled by zoom. The box (w x h, before zoom) holds parts that position themselves inside it, like disc() and books().
export const at = (x, y, zoom, html, extra = '', w = 300, h = 300) =>
  `<div style="position:absolute;left:${x}px;top:${y}px;${extra}"><div style="zoom:${zoom};position:relative;width:${w}px;height:${h}px">${html}</div></div>`;

// a tablet in landscape: a dark purple-edged frame with the camera on the long side, a slim status bar and the
// 16:10 app screen (sw wide)
export const tablet = (shot, sw = 1460) => {
  const bz = 30, sbh = 38, sh = Math.round(sw * 10 / 16) + sbh;
  return `<div style="position:relative;width:${sw + bz * 2}px;height:${sh + bz * 2}px;border-radius:64px;
  background:linear-gradient(135deg,#6E57C9 0%,#2B2350 14%,#191530 60%,#4A3B8F 100%);
  box-shadow:0 60px 110px rgba(50,30,130,.40), inset 0 0 0 3px rgba(255,255,255,.18)">
  <div style="position:absolute;left:50%;top:9px;width:13px;height:13px;margin-left:-6px;border-radius:50%;background:#0B0B14;box-shadow:0 0 0 3px #2A2446"></div>
  <div style="position:absolute;left:${bz + 300}px;top:-6px;width:120px;height:8px;border-radius:4px;background:#3A2F70"></div>
  <div style="position:absolute;left:${bz}px;top:${bz}px;width:${sw}px;height:${sh}px;border-radius:36px;overflow:hidden;background:#fff">
    <div style="height:${sbh}px;display:flex;align-items:center;justify-content:space-between;padding:0 34px;font:600 22px ${FONT};color:${INK}">
      <span>9:41</span>
      <svg width="86" height="20" viewBox="0 0 104 24" fill="${INK}"><path d="M2 20l16-16v16z"/>
        <path d="M34 9a16 16 0 0 1 22 0l-3 3a12 12 0 0 0-16 0zM39 14a9 9 0 0 1 12 0l-6 6z"/>
        <rect x="70" y="5" width="28" height="15" rx="3" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="73" y="8" width="18" height="9" rx="1"/></svg></div>
    <img src="${img('docs/store/screenshots-tablet/' + shot)}" style="width:${sw}px;display:block">
  </div></div>`;
};

// a Chromebook: a dark purple-edged lid with a webcam, the 16:9 app screen (sw wide) with a ChromeOS-style shelf
// along the bottom (launcher, the ClassNest icon, the clock and status icons), and a lighter keyboard base
export const LAPTOP_BASE = 120; // how far the base reaches past the lid on each side
export const laptop = (shot, sw = 1440) => {
  const bz = 24, top = 34, shelf = 44, sh = Math.round(sw * 9 / 16) + shelf, lw = sw + bz * 2, lh = sh + top + bz;
  const dot = (c) => `<div style="width:26px;height:26px;border-radius:50%;background:${c}"></div>`;
  return `<div style="position:relative;width:${lw + LAPTOP_BASE * 2}px;height:${lh + 40}px">
  <div style="position:absolute;left:${LAPTOP_BASE}px;top:0;width:${lw}px;height:${lh}px;border-radius:40px 40px 10px 10px;
    background:linear-gradient(135deg,#6E57C9 0%,#2B2350 14%,#191530 60%,#4A3B8F 100%);
    box-shadow:0 50px 100px rgba(50,30,130,.35), inset 0 0 0 3px rgba(255,255,255,.18)">
    <div style="position:absolute;left:50%;top:12px;width:11px;height:11px;margin-left:-5px;border-radius:50%;background:#0B0B14;box-shadow:0 0 0 3px #2A2446"></div>
    <div style="position:absolute;left:${bz}px;top:${top}px;width:${sw}px;height:${sh}px;border-radius:8px;overflow:hidden;background:#fff">
      <img src="${img('docs/store/screenshots-chromebook/' + shot)}" style="width:${sw}px;display:block">
      <div style="height:${shelf}px;background:#ECE7FA;border-top:1px solid #DDD5F5;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font:600 19px ${FONT};color:${INK}">
        <div style="width:28px;height:28px;border-radius:50%;border:3px solid ${INK};box-sizing:border-box;opacity:.75"></div>
        <div style="display:flex;gap:14px;align-items:center">${dot('#C9BEF0')}
          <img src="${img('assets/splash-icon.png')}" style="width:32px;height:32px;border-radius:9px;box-shadow:0 0 0 3px #fff">${dot('#BFD9F2')}${dot('#F5D3B8')}</div>
        <div style="display:flex;gap:12px;align-items:center;background:#fff;border-radius:16px;padding:4px 14px">
          <svg width="22" height="18" viewBox="0 0 24 20" fill="${INK}"><path d="M2 7a14 14 0 0 1 20 0l-2.4 2.4a10.6 10.6 0 0 0-15.2 0zM6.2 11.2a8.5 8.5 0 0 1 11.6 0L12 17z"/></svg>
          <svg width="26" height="14" viewBox="0 0 26 14"><rect x="1" y="1" width="21" height="12" rx="3" fill="none" stroke="${INK}" stroke-width="2"/><rect x="4" y="4" width="13" height="6" rx="1" fill="${INK}"/><rect x="23" y="5" width="2" height="4" rx="1" fill="${INK}"/></svg>
          <span>9:41</span></div></div>
    </div></div>
  <div style="position:absolute;left:0;top:${lh - 4}px;width:${lw + LAPTOP_BASE * 2}px;height:38px;border-radius:6px 6px 30px 30px;
    background:linear-gradient(180deg,#E7E1FA 0%,#C9BEEE 55%,#A99CDB 100%);box-shadow:0 24px 40px rgba(60,40,140,.28)">
    <div style="position:absolute;left:50%;top:0;width:240px;height:12px;margin-left:-120px;border-radius:0 0 14px 14px;background:#B5A8E2"></div></div>
</div>`;
};
