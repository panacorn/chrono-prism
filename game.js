// CHRONO PRISM — Full 3-Location Engine, 9 Exclusive Abilities, Pause & Controls Settings
(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // UI Elements
  const hud = document.getElementById('hud');
  const abilityBar = document.getElementById('abilityBar');
  const touchControls = document.getElementById('touchControls');
  const startOverlay = document.getElementById('startOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const levelsOverlay = document.getElementById('levelsOverlay');
  const settingsOverlay = document.getElementById('settingsOverlay');
  const victoryOverlay = document.getElementById('victoryOverlay');

  const locBadge = document.getElementById('locBadge');
  const levelBadge = document.getElementById('levelBadge');
  const levelNameEl = document.getElementById('levelName');
  const shardCounter = document.getElementById('shardCounter');
  const deathCounter = document.getElementById('deathCounter');
  const timerDisplay = document.getElementById('timerDisplay');
  const finalTimeEl = document.getElementById('finalTime');
  const finalDeathsEl = document.getElementById('finalDeaths');
  const storyBanner = document.getElementById('storyBanner');
  const storyBannerTitle = document.getElementById('storyBannerTitle');
  const storyBannerText = document.getElementById('storyBannerText');
  const pauseLevelInfo = document.getElementById('pauseLevelInfo');
  const touchAbilitiesEl = document.getElementById('touchAbilities');
  const cheatBar = document.getElementById('cheatBar');
  const btnCheatGod = document.getElementById('btnCheatGod');
  const btnCheatNoclip = document.getElementById('btnCheatNoclip');
  const btnCheatInf = document.getElementById('btnCheatInf');
  const btnBackToEditor = document.getElementById('btnBackToEditor');

  const ALL_ABILITIES = [
    { key: 'phase',  label: 'ФАЗА',    icon: '◈', colorClass: 'abil-cyan' },
    { key: 'anchor', label: 'ЯКОРЬ',   icon: '⚓', colorClass: 'abil-gold' },
    { key: 'grav',   label: 'ГРАВ',    icon: '⇅', colorClass: 'abil-violet' },
    { key: 'dash',   label: 'РЫВОК',   icon: '⚡', colorClass: 'abil-emerald' },
    { key: 'stasis', label: 'СТАЗИС',  icon: '❄', colorClass: 'abil-amber' },
    { key: 'swap',   label: 'СВАП',    icon: '⇄', colorClass: 'abil-teal' },
    { key: 'aero',   label: 'СТУПЕНЬ', icon: '▬', colorClass: 'abil-sky' },
    { key: 'hook',   label: 'ГАРПУН',  icon: '⌖', colorClass: 'abil-gold' },
    { key: 'shield', label: 'ЩИТ',     icon: '⛨', colorClass: 'abil-rose' }
  ];
  window.ALL_ABILITIES = ALL_ABILITIES;

  // Buttons & Settings controls
  const btnPlay = document.getElementById('btnPlay');
  const btnContinue = document.getElementById('btnContinue');
  const btnStartLevels = document.getElementById('btnStartLevels');
  const btnStartSettings = document.getElementById('btnStartSettings');

  const btnRestart = document.getElementById('btnRestart');
  const btnSettingsHud = document.getElementById('btnSettingsHud');
  const btnPause = document.getElementById('btnPause');
  const btnMute = document.getElementById('btnMute');

  const btnResume = document.getElementById('btnResume');
  const btnPauseRestart = document.getElementById('btnPauseRestart');
  const btnPauseLevels = document.getElementById('btnPauseLevels');
  const btnPauseSettings = document.getElementById('btnPauseSettings');
  const btnPauseMenu = document.getElementById('btnPauseMenu');

  const locTabsEl = document.getElementById('locTabs');
  const locAbilSummary = document.getElementById('locAbilitySummary');
  const levelsGrid = document.getElementById('levelsGrid');
  const btnCloseLevels = document.getElementById('btnCloseLevels');
  const btnUnlockAll = document.getElementById('btnUnlockAll');
  const btnResetProgress = document.getElementById('btnResetProgress');

  const bindingsListEl = document.getElementById('bindingsList');
  const selTouchMode = document.getElementById('selTouchMode');
  const rngTouchScale = document.getElementById('rngTouchScale');
  const lblTouchScale = document.getElementById('lblTouchScale');
  const rngVolume = document.getElementById('rngVolume');
  const lblVolume = document.getElementById('lblVolume');
  const btnResetBindings = document.getElementById('btnResetBindings');
  const btnCloseSettings = document.getElementById('btnCloseSettings');

  const btnPlayAgain = document.getElementById('btnPlayAgain');
  const btnVictoryLevels = document.getElementById('btnVictoryLevels');

  // Physics Constants
  const LOGICAL_W = 960;
  const LOGICAL_H = 540;
  const GRAVITY = 1500;
  const MAX_FALL = 780;
  const MOVE_SPEED = 290;
  const JUMP_VEL = 570;
  const COYOTE_TIME = 0.11;
  const JUMP_BUFFER = 0.12;
  const ANCHOR_MAX_TIME = 12.0;
  const DASH_SPEED = 680;
  const DASH_DURATION = 0.21;
  const DASH_COOLDOWN = 0.8;
  const STASIS_DURATION = 3.5;
  const STASIS_COOLDOWN = 1.0;
  const AERO_DURATION = 4.0;
  const AERO_MAX = 3;
  const HOOK_RANGE = 460;
  const HOOK_SPEED = 700;
  const SHIELD_DURATION = 2.2;
  const SHIELD_COOLDOWN = 1.5;

  // Bindings & Settings
  const DEFAULT_BINDINGS = {
    left:     ['ArrowLeft', 'KeyA'],
    right:    ['ArrowRight', 'KeyD'],
    jump:     ['Space', 'KeyW', 'ArrowUp'],
    ability1: ['KeyE', 'ShiftLeft'],
    ability2: ['KeyQ'],
    ability3: ['KeyG', 'KeyF'],
    restart:  ['KeyR'],
    pause:    ['Escape', 'KeyP']
  };

  const ACTION_LABELS = {
    left:     'Движение влево',
    right:    'Движение вправо',
    jump:     'Прыжок',
    ability1: 'Способность 1 (Фаза / Рывок / Ступень)',
    ability2: 'Способность 2 (Якорь / Стазис / Гарпун)',
    ability3: 'Способность 3 (Грав / Свап / Щит)',
    restart:  'Рестарт уровня',
    pause:    'Пауза / Меню'
  };

  let bindings = loadBindings();
  let touchMode = localStorage.getItem('cp_touch_mode') || 'auto'; // 'auto' | 'on' | 'off'
  let touchScale = parseInt(localStorage.getItem('cp_touch_scale') || '100', 10);
  let listeningAction = null;
  let settingsReturnTo = 'start'; // 'start' | 'pause' | 'playing'
  let levelsReturnTo = 'start';   // 'start' | 'pause' | 'victory'
  let selectedLocTab = 1;

  function loadBindings() {
    try {
      const raw = JSON.parse(localStorage.getItem('cp_bindings') || 'null');
      if (raw && typeof raw === 'object') {
        const merged = {};
        for (const k of Object.keys(DEFAULT_BINDINGS)) {
          merged[k] = Array.isArray(raw[k]) && raw[k].length ? raw[k] : [...DEFAULT_BINDINGS[k]];
        }
        return merged;
      }
    } catch {}
    return structuredClone(DEFAULT_BINDINGS);
  }

  function saveBindings() {
    localStorage.setItem('cp_bindings', JSON.stringify(bindings));
  }

  function formatKeyCode(code) {
    return code
      .replace(/^Key/, '')
      .replace(/^Arrow/, 'Стрелка ')
      .replace('ShiftLeft', 'L-Shift')
      .replace('ShiftRight', 'R-Shift')
      .replace('Space', 'Space')
      .replace('Escape', 'Esc');
  }

  function matchesAction(code, action) {
    return bindings[action] && bindings[action].includes(code);
  }

  // Progress & State
  let unlockedLevel = Math.max(1, parseInt(localStorage.getItem('cp_unlocked') || '1', 10));
  let bestTimes = {};
  try {
    bestTimes = JSON.parse(localStorage.getItem('cp_best') || '{}');
  } catch {
    bestTimes = {};
  }

  let currentLevelIdx = 0;
  let customLevelData = null;
  let isCustomMode = false;
  let fromEditorTest = false;
  let cheats = { godMode: false, noclip: false, infCooldowns: false };
  let level = null;
  let locMeta = null;
  let gameState = 'menu'; // 'menu' | 'playing' | 'paused' | 'victory' | 'editor'
  let totalRunTime = 0;
  let totalDeaths = 0;
  let levelTime = 0;
  let pulseClock = 0;
  let animClock = 0;
  let storyTimer = 0;
  let lastStoryLoc = 0;
  let activeCheckpoint = null; // { x, y }
  let trail = []; // [{ x, y, w, h, life, color }]

  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window);
  const keys = { left: false, right: false, up: false, down: false };
  const touchState = { left: false, right: false };
  let jumpBufferTimer = 0;

  // World & Ability States
  let player = null;
  let shards = [];
  let movingPlats = [];
  let brokenWalls = new Set();
  let openGates = new Set();
  let latchedGates = new Set();
  let particles = [];
  let screenShake = 0;
  let camera = { x: 0, y: 0 };

  // Loc 1 state
  let phase = 'cyan';
  let gravDir = 1;
  let gravReady = true;
  let anchor = null;

  // Loc 2 state
  let dashTimer = 0;
  let dashCd = 0;
  let stasisTimer = 0;
  let stasisCd = 0;
  let swapCube = null; // { x, y, w, h, vx, vy, state: 'world'|'swapped' }

  // Loc 3 state
  let aeroPlats = []; // [{ x, y, w, h, timer, isAero: true }]
  let aeroCharges = AERO_MAX;
  let hookState = null; // { tx, ty, gp }
  let lastHookGp = null;
  let lastHookTimer = 0;
  let shieldTimer = 0;
  let shieldCd = 0;
  let reflectedRays = []; // visual beams
  let boostTimer = 0;
  let boostDir = 1;
  let teleportCd = 0;
  let crumbleState = new Map(); // plat -> { phase: 'shaking'|'broken', timer }

  const stars = Array.from({ length: 75 }, () => ({
    x: Math.random() * 2400,
    y: Math.random() * 900,
    r: 0.8 + Math.random() * 1.8,
    a: 0.2 + Math.random() * 0.5
  }));

  // Resize & DPR handling
  let viewScale = 1;
  let viewOffsetX = 0;
  let viewOffsetY = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    viewScale = Math.min(w / LOGICAL_W, h / LOGICAL_H);
    viewOffsetX = (w - LOGICAL_W * viewScale) * 0.5;
    viewOffsetY = (h - LOGICAL_H * viewScale) * 0.5;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function applyTouchSettings() {
    document.documentElement.style.setProperty('--touch-scale', String(touchScale / 100));
    const shouldShow = touchMode === 'on' || (touchMode === 'auto' && isTouchDevice);
    if (gameState === 'playing') {
      touchControls.classList.toggle('hidden', !shouldShow);
    } else {
      touchControls.classList.add('hidden');
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function saveProgress() {
    localStorage.setItem('cp_unlocked', String(unlockedLevel));
    localStorage.setItem('cp_best', JSON.stringify(bestTimes));
  }

  function spawnParticles(x, y, color, count = 14, speed = 180) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.8) * speed;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        r: 2 + Math.random() * 3,
        color
      });
    }
  }

  function loadLevel(idx, resetTotal = false, keepCheckpoint = false, customObj = null) {
    if (customObj) {
      customLevelData = customObj;
      isCustomMode = true;
      level = customObj;
      locMeta = window.LOCATIONS[0];
    } else {
      isCustomMode = false;
      customLevelData = null;
      currentLevelIdx = idx;
      level = window.GAME_LEVELS[idx];
      locMeta = window.LOCATIONS.find((l) => l.id === level.location);
    }
    if (resetTotal) {
      totalRunTime = 0;
      totalDeaths = 0;
      lastStoryLoc = 0;
    }
    if (!keepCheckpoint) {
      levelTime = 0;
      pulseClock = 0;
      activeCheckpoint = null;
      brokenWalls = new Set();
      latchedGates = new Set();
      shards = (level.shards || []).map((s) => ({ x: s.x, y: s.y, collected: false, bob: Math.random() * 6 }));
    }

    const sp = (keepCheckpoint && activeCheckpoint) ? activeCheckpoint : level.spawn;
    player = {
      x: sp.x,
      y: sp.y,
      w: 26,
      h: 34,
      vx: 0,
      vy: 0,
      onGround: false,
      coyote: 0,
      facing: 1,
      dead: false,
      deathTimer: 0,
      standingOn: null,
      sx: 1,
      sy: 1,
      wasOnGround: false
    };

    // Reset all ability states cleanly
    phase = 'cyan';
    gravDir = 1;
    gravReady = true;
    anchor = null;

    dashTimer = 0;
    dashCd = 0;
    stasisTimer = 0;
    stasisCd = 0;
    swapCube = null;

    aeroPlats = [];
    aeroCharges = AERO_MAX;
    hookState = null;
    lastHookGp = null;
    lastHookTimer = 0;
    shieldTimer = 0;
    shieldCd = 0;
    reflectedRays = [];
    boostTimer = 0;
    teleportCd = 0;
    crumbleState = new Map();

    openGates = new Set();
    particles = [];
    trail = [];
    jumpBufferTimer = 0;

    movingPlats = (level.movingPlatforms || []).map((m) => ({
      ...m, startX: m.x, startY: m.y, t: 0, vx: 0, vy: 0, moveX: 0, moveY: 0
    }));

    camera.x = Math.max(0, Math.min(level.width - LOGICAL_W, player.x - LOGICAL_W * 0.4));
    camera.y = Math.max(0, Math.min(level.height - LOGICAL_H, player.y - LOGICAL_H * 0.5));

    // Show Story Chapter Banner once per location entry (campaign only)
    if (!isCustomMode && !keepCheckpoint && lastStoryLoc !== level.location && locMeta) {
      lastStoryLoc = level.location;
      storyBannerTitle.textContent = `СЕКТОР ${locMeta.id} · ${locMeta.name}`;
      storyBannerText.textContent = locMeta.story || locMeta.subtitle;
      storyBanner.style.borderColor = locMeta.palette.accent;
      storyBannerTitle.style.color = locMeta.palette.accent;
      storyBanner.classList.remove('hidden');
      storyTimer = 15.0;
    }

    if (cheatBar) cheatBar.classList.toggle('hidden', !isCustomMode);
    updateCheatButtons();
    applyTouchSettings();
    updateHUD();
  }

  function getActiveAbilities() {
    if (!level) return [];
    if (isCustomMode) {
      const list = Array.isArray(level.customAbilities) ? level.customAbilities : [];
      return list.map((k) => ALL_ABILITIES.find((a) => a.key === k)).filter(Boolean);
    }
    return locMeta.abilities.map((ab, i) => ({
      ...ab,
      unlocked: level.unlockedAbilities[i]
    }));
  }

  function updateCheatButtons() {
    if (!btnCheatGod) return;
    btnCheatGod.classList.toggle('active', cheats.godMode);
    btnCheatGod.textContent = `GOD: ${cheats.godMode ? 'ВКЛ' : 'ВЫКЛ'}`;
    btnCheatNoclip.classList.toggle('active', cheats.noclip);
    btnCheatNoclip.textContent = `NOCLIP: ${cheats.noclip ? 'ВКЛ' : 'ВЫКЛ'}`;
    btnCheatInf.classList.toggle('active', cheats.infCooldowns);
    btnCheatInf.textContent = `∞ КД: ${cheats.infCooldowns ? 'ВКЛ' : 'ВЫКЛ'}`;
    if (btnBackToEditor) btnBackToEditor.classList.toggle('hidden', !fromEditorTest);
  }

  let renderedAbilitySig = '';

  function formatAbilityStatus(ab) {
    if (ab.unlocked === false) return { text: `${ab.label}: ЗАКРЫТО`, cls: 'ability-pill ability-locked' };
    let cls = `ability-pill ${ab.colorClass}`;
    let text = ab.label;
    switch (ab.key) {
      case 'phase':
        cls = `ability-pill ${phase === 'cyan' ? 'abil-cyan' : 'abil-magenta'}`;
        text = `ФАЗА: ${phase === 'cyan' ? 'ЦИАН' : 'МАДЖЕНТА'}`;
        break;
      case 'anchor':
        text = anchor ? `ВОЗВРАТ (${anchor.timer.toFixed(1)}с)` : 'ЯКОРЬ: ГОТОВ';
        if (anchor) cls += ' ability-active';
        break;
      case 'grav':
        text = `ГРАВ: ${gravDir === 1 ? '↓' : '↑'}`;
        break;
      case 'dash':
        text = dashTimer > 0 ? 'РЫВОК!' : dashCd > 0 ? `РЫВОК (${dashCd.toFixed(1)}с)` : 'РЫВОК: ГОТОВ';
        if (dashTimer > 0) cls += ' ability-active';
        break;
      case 'stasis':
        text = stasisTimer > 0 ? `СТАЗИС (${stasisTimer.toFixed(1)}с)` : stasisCd > 0 ? `КД (${stasisCd.toFixed(1)}с)` : 'СТАЗИС: ГОТОВ';
        if (stasisTimer > 0) cls += ' ability-active';
        break;
      case 'swap':
        text = !swapCube ? 'КУБ: ГОТОВ' : swapCube.state === 'world' ? 'КУБ: ОБМЕН!' : 'КУБ: ВЕРНУТЬ';
        if (swapCube) cls += ' ability-active';
        break;
      case 'aero':
        text = isInsideNoAero() ? 'ЗАБЛОКИРОВАНО!' : `СТУПЕНЬ (${aeroCharges}/${AERO_MAX})`;
        if (isInsideNoAero()) cls = 'ability-pill ability-locked';
        break;
      case 'hook': {
        const near = findNearestGrapple();
        text = hookState ? 'ПРИТЯЖЕНИЕ!' : near ? 'ГАРПУН: ЦЕЛЬ!' : 'ГАРПУН: НЕТ ЦЕЛИ';
        if (hookState || near) cls += ' ability-active';
        break;
      }
      case 'shield':
        text = shieldTimer > 0 ? `ЩИТ (${shieldTimer.toFixed(1)}с)` : shieldCd > 0 ? `КД (${shieldCd.toFixed(1)}с)` : 'ЩИТ: ГОТОВ';
        if (shieldTimer > 0) cls += ' ability-active';
        break;
    }
    return { text, cls };
  }

  function rebuildDynamicAbilityUI(activeList) {
    const keyActions = ['ability1', 'ability2', 'ability3'];
    abilityBar.innerHTML = '';
    touchAbilitiesEl.innerHTML = '';

    activeList.forEach((ab, i) => {
      const customCode = isCustomMode && level.customKeyMap && level.customKeyMap[ab.key];
      const keyTxt = customCode
        ? formatKeyCode(customCode)
        : (i < 3 && activeList.length <= 3 ? formatKeyCode(bindings[keyActions[i]][0]) : String(i + 1));

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `ability-pill ${ab.colorClass}`;
      pill.style.pointerEvents = 'auto';
      pill.style.cursor = 'pointer';
      pill.dataset.abilSlot = String(i);
      pill.innerHTML = `<span class="key-cap">${keyTxt}</span><span class="ability-label">${ab.label}</span>`;
      pill.addEventListener('click', () => triggerAbility(i));
      abilityBar.appendChild(pill);

      const tBtn = document.createElement('button');
      tBtn.className = `t-btn t-abil ${ab.colorClass}`;
      tBtn.dataset.action = `abil_${i}`;
      tBtn.dataset.abilSlot = String(i);
      tBtn.style.opacity = ab.unlocked === false ? '0.28' : '1';
      tBtn.innerHTML = `<span class="t-icon">${ab.icon}</span><span class="t-sub">${ab.label}</span>`;
      touchAbilitiesEl.appendChild(tBtn);
    });
  }

  function updateHUD() {
    if (!level || !locMeta) return;
    if (isCustomMode) {
      locBadge.textContent = fromEditorTest ? 'ТЕСТ' : 'КАСТОМ';
      locBadge.style.color = '#a78bfa';
      levelBadge.textContent = level.shareId ? `ID: ${level.shareId.slice(0, 8)}` : 'РЕДАКТОР';
      levelNameEl.textContent = level.name || 'Свой уровень';
    } else {
      locBadge.textContent = `ЛОК ${locMeta.id}/3`;
      locBadge.style.color = locMeta.palette.accent;
      levelBadge.textContent = `УР ${level.id}/${window.GAME_LEVELS.length}`;
      levelNameEl.textContent = level.name;
    }

    const got = shards.filter((s) => s.collected).length;
    shardCounter.textContent = `◆ ${got}/${shards.length}`;
    if (deathCounter) deathCounter.textContent = `✕ ${totalDeaths}`;
    timerDisplay.textContent = formatTime(totalRunTime);

    const activeList = getActiveAbilities();
    const cMapSig = isCustomMode && level.customKeyMap ? JSON.stringify(level.customKeyMap) : '';
    const sig = activeList.map((a) => `${a.key}:${a.unlocked !== false}`).join(',') + '|' + bindings.ability1[0] + bindings.ability2[0] + bindings.ability3[0] + '|' + cMapSig;
    if (sig !== renderedAbilitySig) {
      renderedAbilitySig = sig;
      rebuildDynamicAbilityUI(activeList);
    }

    abilityBar.classList.toggle('hidden', gameState !== 'playing' || activeList.length === 0);

    const pills = abilityBar.querySelectorAll('.ability-pill');
    activeList.forEach((ab, i) => {
      if (!pills[i]) return;
      const st = formatAbilityStatus(ab);
      pills[i].className = st.cls;
      pills[i].querySelector('.ability-label').textContent = st.text;
    });
  }

  function isInsideNoAero() {
    if (!level || !level.noAeroZones || !player) return false;
    return level.noAeroZones.some((z) => rectsOverlap(player, z));
  }

  function findNearestGrapple() {
    if (!level || !level.grapplePoints || !player) return null;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    let best = null;
    let bestScore = Infinity;
    for (const gp of level.grapplePoints) {
      if (lastHookTimer > 0 && lastHookGp === gp) continue;
      const dx = gp.x - px;
      const dy = gp.y - py;
      const d = Math.hypot(dx, dy);
      if (d < HOOK_RANGE && d > 28) {
        // Favor grapple points in the direction the player is facing for smooth chaining!
        const dirPenalty = (dx * player.facing < -15) ? 260 : 0;
        const score = d + dirPenalty;
        if (score < bestScore) {
          bestScore = score;
          best = gp;
        }
      }
    }
    return best;
  }

  // Unified Ability Dispatcher (strictly isolated by location!)
  function triggerJump() {
    if (gameState !== 'playing' || player.dead) return;
    if (hookState) {
      // Launch off grapple hook
      hookState = null;
      player.vy = -JUMP_VEL * 0.9;
      window.soundEngine.jump();
      return;
    }
    jumpBufferTimer = JUMP_BUFFER;
  }

  function triggerAbility(slot) {
    if (gameState !== 'playing' || player.dead || !level) return;
    const activeList = getActiveAbilities();
    const ab = activeList[slot];
    if (!ab || ab.unlocked === false) return;
    triggerAbilityByKey(ab.key);
  }

  function triggerAbilityByKey(key) {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    if (key === 'phase') {
      phase = phase === 'cyan' ? 'magenta' : 'cyan';
      window.soundEngine.phase(phase === 'cyan');
      spawnParticles(px, py, phase === 'cyan' ? '#22d3ee' : '#f472b6', 16, 200);
    } else if (key === 'anchor') {
      if (!anchor) {
        anchor = { x: player.x, y: player.y, w: player.w, h: player.h, timer: ANCHOR_MAX_TIME };
        window.soundEngine.anchorDrop();
        spawnParticles(px, py, '#fbbf24', 18, 170);
      } else {
        spawnParticles(px, py, '#fbbf24', 16, 200);
        player.x = anchor.x;
        player.y = anchor.y;
        player.vx = 0;
        player.vy = 0;
        anchor = null;
        gravReady = true;
        window.soundEngine.anchorRecall();
        spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#fef08a', 20, 220);
      }
    } else if (key === 'grav') {
      if (!gravReady && !player.onGround && !(isCustomMode && cheats.infCooldowns)) return;
      gravDir *= -1;
      gravReady = false;
      player.onGround = false;
      player.vy = Math.max(-200, Math.min(200, player.vy * 0.25));
      window.soundEngine.gravFlip(gravDir === -1);
      spawnParticles(px, py, '#a78bfa', 16, 190);
    } else if (key === 'dash') {
      if (!(isCustomMode && cheats.infCooldowns) && (dashCd > 0 || dashTimer > 0)) return;
      dashTimer = DASH_DURATION;
      dashCd = (isCustomMode && cheats.infCooldowns) ? 0 : DASH_COOLDOWN;
      player.vy = 0;
      window.soundEngine.dash();
      spawnParticles(px, py, '#10b981', 18, 220);
    } else if (key === 'stasis') {
      if (!(isCustomMode && cheats.infCooldowns) && (stasisTimer > 0 || stasisCd > 0)) return;
      stasisTimer = STASIS_DURATION;
      window.soundEngine.stasis();
      spawnParticles(px, py, '#f59e0b', 22, 240);
    } else if (key === 'swap') {
      if (!swapCube) {
        swapCube = {
          x: player.x + player.facing * 18,
          y: player.y - 4,
          w: 28,
          h: 28,
          vx: player.facing * 320,
          vy: -560,
          state: 'world'
        };
        window.soundEngine.swap();
        spawnParticles(px, py, '#2dd4bf', 14, 160);
      } else if (swapCube.state === 'world') {
        const oldPx = player.x;
        const oldPy = player.y;
        player.x = swapCube.x;
        player.y = Math.max(34, swapCube.y - 6);
        player.vx = 0;
        player.vy = 0;
        swapCube.x = oldPx;
        swapCube.y = oldPy;
        swapCube.vx = 0;
        swapCube.vy = 0;
        swapCube.state = 'swapped';
        window.soundEngine.swap();
        spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#2dd4bf', 20, 220);
        spawnParticles(swapCube.x + 14, swapCube.y + 14, '#2dd4bf', 14, 150);
      } else {
        spawnParticles(swapCube.x + 14, swapCube.y + 14, '#2dd4bf', 14, 140);
        swapCube = null;
        window.soundEngine.anchorDrop();
      }
    } else if (key === 'aero') {
      if (isInsideNoAero()) {
        spawnParticles(px, player.y + player.h, '#ef4444', 10, 120);
        return;
      }
      if (!(isCustomMode && cheats.infCooldowns)) {
        if (aeroCharges <= 0) return;
        aeroCharges -= 1;
      }
      if (aeroPlats.length >= AERO_MAX) aeroPlats.shift();
      const plat = {
        x: player.x + player.w / 2 - 48,
        y: player.y + player.h,
        w: 96,
        h: 16,
        timer: AERO_DURATION,
        isAero: true
      };
      if (level.noAeroZones && level.noAeroZones.some((z) => rectsOverlap(plat, z))) {
        if (!(isCustomMode && cheats.infCooldowns)) aeroCharges += 1;
        spawnParticles(px, player.y + player.h, '#ef4444', 10, 120);
        return;
      }
      aeroPlats.push(plat);
      if (player.vy >= 0) {
        player.vy = 0;
        player.onGround = true;
        player.standingOn = plat;
        player.coyote = COYOTE_TIME;
      }
      window.soundEngine.aero();
      spawnParticles(plat.x + 48, plat.y + 8, '#38bdf8', 14, 150);
    } else if (key === 'hook') {
      if (hookState) {
        hookState = null;
        return;
      }
      const gp = findNearestGrapple();
      if (gp) {
        hookState = { tx: gp.x, ty: gp.y, gp };
        window.soundEngine.hook();
        spawnParticles(gp.x, gp.y, '#fbbf24', 14, 160);
      }
    } else if (key === 'shield') {
      if (!(isCustomMode && cheats.infCooldowns) && (shieldTimer > 0 || shieldCd > 0)) return;
      shieldTimer = SHIELD_DURATION;
      window.soundEngine.shield();
      spawnParticles(px, py, '#fb7185', 20, 200);
    }
    updateHUD();
  }

  function killPlayer() {
    if (isCustomMode && cheats.godMode) return;
    if (player.dead) return;
    player.dead = true;
    player.deathTimer = 0.45;
    totalDeaths += 1;
    hookState = null;
    screenShake = 0.22;
    window.soundEngine.death();
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ef4444', 26, 260);
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function isPlatformSolid(p) {
    if (p.type === 'solid') return true;
    if (p.type === 'fragile') return !brokenWalls.has(p);
    if (p.type === 'crumble') {
      const st = crumbleState.get(p);
      return !(st && st.phase === 'broken');
    }
    if (level.location === 1 || isCustomMode) return p.type === phase;
    return true;
  }

  function getActiveSolids(includeFragile = true) {
    const list = [];
    for (const p of level.platforms) {
      if (!includeFragile && p.type === 'fragile') continue;
      if (isPlatformSolid(p)) list.push(p);
    }
    for (const m of movingPlats) {
      if (isPlatformSolid(m)) list.push(m);
    }
    for (const g of level.gates || []) {
      if (!openGates.has(g.id) && !latchedGates.has(g.id)) list.push(g);
    }
    for (const ap of aeroPlats) {
      list.push(ap);
    }
    return list;
  }

  function isLaserActive(l) {
    if (l.phase === 'all') return true;
    if (l.phase === 'pulse') {
      const period = l.period || 2.0;
      const duty = l.duty || 0.6;
      return (pulseClock % period) < period * duty;
    }
    return l.phase === phase;
  }

  function updateSwapCube(dt, solids) {
    if (!swapCube) return;
    swapCube.vy = Math.min(MAX_FALL, swapCube.vy + GRAVITY * dt);
    swapCube.x += swapCube.vx * dt;
    for (const s of solids) {
      if (rectsOverlap(swapCube, s)) {
        if (swapCube.vx > 0) swapCube.x = s.x - swapCube.w;
        else if (swapCube.vx < 0) swapCube.x = s.x + s.w;
        swapCube.vx = 0;
      }
    }
    swapCube.y += swapCube.vy * dt;
    for (const s of solids) {
      if (rectsOverlap(swapCube, s)) {
        if (swapCube.vy > 0) {
          swapCube.y = s.y - swapCube.h;
          swapCube.vy = 0;
          swapCube.vx *= 0.6;
          if (Math.abs(swapCube.vx) < 12) swapCube.vx = 0;
        } else if (swapCube.vy < 0) {
          swapCube.y = s.y + s.h;
          swapCube.vy = 0;
        }
      }
    }
    // Check cube hazards/bounds -> recall cleanly
    if (swapCube.y > level.height + 40) {
      swapCube = null;
      return;
    }
    for (const h of level.hazards) {
      if (rectsOverlap(swapCube, h)) {
        spawnParticles(swapCube.x + 14, swapCube.y + 14, '#2dd4bf', 12, 130);
        swapCube = null;
        return;
      }
    }
  }

  function update(dt) {
    if (gameState === 'editor' && level) {
      animClock += dt;
      let ex = 0, ey = 0;
      if (keys.left) ex -= 1;
      if (keys.right) ex += 1;
      if (keys.up) ey -= 1;
      if (keys.down) ey += 1;
      camera.x = Math.max(-120, Math.min(level.width - LOGICAL_W + 120, camera.x + ex * 460 * dt));
      camera.y = Math.max(-120, Math.min(level.height - LOGICAL_H + 120, camera.y + ey * 460 * dt));
      return;
    }
    if (gameState !== 'playing' || !level) return;

    if (isCustomMode && cheats.infCooldowns) {
      dashCd = 0;
      stasisCd = 0;
      shieldCd = 0;
      aeroCharges = AERO_MAX;
      gravReady = true;
    }

    totalRunTime += dt;
    levelTime += dt;
    animClock += dt;
    if (storyTimer > 0) {
      storyTimer = Math.max(0, storyTimer - dt);
      if (storyTimer === 0) storyBanner.classList.add('hidden');
    }
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);

    // Update motion trail
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }

    // Cooldowns & timers
    if (dashCd > 0) dashCd = Math.max(0, dashCd - dt);
    if (stasisTimer > 0) {
      stasisTimer = Math.max(0, stasisTimer - dt);
      if (stasisTimer === 0) stasisCd = STASIS_COOLDOWN;
    } else if (stasisCd > 0) {
      stasisCd = Math.max(0, stasisCd - dt);
    }

    if (shieldTimer > 0) {
      shieldTimer = Math.max(0, shieldTimer - dt);
      if (shieldTimer === 0) shieldCd = SHIELD_COOLDOWN;
    } else if (shieldCd > 0) {
      shieldCd = Math.max(0, shieldCd - dt);
    }

    if (lastHookTimer > 0) {
      lastHookTimer = Math.max(0, lastHookTimer - dt);
      if (lastHookTimer === 0) lastHookGp = null;
    }
    if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
    if (teleportCd > 0) teleportCd = Math.max(0, teleportCd - dt);

    // Update crumble platforms (shake -> break -> respawn)
    for (const [plat, st] of crumbleState.entries()) {
      st.timer -= dt;
      if (st.phase === 'shaking' && st.timer <= 0) {
        st.phase = 'broken';
        st.timer = 2.5;
        window.soundEngine.crumble();
        spawnParticles(plat.x + plat.w / 2, plat.y + plat.h / 2, '#f59e0b', 14, 150);
      } else if (st.phase === 'broken' && st.timer <= 0) {
        crumbleState.delete(plat);
      }
    }

    if (stasisTimer <= 0) {
      pulseClock += dt;
    }

    // Update Aero Platforms
    for (let i = aeroPlats.length - 1; i >= 0; i--) {
      aeroPlats[i].timer -= dt;
      if (aeroPlats[i].timer <= 0) aeroPlats.splice(i, 1);
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Update moving platforms (frozen during Stasis!) with exact frame delta carry
    if (stasisTimer <= 0) {
      for (const m of movingPlats) {
        const prevX = m.x;
        const prevY = m.y;
        const dist = Math.hypot(m.dx, m.dy) || 1;
        m.t += (m.speed / dist) * dt;
        const wave = (1 - Math.cos(m.t * Math.PI)) * 0.5;
        m.x = m.startX + m.dx * wave;
        m.y = m.startY + m.dy * wave;
        m.moveX = m.x - prevX;
        m.moveY = m.y - prevY;
        m.vx = m.moveX / Math.max(dt, 0.0001);
        m.vy = m.moveY / Math.max(dt, 0.0001);
      }
    } else {
      for (const m of movingPlats) { m.moveX = 0; m.moveY = 0; m.vx = 0; m.vy = 0; }
    }

    if (player.dead) {
      player.deathTimer -= dt;
      if (player.deathTimer <= 0) loadLevel(currentLevelIdx, false, Boolean(activeCheckpoint), customLevelData);
      return;
    }

    if (anchor) {
      anchor.timer -= dt;
      if (anchor.timer <= 0) {
        spawnParticles(anchor.x + anchor.w / 2, anchor.y + anchor.h / 2, '#fbbf24', 10, 120);
        anchor = null;
      }
    }

    // Movement / Dash / Grapple
    const moveLeft = keys.left || touchState.left;
    const moveRight = keys.right || touchState.right;
    let dir = 0;
    if (moveLeft) dir -= 1;
    if (moveRight) dir += 1;
    if (dir !== 0 && dashTimer <= 0) player.facing = dir;

    if (hookState) {
      const px = player.x + player.w / 2;
      const py = player.y + player.h / 2;
      const dx = hookState.tx - px;
      const dy = hookState.ty - py;
      const dist = Math.hypot(dx, dy);
      if (dist < 28) {
        lastHookGp = hookState.gp;
        lastHookTimer = 0.75;
        hookState = null;
        // Momentum release + recharge 1 Aero-Step on successful grapple!
        player.vx = player.facing * 260;
        player.vy = -260;
        aeroCharges = Math.min(AERO_MAX, Math.max(aeroCharges, 2));
      } else {
        player.vx = (dx / dist) * HOOK_SPEED;
        player.vy = (dy / dist) * HOOK_SPEED;
      }
    } else if (dashTimer > 0) {
      dashTimer = Math.max(0, dashTimer - dt);
      player.vx = player.facing * DASH_SPEED;
      player.vy = 0;
    } else if (boostTimer > 0) {
      player.vx = boostDir * 620;
      player.vy += GRAVITY * gravDir * dt;
      if (gravDir === 1 && player.vy > MAX_FALL) player.vy = MAX_FALL;
      if (gravDir === -1 && player.vy < -MAX_FALL) player.vy = -MAX_FALL;
    } else {
      player.vx = dir * MOVE_SPEED;
      player.vy += GRAVITY * gravDir * dt;
      if (gravDir === 1 && player.vy > MAX_FALL) player.vy = MAX_FALL;
      if (gravDir === -1 && player.vy < -MAX_FALL) player.vy = -MAX_FALL;
    }

    if (player.onGround) {
      player.coyote = COYOTE_TIME;
      gravReady = true;
    } else {
      player.coyote = Math.max(0, player.coyote - dt);
    }

    if (jumpBufferTimer > 0) {
      jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);
      if (player.coyote > 0) {
        player.vy = -JUMP_VEL * gravDir;
        player.onGround = false;
        player.coyote = 0;
        player.sx = 0.78;
        player.sy = 1.24;
        jumpBufferTimer = 0;
        window.soundEngine.jump();
        spawnParticles(player.x + player.w / 2, gravDir === 1 ? player.y + player.h : player.y, '#94a3b8', 6, 90);
      }
    }

    // Motion trail during high-speed abilities
    if (dashTimer > 0 || hookState || Math.abs(player.vy) > 520) {
      trail.push({
        x: player.x, y: player.y, w: player.w, h: player.h,
        life: 0.22,
        color: dashTimer > 0 ? '#10b981' : hookState ? '#fbbf24' : (locMeta ? locMeta.palette.accent : '#22d3ee')
      });
    }

    const solids = getActiveSolids(true);

    if (isCustomMode && cheats.noclip) {
      // Noclip free flight through walls, ignoring gravity and hazards
      let ny = 0;
      if (keys.up) ny -= 1;
      if (keys.down) ny += 1;
      player.vx = dir * 420;
      player.vy = ny * 420;
      player.x = Math.max(0, Math.min(level.width - player.w, player.x + player.vx * dt));
      player.y = Math.max(0, Math.min(level.height - player.h, player.y + player.vy * dt));
      player.onGround = false;
      player.standingOn = null;
    } else {
      // Carry player riding a moving platform BEFORE player movement (with wall collision!)
    if (player.standingOn && player.standingOn.moveX !== undefined && isPlatformSolid(player.standingOn)) {
      const mp = player.standingOn;
      if (mp.moveX !== 0) {
        player.x += mp.moveX;
        for (const s of solids) {
          if (s === mp) continue;
          if (rectsOverlap(player, s)) {
            if (mp.moveX > 0) player.x = s.x - player.w;
            else player.x = s.x + s.w;
          }
        }
      }
      if (mp.moveY !== 0) {
        player.y += mp.moveY;
        for (const s of solids) {
          if (s === mp) continue;
          if (rectsOverlap(player, s)) {
            if (mp.moveY > 0) player.y = s.y - player.h;
            else player.y = s.y + s.h;
          }
        }
      }
    }

    // Carry swapCube if resting on a moving platform
    if (swapCube && swapCube.vy === 0) {
      for (const mp of movingPlats) {
        if (!isPlatformSolid(mp)) continue;
        const feetMatch = Math.abs((swapCube.y + swapCube.h) - (mp.y - mp.moveY)) <= 4;
        const xOverlap = swapCube.x < mp.x - mp.moveX + mp.w && swapCube.x + swapCube.w > mp.x - mp.moveX;
        if (feetMatch && xOverlap) {
          swapCube.x += mp.moveX;
          swapCube.y += mp.moveY;
          break;
        }
      }
    }

    // Move X & break fragile walls if dashing!
    player.x += player.vx * dt;
    for (const s of solids) {
      if (rectsOverlap(player, s)) {
        if (s.type === 'fragile' && dashTimer > 0) {
          brokenWalls.add(s);
          screenShake = 0.14;
          window.soundEngine.breakWall();
          spawnParticles(s.x + s.w / 2, player.y + player.h / 2, '#10b981', 20, 220);
          continue;
        }
        // If a vertical moving platform just grazed the player's feet, let Y-pass seat them on top instead of ejecting sideways!
        if (s.moveY !== undefined && s.moveY < 0 && gravDir === 1 && (player.y + player.h - s.y) <= 18) {
          continue;
        }
        if (player.vx > 0) player.x = s.x - player.w;
        else if (player.vx < 0) player.x = s.x + s.w;
        if (hookState) hookState = null;
      }
    }

    // Move Y
    player.y += player.vy * dt;
    player.onGround = false;
    player.standingOn = null;

    for (const s of solids) {
      if (s.type === 'fragile' && brokenWalls.has(s)) continue;
      if (rectsOverlap(player, s)) {
        if (player.vy * gravDir >= 0) {
          if (gravDir === 1) player.y = s.y - player.h;
          else player.y = s.y + s.h;
          player.vy = 0;
          player.onGround = true;
          player.standingOn = s;
          if (!s.isAero) aeroCharges = AERO_MAX;
          if (s.type === 'crumble' && !crumbleState.has(s)) {
            crumbleState.set(s, { phase: 'shaking', timer: 0.48 });
          }
        } else if (player.vy * gravDir < 0) {
          if (gravDir === 1) player.y = s.y + s.h;
          else player.y = s.y - player.h;
          player.vy = 0;
        }
      }
    }

    // Also resolve if an upward-moving platform still overlaps the player's bottom
    for (const mp of movingPlats) {
      if (!isPlatformSolid(mp)) continue;
      if (rectsOverlap(player, mp)) {
        if (gravDir === 1 && (player.y + player.h - mp.y) <= 24) {
          player.y = mp.y - player.h;
          player.vy = 0;
          player.onGround = true;
          player.standingOn = mp;
          aeroCharges = AERO_MAX;
        }
      }
    }

    // Update Swap Cube
    updateSwapCube(dt, getActiveSolids(true));

    // Cube Reset Fields (prevent softlocks after gates)
    if (swapCube && level.cubeResets) {
      for (const cr of level.cubeResets) {
        if (rectsOverlap(player, cr)) {
          spawnParticles(swapCube.x + 14, swapCube.y + 14, '#2dd4bf', 12, 140);
          swapCube = null;
          break;
        }
      }
    }
    } // end !(noclip physics)

    if (player.y > level.height + 60 || player.y < -80) {
      if (isCustomMode && cheats.godMode) {
        player.y = Math.max(40, Math.min(level.height - 80, player.y));
        player.vy = 0;
      } else {
        killPlayer();
        return;
      }
    }

    // Pressure Plates (Player OR Anchor OR Swap Cube)
    const prevGates = openGates.size;
    openGates.clear();
    for (const pl of level.plates || []) {
      const held = rectsOverlap(player, pl)
        || (anchor && rectsOverlap(anchor, pl))
        || (swapCube && rectsOverlap(swapCube, pl));
      if (held) openGates.add(pl.gateId);
    }
    if (openGates.size > prevGates) window.soundEngine.plate();

    if (!(isCustomMode && cheats.noclip)) {
      // Hazards
      for (const h of level.hazards || []) {
        const hb = { x: h.x + 4, y: h.y + 4, w: h.w - 8, h: h.h - 8 };
        if (rectsOverlap(player, hb)) {
          killPlayer();
          return;
        }
      }

      // Lasers & Prism Shield Reflection
      reflectedRays = [];
      for (const l of level.lasers || []) {
        if (isLaserActive(l) && rectsOverlap(player, l)) {
          if (dashTimer > 0 || shieldTimer > 0 || (isCustomMode && cheats.godMode)) {
            if (shieldTimer > 0 && level.receptors) {
              const px = player.x + player.w / 2;
              const py = player.y + player.h / 2;
              for (const rec of level.receptors) {
                const rx = rec.x + rec.w / 2;
                const ry = rec.y + rec.h / 2;
                if (Math.hypot(rx - px, ry - py) <= 170) {
                  reflectedRays.push({ x1: px, y1: py, x2: rx, y2: ry });
                  if (!latchedGates.has(rec.gateId)) {
                    latchedGates.add(rec.gateId);
                    window.soundEngine.receptor();
                    spawnParticles(rx, ry, '#fbbf24', 22, 200);
                  }
                }
              }
            }
          } else {
            killPlayer();
            return;
          }
        }
      }
    } // end !(noclip hazards/lasers)

    // Squash & stretch recovery + landing pop
    if (player.onGround && !player.wasOnGround) {
      player.sx = 1.24;
      player.sy = 0.78;
    }
    player.wasOnGround = player.onGround;
    player.sx += (1 - player.sx) * Math.min(1, dt * 14);
    player.sy += (1 - player.sy) * Math.min(1, dt * 14);

    // Fun Sandbox Objects: Bounce Pads, Speed Boosts, Teleporters
    for (const b of level.bounces || []) {
      if (rectsOverlap(player, b)) {
        const d = b.dir || 'up';
        if (d === 'up') player.vy = -880;
        else if (d === 'down') player.vy = 760;
        else if (d === 'left') { player.vx = -720; player.vy = -340; boostTimer = 0.25; boostDir = -1; }
        else if (d === 'right') { player.vx = 720; player.vy = -340; boostTimer = 0.25; boostDir = 1; }
        player.onGround = false;
        player.sx = 0.72;
        player.sy = 1.32;
        aeroCharges = AERO_MAX;
        gravReady = true;
        window.soundEngine.bounce();
        spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#84cc16', 14, 180);
      }
    }
    for (const sp of level.boosts || []) {
      if (rectsOverlap(player, sp)) {
        boostDir = sp.dir === 'left' ? -1 : 1;
        boostTimer = 0.45;
        player.facing = boostDir;
        window.soundEngine.boost();
        spawnParticles(sp.x + sp.w / 2, sp.y + sp.h / 2, '#38bdf8', 10, 160);
      }
    }
    if (teleportCd <= 0 && level.teleporters && level.teleporters.length >= 2) {
      for (const tp of level.teleporters) {
        const tBox = { x: tp.x - 16, y: tp.y - 22, w: 32, h: 44 };
        if (rectsOverlap(player, tBox)) {
          const partner = level.teleporters.find((other) => other !== tp && other.pairId === tp.pairId)
            || level.teleporters.find((other) => other !== tp);
          if (partner) {
            spawnParticles(tp.x, tp.y, '#c084fc', 16, 180);
            player.x = partner.x - player.w / 2;
            player.y = partner.y - player.h / 2;
            player.vy *= 0.4;
            teleportCd = 0.55;
            window.soundEngine.teleport();
            spawnParticles(partner.x, partner.y, '#22d3ee', 18, 200);
            break;
          }
        }
      }
    }

    // Checkpoints activation
    for (const cp of level.checkpoints || []) {
      const cpBox = { x: cp.x - 16, y: cp.y - 16, w: 58, h: 66 };
      const isSame = activeCheckpoint && activeCheckpoint.x === cp.x && activeCheckpoint.y === cp.y;
      if (!isSame && rectsOverlap(player, cpBox)) {
        activeCheckpoint = { x: cp.x, y: cp.y };
        window.soundEngine.checkpoint();
        spawnParticles(cp.x + 13, cp.y + 10, '#4ade80', 22, 190);
      }
    }

    // Shards
    for (const sh of shards) {
      if (sh.collected) continue;
      sh.bob += dt * 4;
      if (rectsOverlap(player, { x: sh.x - 12, y: sh.y - 12, w: 24, h: 24 })) {
        sh.collected = true;
        window.soundEngine.shard();
        spawnParticles(sh.x, sh.y, '#fbbf24', 18, 200);
      }
    }

    // Portal
    const allCollected = shards.every((s) => s.collected);
    const portalBox = { x: level.portal.x - 22, y: level.portal.y - 32, w: 44, h: 64 };
    if (allCollected && rectsOverlap(player, portalBox)) {
      window.soundEngine.win();
      if (isCustomMode) {
        if (fromEditorTest && window.CHRONO_EDITOR) {
          window.CHRONO_EDITOR.onTestCleared(totalRunTime, totalDeaths);
        } else {
          gameState = 'victory';
          applyTouchSettings();
          finalTimeEl.textContent = formatTime(totalRunTime);
          if (finalDeathsEl) finalDeathsEl.textContent = String(totalDeaths);
          victoryOverlay.classList.remove('hidden');
        }
        return;
      }
      const prevBest = bestTimes[level.id];
      if (!prevBest || levelTime < prevBest) bestTimes[level.id] = Math.round(levelTime);

      if (currentLevelIdx + 1 < window.GAME_LEVELS.length) {
        unlockedLevel = Math.max(unlockedLevel, currentLevelIdx + 2);
        saveProgress();
        loadLevel(currentLevelIdx + 1, false);
      } else {
        unlockedLevel = window.GAME_LEVELS.length;
        saveProgress();
        gameState = 'victory';
        applyTouchSettings();
        finalTimeEl.textContent = formatTime(totalRunTime);
        if (finalDeathsEl) finalDeathsEl.textContent = String(totalDeaths);
        victoryOverlay.classList.remove('hidden');
      }
    }

    // Smooth camera
    const targetCamX = Math.max(0, Math.min(level.width - LOGICAL_W, player.x + player.w / 2 - LOGICAL_W * 0.45));
    const targetCamY = Math.max(0, Math.min(level.height - LOGICAL_H, player.y + player.h / 2 - LOGICAL_H * 0.5));
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8);

    updateHUD();
  }

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#070913';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(dpr * viewScale, dpr * viewScale);
    ctx.translate(viewOffsetX / viewScale, viewOffsetY / viewScale);

    ctx.beginPath();
    ctx.rect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.clip();

    const pal = locMeta ? locMeta.palette : { bgTop: '#091128', bgAlt: '#160b24', accent: '#22d3ee', solidFill: '#182342', solidStroke: '#3b5284' };
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bgGrad.addColorStop(0, (level && level.location === 1 && phase === 'magenta') ? pal.bgAlt : pal.bgTop);
    bgGrad.addColorStop(1, '#060812');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    for (const st of stars) {
      const sx = ((st.x - camera.x * 0.25) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
      const sy = ((st.y - camera.y * 0.25) % LOGICAL_H + LOGICAL_H) % LOGICAL_H;
      ctx.fillStyle = `rgba(180, 210, 255, ${st.a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!level) {
      ctx.restore();
      return;
    }

    const shakeX = screenShake > 0 ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = screenShake > 0 ? (Math.random() - 0.5) * 10 : 0;
    ctx.translate(-camera.x + shakeX, -camera.y + shakeY);

    // World grid
    ctx.strokeStyle = 'rgba(100, 150, 255, 0.045)';
    ctx.lineWidth = 1;
    const gx0 = Math.floor(camera.x / 60) * 60;
    const gy0 = Math.floor(camera.y / 60) * 60;
    for (let x = gx0; x < camera.x + LOGICAL_W + 60; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, camera.y); ctx.lineTo(x, camera.y + LOGICAL_H); ctx.stroke();
    }
    for (let y = gy0; y < camera.y + LOGICAL_H + 60; y += 60) {
      ctx.beginPath(); ctx.moveTo(camera.x, y); ctx.lineTo(camera.x + LOGICAL_W, y); ctx.stroke();
    }

    // Hints
    ctx.font = '600 13px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    for (const h of level.hints || []) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.fillText(h.text, h.x, h.y);
    }

    // Cube Reset Fields
    for (const cr of level.cubeResets || []) {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.12)';
      ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(cr.x, cr.y, cr.w, cr.h);
      ctx.setLineDash([]);
    }

    // No-Aero Interference Zones (forces Grapple Hook!)
    for (const z of level.noAeroZones || []) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
      ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(z.x, z.y, z.w, z.h);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(252, 165, 165, 0.72)';
      ctx.font = '700 11px -apple-system, sans-serif';
      const labelY = Math.max(z.y + 22, Math.min(z.y + z.h - 24, camera.y + 110));
      ctx.fillText('✕ БЕЗ СТУПЕНЕЙ', z.x + z.w / 2, labelY);
    }

    // Platforms
    const drawPlatform = (p) => {
      if (p.type === 'fragile' && brokenWalls.has(p)) return;
      const solid = isPlatformSolid(p);
      if (p.type === 'solid') {
        ctx.fillStyle = pal.solidFill;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        // Subtle top bevel highlight for crisp depth
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(p.x + 2, p.y + 2, Math.max(0, p.w - 4), Math.min(4, p.h - 2));
        ctx.strokeStyle = stasisTimer > 0 && p.dx !== undefined ? '#f59e0b' : pal.solidStroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      } else if (p.type === 'fragile') {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
        ctx.beginPath();
        ctx.moveTo(p.x + 4, p.y + 10);
        ctx.lineTo(p.x + p.w - 4, p.y + p.h * 0.4);
        ctx.lineTo(p.x + 6, p.y + p.h * 0.75);
        ctx.stroke();
      } else if (p.type === 'crumble') {
        const st = crumbleState.get(p);
        if (st && st.phase === 'broken') return;
        const jx = st && st.phase === 'shaking' ? (Math.random() - 0.5) * 4 : 0;
        ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
        ctx.fillRect(p.x + jx, p.y, p.w, p.h);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x + jx + 1, p.y + 1, p.w - 2, p.h - 2);
      } else {
        const col = p.type === 'cyan' ? '#22d3ee' : '#f472b6';
        if (solid) {
          ctx.fillStyle = p.type === 'cyan' ? 'rgba(34, 211, 238, 0.28)' : 'rgba(244, 114, 182, 0.28)';
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
        } else {
          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = p.type === 'cyan' ? 'rgba(34, 211, 238, 0.35)' : 'rgba(244, 114, 182, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
          ctx.restore();
        }
      }
    };

    level.platforms.forEach(drawPlatform);
    movingPlats.forEach(drawPlatform);

    // Aero Platforms (Loc 3)
    for (const ap of aeroPlats) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      ctx.fillRect(ap.x, ap.y, ap.w, ap.h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(ap.x, ap.y, ap.w, ap.h);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(ap.x, ap.y - 4, ap.w * (ap.timer / AERO_DURATION), 2.5);
    }

    // Gates
    for (const g of level.gates || []) {
      const open = openGates.has(g.id) || latchedGates.has(g.id);
      if (!open) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.fillRect(g.x, g.y, g.w, g.h);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x, g.y, g.w, g.h);
      } else {
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.28)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(g.x, g.y, g.w, g.h);
        ctx.setLineDash([]);
      }
    }

    // Plates & Receptors
    for (const pl of level.plates || []) {
      const active = openGates.has(pl.gateId);
      ctx.fillStyle = active ? '#4ade80' : '#fbbf24';
      ctx.fillRect(pl.x, pl.y + (active ? 4 : 0), pl.w, pl.h - (active ? 4 : 0));
    }
    for (const rec of level.receptors || []) {
      const active = latchedGates.has(rec.gateId);
      ctx.fillStyle = active ? '#4ade80' : '#fb7185';
      ctx.fillRect(rec.x, rec.y, rec.w, rec.h);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(rec.x, rec.y, rec.w, rec.h);
    }

    // Grapple Points (Loc 3) + targeting line when in range
    const nearestGp = findNearestGrapple();
    if (nearestGp && level.unlockedAbilities[1] && !hookState && !player.dead) {
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(player.x + player.w / 2, player.y + player.h / 2);
      ctx.lineTo(nearestGp.x, nearestGp.y);
      ctx.stroke();
      ctx.restore();
    }
    for (const gp of level.grapplePoints || []) {
      const isTarget = nearestGp === gp;
      ctx.save();
      ctx.strokeStyle = isTarget ? '#fbbf24' : '#64748b';
      ctx.fillStyle = isTarget ? 'rgba(251, 191, 36, 0.35)' : 'rgba(100, 116, 139, 0.2)';
      ctx.lineWidth = isTarget ? 3 : 2;
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, isTarget ? 14 : 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Bounce Pads, Speed Boosts, Teleporters
    for (const b of level.bounces || []) {
      ctx.save();
      ctx.fillStyle = 'rgba(132, 204, 22, 0.35)';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#ecfccb';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      const arr = b.dir === 'down' ? '▼' : b.dir === 'left' ? '◀' : b.dir === 'right' ? '▶' : '▲';
      ctx.fillText(arr, b.x + b.w / 2, b.y + b.h / 2 + 4);
      ctx.restore();
    }
    for (const sp of level.boosts || []) {
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(sp.x, sp.y, sp.w, sp.h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(sp.x, sp.y, sp.w, sp.h);
      ctx.fillStyle = '#bae6fd';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sp.dir === 'left' ? '≪≪' : '≫≫', sp.x + sp.w / 2, sp.y + sp.h / 2 + 4);
      ctx.restore();
    }
    for (const tp of level.teleporters || []) {
      ctx.save();
      ctx.translate(tp.x, tp.y);
      ctx.rotate(animClock * 2.2);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(192, 132, 252, 0.22)';
      ctx.fill();
      ctx.restore();
    }

    // Hazards (4-way Spikes: up, down, left, right)
    ctx.fillStyle = '#ef4444';
    for (const h of level.hazards || []) {
      const d = h.dir || 'up';
      if (d === 'left' || d === 'right') {
        const count = Math.max(1, Math.floor(h.h / 14));
        const sh = h.h / count;
        for (let i = 0; i < count; i++) {
          ctx.beginPath();
          if (d === 'left') {
            ctx.moveTo(h.x + h.w, h.y + i * sh);
            ctx.lineTo(h.x, h.y + i * sh + sh * 0.5);
            ctx.lineTo(h.x + h.w, h.y + (i + 1) * sh);
          } else {
            ctx.moveTo(h.x, h.y + i * sh);
            ctx.lineTo(h.x + h.w, h.y + i * sh + sh * 0.5);
            ctx.lineTo(h.x, h.y + (i + 1) * sh);
          }
          ctx.closePath();
          ctx.fill();
        }
      } else {
        const count = Math.max(1, Math.floor(h.w / 14));
        const sw = h.w / count;
        for (let i = 0; i < count; i++) {
          ctx.beginPath();
          if (d === 'up') {
            ctx.moveTo(h.x + i * sw, h.y + h.h);
            ctx.lineTo(h.x + i * sw + sw * 0.5, h.y);
            ctx.lineTo(h.x + (i + 1) * sw, h.y + h.h);
          } else {
            ctx.moveTo(h.x + i * sw, h.y);
            ctx.lineTo(h.x + i * sw + sw * 0.5, h.y + h.h);
            ctx.lineTo(h.x + (i + 1) * sw, h.y);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Lasers
    for (const l of level.lasers || []) {
      const active = isLaserActive(l);
      const col = l.phase === 'cyan' ? '#22d3ee'
        : l.phase === 'magenta' ? '#f472b6'
        : l.phase === 'pulse' ? '#f59e0b'
        : '#ef4444';
      if (active) {
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.fillRect(l.x + 4, l.y, l.w - 8, l.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(l.x + 6, l.y, Math.max(2, l.w - 12), l.h);
        ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = stasisTimer > 0 ? 'rgba(245, 158, 11, 0.45)' : 'rgba(255,255,255,0.18)';
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(l.x + 6, l.y, 4, l.h);
        ctx.setLineDash([]);
      }
    }

    // Reflected Rays (Shield -> Receptor)
    for (const r of reflectedRays) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.lineTo(r.x2, r.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Shards
    for (const sh of shards) {
      if (sh.collected) continue;
      const y = sh.y + Math.sin(sh.bob) * 4;
      ctx.save();
      ctx.translate(sh.x, y);
      ctx.rotate(Math.sin(sh.bob * 0.5) * 0.2);
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(10, 0); ctx.lineTo(0, 12); ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Checkpoints (animated crystal beacon)
    for (const cp of level.checkpoints || []) {
      const active = activeCheckpoint && activeCheckpoint.x === cp.x && activeCheckpoint.y === cp.y;
      const cx = cp.x + 13;
      const cy = cp.y + 18 + Math.sin(animClock * 3.5) * 3;
      ctx.save();
      // Pedestal pole
      ctx.strokeStyle = active ? '#4ade80' : '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cp.y + 34);
      ctx.lineTo(cx, cy + 6);
      ctx.stroke();
      // Crystal
      ctx.translate(cx, cy - 6);
      ctx.fillStyle = active ? '#4ade80' : '#64748b';
      if (active) {
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.moveTo(0, -11); ctx.lineTo(8, 0); ctx.lineTo(0, 11); ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Portal (with rotating orbital energy rings)
    const allCollected = shards.every((s) => s.collected);
    ctx.save();
    ctx.translate(level.portal.x, level.portal.y);
    if (allCollected) {
      ctx.save();
      ctx.rotate(animClock * 1.4);
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = allCollected ? '#4ade80' : '#475569';
    ctx.lineWidth = 3;
    if (allCollected) { ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 22; }
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = allCollected ? `rgba(74, 222, 128, ${0.2 + Math.sin(animClock * 4) * 0.08})` : 'rgba(71, 85, 105, 0.15)';
    ctx.fill();
    ctx.restore();

    // Chrono Anchor (Loc 1)
    if (anchor) {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.32)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.fillRect(anchor.x, anchor.y, anchor.w, anchor.h);
      ctx.strokeRect(anchor.x, anchor.y, anchor.w, anchor.h);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(anchor.x, anchor.y - 8, anchor.w * (anchor.timer / ANCHOR_MAX_TIME), 3);
      ctx.restore();
    }

    // Swap Cube (Loc 2)
    if (swapCube) {
      ctx.save();
      ctx.fillStyle = 'rgba(45, 212, 191, 0.35)';
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#2dd4bf';
      ctx.shadowBlur = 12;
      ctx.fillRect(swapCube.x, swapCube.y, swapCube.w, swapCube.h);
      ctx.strokeRect(swapCube.x, swapCube.y, swapCube.w, swapCube.h);
      ctx.restore();
    }

    // Grapple Beam (Loc 3)
    if (hookState && !player.dead) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(player.x + player.w / 2, player.y + player.h / 2);
      ctx.lineTo(hookState.tx, hookState.ty);
      ctx.stroke();
      ctx.restore();
    }

    // Motion trail ghosts
    for (const tr of trail) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, tr.life / 0.22) * 0.35;
      ctx.fillStyle = tr.color;
      ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
      ctx.restore();
    }

    // Player (animated with squash/stretch, lean tilt & blinking visor)
    if (!player.dead) {
      ctx.save();
      const pCol = level.location === 1 ? (phase === 'cyan' ? '#22d3ee' : '#f472b6') : pal.accent;
      const cx = player.x + player.w / 2;
      const feetY = gravDir === 1 ? player.y + player.h : player.y;
      const breath = player.onGround && Math.abs(player.vx) < 10 ? Math.sin(animClock * 4) * 0.03 : 0;
      const lean = Math.max(-0.14, Math.min(0.14, player.vx * 0.0004));

      ctx.translate(cx, feetY);
      ctx.rotate(lean * gravDir);
      ctx.scale(player.sx + breath * 0.5, player.sy - breath);

      const drawY = gravDir === 1 ? -player.h : 0;
      ctx.fillStyle = dashTimer > 0 ? '#10b981' : '#0f172a';
      ctx.strokeStyle = pCol;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = pCol;
      ctx.shadowBlur = 14;
      ctx.fillRect(-player.w / 2, drawY, player.w, player.h);
      ctx.strokeRect(-player.w / 2, drawY, player.w, player.h);

      // Blinking visor
      const blink = Math.sin(animClock * 1.9) > 0.985;
      const eyeY = gravDir === 1 ? drawY + 9 : drawY + player.h - 15;
      const eyeX = player.facing === 1 ? -player.w / 2 + 12 : -player.w / 2 + 4;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(eyeX, blink ? eyeY + 2 : eyeY, 10, blink ? 2 : 6);

      // Prism Shield aura
      if (shieldTimer > 0) {
        ctx.strokeStyle = '#fb7185';
        ctx.fillStyle = 'rgba(251, 113, 133, 0.18)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, drawY + player.h / 2, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (gameState === 'editor' && window.CHRONO_EDITOR) {
      window.CHRONO_EDITOR.renderOverlay(ctx, camera, LOGICAL_W, LOGICAL_H);
    }

    ctx.restore();
  }

  // Main Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.035, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Keyboard Handling (with custom bindings & listening mode)
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    window.soundEngine.unlock();
    const code = e.code;

    if (listeningAction) {
      e.preventDefault();
      if (code !== 'Escape') {
        bindings[listeningAction] = [code];
        saveBindings();
      }
      listeningAction = null;
      renderSettingsUI();
      updateHUD();
      return;
    }

    if (matchesAction(code, 'pause') && !e.repeat) {
      if (gameState === 'playing') pauseGame();
      else if (gameState === 'paused' && settingsOverlay.classList.contains('hidden') && levelsOverlay.classList.contains('hidden')) {
        resumeGame();
      }
      e.preventDefault();
      return;
    }

    if (code === 'ArrowUp' || code === 'KeyW') keys.up = true;
    if (code === 'ArrowDown' || code === 'KeyS') keys.down = true;
    if (matchesAction(code, 'left') || code === 'KeyA' || code === 'ArrowLeft') keys.left = true;
    if (matchesAction(code, 'right') || code === 'KeyD' || code === 'ArrowRight') keys.right = true;

    if (gameState === 'editor') return;

    if (matchesAction(code, 'jump')) {
      if (!e.repeat) triggerJump();
      e.preventDefault();
    }
    // Check per-level custom keybinds first in custom levels!
    let customHandled = false;
    if (isCustomMode && level && level.customKeyMap && !e.repeat) {
      const activeList = getActiveAbilities();
      for (const ab of activeList) {
        if (level.customKeyMap[ab.key] === code) {
          triggerAbilityByKey(ab.key);
          customHandled = true;
        }
      }
    }
    if (!customHandled) {
      if (matchesAction(code, 'ability1') && !e.repeat) triggerAbility(0);
      if (matchesAction(code, 'ability2') && !e.repeat) triggerAbility(1);
      if (matchesAction(code, 'ability3') && !e.repeat) triggerAbility(2);
      if (code.startsWith('Digit') && !e.repeat) {
        const n = parseInt(code.slice(5), 10);
        if (n >= 1 && n <= 9) triggerAbility(n - 1);
      }
    }
    if (matchesAction(code, 'restart') && !e.repeat && gameState === 'playing') {
      loadLevel(currentLevelIdx, false, false, customLevelData);
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowUp' || code === 'KeyW') keys.up = false;
    if (code === 'ArrowDown' || code === 'KeyS') keys.down = false;
    if (matchesAction(code, 'left') || code === 'KeyA' || code === 'ArrowLeft') keys.left = false;
    if (matchesAction(code, 'right') || code === 'KeyD' || code === 'ArrowRight') keys.right = false;
  });

  // Multi-touch Controls
  const activeTouches = new Map();

  function setTouchAction(action, pressed) {
    if (action === 'left') touchState.left = pressed;
    else if (action === 'right') touchState.right = pressed;
    else if (pressed) {
      if (action === 'jump') {
        if (isCustomMode && cheats.noclip) keys.up = true;
        triggerJump();
      } else if (action.startsWith('abil_')) {
        triggerAbility(parseInt(action.slice(5), 10));
      }
    } else if (action === 'jump' && isCustomMode && cheats.noclip) {
      keys.up = false;
    }
    const btn = touchControls.querySelector(`[data-action="${action}"]`);
    if (btn) btn.classList.toggle('pressed', pressed);
  }

  touchControls.addEventListener('touchstart', (e) => {
    window.soundEngine.unlock();
    for (const t of e.changedTouches) {
      const btn = t.target.closest('[data-action]');
      if (btn) {
        e.preventDefault();
        const action = btn.dataset.action;
        activeTouches.set(t.identifier, action);
        setTouchAction(action, true);
      }
    }
  }, { passive: false });

  function endTouches(e) {
    for (const t of e.changedTouches) {
      const action = activeTouches.get(t.identifier);
      if (action) {
        activeTouches.delete(t.identifier);
        let held = false;
        for (const v of activeTouches.values()) if (v === action) held = true;
        if (!held) setTouchAction(action, false);
      }
    }
  }
  touchControls.addEventListener('touchend', endTouches);
  touchControls.addEventListener('touchcancel', endTouches);

  touchControls.addEventListener('mousedown', (e) => {
    const btn = e.target.closest('[data-action]');
    if (btn) setTouchAction(btn.dataset.action, true);
  });
  window.addEventListener('mouseup', () => {
    setTouchAction('left', false);
    setTouchAction('right', false);
    touchControls.querySelectorAll('.t-btn').forEach((b) => b.classList.remove('pressed'));
  });

  // Navigation & Menus
  function startGame(idx = 0) {
    window.soundEngine.unlock();
    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    levelsOverlay.classList.add('hidden');
    settingsOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    abilityBar.classList.remove('hidden');
    gameState = 'playing';
    loadLevel(idx, idx === 0);
  }

  function pauseGame() {
    if (gameState !== 'playing') return;
    gameState = 'paused';
    keys.left = false;
    keys.right = false;
    applyTouchSettings();
    pauseLevelInfo.textContent = `Локация ${locMeta.id}: ${locMeta.name} · Уровень ${level.id}`;
    pauseOverlay.classList.remove('hidden');
  }

  function resumeGame() {
    if (gameState !== 'paused') return;
    pauseOverlay.classList.add('hidden');
    gameState = 'playing';
    applyTouchSettings();
  }

  function returnToMainMenu() {
    gameState = 'menu';
    isCustomMode = false;
    fromEditorTest = false;
    pauseOverlay.classList.add('hidden');
    hud.classList.add('hidden');
    abilityBar.classList.add('hidden');
    if (cheatBar) cheatBar.classList.add('hidden');
    storyBanner.classList.add('hidden');
    storyTimer = 0;
    applyTouchSettings();
    refreshContinueButton();
    startOverlay.classList.remove('hidden');
  }

  function refreshContinueButton() {
    if (unlockedLevel > 1) {
      btnContinue.classList.remove('hidden');
      btnContinue.textContent = `ПРОДОЛЖИТЬ (Ур. ${unlockedLevel})`;
    } else {
      btnContinue.classList.add('hidden');
    }
  }

  function openLevelsModal(returnTarget) {
    levelsReturnTo = returnTarget;
    if (level) selectedLocTab = level.location;
    renderLevelsModal();
    levelsOverlay.classList.remove('hidden');
  }

  function renderLevelsModal() {
    locTabsEl.innerHTML = '';
    window.LOCATIONS.forEach((loc) => {
      const tab = document.createElement('button');
      tab.className = `loc-tab ${selectedLocTab === loc.id ? 'active' : ''}`;
      tab.textContent = `Лок ${loc.id}: ${loc.name}`;
      tab.addEventListener('click', () => {
        selectedLocTab = loc.id;
        renderLevelsModal();
      });
      locTabsEl.appendChild(tab);
    });

    const curLoc = window.LOCATIONS.find((l) => l.id === selectedLocTab);
    locAbilSummary.innerHTML = `<div><strong>Способности:</strong> ${curLoc.abilities.map((a) => `${a.icon} ${a.label}`).join(' · ')}</div><div style="margin-top:4px;font-size:11.5px;color:#cbd5e1;">${curLoc.story || ''}</div>`;

    levelsGrid.innerHTML = '';
    window.GAME_LEVELS.filter((l) => l.location === selectedLocTab).forEach((lvl) => {
      const idx = window.GAME_LEVELS.indexOf(lvl);
      const locked = lvl.id > unlockedLevel;
      const btn = document.createElement('button');
      btn.className = 'lvl-card';
      btn.disabled = locked;
      const best = bestTimes[lvl.id] ? `Лучшее: ${formatTime(bestTimes[lvl.id])}` : (locked ? 'Закрыто' : 'Открыт');
      btn.innerHTML = `
        <div class="lvl-num">УРОВЕНЬ ${lvl.id}</div>
        <div class="lvl-name">${lvl.name}</div>
        <div class="lvl-best">${best}</div>
      `;
      btn.addEventListener('click', () => startGame(idx));
      levelsGrid.appendChild(btn);
    });
  }

  function openSettingsModal(returnTarget) {
    settingsReturnTo = returnTarget;
    if (returnTarget === 'playing') {
      gameState = 'paused';
      applyTouchSettings();
    }
    renderSettingsUI();
    settingsOverlay.classList.remove('hidden');
  }

  function renderSettingsUI() {
    bindingsListEl.innerHTML = '';
    Object.keys(ACTION_LABELS).forEach((action) => {
      const row = document.createElement('div');
      row.className = 'bind-row';
      const label = document.createElement('span');
      label.textContent = ACTION_LABELS[action];

      const btn = document.createElement('button');
      btn.className = `bind-btn ${listeningAction === action ? 'listening' : ''}`;
      btn.dataset.bindAction = action;
      btn.textContent = listeningAction === action
        ? 'Нажмите клавишу...'
        : bindings[action].map(formatKeyCode).join(' / ');
      btn.addEventListener('click', () => {
        listeningAction = action;
        renderSettingsUI();
      });

      row.appendChild(label);
      row.appendChild(btn);
      bindingsListEl.appendChild(row);
    });

    selTouchMode.value = touchMode;
    rngTouchScale.value = String(touchScale);
    lblTouchScale.textContent = `${touchScale}%`;
    const volPct = Math.round(window.soundEngine.volume * 100);
    rngVolume.value = String(volPct);
    lblVolume.textContent = `${volPct}%`;
  }

  // Event wiring
  refreshContinueButton();
  btnMute.textContent = window.soundEngine.muted ? '🔇' : '🔊';

  btnPlay.addEventListener('click', () => startGame(0));
  btnContinue.addEventListener('click', () => startGame(unlockedLevel - 1));
  btnStartLevels.addEventListener('click', () => { startOverlay.classList.add('hidden'); openLevelsModal('start'); });
  btnStartSettings.addEventListener('click', () => { startOverlay.classList.add('hidden'); openSettingsModal('start'); });

  btnRestart.addEventListener('click', () => { if (gameState === 'playing') loadLevel(currentLevelIdx, false, false, customLevelData); });
  btnPause.addEventListener('click', pauseGame);
  btnSettingsHud.addEventListener('click', () => openSettingsModal('playing'));
  btnMute.addEventListener('click', () => { btnMute.textContent = window.soundEngine.toggleMute() ? '🔇' : '🔊'; });

  btnResume.addEventListener('click', resumeGame);
  btnPauseRestart.addEventListener('click', () => { pauseOverlay.classList.add('hidden'); gameState = 'playing'; loadLevel(currentLevelIdx, false, false, customLevelData); });

  if (btnCheatGod) {
    btnCheatGod.addEventListener('click', () => { cheats.godMode = !cheats.godMode; updateCheatButtons(); });
    btnCheatNoclip.addEventListener('click', () => { cheats.noclip = !cheats.noclip; updateCheatButtons(); });
    btnCheatInf.addEventListener('click', () => { cheats.infCooldowns = !cheats.infCooldowns; updateCheatButtons(); });
    btnBackToEditor.addEventListener('click', () => {
      if (window.CHRONO_EDITOR) window.CHRONO_EDITOR.enterEditor();
    });
  }

  // Bridge for Level Editor module
  window.CHRONO_ENGINE = {
    enterEditorPreview(lvlObj) {
      window.soundEngine.unlock();
      startOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
      levelsOverlay.classList.add('hidden');
      settingsOverlay.classList.add('hidden');
      victoryOverlay.classList.add('hidden');
      hud.classList.add('hidden');
      abilityBar.classList.add('hidden');
      if (cheatBar) cheatBar.classList.add('hidden');
      storyBanner.classList.add('hidden');
      fromEditorTest = false;
      gameState = 'editor';
      loadLevel(0, true, false, lvlObj);
      gameState = 'editor';
      abilityBar.classList.add('hidden');
      touchControls.classList.add('hidden');
      if (cheatBar) cheatBar.classList.add('hidden');
    },
    playCustomLevel(lvlObj, fromEditor = false) {
      window.soundEngine.unlock();
      startOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
      levelsOverlay.classList.add('hidden');
      settingsOverlay.classList.add('hidden');
      victoryOverlay.classList.add('hidden');
      fromEditorTest = fromEditor;
      hud.classList.remove('hidden');
      gameState = 'playing';
      loadLevel(0, true, false, lvlObj);
    },
    returnToMenu() {
      returnToMainMenu();
    },
    setCheats(next) {
      Object.assign(cheats, next);
      updateCheatButtons();
    },
    getCheats() {
      return { ...cheats };
    },
    screenToWorld(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left - viewOffsetX) / viewScale + camera.x;
      const y = (clientY - rect.top - viewOffsetY) / viewScale + camera.y;
      return { x, y };
    },
    panCamera(dxScreen, dyScreen) {
      if (!level) return;
      camera.x = Math.max(-120, Math.min(level.width - LOGICAL_W + 120, camera.x + dxScreen / viewScale));
      camera.y = Math.max(-120, Math.min(level.height - LOGICAL_H + 120, camera.y + dyScreen / viewScale));
    },
    getCanvas() {
      return canvas;
    },
    getLogicalSize() {
      return { w: LOGICAL_W, h: LOGICAL_H };
    },
    formatKeyCode
  };
  btnPauseLevels.addEventListener('click', () => { pauseOverlay.classList.add('hidden'); openLevelsModal('pause'); });
  btnPauseSettings.addEventListener('click', () => { pauseOverlay.classList.add('hidden'); openSettingsModal('pause'); });
  btnPauseMenu.addEventListener('click', returnToMainMenu);

  btnCloseLevels.addEventListener('click', () => {
    levelsOverlay.classList.add('hidden');
    if (levelsReturnTo === 'start') startOverlay.classList.remove('hidden');
    else if (levelsReturnTo === 'pause') pauseOverlay.classList.remove('hidden');
    else if (levelsReturnTo === 'victory') victoryOverlay.classList.remove('hidden');
  });

  btnUnlockAll.addEventListener('click', () => {
    unlockedLevel = window.GAME_LEVELS.length;
    saveProgress();
    refreshContinueButton();
    renderLevelsModal();
  });

  btnResetProgress.addEventListener('click', () => {
    unlockedLevel = 1;
    bestTimes = {};
    saveProgress();
    refreshContinueButton();
    renderLevelsModal();
  });

  selTouchMode.addEventListener('change', () => {
    touchMode = selTouchMode.value;
    localStorage.setItem('cp_touch_mode', touchMode);
    applyTouchSettings();
  });

  rngTouchScale.addEventListener('input', () => {
    touchScale = parseInt(rngTouchScale.value, 10);
    lblTouchScale.textContent = `${touchScale}%`;
    localStorage.setItem('cp_touch_scale', String(touchScale));
    applyTouchSettings();
  });

  rngVolume.addEventListener('input', () => {
    const pct = parseInt(rngVolume.value, 10);
    lblVolume.textContent = `${pct}%`;
    window.soundEngine.setVolume(pct / 100);
  });

  btnResetBindings.addEventListener('click', () => {
    bindings = structuredClone(DEFAULT_BINDINGS);
    saveBindings();
    listeningAction = null;
    renderSettingsUI();
    updateHUD();
  });

  btnCloseSettings.addEventListener('click', () => {
    listeningAction = null;
    settingsOverlay.classList.add('hidden');
    if (settingsReturnTo === 'start') startOverlay.classList.remove('hidden');
    else if (settingsReturnTo === 'pause') pauseOverlay.classList.remove('hidden');
    else {
      gameState = 'playing';
      applyTouchSettings();
    }
    updateHUD();
  });

  btnPlayAgain.addEventListener('click', () => startGame(0));
  btnVictoryLevels.addEventListener('click', () => { victoryOverlay.classList.add('hidden'); openLevelsModal('victory'); });
})();
