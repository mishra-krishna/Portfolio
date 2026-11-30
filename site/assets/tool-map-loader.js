(() => {
  const map = document.querySelector('[data-tool-map]');
  const section = map.closest('.skills-section');
  const base = document.currentScript.src;
  const offline = location.protocol === 'file:';
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  let loading, observer;

  function start() {
    if (!loading) {
      observer?.disconnect();
      const files = offline ? ['tool-map.js'] : ['skill-panels.js', 'tool-map-run.js', 'tool-map.js'];
      loading = window.loadPortfolioScripts(base, files)
        .catch(() => {}) // The printed map and card still have working links if a script fails.
        .then(() => listeners.abort());
    }
    return loading;
  }

  section.addEventListener('focusin', start, options);
  section.addEventListener('click', event => {
    const control = event.target.closest('.map-dot, #skill-card a, .skill-chips a');
    if (!control || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    if (offline || control.origin !== location.origin || !control.pathname.startsWith('/skills/')) return;
    event.preventDefault();
    event.stopPropagation();
    const url = location.href;
    start().then(() => {
      if (control.isConnected && location.href === url) control.click();
    });
  }, options);
  section.addEventListener('keydown', event => {
    if (event.key === 'Escape' && event.target.closest('#skill-card, [data-tool-map]')) {
      document.querySelector('#skill-card [data-up]')?.click();
    }
  }, options);

  if (section.classList.contains('standalone') || location.hash === '#skills' || !window.IntersectionObserver) {
    start();
  } else {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) start();
    }, { rootMargin: window.innerHeight + 'px 0px' });
    observer.observe(map);
  }
})();
