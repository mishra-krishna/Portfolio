const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const partial = fs.readFileSync(path.join(root, 'templates/audit-proof.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'site/assets/subpages.js'), 'utf8');

for (const reduced of [true, false]) {
  const dom = new JSDOM(partial, { runScripts: 'outside-only' });
  const { window } = dom;
  const doc = window.document;
  window.matchMedia = () => ({ matches: reduced });
  const timers = new Map();
  let id = 0;
  window.setInterval = callback => { timers.set(++id, callback); return id; };
  window.clearInterval = key => timers.delete(key);
  const replay = doc.querySelector('[data-audit-stream]');
  assert.ok(replay.hidden, 'static proof must hide its replay button until enhanced');
  const original = doc.querySelector('[data-audit-code]').textContent;
  assert.match(original, /"stat$/);
  window.eval(script);
  assert.ok(!replay.hidden);
  replay.click();
  replay.click();
  assert.equal(timers.size, reduced ? 0 : 1, 'restarting a replay must cancel the previous timer');
  for (let step = 0; step < original.length && timers.size; step++) {
    for (const tick of timers.values()) tick();
  }
  assert.equal(timers.size, 0);
  assert.equal(doc.querySelector('[data-audit-code]').textContent, original);
  assert.match(doc.querySelector('[data-audit-badge]').textContent, /MAX_TOKENS/);
  const guarded = doc.querySelector('[data-proof-mode="guarded"]');
  guarded.click();
  assert.equal(guarded.getAttribute('aria-pressed'), 'true');
  assert.match(doc.querySelector('[data-proof-verdict]').textContent, /Undetermined/);
  dom.window.close();
}
