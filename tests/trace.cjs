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
const figs = [...window.document.querySelectorAll('.trace-fig')].filter(f => f.querySelector('.fig-toggle'));
assert.equal(figs.length, 3);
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
assert.equal(window.document.querySelectorAll('[data-dots] i').length, 250);
// The quote resolver is real logic: check each rung of the ladder and each guard.
const resolve = window.__resolveQuote;
const src = 'There’s no guarantee you’ll get a refund, and our fee is 39.9% of what you recover.';
const cases = [
  ['There’s no guarantee you’ll get a refund', true, 'exact'],
  ["**there's no guarantee** you'll get a refund.", true, 'normalized'],
  ['there’s a guarantee you’ll get a refund', false, /Negation/],
  ['our fee is 9.39% of what you recover', false, /figure/],
  ['you might get a refund of your money', false, /below 85|Rejected/],
  ['our fee is 39.9 percent of what you recover', false, null],
];
for (const [q, ok, expect] of cases) {
  const r = resolve(q, src);
  assert.equal(r.ok, ok, q + ' → ' + r.steps.join(' | '));
  if (typeof expect === 'string') assert.equal(r.tier, expect, q);
  else if (expect) assert.match(r.steps.join(' '), expect, q);
}
const fig = window.document.querySelector('[data-quote-resolver]');
fig.querySelector('[data-q*="9.39"]').click();
assert.equal(fig.dataset.verdict, 'rejected');
console.log('trace figures ok');
// A write-up's back link (/#span-build-then-buy) opens the job's "more" fold and the moment's own fold.
{
  const d = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/#span-build-then-buy' });
  d.window.matchMedia = () => ({ matches: true });
  d.window.HTMLElement.prototype.scrollIntoView = () => {};
  d.window.eval(script);
  const m = d.window.document.getElementById('span-build-then-buy');
  assert.ok(m.closest('.trace-rest').open, 'job fold opened');
  assert.ok(m.querySelector(':scope > .trace-fold').open, 'moment fold opened');
  console.log('trace deep link ok');
}
