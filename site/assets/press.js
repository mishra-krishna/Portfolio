/* Two small motions, each something a press or a tally clerk would do. With reduced motion both stay as set.
   1. Tallies: the work index's figures count up the first time they are read; "before → after" counts the after
      down from the before.
   2. Pressure: on a fine pointer, the footer line's letters thicken toward the pointer, like type pressed harder. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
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

  // Weight for a letter d px from the pointer, set at base; never past the font's 800.
  const RADIUS = 220;
  const pressure = (d, base) => {
    const k = Math.max(0, 1 - d / RADIUS);
    return Math.round(base + (Math.min(800, base + 260) - base) * k * k);
  };
  window.__press = { tally, pressure };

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

  if (!fine || reduced) return;

  const line = document.querySelector('.foot-display');
  if (!line) return;
  const said = document.createElement('span');
  said.className = 'sr-only';
  said.textContent = line.textContent.replace(/\s+/g, ' ').trim();
  const copy = document.createElement('span');
  copy.setAttribute('aria-hidden', 'true');
  const letters = [];
  const split = (from, into) => from.childNodes.forEach(node => {
    if (node.nodeType === 1) { const el = node.cloneNode(false); into.append(el); split(node, el); return; }
    for (const ch of node.textContent) {
      if (/\s/.test(ch)) { into.append(ch); continue; }
      const l = document.createElement('span');
      l.className = 'pl';
      l.textContent = ch;
      into.append(l);
      letters.push(l);
    }
  });
  split(line, copy);
  line.replaceChildren(said, copy);

  // Centres are read once per visit of the pointer, at rest, in page coordinates, so the swelling never feeds back.
  let at = [], frame = 0;
  const area = line.closest('.foot') || line;
  area.addEventListener('pointerenter', () => {
    letters.forEach(l => l.style.removeProperty('font-weight'));
    at = letters.map(l => {
      const r = l.getBoundingClientRect();
      return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY, +getComputedStyle(l.parentElement).fontWeight]; // the parent: a letter may still be easing back
    });
  });
  area.addEventListener('pointermove', e => {
    const x = e.pageX, y = e.pageY;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => at.forEach(([cx, cy, base], i) => {
      letters[i].style.fontWeight = pressure(Math.hypot(x - cx, y - cy), base);
    }));
  });
  area.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    letters.forEach(l => l.style.removeProperty('font-weight'));
  });
})();
