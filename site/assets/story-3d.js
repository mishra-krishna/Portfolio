/* Sticky-Column AI & Systems 3D Sculptures + Dedicated Work Armillary + Lenis + GSAP Choreography */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Lenis Smooth Scroll synced with GSAP ScrollTrigger */
  if (window.Lenis && window.gsap && window.ScrollTrigger && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  } else if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* 2. RoughNotation Editorial Margin Marks */
  if (window.RoughNotation) {
    const { annotate } = window.RoughNotation;
    const obs = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        obs.unobserve(entry.target);
        const el = entry.target;
        const ann = annotate(el, {
          type: el.dataset.rn || 'underline',
          color: el.dataset.rnColor || '#558dff',
          strokeWidth: 1.8,
          padding: 3,
          multiline: true,
          animationDuration: 800,
        });
        ann.show();
      }
    }, { threshold: 0.45 });
    document.querySelectorAll('[data-rn]').forEach(el => obs.observe(el));
  }

  /* 3. Elegant GSAP Scroll Choreography */
  if (window.gsap && window.ScrollTrigger && !reduceMotion) {
    const progFill = document.querySelector('[data-scroll-progress]');
    if (progFill) {
      gsap.to(progFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      });
    }

    const track = document.querySelector('[data-marquee-track]');
    if (track) {
      gsap.to(track, {
        xPercent: -35,
        ease: 'none',
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 0.9 },
      });
    }

    const photoBox = document.querySelector('.editorial-photo');
    const photoImg = document.querySelector('.editorial-photo img');
    if (photoBox && photoImg) {
      gsap.fromTo(photoBox,
        { clipPath: 'inset(14% 0% 14% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: photoBox, start: 'top 82%', once: true } }
      );
      gsap.fromTo(photoImg,
        { scale: 1.09, yPercent: -3 },
        { scale: 1.0, yPercent: 3, ease: 'none', scrollTrigger: { trigger: photoBox, start: 'top bottom', end: 'bottom top', scrub: 0.8 } }
      );
    }

    document.querySelectorAll('.work-row, .off-index>div, .spec-table>div, .foot-block').forEach((el, i) => {
      gsap.from(el, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        delay: (i % 4) * 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    const spinesEl = document.querySelector('.spines');
    if (spinesEl) {
      gsap.from('.spine-btn', {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: spinesEl, start: 'top 88%', once: true },
      });
    }
  }

  /* Offline Studio HDRI (PMREMGenerator) for Metallic Sapphire & Violet Reflections */
  function buildStudioEnvironment(THREE, renderer) {
    if (!THREE || !THREE.PMREMGenerator || !renderer) return null;
    let pmremGenerator = null;
    const disposables = [];
    try {
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x040612);
      envScene.add(new THREE.AmbientLight(0x232d5e, 0.35));

      const panels = [
        { pos: [-6, 4.5, 4.5], size: [6.5, 4.5], color: 0x4a7cff, intensity: 2.5 },
        { pos: [6.2, 3.2, 3.5], size: [5.5, 4.2], color: 0x9969ff, intensity: 2.3 },
        { pos: [0, 7.2, 1.5], size: [7.5, 3.2], color: 0xe9e7f6, intensity: 2.7 },
        { pos: [0, -6.2, 3.2], size: [6.0, 3.2], color: 0x39c5bb, intensity: 1.9 },
        { pos: [0, 1.2, -7.0], size: [8.0, 5.0], color: 0x1d2b6c, intensity: 1.35 },
      ];

      panels.forEach(cfg => {
        const geo = new THREE.PlaneGeometry(cfg.size[0], cfg.size[1]);
        const mat = new THREE.MeshStandardMaterial({
          color: 0x000000,
          emissive: cfg.color,
          emissiveIntensity: cfg.intensity,
          roughness: 0.4,
          metalness: 0.0,
          side: THREE.DoubleSide,
        });
        const panel = new THREE.Mesh(geo, mat);
        panel.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        panel.lookAt(0, 0, 0);
        envScene.add(panel);
        disposables.push(geo, mat);
      });

      const studioEnv = pmremGenerator.fromScene(envScene, 0.04).texture;
      return studioEnv || null;
    } catch (e) {
      return null;
    } finally {
      disposables.forEach(d => {
        try { if (d && typeof d.dispose === 'function') d.dispose(); } catch (err) {}
      });
      if (pmremGenerator) {
        try { pmremGenerator.dispose(); } catch (err) {}
      }
    }
  }

  /* Shared Sapphire / Violet / Titanium Materials Factory */
  function makeMaterials(THREE) {
    return {
      cobalt: new THREE.MeshPhysicalMaterial({
        color: 0x2e58e6,
        metalness: 0.88,
        roughness: 0.18,
        clearcoat: 0.65,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.55,
      }),
      violet: new THREE.MeshPhysicalMaterial({
        color: 0x7b47e6,
        metalness: 0.84,
        roughness: 0.22,
        clearcoat: 0.6,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.5,
      }),
      indigo: new THREE.MeshStandardMaterial({
        color: 0x171d52,
        metalness: 0.68,
        roughness: 0.3,
        envMapIntensity: 1.3,
      }),
      miku: new THREE.MeshStandardMaterial({
        color: 0x2cb0a8,
        metalness: 0.48,
        roughness: 0.26,
        envMapIntensity: 1.35,
      }),
      pearl: new THREE.MeshPhysicalMaterial({
        color: 0xd9d6f4,
        metalness: 0.24,
        roughness: 0.16,
        clearcoat: 0.55,
        envMapIntensity: 1.4,
        transparent: true,
        opacity: 0.88,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x5668e6,
        metalness: 0.15,
        roughness: 0.1,
        envMapIntensity: 1.45,
        transparent: true,
        opacity: 0.24,
      }),
    };
  }

  function addStudioLights(THREE, scene) {
    scene.add(new THREE.AmbientLight(0xdcd8ff, 0.72));
    const keyLight = new THREE.DirectionalLight(0xeff4ff, 1.35);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimBlue = new THREE.PointLight(0x4b7eff, 2.3, 24);
    rimBlue.position.set(-5, 3, 4);
    scene.add(rimBlue);

    const rimViolet = new THREE.PointLight(0xb07cff, 2.2, 24);
    rimViolet.position.set(5, -3, 3);
    scene.add(rimViolet);
  }

  /* 4. Confined Sticky Three.js Story Stage (#world-3d inside .story-stage-frame) */
  const canvas = document.getElementById('world-3d');
  if (canvas && window.THREE) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (THREE.ACESFilmicToneMapping !== undefined) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.2, 7.6);
    addStudioLights(THREE, scene);

    const studioEnv = buildStudioEnvironment(THREE, renderer);
    if (studioEnv) scene.environment = studioEnv;

    const M = makeMaterials(THREE);
    const worldRoot = new THREE.Group();
    scene.add(worldRoot);

    // ACT 0: Sculptural Cobalt & Violet Torus Knot
    const heroGroup = new THREE.Group();
    const knotMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1.08, 0.29, 210, 42, 2, 3), M.cobalt);
    const haloA = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.022, 12, 110), M.violet);
    haloA.rotation.x = Math.PI * 0.38;
    const haloB = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.016, 12, 110), M.miku);
    haloB.rotation.y = Math.PI * 0.3;
    heroGroup.add(knotMesh, haloA, haloB);
    worldRoot.add(heroGroup);

    // ACT I: AI Multimodal Neural Attention Lattice (Interactive Transformer nodes + attention filaments)
    const aiGroup = new THREE.Group();
    aiGroup.scale.set(0.001, 0.001, 0.001);
    const aiCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 1), M.violet);
    const aiShell = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)),
      new THREE.LineBasicMaterial({ color: 0x558dff, transparent: true, opacity: 0.6 })
    );
    const aiRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.018, 10, 96), M.miku);
    aiRing.rotation.x = Math.PI * 0.35;
    aiGroup.add(aiCore, aiShell, aiRing);

    const tokenNodes = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const nodeGeoLarge = new THREE.SphereGeometry(0.12, 14, 14);
    const nodeGeoSmall = new THREE.SphereGeometry(0.08, 12, 12);
    for (let i = 0; i < 18; i++) {
      const y = 1 - (i / 17) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const pos = new THREE.Vector3(Math.cos(theta) * r * 1.75, y * 1.75, Math.sin(theta) * r * 1.75);

      const nodeMat = (i % 3 === 0 ? M.miku : M.cobalt).clone();
      const node = new THREE.Mesh(i % 4 === 0 ? nodeGeoLarge : nodeGeoSmall, nodeMat);
      node.position.copy(pos);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xa97dff, transparent: true, opacity: 0.38 });
      const edgeLine = new THREE.Line(lineGeo, lineMat);
      edgeLine.userData = {
        baseColor: new THREE.Color(0xa97dff),
        highlightColor: new THREE.Color(0x39c5bb),
        glow: 0,
      };

      node.userData = {
        index: i,
        pulse: 0,
        active: false,
        edge: edgeLine,
      };

      tokenNodes.push(node);
      aiGroup.add(node, edgeLine);
    }
    const aiNodesInteractive = tokenNodes;
    worldRoot.add(aiGroup);

    // ACT II: 3D Audio Diarization Ring (2.5M+ calls, 02:14 timestamp spike)
    const callGroup = new THREE.Group();
    callGroup.scale.set(0.001, 0.001, 0.001);
    const bars = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const isFlag = i >= 14 && i <= 17;
      const h = isFlag ? 1.8 : (0.34 + Math.abs(Math.sin(i * 0.7)) * 0.8);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.09), isFlag ? M.miku : (i % 2 === 0 ? M.cobalt : M.violet));
      bar.position.set(Math.cos(a) * 1.95, 0, Math.sin(a) * 1.95);
      bar.lookAt(0, 0, 0);
      bars.push(bar);
      callGroup.add(bar);
    }
    const orbitLock = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.016, 10, 80), M.violet);
    orbitLock.rotation.x = Math.PI * 0.5;
    callGroup.add(orbitLock, new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), M.glass));
    worldRoot.add(callGroup);

    // ACT III: Decomposed Compliance Folios / 32k Token Bundles
    const bundleGroup = new THREE.Group();
    bundleGroup.scale.set(0.001, 0.001, 0.001);
    const planes = [];
    for (let i = 0; i < 6; i++) {
      const mat = i === 5 ? M.miku : (i % 2 === 0 ? M.cobalt : M.violet);
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.0, 0.055), mat);
      p.position.set((i - 2.5) * 0.32, (i - 2.5) * 0.18, (i - 2.5) * 0.42);
      p.add(new THREE.LineSegments(new THREE.EdgesGeometry(p.geometry), new THREE.LineBasicMaterial({ color: 0xebe8ff, transparent: true, opacity: 0.45 })));
      planes.push(p);
      bundleGroup.add(p);
    }
    worldRoot.add(bundleGroup);

    function resizeStage() {
      const box = canvas.getBoundingClientRect();
      const w = Math.max(260, box.width);
      const h = Math.max(220, box.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (window.ResizeObserver) new ResizeObserver(resizeStage).observe(canvas.parentElement);
    window.addEventListener('resize', resizeStage);
    resizeStage();

    const chapterDots = document.querySelectorAll('[data-chapter-dot]');
    const captionEl = document.querySelector('[data-stage-caption]');
    const models = { hero: heroGroup, ai: aiGroup, calls: callGroup, bundle: bundleGroup };

    function setStageCaption(kicker, title) {
      if (!captionEl) return;
      let kEl = captionEl.querySelector('.stage-cap-kicker');
      let tEl = captionEl.querySelector('.stage-cap-title');
      if (!kEl || !tEl) {
        captionEl.innerHTML = '<span class="stage-cap-kicker"></span><span class="stage-cap-title"></span>';
        kEl = captionEl.querySelector('.stage-cap-kicker');
        tEl = captionEl.querySelector('.stage-cap-title');
      }
      kEl.textContent = kicker;
      tEl.textContent = title;
    }

    function setModel(activeKey) {
      Object.entries(models).forEach(([k, grp]) => {
        const s = k === activeKey ? 1 : 0.001;
        if (window.gsap) gsap.to(grp.scale, { x: s, y: s, z: s, duration: 0.8, ease: 'power3.out' });
        else grp.scale.set(s, s, s);
      });
    }

    let scrollSpin = 0;
    if (window.gsap && window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: '#story',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: self => { scrollSpin = self.progress * Math.PI * 3.5; },
      });

      const storyActs = [
        { id: 'act-prologue', dot: 'story', mode: 'hero', kicker: 'Figure 00 · Continuous Manifold', title: 'Brushed Sapphire & Violet Knot' },
        { id: 'act-ai', dot: 'ai', mode: 'ai', kicker: 'Figure 01 · Multimodal AI', title: 'Attention & Verification Lattice' },
        { id: 'act-calls', dot: 'calls', mode: 'calls', kicker: 'Figure 02 · Acoustic Diarization', title: '2.5M+ Calls & Timestamp Ring (02:14)' },
        { id: 'act-reliability', dot: 'reliability', mode: 'bundle', kicker: 'Figure 03 · 32k Token Decomposer', title: 'Truncated Batch Safeguards ($1.27 → $0.17)' },
      ];

      storyActs.forEach(a => {
        const el = document.getElementById(a.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => activate(a),
          onEnterBack: () => activate(a),
        });
      });

      function activate(a) {
        document.querySelectorAll('.story-chapter').forEach(c => c.classList.toggle('is-current', c.id === a.id));
        chapterDots.forEach(d => d.classList.toggle('is-active', d.dataset.chapterDot === a.dot));
        setModel(a.mode);
        setStageCaption(a.kicker, a.title);
      }

      // Update side rail dots for post-story sections without touching #story stage
      ['work', 'keyboard', 'monograph', 'skills', 'node'].forEach(secId => {
        const el = document.getElementById(secId);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => chapterDots.forEach(d => d.classList.toggle('is-active', d.dataset.chapterDot === secId)),
          onEnterBack: () => chapterDots.forEach(d => d.classList.toggle('is-active', d.dataset.chapterDot === secId)),
        });
      });
    }

    /* Tactile Drag-to-Flick Spin + Clickable AI Transformer Nodes (#world-3d) */
    const AI_NODE_SPECS = [
      'Gemini 2.0 Flash · Native Audio Context',
      'Pydantic Schema · Zero Unvalidated Output',
      'finish_reason Guard · No Silent Pass',
      'AssemblyAI Diarization · 500 Redis Slots',
    ];
    let aiSpecCursor = 0;
    let activeAiNode = null;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const tmpWorldPos = new THREE.Vector3();

    function pickAiNode(clientX, clientY) {
      if (aiGroup.scale.x < 0.35) return null;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      worldRoot.updateMatrixWorld(true);
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObjects(aiNodesInteractive, false);
      if (hits.length) return hits[0].object;

      // Soft proximity fallback for small orbiting nodes
      let closest = null;
      let bestDist = 0.22;
      for (let i = 0; i < aiNodesInteractive.length; i++) {
        const node = aiNodesInteractive[i];
        node.getWorldPosition(tmpWorldPos);
        const d = raycaster.ray.distanceToPoint(tmpWorldPos);
        if (d < bestDist) {
          bestDist = d;
          closest = node;
        }
      }
      return closest;
    }

    function activateAiNode(node) {
      if (activeAiNode && activeAiNode !== node) {
        activeAiNode.userData.active = false;
      }
      activeAiNode = node;
      node.userData.active = true;
      node.userData.pulse = 1.0;
      node.material.emissive.setHex(0x39c5bb);
      node.material.emissiveIntensity = 1.75;
      if (node.userData.edge) {
        node.userData.edge.userData.glow = 1.0;
      }

      const spec = AI_NODE_SPECS[aiSpecCursor];
      aiSpecCursor = (aiSpecCursor + 1) % AI_NODE_SPECS.length;
      const nodeLabel = String(node.userData.index + 1).padStart(2, '0');
      setStageCaption(`Figure 01 · Transformer Node ${nodeLabel}`, spec);
    }

    let mouseX = 0, mouseY = 0;
    window.addEventListener('pointermove', e => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'pan-y';

    let isDragging = false;
    let dragMoved = 0;
    let lastX = 0, lastY = 0;
    let dragOffsetY = 0, dragOffsetX = 0;
    let velY = 0, velX = 0;

    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isDragging = true;
      dragMoved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = 0;
      velX = 0;
      canvas.style.cursor = 'grabbing';
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });

    canvas.addEventListener('pointermove', e => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        dragMoved += Math.hypot(dx, dy);

        const rotDeltaY = dx * 0.0085;
        const rotDeltaX = dy * 0.0065;
        dragOffsetY += rotDeltaY;
        dragOffsetX = Math.max(-0.85, Math.min(0.85, dragOffsetX + rotDeltaX));
        velY = rotDeltaY * 0.9;
        velX = rotDeltaX * 0.85;
      } else if (aiGroup.scale.x > 0.35) {
        canvas.style.cursor = pickAiNode(e.clientX, e.clientY) ? 'pointer' : 'grab';
      } else {
        canvas.style.cursor = 'grab';
      }
    });

    function endStagePointer(e, allowClick) {
      if (!isDragging) return;
      isDragging = false;
      try {
        if (canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch (err) {}

      if (allowClick && dragMoved < 6) {
        const hitNode = pickAiNode(e.clientX, e.clientY);
        if (hitNode) activateAiNode(hitNode);
      }

      canvas.style.cursor = (!isDragging && aiGroup.scale.x > 0.35 && pickAiNode(e.clientX, e.clientY)) ? 'pointer' : 'grab';
    }

    canvas.addEventListener('pointerup', e => endStagePointer(e, true));
    canvas.addEventListener('pointercancel', e => endStagePointer(e, false));
    canvas.addEventListener('pointerleave', () => {
      if (!isDragging) canvas.style.cursor = 'grab';
    });

    let stageVisible = true;
    new IntersectionObserver(e => { stageVisible = e[0].isIntersecting; }, { threshold: 0.01 }).observe(canvas);

    const clock = new THREE.Clock();
    (function animateStage() {
      requestAnimationFrame(animateStage);
      if (!stageVisible) return;
      const t = clock.getElapsedTime();

      if (!isDragging) {
        dragOffsetY += velY;
        dragOffsetX = Math.max(-0.9, Math.min(0.9, dragOffsetX + velX));
        velY *= 0.94;
        velX *= 0.93;
        dragOffsetY *= 0.975;
        dragOffsetX *= 0.965;
      }

      const targetRotY = mouseX * 0.28 + (reduceMotion ? 0 : scrollSpin) + dragOffsetY;
      const targetRotX = mouseY * 0.14 + dragOffsetX;
      worldRoot.rotation.y += (targetRotY - worldRoot.rotation.y) * (isDragging ? 0.36 : 0.055);
      worldRoot.rotation.x += (targetRotX - worldRoot.rotation.x) * (isDragging ? 0.36 : 0.05);

      if (!reduceMotion) {
        knotMesh.rotation.y = t * 0.22;
        knotMesh.rotation.x = Math.sin(t * 0.3) * 0.25;
        haloA.rotation.z = t * 0.28;
        haloB.rotation.x = t * 0.21;

        aiGroup.rotation.y = t * 0.24;
        aiRing.rotation.z = -t * 0.32;

        callGroup.rotation.y = t * 0.26;
        bars.forEach((b, i) => { b.scale.y = 0.74 + 0.34 * Math.sin(t * 2.2 + i * 0.4); });

        bundleGroup.rotation.y = Math.sin(t * 0.4) * 0.42;
        planes.forEach((p, i) => { p.position.y = (i - 2.5) * 0.2 + Math.sin(t * 1.3 + i * 0.6) * 0.07; });
      }

      tokenNodes.forEach((n, i) => {
        const baseBreath = reduceMotion ? 1 : (0.86 + 0.26 * Math.sin(t * 2.4 + i * 0.55));
        const ud = n.userData;
        if (ud.pulse > 0.002) {
          ud.pulse *= reduceMotion ? 0.75 : 0.9;
        } else {
          ud.pulse = 0;
        }
        const activeBoost = ud.active ? 0.28 : 0;
        const s = baseBreath + activeBoost + ud.pulse * 0.85;
        n.scale.set(s, s, s);

        const targetEmissive = ud.active ? 1.35 + ud.pulse * 0.9 : ud.pulse * 0.8;
        n.material.emissiveIntensity += (targetEmissive - n.material.emissiveIntensity) * 0.16;
        if (!ud.active && n.material.emissiveIntensity < 0.02) {
          n.material.emissive.setHex(0x000000);
        }

        const edge = ud.edge;
        if (edge) {
          const eUd = edge.userData;
          const targetGlow = ud.active ? 1.0 : 0.0;
          eUd.glow += (targetGlow - eUd.glow) * 0.14;
          edge.material.opacity = 0.38 + eUd.glow * 0.6;
          edge.material.color.copy(eUd.baseColor).lerp(eUd.highlightColor, eUd.glow);
        }
      });

      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    })();
  }

  /* 5. Dedicated Selected-Work 3D Armillary Specimen (#work-3d-canvas, Own Grid Column) */
  const workCanvas = document.getElementById('work-3d-canvas');
  const workLabel = document.querySelector('[data-work-3d-label]');
  if (workCanvas && window.THREE) {
    const THREE = window.THREE;
    const wRenderer = new THREE.WebGLRenderer({ canvas: workCanvas, antialias: true, alpha: true });
    wRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (THREE.ACESFilmicToneMapping !== undefined) {
      wRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      wRenderer.toneMappingExposure = 1.08;
    }

    const wScene = new THREE.Scene();
    const wCam = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    wCam.position.set(0, 0.2, 6.2);
    addStudioLights(THREE, wScene);

    const workStudioEnv = buildStudioEnvironment(THREE, wRenderer);
    if (workStudioEnv) wScene.environment = workStudioEnv;

    const M = makeMaterials(THREE);
    const arm = new THREE.Group();
    const armCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), M.pearl);
    const armR1 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.04, 14, 90), M.cobalt);
    const armR2 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.028, 14, 90), M.violet);
    armR2.rotation.x = Math.PI * 0.34;
    const armR3 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.022, 14, 90), M.miku);
    armR3.rotation.y = Math.PI * 0.44;
    arm.add(armCore, armR1, armR2, armR3);
    wScene.add(arm);

    function resizeWork() {
      const box = workCanvas.parentElement.getBoundingClientRect();
      const w = Math.max(240, Math.min(340, box.width || 320));
      wRenderer.setSize(w, w * 0.94, false);
      wCam.aspect = 1 / 0.94;
      wCam.updateProjectionMatrix();
    }
    window.addEventListener('resize', resizeWork);
    resizeWork();

    const WORK_CAPTIONS = [
      'Study I · 2.5M+ calls & WhisperX → AssemblyAI',
      'Study II · MAX_TOKENS finish_reason guard',
      'Study III · $1.27 → $0.17 bundle decomposition',
    ];
    document.querySelectorAll('[data-work-row]').forEach((row, idx) => {
      const focusStudy = () => {
        if (workLabel) workLabel.textContent = WORK_CAPTIONS[idx] || WORK_CAPTIONS[0];
        if (window.gsap) gsap.to(arm.rotation, { y: (idx + 1) * 1.15, x: (idx - 1) * 0.4, duration: 0.75, ease: 'power2.out' });
      };
      row.addEventListener('mouseenter', focusStudy);
      row.addEventListener('focus', focusStudy);
    });

    let workVisible = false;
    new IntersectionObserver(e => { workVisible = e[0].isIntersecting; }, { threshold: 0.02 }).observe(workCanvas);
    const wClock = new THREE.Clock();
    (function loopWork() {
      requestAnimationFrame(loopWork);
      if (!workVisible) return;
      const t = wClock.getElapsedTime();
      if (!reduceMotion) {
        armR1.rotation.x = t * 0.3;
        armR2.rotation.y = t * 0.38;
        armR3.rotation.z = -t * 0.25;
        armCore.rotation.y = t * 0.45;
      }
      wRenderer.render(wScene, wCam);
    })();
  }
})();
