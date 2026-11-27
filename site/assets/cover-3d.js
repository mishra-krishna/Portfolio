/* Cover: the career trace as an architectural model, slabs on a shadow-catching ground. Data comes from the .cover-slabs list. */
(() => {
  const fig = document.querySelector('[data-cover-model]');
  const canvas = fig && fig.querySelector('.cover-canvas');
  if (!canvas || !window.THREE) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const label = fig.querySelector('[data-cover-label]');
  const restLabel = label.innerHTML;
  const items = [...fig.querySelectorAll('.cover-slabs li[data-id]')];

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return; }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  if (THREE.RoomEnvironment) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }

  // Key from upper left-front casts the shadow; a cool rim from behind draws the edges.
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-9, 10, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5; // PCF (not PCFSoft) honours radius: a soft contact edge
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.6);
  rim.position.set(6, 5, -10);
  const fill = new THREE.HemisphereLight(0xffffff, 0x404040, 0.35);
  scene.add(key, rim, fill);

  // Spans lie on the ground: x is the shared month axis, rows step toward the viewer like the trace reads down.
  const W = 12, ROW = 0.8;
  const model = new THREE.Group();
  const slabs = items.map((li, i) => {
    const start = parseFloat(li.style.getPropertyValue('--start')) / 100;
    const len = parseFloat(li.style.getPropertyValue('--len')) / 100;
    const top = li.dataset.depth === '0';
    const h = top ? 0.6 : 0.3, d = top ? 1.05 : 0.7;
    const w = Math.max(len * W, 0.3);
    const geo = THREE.RoundedBoxGeometry ? new THREE.RoundedBoxGeometry(w, h, d, 4, 0.07) : new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshPhysicalMaterial({ roughness: top ? 0.32 : 0.55, clearcoat: top ? 0.7 : 0, clearcoatRoughness: 0.25, envMapIntensity: 0.6 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(-W / 2 + start * W + w / 2, h / 2, i * ROW);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData = { id: li.dataset.id, name: li.dataset.name, months: li.dataset.months, status: li.dataset.status, top };
    model.add(mesh);
    return mesh;
  });
  const centre = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3());
  model.position.set(-centre.x, 0, -centre.z);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  const pivot = new THREE.Group();
  pivot.add(model, ground);
  scene.add(pivot);

  // Colours follow the page theme. Neither theme uses the name's colour on the slabs, so the name never camouflages.
  function paint() {
    const css = getComputedStyle(document.documentElement);
    const c = name => new THREE.Color(css.getPropertyValue(name).trim() || '#888').convertSRGBToLinear();
    const dark = c('--bg').getHSL({}).l < 0.3;
    const hex = h => new THREE.Color(h).convertSRGBToLinear();
    const top = hex(dark ? '#3d434a' : '#cfcdc6'), sub = hex(dark ? '#2a2f35' : '#aeb2aa');
    slabs.forEach(m => {
      const s = m.userData;
      m.material.color = s.status === 'error' ? c('--danger') : s.status === 'running' ? c('--miku').multiplyScalar(dark ? 0.6 : 1) : s.top ? top : sub;
      m.material.metalness = dark && s.status === 'ok' ? 0.45 : 0.05;
      m.material.envMapIntensity = dark && s.status === 'ok' ? 0.6 : 0.25;
    });
    ground.material.opacity = dark ? 0.55 : 0.28;
    key.intensity = dark ? 1.5 : 0.95;
    fill.intensity = dark ? 0.35 : 0.2;
    rim.intensity = dark ? 2.2 : 1.2;
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const base = { x: 0.42, y: -0.3 };
  const rot = { x: base.x, y: base.y }, target = { x: base.x, y: base.y }, tilt = { x: 0, y: 0 };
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
      target.x = Math.max(0.15, Math.min(1.2, dragging.rx + (e.clientY - dragging.y) * 0.004));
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
  // Desktop parallax: the model leans a little toward the pointer.
  if (finePointer && !reduced) window.addEventListener('pointermove', e => {
    tilt.y = (e.clientX / innerWidth - 0.5) * 0.18;
    tilt.x = (e.clientY / innerHeight - 0.5) * 0.08;
  }, { passive: true });

  // Fit the camera to every slab's corners at the resting angle, so the model fills the canvas at any aspect.
  const corners = slabs.flatMap(m => {
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox;
    return [...Array(8)].map((_, i) => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
  });
  const v = new THREE.Vector3();
  function fit() {
    pivot.rotation.set(base.x, base.y, 0);
    pivot.updateMatrixWorld(true);
    const world = slabs.flatMap((m, s) => corners.slice(s * 8, s * 8 + 8).map(c => c.clone().applyMatrix4(m.matrixWorld)));
    // Pass 1: a distance that fits the corners around the axis.
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = tanV * camera.aspect;
    const dist = Math.max(...world.map(c => c.z + Math.max(Math.abs(c.x) / tanH, Math.abs(c.y) / tanV)));
    camera.position.set(0, 0, dist);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // Pass 2: zoom and shift the lens so the projected model is centred and fills the frame, perspective unchanged.
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
    world.forEach(c => { v.copy(c).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
    camera.zoom = 0.9 * Math.min(2 / (x1 - x0), 2 / (y1 - y0)); // 10% headroom for the sway
    camera.updateProjectionMatrix();
    const e = camera.projectionMatrix.elements;
    e[8] = camera.zoom * (x0 + x1) / 2;
    e[9] = camera.zoom * (y0 + y1) / 2;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    fit();
  }
  window.addEventListener('resize', resize);
  resize();

  function frame(now) {
    if (!visible) return;
    const t = (now - t0) / 1000;
    const sway = reduced ? 0 : Math.sin(t * 0.25) * 0.12;
    rot.x += (target.x + tilt.x - rot.x) * 0.06;
    rot.y += (target.y + tilt.y + sway - rot.y) * 0.06;
    pivot.rotation.set(rot.x, rot.y, 0);
    slabs.forEach(m => {
      if (m.userData.status === 'running' && m !== hover) m.material.emissive.copy(m.material.color).multiplyScalar(reduced ? 0.06 : 0.06 + 0.05 * Math.sin(t * 2.4));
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
