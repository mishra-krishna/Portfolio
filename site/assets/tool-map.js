// Every card also has a static URL. Keep only navigation state in history.
(() => {
  const map = document.querySelector('[data-tool-map]');
  const card = document.getElementById('skill-card');
  const screens = window.skillPanels;
  if (!map || !card) return;

  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const field = map.querySelector('.map-field');
  const svg = map.querySelector('.map-lines');
  const dots = new Map([...map.querySelectorAll('.map-dot')].map(dot => [dot.pathname, dot]));
  const at = dot => ['--x', '--y'].map(name => parseFloat(dot.style.getPropertyValue(name)));
  const place = (dot, x, y) => { dot.style.setProperty('--x', x + '%'); dot.style.setProperty('--y', y + '%'); };
  const home = dot => map.classList.contains('is-time') ? [dot.dataset.tx, dot.dataset.ty] : [dot.dataset.x, dot.dataset.y];
  let activePath = '';
  let tween = 0;
  // jsdom and old engines: fall back to timers.
  const raf = window.requestAnimationFrame?.bind(window) || (fn => setTimeout(() => fn(performance.now()), 16));
  const caf = window.cancelAnimationFrame?.bind(window) || clearTimeout;

  // Label sides are chosen at build time for a wide map. On a phone a shown label (plus its similarity) can run off
  // either edge or into another shown label, so each takes the clearer side: the hovered or open tool first, then its
  // neighbours, most similar first. A neighbour that collides on both sides keeps its dot and line but hides its name
  // (the card lists it). A folder name under a shown label fades. All reads come before the writes: one layout.
  const names = map.querySelectorAll('.map-regions span');
  function fit(lead) {
    const box = field.getBoundingClientRect();
    const compact = innerWidth <= 600;
    const bounds = compact ? field.parentElement.getBoundingClientRect() : box;
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const taken = [], sides = new Map();
    const rank = dot => dot === lead ? 3 : dot.hasAttribute('aria-current') ? 2 : Number(dot.firstElementChild.dataset.sim || 0);
    const points = [...dots.values()].map(dot => {
      const [x, y] = at(dot);
      const cx = box.left + x / 100 * box.width;
      const cy = box.top + y / 100 * box.height;
      return { dot, cx, marker: { left: cx - 4, right: cx + 4, top: cy - 4, bottom: cy + 4 } };
    });
    for (const { dot, cx } of points.sort((a, b) => rank(b.dot) - rank(a.dot))) {
      const r = dot.firstElementChild.getBoundingClientRect();
      if (!r.width) continue; // label hidden
      // The dot sits at the same point on either side, so the other side is the mirror image around it.
      const mirror = { left: 2 * cx - r.right, right: 2 * cx - r.left, top: r.top, bottom: r.bottom };
      const [built, other] = dot.classList.contains('is-flip') ? [mirror, r] : [r, mirror];
      const shown = rank(dot) > 1 || dot.matches('.is-near, [data-in-group]');
      const cost = span => {
        if (span.left < bounds.left - 4 || span.right > bounds.right + 4) return 100;
        if (!shown) return 0;
        const labels = taken.filter(label => hit(span, label)).length;
        const markers = compact ? points.filter(p => p.dot !== dot && hit(span, p.marker)).length : 0;
        return labels + markers;
      };
      const flip = cost(other) < cost(built);
      const hush = shown && rank(dot) < 2 && cost(flip ? other : built) > 0;
      sides.set(dot, [flip, hush]);
      if (shown && !hush) taken.push(flip ? other : built);
    }
    const covered = [...names].map(name => taken.some(t => hit(name.getBoundingClientRect(), t)));
    for (const [dot, [flip, hush]] of sides) {
      dot.classList.toggle('is-flip', flip);
      dot.classList.toggle('is-hushed', hush);
    }
    names.forEach((name, i) => name.classList.toggle('is-covered', covered[i]));
  }
  window.addEventListener('resize', () => fit());

  // Draws a dot's five nearest, with similarity; null clears. Used for the open tool and for hover/focus previews.
  function link(dot) {
    queueMicrotask(() => fit(dot)); // after the near labels and their similarities are shown
    for (const other of dots.values()) {
      other.classList.remove('is-near');
      other.firstElementChild.removeAttribute('data-sim');
    }
    caf(tween);
    svg.replaceChildren();
    if (!dot) return;
    const [x1, y1] = at(dot);
    const sims = dot.dataset.sims.split(' ');
    const ends = dot.dataset.near.split(' ').map((slug, k) => {
      const near = dots.get('/skills/' + slug + '/');
      near.classList.add('is-near');
      near.firstElementChild.dataset.sim = Number(sims[k]).toFixed(2); // attr() reads the label's own attribute
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      Object.entries({ x1, y1, x2: x1, y2: y1 }).forEach(([key, value]) => line.setAttribute(key, value));
      svg.append(line);
      return [line, ...at(near)];
    });
    // Lines grow out from the dot.
    const start = performance.now();
    const grow = now => {
      const t = reducedMotion ? 1 : Math.min(1, Math.max(0, now - start) / 220);
      const e = 1 - (1 - t) ** 3;
      for (const [line, x2, y2] of ends) {
        line.setAttribute('x2', x1 + (x2 - x1) * e);
        line.setAttribute('y2', y1 + (y2 - y1) * e);
      }
      if (t < 1) tween = raf(grow);
    };
    grow(start);
  }

  function mark(path) {
    activePath = path;
    const folder = path.match(/^\/skills\/folders\/([^/]+)\/$/)?.[1];
    for (const dot of dots.values()) {
      dot.toggleAttribute('data-in-group', dot.dataset.group === folder);
      if (dot.pathname === path) dot.setAttribute('aria-current', 'page');
      else dot.removeAttribute('aria-current');
    }
    link(dots.get(path));
  }

  map.addEventListener('pointerover', event => {
    const dot = event.target.closest('.map-dot');
    if (dot) link(dot);
  });
  map.addEventListener('pointerleave', () => link(dots.get(activePath)));
  map.addEventListener('focusin', event => link(event.target.closest('.map-dot')));
  map.addEventListener('focusout', event => {
    if (!map.contains(event.relatedTarget)) link(dots.get(activePath));
  });

  // Meaning | Time: every dot flies to its other home.
  const viewButtons = map.querySelectorAll('[data-view]');
  let settle = 0;
  function setView(view, animate = !reducedMotion) {
    if (map.classList.contains('is-time') === (view === 'time')) return;
    finishIntro();
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    map.classList.toggle('is-time', view === 'time');
    clearTimeout(settle);
    if (animate) map.classList.add('is-moving');
    for (const dot of dots.values()) place(dot, ...home(dot));
    const done = () => { map.classList.remove('is-moving'); link(dots.get(activePath)); };
    if (!animate) done();
    else settle = setTimeout(done, 900 + dots.size * 8);
  }
  viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  map.querySelector('.map-views').hidden = false;

  // The intro replays the recorded t-SNE run (scripts/embed_tools.py) the first time the map comes into view.
  const run = window.toolMapRun;
  const readout = { iter: map.querySelector('[data-iter]'), kl: map.querySelector('[data-kl]') };
  const order = [...dots.values()];
  let introFrame = 0;
  function frame(k, mix = 0) {
    const a = run.frames[k], b = run.frames[Math.min(k + 1, run.frames.length - 1)];
    order.forEach((dot, i) => place(dot, ...[0, 1].map(d => (a[2 * i + d] + (b[2 * i + d] - a[2 * i + d]) * mix) / 10)));
    readout.iter.textContent = run.iters[k];
    readout.kl.textContent = run.kl[k].toFixed(2);
  }
  function finishIntro() {
    if (!map.classList.contains('is-running')) return;
    caf(introFrame);
    map.classList.remove('is-running');
    frame(run.frames.length - 1); // the last frame is the placed map
    link(dots.get(activePath));
  }
  function playIntro() {
    // From Time (or mid-flight), jump straight to the first frame instead of flying back to Meaning first.
    setView('meaning', false);
    clearTimeout(settle);
    map.classList.remove('is-moving');
    map.classList.add('is-running');
    frame(0);
    link(null);
    const start = performance.now();
    const last = run.frames.length - 1;
    const step = now => {
      const t = Math.min(1, Math.max(0, now - start) / 3000); // the first tick can be stamped before start
      const f = t ** 1.5 * last; // clusters form in the early frames, so they get the most time
      frame(Math.floor(f), f % 1);
      if (t < 1) introFrame = raf(step);
      else finishIntro();
    };
    introFrame = raf(step);
  }
  if (run && !reducedMotion) {
    const replay = map.querySelector('[data-replay]');
    replay.hidden = false;
    replay.addEventListener('click', playIntro);
    ['pointerdown', 'focusin'].forEach(type => field.addEventListener(type, finishIntro));
    const standalone = map.closest('.skills-section')?.classList.contains('standalone');
    if (!standalone && location.hash !== '#skills' && window.IntersectionObserver) {
      let primed = false;
      const watch = new IntersectionObserver(([entry]) => {
        if (!primed && entry.intersectionRatio === 0) {
          primed = true;
          map.classList.add('is-running');
          frame(0);
        } else if (primed && entry.intersectionRatio >= .35) {
          watch.disconnect();
          playIntro();
        } else if (!primed) watch.disconnect(); // already on screen: keep the finished map
      }, { threshold: [0, .35] });
      watch.observe(field);
    }
  }

  // Touch: a tap opens the nearest dot within a fingertip, so the dots can stay 8px and a neighbour's label lying
  // over a dot can't take its tap. A tap on a label away from every dot opens that label's tool.
  field.addEventListener('click', event => {
    if (event.pointerType === 'mouse' || !event.detail) return; // detail 0: keyboard or script, not a tap
    const tapped = event.target.closest('.map-dot');
    const box = field.getBoundingClientRect();
    let nearest = null, best = 22;
    for (const dot of dots.values()) {
      const [x, y] = at(dot);
      const d = Math.hypot(box.left + x / 100 * box.width - event.clientX, box.top + y / 100 * box.height - event.clientY);
      if (d < best) { best = d; nearest = dot; }
    }
    if (!nearest || nearest === tapped) return;
    event.preventDefault();
    nearest.click();
  });

  // A soft light follows the pointer; labels within reach brighten.
  if (!reducedMotion && window.matchMedia?.('(hover: hover)').matches) {
    let lens = 0;
    field.addEventListener('pointermove', event => {
      caf(lens);
      lens = raf(() => {
        const box = field.getBoundingClientRect();
        const mx = (event.clientX - box.left) / box.width * 100, my = (event.clientY - box.top) / box.height * 100;
        field.style.setProperty('--mx', mx + '%');
        field.style.setProperty('--my', my + '%');
        for (const dot of dots.values()) {
          const [x, y] = at(dot);
          dot.classList.toggle('is-lit', Math.hypot(x - mx, y - my) < 12);
        }
      });
    });
    field.addEventListener('pointerleave', () => {
      caf(lens);
      field.style.removeProperty('--mx');
      for (const dot of dots.values()) dot.classList.remove('is-lit');
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.activeElement?.closest('#skill-card, [data-tool-map]')) {
      card.querySelector('[data-up]')?.click();
    }
  });

  // The offline review uses ordinary file links because local files have no site origin.
  if (location.protocol === 'file:' || !screens) return;

  const homeTitle = document.title;
  const initialPath = screens[location.pathname] ? location.pathname : '/skills/';
  let current = history.state?.tools || { path: initialPath, depth: 0 };

  function show(state, moveFocus, keepMarkup = false) {
    const screen = screens[state.path];
    if (!screen) return;
    if (!keepMarkup) card.innerHTML = screen.html;
    card.className = '';
    if (moveFocus && !reducedMotion) {
      void card.offsetWidth;
      card.className = 'is-swapped';
    }
    if (moveFocus) {
      const priorLink = [...card.querySelectorAll('a')].find(a => a.pathname === state.focus) || dots.get(state.focus);
      const target = priorLink || card.querySelector('h2');
      target.focus({ preventScroll: true });
      const panel = card.contains(target) ? card : target;
      const top = panel.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * .7) {
        panel.scrollIntoView({ block: panel === card ? 'start' : 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
    document.title = location.pathname === '/' ? homeTitle : screen.title + ' · Krishna Misra';
    const heading = document.querySelector('[data-skill-heading]'); // standalone skill pages name the open card
    if (heading) heading.textContent = state.path === '/skills/' ? heading.dataset.index : screen.title;
    current = state;
    mark(state.path);
  }

  function remember(focus) {
    current = { ...current, focus };
    history.replaceState({ ...history.state, tools: current }, '');
  }

  function navigateTo(path, href) {
    if (!screens[path]) return;
    const next = { path, parent: current.path, depth: current.depth + 1 };
    history.pushState({ tools: next }, '', href || path);
    show(next, true);
  }

  document.querySelector('.skills-section').addEventListener('click', event => {
    const link = event.target.closest('.map-dot, #skill-card a, .skill-chips a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.origin !== location.origin || !screens[link.pathname]) return;
    event.preventDefault();
    remember(link.pathname);
    if (link.hasAttribute('data-up') && current.parent === link.pathname) {
      history.back();
      return;
    }
    navigateTo(link.pathname, link.href);
  });

  window.addEventListener('popstate', event => {
    const next = event.state?.tools;
    if (next) show(next, true);
    else if (location.pathname === '/') show({ path: '/skills/', depth: 0 }, false);
  });
  history.replaceState({ ...history.state, tools: current }, '');
  // The static card may already hold focus; keep its markup when it is the one printed.
  show(current, false, current.path === initialPath);
})();
