/* Films in the type. A word marked data-film="/assets/films/x.mp4" plays a public-domain loop inside its letters:
   the film is printed in two tones of the word's own ink (its shadows and highlights take the ink and a step most of
   the way to the paper, whichever is darker), so it reads as the same colour, moving. The real text stays in the page,
   only its fill turns transparent once the first frame is down. Reduced motion, no canvas, or a failed load:
   the word stays as set. Films play only while on screen. Sources in notes/flair/films.md. */
(() => {
  const rgb = c => (String(c).match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  const luma = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // 256 grey levels -> RGB, from the darker of (ink, three-quarters of the way to the paper) to the lighter.
  const STEP = 0.75;
  const duotone = (ink, paper) => {
    const half = ink.map((v, i) => Math.round(v + (paper[i] - v) * STEP));
    const [lo, hi] = luma(ink) <= luma(half) ? [ink, half] : [half, ink];
    const lut = new Uint8ClampedArray(256 * 3);
    for (let g = 0; g < 256; g++) for (let i = 0; i < 3; i++) lut[g * 3 + i] = Math.round(lo[i] + (hi[i] - lo[i]) * g / 255);
    return lut;
  };
  window.__films = { duotone };

  const words = [...document.querySelectorAll('[data-film]')];
  if (!words.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const PAD = 0.3; // em of room around the word for overhangs and descenders
  const SHADE = 480; // width the film is shaded at before it is scaled into the letters

  words.forEach(word => {
    const set = word.textContent;
    const canvas = document.createElement('canvas');
    canvas.className = 'film';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const shade = document.createElement('canvas');
    const sctx = shade.getContext('2d', { willReadFrequently: true });
    const video = document.createElement('video');
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none', src: word.dataset.film });
    video.setAttribute('aria-hidden', 'true');
    video.className = 'film-source';
    word.append(canvas, video);

    let glyphs = [], font = '', lut = null, w = 0, h = 0, pad = 0, dpr = 1, frames = 0;
    const layout = () => {
      const cs = getComputedStyle(word);
      font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      lut = duotone(rgb(cs.color), rgb(cs.getPropertyValue('--bg')));
      const box = word.getBoundingClientRect();
      pad = parseFloat(cs.fontSize) * PAD;
      dpr = Math.min(2, devicePixelRatio || 1);
      w = box.width + 2 * pad; h = box.height + 2 * pad;
      Object.assign(canvas.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${w}px`, height: `${h}px` });
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      shade.width = SHADE; shade.height = Math.max(1, Math.round(SHADE * h / w));
      ctx.font = font;
      const ascent = ctx.measureText('H').fontBoundingBoxAscent;
      glyphs = [];
      const walk = document.createTreeWalker(word, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node; (node = walk.nextNode());) {
        for (let i = 0; i < node.length; i++) {
          if (/\s/.test(node.data[i])) continue;
          range.setStart(node, i); range.setEnd(node, i + 1);
          const r = range.getClientRects()[0];
          if (r) glyphs.push([node.data[i], r.left - box.left + pad, r.top - box.top + pad + ascent]);
        }
      }
    };

    const draw = () => {
      if (video.readyState < 2 || !glyphs.length) return;
      if (frames++ % 60 === 0) lut = duotone(rgb(getComputedStyle(word).color), rgb(getComputedStyle(word).getPropertyValue('--bg'))); // the paper may have changed
      // Cover-fit the film to the word's box, shade it small, then scale it into the letters.
      const vw = video.videoWidth, vh = video.videoHeight, scale = Math.max(w / vw, h / vh);
      const sw = w / scale, sh = h / scale;
      sctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, shade.width, shade.height);
      const img = sctx.getImageData(0, 0, shade.width, shade.height), d = img.data;
      for (let p = 0; p < d.length; p += 4) { const g = d[p] * 3; d[p] = lut[g]; d[p + 1] = lut[g + 1]; d[p + 2] = lut[g + 2]; }
      sctx.putImageData(img, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = font;
      ctx.fillStyle = '#000';
      glyphs.forEach(([ch, x, y]) => ctx.fillText(ch, x, y));
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(shade, 0, 0, w, h);
      word.classList.add('is-filmed');
    };

    let running = false;
    const tick = () => {
      if (!running) return;
      draw();
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(tick); else requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && word.textContent === set) {
        if (!glyphs.length) layout();
        running = true;
        video.play().then(tick, () => { running = false; }); // autoplay refused: the word stays as set
      } else { running = false; video.pause(); }
    }).observe(word);
    new ResizeObserver(() => { if (glyphs.length) { layout(); draw(); } }).observe(word);
    document.fonts && document.fonts.ready.then(() => { if (glyphs.length) layout(); });
    // If a script rewrites the word (the katakana beat on the name), show the text until it reads as set again.
    new MutationObserver(() => {
      const same = word.textContent === set;
      word.classList.toggle('is-filmed', same && running);
      canvas.hidden = !same;
      if (same) layout();
    }).observe(word, { characterData: true, childList: true, subtree: true });
    video.addEventListener('error', () => { running = false; word.classList.remove('is-filmed'); canvas.hidden = true; });
  });
})();
