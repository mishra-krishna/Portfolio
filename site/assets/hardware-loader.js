(() => {
  const base = document.currentScript.src;
  const files = ['vendor/three.min.js', 'vendor/OrbitControls.js', 'vendor/gsap.min.js',
    'vendor/RoomEnvironment.js', 'vendor/RoundedBoxGeometry.js', 'hardware-3d.js'];
  const sections = new Map();
  // No WebGL: skip the ~200 KB of 3D code and let style.css fold the controls that would do nothing.
  const gl = (() => { try { return document.createElement('canvas').getContext('webgl'); } catch { return null; } })();
  if (!gl) {
    for (const section of document.querySelectorAll('#keyboard, #node')) section.dataset.no3d = '';
    return;
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext(); // the probe's context is not needed
  let download;
  function preload() {
    if (!download) download = window.loadPortfolioScripts(base, files)
      .then(() => { approaching?.disconnect(); return true; })
      .catch(() => { download = null; return false; });
    return download;
  }

  for (const section of document.querySelectorAll('#keyboard, #node')) {
    const canvas = section.querySelector('canvas');
    section.dataset.kbdLoading = ''; // style.css holds the canvas's space until it renders
    const listeners = new AbortController();
    const options = { capture: true, signal: listeners.signal };
    let loading;

    function start() {
      if (!loading) {
        loading = preload().then(ready => {
          if (!ready) { loading = null; return false; }
          canvas.dispatchEvent(new Event('hardware:mount'));
          listeners.abort();
          observer?.unobserve(section);
          return true;
        });
      }
      return loading;
    }
    sections.set('#' + section.id, start);
    section.addEventListener('focusin', start, options);
    section.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      start().then(ready => { if (ready && button.isConnected) button.click(); });
    }, options);
    // A cold tap can land on the Pi before its raycaster is installed.
    if (section.id === 'node') canvas.addEventListener('pointerdown', event => {
      const tap = new MouseEvent('hardware:inspect', event);
      start().then(ready => { if (ready) canvas.dispatchEvent(tap); });
    }, options);
  }

  const approaching = window.IntersectionObserver && new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) preload();
  }, { rootMargin: window.innerHeight + 'px 0px' });
  const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) sections.get('#' + entry.target.id)();
    }
  }, { rootMargin: '240px' });
  for (const [hash, start] of sections) {
    const section = document.querySelector(hash);
    approaching?.observe(section);
    observer?.observe(section);
    if (!observer || location.hash === hash) start();
  }
  window.addEventListener('hashchange', () => sections.get(location.hash)?.());
  function warmLink(event) {
    const link = event.target.closest('a');
    if (link && link.pathname === location.pathname && sections.has(link.hash)) preload();
  }
  document.addEventListener('focusin', warmLink);
  document.addEventListener('click', warmLink, true);
})();
