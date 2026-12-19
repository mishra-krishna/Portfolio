// Wayfinding: highlight the chapter in view, in the header nav and in a quiet numeral rail.
(() => {
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  if (!chapters.length || !('IntersectionObserver' in window)) return;
  const contents = document.getElementById('work');
  const nav = [...document.querySelectorAll('.mast nav a')];
  const rail = document.createElement('nav');
  rail.className = 'chapter-rail';
  rail.setAttribute('aria-label', 'Chapters');
  rail.innerHTML = chapters.map(c => `<a href="#${c.id}" data-for="${c.id}"><b>${c.dataset.chapter}</b><span>${c.dataset.chapterName}</span></a>`).join('');
  document.body.appendChild(rail);
  // Small screens get no rail, so a single "next chapter" pointer stands in for it.
  const next = document.createElement('a');
  next.className = 'chapter-next';
  document.body.appendChild(next);
  let active;
  const setActive = id => {
    if (id === active) return;
    active = id;
    rail.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.dataset.for === id));
    nav.forEach(a => {
      if (a.hash === '#' + id || a.dataset.chapterLink === id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    rail.classList.toggle('is-visible', chapters.some(chapter => chapter.id === id));
    const n = chapters.find(c => c.getBoundingClientRect().top > innerHeight / 2);
    if (!n) next.removeAttribute('href');
    else { next.href = '#' + n.id; next.innerHTML = `<span>Next section</span><b>${n.dataset.chapter}</b> ${n.dataset.chapterName} <i aria-hidden="true">↓</i>`; }
    next.classList.toggle('is-visible', !!n);
  };
  // A zero-height band at mid-screen: of the chapters overlapping it, the last in the page is current. When the
  // spreads stack (paper.js) a covered sheet still overlaps the band, so "last" is the one on top.
  const watched = contents ? [contents, ...chapters] : chapters;
  const here = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? here.add(e.target) : here.delete(e.target));
    const top = watched.filter(c => here.has(c)).sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1).pop();
    setActive(top ? top.id : null);
  }, { rootMargin: '-50% 0px -50% 0px' });
  watched.forEach(c => io.observe(c));
  setActive(null);
  // The pill floats over the bottom of the screen; step aside while something tappable is there, or it eats the tap.
  const under = new Set();
  const tuck = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? under.add(e.target) : under.delete(e.target));
    next.classList.toggle('is-tucked', under.size > 0);
  }, { rootMargin: '-80% 0px 0px 0px' });
  document.querySelectorAll('.cover-plate, .tool-map, #kbd-3d-canvas, .kbd-meta-open, .pi-3d-open').forEach(el => tuck.observe(el));
})();
