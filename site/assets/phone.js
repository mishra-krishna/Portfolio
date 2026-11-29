// Every screen also has a static URL. Keep only navigation state in history.
(() => {
  const phone = document.querySelector('[data-phone]');
  const panel = document.getElementById('phone-panel');
  const screens = window.skillPanels;
  if (!panel) return;

  const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // --- CalyxOS Pixel 8a Hardware & OS Shell ---
  const ACCENTS = [
    // The real Pixel 8a finishes; the first follows the page theme.
    { id: 'nocturne', label: 'Match page' },
    { id: 'miku', label: 'Bay' },
    { id: 'imperial', label: 'Aloe' },
    { id: 'obsidian', label: 'Obsidian' },
  ];
  const VPN_NODES = [
    { badge: 'VPN', label: 'IN-BLR · 12ms' },
    { badge: 'ZRH', label: 'CH-ZRH · 118ms' },
    { badge: 'TYO', label: 'JP-TYO · 94ms' },
  ];

  let soundEnabled = false;
  let volumeLevel = 65;
  let accentIdx = 0;
  let vpnIdx = 0;
  let volHudTimer = null;
  let audioCtx = null;

  function playTap(freq = 560, duration = 0.045) {
    if (!soundEnabled) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      const now = audioCtx.currentTime;
      const peak = Math.max(0.004, (volumeLevel / 100) * 0.055);
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + duration);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch (e) {}
  }

  if (phone) {
    const clockEl = phone.querySelector('[data-calyx-clock]');
    const lockClockEl = phone.querySelector('[data-lock-clock]');
    const lockDateEl = phone.querySelector('[data-lock-date]');
    const updateClocks = () => {
      const now = new Date();
      const hhmm = now.toTimeString().slice(0, 5);
      if (clockEl) clockEl.textContent = hhmm;
      if (lockClockEl) lockClockEl.textContent = hhmm;
      if (lockDateEl) {
        try {
          const formatted = new Intl.DateTimeFormat('en-IN', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          }).format(now);
          lockDateEl.textContent = `${formatted} · Proton VPN Active`;
        } catch (e) {}
      }
    };
    updateClocks();
    setInterval(updateClocks, 30000);

    // Specular glass highlight on pointer hover
    if (!reducedMotion && window.matchMedia?.('(pointer: fine)').matches) {
      phone.addEventListener('pointermove', event => {
        const rect = phone.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        phone.style.setProperty('--gx', `${x.toFixed(1)}%`);
        phone.style.setProperty('--gy', `${y.toFixed(1)}%`);
      });
    }

    // Quick Settings Shade
    const fwToggle = phone.querySelector('[data-calyx-firewall-toggle]');
    const fwShade = phone.querySelector('[data-calyx-shade]');
    const shadeClose = phone.querySelector('[data-calyx-shade-close]');
    const setShade = open => {
      if (!fwShade || !fwToggle) return;
      fwShade.hidden = !open;
      fwToggle.setAttribute('aria-expanded', String(open));
      playTap(open ? 620 : 440);
    };
    if (fwToggle && fwShade) {
      fwToggle.addEventListener('click', () => setShade(fwShade.hidden));
    }
    if (shadeClose) {
      shadeClose.addEventListener('click', () => setShade(false));
    }

    // Lock Screen & Hardware Power Button
    const lockOverlay = phone.querySelector('[data-phone-lock]');
    const powerBtn = phone.querySelector('[data-phone-power]');
    const lockTriggerBtn = phone.querySelector('[data-phone-lock-btn]');
    const unlockBtn = phone.querySelector('[data-phone-unlock]');
    const setLocked = locked => {
      if (!lockOverlay) return;
      lockOverlay.hidden = !locked;
      if (powerBtn) powerBtn.setAttribute('aria-pressed', String(locked));
      if (locked) setShade(false);
      playTap(locked ? 330 : 740, 0.06);
      if (!locked) {
        (panel.querySelector('h2') || panel).focus?.({ preventScroll: true });
      } else {
        unlockBtn?.focus({ preventScroll: true });
      }
    };
    powerBtn?.addEventListener('click', () => setLocked(lockOverlay ? lockOverlay.hidden : false));
    lockTriggerBtn?.addEventListener('click', () => setLocked(true));
    unlockBtn?.addEventListener('click', () => setLocked(false));

    // Hardware Volume Rocker & Floating HUD
    const volHud = phone.querySelector('[data-phone-vol-hud]');
    const volFill = phone.querySelector('[data-phone-vol-fill]');
    const volNum = phone.querySelector('[data-phone-vol-num]');
    const showVolumeHud = delta => {
      volumeLevel = Math.max(0, Math.min(100, volumeLevel + delta));
      if (volFill) volFill.style.setProperty('--vol-pct', `${volumeLevel}%`);
      if (volNum) volNum.textContent = `${volumeLevel}%`;
      if (volHud) {
        volHud.hidden = false;
        clearTimeout(volHudTimer);
        volHudTimer = setTimeout(() => { volHud.hidden = true; }, 1400);
      }
      playTap(380 + volumeLevel * 4, 0.04);
    };
    phone.querySelectorAll('[data-phone-vol]').forEach(btn => {
      btn.addEventListener('click', () => {
        showVolumeHud(btn.dataset.phoneVol === 'up' ? 10 : -10);
      });
    });

    // Quick-Setting Tiles inside Shade
    const vpnTile = phone.querySelector('[data-tile-vpn]');
    const vpnTileLabel = phone.querySelector('[data-tile-vpn-label]');
    const vpnBarBadge = phone.querySelector('[data-calyx-vpn-badge]');
    vpnTile?.addEventListener('click', () => {
      vpnIdx = (vpnIdx + 1) % VPN_NODES.length;
      const node = VPN_NODES[vpnIdx];
      if (vpnTileLabel) vpnTileLabel.textContent = node.label;
      if (vpnBarBadge) vpnBarBadge.textContent = node.badge;
      playTap(660);
    });

    const fwTile = phone.querySelector('[data-tile-firewall]');
    const fwTileLabel = phone.querySelector('[data-tile-fw-label]');
    fwTile?.addEventListener('click', () => {
      if (fwTileLabel) {
        fwTileLabel.textContent = 'Scanning…';
        setTimeout(() => { fwTileLabel.textContent = '0 Trackers'; }, 420);
      }
      playTap(720);
    });

    const accentTile = phone.querySelector('[data-tile-accent]');
    const accentLabel = phone.querySelector('[data-tile-accent-label]');
    const applyAccent = idx => {
      accentIdx = ((idx % ACCENTS.length) + ACCENTS.length) % ACCENTS.length;
      const choice = ACCENTS[accentIdx];
      phone.dataset.calyxAccent = choice.id;
      if (accentLabel) accentLabel.textContent = choice.label;
      try { localStorage.setItem('calyx-accent', choice.id); } catch (e) {}
    };
    try {
      const savedAccent = localStorage.getItem('calyx-accent');
      const savedIdx = ACCENTS.findIndex(item => item.id === savedAccent);
      if (savedIdx >= 0) applyAccent(savedIdx);
    } catch (e) {}
    accentTile?.addEventListener('click', () => {
      applyAccent(accentIdx + 1);
      playTap(784);
    });

    const audioTile = phone.querySelector('[data-tile-audio]');
    const audioLabel = phone.querySelector('[data-tile-audio-label]');
    audioTile?.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      audioTile.classList.toggle('is-active', soundEnabled);
      audioTile.setAttribute('aria-pressed', String(soundEnabled));
      if (audioLabel) audioLabel.textContent = soundEnabled ? 'Active' : 'Muted';
      if (soundEnabled) playTap(880, 0.07);
    });

    // Escape closes shade / lock or walks up folder tree
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (fwShade && !fwShade.hidden) {
        setShade(false);
        fwToggle?.focus({ preventScroll: true });
        return;
      }
      if (document.activeElement?.closest('#phone-panel')) {
        panel.querySelector('[data-up]')?.click();
      }
    });
  }

  // --- Skill Search & Case-Study Filter ---
  function revealHomeControls() {
    panel.querySelector('.search')?.removeAttribute('hidden');
    panel.querySelector('[data-filter-row]')?.removeAttribute('hidden');
    panel.querySelector('[data-phone-random]')?.removeAttribute('hidden');
  }

  function filterSkills(input, activeProject) {
    const results = panel.querySelector('[data-results]');
    const folders = panel.querySelector('.folders');
    if (!results || !folders) return;
    const query = (input?.value || '').trim().toLowerCase();
    const project = activeProject ?? (panel.querySelector('.phone-chip.is-active')?.dataset.filterProject || 'all');
    const clearBtn = panel.querySelector('[data-search-clear]');
    if (clearBtn) clearBtn.hidden = !query;

    const filtering = Boolean(query) || project !== 'all';
    folders.hidden = filtering;
    results.hidden = !filtering;

    let count = 0;
    for (const row of results.querySelectorAll('li')) {
      const hay = row.dataset.search || row.querySelector('a')?.textContent.toLowerCase() || '';
      const rowProject = row.dataset.project || '';
      const matchesQuery = !query || hay.includes(query);
      const matchesProject = project === 'all' || rowProject === project;
      row.hidden = !(matchesQuery && matchesProject);
      if (!row.hidden) count++;
    }
    const status = results.querySelector('[role="status"]');
    if (status) status.textContent = count === 1 ? '1 skill' : `${count} skills`;
  }

  panel.addEventListener('input', event => {
    if (event.target.matches('input[type="search"]')) {
      filterSkills(event.target);
    }
  });

  panel.addEventListener('click', event => {
    const clearBtn = event.target.closest('[data-search-clear]');
    if (clearBtn) {
      const input = panel.querySelector('input[type="search"]');
      if (input) {
        input.value = '';
        filterSkills(input);
        input.focus({ preventScroll: true });
      }
      playTap(460);
      return;
    }

    const chip = event.target.closest('[data-filter-project]');
    if (chip) {
      panel.querySelectorAll('[data-filter-project]').forEach(btn => {
        const active = btn === chip;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      filterSkills(panel.querySelector('input[type="search"]'), chip.dataset.filterProject);
      playTap(600);
      return;
    }
  });

  // The offline review uses ordinary file links because local files have no site origin.
  if (location.protocol === 'file:' || !screens) {
    revealHomeControls();
    filterSkills(panel.querySelector('input'));
    return;
  }

  const homeTitle = document.title;
  const initialPath = screens[location.pathname] ? location.pathname : '/skills/';
  let current = history.state?.phone || { path: initialPath, depth: 0 };

  function syncFolderAccent(path) {
    if (!phone) return;
    const FOLDER_COLORS = {
      'languages-backend': ['#4a7cff', '#39c5bb'],
      'data-storage': ['#9969ff', '#39c5bb'],
      'generative-ai': ['#39c5bb', '#4a7cff'],
      'speech-vision-language': ['#558dff', '#a97dff'],
      'cloud-infrastructure': ['#c8a253', '#39c5bb'],
      'observability-delivery': ['#39c5bb', '#9969ff'],
    };
    const match = Object.keys(FOLDER_COLORS).find(slug => path.includes(slug));
    const entryFolder = panel.querySelector('[data-entry-folder]')?.dataset.entryFolder;
    const key = match || entryFolder;
    if (key && FOLDER_COLORS[key]) {
      phone.style.setProperty('--phone-accent', FOLDER_COLORS[key][0]);
      phone.style.setProperty('--phone-accent-2', FOLDER_COLORS[key][1]);
    } else {
      phone.style.removeProperty('--phone-accent');
      phone.style.removeProperty('--phone-accent-2');
    }
  }

  function show(state, direction, moveFocus, keepMarkup = false) {
    const screen = screens[state.path];
    if (!screen) return;
    if (!keepMarkup) panel.innerHTML = screen.html;
    panel.className = '';
    if (direction && !reducedMotion) {
      void panel.offsetWidth;
      panel.className = direction;
    }
    revealHomeControls();
    const search = panel.querySelector('input');
    if (search) {
      search.closest('label').hidden = false;
      search.value = state.query ?? search.value;
      const activeProject = state.project || 'all';
      panel.querySelectorAll('[data-filter-project]').forEach(btn => {
        const active = btn.dataset.filterProject === activeProject;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      filterSkills(search, activeProject);
    }
    if (moveFocus) {
      const priorLink = [...panel.querySelectorAll('a')].find(link => link.pathname === state.focus);
      (priorLink || panel.querySelector('h2')).focus({ preventScroll: true });
    }
    panel.scrollTop = state.scroll || 0;
    document.title = location.pathname === '/' ? homeTitle : screen.title + ' · Krishna Misra';
    const heading = document.querySelector('[data-skill-heading]');  // standalone skill pages name the open screen
    if (heading) heading.textContent = state.path === '/skills/' ? heading.dataset.index : screen.title;
    current = state;
    syncFolderAccent(state.path);
  }

  function remember(focus) {
    const activeProject = panel.querySelector('.phone-chip.is-active')?.dataset.filterProject || 'all';
    current = {
      ...current,
      focus,
      scroll: panel.scrollTop,
      query: panel.querySelector('input')?.value,
      project: activeProject,
    };
    history.replaceState({ ...history.state, phone: current }, '');
  }

  function navigateTo(path, direction, href) {
    if (!screens[path]) return;
    const next = { path, parent: current.path, depth: current.depth + 1 };
    history.pushState({ phone: next }, '', href || path);
    show(next, direction, true);
  }

  panel.addEventListener('click', event => {
    const randomBtn = event.target.closest('[data-phone-random]');
    if (randomBtn) {
      const skillPaths = Object.keys(screens).filter(
        path => path.startsWith('/skills/') && path !== '/skills/' && !path.startsWith('/skills/folders/')
      );
      if (skillPaths.length) {
        remember(randomBtn.getAttribute('data-phone-random'));
        const choice = skillPaths[Math.floor(Math.random() * skillPaths.length)];
        playTap(740, 0.06);
        navigateTo(choice, 'forward', choice);
      }
      return;
    }

    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.origin !== location.origin) return;
    remember(link.pathname);
    if (!screens[link.pathname]) return;
    event.preventDefault();
    const isUp = link.hasAttribute('data-up');
    const pagerDir = link.dataset.pager;
    playTap(isUp ? 480 : pagerDir === 'prev' ? 520 : 640);
    if (isUp && current.parent === link.pathname) {
      history.back();
      return;
    }
    const direction = isUp || pagerDir === 'prev' ? 'backward' : 'forward';
    navigateTo(link.pathname, direction, link.href);
  });

  // Home gesture pill returns to Skill library root (or closes shade / unlocks)
  const homePill = phone?.querySelector('[data-phone-home]');
  homePill?.addEventListener('click', () => {
    const lockOverlay = phone.querySelector('[data-phone-lock]');
    const fwShade = phone.querySelector('[data-calyx-shade]');
    if (lockOverlay && !lockOverlay.hidden) {
      phone.querySelector('[data-phone-unlock]')?.click();
      return;
    }
    if (fwShade && !fwShade.hidden) {
      phone.querySelector('[data-calyx-shade-close]')?.click();
      return;
    }
    playTap(520);
    if (current.path !== '/skills/') {
      remember('/skills/');
      navigateTo('/skills/', 'backward', location.pathname === '/' ? '/' : '/skills/');
    } else {
      panel.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  });

  // Horizontal touch/pointer swipe inside #phone-panel for entry/folder navigation
  let swipeStart = null;
  panel.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipeStart = { x: event.clientX, y: event.clientY, t: Date.now() };
  });
  panel.addEventListener('pointerup', event => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    const dt = Date.now() - swipeStart.t;
    swipeStart = null;
    if (dt > 550 || Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    if (dx > 0) {
      const prevBtn = panel.querySelector('[data-pager="prev"]') || panel.querySelector('[data-up]');
      prevBtn?.click();
    } else {
      const nextBtn = panel.querySelector('[data-pager="next"]');
      nextBtn?.click();
    }
  });

  // Allow external .skill-chips links on /skills/ to drive the phone smoothly in-place
  document.querySelectorAll('.skill-chips a').forEach(chipLink => {
    chipLink.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || chipLink.origin !== location.origin) return;
      if (!screens[chipLink.pathname]) return;
      event.preventDefault();
      remember(chipLink.pathname);
      playTap(660);
      navigateTo(chipLink.pathname, current.path === '/skills/' ? 'forward' : 'forward', chipLink.href);
    });
  });

  window.addEventListener('popstate', event => {
    const next = event.state?.phone;
    if (next) show(next, next.depth < current.depth ? 'backward' : 'forward', true);
    else if (location.pathname === '/') show({ path: '/skills/', depth: 0 }, '', false);
  });
  history.replaceState({ ...history.state, phone: current }, '');
  // The static screen may already hold focus or text typed while the scripts loaded.
  show(current, '', false, current.path === initialPath);
})();
