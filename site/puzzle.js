/*
 * 8-puzzle replay: solves with A* + Manhattan distance in the browser,
 * so every frame, g, h and f shown on the page is computed, not hand-written.
 * 0 is the blank. Goal is 1..8 with the blank in the bottom-right corner.
 */
(function () {
  const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0];

  // Start boards. "classic" is the original site's two-move example.
  // Optimal lengths are checked by `npm test` (tools/verify-puzzle.cjs): 2, 8 and 20 moves.
  const PRESETS = {
    classic: [1, 2, 3, 4, 0, 6, 7, 5, 8],
    medium: [1, 2, 3, 8, 7, 5, 0, 4, 6],
    hard: [8, 7, 3, 1, 2, 6, 0, 5, 4],
  };

  function manhattan(b) {
    let h = 0;
    for (let i = 0; i < 9; i++) {
      const t = b[i];
      if (!t) continue;
      const g = t - 1;
      h += Math.abs(Math.floor(i / 3) - Math.floor(g / 3)) + Math.abs((i % 3) - (g % 3));
    }
    return h;
  }

  function tileDistance(b, i) {
    const t = b[i];
    if (!t) return 0;
    const g = t - 1;
    return Math.abs(Math.floor(i / 3) - Math.floor(g / 3)) + Math.abs((i % 3) - (g % 3));
  }

  function neighbors(b) {
    const z = b.indexOf(0);
    const r = Math.floor(z / 3), c = z % 3;
    const out = [];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr > 2 || nc < 0 || nc > 2) continue;
      const n = b.slice();
      n[z] = n[nr * 3 + nc];
      n[nr * 3 + nc] = 0;
      out.push(n);
    }
    return out;
  }

  function isSolvable(b) {
    const a = b.filter(Boolean);
    let inv = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) inv++;
    return inv % 2 === 0;
  }

  // Binary min-heap keyed on [f, h] (ties broken toward smaller h).
  class Heap {
    constructor() { this.a = []; }
    get size() { return this.a.length; }
    less(x, y) { return x.f < y.f || (x.f === y.f && x.h < y.h); }
    push(n) {
      const a = this.a; a.push(n);
      let i = a.length - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; }
    }
    pop() {
      const a = this.a, top = a[0], last = a.pop();
      if (a.length) {
        a[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1; let m = i;
          if (l < a.length && this.less(a[l], a[m])) m = l;
          if (r < a.length && this.less(a[r], a[m])) m = r;
          if (m === i) break;
          [a[i], a[m]] = [a[m], a[i]]; i = m;
        }
      }
      return top;
    }
  }

  function solve(start) {
    if (!isSolvable(start)) return null;
    const key = b => b.join('');
    const goalKey = key(GOAL);
    const best = new Map([[key(start), 0]]);
    const parent = new Map([[key(start), null]]);
    const heap = new Heap();
    heap.push({ b: start, g: 0, h: manhattan(start), f: manhattan(start) });
    let expanded = 0;
    while (heap.size) {
      const cur = heap.pop();
      const k = key(cur.b);
      if (cur.g > best.get(k)) continue; // stale entry
      expanded++;
      if (k === goalKey) {
        const path = [];
        for (let p = k; p !== null; p = parent.get(p)) path.push(p.split('').map(Number));
        return { path: path.reverse(), expanded };
      }
      for (const n of neighbors(cur.b)) {
        const nk = key(n), g = cur.g + 1;
        if (best.has(nk) && best.get(nk) <= g) continue;
        best.set(nk, g); parent.set(nk, k);
        const h = manhattan(n);
        heap.push({ b: n, g, h, f: g + h });
      }
    }
    return null;
  }

  function shuffled() {
    // Random walk from the goal keeps it solvable; retry until it's interesting.
    for (;;) {
      let b = GOAL.slice(), prev = null;
      for (let i = 0; i < 60; i++) {
        const opts = neighbors(b).filter(n => !prev || n.join('') !== prev);
        prev = b.join('');
        b = opts[Math.floor(Math.random() * opts.length)];
      }
      if (manhattan(b) >= 10) return b;
    }
  }

  // Exported for tests / Node verification.
  if (typeof module !== 'undefined') { module.exports = { solve, manhattan, isSolvable, PRESETS, GOAL }; return; }

  const lab = document.getElementById('puzzle-lab');
  if (!lab) return;
  const boardEl = document.getElementById('board');
  const $ = id => document.getElementById(id);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Build 8 tiles once; position them by grid slot so moves can animate.
  const tiles = {};
  for (let t = 1; t <= 8; t++) {
    const el = document.createElement('span');
    el.className = 'tile';
    el.style.setProperty('--n', t);
    el.innerHTML = `<b>${t}</b><i></i>`;
    boardEl.appendChild(el);
    tiles[t] = el;
  }

  let path = [], step = 0, timer = null;

  function render() {
    const b = path[step];
    const last = path.length - 1;
    b.forEach((t, i) => {
      if (!t) return;
      const el = tiles[t];
      el.style.setProperty('--r', Math.floor(i / 3));
      el.style.setProperty('--c', i % 3);
      const d = tileDistance(b, i);
      el.querySelector('i').textContent = d;
      el.classList.toggle('home', d === 0);
    });
    const h = manhattan(b);
    $('r-move').textContent = `${step} / ${last}`;
    $('r-g').textContent = step;
    $('r-h').textContent = h;
    $('r-f').textContent = step + h;
    const rows = [0, 3, 6].map(s => b.slice(s, s + 3).map(t => t || 'empty').join(', '));
    boardEl.setAttribute('aria-label', `Move ${step} of ${last}. Rows: ${rows.join(' / ')}`);
    boardEl.classList.toggle('solved', step === last);
    $('p-prev').disabled = step === 0;
    $('p-next').disabled = step === last;
    $('p-play').textContent = timer ? 'Pause' : step === last ? 'Replay ↺' : 'Play';
  }

  function stop() { clearInterval(timer); timer = null; }

  function countUp(el, to) {
    if (reduce.matches || to < 10) { el.textContent = to.toLocaleString(); return; }
    const t0 = performance.now(), dur = 700;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function load(start) {
    stop();
    const res = solve(start);
    path = res.path; step = 0;
    countUp($('r-nodes'), res.expanded);
    $('p-status').firstChild.textContent = `Shortest solution: ${path.length - 1} moves. A* explored `;
    render();
  }

  $('p-next').addEventListener('click', () => { stop(); if (step < path.length - 1) step++; render(); });
  $('p-prev').addEventListener('click', () => { stop(); if (step > 0) step--; render(); });
  $('p-play').addEventListener('click', () => {
    if (timer) { stop(); render(); return; }
    if (step === path.length - 1) step = 0;
    timer = setInterval(() => {
      if (step >= path.length - 1) { stop(); render(); return; }
      step++; render();
    }, reduce.matches ? 1100 : 650);
    render();
  });
  const preset = $('puzzle-preset');
  preset.addEventListener('change', () => load(PRESETS[preset.value]));
  $('p-shuffle').addEventListener('click', () => {
    if (!preset.querySelector('[value="custom"]')) preset.add(new Option('Shuffled puzzle', 'custom'));
    preset.value = 'custom';
    load(shuffled());
  });

  load(PRESETS.classic);
})();
