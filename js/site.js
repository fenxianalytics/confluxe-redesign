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
    const t = makeTiles(stage, tileSize() * 1.6), url = slides[next];
    const ar = 1920 / 1200, sar = t.w / t.h; let bw = t.w, bh = t.h, ox = 0, oy = 0;
    if (sar > ar) { bh = t.w / ar; oy = (t.h - bh) / 2; } else { bw = t.h * ar; ox = (t.w - bw) / 2; }
    t.cells.forEach(c => { c.style.backgroundImage = `url(${url})`; c.style.backgroundSize = `${bw}px ${bh}px`; c.style.backgroundPosition = `${ox - c.dataset.x * (t.w / t.cols)}px ${oy - c.dataset.y * (t.h / t.rows)}px`; });
    const cx0 = Math.random() < .5 ? 0 : t.cols, cy0 = Math.random() < .5 ? 0 : t.rows, max = Math.hypot(t.cols, t.rows);
    t.cells.forEach(c => c.style.transitionDelay = `${(Math.hypot(c.dataset.x - cx0, c.dataset.y - cy0) / max) * .75 + Math.random() * .12}s`);
    requestAnimationFrame(() => requestAnimationFrame(() => t.g.classList.add('go')));
    setTimeout(() => { heroImg.src = url; setTimeout(() => { t.g.remove(); busy = false; }, 60); }, 1350);
    cur = next; slideNo.textContent = String(cur + 1).padStart(2, '0'); markBars();
  };
  const schedule = () => { clearTimeout(timer); if (!paused && heroVisible) timer = setTimeout(() => { show((cur + 1) % slides.length); schedule(); }, SLIDE); };
  function startSlides() { root.style.setProperty('--slide', `${SLIDE / 1000}s`); markBars(); schedule(); }
  const setPaused = p => { paused = p; $('.hero').classList.toggle('paused', p); pauseBtn.setAttribute('aria-pressed', String(p)); pauseBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow'); markBars(); schedule(); };
  if (reduce) setPaused(true);
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; schedule(); }).observe($('.hero'));

  // pixel trail: the cursor leaves soft fading tiles on the hero
  const tc = $('#trail'), tx = tc.getContext('2d'), hero = $('.hero');
  let trail = [], trailOn = false, lastCell = '';
  const sizeTrail = () => { const r = hero.getBoundingClientRect(); tc.width = r.width * DPR; tc.height = r.height * DPR; };
  sizeTrail(); addEventListener('resize', sizeTrail);
  const trailCols = [C.signal, C.teal, C.cream, C.signal];
  hero.addEventListener('pointermove', e => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect(), sz = tileSize() * 1.2;
    const x = Math.floor((e.clientX - r.left) / sz), y = Math.floor((e.clientY - r.top) / sz), key = x + ',' + y;
    if (key === lastCell) return; lastCell = key;
    trail.push({ x: x * sz, y: y * sz, s: sz, c: trailCols[Math.random() * trailCols.length | 0], t: performance.now() });
    if (!trailOn) { trailOn = true; requestAnimationFrame(drawTrail); }
  });
  function drawTrail(now) {
    tx.clearRect(0, 0, tc.width, tc.height);
    trail = trail.filter(q => now - q.t < 800);
    trail.forEach(q => { const k = (now - q.t) / 800; tx.globalAlpha = (1 - k) * .55; tx.fillStyle = q.c; const sh = q.s * DPR * (1 - k * .4); tx.fillRect(q.x * DPR + (q.s * DPR - sh) / 2, q.y * DPR + (q.s * DPR - sh) / 2, sh, sh); });
    tx.globalAlpha = 1;
    if (trail.length) requestAnimationFrame(drawTrail); else { trailOn = false; tx.clearRect(0, 0, tc.width, tc.height); }
  }
  // pixel cursor
  const cursor = $('#cursor'); let pcx = -100, pcy = -100, pkx = -100, pky = -100;
  if (fine && !reduce) {
    addEventListener('pointermove', e => { pcx = e.clientX; pcy = e.clientY; cursor.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
    document.addEventListener('pointerover', e => cursor.classList.toggle('big', !!e.target.closest('a,button,.cat,.value,.stat,.panel,.step')));
  }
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

  /* ================= operating model: flowing timeline ================= */
  const flow = $('#flow'), steps = $$('.step'), flowFill = $('#flowFill');
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); sio.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px -8% 0px' });
  steps.forEach(el => sio.observe(el));

  /* ================= values: the cube icons light up ================= */
  const CUBES = {
    1: { n: 3, cells: [[0,0,.25],[1,0,.25],[2,0,.25],[0,1,.25],[1,1,1],[2,1,.25],[0,2,.25],[1,2,.25],[2,2,.25]], order: [4,0,1,2,5,8,7,6,3] },
    2: { n: 4, cells: [[0,0,.2],[1,0,.6],[2,0,.35],[3,0,1],[0,1,1],[1,1,.12],[2,1,.35],[3,1,.6],[0,2,.35],[1,2,.6],[2,2,1],[3,2,.12],[0,3,.6],[1,3,1],[2,3,.12],[3,3,.35]], order: [3,7,11,15,14,13,12,8,4,0,1,2,6,10,9,5] },
    3: { n: 5, diamond: true, cells: [[2,0,1],[1.25,.75,1],[2.75,.75,1],[.5,1.5,1],[2,1.5,1],[3.5,1.5,1],[2,3,1]], order: [0,1,2,3,4,5,6] },
    4: { n: 5, cells: [[0,4,1],[1,3,1],[1,4,.2],[2,2,1],[2,3,.3],[2,4,.2],[3,1,1],[3,2,.3],[3,3,.25],[3,4,.15],[4,0,1],[4,1,.4],[4,2,.3],[4,3,.2],[4,4,.15]], order: [0,2,1,5,4,3,9,8,7,6,14,13,12,11,10] },
  };
  $$('.cubes').forEach(box => {
    const k = CUBES[box.dataset.kind], step = 100 / k.n, size = k.diamond ? step * .72 : step * .78;
    box.innerHTML = k.cells.map((c, i) => {
      const pos = k.order.indexOf(i);
      return `<i class="cube${k.diamond ? ' dia' : ''}" style="left:${c[0] * step + (step - size) / 2}%;top:${c[1] * step + (step - size) / 2}%;width:${size}%;height:${size}%;--a:${c[2]};--d:${(pos / k.cells.length * 2.4).toFixed(2)}s"></i>`;
    }).join('');
  });
  const vio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { threshold: .3 });
  $$('.value').forEach(el => vio.observe(el));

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
    const fr = flow.getBoundingClientRect(); M.flow = { top: fr.top + y, h: fr.height };
    M.steps = steps.map(st => { const r = st.getBoundingClientRect(); return r.top + y + r.height / 2; });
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
    // timeline line fills as you scroll; the step crossing mid-screen lights up
    flowFill.style.transform = `scaleY(${clamp((mid - M.flow.top) / M.flow.h)})`;
    steps.forEach((st, i) => st.classList.toggle('on', Math.abs(M.steps[i] - mid) < H * .22));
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
      pkx += (pcx - pkx) * .3; pky += (pcy - pky) * .3; cursor.style.transform = `translate3d(${pkx}px,${pky}px,0)`;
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
