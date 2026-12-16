// Turns docs/privacy-policy.md, docs/terms-of-use.md and docs/delete-account.md into public/privacy.html, terms.html and
// delete-account.html: plain pages to
// host anywhere (the web build serves public/ as is). Their addresses go in app.json -> expo.extra.legal and in the
// store listings.   node scripts/build-legal-pages.mjs
import fs from 'node:fs';

const PAGES = [
  { md: 'delete-account.md', out: 'delete-account.html', other: ['', 'privacy.html', 'Privacy policy'] },
  { md: 'privacy-policy.md', out: 'privacy.html', other: ['privacy-policy.md', 'terms.html', 'Terms of use'] },
  { md: 'terms-of-use.md', out: 'terms.html', other: ['terms-of-use.md', 'privacy.html', 'Privacy policy'] },
];
const LINKS = { 'privacy-policy.md': '/privacy', 'terms-of-use.md': '/terms', 'delete-account.md': '/delete-account' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const inline = (raw) => {
  const codes = [];
  let s = esc(raw).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(`<code>${c}</code>`) - 1}\u0000`);
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, href) => `<a href="${LINKS[href] || href}">${text}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[i]);
};

function convert(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const html = [];
  let title = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith('>')) { while (i < lines.length && lines[i].startsWith('>')) i++; continue; } // notes for the owner, not for readers
    const h = line.match(/^(#{1,3}) (.+)/);
    if (h) {
      const n = h[1].length;
      if (n === 1) title = h[2];
      html.push(`<h${n} id="${slug(h[2])}">${inline(h[2])}</h${n}>`);
      i++; continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
      const [head, , ...body] = rows;
      html.push(`<div class="table"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^- /.test(line)) {
      const items = [];
      while (i < lines.length && (/^- /.test(lines[i]) || /^ {2,}\S/.test(lines[i]))) {
        if (/^- /.test(lines[i])) items.push(lines[i].slice(2));
        else items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      html.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, ''));
      html.push(`<ol>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||> |- |\d+\. )/.test(lines[i])) para.push(lines[i++].trim());
    html.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return { title, body: html.join('\n') };
}

// The landing page's look (public/home.html): the same top bar and footer, the title on a soft band, and the text in a
// white card with an "On this page" list beside it on wide screens.
const page = ({ title, body }) => {
  const toc = [...body.matchAll(/<h2 id="([^"]+)">(.+?)<\/h2>/g)].map(([, id, text]) => `<a href="#${id}">${text}</a>`);
  const content = body.replace(/<h1[^>]*>.*?<\/h1>\n?/, '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(title)} for the ClassNest app.">
<link rel="icon" href="/icon-192.png">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #FAFAFC; color: #111827; font: 16.5px/1.7 Inter, 'Segoe UI Variable Display', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif; -webkit-font-smoothing: antialiased; }
  a { color: #4F46E5; }
  .w { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
  header.site { position: sticky; top: 0; z-index: 20; background: rgba(250, 250, 252, .82); -webkit-backdrop-filter: saturate(180%) blur(14px); backdrop-filter: saturate(180%) blur(14px); border-bottom: 1px solid rgba(17, 24, 39, .06); }
  .bar { height: 68px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 19px; letter-spacing: -.2px; text-decoration: none; color: #111827; }
  .brand img { width: 34px; height: 34px; border-radius: 10px; box-shadow: 0 2px 6px rgba(91, 108, 240, .25); }
  .right { display: flex; align-items: center; gap: 6px; }
  .links { display: flex; gap: 2px; font-size: 15px; }
  .links a { text-decoration: none; color: #4B5563; padding: 8px 14px; border-radius: 999px; transition: background .15s, color .15s; }
  .links a:hover { background: #EEF0FF; color: #3730A3; }
  .get { margin-left: 8px; text-decoration: none; background: #111827; color: #fff; font-size: 14.5px; font-weight: 600; padding: 9px 16px; border-radius: 999px; transition: transform .15s; }
  .get:hover { transform: translateY(-1px); }
  .band { margin-top: 28px; border-radius: 28px; background: linear-gradient(150deg, #5B6CF0, #7B5CF6); color: #fff; padding: 44px 40px; position: relative; overflow: hidden; }
  .band::after { content: ""; position: absolute; width: 320px; height: 320px; border-radius: 50%; background: rgba(255,255,255,.08); right: -90px; top: -140px; }
  .pill { display: inline-block; padding: 5px 14px; border-radius: 999px; background: rgba(255,255,255,.18); font-size: 13px; font-weight: 600; letter-spacing: .3px; }
  .band h1 { font-size: 44px; line-height: 1.1; letter-spacing: -1.2px; margin: 14px 0 0; }
  .layout { display: grid; grid-template-columns: 240px 1fr; gap: 28px; align-items: start; margin-top: 28px; }
  aside { position: sticky; top: 20px; background: #fff; border: 1px solid #ECEEF5; border-radius: 20px; padding: 20px; font-size: 14.5px; }
  aside b { display: block; font-size: 12px; letter-spacing: .6px; text-transform: uppercase; color: #6B7280; margin-bottom: 10px; }
  aside a { display: block; color: #374151; text-decoration: none; padding: 6px 0; line-height: 1.35; }
  aside a:hover { color: #4F46E5; }
  article { background: #fff; border: 1px solid #ECEEF5; border-radius: 24px; padding: 40px 44px; min-width: 0; }
  article > p:first-child em { color: #6B7280; font-style: normal; font-size: 14.5px; display: inline-block; background: #F3F4F6; padding: 4px 12px; border-radius: 999px; }
  h2 { font-size: 22px; letter-spacing: -.3px; margin: 36px 0 8px; scroll-margin-top: 20px; }
  h3 { font-size: 18px; margin: 24px 0 6px; }
  p, li { color: #374151; }
  ul, ol { padding-left: 22px; }
  li { margin: 6px 0; }
  em { color: #6B7280; }
  code { background: #F3F4F6; padding: 1px 6px; border-radius: 6px; font-size: .9em; }
  .table { overflow-x: auto; border: 1px solid #ECEEF5; border-radius: 14px; margin: 16px 0; }
  table { border-collapse: collapse; width: 100%; min-width: 560px; font-size: 14.5px; }
  th, td { text-align: left; vertical-align: top; padding: 10px 14px; border-top: 1px solid #ECEEF5; }
  thead th { background: #F7F7FB; border-top: 0; }
  footer { border-top: 1px solid #ECEEF5; margin-top: 64px; }
  footer .w { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding-top: 28px; padding-bottom: 28px; font-size: 14px; color: #6B7280; }
  footer nav { display: flex; flex-wrap: wrap; gap: 20px; }
  footer a { color: #6B7280; text-decoration: none; }
  footer a:hover { color: #111827; }
  @media (max-width: 860px) {
    .links { display: none; }
    .get { margin-left: 0; }
    .band { padding: 32px 24px; border-radius: 22px; }
    .band h1 { font-size: 32px; }
    .layout { grid-template-columns: 1fr; }
    aside { display: none; }
    article { padding: 26px 22px; border-radius: 20px; }
  }
</style>
</head>
<body>
<header class="site">
  <div class="w bar">
    <a class="brand" href="/"><img src="/icon-192.png" alt="">ClassNest</a>
    <div class="right">
      <nav class="links"><a href="/#features">Features</a><a href="/teachers">For teachers</a><a href="/privacy">Privacy</a><a href="mailto:drsutar08@gmail.com">Support</a></nav>
      <a class="get" href="https://play.google.com/store/apps/details?id=com.studyly.studyplanner.app">Get the app</a>
    </div>
  </div>
</header>
<main class="w">
  <header class="band"><span class="pill">ClassNest · Legal</span><h1>${esc(title)}</h1></header>
  <div class="layout">
    ${toc.length ? `<aside><b>On this page</b>${toc.join('')}</aside>` : '<span></span>'}
    <article>
${content}
    </article>
  </div>
</main>
<footer>
  <div class="w">
    <span>© 2026 ClassNest</span>
    <nav><a href="/">Home</a><a href="/teachers">For teachers</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="/delete-account">Delete your account</a></nav>
  </div>
</footer>
</body>
</html>
`;
};
for (const { md, out, other } of PAGES) {
  const doc = convert(fs.readFileSync(new URL(`../docs/${md}`, import.meta.url), 'utf8'));
  fs.writeFileSync(new URL(`../public/${out}`, import.meta.url), page(doc));
  console.log(`public/${out}: ${doc.title}`);
}
