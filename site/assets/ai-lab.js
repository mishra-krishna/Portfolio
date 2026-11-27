/* Offline Ambient WebGL Latent Starfield + Unboxed Archival Galley Proof + Full-Bleed Kinetic Silk Mesh */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const themeIsLight = () => document.documentElement.dataset.theme === 'porcelain';

  /* ==================================================================
   * 1. AMBIENT LATENT-SPACE WEBGL FIELD (#latent-backdrop)
   * ================================================================== */
  function initLatentBackdrop() {
    if (!window.THREE || document.getElementById('latent-backdrop')) return;
    const THREE = window.THREE;
    const canvas = document.createElement('canvas');
    canvas.id = 'latent-backdrop';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 40);
    camera.position.set(0, 0, 12);

    const COUNT = 380;
    const positions = new Float32Array(COUNT * 3);
    const baseY = new Float32Array(COUNT);
    const colors = new Float32Array(COUNT * 3);
    const phases = new Float32Array(COUNT);
    const palette = [new THREE.Color(0x4a7cff), new THREE.Color(0x9969ff), new THREE.Color(0x39c5bb)];

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 16;
      const z = (Math.random() - 0.5) * 14;
      positions[i3] = x; positions[i3 + 1] = y; positions[i3 + 2] = z;
      baseY[i] = y;
      phases[i] = Math.random() * Math.PI * 2;
      const r = Math.random();
      const c = r < 0.54 ? palette[0] : (r < 0.88 ? palette[1] : palette[2]);
      colors[i3] = c.r; colors[i3 + 1] = c.g; colors[i3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.042,
      vertexColors: true,
      transparent: true,
      opacity: themeIsLight() ? 0.2 : 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    new MutationObserver(() => { mat.opacity = themeIsLight() ? 0.2 : 0.34; })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const resize = () => {
      const w = Math.max(320, window.innerWidth), h = Math.max(320, window.innerHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize);
    resize();

    let mx = 0, my = 0;
    window.addEventListener('pointermove', e => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const clock = new THREE.Clock();
    const renderFrame = () => {
      const t = clock.getElapsedTime();
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const sp = Math.min(1, Math.max(0, window.scrollY / maxS));
      if (!reduceMotion) {
        const attr = geo.getAttribute('position');
        for (let i = 0; i < COUNT; i++) attr.array[i * 3 + 1] = baseY[i] + Math.sin(t * 0.28 + phases[i]) * 0.14;
        attr.needsUpdate = true;
        points.rotation.y = t * 0.012 + sp * 0.4;
      }
      camera.position.x += (mx * 0.24 - camera.position.x) * 0.04;
      camera.position.y += (-my * 0.16 - sp * 0.5 - camera.position.y) * 0.04;
      renderer.render(scene, camera);
    };

    if (reduceMotion) { renderFrame(); return; }
    (function loop() {
      requestAnimationFrame(loop);
      if (!document.hidden) renderFrame();
    })();
  }

  /* ==================================================================
   * 2. UNBOXED ARCHIVAL INFERENCE GALLEY PROOF ([data-ai-sandbox-mount])
   * ================================================================== */
  function initAiGalley() {
    const mount = document.querySelector('[data-ai-sandbox-mount]');
    if (!mount) return;

    const PROOFS = {
      guard: {
        num: 'Proof I · Reliability',
        thesis: 'Truncation fails closed — never cleared by omission.',
        naiveClaim: 'PASS',
        naiveNote: '6 scorers · partial JSON omitted Rule #3 at MAX_TOKENS',
        actualState: 'UNDETERMINED',
        actualNote: 'finish_reason guard splits omitted rules into retry batches',
        tokenRatio: '100% explicit status coverage · 0 silent clears',
      },
      bundle: {
        num: 'Proof II · Economics',
        thesis: 'Decompose shared assets once rather than looping Cartesian text.',
        naiveClaim: '$1.27 / fixture',
        naiveNote: 'Exhaustive per-combo calls across cards × heads × copy',
        actualState: '$0.17 / fixture',
        actualNote: '32k bundled extraction · 7.3× cost drop · 10/10 agreement',
        tokenRatio: '32k context window · single pass asset synthesis',
      },
      diarize: {
        num: 'Proof III · Primary Evidence',
        thesis: 'Every automated flag resolves to millisecond speaker speech.',
        naiveClaim: 'Score 0.89',
        naiveNote: 'Opaque confidence score without timestamp linkage',
        actualState: 'AGENT @ 02:14',
        actualNote: 'AssemblyAI diarization + Redis/Lua 500-slot coordination',
        tokenRatio: '40+ call centers · 2.5M+ recordings indexed',
      },
    };

    mount.innerHTML = `
      <div class="galley-wrap" role="region" aria-label="Unboxed architectural verification proof">
        <div class="galley-top">
          <span class="sub-label">Interactive Galley Proof · Evidence Over Authority</span>
          <div class="galley-switches" role="tablist" aria-label="Select verification proof">
            <button type="button" role="tab" aria-selected="true" data-galley-key="guard">MAX_TOKENS Guard</button>
            <span>/</span>
            <button type="button" role="tab" aria-selected="false" data-galley-key="bundle">7.3× Ad Bundle</button>
            <span>/</span>
            <button type="button" role="tab" aria-selected="false" data-galley-key="diarize">02:14 Diarization</button>
          </div>
        </div>
        <div class="galley-ledger">
          <div class="galley-col">
            <span class="galley-kicker" data-g-num></span>
            <p class="galley-thesis" data-g-thesis></p>
            <span class="galley-meta" data-g-ratio></span>
          </div>
          <div class="galley-col galley-verdicts">
            <div class="galley-row">
              <span class="galley-role">Uncritical Model</span>
              <del class="galley-strike" data-g-naive></del>
              <small data-g-naive-note></small>
            </div>
            <div class="galley-row">
              <span class="galley-role">Deterministic Contract</span>
              <strong class="galley-stamp" data-g-actual></strong>
              <small data-g-actual-note></small>
            </div>
          </div>
        </div>
      </div>
    `;

    const setProof = key => {
      const p = PROOFS[key] || PROOFS.guard;
      mount.querySelectorAll('[data-galley-key]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.galleyKey === key)));
      mount.querySelector('[data-g-num]').textContent = p.num;
      mount.querySelector('[data-g-thesis]').textContent = p.thesis;
      mount.querySelector('[data-g-ratio]').textContent = p.tokenRatio;
      mount.querySelector('[data-g-naive]').textContent = p.naiveClaim;
      mount.querySelector('[data-g-naive-note]').textContent = p.naiveNote;
      mount.querySelector('[data-g-actual]').textContent = p.actualState;
      mount.querySelector('[data-g-actual-note]').textContent = p.actualNote;
    };

    setProof('guard');
    mount.querySelectorAll('[data-galley-key]').forEach(b => b.addEventListener('click', () => setProof(b.dataset.galleyKey)));
  }

  /* ==================================================================
   * 3. FULL-BLEED KINETIC SILK DRAPE INTERLUDE (#silk-wave-canvas)
   * ================================================================== */
  function initKineticSilk() {
    const canvas = document.getElementById('silk-wave-canvas');
    if (!canvas || !window.THREE) return;
    const THREE = window.THREE;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 3.2, 0.1, 40);
    camera.position.set(0, 1.35, 6.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xd5d2f8, 0.55));
    const lSapphire = new THREE.PointLight(0x4a7cff, 2.6, 18);
    lSapphire.position.set(-4, 2.5, 3);
    scene.add(lSapphire);
    const lViolet = new THREE.PointLight(0x9969ff, 2.4, 18);
    lViolet.position.set(4, 1.8, 2.5);
    scene.add(lViolet);
    const lCyan = new THREE.PointLight(0x39c5bb, 1.3, 14);
    lCyan.position.set(0, -1.2, 4);
    scene.add(lCyan);

    const W = 13.5, H = 3.2, SX = 72, SY = 24;
    const geo = new THREE.PlaneGeometry(W, H, SX, SY);
    geo.rotateX(-Math.PI * 0.42);
    const posAttr = geo.attributes.position;
    const basePos = new Float32Array(posAttr.array.length);
    basePos.set(posAttr.array);

    const silkMat = new THREE.MeshPhysicalMaterial({
      color: 0x161d4a,
      emissive: 0x07091b,
      metalness: 0.42,
      roughness: 0.24,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
      side: THREE.DoubleSide,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x6c7eff,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });

    const cloth = new THREE.Mesh(geo, silkMat);
    const weave = new THREE.Mesh(geo, wireMat);
    weave.position.y = 0.008;
    scene.add(cloth, weave);

    function resizeSilk() {
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(170, Math.min(250, Math.round(w * 0.17)));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resizeSilk);
    resizeSilk();

    let mx = 0, gust = 0;
    window.addEventListener('pointermove', e => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      gust = Math.min(1.4, gust + Math.abs(nx - mx) * 1.4);
      mx = nx;
    }, { passive: true });

    let visible = false;
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0.02 }).observe(canvas);

    const clock = new THREE.Clock();
    const renderSilk = () => {
      const t = clock.getElapsedTime();
      gust *= 0.94;
      for (let i = 0; i < posAttr.count; i++) {
        const i3 = i * 3;
        const bx = basePos[i3], by = basePos[i3 + 1], bz = basePos[i3 + 2];
        const amp = 0.26 + gust * 0.16;
        const wave = Math.sin(bx * 0.65 - t * 1.15 + bz * 0.8) * amp
          + Math.cos(bz * 1.3 + t * 0.85 - mx * 1.6) * (amp * 0.45);
        posAttr.array[i3 + 1] = by + wave;
      }
      posAttr.needsUpdate = true;
      geo.computeVertexNormals();
      lSapphire.position.x = -3.5 + mx * 2.5;
      renderer.render(scene, camera);
    };

    if (reduceMotion) { renderSilk(); return; }
    (function loop() {
      requestAnimationFrame(loop);
      if (visible && !document.hidden) renderSilk();
    })();
  }

  function boot() {
    initLatentBackdrop();
    initAiGalley();
    initKineticSilk();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();