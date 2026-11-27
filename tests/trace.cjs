// Run after `python3 build.py`, with jsdom on NODE_PATH: each trace figure starts "before" and toggles to "after".
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'site/assets/subpages.js'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only' });
const { window } = dom;
window.matchMedia = () => ({ matches: true });
window.eval(script);
const figs = [...window.document.querySelectorAll('.trace-fig')];
assert.equal(figs.length, 3);
for (const fig of figs) {
  assert.equal(fig.dataset.state, 'before', fig.dataset.sim);
  assert.ok(!fig.querySelector('.fig-toggle').hidden);
  const after = fig.querySelector('[data-state="after"]');
  after.click();
  assert.equal(fig.dataset.state, 'after');
  assert.equal(after.getAttribute('aria-pressed'), 'true');
}
assert.equal(window.document.querySelectorAll('[data-dots] i').length, 1250);
console.log('trace figures ok');
