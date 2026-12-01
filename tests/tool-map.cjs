// Run against the generated site with jsdom available on the Node module path.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, ResourceLoader } = require('jsdom');

const SCRIPTS = /^\/assets\/(?:lazy-scripts|tool-map(?:-loader|-run)?|skill-panels)\.js$/;

async function checkMap() {
  let release;
  const delay = new Promise(resolve => { release = resolve; });
  const requested = [];
  class MapAssets extends ResourceLoader {
    fetch(url) {
      const path = new URL(url).pathname;
      if (!SCRIPTS.test(path)) return null;
      requested.push(path);
      const contents = fs.readFileSync('dist' + path);
      return path.endsWith('/skill-panels.js') ? delay.then(() => contents) : Promise.resolve(contents);
    }
  }
  const dom = new JSDOM(fs.readFileSync('dist/index.html', 'utf8'), {
    url: 'https://portfolio.test/',
    runScripts: 'dangerously',
    resources: new MapAssets(),
    beforeParse(window) {
      window.IntersectionObserver = class { observe() {} disconnect() {} };
    },
  });
  const { window } = dom;
  const { document } = window;
  assert.ok(!requested.includes('/assets/skill-panels.js'), 'cover eagerly requests card data');
  await new Promise(resolve => window.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const card = document.getElementById('skill-card');
  const dot = path => document.querySelector('.map-dot[href="' + path + '"]');
  const open = path => card.querySelector('a[href="' + path + '"]').click();
  function back() {
    const finished = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
    window.history.back();
    return finished;
  }

  // A dot clicked before the scripts arrive opens once they do.
  const whisperx = dot('/skills/whisperx/');
  whisperx.focus();
  whisperx.click();
  assert.ok(requested.includes('/assets/skill-panels.js'), 'first activation starts loading');
  assert.equal(window.location.pathname, '/');
  release();
  for (let i = 0; i < 50 && window.location.pathname === '/'; i++) {
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  assert.equal(window.location.pathname, '/skills/whisperx/', 'first activation opens the tool');
  assert.equal(document.activeElement, card.querySelector('h2'));
  assert.equal(document.querySelector('.map-dot[aria-current]'), whisperx);
  assert.equal(document.querySelectorAll('.map-lines line').length, 5);
  assert.equal(document.querySelectorAll('.map-dot.is-near').length, 5);
  await back();
  assert.equal(document.activeElement, whisperx, 'Back returns focus to the dot');
  assert.equal(document.querySelector('.map-dot[aria-current]'), null);
  assert.equal(document.querySelectorAll('.map-lines line').length, 0);
  const forward = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
  window.history.forward();
  await forward;
  assert.equal(card.querySelector('h2').textContent, 'WhisperX');
  await back();

  // Card links: folder, entry, pager, nearest, up.
  open('/skills/folders/data-storage/');
  assert.equal(document.querySelectorAll('.map-dot[data-in-group]').length, 6);
  open('/skills/redis/');
  assert.equal(document.activeElement.textContent, 'Redis');
  assert.equal(document.querySelectorAll('.map-dot[data-in-group]').length, 0);
  await back();
  assert.equal(document.activeElement.pathname, '/skills/redis/');
  open('/skills/redis/');
  card.querySelector('[data-pager="next"]').click();
  assert.equal(document.activeElement.textContent, 'Redis Streams');
  card.querySelector('[data-pager="prev"]').click();
  assert.equal(document.activeElement.textContent, 'Redis');
  const nearest = card.querySelector('.entry-near a');
  const nearPath = nearest.pathname;
  nearest.click();
  assert.equal(window.location.pathname, nearPath);
  for (let i = 0; i < 4; i++) await back(); // nearest → Redis → Redis Streams → Redis → the folder
  assert.equal(window.location.pathname, '/skills/folders/data-storage/');
  const up = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
  card.querySelector('[data-up]').click();
  await up;
  assert.equal(window.location.pathname, '/');
  assert.equal(document.activeElement.pathname, '/skills/folders/data-storage/');

  // Meaning | Time moves every dot to its other home and back.
  const time = document.querySelector('[data-view="time"]');
  const redis = dot('/skills/redis/');
  assert.equal(document.querySelector('.map-views').hidden, false);
  time.click();
  assert.equal(time.getAttribute('aria-pressed'), 'true');
  assert.ok(document.querySelector('.tool-map').classList.contains('is-time'));
  assert.equal(redis.style.getPropertyValue('--x'), redis.dataset.tx + '%');
  assert.equal(redis.style.getPropertyValue('--y'), redis.dataset.ty + '%');
  document.querySelector('[data-view="meaning"]').click();
  assert.equal(time.getAttribute('aria-pressed'), 'false');
  assert.equal(redis.style.getPropertyValue('--x'), redis.dataset.x + '%');

  dom.window.close();
}

async function checkStandaloneHeading() {
  // On /skills/<slug>/ the page H1 names the open card and follows navigation.
  class Assets extends ResourceLoader {
    fetch(url) {
      const path = new URL(url).pathname;
      return SCRIPTS.test(path) ? Promise.resolve(fs.readFileSync('dist' + path)) : null;
    }
  }
  const dom = new JSDOM(fs.readFileSync('dist/skills/redis/index.html', 'utf8'), {
    url: 'https://portfolio.test/skills/redis/', runScripts: 'dangerously', resources: new Assets(),
    beforeParse(window) { window.IntersectionObserver = class { observe() {} disconnect() {} }; },
  });
  const { document } = dom.window;
  const heading = document.querySelector('h1');
  assert.equal(heading.textContent, 'Redis');
  assert.equal(document.querySelector('.map-dot[aria-current]').pathname, '/skills/redis/');
  await new Promise(resolve => dom.window.addEventListener('load', resolve, { once: true }));
  const card = document.getElementById('skill-card');
  card.querySelector('[data-up]').click();
  assert.equal(heading.textContent, 'Data & storage tools');
  // On a stacked standalone page, a tap on the map can open a card above the viewport.
  card.getBoundingClientRect = () => ({ top: -300 });
  let scrolled = false;
  card.scrollIntoView = () => { scrolled = true; };
  document.querySelector('.map-dot[href="/skills/redis/"]').click();
  assert.equal(document.activeElement, card.querySelector('h2'));
  assert.ok(scrolled, 'Opening a tool scrolls back to the card above the map');
  dom.window.close();
}

checkMap().then(checkStandaloneHeading).then(() => console.log('Tool map navigation and focus checks passed.')).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
