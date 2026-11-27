// Run against the generated site with jsdom available on the Node module path.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

async function checkPhone() {
  const dom = new JSDOM(fs.readFileSync('dist/index.html', 'utf8'), {
    url: 'https://portfolio.test/',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  const { document } = window;
  window.eval(fs.readFileSync('dist/assets/phone-panels.js', 'utf8'));
  window.eval(fs.readFileSync('dist/assets/phone.js', 'utf8'));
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
  assert.equal(panel.querySelector('.project-link').pathname, '/work/redis-slots/');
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

  // Case-study filter pill filters results and restores on All 58
  panel.querySelector('[data-filter-project="redis-slots"]').click();
  assert.equal(panel.querySelector('.folders').hidden, true);
  assert.equal(panel.querySelector('[data-results]').hidden, false);
  assert.equal(panel.querySelector('[data-results] a[href="/skills/lua/"]').closest('li').hidden, false);
  panel.querySelector('[data-filter-project="all"]').click();
  assert.equal(panel.querySelector('.folders').hidden, false);

  // Entry sibling pager navigates forward/backward within folder
  open('/skills/folders/data-storage/');
  open('/skills/redis/');
  panel.querySelector('[data-pager="next"]').click();
  assert.equal(document.activeElement.textContent, 'Redis Streams');
  panel.querySelector('[data-pager="prev"]').click();
  assert.equal(document.activeElement.textContent, 'Redis');

  // Home gesture pill returns to Skill library
  document.querySelector('[data-phone-home]').click();
  assert.equal(panel.querySelector('h2').textContent, 'Skill library');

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

checkPhone().then(() => console.log('Phone search, navigation, and focus checks passed.')).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
