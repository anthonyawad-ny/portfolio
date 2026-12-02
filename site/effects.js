/*
 * Motion + interaction layer. Everything here is progressive:
 * - No JS: the page is fully readable and static.
 * - prefers-reduced-motion: no reveals, splits, canvas, cursor, or tilt; theme switch is instant.
 * - Touch devices: no cursor ring, tilt, or magnetic buttons.
 * - Cursor ring is subtle: it only shows (small, faint) over clickable elements.
 */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduce) root.classList.add('motion');

  /* ---------- Theme switch with circular reveal ---------- */
  const toggle = document.getElementById('theme-toggle');
  const store = {
    set(v) { try { localStorage.setItem('theme', v); } catch (e) {} },
  };
  const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function labelToggle() {
    const mode = current();
    toggle.dataset.mode = mode;
    toggle.setAttribute('aria-label', mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (toggle) {
    labelToggle();
    toggle.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      const apply = () => { root.dataset.theme = next; store.set(next); labelToggle(); };
      if (reduce || !document.startViewTransition) { apply(); return; }
      const r = toggle.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const t = document.startViewTransition(apply);
      t.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    });
  }

  /* ---------- Live New York clock ---------- */
  const clock = document.getElementById('nyc-time');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
    const tick = () => { clock.textContent = fmt.format(new Date()) + ' ET'; };
    tick();
    clock.parentElement.hidden = false;
    setInterval(tick, 15000);
  }

  /* ---------- Scroll progress ---------- */
  const bar = document.getElementById('progress');
  if (bar) {
    let queued = false;
    const update = () => {
      queued = false;
      const h = root.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  if (reduce) return; // everything below is motion

  /* ---------- Headline: words rise in ---------- */
  const heads = [...document.querySelectorAll('.hero h1, .hero .tagline')];
  if (heads.length) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          // Split on breaking whitespace only, so non-breaking spaces keep phrases together.
          n.textContent.split(/([ \t\r\n]+)/).forEach(part => {
            if (!part) return;
            if (/^[ \t\r\n]+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', i++);
            w.append(inner);
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.classList.contains('avatar')) {
          n.style.setProperty('--i', i++);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    };
    heads.forEach(h => { walk(h); h.classList.add('split'); });
    requestAnimationFrame(() => requestAnimationFrame(() => heads.forEach(h => h.classList.add('in'))));
  }

  /* ---------- Scroll reveals (staggered) ---------- */
  const SEL = [
    '.hero .lede', '.hero .actions', '.section-head > *', '.featured > li', '.also > li', '.now-list li',
    '.p-head > *', '.p-copy > *', '.flow', '.lab', '.http-pane', '.progress-board li', '.notebook', '.repo-card', '.checklist li',
    '.p-webcare .browser', '.portrait', '.about-copy > *', '.contact h2', '.contact p', '.contact .actions', '.signoff',
].join(',');
  const scrambleTargets = new WeakSet();
  if ('IntersectionObserver' in window) {
    const els = [...document.querySelectorAll(SEL)];
    els.forEach(el => {
      el.classList.add('reveal');
      const sibs = [...el.parentElement.children].filter(c => c.matches(SEL));
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 7) * 70 + 'ms');
      if (el.matches('.label, .section-head .label') && !el.children.length) scrambleTargets.add(el);
    });
    // Elements that start fully clipped never register as intersecting,
    // so they are triggered by their parent instead.
    const groups = new Map();
    els.forEach(el => {
      const target = el.matches('.p-num, .signoff') ? el.parentElement : el;
      if (!groups.has(target)) groups.set(target, []);
      groups.get(target).push(el);
    });
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      (groups.get(e.target) || []).forEach(el => {
        el.classList.add('shown');
        if (scrambleTargets.has(el)) scramble(el);
      });
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    groups.forEach((_, target) => io.observe(target));
  }

  /* ---------- Label decode effect ---------- */
  function scramble(el) {
    const final = el.textContent;
    const glyphs = '01<>/[]{}=+*#_';
    const total = 22;
    let frame = 0;
    const step = () => {
      frame++;
      const p = frame / total;
      el.textContent = [...final].map((ch, i) =>
        ch === ' ' || ch === '·' || i / final.length < p ? ch : glyphs[(Math.random() * glyphs.length) | 0]
      ).join('');
      if (frame < total) requestAnimationFrame(step); else el.textContent = final;
    };
    step();
  }

  /* ---------- Hero: particle field + tilt + spotlight ---------- */
  const hv = document.querySelector('.hero-visual');
  if (hv) {
    const cv = document.createElement('canvas');
    cv.className = 'hero-canvas';
    cv.setAttribute('aria-hidden', 'true');
    hv.append(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, running = false;
    const mouse = { x: -1e4, y: -1e4 };
    const pts = [];
    const size = () => {
      const r = hv.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const oldW = W || r.width, oldH = H || r.height;
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts.forEach(p => { p.x *= W / oldW; p.y *= H / oldH; });
    };
    size();
    const N = Math.round(Math.min(56, Math.max(26, (W * H) / 9000)));
    for (let i = 0; i < N; i++) {
      pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3 });
    }
    new ResizeObserver(size).observe(hv);

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
        if (d < 120 && d > 0.1) { p.x -= (dx / d) * 0.8; p.y -= (dy / d) * 0.8; }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 105) {
            ctx.strokeStyle = `rgba(243,239,230,${(1 - d / 105) * 0.2})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        const d = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        const hot = d < 170;
        if (hot) {
          ctx.strokeStyle = `rgba(240,106,67,${(1 - d / 170) * 0.55})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = hot ? `rgba(240,106,67,${1 - (d / 170) * 0.5})` : 'rgba(243,239,230,.5)';
        ctx.beginPath(); ctx.arc(p.x, p.y, hot ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
      }
      if (running) requestAnimationFrame(draw);
    };
    new IntersectionObserver(([e]) => {
      const was = running;
      running = e.isIntersecting && !document.hidden;
      if (running && !was) requestAnimationFrame(draw);
    }).observe(hv);

    if (fine) {
      hv.addEventListener('pointermove', e => {
        const r = hv.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        const px = mouse.x / r.width - 0.5, py = mouse.y / r.height - 0.5;
        hv.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
        hv.style.setProperty('--ry', (px * 10).toFixed(2) + 'deg');
        hv.style.setProperty('--mx', px.toFixed(3));
        hv.style.setProperty('--my', py.toFixed(3));
      });
      hv.addEventListener('pointerleave', () => {
        mouse.x = mouse.y = -1e4;
        hv.style.setProperty('--rx', '0deg'); hv.style.setProperty('--ry', '0deg');
        hv.style.setProperty('--mx', '0'); hv.style.setProperty('--my', '0');
      });
    }
  }

  if (!fine) return; // pointer-only effects below

  /* ---------- Cursor ring ---------- */
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(ring);
  let cx = 0, cy = 0, rx = 0, ry = 0, seen = false;
  addEventListener('pointermove', e => {
    cx = e.clientX; cy = e.clientY;
    if (!seen) { seen = true; rx = cx; ry = cy; ring.classList.add('on'); loop(); }
    ring.classList.toggle('hover', !!e.target.closest('a, button, select, .tile'));
  }, { passive: true });
  document.addEventListener('pointerleave', () => { seen = false; ring.classList.remove('on'); });
  function loop() {
    rx += (cx - rx) * 0.35; ry += (cy - ry) * 0.35;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    if (seen) requestAnimationFrame(loop);
  }

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('.btn, .theme-toggle').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
})();
