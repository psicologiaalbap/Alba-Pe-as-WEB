#!/usr/bin/env node
/*
 * Generador de la web d'Alba Peñas Psicologia.
 *
 *   node build.js            -> genera /dist per a producció (Netlify)
 *   node build.js --preview  -> genera /dist amb enllaços relatius (per obrir sense servidor)
 *
 * Contingut editable:
 *   content/site.json          dades generals (correu, Instagram, NIF, foto…)
 *   content/i18n/<idioma>.json textos de la pàgina principal
 *   content/blog/<carpeta>/    un article: meta.json + ca.md, es.md, en.md, fr.md
 *   content/legal/             textos legals
 */
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const ROOT = __dirname;
const PREVIEW_FLAG = process.argv.includes('--preview');
const OUT = path.join(ROOT, PREVIEW_FLAG ? 'dist-preview' : 'dist');
const PREVIEW = process.argv.includes('--preview');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));
const LANGS = site.languages;
const DEFAULT = site.defaultLanguage;
const T = Object.fromEntries(LANGS.map(l => [l, JSON.parse(fs.readFileSync(path.join(ROOT, `content/i18n/${l}.json`), 'utf8'))]));
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const VERSION = Date.now().toString(36);

marked.setOptions({ gfm: true });

/* ---------- utilitats ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
const copyDir = (src, dst) => { fs.mkdirSync(dst, { recursive: true }); for (const e of fs.readdirSync(src, { withFileTypes: true })) { const s = path.join(src, e.name), d = path.join(dst, e.name); e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d); } };
const langBase = l => (l === DEFAULT ? '/' : `/${l}/`);
const pagePath = (l, key) => { const s = T[l].slugs[key]; return langBase(l) + (s ? s + '/' : ''); };
const fmtDate = (d, l) => new Date(d + 'T12:00:00').toLocaleDateString(T[l].locale.replace('_', '-'), { day: 'numeric', month: 'long', year: 'numeric' });

function parseFront(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split('\n')) { const i = line.indexOf(':'); if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1'); }
  return { data, body: m[2] };
}
const fill = (s, l) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => ({ updated: fmtDate(site.legalUpdated || BUILD_DATE, l), centreRegistryLine: site.centreRegistry ? ` Núm. de registre sanitari: ${site.centreRegistry}.` : '' }[k] ?? site[k] ?? ''));

/* Converteix una ruta absoluta del web en l'enllaç correcte per a la pàgina actual */
function linker(currentPath) {
  return target => {
    if (!PREVIEW || /^(https?:|mailto:|tel:|#)/.test(target)) return target;
    const [p, hash = ''] = target.split('#');
    const depth = currentPath.split('/').filter(Boolean).length;
    let rel = '../'.repeat(depth) + p.replace(/^\//, '');
    if (rel.endsWith('/') || rel === '') rel += 'index.html';
    return rel + (hash ? '#' + hash : '');
  };
}

/* ---------- blog ---------- */
const posts = fs.readdirSync(path.join(ROOT, 'content/blog')).filter(d => fs.existsSync(path.join(ROOT, 'content/blog', d, 'meta.json'))).map(dir => {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/blog', dir, 'meta.json'), 'utf8'));
  const tr = {};
  for (const l of LANGS) {
    const f = path.join(ROOT, 'content/blog', dir, `${l}.md`);
    if (!fs.existsSync(f)) continue;
    const { data, body } = parseFront(fs.readFileSync(f, 'utf8'));
    tr[l] = { ...data, html: marked.parse(body), url: `${pagePath(l, 'blog')}${data.slug}/` };
  }
  return { dir, ...meta, tr };
}).filter(p => !p.draft).sort((a, b) => b.date.localeCompare(a.date));

/* ---------- peces visuals ---------- */
const LOGO = fs.readFileSync(path.join(ROOT, 'src/assets/img/logo/simbol-tija.svg'), 'utf8').replace('<svg ', '<svg class="logo-mark" aria-hidden="true" ').replace(/role="img" aria-label="[^"]*"/, '');
const MARK = LOGO.replace('class="logo-mark"', 'class="logo-mark kicker-mark"');
const ICONS = {
  seed: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40h32" /><path d="M24 40v-6" /><ellipse cx="24" cy="31" rx="6" ry="3.5" class="fill-soft"/></svg>',
  sprout: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40h32" /><path d="M24 40V24" /><path d="M24 28c0-6-5-9-11-9 0 6 5 9 11 9Z" class="fill-soft"/><path d="M24 25c0-5 4-8 10-8 0 5-4 8-10 8Z" class="fill-soft"/></svg>',
  plant: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40h32" /><path d="M24 40V12" /><path d="M24 30c-7 0-11-4-11-10 7 0 11 4 11 10Z" class="fill-soft"/><path d="M24 22c6 0 10-4 10-9-6 0-10 4-10 9Z" class="fill-soft"/><path d="M24 34c5 0 9-3 9-7-5 0-9 3-9 7Z" class="fill-soft"/></svg>',
  tree: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40h32" /><path d="M24 40V24" /><circle cx="24" cy="17" r="10" class="fill-soft"/><path d="M24 30l-5-5M24 27l5-5" /></svg>'
};
const LEAF = '<svg class="leaf-ico" viewBox="0 0 30 12" aria-hidden="true"><path d="M1 6C8 0 22-1 29 5 22 10 8 11 1 6Z"/></svg>';
const IG = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" class="dot"/></svg>';
const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico ico-arrow"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

const img = (u, name, alt, cls = '', sizes = '(min-width: 900px) 50vw, 100vw', eager = false, folder = 'photos') =>
  `<img class="${cls}" src="${u(`/assets/img/${folder}/${name}-800.webp`)}" srcset="${u(`/assets/img/${folder}/${name}-800.webp`)} 800w, ${u(`/assets/img/${folder}/${name}-1600.webp`)} 1600w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

const SECTIONS = ['about', 'services', 'areas', 'process', 'space', 'breathe', 'reviews', 'blog', 'faq', 'contact'];
const MENU_IMG = { about: 'brots', services: 'consulta-2', areas: 'fulles', process: 'pont', space: 'consulta-1', breathe: 'llac', reviews: 'mans', blog: 'diari', faq: 'horitzo', contact: 'online' };

/* ---------- layout ---------- */
function layout({ l, current, title, description, alternates, body, jsonld = [], ogImage, bodyClass = '', isHome = false }) {
  const t = T[l], u = linker(current);
  const homeHref = u(langBase(l));
  const sec = id => (isHome ? `#${id}` : `${homeHref}#${id}`).replace('index.html#', 'index.html#');
  const langLinks = LANGS.map(x => `<a href="${u(alternates[x] || langBase(x))}" hreflang="${x}" lang="${x}" ${x === l ? 'aria-current="true"' : ''}>${T[x].short}</a>`).join('');
  const canonical = site.siteUrl + current;
  const og = site.siteUrl + (ogImage || '/assets/img/og-image.jpg');
  const menuItems = SECTIONS.map((id, i) => `<li style="--i:${i}"><a href="${sec(id)}" data-preview="${u(`/assets/img/${MENU_IMG[id].startsWith('consulta') ? 'consulta' : 'photos'}/${MENU_IMG[id]}-800.webp`)}"><span class="menu-num">${String(i + 1).padStart(2, '0')}</span><span class="menu-label">${esc(t.nav[id])}</span>${LEAF}</a></li>`).join('');
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${LANGS.filter(x => alternates[x]).map(x => `<link rel="alternate" hreflang="${x}" href="${site.siteUrl}${alternates[x]}">`).join('\n')}
${alternates[DEFAULT] ? `<link rel="alternate" hreflang="x-default" href="${site.siteUrl}${alternates[DEFAULT]}">` : ''}
<meta property="og:type" content="${isHome ? 'website' : 'article'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta property="og:locale" content="${t.locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2F4A3A">
<link rel="icon" href="${u('/assets/img/logo/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${u('/assets/img/logo/apple-touch-icon.png')}">
<link rel="preload" href="${u('/assets/fonts/fraunces-latin-full-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u('/assets/fonts/figtree-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('/assets/css/style.css')}?v=${VERSION}">
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">${esc(t.nav.skip)}</a>
<header class="site-header" data-header>
  <a class="brand" href="${isHome ? '#top' : homeHref}" data-home-link aria-label="${esc(site.name)} · ${esc(t.nav.home)}">${LOGO}<span class="brand-name">Alba Peñas<small>${l === 'en' ? 'Psychology' : l === 'fr' ? 'Psychologie' : l === 'es' ? 'Psicología' : 'Psicologia'}</small></span></a>
  <div class="header-actions">
    <nav class="lang-mini" aria-label="${esc(t.nav.language)}">${langLinks}</nav>
    <a class="btn btn-small btn-header" href="${sec('contact')}">${esc(t.nav.book)}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span class="menu-btn__stalk" aria-hidden="true"><i></i><i></i><i></i></span><span class="menu-btn__label" data-open="${esc(t.nav.menu)}" data-close="${esc(t.nav.close)}">${esc(t.nav.menu)}</span></button>
  </div>
</header>
<div class="menu" id="menu" data-menu aria-hidden="true">
  <div class="menu-inner">
    <nav class="menu-nav" aria-label="${esc(t.nav.menu)}"><ol>${menuItems}</ol></nav>
    <aside class="menu-aside">
      <figure class="menu-preview" aria-hidden="true"><img data-menu-preview src="${u('/assets/img/photos/brots-800.webp')}" alt=""><figcaption>${esc(t.bamboo.quote)}</figcaption></figure>
      <div class="menu-meta">
        <a href="${u(pagePath(l, 'blog'))}">${esc(t.nav.blog)} ${ARROW}</a>
        <a href="mailto:${site.email}">${MAIL}${site.email}</a>
        <a href="https://www.instagram.com/${site.instagram}/" target="_blank" rel="noopener">${IG}@${site.instagram}</a>
        <nav class="menu-langs" aria-label="${esc(t.nav.language)}">${LANGS.map(x => `<a href="${u(alternates[x] || langBase(x))}" hreflang="${x}" lang="${x}" ${x === l ? 'aria-current="true"' : ''}>${T[x].label}</a>`).join('')}</nav>
      </div>
    </aside>
  </div>
</div>
${isHome ? `<nav class="bamboo-nav" aria-label="${esc(t.nav.menu)}" data-bamboo-nav><span class="bamboo-nav__fill" data-bamboo-fill></span>${SECTIONS.map(id => `<a href="#${id}" data-node="${id}"><span>${esc(t.nav[id])}</span></a>`).join('')}</nav>` : ''}
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="brand brand-light" href="${isHome ? '#top' : homeHref}" data-home-link>${LOGO}<span class="brand-name">Alba Peñas<small>${l === 'en' ? 'Psychology' : l === 'fr' ? 'Psychologie' : l === 'es' ? 'Psicología' : 'Psicologia'}</small></span></a>
      <p class="hand">${esc(t.footer.tagline)}</p>
    </div>
    <div>
      <p><strong>${esc(site.legalName)}</strong><br>${esc(t.footer.role)} · Col. ${site.colegiada} (COPC)<br>${esc(t.footer.collab)}<br>${esc(t.footer.online)}</p>
    </div>
    <div class="footer-links">
      <a href="mailto:${site.email}">${MAIL}${site.email}</a>
      <a href="https://www.instagram.com/${site.instagram}/" target="_blank" rel="noopener">${IG}@${site.instagram}</a>
      <a href="${u(pagePath(l, 'blog'))}">${esc(t.nav.blog)}</a>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>© ${new Date().getFullYear()} ${esc(site.legalName)}. ${esc(t.footer.rights)}</p>
    <nav aria-label="Legal"><a href="${u(pagePath(l, 'legal'))}">${esc(t.footer.legal)}</a><a href="${u(pagePath(l, 'privacy'))}">${esc(t.footer.privacy)}</a><a href="${u(pagePath(l, 'cookies'))}">${esc(t.footer.cookies)}</a></nav>
    <nav class="footer-langs" aria-label="${esc(t.nav.language)}">${langLinks}</nav>
  </div>
</footer>
<script>window.SITE=${JSON.stringify({ lang: l, breathe: t.breathe, behold: site.beholdFeedId })};</script>
<script src="${u('/assets/js/main.js')}?v=${VERSION}" defer></script>
</body>
</html>`;
}

/* ---------- pàgina d'inici ---------- */
function home(l) {
  const t = T[l], current = langBase(l), u = linker(current);
  const alternates = Object.fromEntries(LANGS.map(x => [x, langBase(x)]));
  const kicker = k => `<p class="kicker"><span class="kicker-num">${MARK}</span>${esc(k)}</p>`;
  const latest = posts.filter(p => p.tr[l]).slice(0, 3);
  const photoAlba = site.photoAlba
    ? `<img class="about-photo" src="${u(site.photoAlba)}" alt="Alba Peñas" loading="lazy">`
    : `<div class="about-photo about-photo--pending" role="img" aria-label="${esc(t.about.photoPending)}"><img src="${u('/assets/img/logo/simbol-tija.svg')}" alt=""><span class="hand">${esc(t.about.photoPending)}</span></div>`;

  const body = `
<section class="hero" id="top">
  <div class="hero-media"><video class="hero-img hero-video" muted loop playsinline preload="none" poster="${u('/assets/img/photos/hero-fulles-1600.webp')}" data-src-small="${u('/assets/video/hero-fulles-540.mp4')}" data-src-large="${u('/assets/video/hero-fulles-1080.mp4')}" aria-hidden="true"></video></div>
  <div class="wrap hero-grid">
    <div class="hero-copy reveal">
      <p class="kicker kicker-light"><span class="kicker-num">${MARK}</span>${esc(t.hero.kicker)}</p>
      <h1>${t.hero.title}</h1>
      <p class="lead">${esc(t.hero.lead)}</p>
      <div class="hero-ctas"><a class="btn" href="#contact">${esc(t.hero.cta1)} ${ARROW}</a><a class="btn btn-ghost" href="#about">${esc(t.hero.cta2)}</a></div>
    </div>
    <div class="mood reveal" data-mood>
      <p class="mood-q">${esc(t.hero.moodQ)}</p>
      <p class="mood-hint">${esc(t.hero.moodHint)}</p>
      <div class="mood-chips" role="group" aria-label="${esc(t.hero.moodQ)}">${t.hero.moods.map((m, i) => `<button type="button" class="chip" aria-pressed="false" data-msg="${esc(m.msg)}" style="--c:var(--dot-${i + 1})">${esc(m.label)}</button>`).join('')}</div>
      <p class="mood-msg" aria-live="polite" data-mood-msg></p>
    </div>
  </div>
  <a class="scroll-cue" href="#about" aria-label="${esc(t.nav.about)}"><span></span></a>
</section>

<section class="section about" id="about">
  <div class="wrap about-grid">
    <div class="about-visual reveal">
      ${photoAlba}
      <ul class="badges">${t.about.badges.map((b, i) => `<li style="--c:var(--dot-${i + 1})">${esc(b)}</li>`).join('')}</ul>
    </div>
    <div class="about-copy">
      ${kicker(t.about.kicker, '01')}
      <h2 class="reveal">${esc(t.about.title)}<span class="wave" aria-hidden="true">🌿</span></h2>
      ${t.about.paragraphs.map(p => `<p class="reveal">${esc(p)}</p>`).join('')}
      <div class="tabs reveal" data-tabs>
        <div class="tab-list" role="tablist">${t.about.tabs.map((tab, i) => `<button role="tab" type="button" id="tab-${tab.id}" aria-controls="panel-${tab.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(tab.label)}</button>`).join('')}<span class="tab-ink" aria-hidden="true"></span></div>
        ${t.about.tabs.map((tab, i) => `<div class="tab-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}" ${i ? 'hidden' : ''}>${tab.html}</div>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="bamboo-quote">
  <div class="wrap">
    <div class="bamboo-grow" aria-hidden="true" data-grow><i></i><i></i><i></i><i></i><i></i></div>
    <blockquote class="reveal"><p>${esc(t.bamboo.quote)}</p><footer class="hand">${esc(t.bamboo.sign)}</footer></blockquote>
  </div>
</section>

<section class="section services" id="services">
  <div class="wrap">
    <div class="section-head">${kicker(t.services.kicker, '02')}<h2 class="reveal">${esc(t.services.title)}</h2><p class="lead reveal">${esc(t.services.lead)}</p></div>
    <div class="mode-cards">${t.services.cards.map(c => `
      <article class="mode-card reveal" data-tilt>
        <div class="mode-media">${img(u, c.img, '', '', '(min-width: 900px) 45vw, 100vw', false, c.img.startsWith('consulta') ? 'consulta' : 'photos')}</div>
        <div class="mode-body"><span class="tag">${esc(c.tag)}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>
      </article>`).join('')}
    </div>
    <h3 class="who-title reveal">${esc(t.services.whoTitle)} <span class="pill">${esc(t.services.duration)}</span></h3>
    <ul class="who-grid">${t.services.who.map((w, i) => `<li class="who-card reveal" style="--d:${i}"><span class="who-ico">${ICONS[w.icon]}</span><h4>${esc(w.title)}</h4><p>${esc(w.text)}</p></li>`).join('')}</ul>
  </div>
</section>

<section class="section areas" id="areas">
  <div class="areas-bg">${img(u, 'fulles', '', '', '100vw')}</div>
  <div class="wrap">
    <div class="section-head section-head--light">${kicker(t.areas.kicker, '03')}<h2 class="reveal">${esc(t.areas.title)}</h2><p class="lead reveal">${esc(t.areas.lead)}</p></div>
    <div class="areas-box" data-areas>
      <div class="area-chips" role="tablist" aria-label="${esc(t.areas.kicker)}">${t.areas.items.map((a, i) => `<button type="button" role="tab" class="area-chip" aria-selected="${i === 0}" aria-controls="area-panel" data-text="${esc(a.text)}" style="--c:var(--dot-${(i % 5) + 1})">${esc(a.name)}</button>`).join('')}</div>
      <div class="area-panel" id="area-panel" role="tabpanel" aria-live="polite"><h3 data-area-title>${esc(t.areas.items[0].name)}</h3><p data-area-text>${esc(t.areas.items[0].text)}</p></div>
    </div>
  </div>
</section>

<section class="section process" id="process">
  <div class="wrap">
    <div class="section-head">${kicker(t.process.kicker, '04')}<h2 class="reveal">${esc(t.process.title)}</h2></div>
    <ol class="steps" data-steps><span class="steps-line" aria-hidden="true"><span data-steps-fill></span></span>${t.process.steps.map((s, i) => `<li class="step reveal" style="--d:${i}"><span class="step-node">${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
    <p class="center reveal"><a class="btn" href="#contact">${esc(t.hero.cta1)} ${ARROW}</a></p>
  </div>
</section>

<section class="section space" id="space">
  <div class="wrap space-head">
    <div>${kicker(t.space.kicker, '05')}<h2 class="reveal">${esc(t.space.title)}</h2></div>
    <p class="reveal">${esc(t.space.text)}</p>
  </div>
  <div class="gallery" data-gallery tabindex="0" aria-label="${esc(t.space.title)}">
    ${t.space.alts.map((a, i) => `<figure class="gallery-item">${img(u, `consulta-${i + 1}`, a, '', '(min-width: 900px) 40vw, 80vw', false, 'consulta')}</figure>`).join('')}
  </div>
  <div class="wrap gallery-progress" aria-hidden="true"><span data-gallery-bar></span></div>
</section>

<section class="section breathe" id="breathe">
  <div class="wrap breathe-grid">
    <div>
      ${kicker(t.breathe.kicker, '06')}
      <h2 class="reveal">${esc(t.breathe.title)}</h2>
      <p class="reveal">${esc(t.breathe.text)}</p>
      <button type="button" class="btn" data-breathe-btn>${esc(t.breathe.start)}</button>
    </div>
    <div class="breathe-stage" data-breathe>
      <div class="breathe-ring"></div>
      <div class="breathe-circle"><span data-breathe-label>${esc(t.breathe.ready)}</span><small data-breathe-count></small></div>
      ${LOGO.replace('class="logo-mark"', 'class="logo-mark breathe-logo"')}
    </div>
  </div>
</section>

<section class="section reviews" id="reviews">
  <div class="wrap">
    <div class="section-head">${kicker(t.reviews.kicker, '07')}<h2 class="reveal">${esc(t.reviews.title)}</h2></div>
    <div class="carousel reveal" data-carousel>
      <div class="carousel-track">${t.reviews.items.map((r, i) => `
        <figure class="review" ${i ? 'aria-hidden="true"' : ''}><span class="review-mark" aria-hidden="true">“</span><blockquote><p>${esc(r.text)}</p></blockquote><figcaption><span class="stars" aria-label="5/5">★★★★★</span> ${esc(r.author)}</figcaption></figure>`).join('')}
      </div>
      <div class="carousel-ctrl">
        <button type="button" data-prev aria-label="${esc(t.reviews.prev)}">←</button>
        <div class="dots">${t.reviews.items.map((_, i) => `<button type="button" data-dot="${i}" aria-label="${i + 1}" ${i ? '' : 'aria-current="true"'}></button>`).join('')}</div>
        <button type="button" data-next aria-label="${esc(t.reviews.next)}">→</button>
      </div>
    </div>
    <p class="note center">${esc(t.reviews.note)}</p>
  </div>
</section>

<section class="section blog-preview" id="blog">
  <div class="wrap">
    <div class="section-head">${kicker(t.blog.kicker, '08')}<h2 class="reveal">${esc(t.blog.title)}</h2><p class="lead reveal">${esc(t.blog.lead)}</p></div>
    <div class="post-grid">${latest.map(p => postCard(p, l, u)).join('')}</div>
    <p class="center"><a class="btn btn-ghost-dark" href="${u(pagePath(l, 'blog'))}">${esc(t.blog.all)} ${ARROW}</a></p>
  </div>
</section>

<section class="section insta" id="instagram">
  <div class="wrap insta-grid">
    <div>
      ${kicker(t.instagram.kicker, '♥')}
      <h2 class="reveal">${esc(t.instagram.title)}</h2>
      <p class="reveal">${esc(t.instagram.text)}</p>
      <a class="btn" href="https://www.instagram.com/${site.instagram}/" target="_blank" rel="noopener">${IG} ${esc(t.instagram.cta)}</a>
    </div>
    <div class="insta-card reveal" data-insta>
      <div class="insta-head"><span class="insta-avatar">${LOGO}</span><div><strong>@${site.instagram}</strong><small>Alba Peñas · ${esc(t.footer.role)}</small></div></div>
      <div class="insta-grid-ph">${['brots', 'planteta', 'diari', 'llac', 'fulles', 'mans'].map(n => `<span>${img(u, n, '', '', '200px')}</span>`).join('')}</div>
      ${site.beholdFeedId ? `<button type="button" class="btn btn-small" data-insta-load>${esc(t.instagram.load)}</button><p class="note">${esc(t.instagram.consent)}</p>` : ''}
    </div>
  </div>
</section>

<section class="section faq" id="faq">
  <div class="wrap faq-grid">
    <div>${kicker(t.faq.kicker, '09')}<h2 class="reveal">${esc(t.faq.title)}</h2></div>
    <div class="faq-list">${t.faq.items.map(f => `<details class="reveal"><summary>${esc(f.q)}<span class="faq-ico" aria-hidden="true"></span></summary><div><p>${esc(f.a)}</p></div></details>`).join('')}</div>
  </div>
</section>

<section class="section contact" id="contact">
  <div class="wrap contact-grid">
    <div class="contact-copy">
      ${kicker(t.contact.kicker, '10')}
      <h2 class="reveal">${esc(t.contact.title)}</h2>
      <p class="lead reveal">${esc(t.contact.lead)}</p>
      <ul class="contact-direct">
        <li><a href="mailto:${site.email}">${MAIL}${site.email}</a></li>
        <li><a href="https://www.instagram.com/${site.instagram}/" target="_blank" rel="noopener">${IG}@${site.instagram}</a></li>
        ${site.phone ? `<li><a href="tel:${site.phone.replace(/\s/g, '')}">${site.phone}</a></li>` : ''}
      </ul>
      <p class="crisis">${t.contact.crisis}</p>
    </div>
    <form class="form reveal" name="contacte" method="POST" action="${u(pagePath(l, 'thanks'))}" data-netlify="true" netlify-honeypot="bot-field" data-form>
      <input type="hidden" name="form-name" value="contacte">
      <input type="hidden" name="idioma" value="${l}">
      <p class="hp"><label>Bot <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <div class="field"><input id="f-name" name="nom" type="text" autocomplete="name" required placeholder=" "><label for="f-name">${esc(t.contact.name)}</label></div>
      <div class="field-row">
        <div class="field"><input id="f-email" name="email" type="email" autocomplete="email" required placeholder=" "><label for="f-email">${esc(t.contact.email)}</label></div>
        <div class="field"><input id="f-phone" name="telefon" type="tel" autocomplete="tel" placeholder=" "><label for="f-phone">${esc(t.contact.phone)}</label></div>
      </div>
      <fieldset class="choice"><legend>${esc(t.contact.mode)}</legend>${t.contact.modeOptions.map((o, i) => `<label><input type="radio" name="modalitat" value="${esc(o)}" ${i === 0 ? 'required' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>
      <fieldset class="choice"><legend>${esc(t.contact.forWhom)}</legend>${t.contact.forOptions.map((o, i) => `<label><input type="radio" name="per_a_qui" value="${esc(o)}" ${i === 0 ? 'required' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>
      <div class="field"><textarea id="f-msg" name="missatge" rows="5" required placeholder=" " maxlength="1500" data-count></textarea><label for="f-msg">${esc(t.contact.message)}</label><small class="field-help">${esc(t.contact.messagePh)} <span data-counter>0/1500</span></small></div>
      <label class="consent"><input type="checkbox" name="consentiment" value="si" required><span>${t.contact.consent.replace('{privacy}', u(pagePath(l, 'privacy')))}</span></label>
      <button class="btn btn-submit" type="submit" data-sending="${esc(t.contact.sending)}">${esc(t.contact.submit)} ${ARROW}</button>
    </form>
  </div>
</section>`;

  const jsonld = [{
    '@context': 'https://schema.org', '@type': 'MedicalBusiness', '@id': site.siteUrl + '/#practice',
    name: site.name, url: site.siteUrl + langBase(l), email: site.email, description: t.meta.description,
    medicalSpecialty: 'Psychiatric', image: site.siteUrl + '/assets/img/og-image.jpg',
    areaServed: [{ '@type': 'City', name: 'Gavà' }, { '@type': 'AdministrativeArea', name: 'Baix Llobregat' }, { '@type': 'Country', name: 'España' }],
    availableLanguage: ['ca', 'es'], sameAs: [`https://www.instagram.com/${site.instagram}/`],
    founder: { '@type': 'Person', name: site.legalName, jobTitle: t.footer.role,
      hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Col·legiada COPC', identifier: site.colegiada },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universitat Ramon Llull' } }
  }, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.siteUrl + langBase(l), inLanguage: l },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }];

  write(current + 'index.html', layout({ l, current, title: t.meta.title, description: t.meta.description, alternates, body, jsonld, isHome: true, bodyClass: 'is-home dark-hero' }));
}

function postCard(p, l, u) {
  const t = T[l], tr = p.tr[l];
  return `<article class="post-card reveal">
  <a href="${u(tr.url)}" class="post-link">
    <div class="post-media">${img(u, p.image, tr.alt || '', '', '(min-width: 900px) 33vw, 100vw')}</div>
    <div class="post-body"><p class="post-meta"><time datetime="${p.date}">${fmtDate(p.date, l)}</time> · ${p.minutes} ${esc(t.blog.minutes)}</p><h3>${esc(tr.title)}</h3><p>${esc(tr.description)}</p><span class="post-more">${esc(t.blog.readMore)} ${ARROW}</span></div>
  </a></article>`;
}

/* ---------- blog ---------- */
function blogIndex(l) {
  const t = T[l], current = pagePath(l, 'blog'), u = linker(current);
  const alternates = Object.fromEntries(LANGS.map(x => [x, pagePath(x, 'blog')]));
  const list = posts.filter(p => p.tr[l]);
  const body = `<section class="page-hero"><div class="wrap"><p class="kicker"><span class="kicker-num">${MARK}</span>${esc(t.blog.kicker)}</p><h1>${esc(t.blog.title)}</h1><p class="lead">${esc(t.blog.lead)}</p></div></section>
<section class="section"><div class="wrap"><div class="post-grid">${list.map(p => postCard(p, l, u)).join('')}</div></div></section>`;
  write(current + 'index.html', layout({ l, current, title: t.meta.blogTitle, description: t.meta.blogDescription, alternates, body,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: t.meta.blogTitle, url: site.siteUrl + current, inLanguage: l }] }));
}

function blogPost(p, l) {
  const t = T[l], tr = p.tr[l], current = tr.url, u = linker(current);
  const alternates = Object.fromEntries(LANGS.filter(x => p.tr[x]).map(x => [x, p.tr[x].url]));
  const others = posts.filter(o => o !== p && o.tr[l]).slice(0, 2);
  const body = `<article class="post">
  <header class="post-hero">
    <div class="post-hero-media">${img(u, p.image, tr.alt || '', '', '100vw', true)}</div>
    <div class="wrap narrow"><a class="back" href="${u(pagePath(l, 'blog'))}">← ${esc(t.blog.back)}</a><h1>${esc(tr.title)}</h1><p class="post-meta"><time datetime="${p.date}">${fmtDate(p.date, l)}</time> · ${p.minutes} ${esc(t.blog.minutes)} · Alba Peñas</p></div>
  </header>
  <div class="wrap narrow prose">${tr.html}</div>
  <aside class="wrap narrow post-cta"><div><h2>${esc(t.blog.ctaTitle)}</h2><p>${esc(t.blog.ctaText)}</p></div><a class="btn" href="${u(langBase(l))}#contact">${esc(t.blog.ctaBtn)} ${ARROW}</a></aside>
</article>
${others.length ? `<section class="section"><div class="wrap"><h2 class="center">${esc(t.blog.more)}</h2><div class="post-grid post-grid--2">${others.map(o => postCard(o, l, u)).join('')}</div></div></section>` : ''}`;
  write(current + 'index.html', layout({ l, current, title: `${tr.title} · ${site.name}`, description: tr.description, alternates, body, bodyClass: 'dark-hero',
    ogImage: `/assets/img/photos/${p.image}-1600.webp`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: tr.title, description: tr.description, datePublished: p.date, inLanguage: l,
      image: `${site.siteUrl}/assets/img/photos/${p.image}-1600.webp`, mainEntityOfPage: site.siteUrl + current,
      author: { '@type': 'Person', name: site.legalName, jobTitle: t.footer.role }, publisher: { '@type': 'Organization', name: site.name } }] }));
}

