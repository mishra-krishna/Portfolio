/* Tallies: the work index's figures count up the first time they are read; "before → after" counts the after
   down from the before. With reduced motion they stay as set. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NUM = /\d+(?:\.\d+)?/g;

  // The text at progress t (0..1): each number from zero, or the second of "a → b" from a.
  const tally = (text, t) => {
    const nums = text.match(NUM) || [];
    const down = nums.length === 2 && text.includes('→');
    let i = -1;
    return text.replace(NUM, m => {
      i++;
      const to = +m, from = down ? (i ? +nums[0] : to) : 0;
      return (from + (to - from) * t).toFixed((m.split('.')[1] || '').length);
    });
  };

  window.__press = { tally };

  if (!reduced && 'IntersectionObserver' in window) {
    document.querySelectorAll('.index-stat b').forEach(b => {
      const final = b.textContent;
      const shown = document.createElement('span');
      shown.setAttribute('aria-hidden', 'true');
      shown.textContent = tally(final, 0);
      const said = document.createElement('span');
      said.className = 'sr-only';
      said.textContent = final; // a screen reader gets the figure, never the count
      b.replaceChildren(shown, said);
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = now => {
          const t = Math.min(1, (now - t0) / 900);
          shown.textContent = tally(final, 1 - (1 - t) ** 3);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.6 });
      io.observe(b);
    });
  }

})();
