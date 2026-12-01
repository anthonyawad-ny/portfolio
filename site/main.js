/* Hero art + ambient loop handling. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Code-drawn fallback art: a node graph over a price path. Deterministic. ---- */
  const svg = document.getElementById('hero-fallback');
  if (svg) {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const W = 600, H = 720, ns = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };

    // grid
    for (let x = 0; x <= W; x += 40) el('line', { x1: x, y1: 0, x2: x, y2: H, class: 'g-grid' });
    for (let y = 0; y <= H; y += 40) el('line', { x1: 0, y1: y, x2: W, y2: y, class: 'g-grid' });

    // candles along a random walk
    let p = 430;
    const pts = [];
    for (let x = 20; x < W; x += 20) {
      const o = p; p += (rnd() - 0.52) * 46; p = Math.max(140, Math.min(620, p));
      const hi = Math.min(o, p) - rnd() * 22, lo = Math.max(o, p) + rnd() * 22;
      const up = p < o;
      el('line', { x1: x, y1: hi, x2: x, y2: lo, class: 'g-wick' });
      el('rect', { x: x - 5, y: Math.min(o, p), width: 10, height: Math.max(2, Math.abs(p - o)), class: up ? 'g-up' : 'g-down' });
      pts.push([x, p]);
    }
    el('polyline', { points: pts.map(q => q.join(',')).join(' '), class: 'g-path' });

    // a small graph of nodes (search / network motif)
    const nodes = Array.from({ length: 9 }, () => [60 + rnd() * 480, 70 + rnd() * 260]);
    nodes.forEach((a, i) => nodes.forEach((b, j) => {
      if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 190) el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'g-edge' });
    }));
    nodes.forEach((n, i) => el('circle', { cx: n[0], cy: n[1], r: i === 3 ? 7 : 4, class: i === 3 ? 'g-node g-hot' : 'g-node' }));
  }

  /* ---- Optional Higgsfield loop: only when motion is allowed and the file exists. ---- */
  const video = document.querySelector('.hero-loop');
  function setupVideo() {
    if (!video || !video.dataset.src) return;
    if (reduce.matches) { video.pause(); video.hidden = true; return; }
    if (!video.src) {
      video.src = video.dataset.src;
      video.addEventListener('loadeddata', () => { video.hidden = false; video.play().catch(() => {}); }, { once: true });
      video.addEventListener('error', () => video.remove(), { once: true });
      video.load();
    } else { video.hidden = false; video.play().catch(() => {}); }
  }
  setupVideo();
  reduce.addEventListener?.('change', setupVideo);

  /* ---- Highlight the nav link for the section in view. ---- */
  const links = [...document.querySelectorAll('.masthead nav a[href^="#"]')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const a = map.get(e.target.id);
      if (a && e.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