/* ---------- pàgines simples ---------- */
function simplePage(l, key, file) {
  const t = T[l], current = pagePath(l, key), u = linker(current);
  const alternates = Object.fromEntries(LANGS.map(x => [x, pagePath(x, key)]));
  const { data, body } = parseFront(fill(fs.readFileSync(path.join(ROOT, 'content/legal', `${file}.${l}.md`), 'utf8'), l));
  const html = `<section class="page-hero page-hero--small"><div class="wrap narrow"><h1>${esc(data.title)}</h1></div></section><section class="section section--tight"><div class="wrap narrow prose">${marked.parse(body)}</div></section>`;
  write(current + 'index.html', layout({ l, current, title: `${data.title} · ${site.name}`, description: data.description, alternates, body: html, bodyClass: 'is-legal' }));
}

function thanks(l) {
  const t = T[l], current = pagePath(l, 'thanks'), u = linker(current);
  const alternates = Object.fromEntries(LANGS.map(x => [x, pagePath(x, 'thanks')]));
  const body = `<section class="page-hero page-hero--center"><div class="wrap narrow">${LOGO.replace('class="logo-mark"', 'class="logo-mark big-logo"')}<h1>${esc(t.thanks.title)}</h1><p class="lead">${esc(t.thanks.text)}</p><a class="btn" href="${u(langBase(l))}">${esc(t.thanks.back)}</a></div></section>`;
  write(current + 'index.html', layout({ l, current, title: `${t.thanks.title} · ${site.name}`, description: t.thanks.text, alternates, body }).replace('<head>', '<head>\n<meta name="robots" content="noindex">'));
}

