/* The book's paper and its plates.
   1. Whichever spread holds the middle of the screen lends its paper stock to <html>; the registered colour
      properties in style.css cross-fade, so the whole page changes paper instead of cutting between bands.
   2. A plate marked data-resolve arrives as the machine read it, in coarse blocks, and steps up to the engraving.
      Then the machine's marks land (the .is-read animations in style.css). */
(() => {
  const root = document.documentElement;
  const spreads = [...document.querySelectorAll('main [data-paper]')];
  if (spreads.length && 'IntersectionObserver' in window) {
    root.dataset.paper = spreads[0].dataset.paper;
    root.classList.add('paper-flow');
    const here = new Set(); // stocks crossing the middle of the screen; a sheet nested in a spread comes later in the DOM and wins
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? here.add(e.target) : here.delete(e.target));
      const top = spreads.filter(s => here.has(s)).pop();
      if (top) root.dataset.paper = top.dataset.paper;
    }, { rootMargin: '-50% 0px -50% 0px' }); // a zero-height band across the middle of the screen
    spreads.forEach(s => io.observe(s));
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const plates = [...document.querySelectorAll('.plate-ink[data-resolve]')];
  plates.forEach(ink => {
    const fig = ink.closest('.plate');
    if (reduced || !('IntersectionObserver' in window)) { fig.classList.add('is-read'); return; }
    fig.classList.add('is-waiting');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      resolve(ink).finally(() => { fig.classList.remove('is-waiting'); fig.classList.add('is-read'); });
    }, { threshold: 0.25 });
    io.observe(ink);
  });

  function resolve(ink) {
    const url = (getComputedStyle(ink).getPropertyValue('--src').match(/url\(["']?([^"')]+)/) || [])[1];
    const box = ink.getBoundingClientRect();
    if (!url || !box.width) return Promise.resolve();
    const img = new Image();
    img.src = url;
    return img.decode().then(() => new Promise(done => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const c = document.createElement('canvas');
      c.className = 'plate-resolve';
      c.width = Math.round(box.width * dpr);
      c.height = Math.round(box.height * dpr);
      ink.after(c);
      const ctx = c.getContext('2d');
      const small = document.createElement('canvas');
      const sctx = small.getContext('2d');
      const colour = getComputedStyle(ink).backgroundColor;
      const steps = [48, 26, 14, 7, 3]; // cell size in CSS px, coarse to fine
      let i = 0;
      const draw = () => {
        const cell = steps[i] * dpr;
        small.width = Math.max(1, Math.round(c.width / cell));
        small.height = Math.max(1, Math.round(c.height / cell));
        sctx.drawImage(img, 0, 0, small.width, small.height); // averaging down is the machine's reading
        ctx.globalCompositeOperation = 'source-over';
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(small, 0, 0, c.width, c.height);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = colour;
        ctx.fillRect(0, 0, c.width, c.height);
        if (++i < steps.length) return setTimeout(draw, 95);
        setTimeout(() => { c.remove(); done(); }, 95);
      };
      draw();
    })).catch(() => {});
  }
})();
