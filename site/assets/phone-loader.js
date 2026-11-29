(() => {
  const phone = document.querySelector('[data-phone]');
  const section = phone.closest('.skills-section');
  const base = document.currentScript.src;
  const offline = location.protocol === 'file:';
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  let loading, observer;

  function start() {
    if (!loading) {
      observer?.disconnect();
      phone.querySelector('.search')?.removeAttribute('hidden');
      const files = offline ? ['phone.js'] : ['phone-panels.js', 'phone.js'];
      loading = window.loadPortfolioScripts(base, files)
        .catch(() => {}) // The printed panel still has working links if a script fails.
        .then(() => listeners.abort());
    }
    return loading;
  }

  section.addEventListener('focusin', start, options);
  section.addEventListener('click', event => {
    const control = event.target.closest('[data-phone] button, #phone-panel a, .skill-chips a');
    if (!control || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    if (control.href && (offline || control.origin !== location.origin || !control.pathname.startsWith('/skills/'))) return;
    event.preventDefault();
    event.stopPropagation();
    const url = location.href;
    start().then(() => {
      if (control.isConnected && location.href === url) control.click();
    });
  }, options);
  section.addEventListener('keydown', event => {
    if (event.key === 'Escape' && event.target.closest('#phone-panel')) {
      phone.querySelector('[data-up]')?.click();
    }
  }, options);

  if (section.classList.contains('standalone') || location.hash === '#skills' || !window.IntersectionObserver) {
    start();
  } else {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) start();
    }, { rootMargin: window.innerHeight + 'px 0px' });
    observer.observe(phone);
  }
})();
