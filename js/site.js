/* Confluxe "Scale Meets Soul" v2: motion per DESIGN.md */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tileSize = () => Math.max(28, Math.min(64, innerWidth * .04));
  const C = { signal: '#ff3d22', cream: '#fcf9f3', ink: '#1c1c1c', maroon: '#733534', brown: '#361e1c', teal: '#9fc9cb' };
  const DPR = Math.min(devicePixelRatio || 1, 2);

  /* ================= ground: a soft colour fade per chapter ================= */
  const setGround = name => { if (!C[name]) return; root.dataset.g = name; root.style.setProperty('--nav-bg', C[name]); };

  /* ================= preloader: a red panel slides away ================= */
  let seen = false; try { seen = sessionStorage.getItem('cx-pre') === '1'; sessionStorage.setItem('cx-pre', '1'); } catch (e) {}
  const begin = () => { root.classList.add('loaded'); $('.hero [data-lines]').classList.add('in'); startSlides(); };
  if (reduce || seen) { root.classList.add('pre-done'); requestAnimationFrame(begin); }
  else {
    const img = $('#heroImg');
    Promise.race([new Promise(r => img.complete ? r() : img.addEventListener('load', r, { once: true })), new Promise(r => setTimeout(r, 1500))])
      .then(() => setTimeout(() => { $('#preloader').classList.add('pre-out'); setTimeout(begin, 300); setTimeout(() => root.classList.add('pre-done'), 1100); }, 350));
  }

  /* ================= smooth scroll ================= */
  let lenis = null;
  if (!reduce && window.Lenis) { lenis = new Lenis({ lerp: .09 }); const loop = t => { lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  const goTo = y => lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const el = id.length > 1 && $(id); if (!el) return;
    e.preventDefault(); closeMenu(); goTo(el.getBoundingClientRect().top + scrollY);
  }));

  /* ================= tiles helper ================= */
  const makeTiles = (host, size) => {
    const r = host.getBoundingClientRect();
    const cols = Math.max(1, Math.ceil(r.width / size)), rows = Math.max(1, Math.ceil(r.height / size));
    const g = document.createElement('div'); g.className = 'tiles';
    g.style.gridTemplateColumns = `repeat(${cols},1fr)`; g.style.gridTemplateRows = `repeat(${rows},1fr)`;
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = document.createElement('i'); i.dataset.x = x; i.dataset.y = y; g.append(i); cells.push(i); }
    host.append(g); return { g, cells, cols, rows, w: r.width, h: r.height };
  };
  const scatter = (cells, span) => shuffle(cells.slice()).forEach((c, k) => c.style.transitionDelay = `${k / cells.length * span}s`);

  /* ================= hero: 5-photo crossfade slideshow ================= */
  const slides = ['hero-4', 'hero-1', 'hero-2', 'hero-3', 'hero-5'].map(n => `img/web/${n}.jpg`);
  slides.forEach(src => { const i = new Image(); i.src = src; });
  const stage = $('#heroStage'), heroImg = $('#heroImg'), bars = $$('.bars i'), slideNo = $('#slideNo'), pauseBtn = $('#slidePause');
  let cur = 0, timer = null, paused = reduce, heroVisible = true, busy = false;
  const SLIDE = 5000;
  const markBars = () => bars.forEach((b, i) => { b.classList.toggle('done', i < cur); b.classList.remove('now'); if (i === cur && !paused) { void b.offsetWidth; b.classList.add('now'); } });
  const show = next => {
    if (busy) return; busy = true;
    const url = slides[next], nx = document.createElement('img');
    nx.className = 'hero-img hero-next'; nx.alt = ''; nx.src = url; stage.append(nx);
    requestAnimationFrame(() => requestAnimationFrame(() => nx.classList.add('in')));
    setTimeout(() => { heroImg.src = url; setTimeout(() => { nx.remove(); busy = false; }, 80); }, 1500);
    cur = next; slideNo.textContent = String(cur + 1).padStart(2, '0'); markBars();
  };
  const schedule = () => { clearTimeout(timer); if (!paused && heroVisible) timer = setTimeout(() => { show((cur + 1) % slides.length); schedule(); }, SLIDE); };
  function startSlides() { root.style.setProperty('--slide', `${SLIDE / 1000}s`); markBars(); schedule(); }
  const setPaused = p => { paused = p; $('.hero').classList.toggle('paused', p); pauseBtn.setAttribute('aria-pressed', String(p)); pauseBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow'); markBars(); schedule(); };
  if (reduce) setPaused(true);
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; schedule(); }).observe($('.hero'));

  // photo drifts with the cursor
  let mx = 0, my = 0, sx = 0, sy = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });

  /* ================= reveal: quiet fade-up ================= */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .15 });
  $$('[data-pixel]').forEach(el => { if (!el.classList.contains('person')) rio.observe(el); });
  // founders replay their entrance every time they come into view
  const pio2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio > .25) e.target.classList.add('in');
    else if (!e.isIntersecting) e.target.classList.remove('in');
  }), { threshold: [0, .25] });
  $$('.person').forEach(el => pio2.observe(el));

  /* ================= count-up (ends on the exact printed text) ================= */
  const fmt = { '130': n => `$${n}Bn+`, '80': n => `${n}% +`, '420': n => `${n}M+` };
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, f = fmt[el.dataset.count], t0 = performance.now();
    const step = now => { const k = clamp((now - t0) / 1500); el.textContent = k < 1 ? f(Math.round(end * (1 - Math.pow(1 - k, 3)))) : el.dataset.text; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  if (!reduce) $$('[data-count]').forEach(el => cio.observe(el));

  /* ================= line-rise, labels, value cards, footer letters ================= */
  const fg = $('#fGiant'); fg.innerHTML = [...fg.textContent].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join('');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .25 });
  $$('[data-lines], .value, .label, #fGiant').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  /* ================= word-light ================= */
  $$('[data-words]').forEach(el => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); } }); c.replaceWith(f); }
      else if (c.nodeType === 1) walk(c);
    });
    walk(el);
  });
  const words = $$('[data-words] .w');

  /* ================= operating model: pixel art assembles per row ================= */
  const model = $('#capabilities'), rows = $$('#rows li'), art = $('#modelArt'), artNo = $('#modelNo'), artBox = $('.model-art');
  let active = -1;
  const drawArt = i => { artBox.classList.add('swap'); setTimeout(() => { art.src = `img/capabilities/pixel-bullet-${i + 1}.png`; artBox.classList.remove('swap'); }, 250); };
  const openRow = i => {
    if (i === active) return; active = i;
    rows.forEach((r, k) => { r.classList.toggle('open', k === i); r.querySelector('button').setAttribute('aria-expanded', String(k === i)); });
    artNo.textContent = String(i + 1).padStart(2, '0'); drawArt(i);
  };
  openRow(0);
  const pinned = () => getComputedStyle($('.model-pin')).position === 'sticky';
  rows.forEach((r, i) => r.querySelector('button').addEventListener('click', () => {
    if (pinned()) goTo(M.model.top + M.model.span * ((i + .5) / rows.length)); else openRow(i);
  }));

  /* ================= measurements (resize only) ================= */
  const sections = $$('main>section[data-g], footer[data-g]');
  const what = $('#what-we-are'), whatTrack = $('#whatTrack'), whatPin = $('.what-pin');
  const depthEls = $$('[data-depth]'), join = $('#careers'), joinFrame = $('#joinFrame'), joinVideo = $('#joinVideo');
  const numerals = $$('.panel .numeral');
  let M = {};
  const measure = () => {
    const y = scrollY, H = innerHeight;
    // the sideways ride: section height = scroll distance of the track
    const ride = getComputedStyle(whatPin).position === 'sticky';
    if (ride) { const over = Math.max(0, whatTrack.scrollWidth - innerWidth); what.style.setProperty('--ride', `${H + over}px`); M.whatOver = over; } else { what.style.removeProperty('--ride'); M.whatOver = 0; }
    M.secs = sections.map(s => { const r = s.getBoundingClientRect(); return { g: s.dataset.g, top: r.top + y, bottom: r.bottom + y }; });
    M.depth = depthEls.map(el => { el.style.transform = ''; const r = el.getBoundingClientRect(); return { el, c: r.top + y + r.height / 2, k: innerWidth < 760 ? 0 : parseFloat(el.dataset.depth) - 1 }; });
    M.words = words.map(w => { const r = w.getBoundingClientRect(); return r.top + y + r.height / 2; });
    const wr = what.getBoundingClientRect(); M.what = { top: wr.top + y, span: what.offsetHeight - H };
    const mr = model.getBoundingClientRect(); M.model = { top: mr.top + y, span: model.offsetHeight - H };
    const jr = join.getBoundingClientRect(); M.join = { top: jr.top + y, h: join.offsetHeight };
  };

  /* ================= the scroll frame ================= */
  const nav = $('#nav'), bar = $('#progress'); let lastY = scrollY, ground = '';
  const frame = () => {
    const y = scrollY, H = innerHeight, mid = y + H * .5, dir = y >= lastY ? 1 : -1;
    const sec = M.secs.find(s => mid >= s.top && mid < s.bottom);
    if (sec && sec.g !== ground) { ground = sec.g; setGround(sec.g, dir); }
    nav.classList.toggle('hide', y > lastY + 2 && y > H * .6); if (y < lastY - 2) nav.classList.remove('hide');
    nav.classList.toggle('solid', y > H * .85);
    lastY = y;
    bar.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - H))})`;
    words.forEach((w, i) => w.classList.toggle('lit', M.words[i] < y + H * .64));
    if (reduce) return;
    // sideways ride
    if (M.whatOver) { const p = clamp((y - M.what.top) / M.what.span); whatTrack.style.transform = `translate3d(${-p * M.whatOver}px,0,0)`; numerals.forEach((n, i) => n.style.transform = `translate3d(${(p * 4 - i) * -12}px,0,0)`); }
    // operating model rows follow the scroll
    if (pinned() && M.model.span > 0) openRow(Math.floor(clamp((y - M.model.top) / M.model.span, 0, .999) * rows.length));
    M.depth.forEach(d => { d.el.style.transform = `translate3d(0,${(mid - d.c) * -d.k}px,0)`; });
    const jp = clamp((y - M.join.top + H * .5) / (M.join.h - H * .5));
    joinFrame.style.setProperty('--ci', `${(1 - jp) * 10}%`); joinFrame.style.setProperty('--cs', 1.12 - jp * .12);
  };
  const refresh = () => { measure(); frame(); };
  if (lenis) lenis.on('scroll', frame); else addEventListener('scroll', frame, { passive: true });
  addEventListener('resize', refresh); addEventListener('load', refresh);
  document.fonts && document.fonts.ready.then(refresh);
  refresh();

  /* ================= per-frame: cursor + hero drift ================= */
  const tick = () => {
    if (!reduce) {
      if (scrollY < innerHeight) { sx += (mx - sx) * .06; sy += (my - sy) * .06; stage.style.transform = `translate3d(${sx * -36}px,${sy * -24}px,0) scale(1.02)`; }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  /* ================= join video plays only on screen ================= */
  new IntersectionObserver(([e]) => { if (reduce) return; e.isIntersecting ? joinVideo.play().catch(() => {}) : joinVideo.pause(); }, { threshold: .2 }).observe(joinFrame);

  /* ================= mobile menu ================= */
  const menuBtn = $('.menu-btn'), menu = $('#mobileMenu');
  function closeMenu() { if (menu.hidden) return; menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); lenis && lenis.start(); }
  menuBtn.addEventListener('click', () => { const open = menu.hidden; menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); lenis && (open ? lenis.stop() : lenis.start()); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
})();
