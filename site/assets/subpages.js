(() => {
  if (window.__subpagesInit) return;
  window.__subpagesInit = true;

  const REDUCED_MOTION = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Case Study: Call-Platform Two-Speaker Web Audio Preview */
  function initCallAudio() {
    const sim = document.querySelector('[data-sim="call-platform"]');
    const btn = sim && sim.querySelector('[data-call-audio]');
    if (!sim || !btn) return;

    const status = sim.querySelector('[data-call-audio-status]');
    const wave = sim.querySelector('.wave-bar');
    const cursor = sim.querySelector('.wave-cursor');
    let timers = [];
    let audioCtx = null;

    function clearPlayback() {
      timers.forEach(clearTimeout);
      timers = [];
      btn.classList.remove('is-playing');
      btn.setAttribute('aria-pressed', 'false');
      if (wave) wave.classList.remove('is-playing');
    }

    function selectTurn(stage, leftPct) {
      sim.querySelectorAll('[data-call-stage]').forEach(b => {
        b.classList.toggle('is-active', b.dataset.callStage === stage);
      });
      sim.querySelectorAll('[data-turn]').forEach(p => {
        p.classList.toggle('is-highlighted', p.dataset.turn === stage);
      });
      if (cursor) cursor.style.left = leftPct;
    }

    function playPip(startHz, endHz, durationSec, type, delaySec) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const t = audioCtx.currentTime + delaySec;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(startHz, t);
        osc.frequency.exponentialRampToValueAtTime(endHz, t + durationSec);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t + durationSec);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + durationSec + 0.02);
      } catch (e) {}
    }

    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-playing')) {
        clearPlayback();
        if (status) status.textContent = 'Stopped';
        return;
      }

      clearPlayback();
      btn.classList.add('is-playing');
      btn.setAttribute('aria-pressed', 'true');
      if (wave && !REDUCED_MOTION) wave.classList.add('is-playing');

      // [01:58] Customer speaker turn pip
      selectTurn('diarize', '46%');
      if (status) status.textContent = '01:58 · customer';
      playPip(330, 392, 0.22, 'sine', 0);

      // [02:14] Agent flagged turn + alert chime
      timers.push(setTimeout(() => {
        selectTurn('audit', '78%');
        if (status) status.textContent = '02:14 · agent, flagged';
        playPip(587.33, 659.25, 0.16, 'triangle', 0);
        playPip(880, 987.77, 0.24, 'triangle', 0.14);
      }, 540));

      timers.push(setTimeout(() => {
        clearPlayback();
        if (status) status.textContent = 'Customer at 01:58, flagged agent at 02:14';
      }, 1250));
    });
  }

  /* 2. Case Study: Unfinished Audit Truncated Token Stream Replay */
  function initAuditStream() {
    const sim = document.querySelector('[data-sim="unfinished-audit"]');
    const btn = sim && sim.querySelector('[data-audit-stream]');
    if (!btn) return;

    const code = sim.querySelector('[data-audit-code]');
    const badge = sim.querySelector('[data-audit-badge]');
    const source = code.textContent;
    const stopped = badge.textContent;
    const modes = sim.querySelector('.proof-modes');
    const originalDetail = sim.querySelector('[data-proof-detail]').textContent;
    let timer;

    modes.hidden = false;
    modes.addEventListener('click', event => {
      const selected = event.target.closest('[data-proof-mode]');
      if (!selected) return;
      const guarded = selected.dataset.proofMode === 'guarded';
      modes.querySelectorAll('button').forEach(button => {
        button.setAttribute('aria-pressed', String(button === selected));
      });
      sim.querySelector('[data-proof-scorer]').textContent = guarded ? 'With guard' : 'Original scorer';
      const verdict = sim.querySelector('[data-proof-verdict]');
      verdict.textContent = guarded ? 'Undetermined' : 'Pass';
      verdict.classList.remove('is-stamped');
      if (guarded) { void verdict.offsetWidth; verdict.classList.add('is-stamped'); }
      const gap = sim.querySelector('.proof-gap b');
      if (gap) {
        clearTimeout(gap._t);
        gap.textContent = guarded ? (REDUCED_MOTION ? 'Undetermined' : 'Retrying alone') : 'No answer';
        if (guarded && !REDUCED_MOTION) gap._t = setTimeout(() => { gap.textContent = 'Undetermined'; }, 900);
      }
      sim.querySelector('[data-proof-detail]').textContent = guarded
        ? 'The guard retries the omitted rule. If it still has no answer, the checker records it as undetermined.'
        : originalDetail;
    });

    btn.hidden = false;
    btn.addEventListener('click', () => {
      clearInterval(timer);
      if (REDUCED_MOTION) {
        code.textContent = source;
        badge.textContent = stopped;
        return;
      }
      let length = 0;
      code.textContent = '';
      badge.textContent = 'Receiving output…';
      timer = setInterval(() => {
        length += 3;
        code.textContent = source.slice(0, length);
        if (length >= source.length) {
          clearInterval(timer);
          badge.textContent = stopped;
        }
      }, 24);
    });
  }

  /* 3. Case Study: Reading the Same Ad Fanned Deck Explorer */
  function initAdFan() {
    const sim = document.querySelector('[data-sim="ad-bundle"]');
    const fan = sim && sim.querySelector('[data-ad-fan]');
    if (!sim || !fan) return;

    const sliders = {
      cards: sim.querySelector('[data-slider="cards"]'),
      heads: sim.querySelector('[data-slider="heads"]'),
      texts: sim.querySelector('[data-slider="texts"]'),
    };
    if (!sliders.cards || !sliders.heads || !sliders.texts) return;

    function buildPills(count, prefix, extraClass) {
      const wrap = document.createElement('div');
      wrap.className = 'ad-fan-pills';
      for (let i = 1; i <= count; i++) {
        const pill = document.createElement('span');
        pill.className = `ad-fan-pill ${extraClass}`;
        pill.textContent = `${prefix}${i}`;
        wrap.appendChild(pill);
      }
      return wrap;
    }

    function renderFan() {
      const cards = Number(sliders.cards.value);
      const heads = Number(sliders.heads.value);
      const texts = Number(sliders.texts.value);
      const exhaustive = cards * heads * texts;
      const decomposed = cards + heads + texts + 2;

      fan.innerHTML = '';

      const grid = document.createElement('div');
      grid.className = 'ad-fan-grid';

      const deck = document.createElement('div');
      deck.className = 'ad-fan-cards';
      deck.setAttribute('aria-label', `${cards} carousel cards`);
      const spread = cards > 1 ? Math.min(26, 60 / (cards - 1)) : 0;
      const offsetX = cards > 1 ? Math.min(11, 78 / (cards - 1)) : 0;
      for (let i = 0; i < cards; i++) {
        const card = document.createElement('div');
        card.className = 'ad-fan-card' + (i === cards - 1 ? ' is-front' : '');
        const angle = -((cards - 1) * spread * 0.25) + i * spread * 0.5;
        const tx = i * offsetX;
        const ty = Math.abs(i - (cards - 1) / 2) * 1.6;
        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;
        card.innerHTML = '<div class="ad-fan-card-thumb"></div><div class="ad-fan-card-lines"></div>';
        deck.appendChild(card);
      }

      const axes = document.createElement('div');
      axes.className = 'ad-fan-axes';

      const headAxis = document.createElement('div');
      headAxis.innerHTML = `<div class="ad-fan-axis-label">Headlines (${heads})</div>`;
      headAxis.appendChild(buildPills(heads, 'H', 'is-head'));

      const textAxis = document.createElement('div');
      textAxis.innerHTML = `<div class="ad-fan-axis-label">Primary texts (${texts})</div>`;
      textAxis.appendChild(buildPills(texts, 'T', 'is-text'));

      axes.append(headAxis, textAxis);
      grid.append(deck, axes);

      const summary = document.createElement('div');
      summary.className = 'ad-fan-summary';
      summary.innerHTML =
        `<span>Exhaustive: ${cards} × ${heads} × ${texts} = ${exhaustive} full renders</span>` +
        `<span>Decomposed: ${cards} + ${heads} + ${texts} + 2 combination checks = ${decomposed} passes</span>`;

      fan.append(grid, summary);
    }

    Object.values(sliders).forEach(sl => sl.addEventListener('input', renderFan));
    renderFan();
  }

  /* 4. Case Study: Redis 500-Slot TTL Lease Decay */
  function initRedisTtl() {
    const sim = document.querySelector('[data-sim="redis-slots"]');
    const grid = sim && sim.querySelector('[data-slot-grid]');
    const status = sim && sim.querySelector('[data-slot-status]');
    const toggleBtn = sim && sim.querySelector('[data-redis-ttl]');
    const meta = sim && sim.querySelector('[data-redis-ttl-meta]');
    if (!sim || !grid || !status || !toggleBtn) return;

    let running = !REDUCED_MOTION;
    let tickTimer = null;

    function syncButton() {
      toggleBtn.textContent = running ? 'Pause expiry' : 'Resume expiry';
      toggleBtn.classList.toggle('is-active', running);
      toggleBtn.setAttribute('aria-pressed', String(running));
      if (meta) {
        const hasOutage = Boolean(grid.querySelector('.slot-cell.is-warn'));
        if (hasOutage) {
          meta.textContent = 'Redis is down · leases stay put until it recovers';
        } else {
          meta.textContent = running
            ? 'Leases expire on their own and return to the pool'
            : 'Expiry paused · leased slots stay held';
        }
      }
    }

    function decorateCells() {
      const cells = grid.querySelectorAll('.slot-cell');
      cells.forEach((cell, idx) => {
        const active = cell.classList.contains('is-busy') || cell.classList.contains('is-warn');
        if (!active) {
          delete cell.dataset.ttl;
          delete cell.dataset.ttlMax;
          const bar = cell.querySelector('.slot-ttl-fill');
          if (bar) bar.remove();
          return;
        }
        if (cell.dataset.ttlMax && cell.querySelector('.slot-ttl-fill')) return;
        const maxTtl = 12 + ((idx * 5) % 18);
        cell.dataset.ttlMax = String(maxTtl);
        cell.dataset.ttl = String(maxTtl);
        const fill = document.createElement('i');
        fill.className = 'slot-ttl-fill';
        fill.style.width = '100%';
        cell.appendChild(fill);
      });
      syncButton();
    }

    function stepDecay() {
      if (!running) return;
      if (grid.querySelector('.slot-cell.is-warn')) {
        syncButton();
        return;
      }
      const busy = Array.from(grid.querySelectorAll('.slot-cell.is-busy'));
      if (!busy.length) return;

      let released = 0;
      busy.forEach(cell => {
        const maxTtl = Number(cell.dataset.ttlMax || 18);
        const next = Number(cell.dataset.ttl || maxTtl) - 1;
        if (next <= 0) {
          cell.classList.remove('is-busy');
          cell.classList.add('is-reclaimed');
          delete cell.dataset.ttl;
          delete cell.dataset.ttlMax;
          const bar = cell.querySelector('.slot-ttl-fill');
          if (bar) bar.remove();
          released++;
          setTimeout(() => cell.classList.remove('is-reclaimed'), 650);
        } else {
          cell.dataset.ttl = String(next);
          const bar = cell.querySelector('.slot-ttl-fill');
          if (bar) bar.style.width = `${Math.round((next / maxTtl) * 100)}%`;
        }
      });

      if (released > 0) {
        const remaining = grid.querySelectorAll('.slot-cell.is-busy').length;
        status.textContent = `${remaining * 10} of 500 slots leased · ${released * 10} expired and returned`;
      }
    }

    const observer = new MutationObserver(mutations => {
      const needsDecorate = mutations.some(m =>
        Array.from(m.addedNodes).some(n => n.nodeType === 1 && n.classList && n.classList.contains('slot-cell'))
      );
      if (needsDecorate) decorateCells();
    });
    observer.observe(grid, { childList: true });

    decorateCells();
    tickTimer = setInterval(stepDecay, 650);

    toggleBtn.addEventListener('click', () => {
      running = !running;
      syncButton();
    });

    window.addEventListener('pagehide', () => {
      if (tickTimer) clearInterval(tickTimer);
      observer.disconnect();
    });
  }

  /* 5. WriteFreely ActivityPub / WebFinger Inspector Tabs */
  function initWriteFreelyTabs() {
    const tabs = Array.from(document.querySelectorAll('[data-wf-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-wf-panel]'));
    if (!tabs.length || !panels.length) return;

    function activate(tab) {
      const target = tab.dataset.wfTab;
      tabs.forEach(t => {
        const selected = t === tab;
        t.classList.toggle('is-active', selected);
        t.setAttribute('aria-selected', String(selected));
      });
      panels.forEach(p => {
        p.hidden = p.dataset.wfPanel !== target;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        activate(tabs[nextIdx]);
      });
    });
  }

  /* 6. Résumé Experience Domain Filter */
  function initResumeFilter() {
    const buttons = Array.from(document.querySelectorAll('[data-cv-filter]'));
    const items = Array.from(document.querySelectorAll('.cv-item[data-cv-tags]'));
    const status = document.querySelector('[data-cv-status]');
    if (!buttons.length || !items.length) return;

    let filterGen = 0;

    function setFilter(tag) {
      const gen = ++filterGen;
      buttons.forEach(btn => {
        const active = btn.dataset.cvFilter === tag;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      let shown = 0;
      items.forEach(item => {
        const tags = (item.dataset.cvTags || '').split(/\s+/).filter(Boolean);
        const match = tag === 'all' || tags.includes(tag);
        if (match) shown++;

        if (REDUCED_MOTION) {
          item.classList.remove('is-leaving', 'is-entering');
          item.hidden = !match;
          return;
        }

        if (match) {
          if (item.hidden) {
            item.classList.add('is-entering');
            item.hidden = false;
            requestAnimationFrame(() => {
              if (gen === filterGen) item.classList.remove('is-entering');
            });
          } else {
            item.classList.remove('is-leaving');
          }
        } else if (!item.hidden) {
          item.classList.add('is-leaving');
          setTimeout(() => {
            if (gen === filterGen) {
              item.hidden = true;
              item.classList.remove('is-leaving');
            }
          }, 160);
        }
      });

      if (status) {
        status.textContent = `Showing ${shown} of ${items.length} roles`;
      }
    }

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => setFilter(btn.dataset.cvFilter));
      btn.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight'
          ? (idx + 1) % buttons.length
          : (idx - 1 + buttons.length) % buttons.length;
        buttons[nextIdx].focus();
        setFilter(buttons[nextIdx].dataset.cvFilter);
      });
    });
  }

  /* Trace figures: the HTML holds both states; this reveals one at a time. Motion lives in CSS. */
  function initTraceFigures() {
    document.querySelectorAll('.trace-fig').forEach(fig => {
      const group = fig.querySelector('.fig-toggle');
      if (!group) return;
      const dots = fig.querySelector('[data-dots]');
      if (dots) dots.innerHTML = '<i></i>'.repeat(Number(dots.dataset.dots));
      const set = state => {
        fig.dataset.state = state;
        group.querySelectorAll('[data-state]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.state === state)));
        fig.querySelectorAll('[data-show]').forEach(el => { el.hidden = el.dataset.show !== state; });
      };
      group.hidden = false;
      set(group.querySelector('[data-state]').dataset.state);
      group.addEventListener('click', e => {
        const b = e.target.closest('[data-state]');
        if (b) set(b.dataset.state);
      });
    });
  }

  // The trace reads on scroll. Entries rise in once as they arrive; the axis marker sits on the month you're reading;
  // ▶ Replay sweeps the whole axis in eight seconds, lighting each moment as it passes. Any visitor input stops it.
  function initTrace() {
    const trace = document.querySelector('.trace');
    if (!trace || !('IntersectionObserver' in window)) return;
    const axis = trace.querySelector('.trace-axis');
    const pos = axis.querySelector('[data-trace-pos]');
    const btn = axis.querySelector('[data-trace-replay]');
    const label = btn.textContent;
    const marks = [...axis.querySelectorAll('[data-at]')].sort((a, b) => a.dataset.at - b.dataset.at);
    let reading = null, sweeping = false, raf = 0, timer = 0;

    const show = el => {
      axis.classList.toggle('has-pos', !!el);
      if (!el) return;
      axis.style.setProperty('--at', el.dataset.at);
      pos.textContent = el.dataset.when;
      marks.forEach(m => m.classList.toggle('is-current', !!el.dataset.job && m.dataset.job === el.dataset.job));
    };
    // A zero-height band a third of the way down the screen: whichever entry crosses it is the one being read.
    const band = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      reading = e.target;
      if (!sweeping) show(reading);
    }), { rootMargin: '-35% 0px -65% 0px' });
    trace.querySelectorAll(':is(article, header)[data-at]').forEach(el => band.observe(el));

    if (!REDUCED_MOTION) {
      const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' });
      // Whatever is already on screen stays put; only what is still below the fold waits to rise in.
      trace.querySelectorAll('[data-reveal]').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in'); else io.observe(el);
      });
      trace.classList.add('has-reveal');
    }

    const stop = () => {
      sweeping = false;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      axis.classList.remove('is-sweeping');
      marks.forEach(m => m.classList.remove('is-lit'));
      btn.textContent = label;
      btn.setAttribute('aria-pressed', 'false');
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => removeEventListener(t, onUser, true));
      show(reading);
    };
    const onUser = e => { if (e.type === 'wheel' || e.target !== btn) stop(); };
    btn.addEventListener('click', () => {
      if (sweeping) { stop(); return; }
      sweeping = true;
      btn.textContent = '■ Stop';
      btn.setAttribute('aria-pressed', 'true');
      axis.classList.add('is-sweeping', 'has-pos');
      marks.forEach(m => m.classList.remove('is-current'));
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, onUser, { capture: true, passive: true }));
      let i = 0;
      const t0 = performance.now();
      const frame = now => {
        const at = Math.min(1, (now - t0) / 8000) * 100;
        axis.style.setProperty('--at', at);
        for (; i < marks.length && +marks[i].dataset.at <= at; i++) {
          marks[i].classList.add('is-lit');
          pos.textContent = marks[i].dataset.label;
        }
        if (at < 100) raf = requestAnimationFrame(frame);
        else timer = setTimeout(stop, 1600);
      };
      raf = requestAnimationFrame(frame);
    });
    if (!REDUCED_MOTION) btn.hidden = false;
  }
  initTrace();

  // Quote resolver: exact → normalised → fuzzy (≥85) with negation, number and coverage guards.
  const QR = (() => {
    const NEG = new Set(['no', 'not', 'never', 'none', 'nothing', 'without', 'cannot', 'nor']);
    const norm = s => s.normalize('NFKC').toLowerCase()
      .replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/[*_~#>]/g, '')
      .replace(/n't\b/g, ' not').replace(/[^\p{L}\p{N}.%' ]+/gu, ' ').replace(/(?<!\d)\.|\.(?!\d)/g, ' ')
      .replace(/\s+/g, ' ').trim();
    const words = s => norm(s).split(' ').filter(Boolean);
    const lev = (a, b) => {
      const row = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) {
        let prev = row[0]; row[0] = i;
        for (let j = 1; j <= b.length; j++) {
          const tmp = row[j];
          row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
          prev = tmp;
        }
      }
      return row[b.length];
    };
    const ratio = (a, b) => 100 * (1 - lev(a, b) / Math.max(a.length, b.length, 1));
    const nums = ws => ws.filter(w => /\d/.test(w)).sort().join(' ');
    const negs = ws => ws.filter(w => NEG.has(w)).sort().join(' ');
    return (quote, source) => {
      if (!quote.trim()) return { ok: false, steps: ['Empty quote: nothing to anchor, so it is rejected.'] };
      if (source.includes(quote)) return { ok: true, tier: 'exact', span: quote, steps: ['Exact match: the quote appears verbatim, so it is kept.'] };
      const steps = ['Exact match: not found.'];
      const q = words(quote), s = words(source);
      if (` ${s.join(' ')} `.includes(` ${q.join(' ')} `)) {
        steps.push('Normalised match: found once markdown, quote marks and punctuation are ignored. Kept.');
        return { ok: true, tier: 'normalised', words: q, steps };
      }
      steps.push('Normalised match: not found.');
      let best = { score: -1 };
      const qs = q.join(' ');
      for (let len = Math.max(1, q.length - 2); len <= q.length + 2; len++) {
        for (let i = 0; i + len <= s.length; i++) {
          const win = s.slice(i, i + len), score = ratio(qs, win.join(' '));
          if (score > best.score) best = { score, win };
        }
      }
      const score = Math.round(best.score);
      if (score < 85) { steps.push(`Fuzzy match: best window scores ${score}, below 85. Rejected.`); return { ok: false, steps }; }
      const cover = Math.round(100 * q.filter(w => best.win.includes(w)).length / q.length);
      steps.push(`Fuzzy match: “${best.win.join(' ')}” scores ${score}.`);
      if (negs(q) !== negs(best.win)) { steps.push('Negation disagrees with the source. Rejected.'); return { ok: false, steps }; }
      if (nums(q) !== nums(best.win)) { steps.push('A figure differs from the source. Rejected.'); return { ok: false, steps }; }
      if (cover < 60) { steps.push(`Only ${cover}% of the quote’s words appear in the source. Rejected.`); return { ok: false, steps }; }
      steps.push(`Negation and figures agree, ${cover}% coverage. Kept.`);
      return { ok: true, tier: 'fuzzy', words: best.win, steps };
    };
  })();
  window.__resolveQuote = QR;

  function initQuoteResolver() {
    document.querySelectorAll('[data-quote-resolver]').forEach(fig => {
      const input = fig.querySelector('[data-qr-input]'), out = fig.querySelector('[data-qr-steps]');
      const srcEl = fig.querySelector('[data-qr-source]'), source = srcEl.textContent;
      const presets = fig.querySelector('[data-qr-presets]');
      const run = () => {
        const r = QR(input.value, source);
        fig.dataset.verdict = r.ok ? 'kept' : 'rejected';
        out.innerHTML = '';
        r.steps.forEach(t => { const li = document.createElement('li'); li.textContent = t; out.appendChild(li); });
        srcEl.textContent = source;
        if (r.ok && r.tier === 'exact') {
          const i = source.indexOf(r.span);
          srcEl.innerHTML = '';
          srcEl.append(source.slice(0, i), Object.assign(document.createElement('mark'), { textContent: r.span }), source.slice(i + r.span.length));
        }
      };
      presets.hidden = false;
      presets.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { input.value = b.dataset.q; run(); } });
      input.addEventListener('input', run);
      run();
    });
  }
  initQuoteResolver();

  // Blog follow trace: the bars draw once, in order, when it first scrolls in.
  const follow = document.querySelector('.follow-trace');
  if (follow && !REDUCED_MOTION && 'IntersectionObserver' in window) {
    const r = follow.getBoundingClientRect();
    if (!(r.top < innerHeight && r.bottom > 0)) {
      follow.classList.add('has-reveal');
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { follow.classList.add('is-in'); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
      io.observe(follow);
    }
  }

  initTraceFigures();
  initCallAudio();
  initAuditStream();
  initAdFan();
  initRedisTtl();
  initWriteFreelyTabs();
  initResumeFilter();
})();
