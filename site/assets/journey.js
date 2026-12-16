/* The homepage's two moving parts.
   1. The opened case: whichever step holds the middle of the screen sets data-step on the section, and style.css
      moves the verdict along (blank, then the scorer's pass, then the pencil's correction). No JS: already corrected.
   2. The scorer: on a fine pointer, four mint corners and a tab follow whatever carries data-score. A score under
      .6 turns them lemon, the colour the machine uses when it isn't sure. */
(() => {
  const study = document.querySelector('[data-case]');
  if (study && 'IntersectionObserver' in window) {
    study.dataset.step = '0';
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) study.dataset.step = e.target.dataset.step; });
    }, { rootMargin: '-45% 0px -45% 0px' }); // a thin band across the middle of the screen
    study.querySelectorAll('li[data-step]').forEach(li => io.observe(li));
  }

  const targets = [...document.querySelectorAll('[data-score]')];
  if (!targets.length || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const box = document.createElement('div');
  box.className = 'scorer';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<i></i><i></i><i></i><i></i><b></b>';
  document.body.append(box);
  const [tl, tr, bl, br] = box.querySelectorAll('i');
  const tab = box.querySelector('b');
  const PAD = 8;
  let current = null;

  const place = () => {
    if (!current) return;
    const r = current.getBoundingClientRect();
    const x0 = r.left - PAD, y0 = r.top - PAD, x1 = r.right + PAD, y1 = r.bottom + PAD;
    tl.style.transform = `translate(${x0}px, ${y0}px)`;
    tr.style.transform = `translate(${x1}px, ${y0}px)`;
    bl.style.transform = `translate(${x0}px, ${y1}px)`;
    br.style.transform = `translate(${x1}px, ${y1}px)`;
    tab.style.transform = `translate(${x0}px, ${Math.max(y0, tab.offsetHeight)}px)`; // never off the top of the screen
  };

  targets.forEach(t => {
    t.addEventListener('pointerenter', () => {
      current = t;
      tab.textContent = t.dataset.score;
      const score = parseFloat(t.dataset.score.split(' ').pop());
      box.classList.toggle('is-unsure', score < 0.6);
      place();
      box.classList.add('is-on');
    });
    t.addEventListener('pointerleave', () => {
      if (current !== t) return;
      current = null;
      box.classList.remove('is-on');
    });
  });
  addEventListener('scroll', place, { passive: true });
  addEventListener('resize', place);
})();
