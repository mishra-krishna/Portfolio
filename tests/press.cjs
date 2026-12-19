// Run after `python3 build.py`, with jsdom on NODE_PATH: the work tallies and the token budget.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'site/assets/press.js'), 'utf8');
const load = ({ reduced = false } = {}) => {
  const { window } = new JSDOM(html, { runScripts: 'outside-only' });
  window.matchMedia = q => ({ matches: q.includes('reduce') ? reduced : false });
  window.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(el) { this.cb([{ isIntersecting: true, target: el }]); } disconnect() {} unobserve() {} };
  window.requestAnimationFrame = () => 0; // frames are checked through tally(), not run here
  window.eval(script);
  return window;
};

// Tallies: every number counts up from zero; a "before → after" counts the after down from the before.
const w = load();
const { tally } = w.__press;
assert.equal(tally('40+', 0), '0+');
assert.equal(tally('40+', 1), '40+');
assert.equal(tally('6', 0.5), '3');
assert.equal(tally('$1.27 → $0.17', 0), '$1.27 → $1.27');
assert.equal(tally('$1.27 → $0.17', 1), '$1.27 → $0.17');
assert.equal(tally('$1.27 → $0.17', 0.5), '$1.27 → $0.72');
assert.equal(tally('no number', 0.3), 'no number');

// While the figures count, a screen reader still gets each one whole.
assert.deepEqual([...w.document.querySelectorAll('.index-stat b .sr-only')].map(s => s.textContent), ['40+', '6', '$1.27 → $0.17']);
assert.deepEqual([...w.document.querySelectorAll('.index-stat b [aria-hidden]')].map(s => s.textContent), ['0+', '0', '$1.27 → $1.27']);

// The work is a contact sheet: every frame is a one-ink plate the scorer has boxed and tabbed; only the pick is in pencil.
const frames = [...w.document.querySelectorAll('.index-entry')];
assert.equal(frames.length, 4);
frames.forEach(f => {
  assert.match(f.querySelector('.sheet-plate .plate-ink').getAttribute('style'), /work-[a-z-]+\.webp/);
  assert.ok(f.querySelector('.mk-box') && f.querySelector('.mk-tag text').textContent.trim(), 'boxed and tabbed');
  assert.equal(f.querySelector('.sheet-plate').getAttribute('aria-hidden'), 'true');
});
assert.deepEqual(frames.map(f => !!f.querySelector('.sheet-pick')), [true, false, false, false]);
assert.equal(frames[1].querySelector('.mk-box').classList.contains('is-unsure'), true, 'the audit that passed is the unsure one');
for (const f of frames) {
  const [x, y, , h] = ['x', 'y', 'width', 'height'].map(a => +f.querySelector('.mk-box').getAttribute(a));
  assert.ok(y - 30 >= 40 && y + h <= 440, 'box and tab inside the 16:10 crop');
}

// The pinned case's budget meter is decoration; the readout text still says MAX_TOKENS.
assert.equal(w.document.querySelector('.case-budget').getAttribute('aria-hidden'), 'true');

// Reduced motion: the figures stay as set.
const r = load({ reduced: true });
assert.deepEqual([...r.document.querySelectorAll('.index-stat b')].map(b => b.textContent), ['40+', '6', '$1.27 → $0.17']);

// Sheets: paper.js wraps each spread so it holds only until the next covers it; wide screens stack, phones and
// reduced motion do not, and nothing is reordered or lost on the way.
const paper = fs.readFileSync(path.join(root, 'site/assets/paper.js'), 'utf8');
const stackAt = ({ wide, reduced }) => {
  const { window } = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
  window.matchMedia = q => ({ matches: q.includes('reduce') ? reduced : q.includes('min-width') ? wide : false, addEventListener() {} });
  window.IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} };
  window.eval(paper);
  return window;
};
const ids = [...new JSDOM(html).window.document.querySelectorAll('main > section[data-paper]')].map(s => s.id || s.className);
const wide = stackAt({ wide: true, reduced: false });
assert.ok(wide.document.documentElement.classList.contains('is-stacked'));
assert.deepEqual([...wide.document.querySelectorAll('main > .sheet > section')].map(s => s.id || s.className), ids);
assert.equal(wide.document.querySelectorAll('main > .sheet').length, ids.length);
assert.equal(stackAt({ wide: false, reduced: false }).document.documentElement.classList.contains('is-stacked'), false);
const still = stackAt({ wide: true, reduced: true });
assert.equal(still.document.documentElement.classList.contains('is-stacked'), false);
assert.equal(still.document.querySelectorAll('.sheet').length, 0);

// Press marks: every sheet, at every width and under reduced motion, carries one hidden set of proof marks, numbered
// in page order and naming its stock.
for (const win of [wide, still]) {
  const secs = [...win.document.querySelectorAll('main section[data-paper]')].filter(s => s.querySelector(':scope > .press-marks'));
  assert.equal(secs.length, ids.length);
  secs.forEach((s, i) => {
    const m = s.querySelectorAll(':scope > .press-marks');
    assert.equal(m.length, 1);
    assert.equal(m[0].getAttribute('aria-hidden'), 'true');
    assert.match(m[0].querySelector('.press-slug').textContent, new RegExp(`^sheet ${String(i + 1).padStart(2, '0')} of 0${ids.length} · [a-z]+ stock`));
    assert.equal(m[0].querySelector('.press-no').textContent, String(i + 1).padStart(2, '0'));
  });
}
assert.match(wide.document.querySelector('#trace .press-slug').textContent, /newsprint stock/);
console.log('press ok');
