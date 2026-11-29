// Run against the generated site with jsdom available on the Node module path.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, ResourceLoader } = require('jsdom');

async function checkPhone() {
  let release;
  const delay = new Promise(resolve => { release = resolve; });
  const requested = [];
  class PhoneAssets extends ResourceLoader {
    fetch(url) {
      const path = new URL(url).pathname;
      if (!/^\/assets\/(?:lazy-scripts|phone(?:-loader|-panels)?)\.js$/.test(path)) return null;
      requested.push(path);
      const contents = fs.readFileSync('dist' + path);
      return path.endsWith('/phone-panels.js') ? delay.then(() => contents) : Promise.resolve(contents);
    }
  }
  const dom = new JSDOM(fs.readFileSync('dist/index.html', 'utf8'), {
    url: 'https://portfolio.test/',
    runScripts: 'dangerously',
    resources: new PhoneAssets(),
    beforeParse(window) {
      window.IntersectionObserver = class { observe() {} disconnect() {} };
    },
  });
  const { window } = dom;
  const { document } = window;
  assert.ok(!requested.includes('/assets/phone-panels.js'), 'cover eagerly requests panel data');
  await new Promise(resolve => window.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const panel = document.getElementById('phone-panel');
  const open = path => panel.querySelector('a[href="' + path + '"]').click();
  function search(text) {
    const field = panel.querySelector('input');
    field.value = text;
    field.dispatchEvent(new window.Event('input', { bubbles: true }));
  }
  function back() {
    const finished = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
    window.history.back();
    return finished;
  }
  const firstLink = panel.querySelector('.folders a');
  firstLink.focus();
  firstLink.click();
  assert.ok(requested.includes('/assets/phone-panels.js'), 'first activation starts loading');
  assert.equal(window.location.pathname, '/');
  release();
  for (let i = 0; i < 50 && window.location.pathname === '/'; i++) {
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  assert.equal(window.location.pathname, firstLink.pathname, 'first activation opens the folder');
  assert.equal(document.activeElement, panel.querySelector('h2'));
  await back();
  assert.equal(document.activeElement.pathname, firstLink.pathname);
  const forward = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
  window.history.forward();
  await forward;
  assert.equal(panel.querySelector('h2').textContent, 'Languages & backend');
  await back();
  const groups = JSON.parse(fs.readFileSync('site/skills.json', 'utf8'));
  for (const group of groups) {
    for (const entry of group.entries) {
      search(entry.name);
      const result = panel.querySelector('[data-results] a[href="/skills/' + entry.slug + '/"]');
      assert.equal(result.closest('li').hidden, false);
    }
  }
  search('no such skill');
  assert.equal(panel.querySelector('[role="status"]').textContent, '0 skills');
  search('');
  open('/skills/folders/data-storage/');
  open('/skills/redis/');
  assert.equal(document.activeElement.textContent, 'Redis');
  assert.equal(panel.querySelector('.project-link'), null);
  await back();
  assert.equal(document.activeElement.pathname, '/skills/redis/');
  open('/skills/postgresql/');
  assert.equal(document.activeElement.textContent, 'PostgreSQL');
  await back();
  const up = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
  panel.querySelector('[data-up]').click();
  await up;
  assert.equal(window.location.pathname, '/');
  assert.equal(document.activeElement.pathname, '/skills/folders/data-storage/');
  search('Redis');
  open('/skills/redis/');
  await back();
  assert.equal(panel.querySelector('input').value, 'Redis');
  assert.equal(document.activeElement.pathname, '/skills/redis/');

  // Clear button resets search and reveals folders
  panel.querySelector('[data-search-clear]').click();
  assert.equal(panel.querySelector('input').value, '');
  assert.equal(panel.querySelector('.folders').hidden, false);

  // Entry sibling pager navigates forward/backward within folder
  open('/skills/folders/data-storage/');
  open('/skills/redis/');
  panel.querySelector('[data-pager="next"]').click();
  assert.equal(document.activeElement.textContent, 'Redis Streams');
  panel.querySelector('[data-pager="prev"]').click();
  assert.equal(document.activeElement.textContent, 'Redis');

  // Home gesture pill returns to the Tools home
  document.querySelector('[data-phone-home]').click();
  assert.equal(panel.querySelector('h2').textContent, 'Tools');

  // Random skill jump navigates to a valid skill detail screen
  panel.querySelector('[data-phone-random]').click();
  assert.ok(panel.querySelector('.entry'), 'random jump opens a skill entry');

  // CalyxOS Quick Settings shade + tiles
  const shadeToggle = document.querySelector('[data-calyx-firewall-toggle]');
  const shade = document.querySelector('[data-calyx-shade]');
  assert.equal(shade.hidden, true);
  shadeToggle.click();
  assert.equal(shade.hidden, false);
  document.querySelector('[data-tile-vpn]').click();
  assert.equal(document.querySelector('[data-calyx-vpn-badge]').textContent, 'ZRH');
  document.querySelector('[data-tile-accent]').click();
  assert.equal(document.querySelector('[data-phone]').dataset.calyxAccent, 'miku');

  // Hardware power button locks and unlock button restores
  document.querySelector('[data-phone-power]').click();
  assert.equal(document.querySelector('[data-phone-lock]').hidden, false);
  assert.equal(shade.hidden, true);
  document.querySelector('[data-phone-unlock]').click();
  assert.equal(document.querySelector('[data-phone-lock]').hidden, true);

  // Hardware volume rocker updates floating HUD
  document.querySelector('[data-phone-vol="up"]').click();
  assert.equal(document.querySelector('[data-phone-vol-hud]').hidden, false);
  assert.equal(document.querySelector('[data-phone-vol-num]').textContent, '75%');

  dom.window.close();
}

async function checkStandaloneHeading() {
  // On /skills/<slug>/ the page H1 names the open screen and follows in-phone navigation.
  class Assets extends ResourceLoader {
    fetch(url) {
      const path = new URL(url).pathname;
      return /^\/assets\/(?:lazy-scripts|phone(?:-loader|-panels)?)\.js$/.test(path) ? Promise.resolve(fs.readFileSync('dist' + path)) : null;
    }
  }
  const dom = new JSDOM(fs.readFileSync('dist/skills/redis/index.html', 'utf8'), {
    url: 'https://portfolio.test/skills/redis/', runScripts: 'dangerously', resources: new Assets(),
    beforeParse(window) { window.IntersectionObserver = class { observe() {} disconnect() {} }; },
  });
  const { document } = dom.window;
  const heading = document.querySelector('h1');
  assert.equal(heading.textContent, 'Redis');
  await new Promise(resolve => dom.window.addEventListener('load', resolve, { once: true }));
  const panel = document.getElementById('phone-panel');
  panel.querySelector('[data-up]').click();
  assert.equal(heading.textContent, 'Data & storage tools');
  dom.window.close();
}

checkPhone().then(checkStandaloneHeading).then(() => console.log('Phone search, navigation, and focus checks passed.')).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
