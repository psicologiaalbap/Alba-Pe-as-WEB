/* Alba Peñas Psicologia — interaccions */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.SITE || {};

  /* ---------- capçalera: estat en fer scroll ---------- */
  const header = $('[data-header]');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle('is-scrolled', y > 40);
    header?.classList.toggle('is-hidden', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
    document.body.classList.toggle('at-top', y < innerHeight * 0.6);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- menú ---------- */
  const menu = $('[data-menu]'), btn = $('[data-menu-btn]'), preview = $('[data-menu-preview]');
  const label = btn && $('.menu-btn__label', btn);
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    label.textContent = open ? label.dataset.close : label.dataset.open;
    if (open) setTimeout(() => $('a', menu)?.focus({ preventScroll: true }), 350);
  };
  btn?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  menu?.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
  $$('.menu-nav a').forEach(a => {
    const swap = () => {
      if (!preview || preview.getAttribute('src') === a.dataset.preview) return;
      preview.classList.add('is-swapping');
      setTimeout(() => { preview.src = a.dataset.preview; preview.onload = () => preview.classList.remove('is-swapping'); }, 180);
    };
    a.addEventListener('mouseenter', swap); a.addEventListener('focus', swap);
  });

  /* ---------- el logo porta a dalt de tot ---------- */
  $$('[data-home-link]').forEach(a => a.addEventListener('click', e => {
    if (a.getAttribute('href') !== '#top') return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) setMenu(false);
    scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
  }));

  /* ---------- aparició en fer scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, [data-grow]').forEach(el => io.observe(el));

  /* ---------- navegació bambú + seccions actives ---------- */
  const nav = $('[data-bamboo-nav]'), fill = $('[data-bamboo-fill]');
  if (nav) {
    const nodes = $$('a', nav);
    const secs = nodes.map(n => document.getElementById(n.dataset.node)).filter(Boolean);
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      fill.style.height = `${Math.min(100, (scrollY / max) * 100)}%`;
      let active = null;
      secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.45) active = s.id; });
      nodes.forEach(n => n.classList.toggle('is-active', n.dataset.node === active));
    };
    addEventListener('scroll', update, { passive: true }); update();
  }


  /* ---------- parallax hero ---------- */
  const heroImg = $('.hero-img');
  if (heroImg && !reduced) addEventListener('scroll', () => { if (scrollY < innerHeight) heroImg.style.setProperty('--parallax', `${scrollY * 0.25}px`); }, { passive: true });

  /* ---------- com et sents ---------- */
  const moodMsg = $('[data-mood-msg]');
  $$('[data-mood] .chip').forEach(c => c.addEventListener('click', () => {
    const on = c.getAttribute('aria-pressed') !== 'true';
    $$('[data-mood] .chip').forEach(x => x.setAttribute('aria-pressed', 'false'));
    c.setAttribute('aria-pressed', on);
    moodMsg.classList.remove('is-on');
    setTimeout(() => { moodMsg.textContent = on ? c.dataset.msg : ''; moodMsg.classList.toggle('is-on', on); }, 150);
  }));

  /* ---------- pestanyes (sobre mi) ---------- */
  $$('[data-tabs]').forEach(box => {
    const tabs = $$('[role="tab"]', box), ink = $('.tab-ink', box);
    const moveInk = t => { ink.style.left = `${t.offsetLeft}px`; ink.style.width = `${t.offsetWidth}px`; ink.style.top = `${t.offsetTop}px`; ink.style.height = `${t.offsetHeight}px`; };
    const select = t => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
      moveInk(t);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); }
      });
    });
    const sel = () => moveInk(tabs.find(t => t.getAttribute('aria-selected') === 'true'));
    addEventListener('resize', sel); document.fonts?.ready.then(sel); sel();
  });

  /* ---------- àrees ---------- */
  $$('[data-areas]').forEach(box => {
    const panel = $('.area-panel', box), title = $('[data-area-title]', box), text = $('[data-area-text]', box);
    $$('.area-chip', box).forEach(c => c.addEventListener('click', () => {
      $$('.area-chip', box).forEach(x => x.setAttribute('aria-selected', x === c));
      title.textContent = c.textContent; text.textContent = c.dataset.text;
      panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap');
      if (innerWidth < 900) panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    }));
  });

  /* ---------- procés: línia que creix ---------- */
  const steps = $('[data-steps]');
  if (steps) {
    const fillEl = $('[data-steps-fill]', steps), items = $$('.step', steps);
    const upd = () => {
      const r = steps.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.2)));
      fillEl.style.width = `${p * 100}%`;
      steps.style.setProperty('--fill', `${p * 100}%`);
      fillEl.style.height = innerWidth < 900 ? `${p * 100}%` : '';
      items.forEach((it, i) => it.classList.toggle('is-lit', p >= (i / items.length) + 0.05));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ---------- galeria arrossegable ---------- */
  $$('[data-gallery]').forEach(g => {
    const bar = $('[data-gallery-bar]');
    let down = false, sx = 0, sl = 0, moved = false;
    g.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = g.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; g.classList.add('is-dragging'); } g.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; g.classList.remove('is-dragging'); });
    g.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);
    g.addEventListener('keydown', e => { if (e.key === 'ArrowRight') g.scrollBy({ left: 300, behavior: 'smooth' }); if (e.key === 'ArrowLeft') g.scrollBy({ left: -300, behavior: 'smooth' }); });
    const upd = () => { const max = g.scrollWidth - g.clientWidth; const vis = g.clientWidth / g.scrollWidth; bar.style.width = `${Math.max(vis, (g.scrollLeft / (max || 1)) * (1 - vis) + vis) * 100}%`; };
    g.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });

  /* ---------- respiració: el cercle (inspira 5 · pausa 3 · espira 5 · pausa 3, x5) ---------- */
  const side = $('[data-breathe2]');
  if (side) {
    const wheel = $('[data-wheel]', side), btn = $('[data-b-btn]', side);
    const lab = $('[data-b-label]', side), big = $('[data-b-big]', side), small = $('[data-b-small]', side), roundP = $('[data-b-round]', side);
    const L = side.dataset.labels.split('|');
    const phases = [['is-inhale', 5], ['is-hold1', 3], ['is-exhale', 5], ['is-hold2', 3]];
    const segs = $$('[data-seg]', wheel), cards = $$('[data-step]');
    let running = false, timers = [], round = 0;
    const clear = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; };
    const mark = (n) => { segs.forEach(sg => sg.classList.toggle('is-now', +sg.dataset.seg === n)); cards.forEach(c => c.classList.toggle('is-now', +c.dataset.step === n)); };
    const stop = (done) => {
      running = false; clear(); wheel.className = 'breathe-wheel'; mark(0);
      lab.textContent = ''; big.textContent = '×5'; small.textContent = side.dataset.reps;
      roundP.textContent = done ? side.dataset.done : ''; btn.textContent = side.dataset.start;
    };
    const run = (i = 0) => {
      if (!running) return;
      if (i === 0) round++;
      if (round > 5) return stop(true);
      const [cls, sec] = phases[i];
      wheel.className = 'breathe-wheel is-running ' + cls; mark(i + 1);
      lab.textContent = L[i]; small.textContent = ''; roundP.textContent = side.dataset.round.replace('{n}', round);
      let left = sec; big.textContent = left;
      const iv = setInterval(() => { left--; if (left > 0) big.textContent = left; }, 1000); timers.push(iv);
      timers.push(setTimeout(() => { clearInterval(iv); run((i + 1) % phases.length); }, sec * 1000));
    };
    btn.addEventListener('click', () => { if (running) return stop(false); running = true; round = 0; btn.textContent = side.dataset.stop; run(0); });
  }

  /* ---------- carrusel d'opinions ---------- */
  $$('[data-carousel]').forEach(c => {
    const items = $$('.review', c), dots = $$('[data-dot]', c);
    let i = 0, auto;
    const go = n => {
      i = (n + items.length) % items.length;
      items.forEach((it, k) => { it.classList.toggle('is-active', k === i); it.setAttribute('aria-hidden', k !== i); });
      dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
    };
    const restart = () => { clearInterval(auto); if (!reduced) auto = setInterval(() => go(i + 1), 9000); };
    $('[data-prev]', c).addEventListener('click', () => { go(i - 1); restart(); });
    $('[data-next]', c).addEventListener('click', () => { go(i + 1); restart(); });
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); restart(); }));
    let tx = 0;
    c.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    c.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); restart(); } });
    c.addEventListener('mouseenter', () => clearInterval(auto)); c.addEventListener('mouseleave', restart);
    go(0); restart();
  });

  /* ---------- FAQ: només una oberta ---------- */
  const faqs = $$('.faq-list details');
  faqs.forEach(d => d.addEventListener('toggle', () => { if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; }); }));

  /* ---------- formulari ---------- */
  $$('[data-form]').forEach(f => {
    const ta = $('[data-count]', f), counter = $('[data-counter]', f);
    ta?.addEventListener('input', () => { counter.textContent = `${ta.value.length}/${ta.maxLength}`; });
    f.addEventListener('submit', () => { const b = $('.btn-submit', f); b.disabled = true; b.firstChild.textContent = b.dataset.sending + ' '; });
  });

  /* ---------- targetes amb lleuger relleu ---------- */
  if (!reduced && matchMedia('(hover: hover)').matches) $$('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => { const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`; });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* ---------- Instagram (només amb consentiment) ---------- */
  const loadIg = $('[data-insta-load]');
  loadIg?.addEventListener('click', () => {
    const box = $('[data-insta]');
    box.innerHTML = `<behold-widget feed-id="${S.behold}"></behold-widget>`;
    const s = document.createElement('script'); s.type = 'module'; s.src = 'https://w.behold.so/widget.js'; document.head.appendChild(s);
  });

  /* ---------- fulla que cau en clicar el logo ---------- */
  if (!reduced) $$('.brand .logo-mark').forEach(logo => logo.closest('.brand').addEventListener('mouseenter', () => {
    const leaf = document.createElement('span');
    leaf.className = 'falling-leaf';
    const r = logo.getBoundingClientRect();
    leaf.style.left = `${r.left + r.width * .7}px`; leaf.style.top = `${r.top + r.height * .3}px`;
    document.body.appendChild(leaf); setTimeout(() => leaf.remove(), 2600);
  }));
})();
