(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Stream the hinge band's sentence token by token, then show what follows it.
  document.querySelectorAll('[data-interlude-cut]').forEach(cut => {
    if (reduced || !('IntersectionObserver' in window)) return;
    const out = cut.querySelector('[data-cut-stream]');
    const full = out.textContent;
    const tokens = full.match(/\s*\S{1,4}/g) || [full];
    out.textContent = '';
    cut.classList.add('is-waiting');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      cut.classList.add('is-streaming');
      let i = 0;
      const tick = () => {
        out.textContent += tokens[i++];
        if (i < tokens.length) return setTimeout(tick, 45 + Math.random() * 55);
        setTimeout(() => { cut.classList.remove('is-waiting', 'is-streaming'); }, 1800);
      };
      tick();
    }, { threshold: 0.45 });
    io.observe(cut);
  });

  // 2. Conway's Game of Life. Every generation is computed once on load, so scroll can scrub both ways.
  const life = document.querySelector('[data-interlude-life]');
  if (!life) return;
  const grid = life.querySelector('[data-life-grid]');
  const count = life.querySelector('[data-life-count]');
  const COLS = 50, ROWS = 25, GENS = 360;
  // The visible grid is a window onto a larger board, so gliders fly off the edge instead of crashing into it.
  const PAD = 100, W = COLS + 2 * PAD, H = ROWS + 2 * PAD;
  let minX = W, maxX = -1, minY = H, maxY = -1;
  const rle = (src, x0, y0, board) => {
    let x = PAD + x0, y = PAD + y0, n = '';
    for (const ch of src) {
      if (/\d/.test(ch)) { n += ch; continue; }
      const k = n ? +n : 1; n = '';
      if (ch === 'b') x += k;
      else if (ch === 'o') {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x + k - 1);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        board.fill(1, y * W + x, y * W + x + k);
        x += k;
      } else if (ch === '$') { y += k; x = PAD + x0; }
    }
  };
  let board = new Uint8Array(W * H);
  rle('24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$2o8bo3bob2o4bobo$10bo5bo7bo$11bo3bo$12b2o!', 1, 0, board); // Gosper glider gun
  rle('2b3o3b3o2$o4bobo4bo$o4bobo4bo$o4bobo4bo$2b3o3b3o2$2b3o3b3o$o4bobo4bo$o4bobo4bo$o4bobo4bo2$2b3o3b3o!', 4, 12, board); // pulsar, placed clear of the gun
  rle('bob$bob$obo$bob$bob$bob$bob$obo$bob$bob!', 44, 7, board); // pentadecathlon, right of the glider stream
  const crop = b => { const f = new Uint8Array(COLS * ROWS); for (let r = 0; r < ROWS; r++) f.set(b.subarray((PAD + r) * W + PAD, (PAD + r) * W + PAD + COLS), r * COLS); return f; };
  const frames = [crop(board)];
  let next = new Uint8Array(W * H);
  for (let g = 1; g <= GENS; g++) {
    // Births can only occur within one cell of the previous live bounds.
    const left = Math.max(1, minX - 1), right = Math.min(W - 2, maxX + 1);
    const top = Math.max(1, minY - 1), bottom = Math.min(H - 2, maxY + 1);
    minX = W; maxX = -1; minY = H; maxY = -1;
    next.fill(0);
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      const i = y * W + x;
      const n = board[i - W - 1] + board[i - W] + board[i - W + 1] + board[i - 1] + board[i + 1] + board[i + W - 1] + board[i + W] + board[i + W + 1];
      if (n === 3 || (n === 2 && board[i])) {
        next[i] = 1;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
    }
    [board, next] = [next, board];
    frames.push(crop(board));
  }
  grid.innerHTML = '<i></i>'.repeat(COLS * ROWS);
  const cells = grid.children;
  let shownGen = -1;
  const show = g => {
    if (g === shownGen) return; // one write per visible change, not per scroll frame
    const f = frames[g], prev = shownGen < 0 ? null : frames[shownGen];
    for (let i = 0; i < f.length; i++) if (!prev || f[i] !== prev[i]) cells[i].classList.toggle('is-on', f[i] === 1);
    shownGen = g;
    count.textContent = g;
  };
  window.__life = frames; // exposed for the self-check in tests/life.cjs
  if (reduced) { show(120); return; }
  const compactLife = window.matchMedia?.('(max-width:760px)');
  let queued = false;
  const update = () => {
    queued = false;
    const r = life.getBoundingClientRect();
    const viewport = window.innerHeight;
    // A compact spread flows with the page. The taller layout advances while its grid is pinned.
    const progress = compactLife?.matches
      ? (viewport - r.top) / (viewport + r.height)
      : -r.top / Math.max(1, r.height - viewport);
    show(Math.round(Math.min(1, Math.max(0, (progress - 0.1) / 0.8)) * GENS));
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { addEventListener('scroll', onScroll, { passive: true }); update(); }
    else removeEventListener('scroll', onScroll);
  }).observe(life);
  addEventListener('resize', update);
})();
