// Run after `python3 build.py`, with jsdom on NODE_PATH: the Game of Life interlude's patterns stay clean for every frame.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const dom = new JSDOM(fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8'), { runScripts: 'outside-only' });
const { window } = dom;
window.matchMedia = () => ({ matches: false });
window.IntersectionObserver = class { observe() {} };
window.eval(fs.readFileSync(path.join(root, 'site/assets/interludes.js'), 'utf8'));
const F = window.__life, C = 50;
const region = (f, x0, y0, w, h) => { let s = ''; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) s += f[y * C + x]; return s; };
assert.equal(F.length, 361);
assert.equal(createHash('sha256').update(Buffer.concat(F)).digest('hex'),
  '275371960f1f00822e4573fd7a92c0aefa2aaaff7d2a0ba86a1bee4cdda67c94', 'every displayed cell matches the baseline');
assert.equal(window.document.querySelectorAll('[data-life-grid] i').length, 1250);
assert.equal(region(F[300], 0, 0, 38, 10), region(F[330], 0, 0, 38, 10), 'gun repeats every 30');
assert.equal(region(F[300], 3, 11, 15, 15), region(F[303], 3, 11, 15, 15), 'pulsar repeats every 3');
assert.equal(region(F[0], 4, 12, 13, 13), region(F[357], 4, 12, 13, 13), 'pulsar never disturbed');
assert.equal(region(F[330], 40, 3, 9, 18), region(F[345], 40, 3, 9, 18), 'pentadecathlon repeats every 15');
assert.ok(region(F[200], 30, 15, 20, 10).includes('1'), 'gliders reach the lower right');
console.log('life ok');
