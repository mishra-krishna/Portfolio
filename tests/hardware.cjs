// Run with jsdom on NODE_PATH. Hold the scripts in flight during the first activation.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

async function check() {
  const dom = new JSDOM('<section id="node"><button>Explode</button><canvas></canvas></section>', {
    url: 'https://portfolio.test/', runScripts: 'dangerously',
  });
  const { window } = dom;
  const { document } = window;
  let attempts = 0, release;
  window.loadPortfolioScripts = () => {
    attempts++;
    return new Promise(resolve => { release = resolve; });
  };
  window.HTMLCanvasElement.prototype.getContext = () => ({ getExtension: () => null });
  const observers = [];
  window.IntersectionObserver = class {
    constructor(callback) { observers.push(callback); }
    observe() {} unobserve() {} disconnect() {}
  };
  const button = document.querySelector('button');
  const canvas = document.querySelector('canvas');
  let mounts = 0, clicks = 0;
  canvas.addEventListener('hardware:mount', () => {
    mounts++;
    button.addEventListener('click', () => clicks++);
  });
  const loader = document.createElement('script');
  loader.textContent = fs.readFileSync('site/assets/hardware-loader.js', 'utf8');
  document.head.append(loader);
  assert.equal(attempts, 0);
  const entry = { target: button.parentElement, isIntersecting: true };
  observers.forEach(notify => notify([entry]));
  button.click();
  assert.equal(attempts, 1);
  assert.equal(mounts, 0);
  release();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(mounts, 1);
  assert.equal(clicks, 1);
  button.click();
  assert.equal(clicks, 2);
  dom.window.close();
}
async function noWebgl() {
  const dom = new JSDOM('<section id="node"><canvas></canvas></section>', { url: 'https://portfolio.test/', runScripts: 'dangerously' });
  let attempts = 0;
  dom.window.loadPortfolioScripts = () => { attempts++; return new Promise(() => {}); };
  dom.window.HTMLCanvasElement.prototype.getContext = () => null;
  const loader = dom.window.document.createElement('script');
  loader.textContent = fs.readFileSync('site/assets/hardware-loader.js', 'utf8');
  dom.window.document.head.append(loader);
  assert.equal(attempts, 0, 'no 3D download without WebGL');
  assert.ok('no3d' in dom.window.document.querySelector('#node').dataset);
  dom.window.close();
}
noWebgl().then(check).then(() => console.log('hardware ok')).catch(error => { console.error(error); process.exitCode = 1; });
