(() => {
  /* 1. Theme switcher: paper (day, default) <-> night */
  const root = document.documentElement;
  const themeBtn = document.querySelector('[data-theme-toggle]');
  function applyTheme(mode) {
    root.dataset.theme = mode;
    try { localStorage.setItem('atelier-theme', mode); } catch (e) {}
    if (themeBtn) themeBtn.textContent = mode === 'paper' ? 'Dark' : 'Light';
  }
  applyTheme(root.dataset.theme === 'night' ? 'night' : 'paper');
  if (themeBtn) {
    themeBtn.addEventListener('click', e => {
      const nextMode = root.dataset.theme === 'paper' ? 'night' : 'paper';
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
        showToast('Konami code', '30 lives. Use them well.');
      }
    } else {
      kIdx = e.code === 'ArrowUp' ? 1 : 0;
    }

    if (e.key.length === 1 && /[a-z0-9]/i.test(e.key)) {
      buffer = (buffer + e.key.toLowerCase()).slice(-14);
      if (buffer.endsWith('miku')) { // not '01': typing 2001 switched boards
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

  // The masthead carries the time in Bengaluru (IST, +05:30, no DST), to the minute.
  const mastClock = document.querySelector('[data-mast-clock]');
  if (mastClock) {
    const updateMast = () => { mastClock.textContent = new Date(Date.now() + 19800000).toISOString().slice(11, 16); };
    updateMast();
    setInterval(updateMast, 15000);
  }

  // The masthead and chapter link step aside while reading down.
  const mast = document.querySelector('.mast');
  const compact = window.matchMedia('(max-width:920px), (max-height:500px)');
  if (mast) {
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (Math.abs(y - lastY) < 6) return;
      const down = y > lastY;
      root.classList.toggle('is-scrolling-down', down);
      mast.classList.toggle('is-tucked', down && y > 160);
      lastY = y;
    };
    const bind = () => {
      lastY = scrollY;
      if (compact.matches) addEventListener('scroll', onScroll, { passive: true });
      else {
        removeEventListener('scroll', onScroll);
        root.classList.remove('is-scrolling-down');
        mast.classList.remove('is-tucked');
      }
    };
    compact.addEventListener('change', bind);
    bind();
    // Sticky bars (the trace axis) sit under the header while it is showing
    new ResizeObserver(() => document.documentElement.style.setProperty('--mast-h', mast.offsetHeight + 'px')).observe(mast);
  }

  const topBtn = document.querySelector('[data-scroll-top]');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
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
    'animal-farm': { title: 'Animal Farm, George Orwell', note: 'The seventh commandment, before and after. Nobody announced the change.', diff: '<pre class="barn-diff"><del>- All animals are equal.</del>\n<ins>+ All animals are equal</ins>\n<ins>+ but some animals are more equal than others.</ins></pre>' },
    'meditations': { title: 'Meditations, Marcus Aurelius', note: 'Private notes by a Roman emperor, written as reminders to himself.' },
    'metamorphosis': { title: 'The Metamorphosis, Franz Kafka', note: 'Gregor wakes up transformed. His first worry is how he will get to work.' },
    'nineteen-eighty-four': { title: '1984, George Orwell', note: 'Winston’s job is rewriting old newspapers so the past agrees with today.' },
    'the-prince': { title: 'The Prince, Niccolò Machiavelli', note: 'A handbook for rulers, written by a man out of a job who wanted one back.' },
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
      document.querySelectorAll('[data-book]').forEach(b => { const on = b.dataset.book === btn.dataset.book; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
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
      bundleSim.querySelector('[data-ex-calls]').textContent = `${exhaustive} model call${exhaustive === 1 ? '' : 's'}`;
      // A tiny ad has nothing to decompose; don't claim a 0.2× "saving".
      bundleSim.querySelector('[data-dec-calls]').textContent = `${decomposed} calls` + (exhaustive > decomposed ? ` (${ratio}× fewer)` : ' (no saving at this size)');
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
        busyCells = grid.querySelectorAll('.is-busy,.is-warn').length; // subpages.js expires leases in the DOM
        if (act === 'burst') busyCells = Math.min(50, busyCells + 8);
        const before = busyCells;
        if (act === 'crash') busyCells = Math.max(4, busyCells - 6);
        if (act === 'outage') outage = !outage;
        renderGrid(act === 'crash' ? `A worker died · its ${(before - busyCells) * 10} slots expired and returned (${busyCells * 10} of 500 leased)` : null);
      });
    });
  }
})();
