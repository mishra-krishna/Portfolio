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
assert.equal(figs.length, 4);
for (const fig of figs) {
  const buttons = [...fig.querySelectorAll('.fig-toggle [data-state]')];
  assert.equal(fig.dataset.state, buttons[0].dataset.state, fig.dataset.sim);
  assert.ok(!fig.querySelector('.fig-toggle').hidden);
  const last = buttons[buttons.length - 1];
  last.click();
  assert.equal(fig.dataset.state, last.dataset.state);
  assert.equal(last.getAttribute('aria-pressed'), 'true');
  const shown = [...fig.querySelectorAll('[data-show]')].filter(el => !el.hidden);
  assert.deepEqual(shown.map(el => el.dataset.show), [last.dataset.state], 'exactly the chosen state is visible');
}
assert.equal(window.document.querySelectorAll('[data-dots] i').length, 1250);
console.log('trace figures ok');
