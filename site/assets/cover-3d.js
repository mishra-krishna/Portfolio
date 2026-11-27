/* Cover: the career trace as a small architectural model. Data comes from the .cover-slabs list. */
(() => {
  const fig = document.querySelector('[data-cover-model]');
  const canvas = fig && fig.querySelector('.cover-canvas');
  if (!canvas || !window.THREE) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = fig.querySelector('[data-cover-label]');
  const restLabel = label.innerHTML;
  const items = [...fig.querySelectorAll('.cover-slabs li[data-id]')];
  const ticks = [...fig.querySelectorAll('.cover-tick')].map(t => parseFloat(t.style.getPropertyValue('--start')) / 100);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return; }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  camera.position.set(0, 0, 30);
  if (THREE.RoomEnvironment) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(-4, 8, 6);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.25));

  // Rows top to bottom, x along the shared month axis, like the trace below.
  const W = 11, ROW = 0.62;
  const model = new THREE.Group();
  const slabs = items.map((li, i) => {
    const start = parseFloat(li.style.getPropertyValue('--start')) / 100;
    const len = parseFloat(li.style.getPropertyValue('--len')) / 100;
    const top = li.dataset.depth === '0';
    const h = top ? 0.34 : 0.2, d = top ? 1.5 : 0.9;
    const w = Math.max(len * W, 0.18);
    const geo = THREE.RoundedBoxGeometry ? new THREE.RoundedBoxGeometry(w, h, d, 3, 0.06) : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.1, envMapIntensity: 0.55, emissive: 0x000000 }));
    mesh.position.set(-W / 2 + start * W + w / 2, -i * ROW, top ? 0 : -0.15);
    mesh.userData = { id: li.dataset.id, name: li.dataset.name, months: li.dataset.months, status: li.dataset.status, top };
    model.add(mesh);
    return mesh;
  });
  const rows = Math.max(items.length - 1, 1) * ROW;
  const gridMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.45 });
  const gridPts = [];
  ticks.forEach(t => { const x = -W / 2 + t * W; gridPts.push(x, ROW, -0.9, x, -rows - ROW, -0.9); });
  gridPts.push(-W / 2, ROW, -0.9, -W / 2, -rows - ROW, -0.9);
  const grid = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3)), gridMat);
  model.add(grid);
  model.position.y = rows / 2;
  const pivot = new THREE.Group();
  pivot.add(model);
  scene.add(pivot);

  // Colours follow the page theme tokens, so porcelain and indigo both read.
  function paint() {
    const css = getComputedStyle(document.documentElement);
    const c = name => new THREE.Color(css.getPropertyValue(name).trim() || '#888').convertSRGBToLinear();
    slabs.forEach(m => {
      const s = m.userData;
      m.material.color = s.status === 'error' ? c('--danger') : s.status === 'running' ? c('--miku') : s.top ? c('--ink') : c('--dim');
    });
    gridMat.color = c('--line-strong');
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const base = { x: 0.5, y: -0.32 };
  const rot = { x: base.x, y: base.y }, target = { x: base.x, y: base.y };
  let dragging = null, moved = 0, hover = null, visible = true, t0 = performance.now();
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();

  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(slabs)[0];
    return hit ? hit.object : null;
  }
  function setHover(m) {
    if (m === hover) return;
    if (hover) hover.material.emissive.setHex(0x000000);
    hover = m;
    canvas.style.cursor = m ? 'pointer' : dragging ? 'grabbing' : 'grab';
    if (m) m.material.emissive.copy(m.material.color).multiplyScalar(0.35);
    label.textContent = m ? `${m.userData.name} · ${m.userData.months} mo · ${m.userData.status}` : '';
    if (!m) label.innerHTML = restLabel;
  }
  canvas.addEventListener('pointerdown', e => { dragging = { x: e.clientX, y: e.clientY, rx: target.x, ry: target.y }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (dragging) {
      moved = Math.max(moved, Math.abs(e.clientX - dragging.x) + Math.abs(e.clientY - dragging.y));
      target.y = dragging.ry + (e.clientX - dragging.x) * 0.006;
      target.x = Math.max(-0.2, Math.min(1.2, dragging.rx + (e.clientY - dragging.y) * 0.004));
    } else setHover(pick(e));
  });
  canvas.addEventListener('pointerup', e => {
    const wasClick = dragging && moved < 5;
    dragging = null;
    const m = wasClick && pick(e);
    if (!m) return;
    const span = document.getElementById('span-' + m.userData.id);
    if (!span) return;
    for (let el = span; el; el = el.parentElement.closest('details')) el.open = true;
    span.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });
  canvas.addEventListener('pointerleave', () => { if (!dragging) setHover(null); });

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.position.z = camera.aspect < 1 ? 30 : 21;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  function frame(now) {
    if (!visible) return;
    const t = (now - t0) / 1000;
    if (!reduced && !dragging) target.y += 0.0009;
    rot.x += (target.x - rot.x) * 0.08;
    rot.y += (target.y - rot.y) * 0.08;
    pivot.rotation.set(rot.x, rot.y + (reduced ? 0 : Math.sin(t * 0.4) * 0.05), 0);
    slabs.forEach(m => {
      if (m.userData.status === 'running' && m !== hover) m.material.emissive.copy(m.material.color).multiplyScalar(reduced ? 0.2 : 0.15 + 0.15 * Math.sin(t * 2.4));
    });
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    const was = visible;
    visible = entry.isIntersecting;
    if (visible && !was) requestAnimationFrame(frame);
  }).observe(canvas);
  fig.classList.add('is-live');
  requestAnimationFrame(frame);
})();
