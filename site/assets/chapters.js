// Wayfinding: highlight the chapter in view, in the header nav and in a quiet numeral rail.
(() => {
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  if (!chapters.length || !('IntersectionObserver' in window)) return;
  const nav = [...document.querySelectorAll('.mast nav a')];
  const rail = document.createElement('nav');
  rail.className = 'chapter-rail';
  rail.setAttribute('aria-label', 'Chapters');
  rail.innerHTML = chapters.map(c => `<a href="#${c.id}" data-for="${c.id}"><b>${c.dataset.chapter}</b><span>${c.dataset.chapterName}</span></a>`).join('');
  document.body.appendChild(rail);
  const setActive = id => {
    rail.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.for === id));
    nav.forEach(a => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    rail.classList.toggle('is-visible', !!id);
  };
  const visible = new Map();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    // The chapter crossing the middle of the screen wins.
    const mid = innerHeight / 2;
    const current = chapters.find(c => { const r = c.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
    setActive(current ? current.id : null);
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  chapters.forEach(c => io.observe(c));
  addEventListener('scroll', () => {
    const mid = innerHeight / 2;
    const current = chapters.find(c => { const r = c.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; });
    setActive(current ? current.id : null);
  }, { passive: true });
})();
