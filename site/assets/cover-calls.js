/* Cover: a field of recorded calls drawn as ridgelines. One call stops dead and its verdict is missing.
   Click it (or the replay button) and it replays the real bug and the real fix: pass, struck, then undetermined. */
(() => {
  const fig = document.querySelector('[data-cover-calls]');
  const canvas = fig && fig.querySelector('.cover-canvas');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP = 2.5, SPEED = 9; // css px per sample; drift in px per second
  const PASS = ['pass · evidence attached', 'pass · 4 rules checked', 'pass · disclosure read', 'pass · consent recorded', 'pass · evidence attached'];
  const FAIL = 'fail · disclosure missing', FLAG_IDLE = 'verdict missing → ?', FLAG_BUG = 'verdict missing → pass', FLAG_FIX = 'verdict missing → undetermined';
  // Replay: 0 idle, 1 the old bug (counted as a pass), 2 the fix types itself in, 3 settled.
  let phase = 0, phaseAt = 0, typed = 0;
  const caption = document.querySelector('[data-cover-label]'), replayBtn = document.querySelector('[data-replay-failure]');

  function rng(seed) {
    return () => {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  // One looping call: turns of speech (two speakers, different loudness) made of syllable bumps, with pauses between.
  function call(seed, P, flagged) {
    const r = rng(seed), env = new Float32Array(P), out = new Float32Array(P);
    let pos = Math.floor(r() * P), end = pos + P, speaker = 0;
    const cut = flagged ? Math.floor(P * 0.62) : -1; // the recording stops dead here: no audio, no verdict
    while (pos < end) {
      const turn = pos + 14 + r() * 46, gain = speaker ? 0.55 + r() * 0.15 : 0.85 + r() * 0.15;
      while (pos < turn) {
        const len = 3 + r() * 6, peak = gain * (0.35 + r() * 0.65);
        for (let k = 0; k < len; k++) {
          const j = Math.floor(pos + k) % P;
          env[j] = Math.max(env[j], peak * Math.sin(Math.PI * k / len));
        }
        pos += len * (0.7 + r() * 0.5);
      }
      pos += 10 + r() * (r() < 0.35 ? 150 : 40);
      speaker ^= 1;
    }
    for (let j = 0; j < P; j++) {
      const dead = flagged && j >= cut;
      out[j] = dead ? 0 : env[j] * (0.3 + 0.7 * r()) + 0.02 * r();
    }
    return out;
  }

  let W = 0, H = 0, dpr = 1, rows = [], gap = 0, amp = 0, top = 0, P = 0, flagIdx = 0;
  let pointer = null, hover = -1, offset = 0, last = 0, visible = true, raf = 0;
  const lift = [];
  let col = {};

  function hex(c) {
    c = c.trim();
    if (c[0] === '#') {
      const n = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1, 7);
      return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16));
    }
    return (c.match(/\d+/g) || [128, 128, 128]).slice(0, 3).map(Number);
  }
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;

  function paint() {
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n);
    const line = hex(v('--line')), strong = hex(v('--line-strong')), ink = hex(v('--ink'));
    col = { bg: v('--bg').trim(), ink: v('--ink').trim(), miku: v('--miku').trim(), accent: v('--accent').trim(), danger: v('--danger').trim(), mono: v('--mono').trim() || 'monospace', head: mix(strong, hex(v('--bg')), 0.25) };
    // Depth by tone only: far rows sit near --line, near rows climb through --line-strong toward --ink.
    col.rows = rows.map((_, i) => {
      const t = i / Math.max(rows.length - 1, 1);
      return t < 0.55 ? mix(line, strong, t / 0.55) : mix(strong, ink, (t - 0.55) / 0.45 * 0.7);
    });
    draw();
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const N = W < 560 ? 28 : 48;
    gap = (H * 0.86) / (N + 3);
    amp = gap * 3.2;
    top = H * 0.07 + amp;
    P = Math.ceil(W / STEP) * 2 + 2; // loop is two widths long, so the repeat is never on screen twice
    flagIdx = Math.round(N * (W < 560 ? 0.3 : 0.44)); // above the name, so its verdict label reads in open field
    offset = (Math.floor(P * 0.62) - 0.4 * W / STEP + P) % P; // first paint: the flagged call's dead air sits under its label
    rows = [...Array(N)].map((_, i) => ({ data: call(i * 7919 + 17, P, i === flagIdx), verdict: i === flagIdx ? FLAG_IDLE : (i % 17 === 9 ? FAIL : PASS[(i * 5) % PASS.length]) }));
    lift.length = N; lift.fill(0);
    paint();
  }

  const base = i => top + i * gap - lift[i];
  // Height of row i at canvas x, for the scan-head dot.
  function at(i, x) {
    const f = (x / STEP) + offset, j = Math.floor(f), d = rows[i].data;
    const a = d[((j % P) + P) % P], b = d[(((j + 1) % P) + P) % P];
    return base(i) - (a + (b - a) * (f - j)) * amp;
  }

  function trace(i) {
    const d = rows[i].data, y0 = base(i), j0 = Math.floor(offset), fr = offset - j0;
    const n = Math.ceil(W / STEP) + 2;
    ctx.moveTo(-fr * STEP, y0 - d[j0 % P] * amp);
    for (let k = 1; k < n; k++) ctx.lineTo((k - fr) * STEP, y0 - d[(j0 + k) % P] * amp);
    return n;
  }

  function label(text, x, y, color, struck) {
    ctx.font = `13px ${col.mono}`;
    const w = ctx.measureText(text).width;
    const lx = x + 10 + w > W - 8 ? x - 10 - w : x + 10;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = col.bg;
    ctx.strokeText(text, lx, y);
    ctx.fillStyle = color;
    ctx.fillText(text, lx, y);
    if (struck) { const tail = ctx.measureText('pass').width; ctx.fillRect(lx + w - tail, y - 4, tail, 1.5); }
  }

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round';
    for (let i = 0; i < rows.length; i++) {
      const y0 = base(i), flag = i === flagIdx, hot = i === hover;
      // Fill under the line with the page colour, so nearer calls hide the ones behind.
      ctx.beginPath();
      const n = trace(i);
      ctx.lineTo((n - 1) * STEP, y0 + 1); ctx.lineTo(-STEP, y0 + 1); ctx.closePath();
      ctx.fillStyle = col.bg; ctx.fill();
      ctx.beginPath(); trace(i);
      const flagCol = phase === 1 ? col.danger : col.accent;
      ctx.strokeStyle = flag ? flagCol : hot ? (rows[i].verdict === FAIL ? col.danger : col.miku) : col.rows[i];
      ctx.lineWidth = flag ? 2.4 : (hot ? 1.6 : 1) / dpr; // hairlines: one device pixel; the loud call is drawn loud
      if (flag) { ctx.shadowColor = flagCol; ctx.shadowBlur = phase === 1 ? 22 : 12; }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    // The flagged call carries its verdict at all times.
    // It rides the cut as the field drifts; once the cut has scrolled off, it sits on whatever dead air is still on screen.
    const cut = Math.floor(P * 0.62);
    let sx = ((cut - offset) % P + P) % P * STEP; // screen x where the dead air starts
    if (sx >= W) sx -= P * STEP; // or started off the left edge
    const ex = Math.min(sx + (P - cut) * STEP, W), fx = Math.round(Math.max(sx, 24)) + 0.5, fy = base(flagIdx);
    if (fx < ex - 24) {
    ctx.beginPath(); ctx.moveTo(fx, fy - amp * 0.95); ctx.lineTo(fx, fy - 2);
    const fc = phase === 1 ? col.danger : col.accent;
    ctx.strokeStyle = fc; ctx.lineWidth = 1 / dpr; ctx.stroke();
    ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fillStyle = fc; ctx.fill();
    const text = phase === 0 ? FLAG_IDLE : phase === 1 ? FLAG_BUG : FLAG_FIX.slice(0, 'verdict missing → '.length + typed);
    label(text, fx - 10, fy - amp * 0.95 - 4, fc, phase === 1);
    }
    if (pointer) {
      const x = Math.round(pointer.x) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H);
      ctx.strokeStyle = col.head; ctx.lineWidth = 1 / dpr; ctx.stroke();
      if (hover >= 0 && hover !== flagIdx) {
        const fail = rows[hover].verdict === FAIL, c = fail ? col.danger : col.miku, y = at(hover, pointer.x);
        ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
        label(rows[hover].verdict, x, Math.min(y, base(hover) - amp * 0.6) - 8, c);
      }
    }
  }

  function step(now) {
    raf = 0;
    const dt = Math.min((now - (last || now)) / 1000, 0.1);
    last = now;
    if (!reduced) offset = (offset + dt * SPEED / STEP) % P;
    let settling = false;
    if (phase === 1 && now - phaseAt > 1300) { phase = 2; phaseAt = now; }
    if (phase === 2) {
      typed = reduced ? 99 : Math.floor((now - phaseAt) / 45);
      if (typed >= 'undetermined'.length) { phase = 3; typed = 99; if (caption) caption.textContent = 'Old scorers counted a missing verdict as a pass. Mine marks it undetermined.'; }
      else settling = true;
    }
    if (phase === 1) settling = true;
    for (let i = 0; i < lift.length; i++) {
      const goal = i === hover ? 3 : 0;
      lift[i] = reduced ? goal : lift[i] + (goal - lift[i]) * 0.2;
      if (Math.abs(goal - lift[i]) > 0.05) settling = true;
    }
    draw();
    if (visible && !document.hidden && (!reduced || settling)) raf = requestAnimationFrame(step);
    else last = 0;
  }
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(step); };

  function scan(e) {
    const r = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    hover = Math.max(0, Math.min(rows.length - 1, Math.round((pointer.y - top) / gap)));
    canvas.style.cursor = Math.abs(pointer.y - base(flagIdx)) < gap * 2.5 ? 'pointer' : 'crosshair';
  }
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { scan(e); kick(); } });
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { pointer = null; hover = -1; kick(); } });
  // Touch: a tap reads a row; tapping the same row again puts the scan head away.
  canvas.addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse') return;
    const was = hover;
    scan(e);
    if (hover === was) { pointer = null; hover = -1; }
    kick();
  });

  function replay() {
    phase = 1; phaseAt = performance.now(); typed = 0;
    if (caption) caption.textContent = 'This is the bug: the call stopped, and the scorer counted it as a pass.';
    fig.classList.add('was-replayed');
    kick();
  }
  if (replayBtn) replayBtn.addEventListener('click', replay);
  canvas.addEventListener('click', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect(), y = e.clientY - r.top;
    if (Math.abs(y - base(flagIdx)) < gap * 2.5) replay();
  });

  // The name breathes with the cursor: narrow on the left, wide on the right.
  const name = document.getElementById('name'), stage = fig.parentElement;
  if (name && !reduced) stage.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    name.style.setProperty('--stretch', (72 + 44 * e.clientX / innerWidth).toFixed(1) + '%');
    // Once per visit, crossing the name reads it out in katakana for a beat.
    const word = name.firstElementChild, r = name.getBoundingClientRect();
    if (!name.dataset.kana && word && e.clientY > r.top && e.clientY < r.bottom && e.clientX > r.left && e.clientX < r.right) {
      name.dataset.kana = '1';
      word.textContent = 'クリシュナ';
      word.classList.add('is-kana');
      setTimeout(() => { word.textContent = 'Krishna'; word.classList.remove('is-kana'); }, 900);
    }
  });

  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; kick(); }).observe(canvas);
  document.addEventListener('visibilitychange', kick);
  fig.classList.add('is-live');
  resize();
  kick();
})();
