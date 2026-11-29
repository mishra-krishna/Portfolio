(() => {
  /* 1. Editorial Edition Switcher (Sapphire Nocturne <-> Daylight Porcelain) */
  const root = document.documentElement;
  const themeBtn = document.querySelector('[data-theme-toggle]');
  function applyTheme(mode) {
    root.dataset.theme = mode;
    try { localStorage.setItem('atelier-theme', mode); } catch (e) {}
    if (themeBtn) themeBtn.textContent = mode === 'indigo' ? 'Light' : 'Dark';
  }
  applyTheme(root.dataset.theme === 'porcelain' ? 'porcelain' : 'indigo');
  if (themeBtn) {
    themeBtn.addEventListener('click', e => {
      const nextMode = root.dataset.theme === 'indigo' ? 'porcelain' : 'indigo';
      if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const x = e.clientX || window.innerWidth * 0.9;
        const y = e.clientY || 32;
        root.style.setProperty('--vt-x', `${x}px`);
        root.style.setProperty('--vt-y', `${y}px`);
        document.startViewTransition(() => applyTheme(nextMode));
      } else {
        applyTheme(nextMode);
      }
    });
  }

  /* 2. Quiet Archival Toast (for subtle unadvertised Easter eggs) */
  const toastEl = document.getElementById('atelier-toast');
  let toastTimer = null;
  function showToast(title, body) {
    if (!toastEl) return;
    toastEl.innerHTML = `<strong>${title}</strong><span>${body}</span>`;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 4200);
  }

  /* 3. Unadvertised Keyboard & Instrument Easter Eggs */
  function playChime(notes) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      const ctx = new Ctx();
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = ctx.currentTime + i * 0.085;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.075, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.3);
      });
    } catch (e) {}
  }

  let buffer = '';
  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'];
  let kIdx = 0;

  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select')) return;

    if (e.code === konami[kIdx]) {
      kIdx++;
      if (kIdx === konami.length) {
        kIdx = 0;
        playChime([523.25, 659.25, 783.99, 1046.5, 1318.5]);
        showToast('Kyoto Nocturne', 'Switchboards tuned & nocturne gallery engaged.');
      }
    } else {
      kIdx = e.code === 'ArrowUp' ? 1 : 0;
    }

    if (e.key.length === 1 && /[a-z0-9]/i.test(e.key)) {
      buffer = (buffer + e.key.toLowerCase()).slice(-14);
      if (buffer.endsWith('miku') || buffer.endsWith('01')) {
        buffer = '';
        window.dispatchEvent(new CustomEvent('atelier:board', { detail: { board: 'miku' } }));
        playChime([659.25, 783.99, 987.77, 1318.51, 1567.98]);
        showToast('01 · 初音ミク', 'Switched to the Tokyo Cyan 01 board.');
      } else if (buffer.endsWith('spqr') || buffer.endsWith('rome')) {
        buffer = '';
        window.dispatchEvent(new CustomEvent('atelier:board', { detail: { board: 'porcelain' } }));
        playChime([220, 277.18, 329.63, 440]);
        showToast('Senatus Populusque Romanus', 'Switched to the Porcelain Indigo board.');
      } else if (buffer.endsWith('linux') || buffer.endsWith('manjaro')) {
        buffer = '';
        playChime([392, 493.88, 587.33]);
        showToast('Workstation', 'Manjaro · Pop!_OS · CalyxOS · Proton.');
      }
    }
  });

  window.addEventListener('atelier:pi-inspect', () => {
    showToast('Raspberry Pi 4B', 'BCM2711 serving this portfolio and WriteFreely from my desk.');
  });

  /* 4. Classical Stereographic Astrolabe Dial */
  const astroSvg = document.querySelector('.astrolabe-svg');
  const astroTicks = document.getElementById('astrolabe-ticks');
  const astroAlmucantars = document.getElementById('astrolabe-almucantars');
  const rete = document.getElementById('astrolabe-rete');
  const alidade = document.getElementById('astrolabe-alidade');
  const astroReadout = document.querySelector('[data-astrolabe-readout]');

  if (astroTicks && astroAlmucantars) {
    const NS = 'http://www.w3.org/2000/svg';
    const svgEl = (tag, attrs) => {
      const n = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      return n;
    };
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const rOut = 148, rIn = deg % 30 === 0 ? 136 : (deg % 15 === 0 ? 140 : 144);
      astroTicks.appendChild(svgEl('line', {
        x1: 160 + Math.cos(rad) * rIn, y1: 160 + Math.sin(rad) * rIn,
        x2: 160 + Math.cos(rad) * rOut, y2: 160 + Math.sin(rad) * rOut,
        stroke: 'currentColor', 'stroke-opacity': deg % 30 === 0 ? 0.6 : 0.25, 'stroke-width': deg % 30 === 0 ? 1.1 : 0.7,
      }));
    }
    [26, 44, 62, 82, 102].forEach((r, i) => {
      astroAlmucantars.appendChild(svgEl('circle', {
        cx: 160, cy: 148 - i * 4, r, fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.2, 'stroke-width': 0.75,
      }));
    });
    if (rete) {
      const pts = [[160, 62], [244, 160], [160, 258], [76, 160], [116, 104]];
      const pathD = `M ${pts[0][0]} ${pts[0][1]} L ${pts[2][0]} ${pts[2][1]} M ${pts[1][0]} ${pts[1][1]} L ${pts[3][0]} ${pts[3][1]} M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} L ${pts[4][0]} ${pts[4][1]} Z`;
      rete.appendChild(svgEl('path', {
        d: pathD, fill: 'none', stroke: 'var(--bronze)', 'stroke-opacity': 0.45, 'stroke-width': 0.85, 'stroke-dasharray': '3 3',
      }));
      pts.forEach(([px, py]) => {
        rete.appendChild(svgEl('circle', { cx: px, cy: py, r: 2.3, fill: 'var(--miku)', 'fill-opacity': 0.88 }));
      });
    }
  }

  const EPOCHS = [
    { deg: 0, label: 'Athens — Skepticism & First Principles' },
    { deg: 90, label: 'Rome — Stoic Restraint & Civic Law' },
    { deg: 180, label: 'Tokyo — Proportion, Fashion & Miku 01' },
    { deg: 270, label: 'Bengaluru — AuditSail & Self-Hosted Pi' },
  ];
  if (astroSvg && rete && alidade) {
    let dragging = false;
    const setAstroAngle = deg => {
      rete.style.transform = `rotate(${deg}deg)`;
      alidade.style.transform = `rotate(${-deg * 0.65}deg)`;
      const norm = ((deg % 360) + 360) % 360;
      const nearest = EPOCHS.reduce((a, b) => Math.abs(b.deg - norm) < Math.abs(a.deg - norm) ? b : a);
      if (astroReadout) astroReadout.textContent = `${norm.toFixed(0)}° · ${nearest.label}`;
    };
    const angle = e => {
      const r = astroSvg.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height * 0.5), e.clientX - (r.left + r.width * 0.5)) * (180 / Math.PI) + 90;
    };
    astroSvg.addEventListener('pointerdown', e => { dragging = true; astroSvg.setPointerCapture(e.pointerId); setAstroAngle(angle(e)); });
    astroSvg.addEventListener('pointermove', e => { if (dragging) setAstroAngle(angle(e)); });
    astroSvg.addEventListener('pointerup', () => { dragging = false; });
  }

  /* 5. Live IST Footer Clock, CalyxOS Clock, Back to Top, Book Spines & Simulators */
  const istEl = document.querySelector('[data-ist-clock]');
  if (istEl) {
    // RFC 3339, like a log line; IST is a fixed +05:30 with no DST
    const updateIst = () => {
      const stamp = new Date(Date.now() + 19800000).toISOString().slice(0, 19);
      const hour = +stamp.slice(11, 13);
      istEl.textContent = stamp + '+05:30' + (hour < 5 ? '  still up' : '');
    };
    updateIst();
    let tick = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(tick);
      if (e.isIntersecting) { updateIst(); tick = setInterval(updateIst, 1000); }
    }).observe(istEl);
  }

  // Narrow screens: the two-row header steps aside while reading down and returns on any scroll up.
  const mast = document.querySelector('.mast');
  const narrow = window.matchMedia('(max-width:760px)');
  if (mast) {
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (Math.abs(y - lastY) < 6) return;
      mast.classList.toggle('is-tucked', y > lastY && y > 160 && !mast.contains(document.activeElement));
      lastY = y;
    };
    const bind = () => {
      if (narrow.matches) addEventListener('scroll', onScroll, { passive: true });
      else { removeEventListener('scroll', onScroll); mast.classList.remove('is-tucked'); }
    };
    narrow.addEventListener('change', bind);
    bind();
  }

  const topBtn = document.querySelector('[data-scroll-top]');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const medalBtn = document.querySelector('[data-medal-flip]');
  if (medalBtn) {
    medalBtn.addEventListener('click', () => {
      const flipped = medalBtn.classList.toggle('is-flipped');
      medalBtn.setAttribute('aria-pressed', String(flipped));
      playChime(flipped ? [587.33, 880] : [440, 293.66]);
      if (flipped) showToast('Cavino · Met 2023.569.58', '16th-century bronze study of Marcus Aurelius.');
    });
  }

  if (window.VanillaTilt) {
    window.VanillaTilt.init(document.querySelectorAll('[data-tilt]'), { max: 7, speed: 420, glare: true, 'max-glare': 0.14 });
  }

  const shelfNote = document.querySelector('[data-shelf-note]');
  const BOOKS = {
    'animal-farm': { title: 'Animal Farm — George Orwell', note: 'The seventh commandment, before and after. Nobody announced the change.', diff: '<pre class="barn-diff"><del>- All animals are equal.</del>\n<ins>+ All animals are equal</ins>\n<ins>+ but some animals are more equal than others.</ins></pre>' },
    'meditations': { title: 'Meditations — Marcus Aurelius', note: 'Private notes by a Roman emperor, written as reminders to himself.' },
    'metamorphosis': { title: 'The Metamorphosis — Franz Kafka', note: 'Gregor wakes up transformed. His first worry is how he will get to work.' },
    'nineteen-eighty-four': { title: '1984 — George Orwell', note: 'Winston’s job is rewriting old newspapers so the past agrees with today.' },
    'the-prince': { title: 'The Prince — Niccolò Machiavelli', note: 'A handbook for rulers, written by a man out of a job who wanted one back.' },
  };
  // The barn wall edits itself: the old commandment is struck out, then the new one is written in.
  // Armed only when this script runs, so without JS (or with reduced motion) the finished diff simply shows.
  const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const playDiff = () => {
    const diff = shelfNote && shelfNote.querySelector('.barn-diff');
    if (!diff || quiet) return;
    diff.classList.remove('is-playing');
    void diff.offsetWidth; // restart the animation when the book is picked again
    diff.classList.add('is-armed', 'is-playing');
  };
  if (shelfNote && !quiet && 'IntersectionObserver' in window) {
    const firstDiff = shelfNote.querySelector('.barn-diff');
    if (firstDiff) firstDiff.classList.add('is-armed');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); playDiff(); } }, { threshold: 0.6 });
    io.observe(shelfNote);
  }
  document.querySelectorAll('[data-book]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-book]').forEach(b => b.classList.toggle('is-active', b.dataset.book === btn.dataset.book));
      const info = BOOKS[btn.dataset.book];
      if (shelfNote && info) shelfNote.innerHTML = `<cite>${info.title}</cite><p>${info.note}</p>${info.diff || ''}`;
      playDiff();
    });
  });

  const callSim = document.querySelector('[data-sim="call-platform"]');
  if (callSim) {
    const cursor = callSim.querySelector('.wave-cursor');
    const pos = { queue: '14%', diarize: '46%', audit: '78%' };
    const setStage = stage => {
      callSim.querySelectorAll('[data-call-stage]').forEach(b => b.classList.toggle('is-active', b.dataset.callStage === stage));
      callSim.querySelectorAll('[data-turn]').forEach(p => p.classList.toggle('is-highlighted', p.dataset.turn === stage));
      if (cursor) cursor.style.left = pos[stage] || '64%';
    };
    setStage('audit');
    callSim.querySelectorAll('[data-call-stage]').forEach(btn => btn.addEventListener('click', () => setStage(btn.dataset.callStage)));
  }

  const bundleSim = document.querySelector('[data-sim="ad-bundle"]');
  if (bundleSim) {
    const vals = { cards: 5, heads: 3, texts: 2 };
    const updateBundle = () => {
      const exhaustive = vals.cards * vals.heads * vals.texts;
      const decomposed = vals.cards + vals.heads + vals.texts + 2;
      const ratio = (exhaustive / decomposed).toFixed(1);
      bundleSim.querySelector('[data-val-cards]').textContent = vals.cards;
      bundleSim.querySelector('[data-val-heads]').textContent = vals.heads;
      bundleSim.querySelector('[data-val-texts]').textContent = vals.texts;
      bundleSim.querySelector('[data-ex-calls]').textContent = `${exhaustive} model calls`;
      bundleSim.querySelector('[data-dec-calls]').textContent = `${decomposed} calls (${ratio}× fewer)`;
      bundleSim.querySelector('.bar-dec').style.width = `${Math.max(8, Math.min(100, (decomposed / exhaustive) * 100))}%`;
    };
    bundleSim.querySelectorAll('[data-slider]').forEach(sl => {
      sl.addEventListener('input', () => { vals[sl.dataset.slider] = Number(sl.value); updateBundle(); });
    });
    updateBundle();
  }

  const redisSim = document.querySelector('[data-sim="redis-slots"]');
  if (redisSim) {
    const grid = redisSim.querySelector('[data-slot-grid]');
    const status = redisSim.querySelector('[data-slot-status]');
    let busyCells = 22, outage = false;
    const renderGrid = msg => {
      grid.innerHTML = '';
      for (let i = 0; i < 50; i++) {
        const cell = document.createElement('span');
        cell.className = 'slot-cell' + (i < busyCells ? (outage ? ' is-warn' : ' is-busy') : '');
        grid.appendChild(cell);
      }
      status.textContent = msg || `${busyCells * 10} of 500 slots leased · ${outage ? 'Redis down: each worker falls back to a local limit and alerts' : 'Redis healthy'}`;
    };
    renderGrid();
    redisSim.querySelectorAll('[data-redis-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.redisAct;
        if (act === 'burst') busyCells = Math.min(50, busyCells + 8);
        if (act === 'crash') busyCells = Math.max(4, busyCells - 6);
        if (act === 'outage') outage = !outage;
        renderGrid(act === 'crash' ? `A worker died · its 60 slots expired and returned (${busyCells * 10} of 500 leased)` : null);
      });
    });
  }
})();