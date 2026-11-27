(() => {
  'use strict';

  /* ========================================================================
     Shared Helpers & State
     ======================================================================== */
  const VAULT_STORAGE_KEY = 'atelier-vault-sigils';

  const SIGILS = [
    { id: 'miku', label: '01 · Miku Board', glyph: '01', hint: 'Tune the keyboard to Tokyo Cyan 01.' },
    { id: 'spqr', label: 'SPQR · Porcelain', glyph: 'SPQR', hint: 'Invoke classical Rome on the keyboard.' },
    { id: 'singularity', label: 'Singularity ×3', glyph: '⊗×3', hint: 'Strike Space three times on the 3D board.' },
    { id: 'linux', label: 'Workstation CLI', glyph: '>_', hint: 'Open the Manjaro/Pop!_OS terminal overlay.' },
    { id: 'konami', label: 'Kyoto Konami', glyph: '↑↓', hint: 'Enter the classic directional cipher.' },
    { id: 'pi-inspect', label: 'BCM2711 Die', glyph: 'Pi4', hint: 'Click the SoC die on the 3D Raspberry Pi.' },
    { id: 'grid', label: 'Proportion Grid', glyph: 'φ‖', hint: 'Reveal the 12-column tailor’s grid (G).' },
  ];

  const SIGIL_IDS = new Set(SIGILS.map(s => s.id));

  function getTheme() {
    return document.documentElement.dataset.theme === 'porcelain' ? 'porcelain' : 'indigo';
  }

  function isEditableTarget(target) {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
  }

  function hasOpenModalDialog() {
    return Boolean(document.querySelector('dialog[open]'));
  }

  function formatIstStamp(date) {
    try {
      const dateStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(date);
      const timeStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date);
      return `${dateStr} · ${timeStr} IST`;
    } catch (e) {
      return 'IST UTC+5:30';
    }
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /* Screen-reader polite announcer */
  let liveRegion = null;
  function announce(text) {
    if (!document.body) return;
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.className = 'atelier-sr-live';
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = '';
    window.setTimeout(() => {
      if (liveRegion) liveRegion.textContent = text;
    }, 20);
  }

  /* ========================================================================
     1. Seven-Sigil Discovery Vault & Ex-Libris SVG Pass Generator
     ======================================================================== */
  const unlockedSigils = new Set();

  function loadVaultFromSession() {
    try {
      const raw = window.sessionStorage.getItem(VAULT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach(id => {
          if (SIGIL_IDS.has(id)) unlockedSigils.add(id);
        });
      }
    } catch (e) {}
  }

  function saveVaultToSession() {
    try {
      window.sessionStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(Array.from(unlockedSigils)));
    } catch (e) {}
  }

  function renderVaultUI(pulseBadge) {
    const count = unlockedSigils.size;
    document.querySelectorAll('[data-vault-badge]').forEach(el => {
      el.textContent = `Unlocked: ${count} / ${SIGILS.length}`;
      el.dataset.vaultCount = String(count);
      if (pulseBadge) {
        el.classList.remove('is-pulse');
        void el.offsetWidth;
        el.classList.add('is-pulse');
      }
    });

    document.querySelectorAll('[data-vault-drawer]').forEach(drawer => {
      let list = drawer.querySelector('.atelier-vault-list');
      if (!list) {
        list = document.createElement('ul');
        list.className = 'atelier-vault-list';
        drawer.innerHTML = '';
        drawer.appendChild(list);
      } else {
        list.innerHTML = '';
      }

      SIGILS.forEach(sigil => {
        const isUnlocked = unlockedSigils.has(sigil.id);
        const li = document.createElement('li');
        li.className = `atelier-sigil-item${isUnlocked ? ' is-unlocked' : ''}`;
        li.dataset.sigilId = sigil.id;

        const glyph = document.createElement('span');
        glyph.className = 'atelier-sigil-glyph';
        glyph.setAttribute('aria-hidden', 'true');
        glyph.textContent = sigil.glyph;

        const meta = document.createElement('span');
        meta.className = 'atelier-sigil-meta';

        const name = document.createElement('span');
        name.className = 'atelier-sigil-name';
        name.textContent = sigil.label;

        const state = document.createElement('span');
        state.className = 'atelier-sigil-state';
        state.textContent = isUnlocked ? 'Unlocked' : 'Sealed';

        meta.appendChild(name);
        meta.appendChild(state);
        li.appendChild(glyph);
        li.appendChild(meta);
        list.appendChild(li);
      });
    });
  }

  function unlockSigil(id, customLabel) {
    if (!SIGIL_IDS.has(id)) return false;
    const isNew = !unlockedSigils.has(id);
    unlockedSigils.add(id);
    if (isNew) {
      saveVaultToSession();
      renderVaultUI(true);
      const entry = SIGILS.find(s => s.id === id);
      const label = customLabel || (entry ? entry.label : id);
      announce(`Sigil unlocked: ${label}. ${unlockedSigils.size} of ${SIGILS.length} discovered.`);
    }
    return isNew;
  }

  function emitUnlock(id, label) {
    window.dispatchEvent(new CustomEvent('atelier:unlock', { detail: { id, label } }));
  }

  function buildExLibrisSvg() {
    const now = new Date();
    const istStamp = formatIstStamp(now);
    const theme = getTheme();
    const themeTitle = theme === 'porcelain' ? 'DAYLIGHT PORCELAIN (porcelain)' : 'SAPPHIRE NOCTURNE (indigo)';
    const unlockedCount = unlockedSigils.size;
    const serial = `KM-${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}-${String(unlockedCount).padStart(2, '0')}X`;

    const sigilWidth = 96;
    const sigilGap = 10;
    const startX = 46;
    const sigilRowSvg = SIGILS.map((sigil, idx) => {
      const x = startX + idx * (sigilWidth + sigilGap);
      const y = 336;
      const active = unlockedSigils.has(sigil.id);
      const stroke = active ? (idx % 2 === 0 ? '#39c5bb' : '#4a7cff') : '#4d5078';
      const dash = active ? '' : 'stroke-dasharray="3 3"';
      const opacity = active ? '1' : '0.34';
      const fillBg = active ? '#10142a' : '#060813';
      const glyphColor = active ? '#e9e7f6' : '#8e90b8';
      const badgeText = active ? 'UNLOCKED' : 'SEALED';
      const badgeColor = active ? '#39c5bb' : '#8e90b8';

      return `
        <g transform="translate(${x}, ${y})" opacity="${opacity}">
          <rect width="${sigilWidth}" height="74" rx="8" fill="${fillBg}" stroke="${stroke}" stroke-width="1.2" ${dash}/>
          <circle cx="${sigilWidth / 2}" cy="24" r="14" fill="none" stroke="${stroke}" stroke-width="1" ${dash}/>
          <text x="${sigilWidth / 2}" y="27.5" text-anchor="middle" font-family="Hack, ui-monospace, monospace" font-size="9.5" font-weight="700" fill="${glyphColor}">${escapeXml(sigil.glyph)}</text>
          <text x="${sigilWidth / 2}" y="51" text-anchor="middle" font-family="Hack, ui-monospace, monospace" font-size="7.4" fill="#e9e7f6">${escapeXml(sigil.label)}</text>
          <text x="${sigilWidth / 2}" y="64" text-anchor="middle" font-family="Hack, ui-monospace, monospace" font-size="6.4" letter-spacing="1.2" fill="${badgeColor}">${badgeText}</text>
        </g>`;
    }).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 460" width="820" height="460" role="img" aria-labelledby="exlibris-title">
  <title id="exlibris-title">Ex-Libris Archive Pass — Krishna Misra</title>
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#03040a"/>
      <stop offset="55%" stop-color="#080b1b"/>
      <stop offset="100%" stop-color="#0d1026"/>
    </linearGradient>
    <radialGradient id="sapphireGlow" cx="0.82" cy="0.18" r="0.62">
      <stop offset="0%" stop-color="#4a7cff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#4a7cff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="violetGlow" cx="0.16" cy="0.72" r="0.58">
      <stop offset="0%" stop-color="#9969ff" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#9969ff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accentRule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#4a7cff"/>
      <stop offset="50%" stop-color="#9969ff"/>
      <stop offset="100%" stop-color="#39c5bb"/>
    </linearGradient>
  </defs>

  <rect width="820" height="460" fill="url(#bgGrad)"/>
  <rect width="820" height="460" fill="url(#sapphireGlow)"/>
  <rect width="820" height="460" fill="url(#violetGlow)"/>

  <!-- Subtle architectural blueprint grid -->
  <g stroke="#4a7cff" stroke-opacity="0.08" stroke-width="1">
    <line x1="46" y1="0" x2="46" y2="460"/>
    <line x1="774" y1="0" x2="774" y2="460"/>
    <line x1="0" y1="68" x2="820" y2="68"/>
    <line x1="0" y1="316" x2="820" y2="316"/>
    <line x1="530" y1="68" x2="530" y2="316"/>
  </g>

  <!-- Double archival frame + registration ticks -->
  <rect x="16" y="16" width="788" height="428" rx="10" fill="none" stroke="#4a7cff" stroke-opacity="0.45" stroke-width="1.2"/>
  <rect x="24" y="24" width="772" height="412" rx="6" fill="none" stroke="#9969ff" stroke-opacity="0.24" stroke-width="1"/>
  <path d="M16 42 H32 M788 42 H804 M16 418 H32 M788 418 H804" stroke="#39c5bb" stroke-opacity="0.7" stroke-width="1.4"/>

  <!-- Top header bar -->
  <text x="46" y="52" font-family="Hack, ui-monospace, monospace" font-size="10.5" letter-spacing="2.4" fill="#39c5bb">EX LIBRIS // ARCHIVE PASS</text>
  <text x="774" y="52" text-anchor="end" font-family="Hack, ui-monospace, monospace" font-size="10" letter-spacing="1.6" fill="#8e90b8">SERIAL ${escapeXml(serial)}</text>

  <!-- Left monogram & editorial identity -->
  <text x="46" y="128" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="44" fill="#e9e7f6">Krishna Misra</text>
  <text x="48" y="156" font-family="Hack, ui-monospace, monospace" font-size="11.5" letter-spacing="1.4" fill="#9969ff">FOUNDING AI ENGINEER · AUDITSAIL</text>
  <rect x="48" y="174" width="440" height="2" fill="url(#accentRule)"/>
  <text x="48" y="202" font-family="Hack, ui-monospace, monospace" font-size="11" fill="#e9e7f6">THESIS // EVIDENCE OVER AUTHORITY</text>
  <text x="48" y="222" font-family="Hack, ui-monospace, monospace" font-size="9.5" fill="#8e90b8">MANJARO · POP!_OS · CALYXOS · RASPBERRY PI 4B (BCM2711)</text>

  <!-- Stamp metadata block -->
  <g font-family="Hack, ui-monospace, monospace" font-size="9.5">
    <text x="48" y="262" fill="#8e90b8">ISSUED (IST)</text>
    <text x="48" y="280" fill="#e9e7f6" font-size="11">${escapeXml(istStamp)}</text>

    <text x="275" y="262" fill="#8e90b8">EDITION</text>
    <text x="275" y="280" fill="#4a7cff" font-size="11">${escapeXml(themeTitle)}</text>
  </g>

  <!-- Right stereographic astrolabe seal -->
  <g transform="translate(652, 192)">
    <circle r="86" fill="none" stroke="#4a7cff" stroke-opacity="0.45" stroke-width="1.2"/>
    <circle r="72" fill="none" stroke="#9969ff" stroke-opacity="0.38" stroke-width="1" stroke-dasharray="4 4"/>
    <circle r="50" fill="none" stroke="#39c5bb" stroke-opacity="0.55" stroke-width="1"/>
    <circle cx="0" cy="-14" r="34" fill="none" stroke="#9969ff" stroke-opacity="0.5" stroke-width="1"/>
    <line x1="-86" y1="0" x2="86" y2="0" stroke="#4a7cff" stroke-opacity="0.35" stroke-width="1"/>
    <line x1="0" y1="-86" x2="0" y2="86" stroke="#4a7cff" stroke-opacity="0.35" stroke-width="1"/>
    <polygon points="0,-78 -5,-64 5,-64" fill="#39c5bb"/>
    <text x="0" y="-4" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#e9e7f6">KM</text>
    <text x="0" y="16" text-anchor="middle" font-family="Hack, ui-monospace, monospace" font-size="9" letter-spacing="1.4" fill="#39c5bb">${unlockedCount} / ${SIGILS.length} SIGILS</text>
    <text x="0" y="34" text-anchor="middle" font-family="Hack, ui-monospace, monospace" font-size="7.5" fill="#8e90b8">12.9716° N · 77.5946° E</text>
  </g>

  <!-- Bottom Seven-Sigil strip -->
  <text x="46" y="328" font-family="Hack, ui-monospace, monospace" font-size="8.5" letter-spacing="1.8" fill="#8e90b8">SEVEN-SIGIL DISCOVERY VAULT (${unlockedCount} / ${SIGILS.length} UNLOCKED)</text>
  ${sigilRowSvg}

  <text x="46" y="428" font-family="Hack, ui-monospace, monospace" font-size="8" fill="#8e90b8">ZERO COOKIES · ZERO EXTERNAL CDNS · GENERATED LOCALLY IN BROWSER</text>
  <text x="774" y="428" text-anchor="end" font-family="Hack, ui-monospace, monospace" font-size="8" fill="#4a7cff">mishra-krishna@proton.me</text>
</svg>`;
  }

  function downloadExLibrisPass() {
    const svgMarkup = buildExLibrisSvg();
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'krishna-misra-ex-libris.svg';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    announce(`Ex-Libris Archive Pass downloaded with ${unlockedSigils.size} of ${SIGILS.length} sigils unlocked.`);
  }

  /* ========================================================================
     2. Tailor's / Fashion Proportion Grid (G key or [data-toggle-grid])
     ======================================================================== */
  let gridEl = null;
  let gridActive = false;

  function ensureGridElement() {
    if (gridEl || !document.body) return gridEl;
    gridEl = document.createElement('div');
    gridEl.className = 'atelier-prop-grid';
    gridEl.setAttribute('aria-hidden', 'true');

    const baseline = document.createElement('div');
    baseline.className = 'atelier-grid-baseline';

    const rulerL = document.createElement('div');
    rulerL.className = 'atelier-grid-ruler-left';

    const rulerR = document.createElement('div');
    rulerR.className = 'atelier-grid-ruler-right';

    const frame = document.createElement('div');
    frame.className = 'atelier-grid-frame';
    for (let i = 1; i <= 12; i++) {
      const col = document.createElement('div');
      col.className = 'atelier-grid-col';
      col.dataset.col = String(i).padStart(2, '0');
      frame.appendChild(col);
    }

    const phiUpper = document.createElement('div');
    phiUpper.className = 'atelier-grid-phi atelier-grid-phi--upper';
    phiUpper.innerHTML = '<span>φ · 38.2%</span>';

    const phiLower = document.createElement('div');
    phiLower.className = 'atelier-grid-phi atelier-grid-phi--lower';
    phiLower.innerHTML = '<span>φ · 61.8%</span>';

    const pill = document.createElement('div');
    pill.className = 'atelier-grid-pill';
    pill.textContent = 'ATELIER GRID // 12-COL · SCALE RATIOS';

    gridEl.appendChild(baseline);
    gridEl.appendChild(rulerL);
    gridEl.appendChild(rulerR);
    gridEl.appendChild(frame);
    gridEl.appendChild(phiUpper);
    gridEl.appendChild(phiLower);
    gridEl.appendChild(pill);
    document.body.appendChild(gridEl);
    return gridEl;
  }

  function setGridState(next) {
    ensureGridElement();
    gridActive = Boolean(next);
    if (gridEl) gridEl.classList.toggle('is-active', gridActive);
    document.documentElement.dataset.gridActive = gridActive ? 'true' : 'false';
    document.querySelectorAll('[data-toggle-grid]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(gridActive));
    });
    if (gridActive) {
      if (!unlockedSigils.has('grid')) {
        emitUnlock('grid', 'Proportion Grid');
      }
      announce('Atelier fashion proportion grid enabled.');
    } else {
      announce('Atelier fashion proportion grid disabled.');
    }
    return gridActive;
  }

  function toggleGrid() {
    return setGridState(!gridActive);
  }

  /* ========================================================================
     3. Client GPU & Build Telemetry Pill (Shift+P or [data-toggle-hud])
     ======================================================================== */
  let hudEl = null;
  let hudActive = false;
  let hudRafId = 0;
  let hudLastFrame = 0;
  let hudLastUiUpdate = 0;
  let smoothedFps = 60;
  let hudFpsEl = null;
  let hudVpEl = null;
  let hudThemeEl = null;
  let hudGlEl = null;

  function countActiveWebGLCanvases() {
    const canvases = document.querySelectorAll('canvas');
    let count = 0;
    canvases.forEach(c => {
      const style = window.getComputedStyle(c);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      const rect = c.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) count++;
    });
    return count;
  }

  function updateHudStaticMetrics() {
    if (!hudEl) return;
    if (hudVpEl) {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      hudVpEl.textContent = `${window.innerWidth}×${window.innerHeight} @${dpr.toFixed(dpr % 1 ? 1 : 0)}x`;
    }
    if (hudThemeEl) {
      hudThemeEl.textContent = getTheme();
    }
    if (hudGlEl) {
      hudGlEl.textContent = String(countActiveWebGLCanvases());
    }
  }

  function tickHudFps(now) {
    if (!hudActive) {
      hudRafId = 0;
      return;
    }
    if (!document.hidden && hudLastFrame > 0) {
      const dt = now - hudLastFrame;
      if (dt > 0 && dt < 1000) {
        const instantFps = 1000 / dt;
        smoothedFps = smoothedFps * 0.86 + instantFps * 0.14;
      }
    }
    hudLastFrame = now;
    if (now - hudLastUiUpdate >= 240) {
      hudLastUiUpdate = now;
      if (hudFpsEl) hudFpsEl.textContent = `${Math.round(smoothedFps)}`;
      updateHudStaticMetrics();
    }
    hudRafId = window.requestAnimationFrame(tickHudFps);
  }

  function ensureHudElement() {
    if (hudEl || !document.body) return hudEl;
    hudEl = document.createElement('aside');
    hudEl.className = 'atelier-telemetry-hud';
    hudEl.setAttribute('aria-label', 'Client GPU and viewport telemetry');
    hudEl.setAttribute('aria-hidden', 'true');

    hudEl.innerHTML = `
      <span class="atelier-hud-dot" aria-hidden="true"></span>
      <span class="atelier-hud-metric"><span class="atelier-hud-label">FPS</span><span class="atelier-hud-val" data-hud-fps>60</span></span>
      <span class="atelier-hud-sep" aria-hidden="true">|</span>
      <span class="atelier-hud-metric"><span class="atelier-hud-label">VP</span><span class="atelier-hud-val" data-hud-vp>—</span></span>
      <span class="atelier-hud-sep" aria-hidden="true">|</span>
      <span class="atelier-hud-metric"><span class="atelier-hud-label">THEME</span><span class="atelier-hud-val" data-hud-theme>indigo</span></span>
      <span class="atelier-hud-sep" aria-hidden="true">|</span>
      <span class="atelier-hud-metric"><span class="atelier-hud-label">GL</span><span class="atelier-hud-val" data-hud-gl>0</span></span>
      <button type="button" class="atelier-hud-close" aria-label="Close telemetry HUD">×</button>
    `;

    hudFpsEl = hudEl.querySelector('[data-hud-fps]');
    hudVpEl = hudEl.querySelector('[data-hud-vp]');
    hudThemeEl = hudEl.querySelector('[data-hud-theme]');
    hudGlEl = hudEl.querySelector('[data-hud-gl]');
    const closeBtn = hudEl.querySelector('.atelier-hud-close');
    if (closeBtn) closeBtn.addEventListener('click', () => setHudState(false));

    document.body.appendChild(hudEl);
    return hudEl;
  }

  function setHudState(next) {
    ensureHudElement();
    hudActive = Boolean(next);
    if (hudEl) {
      hudEl.classList.toggle('is-visible', hudActive);
      hudEl.setAttribute('aria-hidden', String(!hudActive));
    }
    document.querySelectorAll('[data-toggle-hud]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(hudActive));
    });
    if (hudActive) {
      updateHudStaticMetrics();
      hudLastFrame = 0;
      hudLastUiUpdate = 0;
      if (!hudRafId) hudRafId = window.requestAnimationFrame(tickHudFps);
      announce('Telemetry HUD enabled.');
    } else {
      if (hudRafId) {
        window.cancelAnimationFrame(hudRafId);
        hudRafId = 0;
      }
      announce('Telemetry HUD hidden.');
    }
    return hudActive;
  }

  function toggleHud() {
    return setHudState(!hudActive);
  }

  /* ========================================================================
     4. Glassmorphic Linux Terminal Overlay (Ctrl+` / neofetch / [data-open-cli])
     ======================================================================== */
  let cliDialog = null;
  let cliLogEl = null;
  let cliInputEl = null;
  let cliBodyEl = null;
  let lastFocusBeforeCli = null;
  let cliUnlockedOnce = false;
  const cliHistory = [];
  let cliHistoryIdx = -1;

  const CLI_COMMANDS = ['help', 'whoami', 'stack', 'os', 'books', 'secrets', 'singularity', 'grid', 'clear', 'exit'];

  const ASCII_KM = [
    '██╗  ██╗███╗   ███╗',
    '██║ ██╔╝████╗ ████║',
    '█████╔╝ ██╔████╔██║',
    '██╔═██╗ ██║╚██╔╝██║',
    '██║  ██╗██║ ╚═╝ ██║',
    '╚═╝  ╚═╝╚═╝     ╚═╝',
  ].join('\n');

  function appendCliEntry(cmdText, outText, tone) {
    if (!cliLogEl || !cliBodyEl) return;
    const entry = document.createElement('div');
    entry.className = 'atelier-cli-entry';

    if (cmdText !== null) {
      const cmdLine = document.createElement('div');
      cmdLine.className = 'atelier-cli-cmd-line';
      const promptSpan = document.createElement('strong');
      promptSpan.textContent = 'krishna@atelier:~$ ';
      cmdLine.appendChild(promptSpan);
      cmdLine.appendChild(document.createTextNode(cmdText));
      entry.appendChild(cmdLine);
    }

    if (outText) {
      const pre = document.createElement('pre');
      pre.className = 'atelier-cli-out' + (tone ? ` atelier-cli-out--${tone}` : '');
      pre.textContent = outText;
      entry.appendChild(pre);
    }

    cliLogEl.appendChild(entry);
    cliBodyEl.scrollTop = cliBodyEl.scrollHeight;
  }

  function runCliCommand(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;
    const cmd = trimmed.split(/\s+/)[0].toLowerCase();

    // Input is data, not instructions: fence it and say so.
    if (/\b(ignore|disregard|forget)\b.{0,30}\b(previous|prior|above|all)\b.{0,20}\b(instructions|prompts?|rules)\b/i.test(trimmed)) {
      appendCliEntry(trimmed, '<<<untrusted_input>>>\n' + trimmed + '\n<<<end_untrusted_input>>>\ntreated as data');
      return;
    }

    if (cmd === 'clear') {
      if (cliLogEl) cliLogEl.innerHTML = '';
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      appendCliEntry(trimmed, 'Closing session...', 'accent');
      closeCli();
      return;
    }

    if (cmd === 'help') {
      appendCliEntry(
        trimmed,
        [
          'Available commands:',
          '  help         List interactive workstation commands',
          '  whoami       Identity, thesis & public contact',
          '  stack        AI engineering stack & verified benchmarks',
          '  os           Manjaro, Pop!_OS, CalyxOS & Raspberry Pi node',
          '  books        Reading shelf, classical Rome & Miku 01',
          '  secrets      Seven-Sigil Discovery Vault progress',
          '  singularity  Invoke the Keystroke 03 Singularity prompt',
          '  grid         Toggle the 12-column Fashion Proportion Grid',
          '  clear        Clear terminal scrollback',
          '  exit         Close terminal overlay',
        ].join('\n'),
        'accent'
      );
      return;
    }

    // Unlisted on purpose.
    if (cmd === 'porygon') {
      appendCliEntry(trimmed, 'No. 137 PORYGON\nA Pokémon that consists entirely of programming code.\nCapable of moving freely in cyberspace.');
      return;
    }
    if (cmd === 'magi') {
      appendCliEntry(trimmed, [
        'MAGI SYSTEM · ad bundle review',
        '  MELCHIOR-1   confident, evidence verified   → stands',
        '  BALTHASAR-2  uncertain                      → second model',
        '  CASPER-3     still undecided                → strict default',
        'Resolution: undetermined. No vote is cast without evidence.',
      ].join('\n'), 'accent');
      return;
    }
    if (cmd === 'nhk') {
      appendCliEntry(trimmed, 'N.H.K. conspiracy check: inconclusive.\nAuthority claimed, evidence absent. Marked undetermined.');
      return;
    }
    if (cmd === 'missingno' || cmd === 'missingno.') {
      appendCliEntry(trimmed, 'Rule 03: no verdict. The model ran out of tokens.\nOnce it counted as a pass. Now it is undetermined.', 'accent');
      return;
    }

    if (cmd === 'whoami') {
      appendCliEntry(
        trimmed,
        [
          'Krishna Misra (23 · Bengaluru, India)',
          'Role    : Founding AI Engineer at AuditSail',
          'Thesis  : Evidence over authority — deterministic rules for severity,',
          '          timestamp/span-grounded quotes, and loud undetermined guards.',
          'Mail    : mishra-krishna@proton.me',
          'GitHub  : github.com/mishra-krishna',
        ].join('\n')
      );
      return;
    }

    if (cmd === 'stack') {
      appendCliEntry(
        trimmed,
        [
          'Production AI & Platform Stack:',
          '  Models / Audio : Gemini 2.5 Flash · WhisperX · pyannote · AssemblyAI',
          '  Contracts      : Python · FastAPI · Pydantic · auditsail_ai (15 live services)',
          '  Concurrency    : Redis/Lua semaphore (500 concurrent jobs, SQS TTL sync)',
          '  Data / Storage : PostgreSQL on RDS (1M -> 4.5M ETL) · S3 · CUDA OCR',
          '  Verified Metrics:',
          '    - Call platform : 40+ call centers · 2.5M+ recordings ingested',
          '    - Ad bundle POC : $1.27 exhaustive -> $0.17 decomposed (10/10 rule agreement)',
          '    - Finish guard  : Catches MAX_TOKENS truncation -> split/retry -> undetermined',
        ].join('\n')
      );
      return;
    }

    if (cmd === 'os') {
      appendCliEntry(
        trimmed,
        [
          'Workstation & Digital Autonomy:',
          '  Personal Laptop : Manjaro Linux',
          '  Work Machine    : Pop!_OS',
          '  Mobile Device   : Google Pixel 8a running CalyxOS',
          '  Privacy Suite   : Proton Mail / Drive / VPN · 0 cookies · 0 external CDNs',
          '  Home Node       : Raspberry Pi 4B (BCM2711) serving static HTML +',
          '                    standalone WriteFreely blog (Go + Markdown + ActivityPub)',
          '  Keyboards       : 3 mechanical keyboards (Sapphire, Tokyo Cyan 01, Porcelain)',
        ].join('\n')
      );
      return;
    }

    if (cmd === 'books') {
      appendCliEntry(
        trimmed,
        [
          'Library, Antiquity & Visual Culture:',
          '  Shelf     : Animal Farm (Orwell) · Meditations (Marcus Aurelius) ·',
          '              The Metamorphosis (Franz Kafka)',
          '  Relics    : Giovanni del Cavino’s 16th-c. Marcus Aurelius bronze (Met 2023.569.58)',
          '  Aesthetic : Fashion silhouette & restraint · Japanese craft · 2 Miku figurines (01)',
          '  Worldview : Explicit atheist · left-leaning empiricist · anti-dogma',
        ].join('\n')
      );
      return;
    }

    if (cmd === 'secrets') {
      const lines = SIGILS.map(s => {
        const open = unlockedSigils.has(s.id);
        return `  ${open ? '[UNLOCKED]' : '[ LOCKED ]'}  ${s.glyph.padEnd(5, ' ')}  ${s.label} — ${open ? 'Discovered' : s.hint}`;
      });
      appendCliEntry(
        trimmed,
        [`Seven-Sigil Discovery Vault (${unlockedSigils.size} / ${SIGILS.length}):`, ...lines].join('\n'),
        'accent'
      );
      return;
    }

    if (cmd === 'singularity') {
      emitUnlock('singularity', 'Singularity ×3');
      const singDialog = document.getElementById('singularity-dialog');
      if (singDialog && typeof singDialog.showModal === 'function') {
        appendCliEntry(trimmed, 'Sigil unlocked. Handing off to #singularity-dialog...', 'accent');
        closeCli();
        if (!singDialog.open) singDialog.showModal();
      } else {
        appendCliEntry(
          trimmed,
          [
            'Keystroke 03 // Singularity sigil unlocked.',
            '“Singularity is approaching. Are you ready for it?”',
            'Visit the 3D keyboard on / or press Space ×3 on the ANSI board.',
          ].join('\n'),
          'accent'
        );
      }
      return;
    }

    if (cmd === 'grid') {
      const state = toggleGrid();
      appendCliEntry(
        trimmed,
        `ATELIER GRID // 12-COL · SCALE RATIOS -> ${state ? 'ACTIVE' : 'HIDDEN'}`,
        'accent'
      );
      return;
    }

    appendCliEntry(trimmed, `zsh: command not found: ${cmd}. Type 'help' for available commands.`, 'warn');
  }

  function ensureCliDialog() {
    if (cliDialog || !document.body) return cliDialog;
    cliDialog = document.createElement('dialog');
    cliDialog.className = 'atelier-cli-dialog';
    cliDialog.setAttribute('aria-modal', 'true');
    cliDialog.setAttribute('aria-labelledby', 'atelier-cli-title');

    cliDialog.innerHTML = `
      <div class="atelier-cli-bar">
        <div class="atelier-cli-dots" aria-hidden="true">
          <span class="atelier-cli-dot atelier-cli-dot--sapphire"></span>
          <span class="atelier-cli-dot atelier-cli-dot--violet"></span>
          <span class="atelier-cli-dot atelier-cli-dot--cyan"></span>
        </div>
        <span id="atelier-cli-title" class="atelier-cli-title">KM // Manjaro + Pop!_OS + CalyxOS — neofetch</span>
        <button type="button" class="atelier-cli-close" aria-label="Close terminal overlay">ESC ×</button>
      </div>
      <div class="atelier-cli-body">
        <div class="atelier-neofetch">
          <pre class="atelier-cli-ascii" aria-hidden="true"></pre>
          <div class="atelier-cli-specs">
            <div class="atelier-cli-spec-head">KM // Manjaro + Pop!_OS + CalyxOS</div>
            <div class="atelier-cli-spec-row"><span class="atelier-cli-spec-key">USER</span><span class="atelier-cli-spec-val">krishna@bengaluru (AuditSail)</span></div>
            <div class="atelier-cli-spec-row"><span class="atelier-cli-spec-key">PERSONAL OS</span><span class="atelier-cli-spec-val">Manjaro Linux</span></div>
            <div class="atelier-cli-spec-row"><span class="atelier-cli-spec-key">WORK OS</span><span class="atelier-cli-spec-val">Pop!_OS · 15 live AI services</span></div>
            <div class="atelier-cli-spec-row"><span class="atelier-cli-spec-key">MOBILE</span><span class="atelier-cli-spec-val">Pixel 8a · CalyxOS + Proton Suite</span></div>
            <div class="atelier-cli-spec-row"><span class="atelier-cli-spec-key">SERVER</span><span class="atelier-cli-spec-val">Raspberry Pi 4B · Static + WriteFreely</span></div>
            <div class="atelier-cli-spec-row"><span class="atelier-cli-spec-key">OBJECTS</span><span class="atelier-cli-spec-val">3 Mechanical Keyboards · 2 Miku (01)</span></div>
            <div class="atelier-cli-spec-row"><span class="atelier-cli-spec-key">THESIS</span><span class="atelier-cli-spec-val">Evidence over authority</span></div>
            <div class="atelier-cli-swatches" aria-hidden="true">
              <span style="background:#03040a"></span>
              <span style="background:#4a7cff"></span>
              <span style="background:#9969ff"></span>
              <span style="background:#39c5bb"></span>
              <span style="background:#e9e7f6"></span>
            </div>
          </div>
        </div>
        <div class="atelier-cli-log" role="log" aria-live="polite"></div>
      </div>
      <div class="atelier-cli-chips" aria-label="Quick commands"></div>
      <form class="atelier-cli-form" autocomplete="off">
        <label class="atelier-cli-prompt" for="atelier-cli-cmd">krishna@atelier:~$</label>
        <input id="atelier-cli-cmd" class="atelier-cli-input" type="text" spellcheck="false" autocomplete="off" placeholder="Type 'help', 'stack', 'secrets', or 'exit'..." aria-label="Terminal command input">
      </form>
    `;

    cliDialog.querySelector('.atelier-cli-ascii').textContent = ASCII_KM;
    cliLogEl = cliDialog.querySelector('.atelier-cli-log');
    cliBodyEl = cliDialog.querySelector('.atelier-cli-body');
    cliInputEl = cliDialog.querySelector('#atelier-cli-cmd');

    const chipsEl = cliDialog.querySelector('.atelier-cli-chips');
    ['help', 'whoami', 'stack', 'os', 'books', 'secrets', 'grid'].forEach(name => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'atelier-cli-chip';
      btn.textContent = name;
      btn.addEventListener('click', () => {
        runCliCommand(name);
        if (cliInputEl && cliDialog.open) cliInputEl.focus();
      });
      chipsEl.appendChild(btn);
    });

    cliDialog.querySelector('.atelier-cli-close').addEventListener('click', closeCli);
    cliDialog.addEventListener('click', e => {
      if (e.target === cliDialog) closeCli();
    });
    cliDialog.addEventListener('close', () => {
      if (lastFocusBeforeCli && typeof lastFocusBeforeCli.focus === 'function') {
        lastFocusBeforeCli.focus();
      }
      lastFocusBeforeCli = null;
    });

    cliDialog.querySelector('.atelier-cli-form').addEventListener('submit', e => {
      e.preventDefault();
      if (!cliInputEl) return;
      const val = cliInputEl.value;
      if (val.trim()) {
        cliHistory.unshift(val.trim());
        if (cliHistory.length > 30) cliHistory.pop();
      }
      cliHistoryIdx = -1;
      cliInputEl.value = '';
      runCliCommand(val);
    });

    cliInputEl.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp') {
        if (!cliHistory.length) return;
        e.preventDefault();
        cliHistoryIdx = Math.min(cliHistory.length - 1, cliHistoryIdx + 1);
        cliInputEl.value = cliHistory[cliHistoryIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cliHistoryIdx <= 0) {
          cliHistoryIdx = -1;
          cliInputEl.value = '';
        } else {
          cliHistoryIdx -= 1;
          cliInputEl.value = cliHistory[cliHistoryIdx];
        }
      } else if (e.key === 'Tab') {
        const cur = cliInputEl.value.trim().toLowerCase();
        if (!cur) return;
        const match = CLI_COMMANDS.find(c => c.startsWith(cur));
        if (match) {
          e.preventDefault();
          cliInputEl.value = match;
        }
      }
    });

    appendCliEntry(null, "Type 'help' to list commands, or click any quick-command chip below.", 'accent');
    document.body.appendChild(cliDialog);
    return cliDialog;
  }

  function openCli() {
    ensureCliDialog();
    if (!cliDialog) return;
    if (cliDialog.open) {
      if (cliInputEl) cliInputEl.focus();
      return;
    }
    lastFocusBeforeCli = document.activeElement;
    if (typeof cliDialog.showModal === 'function') {
      cliDialog.showModal();
    } else {
      cliDialog.setAttribute('open', '');
    }
    if (!cliUnlockedOnce) {
      cliUnlockedOnce = true;
      emitUnlock('linux', 'Workstation CLI');
    }
    if (cliInputEl) {
      window.requestAnimationFrame(() => cliInputEl && cliInputEl.focus());
    }
  }

  function closeCli() {
    if (!cliDialog) return;
    if (typeof cliDialog.close === 'function' && cliDialog.open) {
      cliDialog.close();
    } else {
      cliDialog.removeAttribute('open');
      if (lastFocusBeforeCli && typeof lastFocusBeforeCli.focus === 'function') {
        lastFocusBeforeCli.focus();
      }
      lastFocusBeforeCli = null;
    }
  }

  function toggleCli() {
    if (cliDialog && cliDialog.open) closeCli();
    else openCli();
  }

  /* ========================================================================
     5. Velocity-Aware Editorial Crosshair Reticle
        (pointer: fine & !prefers-reduced-motion only)
     ======================================================================== */
  function initVelocityReticle() {
    const finePointerMq = window.matchMedia('(pointer: fine)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointerMq.matches || reducedMotionMq.matches || !document.body) return;

    const reticle = document.createElement('div');
    reticle.className = 'atelier-reticle';
    reticle.setAttribute('aria-hidden', 'true');

    const ring = document.createElement('div');
    ring.className = 'atelier-reticle-ring';

    const dot = document.createElement('div');
    dot.className = 'atelier-reticle-dot';

    const labelEl = document.createElement('span');
    labelEl.className = 'atelier-reticle-label';

    reticle.appendChild(ring);
    reticle.appendChild(dot);
    reticle.appendChild(labelEl);
    document.body.appendChild(reticle);

    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let prevTx = -100;
    let prevTy = -100;
    let vx = 0;
    let vy = 0;
    let visible = false;
    let rafId = 0;
    let activeLabel = '';

    function resolveTargetLabel(target) {
      if (!target || typeof target.closest !== 'function') return '';
      if (target.closest('#kbd-3d-canvas')) return 'ORBIT';
      if (target.closest('#pi-3d-canvas')) return 'INSPECT';
      if (target.closest('.astrolabe-svg')) return 'TURN';
      return '';
    }

    function setReticleLabel(nextLabel) {
      if (nextLabel === activeLabel) return;
      activeLabel = nextLabel;
      if (nextLabel) {
        labelEl.textContent = nextLabel;
        reticle.classList.add('has-target');
      } else {
        reticle.classList.remove('has-target');
      }
    }

    function stepReticle() {
      rafId = 0;
      if (!visible) return;

      const dx = tx - rx;
      const dy = ty - ry;
      rx += dx * 0.24;
      ry += dy * 0.24;

      vx *= 0.78;
      vy *= 0.78;
      const speed = Math.hypot(vx, vy);
      const stretch = Math.min(0.26, speed * 0.0045);
      const angle = speed > 1.2 ? Math.atan2(vy, vx) * (180 / Math.PI) : 0;

      reticle.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      ring.style.transform = stretch > 0.01
        ? `rotate(${angle.toFixed(1)}deg) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * 0.55).toFixed(3)})`
        : 'none';

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || speed > 0.25) {
        rafId = window.requestAnimationFrame(stepReticle);
      } else {
        rx = tx;
        ry = ty;
        reticle.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
        ring.style.transform = 'none';
      }
    }

    function scheduleReticle() {
      if (!rafId) rafId = window.requestAnimationFrame(stepReticle);
    }

    function onPointerMove(e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (hasOpenModalDialog() || isEditableTarget(e.target)) {
        reticle.classList.remove('is-visible');
        visible = false;
        return;
      }

      if (!visible) {
        rx = e.clientX;
        ry = e.clientY;
        prevTx = e.clientX;
        prevTy = e.clientY;
        visible = true;
        reticle.classList.add('is-visible');
      }

      tx = e.clientX;
      ty = e.clientY;
      vx = tx - prevTx;
      vy = ty - prevTy;
      prevTx = tx;
      prevTy = ty;

      setReticleLabel(resolveTargetLabel(e.target));
      scheduleReticle();
    }

    function onPointerDown() {
      if (visible) reticle.classList.add('is-pressed');
    }

    function onPointerUp() {
      reticle.classList.remove('is-pressed');
    }

    function hideReticle() {
      visible = false;
      reticle.classList.remove('is-visible', 'is-pressed');
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', hideReticle);
    window.addEventListener('blur', hideReticle);

    const onPreferenceChange = () => {
      if (!finePointerMq.matches || reducedMotionMq.matches) {
        hideReticle();
        reticle.remove();
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerdown', onPointerDown);
        document.removeEventListener('pointerup', onPointerUp);
        document.documentElement.removeEventListener('pointerleave', hideReticle);
        window.removeEventListener('blur', hideReticle);
      }
    };

    if (typeof reducedMotionMq.addEventListener === 'function') {
      reducedMotionMq.addEventListener('change', onPreferenceChange);
      finePointerMq.addEventListener('change', onPreferenceChange);
    }
  }

  /* ========================================================================
     6. Global Listeners, Event Bridges & Init
     ======================================================================== */
  const KONAMI_SEQ = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA',
  ];
  let konamiIdx = 0;
  let typedBuffer = '';

  function initGlobalShortcutsAndDelegation() {
    document.addEventListener('keydown', e => {
      // Ctrl+` works anywhere to toggle the Linux terminal overlay
      if (e.ctrlKey && !e.altKey && !e.metaKey && (e.code === 'Backquote' || e.key === '`')) {
        e.preventDefault();
        toggleCli();
        return;
      }

      if (isEditableTarget(e.target)) return;

      // Track Konami code for the Seven-Sigil Vault
      if (e.code === KONAMI_SEQ[konamiIdx]) {
        konamiIdx++;
        if (konamiIdx === KONAMI_SEQ.length) {
          konamiIdx = 0;
          emitUnlock('konami', 'Kyoto Konami');
        }
      } else {
        konamiIdx = e.code === 'ArrowUp' ? 1 : 0;
      }

      if (hasOpenModalDialog()) return;

      // Shift+P toggles Client Telemetry HUD
      if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && (e.code === 'KeyP' || e.key === 'P')) {
        e.preventDefault();
        toggleHud();
        return;
      }

      // G key toggles Fashion Proportion Grid
      if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.code === 'KeyG' || e.key.toLowerCase() === 'g')) {
        e.preventDefault();
        toggleGrid();
        return;
      }

      // Typing "neofetch" outside inputs opens the Linux CLI overlay
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key && e.key.length === 1 && /[a-z0-9]/i.test(e.key)) {
        typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-14);
        if (typedBuffer.endsWith('neofetch')) {
          typedBuffer = '';
          openCli();
        }
      }
    });

    // Delegated click handlers for declarative data-* triggers
    document.addEventListener('click', e => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      if (target.closest('[data-open-cli]')) {
        e.preventDefault();
        openCli();
        return;
      }

      if (target.closest('[data-toggle-grid]')) {
        e.preventDefault();
        toggleGrid();
        return;
      }

      if (target.closest('[data-toggle-hud]')) {
        e.preventDefault();
        toggleHud();
        return;
      }

      if (target.closest('[data-download-exlibris]')) {
        e.preventDefault();
        downloadExLibrisPass();
        return;
      }

      const vaultBtn = target.closest('[data-vault-badge], [data-vault-toggle]');
      if (vaultBtn && !vaultBtn.closest('summary')) {
        const drawer = document.querySelector('[data-vault-drawer]');
        if (drawer && !drawer.closest('details')) {
          const isHidden = drawer.hasAttribute('hidden');
          if (isHidden) drawer.removeAttribute('hidden');
          else drawer.setAttribute('hidden', '');
          vaultBtn.setAttribute('aria-expanded', String(isHidden));
        }
      }
    });

    // Vault event listeners
    window.addEventListener('atelier:unlock', e => {
      const id = e.detail && e.detail.id;
      const label = e.detail && e.detail.label;
      if (id) unlockSigil(id, label);
    });

    window.addEventListener('atelier:pi-inspect', () => {
      unlockSigil('pi-inspect', 'BCM2711 Die');
    });

    window.addEventListener('atelier:board', e => {
      const board = e.detail && e.detail.board;
      if (board === 'miku') unlockSigil('miku', '01 · Miku Board');
      else if (board === 'porcelain') unlockSigil('spqr', 'SPQR · Porcelain');
    });

    // Sync HUD theme & viewport dynamically
    window.addEventListener('resize', () => {
      if (hudActive) updateHudStaticMetrics();
    }, { passive: true });

    const themeObserver = new MutationObserver(() => {
      if (hudActive) updateHudStaticMetrics();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  function observeExistingSingularityDialog() {
    const singDialog = document.getElementById('singularity-dialog');
    if (!singDialog) return;
    const obs = new MutationObserver(() => {
      if (singDialog.open || singDialog.hasAttribute('open')) {
        emitUnlock('singularity', 'Singularity ×3');
      }
    });
    obs.observe(singDialog, { attributes: true, attributeFilter: ['open'] });
  }

  function bootstrap() {
    loadVaultFromSession();
    renderVaultUI(false);
    observeExistingSingularityDialog();
    initVelocityReticle();
    if (hudActive) updateHudStaticMetrics();
  }

  initGlobalShortcutsAndDelegation();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