function notFound() {
  const l = DEFAULT, t = T[l], current = '/404.html';
  const body = `<section class="page-hero page-hero--center"><div class="wrap narrow">${LOGO.replace('class="logo-mark"', 'class="logo-mark big-logo"')}<h1>${LANGS.map(x => esc(T[x].notFound.title)).slice(0, 2).join(' · ')}</h1><p class="lead">${esc(t.notFound.text)}</p><p>${LANGS.map(x => `<a class="btn btn-ghost-dark" href="${langBase(x)}">${esc(T[x].notFound.back)}</a>`).join(' ')}</p></div></section>`;
  write('404.html', layout({ l, current: '/', title: `404 · ${site.name}`, description: t.notFound.text, alternates: {}, body }).replace('<head>', '<head>\n<meta name="robots" content="noindex">'));
}

/* ---------- sitemap i robots ---------- */
function sitemap() {
  const groups = [Object.fromEntries(LANGS.map(x => [x, langBase(x)])), Object.fromEntries(LANGS.map(x => [x, pagePath(x, 'blog')]))];
  for (const p of posts) groups.push(Object.fromEntries(LANGS.filter(x => p.tr[x]).map(x => [x, p.tr[x].url])));
  for (const k of ['legal', 'privacy', 'cookies']) groups.push(Object.fromEntries(LANGS.map(x => [x, pagePath(x, k)])));
  const urls = groups.flatMap(g => Object.values(g).map(loc => `  <url><loc>${site.siteUrl}${loc}</loc><lastmod>${BUILD_DATE}</lastmod>${Object.entries(g).map(([x, h]) => `<xhtml:link rel="alternate" hreflang="${x}" href="${site.siteUrl}${h}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${site.siteUrl}${g[DEFAULT] || Object.values(g)[0]}"/></url>`));
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}/sitemap.xml\n`);
}

/* ---------- execució ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'));
for (const l of LANGS) {
  home(l); blogIndex(l);
  for (const p of posts) if (p.tr[l]) blogPost(p, l);
  simplePage(l, 'legal', 'legal'); simplePage(l, 'privacy', 'privacy'); simplePage(l, 'cookies', 'cookies');
  thanks(l);
}
notFound();
sitemap();
console.log(`✔ Web generada a dist/ (${LANGS.length} idiomes, ${posts.length} articles${PREVIEW ? ', mode previsualització' : ''})`);
