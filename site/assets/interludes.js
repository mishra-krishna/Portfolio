(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Stream the sentence token by token, stop mid-word, then show the stop reason.
  const cut = document.querySelector('[data-interlude-cut]');
  if (cut && !reduced && 'IntersectionObserver' in window) {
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
        setTimeout(() => { cut.classList.remove('is-waiting'); }, 650);
      };
      tick();
    }, { threshold: 0.45 });
    io.observe(cut);
  }

  // 2. Scroll drains 1,250 calls to 22. One CSS variable drives every dot's opacity.
  const calls = document.querySelector('[data-interlude-calls]');
  if (!calls) return;
  const dots = calls.querySelector('[data-calls-dots]');
  const count = calls.querySelector('[data-calls-count]');
  const TOTAL = 1250, KEPT = 22;
  let html = '';
  for (let i = 0; i < TOTAL; i++) html += i < KEPT ? '<i></i>' : `<i style="--r:${((i - KEPT) / (TOTAL - KEPT)).toFixed(4)}"></i>`;
  dots.innerHTML = html;
  const fmt = n => n.toLocaleString('en-US');
  if (reduced) { dots.style.setProperty('--p', 1); count.textContent = fmt(KEPT); return; }
  let queued = false, lastShown = -1;
  const update = () => {
    queued = false;
    const r = calls.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    // Hold the full grid for the first fifth, drain over the middle, hold the result at the end.
    const raw = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
    const p = Math.min(1, Math.max(0, (raw - 0.2) / 0.6));
    const shown = Math.round(TOTAL - p * (TOTAL - KEPT));
    if (shown === lastShown) return; // one write per visible change, not per scroll frame
    lastShown = shown;
    dots.style.setProperty('--p', p.toFixed(4));
    count.textContent = fmt(shown);
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { addEventListener('scroll', onScroll, { passive: true }); update(); }
    else removeEventListener('scroll', onScroll);
  }).observe(calls);
  addEventListener('resize', update);
})();
