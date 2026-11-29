// Loads scripts on demand, in order, each at most once. Resolves when the last one has run.
(() => {
  const loaded = new Map();
  const load = src => {
    if (!loaded.has(src)) {
      loaded.set(src, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = () => { loaded.delete(src); script.remove(); reject(new Error('Could not load ' + src)); };
        document.head.appendChild(script);
      }));
    }
    return loaded.get(src);
  };
  // The first request starts right away; the rest wait their turn because later files read earlier ones.
  window.loadPortfolioScripts = (base, [first, ...rest]) =>
    rest.reduce((previous, file) => previous.then(() => load(new URL(file, base).href)), load(new URL(first, base).href));
})();
