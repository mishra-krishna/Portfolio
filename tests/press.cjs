// Run after `python3 build.py`, with jsdom on NODE_PATH: the work tallies, the token budget and the footer pressure.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'site/assets/press.js'), 'utf8');
const load = ({ reduced = false, fine = true } = {}) => {
  const { window } = new JSDOM(html, { runScripts: 'outside-only' });
  window.matchMedia = q => ({ matches: q.includes('reduce') ? reduced : q.includes('pointer') ? fine : false });
  window.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(el) { this.cb([{ isIntersecting: true, target: el }]); } disconnect() {} unobserve() {} };
  window.requestAnimationFrame = () => 0; // frames are checked through tally(), not run here
  window.eval(script);
  return window;
};

// Tallies: every number counts up from zero; a "before → after" counts the after down from the before.
const w = load();
const { tally, pressure } = w.__press;
assert.equal(tally('40+', 0), '0+');
assert.equal(tally('40+', 1), '40+');
assert.equal(tally('6', 0.5), '3');
assert.equal(tally('$1.27 → $0.17', 0), '$1.27 → $1.27');
assert.equal(tally('$1.27 → $0.17', 1), '$1.27 → $0.17');
assert.equal(tally('$1.27 → $0.17', 0.5), '$1.27 → $0.72');
assert.equal(tally('no number', 0.3), 'no number');

// Pressure: full weight under the pointer, the set weight past the radius, never outside the font's 200–800.
assert.equal(pressure(0, 500), 760);
assert.equal(pressure(1000, 500), 500);
assert.ok(pressure(60, 500) > pressure(120, 500));
assert.ok(pressure(0, 400) <= 800);

// While the figures count, a screen reader still gets each one whole.
assert.deepEqual([...w.document.querySelectorAll('.index-stat b .sr-only')].map(s => s.textContent), ['40+', '6', '$1.27 → $0.17']);
assert.deepEqual([...w.document.querySelectorAll('.index-stat b [aria-hidden]')].map(s => s.textContent), ['0+', '0', '$1.27 → $1.27']);

// The pinned case's budget meter is decoration; the readout text still says MAX_TOKENS.
assert.equal(w.document.querySelector('.case-budget').getAttribute('aria-hidden'), 'true');

// Footer: the line still reads exactly, once, for a screen reader; the letters are a hidden copy.
const foot = w.document.querySelector('.foot-display');
assert.equal(foot.querySelector('.sr-only').textContent, 'Inference, Craft & Autonomy.');
const letters = foot.querySelectorAll('[aria-hidden="true"] .pl');
assert.equal([...letters].map(l => l.textContent).join(''), 'Inference,Craft&Autonomy.');
assert.equal(foot.querySelectorAll('em .pl').length, 'Autonomy.'.length, 'italic stays on Autonomy.');

// Reduced motion or a coarse pointer: the footer stays as set.
for (const opts of [{ reduced: true }, { fine: false }]) {
  const r = load(opts);
  assert.equal(r.document.querySelectorAll('.foot-display .pl').length, 0);
}
console.log('press ok');
