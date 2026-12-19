// Run after `python3 build.py`, with jsdom on NODE_PATH: film loops inside the name and the footer words.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'site/assets/films.js'), 'utf8');
const load = ({ reduced = false } = {}) => {
  const { window } = new JSDOM(html, { runScripts: 'outside-only' });
  window.matchMedia = q => ({ matches: q.includes('reduce') ? reduced : false });
  window.IntersectionObserver = class { observe() {} disconnect() {} };
  window.ResizeObserver = class { observe() {} };
  window.HTMLCanvasElement.prototype.getContext = () => null; // no canvas in jsdom: the words stay as set
  window.eval(script);
  return window;
};

const w = load();
const doc = w.document;
const films = [...doc.querySelectorAll('[data-film]')].map(el => [el.textContent, el.dataset.film]);
assert.deepEqual(films, [
  ['Krishna', '/assets/films/krishna.mp4'],
  ['Inference,', '/assets/films/inference.mp4'],
  ['Craft', '/assets/films/craft.mp4'],
  ['Autonomy.', '/assets/films/autonomy.mp4'],
]);
for (const [, src] of films) {
  const file = path.join(root, 'site', src);
  assert.ok(fs.existsSync(file), `${src} exists`);
  assert.ok(fs.statSync(file).size < 700 * 1024, `${src} stays under 700 KB`);
}

// The words still read exactly as set.
assert.equal(doc.querySelector('.foot-display').textContent.replace(/\s+/g, ' ').trim(), 'Inference, Craft & Autonomy.');
assert.equal(doc.querySelector('#name').getAttribute('aria-label'), 'Krishna Misra');

// Duotone: dark film maps to the darker of the ink and a step three-quarters of the way to the paper, light film to the lighter.
const { duotone } = w.__films;
const red = [210, 54, 32], lilac = [218, 211, 248], cream = [251, 241, 234], footRed = [194, 41, 27];
const at = (lut, g) => [...lut.slice(g * 3, g * 3 + 3)];
assert.deepEqual(at(duotone(red, lilac), 0), red, 'red ink on lilac: shadows are the ink');
assert.deepEqual(at(duotone(red, lilac), 255), [216, 172, 194], 'highlights three-quarters of the way to the paper');
assert.deepEqual(at(duotone(cream, footRed), 0), [208, 91, 79], 'cream ink on red: shadows are the darker step');
assert.deepEqual(at(duotone(cream, footRed), 255), cream, 'highlights are the cream');

// Reduced motion: no video, no canvas, the type stays as set.
const r = load({ reduced: true });
assert.equal(r.document.querySelectorAll('video, canvas.film').length, 0);
console.log('films ok');
