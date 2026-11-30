// Every card also has a static URL. Keep only navigation state in history.
(() => {
  const map = document.querySelector('[data-tool-map]');
  const card = document.getElementById('skill-card');
  const screens = window.skillPanels;
  if (!map || !card) return;

  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const svg = map.querySelector('.map-lines');
  const dots = new Map([...map.querySelectorAll('.map-dot')].map(dot => [dot.pathname, dot]));
  const at = dot => ['--x', '--y'].map(name => parseFloat(dot.style.getPropertyValue(name)));
  let activePath = '';

  // Draws a dot's five nearest; null clears. Used for the open tool and for hover/focus previews.
  function link(dot) {
    for (const other of dots.values()) other.classList.remove('is-near');
    svg.replaceChildren();
    if (!dot) return;
    const [x1, y1] = at(dot);
    for (const slug of dot.dataset.near.split(' ')) {
      const near = dots.get('/skills/' + slug + '/');
      const [x2, y2] = at(near);
      near.classList.add('is-near');
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      Object.entries({ x1, y1, x2, y2 }).forEach(([key, value]) => line.setAttribute(key, value));
      svg.append(line);
    }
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
      (priorLink || card.querySelector('h2')).focus({ preventScroll: true });
      // Stacked layout: the card sits under the map, so bring it into view.
      if (card.getBoundingClientRect().top > innerHeight * .7) {
        card.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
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
