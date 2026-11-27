/* True Three.js PBR 3D Mechanical Keyboard (Textured Legends + OLED/Encoder + Synth) & Explodable 3D Raspberry Pi 4B */
(() => {
  if (!window.THREE) return;
  const THREE = window.THREE;
  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* ==================================================================
   * AUDIO ENGINE: FILTERED MECHANICAL SWITCH + MULTI-VOICE MIKU SYNTH
   * ================================================================== */
  let audioCtx = null;
  let noiseBuf = null;
  let soundOn = false;
  let synthMode = false; // false = mechanical thock, true = playable synth
  let activeBoardTheme = 'sapphire';

  const SYNTH_VOICES = [
    { id: 'triangle', label: 'TRIANGLE', oled: 'TRIANGLE' },
    { id: 'square', label: 'SQUARE', oled: '8-BIT SQR' },
    { id: 'fm-bell', label: 'FM BELL', oled: 'FM BELL' },
  ];
  let voiceIdx = 0;

  const SWITCH_SPECS = {
    sapphire: { bodyHz: 175, clickHz: 2200, decay: 0.055, upHz: 3200, label: 'Board I · Sapphire & Violet (Tactile 62g)' },
    miku: { bodyHz: 230, clickHz: 2900, decay: 0.042, upHz: 3800, label: 'Board II · Tokyo Cyan 01 (Linear 45g)' },
    porcelain: { bodyHz: 132, clickHz: 1620, decay: 0.07, upHz: 2450, label: 'Board III · Porcelain Indigo (Tactile 67g)' },
  };

  const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  function ensureAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
      const len = Math.floor(audioCtx.sampleRate * 0.08);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playSynthVoice(ctx, freq, now) {
    const voice = SYNTH_VOICES[voiceIdx].id;
    if (voice === 'square') {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'square';
      sub.type = 'square';
      osc.frequency.setValueAtTime(freq, now);
      sub.frequency.setValueAtTime(freq * 0.5, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, now);
      lp.frequency.exponentialRampToValueAtTime(950, now + 0.22);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(lp); sub.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
      osc.start(now); sub.start(now);
      osc.stop(now + 0.26); sub.stop(now + 0.26);
      return;
    }

    if (voice === 'fm-bell') {
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const outGain = ctx.createGain();
      carrier.type = 'sine';
      mod.type = 'sine';
      carrier.frequency.setValueAtTime(freq, now);
      mod.frequency.setValueAtTime(freq * 2.0, now);
      modGain.gain.setValueAtTime(freq * 1.65, now);
      modGain.gain.exponentialRampToValueAtTime(Math.max(8, freq * 0.05), now + 0.36);
      outGain.gain.setValueAtTime(0.15, now);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(outGain);
      outGain.connect(ctx.destination);
      carrier.start(now); mod.start(now);
      carrier.stop(now + 0.46); mod.stop(now + 0.46);
      return;
    }

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    sub.frequency.setValueAtTime(freq * 2, now);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain); sub.connect(gain); gain.connect(ctx.destination);
    osc.start(now); sub.start(now);
    osc.stop(now + 0.36); sub.stop(now + 0.36);
  }

  function playKeyAudio(phase, isBig, keyIdx, forceSynth = false) {
    if (!soundOn) return;
    const ctx = ensureAudio();
    if (!ctx || !noiseBuf) return;
    const now = ctx.currentTime;

    if ((synthMode || forceSynth) && phase === 'down') {
      const freq = PENTATONIC[keyIdx % PENTATONIC.length];
      playSynthVoice(ctx, freq, now);
      return;
    }

    const spec = SWITCH_SPECS[activeBoardTheme];
    if (phase === 'down') {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(spec.clickHz * (0.9 + Math.random() * 0.2), now);
      bp.Q.setValueAtTime(2.6, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(isBig ? 0.22 : 0.16, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      noise.connect(bp); bp.connect(ng); ng.connect(ctx.destination);
      noise.start(now);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      const f = (isBig ? spec.bodyHz * 0.72 : spec.bodyHz) * (0.96 + Math.random() * 0.08);
      osc.frequency.setValueAtTime(f * 1.5, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + spec.decay);
      og.gain.setValueAtTime(isBig ? 0.22 : 0.15, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + spec.decay);
      osc.connect(og); og.connect(ctx.destination);
      osc.start(now); osc.stop(now + spec.decay + 0.01);
    } else if (!synthMode && !forceSynth) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(spec.upHz, now);
      const ug = ctx.createGain();
      ug.gain.setValueAtTime(0.055, now);
      ug.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
      noise.connect(hp); hp.connect(ug); ug.connect(ctx.destination);
      noise.start(now);
    }
  }

  function makeLabelTexture(bgHex, fgHex, mainText, subText, widthRatio = 1) {
    const c = document.createElement('canvas');
    const W = Math.round(128 * widthRatio);
    const H = 128;
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = bgHex;
    g.fillRect(0, 0, W, H);
    g.fillStyle = fgHex;
    g.font = 'bold 34px monospace';
    g.textBaseline = 'top';
    g.fillText(mainText, 14, 16);
    if (subText) {
      g.font = '24px sans-serif';
      g.globalAlpha = 0.72;
      g.fillText(subText, W - 46, 82);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* ==================================================================
   * 1. THREE.JS 3D 61-KEY ANSI MECHANICAL KEYBOARD (#kbd-3d-canvas)
   * ================================================================== */
  // Leave the printed plate visible until its live counterpart has rendered.
  function nearViewport(canvas, start) {
    if (!canvas) return;
    const target = canvas.parentElement;
    function mount() {
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        return;
      }
      start(renderer);
    }
    if (!window.IntersectionObserver) { mount(); return; }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      mount();
    }, { rootMargin: '240px' });
    observer.observe(target);
  }

  const kbdCanvas = document.getElementById('kbd-3d-canvas');
  nearViewport(kbdCanvas, renderer => {
    const section = kbdCanvas.closest('section');
    let contextLost = false;
    kbdCanvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      contextLost = true;
      delete section.dataset.kbdReady;
    });
    kbdCanvas.addEventListener('webglcontextrestored', () => {
      contextLost = false;
      section.dataset.kbdReady = '';
    });
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 2, 0.1, 100);
    const boardAngle = new THREE.Vector3(-0.38, 0.91, 0.68).normalize();
    camera.position.copy(boardAngle).multiplyScalar(17);
    camera.lookAt(0, 0, 0);
    if (THREE.RoomEnvironment) {
      const room = new THREE.RoomEnvironment();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(room, 0.035).texture;
      room.dispose();
      pmrem.dispose();
    }

    const controls = THREE.OrbitControls ? new THREE.OrbitControls(camera, kbdCanvas) : null;
    if (controls) {
      controls.enableDamping = !prefersReducedMotion;
      controls.enableZoom = false;
      controls.maxPolarAngle = Math.PI * 0.46;
      controls.minPolarAngle = 0.25;
    }

    scene.add(new THREE.AmbientLight(0xf5eddf, 0.43));
    const dir = new THREE.DirectionalLight(0xfff4db, 1.05);
    dir.position.set(5, 10, 6);
    scene.add(dir);
    const cyanFill = new THREE.PointLight(0xc6d5da, 0.55, 24);
    cyanFill.position.set(-7, 4, -3);
    scene.add(cyanFill);
    const warmFill = new THREE.PointLight(0xf3d7a9, 0.42, 22);
    warmFill.position.set(7, 3, 4);
    scene.add(warmFill);

    const kbGroup = new THREE.Group();
    scene.add(kbGroup);

    const UNDERGLOW_COL = {
      sapphire: 0x2845d1,
      miku: 0x219991,
      porcelain: 0x6c3ce6,
    };

    const matCase = new THREE.MeshStandardMaterial({ color: 0x10142c, metalness: 0.72, roughness: 0.3 });
    const matPlate = new THREE.MeshStandardMaterial({ color: 0x090c1b, metalness: 0.8, roughness: 0.4 });
    const baseMesh = new THREE.Mesh(new THREE.RoundedBoxGeometry(15.6, 0.68, 5.55, 3, 0.18), matCase);
    baseMesh.position.y = -0.36;
    kbGroup.add(baseMesh);

    // Polycarbonate translucent underglow diffuser rim beneath baseMesh
    const matUnderglow = new THREE.MeshStandardMaterial({
      color: UNDERGLOW_COL.sapphire,
      emissive: UNDERGLOW_COL.sapphire,
      emissiveIntensity: 0.88,
      transparent: true,
      opacity: 0.46,
      roughness: 0.26,
      metalness: 0.08,
    });
    const underglowMesh = new THREE.Mesh(new THREE.RoundedBoxGeometry(15.45, 0.21, 5.48, 2, 0.09), matUnderglow);
    underglowMesh.position.y = -0.66;
    kbGroup.add(underglowMesh);

    const underglowLight = new THREE.PointLight(UNDERGLOW_COL.sapphire, 1.05, 14);
    underglowLight.position.set(0, -1.15, 1.2);
    kbGroup.add(underglowLight);

    const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(14.9, 0.14, 4.95), matPlate);
    plateMesh.position.y = 0.02;
    kbGroup.add(plateMesh);

    const brassBadge = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.14, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xa97dff, metalness: 0.85, roughness: 0.24 })
    );
    brassBadge.position.set(0, -0.1, 2.8);
    kbGroup.add(brassBadge);

    // Top-right bezel deck: Live Micro-OLED Screen + Knurled Rotary Encoder
    const bezelPod = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.34, 0.58), matCase);
    bezelPod.position.set(5.98, -0.02, -2.68);
    kbGroup.add(bezelPod);

    const oledCanvas = document.createElement('canvas');
    oledCanvas.width = 384;
    oledCanvas.height = 96;
    const oledCtx = oledCanvas.getContext('2d');
    const oledTex = new THREE.CanvasTexture(oledCanvas);
    oledTex.anisotropy = 4;

    const oledFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.08, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x050711, metalness: 0.65, roughness: 0.3 })
    );
    oledFrame.position.set(5.48, 0.17, -2.67);
    oledFrame.rotation.x = -Math.PI * 0.36;
    kbGroup.add(oledFrame);

    const oledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.86, 0.44),
      new THREE.MeshBasicMaterial({ map: oledTex })
    );
    oledScreen.position.set(0, 0.045, 0);
    oledScreen.rotation.x = -Math.PI / 2;
    oledFrame.add(oledScreen);

    const knobGroup = new THREE.Group();
    knobGroup.position.set(7.05, 0.20, -2.67);
    kbGroup.add(knobGroup);

    const knobCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.31, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x161b33, metalness: 0.78, roughness: 0.28 })
    );
    knobCollar.position.y = -0.02;
    knobGroup.add(knobCollar);

    const knobMetalMat = new THREE.MeshStandardMaterial({ color: 0xb6bfd8, metalness: 0.88, roughness: 0.22 });
    const knobBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.22, 24), knobMetalMat);
    knobBody.position.y = 0.11;
    knobGroup.add(knobBody);

    const knurlGeo = new THREE.BoxGeometry(0.032, 0.2, 0.042);
    for (let k = 0; k < 14; k++) {
      const ang = (k / 14) * Math.PI * 2;
      const rib = new THREE.Mesh(knurlGeo, knobMetalMat);
      rib.position.set(Math.cos(ang) * 0.225, 0.11, Math.sin(ang) * 0.225);
      rib.rotation.y = -ang;
      knobGroup.add(rib);
    }

    const knobMarkerMat = new THREE.MeshBasicMaterial({ color: 0x4a7cff });
    const knobMarker = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.14), knobMarkerMat);
    knobMarker.position.set(0, 0.23, 0.09);
    knobGroup.add(knobMarker);

    const ROWS = [
      [['Escape',1,'acc','ESC','ぬ'],['Digit1',1,'','1','ぬ'],['Digit2',1,'','2','ふ'],['Digit3',1,'','3','あ'],['Digit4',1,'','4','う'],['Digit5',1,'','5','え'],['Digit6',1,'','6','お'],['Digit7',1,'','7','や'],['Digit8',1,'','8','ゆ'],['Digit9',1,'','9','よ'],['Digit0',1,'','0','わ'],['Minus',1,'','-','ほ'],['Equal',1,'','=','へ'],['Backspace',2,'mod','BKSP','⌫']],
      [['Tab',1.5,'mod','TAB','⇥'],['KeyQ',1,'','Q','た'],['KeyW',1,'','W','て'],['KeyE',1,'','E','い'],['KeyR',1,'','R','す'],['KeyT',1,'','T','か'],['KeyY',1,'','Y','ん'],['KeyU',1,'','U','な'],['KeyI',1,'','I','に'],['KeyO',1,'','O','ら'],['KeyP',1,'','P','せ'],['BracketLeft',1,'','[','゛'],['BracketRight',1,'',']','゜'],['Backslash',1.5,'mod','\\','む']],
      [['CapsLock',1.75,'mod','CAPS','英'],['KeyA',1,'','A','ち'],['KeyS',1,'','S','と'],['KeyD',1,'','D','し'],['KeyF',1,'','F','は'],['KeyG',1,'','G','き'],['KeyH',1,'','H','く'],['KeyJ',1,'','J','ま'],['KeyK',1,'','K','の'],['KeyL',1,'','L','り'],['Semicolon',1,'',';','れ'],['Quote',1,'','\'','け'],['Enter',2.25,'acc','RET','↵']],
      [['ShiftLeft',2.25,'mod','SHF','⇧'],['KeyZ',1,'','Z','つ'],['KeyX',1,'','X','さ'],['KeyC',1,'','C','そ'],['KeyV',1,'','V','ひ'],['KeyB',1,'','B','こ'],['KeyN',1,'','N','み'],['KeyM',1,'','M','も'],['Comma',1,'',',','ね'],['Period',1,'','.','る'],['Slash',1,'','/','め'],['ShiftRight',2.75,'mod','SHIFT','⇧']],
      [['ControlLeft',1.25,'mod','CTRL','左'],['MetaLeft',1.25,'mod','OS','⌘'],['AltLeft',1.25,'mod','ALT','⌥'],['Space',6.25,'space','SINGULARITY','01'],['AltRight',1.25,'mod','ALT','漢'],['Fn',1.25,'mod','FN','機'],['ContextMenu',1.25,'mod','MENU','≡'],['ControlRight',1.25,'mod','CTRL','右']],
    ];

    const BOARD_PAL = {
      sapphire: { caseCol: 0x070917, alphaBg: '#d8d3c5', alphaFg: '#272827', modBg: '#a7a39e', modFg: '#292928', accBg: '#39c5bb', accFg: '#102829', oledAccent: '#4a7cff', oledShort: 'SAPPHIRE', rippleHex: 0x26449e },
      miku: { caseCol: 0x080c17, alphaBg: '#111b2b', alphaFg: '#39c5bb', modBg: '#182138', modFg: '#cfe7f5', accBg: '#219991', accFg: '#061519', oledAccent: '#39c5bb', oledShort: 'MIKU 01', rippleHex: 0x165e59 },
      porcelain: { caseCol: 0x111329, alphaBg: '#dad8f0', alphaFg: '#121530', modBg: '#272252', modFg: '#e3e0ff', accBg: '#5c34c4', accFg: '#ffffff', oledAccent: '#9969ff', oledShort: 'PORCELAIN', rippleHex: 0x5c34c4 },
    };

    const cutawayButton = document.querySelector('[data-kbd-cutaway]');
    let cutawayActive = false;
    let cutaway = null;
    const savedCamera = new THREE.Vector3();
    const savedTarget = new THREE.Vector3();
    if (cutawayButton) {
      cutawayButton.addEventListener('click', async () => {
        if (cutawayButton.disabled) return;
        if (!cutaway) {
          cutawayButton.disabled = true;
          cutawayButton.setAttribute('aria-busy', 'true');
          try {
            const loaded = await new THREE.GLTFLoader().loadAsync('/assets/switch-assembly.glb');
            cutaway = loaded.scene;
            const socket = cutaway.getObjectByName('socket');
            const mechanism = cutaway.getObjectByName('switch');
            if (!socket || !mechanism) throw new Error('Incomplete switch assembly');
            mechanism.position.y += .42;
            const top = new THREE.Box3().setFromObject(mechanism).max.y;
            const cap = new THREE.Mesh(
              new THREE.RoundedBoxGeometry(1.12, .43, 1.12, 3, .08),
              new THREE.MeshStandardMaterial({ color: 0x39c5bb, roughness: .48 })
            );
            cap.position.y = top + .54;
            cutaway.add(cap);
            scene.add(cutaway);
          } catch {
            cutaway = null;
            if (statusEl) statusEl.textContent = 'Switch study could not load. Select Inspect switch to retry.';
            return;
          } finally {
            cutawayButton.disabled = false;
            cutawayButton.removeAttribute('aria-busy');
          }
        }
        cutawayActive = !cutawayActive;
        kbGroup.visible = !cutawayActive;
        cutaway.visible = cutawayActive;
        if (cutawayActive) {
          savedCamera.copy(camera.position);
          savedTarget.copy(controls?.target || scene.position);
          const box = new THREE.Box3().setFromObject(cutaway);
          const target = box.getCenter(new THREE.Vector3());
          const radius = box.getSize(new THREE.Vector3()).length() / 2;
          const distance = radius * 1.15 / Math.sin(camera.fov * Math.PI / 360) / Math.min(camera.aspect, 1);
          camera.position.copy(target).addScaledVector(new THREE.Vector3(1,.35,1.7).normalize(), distance);
          controls?.target.copy(target);
          camera.lookAt(target);
        } else {
          camera.position.copy(savedCamera);
          controls?.target.copy(savedTarget);
          camera.lookAt(savedTarget);
          resizeKbd();
        }
        controls?.update();
        cutawayButton.setAttribute('aria-pressed', String(cutawayActive));
        cutawayButton.textContent = cutawayActive ? 'Return to keyboard' : 'Inspect switch';
        if (statusEl) statusEl.textContent = cutawayActive ? 'Keycap, switch and hot-swap socket' : SWITCH_SPECS[activeBoardTheme].label;
      });
    }

    const keyMeshes = [];
    const codeToKey = new Map();
    const gap = 0.08;
    let keyCounter = 0;
    const capShapes = new Map();
    function capGeometry(width) {
      if (capShapes.has(width)) return capShapes.get(width);
      const geometry = new THREE.RoundedBoxGeometry(width, 0.48, 0.89, 3, 0.075);
      const positions = geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i);
        const taper = 1 - 0.16 * (y + 0.24) / 0.48;
        positions.setX(i, positions.getX(i) * taper);
        positions.setZ(i, positions.getZ(i) * taper);
      }
      capShapes.set(width, geometry);
      return geometry;
    }

    ROWS.forEach((row, rIdx) => {
      let xCursor = -7.35;
      const z = -1.9 + rIdx * 0.96;
      row.forEach(([code, u, role, lbl, sub]) => {
        const w = u * 0.96 - gap;
        const geo = capGeometry(w);

        const pal = BOARD_PAL.sapphire;
        const bg = (role === 'acc' || role === 'space') ? pal.accBg : (role === 'mod' ? pal.modBg : pal.alphaBg);
        const fg = (role === 'acc' || role === 'space') ? pal.accFg : (role === 'mod' ? pal.modFg : pal.alphaFg);

        const sideMat = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.65, metalness: 0.08 });
        const topTex = makeLabelTexture(bg, fg, lbl, sub, u);
        const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.55, metalness: 0.06 });
        const mats = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];

        const mesh = new THREE.Mesh(geo, mats);
        mesh.position.set(xCursor + (u * 0.96) * 0.5, 0.32, z);
        mesh.userData = { code, lbl, sub, u, role: role || 'alpha', baseY: 0.32, targetY: 0.32, isBig: u >= 2, idx: keyCounter++ };
        kbGroup.add(mesh);
        keyMeshes.push(mesh);
        codeToKey.set(code, mesh);
        xCursor += u * 0.96;
      });
    });

    const statusEl = document.querySelector('[data-kbd-status]');
    const countEl = document.querySelector('[data-kbd-count]');
    const lcdEl = document.querySelector('[data-kbd-buffer]');
    const soundBtn = document.querySelector('[data-kbd-sound]');
    const synthBtn = document.querySelector('[data-kbd-synth]');
    const voiceBtn = document.querySelector('[data-kbd-voice]');
    const arpeggioBtn = document.querySelector('[data-kbd-arpeggio]');

    let actuations = 0;
    let lcdText = '';
    let spacePressCount = 0;
    let knobTargetRot = 0;
    let underglowPulse = 0;
    let lastOledWpm = -1;
    let lastOledCheck = 0;
    const keystrokeTimes = [];
    const activeRipples = [];
    const tmpEmissive = new THREE.Color();

    function computeWpm(now) {
      while (keystrokeTimes.length && now - keystrokeTimes[0] > 8000) keystrokeTimes.shift();
      if (keystrokeTimes.length === 0) return 0;
      if (keystrokeTimes.length === 1) return 12;
      const spanSec = Math.max(1.2, (now - keystrokeTimes[0]) / 1000);
      return Math.min(240, Math.round((keystrokeTimes.length / 5) * (60 / spanSec)));
    }

    function drawOled(now = performance.now()) {
      const pal = BOARD_PAL[activeBoardTheme] || BOARD_PAL.sapphire;
      const wpm = computeWpm(now);
      lastOledWpm = wpm;
      const W = oledCanvas.width;
      const H = oledCanvas.height;

      oledCtx.fillStyle = '#040712';
      oledCtx.fillRect(0, 0, W, H);
      oledCtx.strokeStyle = pal.oledAccent;
      oledCtx.lineWidth = 3;
      oledCtx.strokeRect(3, 3, W - 6, H - 6);

      // Subtle OLED scanline divider
      oledCtx.fillStyle = 'rgba(233, 231, 246, 0.14)';
      oledCtx.fillRect(14, 48, W - 28, 1);

      oledCtx.fillStyle = pal.oledAccent;
      oledCtx.font = 'bold 20px monospace';
      oledCtx.textBaseline = 'top';
      oledCtx.textAlign = 'left';
      oledCtx.fillText(`BOARD:${pal.oledShort}`, 14, 15);

      oledCtx.fillStyle = '#e9e7f6';
      oledCtx.textAlign = 'right';
      oledCtx.fillText(`WPM:${String(wpm).padStart(2, '0')}`, W - 14, 15);

      oledCtx.fillStyle = synthMode ? '#39c5bb' : '#8e90b8';
      oledCtx.font = 'bold 18px monospace';
      oledCtx.textAlign = 'left';
      oledCtx.fillText(`VOICE:${SYNTH_VOICES[voiceIdx].oled}`, 14, 59);

      oledCtx.fillStyle = spacePressCount > 0 ? '#9969ff' : '#e9e7f6';
      oledCtx.textAlign = 'right';
      oledCtx.fillText(`SINGULARITY ${spacePressCount}/3`, W - 14, 59);

      oledTex.needsUpdate = true;
    }

    function applyBoardColors(name) {
      const pal = BOARD_PAL[name];
      if (!pal) return;
      activeBoardTheme = name;
      matCase.color.setHex(pal.caseCol);
      const glowHex = UNDERGLOW_COL[name] || UNDERGLOW_COL.sapphire;
      matUnderglow.color.setHex(glowHex);
      matUnderglow.emissive.setHex(glowHex);
      underglowLight.color.setHex(glowHex);
      knobMarkerMat.color.setHex(glowHex);

      keyMeshes.forEach(m => {
        const r = m.userData.role;
        const bg = (r === 'acc' || r === 'space') ? pal.accBg : (r === 'mod' ? pal.modBg : pal.alphaBg);
        const fg = (r === 'acc' || r === 'space') ? pal.accFg : (r === 'mod' ? pal.modFg : pal.alphaFg);
        m.material[0].color.set(bg);
        m.material[2].map?.dispose();
        m.material[2].map = makeLabelTexture(bg, fg, m.userData.lbl, m.userData.sub, m.userData.u);
        m.material[2].needsUpdate = true;
      });
      document.querySelectorAll('[data-board]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.board === name)));
      if (statusEl) statusEl.textContent = SWITCH_SPECS[name].label;
      drawOled();

      if (name === 'miku') {
        window.dispatchEvent(new CustomEvent('atelier:unlock', { detail: { id: 'miku', label: '01 · Miku Board' } }));
      }
    }

    function cycleSynthVoice() {
      voiceIdx = (voiceIdx + 1) % SYNTH_VOICES.length;
      const v = SYNTH_VOICES[voiceIdx];
      knobTargetRot += Math.PI / 3;
      underglowPulse = 0.45;
      if (voiceBtn) {
        voiceBtn.textContent = `VOICE: ${v.label}`;
        voiceBtn.dataset.voice = v.id;
      }
      if (statusEl) statusEl.textContent = `SYNTH VOICE // ${v.label}`;
      playKeyAudio('down', false, 4, true);
      drawOled();
    }

    window.addEventListener('atelier:board', e => { if (e.detail?.board) applyBoardColors(e.detail.board); });
    document.querySelectorAll('[data-board]').forEach(btn => {
      btn.addEventListener('click', () => { applyBoardColors(btn.dataset.board); playKeyAudio('down', true, 0); });
    });
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundOn = !soundOn;
        soundBtn.setAttribute('aria-pressed', String(soundOn));
        soundBtn.textContent = soundOn ? 'AUDIO: ON' : 'AUDIO: MUTED';
      });
    }
    if (synthBtn) {
      synthBtn.addEventListener('click', () => {
        synthMode = !synthMode;
        synthBtn.setAttribute('aria-pressed', String(synthMode));
        synthBtn.textContent = synthMode ? 'SYNTH: MIKU 01' : 'SYNTH: SWITCHES';
        if (synthMode) playKeyAudio('down', false, 4);
        drawOled();
      });
    }
    if (voiceBtn) {
      voiceBtn.addEventListener('click', cycleSynthVoice);
    }

    const ARP_KEYS = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'];
    let arpTimers = [];
    if (arpeggioBtn) {
      arpeggioBtn.addEventListener('click', () => {
        arpTimers.forEach(t => clearTimeout(t));
        arpTimers = [];
        arpeggioBtn.setAttribute('aria-pressed', 'true');
        ARP_KEYS.forEach((code, step) => {
          const downTimer = setTimeout(() => {
            const mesh = codeToKey.get(code);
            if (mesh) actuate(mesh, true, code.replace('Key', '').toLowerCase(), { forceSynth: true, noteIdx: step, fromArpeggio: true });
          }, step * 115);
          const upTimer = setTimeout(() => {
            const mesh = codeToKey.get(code);
            if (mesh) actuate(mesh, false, undefined, { forceSynth: true });
          }, step * 115 + 95);
          arpTimers.push(downTimer, upTimer);
        });
        const doneTimer = setTimeout(() => {
          arpeggioBtn.setAttribute('aria-pressed', 'false');
        }, ARP_KEYS.length * 115 + 120);
        arpTimers.push(doneTimer);
      });
    }

    const SINGULARITY_URL = 'https://en.wikipedia.org/wiki/Technological_singularity';
    const singDialog = document.getElementById('singularity-dialog');
    let openedWikiWindow = null;

    if (singDialog) {
      singDialog.querySelectorAll('[data-singularity-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          const choice = btn.dataset.singularityChoice;
          if (!openedWikiWindow || openedWikiWindow.closed) {
            openedWikiWindow = window.open(SINGULARITY_URL, '_blank', 'noopener');
          }
          singDialog.close();
          if (statusEl) {
            statusEl.textContent = choice === 'no'
              ? 'Honest answer logged. Singularity stands ready.'
              : 'Bluff logged. Singularity awaits anyway.';
          }
        });
      });
    }

    function triggerSingularity() {
      spacePressCount = 0;
      openedWikiWindow = window.open(SINGULARITY_URL, '_blank', 'noopener');
      if (singDialog && typeof singDialog.showModal === 'function' && !singDialog.open) {
        singDialog.showModal();
        singDialog.querySelector('[data-singularity-choice="lying"]')?.focus({ preventScroll: true });
      }
      if (statusEl) statusEl.textContent = 'SINGULARITY ×3 // OPENING DIALOG & WIKIPEDIA';
      drawOled();
    }

    function spawnRipple(originMesh) {
      if (prefersReducedMotion) return;
      const pal = BOARD_PAL[activeBoardTheme] || BOARD_PAL.sapphire;
      activeRipples.push({
        ox: originMesh.position.x,
        oz: originMesh.position.z,
        t0: performance.now(),
        colorHex: synthMode ? 0x165e59 : pal.rippleHex,
      });
      if (activeRipples.length > 8) activeRipples.shift();
    }

    function actuate(mesh, down, keyChar, opts = {}) {
      if (!mesh) return;
      const now = performance.now();
      if (down) {
        if (mesh.userData.targetY === mesh.userData.baseY) {
          mesh.userData.targetY = mesh.userData.baseY - 0.16;
          mesh.material[2].emissive.setHex(activeBoardTheme === 'miku' || synthMode || opts.forceSynth ? 0x165e59 : 0x26449e);
          actuations++;
          keystrokeTimes.push(now);
          knobTargetRot -= Math.PI / 10;
          underglowPulse = 0.35;
          spawnRipple(mesh);

          if (countEl) countEl.textContent = `${actuations} keystrokes`;
          if (statusEl) statusEl.textContent = `${mesh.userData.lbl || mesh.userData.code} pressed`;
          if (lcdEl && keyChar && !opts.fromArpeggio) {
            if (keyChar === 'Backspace') lcdText = lcdText.slice(0, -1);
            else if (keyChar.length === 1) lcdText = (lcdText + keyChar).slice(-24);
            lcdEl.textContent = lcdText || 'Type or click any key · Space ×3 for Singularity';
          }
          const audioIdx = typeof opts.noteIdx === 'number' ? opts.noteIdx : mesh.userData.idx;
          playKeyAudio('down', mesh.userData.isBig, audioIdx, Boolean(opts.forceSynth));

          if (!opts.fromArpeggio) {
            if (mesh.userData.code === 'Space') {
              spacePressCount++;
              if (statusEl) statusEl.textContent = `SINGULARITY (${spacePressCount}/3)`;
              if (spacePressCount >= 3) triggerSingularity();
            } else {
              spacePressCount = 0;
            }
            if (mesh.userData.code === 'Escape') window.dispatchEvent(new CustomEvent('atelier:toggle-xray'));
          }
          drawOled(now);
        }
      } else if (mesh.userData.targetY !== mesh.userData.baseY) {
        mesh.userData.targetY = mesh.userData.baseY;
        mesh.material[2].emissive.setHex(0x000000);
        playKeyAudio('up', mesh.userData.isBig, mesh.userData.idx, Boolean(opts.forceSynth));
      }
    }

    drawOled();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let clickedMesh = null;
    kbdCanvas.addEventListener('pointerdown', e => {
      if (cutawayActive) return;
      kbdCanvas.focus({ preventScroll: true });
      const r = kbdCanvas.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(keyMeshes);
      if (hits.length) {
        clickedMesh = hits[0].object;
        const ch = clickedMesh.userData.code === 'Space' ? ' ' : clickedMesh.userData.code.replace('Key', '').toLowerCase();
        actuate(clickedMesh, true, ch);
        return;
      }
      const knobHits = raycaster.intersectObjects(knobGroup.children, true);
      if (knobHits.length) {
        cycleSynthVoice();
      }
    });
    window.addEventListener('pointerup', () => {
      if (clickedMesh) { actuate(clickedMesh, false); clickedMesh = null; }
    });
    let kbdVisible = false;
    document.addEventListener('keydown', e => {
      if (!kbdVisible || cutawayActive || e.target !== kbdCanvas || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.code === 'Space' && (!kbdVisible || e.target.closest('button, a, dialog'))) return;
      if (e.code === 'Space' && kbdVisible) e.preventDefault();
      const mesh = codeToKey.get(e.code);
      if (mesh) actuate(mesh, true, e.key);
    });
    document.addEventListener('keyup', e => {
      const mesh = codeToKey.get(e.code);
      if (mesh) actuate(mesh, false);
    });

    function resizeKbd() {
      const w = Math.max(1, kbdCanvas.parentElement.clientWidth);
      const h = kbdCanvas.clientHeight || Math.max(260, Math.min(500, w * .52));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (!cutawayActive) {
        const distance = Math.max(13.8, 24.5 / camera.aspect);
        camera.position.sub(controls?.target || scene.position).normalize().multiplyScalar(distance);
        camera.position.add(controls?.target || scene.position);
      }
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resizeKbd);
    resizeKbd();

    renderer.render(scene, camera);
    section.dataset.kbdReady = '';
    resizeKbd();
    const observer = new IntersectionObserver(entries => {
      kbdVisible = entries[0].isIntersecting;
      if (kbdVisible && !frame) frame = requestAnimationFrame(loopKbd);
    });
    observer.observe(kbdCanvas.parentElement);
    let frame = 0;
    function loopKbd() {
      frame = 0;
      if (!kbdVisible) return;
      frame = requestAnimationFrame(loopKbd);
      if (contextLost) return;
      const now = performance.now();

      for (let i = activeRipples.length - 1; i >= 0; i--) {
        if (now - activeRipples[i].t0 > 550) activeRipples.splice(i, 1);
      }

      keyMeshes.forEach(m => {
        let waveY = 0;
        let waveGlow = 0;
        let glowColor = 0x000000;

        if (activeRipples.length && !prefersReducedMotion) {
          for (let i = 0; i < activeRipples.length; i++) {
            const rp = activeRipples[i];
            const dist = Math.hypot(m.position.x - rp.ox, m.position.z - rp.oz);
            if (dist > 0.05 && dist < 2.6) {
              const waveFront = ((now - rp.t0) / 1000) * 11.0;
              const delta = dist - waveFront;
              const env = Math.exp(-(delta * delta) / 0.24) * (1 - dist / 2.6);
              waveY -= 0.06 * env;
              if (env * 0.6 > waveGlow) {
                waveGlow = env * 0.6;
                glowColor = rp.colorHex;
              }
            }
          }
        }

        const goalY = m.userData.targetY + waveY;
        m.position.y += prefersReducedMotion ? (goalY - m.position.y) : (goalY - m.position.y) * 0.38;

        if (m.userData.targetY === m.userData.baseY) {
          if (waveGlow > 0.02) {
            tmpEmissive.setHex(glowColor).multiplyScalar(waveGlow);
            m.material[2].emissive.copy(tmpEmissive);
          } else if (m.material[2].emissive.getHex() !== 0) {
            m.material[2].emissive.setHex(0x000000);
          }
        }
      });

      knobGroup.rotation.y += prefersReducedMotion
        ? (knobTargetRot - knobGroup.rotation.y)
        : (knobTargetRot - knobGroup.rotation.y) * 0.24;

      underglowPulse *= 0.9;
      matUnderglow.emissiveIntensity = 0.88 + underglowPulse;
      underglowLight.intensity = 1.05 + underglowPulse * 0.85;

      if (now - lastOledCheck > 500) {
        lastOledCheck = now;
        const wpm = computeWpm(now);
        if (wpm !== lastOledWpm) drawOled(now);
      }

      if (controls) controls.update();
      renderer.render(scene, camera);
    }
  });

  /* ==================================================================
   * 2. THREE.JS 3D RASPBERRY PI 4B WITH SILKSCREEN, PACKET FLOW & TEARDOWN
   * ================================================================== */
  const piCanvas = document.getElementById('pi-3d-canvas');
  const piReadout = document.querySelector('[data-pi-readout]');
  const explodeBtn = document.querySelector('[data-pi-explode]');
  const packetBtn = document.querySelector('[data-pi-packet]');
  const camButtons = document.querySelectorAll('[data-pi-cam]');

  nearViewport(piCanvas, renderer => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1.5, 0.1, 100);
    camera.position.set(5.8, 6.4, 8.2);

    const controls = THREE.OrbitControls ? new THREE.OrbitControls(camera, piCanvas) : null;
    if (controls) {
      controls.enableDamping = !prefersReducedMotion;
      controls.enableZoom = false;
      controls.autoRotate = !prefersReducedMotion;
      controls.autoRotateSpeed = 0.75;
    }

    scene.add(new THREE.AmbientLight(0xdcd8ff, 0.78));
    const keyL = new THREE.DirectionalLight(0xf1f4ff, 1.35);
    keyL.position.set(6, 9, 6);
    scene.add(keyL);
    const portFill = new THREE.DirectionalLight(0x88adff, 1.0);
    portFill.position.set(8, 3, 2);
    scene.add(portFill);
    const rimL = new THREE.PointLight(0xa97dff, 1.85, 22);
    rimL.position.set(-5, 3, -4);
    scene.add(rimL);

    const piGroup = new THREE.Group();
    scene.add(piGroup);

    // Layer groups for animated 3D hardware teardown
    const layerPcb = new THREE.Group();
    const layerChips = new THREE.Group();
    const layerPorts = new THREE.Group();
    const layerHeatsink = new THREE.Group();
    piGroup.add(layerPcb, layerChips, layerPorts, layerHeatsink);

    // PCB Silkscreen Texture
    const pcbC = document.createElement('canvas');
    pcbC.width = 512; pcbC.height = 340;
    const pg = pcbC.getContext('2d');
    pg.fillStyle = '#1d5c38'; pg.fillRect(0, 0, 512, 340); // Raspberry Pi green solder mask
    pg.strokeStyle = 'rgba(214,186,110,0.26)'; pg.lineWidth = 2;
    for (let i = 0; i < 16; i++) { pg.beginPath(); pg.moveTo(40, 20 + i * 20); pg.lineTo(480, 20 + i * 20); pg.stroke(); }
    pg.fillStyle = '#ece8fb'; pg.font = 'bold 20px monospace';
    pg.fillText('RASPBERRY PI 4B', 26, 278);
    pg.fillStyle = '#cfe3d4'; pg.font = '14px monospace';
    pg.fillText('PORTFOLIO + WRITEFREELY NODE', 26, 302);
    const pcbTex = new THREE.CanvasTexture(pcbC);

    const pcbTopMat = new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.35, metalness: 0.16 });
    const pcbSideMat = new THREE.MeshStandardMaterial({ color: 0x123d25, roughness: 0.4 });
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.18, 5.6), [pcbSideMat, pcbSideMat, pcbTopMat, pcbSideMat, pcbSideMat, pcbSideMat]);
    layerPcb.add(pcb);

    // Subtle cobalt trace guide on PCB from RJ45 magnetics to BCM2711
    const baseTraceCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.45, 0.11, -1.55),
      new THREE.Vector3(1.25, 0.11, -1.05),
      new THREE.Vector3(0.15, 0.11, -0.50),
      new THREE.Vector3(-0.90, 0.11, -0.15),
    ]);
    const traceMesh = new THREE.Mesh(
      new THREE.TubeGeometry(baseTraceCurve, 24, 0.024, 6, false),
      new THREE.MeshBasicMaterial({ color: 0x4a7cff, transparent: true, opacity: 0.42 })
    );
    layerPcb.add(traceMesh);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0xd0d6dd, metalness: 0.62, roughness: 0.28 });
    const bluePlastic = new THREE.MeshStandardMaterial({ color: 0x1e74c7, roughness: 0.35 });
    const darkPlastic = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd8b345, metalness: 0.85, roughness: 0.24 });

    [[-3.95,-2.45],[3.95,-2.45],[-3.95,2.45],[3.95,2.45]].forEach(([x, z]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 16), goldMat);
      ring.position.set(x, 0.02, z);
      layerPcb.add(ring);
    });

    // Ports Layer
    const rj45 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.32, 1.55), steelMat);
    rj45.position.set(3.4, 0.75, -1.7);
    rj45.userData = { info: 'GIGABIT ETHERNET // SERVING STATIC PORTFOLIO + WRITEFREELY' };
    layerPorts.add(rj45);

    const usb3 = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.5, 1.32), steelMat);
    usb3.position.set(3.5, 0.84, 0.15);
    usb3.userData = { info: 'DUAL USB 3.0 // VL805 CONTROLLER' };
    const usb3Tongue = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.96), bluePlastic);
    usb3Tongue.position.set(4.36, 0.88, 0.15);
    layerPorts.add(usb3, usb3Tongue);

    const usb2 = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.5, 1.32), steelMat);
    usb2.position.set(3.5, 0.84, 1.82);
    usb2.userData = { info: 'DUAL USB 2.0 // PERIPHERAL BUS' };
    layerPorts.add(usb2);

    const usbc = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.72), steelMat);
    usbc.position.set(-3.1, 0.24, 2.52);
    usbc.userData = { info: 'USB-C 5V/3A POWER RAIL' };
    layerPorts.add(usbc);

    const hdmiPorts = [];
    [-1.7, -0.35].forEach((x, idx) => {
      const hdmi = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.68), steelMat);
      hdmi.position.set(x, 0.22, 2.52);
      hdmi.userData = { info: `MICRO-HDMI ${idx} // 4K60 DISPLAY OUT` };
      layerPorts.add(hdmi);
      hdmiPorts.push(hdmi);
    });

    const gpioBase = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.24, 0.56), darkPlastic);
    gpioBase.position.set(-1.1, 0.21, -2.35);
    gpioBase.userData = { info: '40-PIN GPIO HEADER // 3V3 · 5V · I2C · SPI · UART' };
    layerPorts.add(gpioBase);

    const pinGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8);
    for (let c = 0; c < 20; c++) {
      for (let r = 0; r < 2; r++) {
        const pin = new THREE.Mesh(pinGeo, goldMat);
        pin.position.set(-3.45 + c * 0.245, 0.48, -2.47 + r * 0.24);
        layerPorts.add(pin);
      }
    }

    // Chips Layer + Textured BCM2711
    const socTex = makeLabelTexture('#22262d', '#39c5bb', 'BCM2711', 'ARM64');
    const socMat = new THREE.MeshStandardMaterial({ map: socTex, metalness: 0.55, roughness: 0.3 });
    const soc = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.26, 1.5), socMat);
    soc.position.set(-0.9, 0.22, -0.15);
    soc.userData = { info: 'BCM2711 ARM64 QUAD-CORE // TEMP 46.2°C · RUNNING PORTFOLIO + WRITEFREELY', isSoc: true };
    layerChips.add(soc);

    const rfTex = makeLabelTexture('#cfd5dc', '#181a1d', 'CYW434', '5GHz');
    const rfShield = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.24, 1.05), new THREE.MeshStandardMaterial({ map: rfTex, metalness: 0.6, roughness: 0.25 }));
    rfShield.position.set(-2.95, 0.21, -1.55);
    rfShield.userData = { info: 'CYW43455 // 2.4/5GHz WI-FI & BLUETOOTH 5.0' };
    layerChips.add(rfShield);

    const ram = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 1.4), darkPlastic);
    ram.position.set(0.75, 0.17, -0.15);
    ram.userData = { info: '4GB LPDDR4 SDRAM // BCM2711 BUS' };
    layerChips.add(ram);

    // Heatsink Layer
    for (let f = -3; f <= 3; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.36, 0.08), steelMat);
      fin.position.set(-0.9, 0.48, -0.15 + f * 0.2);
      layerHeatsink.add(fin);
    }

    // Status LEDs
    const pwrLed = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    pwrLed.position.set(-3.85, 0.18, 1.45);
    const pwrLight = new THREE.PointLight(0xff3b30, 1.3, 2.5);
    pwrLight.position.set(-3.85, 0.35, 1.45);
    layerPcb.add(pwrLed, pwrLight);

    const actMat = new THREE.MeshBasicMaterial({ color: 0x4cd964 });
    const actLed = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), actMat);
    actLed.position.set(-3.85, 0.18, 1.1);
    const actLight = new THREE.PointLight(0x4cd964, 1.6, 2.8);
    actLight.position.set(-3.85, 0.35, 1.1);
    layerPcb.add(actLed, actLight);

    let exploded = false;
    let surge = false;
    let actBurstUntil = 0;

    if (explodeBtn) {
      explodeBtn.addEventListener('click', () => {
        exploded = !exploded;
        explodeBtn.setAttribute('aria-pressed', String(exploded));
        explodeBtn.textContent = exploded ? 'ASSEMBLE 3D PCB' : 'EXPLODE 3D HARDWARE';
        if (window.gsap && !prefersReducedMotion) {
          gsap.to(layerChips.position, { y: exploded ? 0.95 : 0, duration: 0.75, ease: 'power3.out' });
          gsap.to(layerPorts.position, { y: exploded ? 1.85 : 0, duration: 0.85, ease: 'power3.out' });
          gsap.to(layerHeatsink.position, { y: exploded ? 2.75 : 0, duration: 0.95, ease: 'power3.out' });
        } else {
          layerChips.position.y = exploded ? 0.95 : 0;
          layerPorts.position.y = exploded ? 1.85 : 0;
          layerHeatsink.position.y = exploded ? 2.75 : 0;
        }
        if (piReadout) piReadout.textContent = exploded ? 'EXPLODED TEARDOWN // SUBSTRATE → SILICON → I/O CAGES → HEATSINK' : 'ASSEMBLED RASPBERRY PI 4B // DRAG TO ORBIT 360°';
      });
    }

    // Packet Flow Simulation along CatmullRomCurve3 (RJ45 -> PCB trace -> BCM2711)
    const activePackets = [];
    const tmpPacketPos = new THREE.Vector3();

    function spawnPacket() {
      const portY = layerPorts.position.y;
      const chipY = layerChips.position.y;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(4.35, 0.72 + portY, -1.70),
        new THREE.Vector3(2.55, 0.38 + portY * 0.35, -1.52),
        new THREE.Vector3(1.25, 0.24, -1.05),
        new THREE.Vector3(0.15, 0.26, -0.50),
        new THREE.Vector3(-0.90, 0.38 + chipY, -0.15),
      ]);

      const packetGroup = new THREE.Group();
      const sphereGeo = new THREE.SphereGeometry(0.14, 16, 16);
      const sphereMat = new THREE.MeshBasicMaterial({ color: 0x4a7cff });
      const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
      const packetLight = new THREE.PointLight(0x4a7cff, 2.4, 3.2);
      packetGroup.add(sphereMesh, packetLight);
      packetGroup.position.copy(curve.getPointAt(0));
      piGroup.add(packetGroup);

      activePackets.push({
        group: packetGroup,
        geo: sphereGeo,
        mat: sphereMat,
        curve,
        progress: 0,
        duration: prefersReducedMotion ? 0.18 : 0.92,
      });

      actBurstUntil = performance.now() + 1400;
      if (piReadout) {
        piReadout.textContent = 'GET / -> 200 OK (0.4ms) // ATOMIC FLOCK STATIC SERVE';
      }
    }

    if (packetBtn) {
      packetBtn.addEventListener('click', spawnPacket);
    }

    // Camera Presets ([data-pi-cam="top"|"soc"|"ports"|"reset"])
    const PI_CAM_PRESETS = {
      top: { pos: [0.01, 11.2, 1.4], target: [0, 0, 0], autoRotate: false, info: 'CAMERA PRESET // TOP-DOWN PCB SILKSCREEN' },
      soc: { pos: [-1.2, 4.2, 3.8], target: [-0.9, 0.25, -0.15], autoRotate: false, info: 'CAMERA PRESET // BCM2711 ARM64 SILICON' },
      ports: { pos: [8.4, 3.8, 2.8], target: [2.8, 0.65, 0.0], autoRotate: false, info: 'CAMERA PRESET // GIGABIT RJ45 & USB I/O' },
      reset: { pos: [5.8, 6.4, 8.2], target: [0, 0, 0], autoRotate: true, info: 'ASSEMBLED RASPBERRY PI 4B // DRAG TO ORBIT 360°' },
    };

    if (camButtons.length) {
      camButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.piCam;
          const preset = PI_CAM_PRESETS[key];
          if (!preset) return;

          camButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
          if (controls) controls.autoRotate = prefersReducedMotion ? false : preset.autoRotate;

          if (window.gsap && !prefersReducedMotion) {
            gsap.to(camera.position, {
              x: preset.pos[0],
              y: preset.pos[1],
              z: preset.pos[2],
              duration: 0.85,
              ease: 'power3.out',
              onUpdate: () => { if (controls) controls.update(); },
            });
            if (controls) {
              gsap.to(controls.target, {
                x: preset.target[0],
                y: preset.target[1],
                z: preset.target[2],
                duration: 0.85,
                ease: 'power3.out',
              });
            }
          } else {
            camera.position.set(preset.pos[0], preset.pos[1], preset.pos[2]);
            if (controls) {
              controls.target.set(preset.target[0], preset.target[1], preset.target[2]);
              controls.update();
            }
          }

          if (piReadout) piReadout.textContent = preset.info;
        });
      });
    }

    const inspectables = [soc, rj45, usb3, usb2, rfShield, gpioBase, ram, usbc, ...hdmiPorts];
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    piCanvas.addEventListener('pointerdown', e => {
      const r = piCanvas.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(inspectables);
      if (hits.length) {
        const obj = hits[0].object;
        if (piReadout && obj.userData.info) piReadout.textContent = obj.userData.info;
        if (obj.userData.isSoc) {
          surge = !surge;
          window.dispatchEvent(new CustomEvent('atelier:pi-inspect'));
        }
      }
    });

    function resizePi() {
      const r = piCanvas.parentElement.getBoundingClientRect();
      const w = Math.max(300, r.width);
      const h = Math.max(360, Math.min(520, w * 0.78));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resizePi);
    resizePi();

    let piVisible = false;
    new IntersectionObserver(e => { piVisible = e[0].isIntersecting; }, { threshold: 0.02 }).observe(piCanvas);

    const clock = new THREE.Clock();
    (function loopPi() {
      requestAnimationFrame(loopPi);
      if (!piVisible) return;
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      for (let i = activePackets.length - 1; i >= 0; i--) {
        const pkt = activePackets[i];
        pkt.progress += dt / pkt.duration;
        if (pkt.progress >= 1) {
          piGroup.remove(pkt.group);
          pkt.geo.dispose();
          pkt.mat.dispose();
          activePackets.splice(i, 1);
        } else {
          pkt.curve.getPointAt(pkt.progress, tmpPacketPos);
          pkt.group.position.copy(tmpPacketPos);
        }
      }

      pwrLight.intensity = 0.9 + Math.sin(t * 3.0) * 0.3;
      const bursting = performance.now() < actBurstUntil;
      const blink = Math.sin(t * (bursting ? 42 : (surge ? 26 : 11))) * Math.cos(t * (bursting ? 17 : 4.7)) > (bursting ? -0.1 : 0.15);
      actLight.intensity = blink ? (bursting ? 3.8 : (surge ? 3.2 : 1.8)) : 0.1;
      actMat.color.setHex(blink ? 0x4cd964 : 0x163d1e);
      if (controls) controls.update();
      renderer.render(scene, camera);
    })();
  });
})();
