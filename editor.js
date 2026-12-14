// CHRONO PRISM — Sandbox Level Editor, Cheats & Alphanumeric [0-9A-Za-z] Share ID Codec
(() => {
  const GRID = 20;
  const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const STORAGE_KEY = 'cp_custom_levels';

  // Strictly [0-9A-Za-z] Base62 Byte Encoder / Decoder
  function bytesToBase62(bytes) {
    let digits = [0];
    for (let i = 0; i < bytes.length; i++) {
      let carry = bytes[i];
      for (let j = 0; j < digits.length; j++) {
        carry += digits[j] << 8;
        digits[j] = carry % 62;
        carry = (carry / 62) | 0;
      }
      while (carry > 0) {
        digits.push(carry % 62);
        carry = (carry / 62) | 0;
      }
    }
    let out = '';
    for (let i = 0; i < bytes.length && bytes[i] === 0; i++) out += '0';
    for (let i = digits.length - 1; i >= 0; i--) out += BASE62[digits[i]];
    return out;
  }

  function base62ToBytes(str) {
    if (!/^[0-9A-Za-z]+$/.test(str)) throw new Error('Invalid alphanumeric ID');
    let bytes = [0];
    for (let i = 0; i < str.length; i++) {
      const val = BASE62.indexOf(str[i]);
      if (val < 0) throw new Error('Invalid char');
      let carry = val;
      for (let j = 0; j < bytes.length; j++) {
        carry += bytes[j] * 62;
        bytes[j] = carry & 0xff;
        carry >>= 8;
      }
      while (carry > 0) {
        bytes.push(carry & 0xff);
        carry >>= 8;
      }
    }
    let zeros = 0;
    for (let i = 0; i < str.length && str[i] === '0'; i++) zeros++;
    const res = new Uint8Array(zeros + bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      res[zeros + i] = bytes[bytes.length - 1 - i];
    }
    return res;
  }

  const PLAT_TYPES = ['solid', 'cyan', 'magenta', 'fragile'];
  const LASER_PHASES = ['all', 'cyan', 'magenta', 'pulse'];

  function encodeLevelId(lvl) {
    // Compact representation using short keys & rounded ints
    const abMask = (window.ALL_ABILITIES || []).reduce((m, ab, i) => {
      return (lvl.customAbilities || []).includes(ab.key) ? (m | (1 << i)) : m;
    }, 0);

    const innerPlats = (lvl.platforms || []).filter((p) => !p._border).map((p) => [
      Math.round(p.x), Math.round(p.y), Math.round(p.w), Math.round(p.h),
      Math.max(0, PLAT_TYPES.indexOf(p.type || 'solid'))
    ]);

    const compact = {
      n: (lvl.name || 'Мой уровень').slice(0, 28),
      w: lvl.width || 1800,
      h: lvl.height || 660,
      a: abMask,
      s: [Math.round(lvl.spawn.x), Math.round(lvl.spawn.y)],
      p: [Math.round(lvl.portal.x), Math.round(lvl.portal.y)],
      sh: (lvl.shards || []).map((s) => [Math.round(s.x), Math.round(s.y)]),
      cp: (lvl.checkpoints || []).map((c) => [Math.round(c.x), Math.round(c.y)]),
      pl: innerPlats,
      mv: (lvl.movingPlatforms || []).map((m) => [
        Math.round(m.x), Math.round(m.y), Math.round(m.w), Math.round(m.h),
        Math.round(m.dx), Math.round(m.dy), Math.round(m.speed || 130),
        Math.max(0, PLAT_TYPES.indexOf(m.type || 'solid'))
      ]),
      hz: (lvl.hazards || []).map((h) => [Math.round(h.x), Math.round(h.y), Math.round(h.w), Math.round(h.h), h.dir === 'down' ? 1 : 0]),
      ls: (lvl.lasers || []).map((l) => [Math.round(l.x), Math.round(l.y), Math.round(l.w), Math.round(l.h), Math.max(0, LASER_PHASES.indexOf(l.phase || 'all'))]),
      gp: (lvl.grapplePoints || []).map((g) => [Math.round(g.x), Math.round(g.y)]),
      pt: (lvl.plates || []).map((t) => [Math.round(t.x), Math.round(t.y), t.gateId]),
      rc: (lvl.receptors || []).map((r) => [Math.round(r.x), Math.round(r.y), r.gateId]),
      gt: (lvl.gates || []).map((g) => [g.id, Math.round(g.x), Math.round(g.y), Math.round(g.w), Math.round(g.h)])
    };

    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    return 'CP1' + bytesToBase62(bytes);
  }

  function makeBorders(w, h) {
    return [
      { x: 0, y: 0, w, h: 32, type: 'solid', _border: true },
      { x: 0, y: h - 32, w, h: 32, type: 'solid', _border: true },
      { x: 0, y: 0, w: 30, h, type: 'solid', _border: true },
      { x: w - 30, y: 0, w: 30, h, type: 'solid', _border: true }
    ];
  }

  function decodeLevelId(rawId) {
    const clean = (rawId || '').trim().replace(/[^0-9A-Za-z]/g, '');
    if (!clean.startsWith('CP1') || clean.length < 10) {
      throw new Error('Неверный формат ID уровня');
    }
    const bytes = base62ToBytes(clean.slice(3));
    const json = new TextDecoder().decode(bytes);
    const c = JSON.parse(json);

    const w = Math.max(960, Math.min(4000, Number(c.w) || 1800));
    const h = Math.max(540, Math.min(1400, Number(c.h) || 660));
    const mask = Number(c.a) || 0;
    const customAbilities = (window.ALL_ABILITIES || [])
      .filter((_, i) => (mask & (1 << i)) !== 0)
      .map((a) => a.key);

    const plats = makeBorders(w, h).concat(
      (c.pl || []).map((p) => ({ x: p[0], y: p[1], w: p[2], h: p[3], type: PLAT_TYPES[p[4]] || 'solid' }))
    );

    return {
      id: 0,
      location: 1,
      isCustom: true,
      shareId: clean,
      name: String(c.n || 'Уровень друга'),
      width: w,
      height: h,
      customAbilities,
      spawn: { x: c.s[0], y: c.s[1] },
      portal: { x: c.p[0], y: c.p[1] },
      hints: [],
      platforms: plats,
      movingPlatforms: (c.mv || []).map((m) => ({ x: m[0], y: m[1], w: m[2], h: m[3], dx: m[4], dy: m[5], speed: m[6], type: PLAT_TYPES[m[7]] || 'solid' })),
      hazards: (c.hz || []).map((z) => ({ x: z[0], y: z[1], w: z[2], h: z[3], dir: z[4] ? 'down' : 'up' })),
      lasers: (c.ls || []).map((l) => ({ x: l[0], y: l[1], w: l[2], h: l[3], phase: LASER_PHASES[l[4]] || 'all', period: 2.0, duty: 0.6 })),
      grapplePoints: (c.gp || []).map((g) => ({ x: g[0], y: g[1] })),
      plates: (c.pt || []).map((t) => ({ id: 'pl_' + t[2], x: t[0], y: t[1], w: 56, h: 10, gateId: t[2] })),
      receptors: (c.rc || []).map((r) => ({ id: 'rc_' + r[2], x: r[0], y: r[1], w: 26, h: 44, gateId: r[2] })),
      gates: (c.gt || []).map((g) => ({ id: g[0], x: g[1], y: g[2], w: g[3], h: g[4] })),
      shards: (c.sh || []).map((s) => ({ x: s[0], y: s[1] })),
      checkpoints: (c.cp || []).map((cp) => ({ x: cp[0], y: cp[1] })),
      noAeroZones: []
    };
  }

  function createBlankLevel() {
    const w = 1800;
    const h = 660;
    return {
      id: 0,
      location: 1,
      isCustom: true,
      name: 'Мой уровень',
      width: w,
      height: h,
      customAbilities: ['phase', 'anchor', 'grav'],
      spawn: { x: 80, y: 520 },
      portal: { x: 1660, y: 500 },
      hints: [],
      platforms: makeBorders(w, h).concat([
        { x: 40, y: 580, w: 300, h: 48, type: 'solid' },
        { x: 1500, y: 560, w: 260, h: 68, type: 'solid' }
      ]),
      movingPlatforms: [],
      hazards: [],
      lasers: [],
      grapplePoints: [],
      plates: [],
      receptors: [],
      gates: [],
      shards: [ { x: 880, y: 420 } ],
      checkpoints: [],
      noAeroZones: []
    };
  }

  // Editor State
  let draft = createBlankLevel();
  let activeTool = 'solid';
  let activeMode = false;
  let dragStart = null;
  let dragCur = null;
  let isPanning = false;
  let panLast = null;
  let gateCounter = 1;

  const TOOLS = [
    { id: 'solid',    label: 'Блок',      icon: '■' },
    { id: 'cyan',     label: 'Циан',      icon: '◈' },
    { id: 'magenta',  label: 'Маджента',  icon: '◆' },
    { id: 'fragile',  label: 'Хрупкая',   icon: '▒' },
    { id: 'moving',   label: 'Движ.',     icon: '⇄' },
    { id: 'spike',    label: 'Шипы',      icon: '▲' },
    { id: 'laser',    label: 'Лазер',     icon: '┃' },
    { id: 'pulse',    label: 'Имп.Лазер', icon: '┆' },
    { id: 'grapple',  label: 'Гарпун',    icon: '⌖' },
    { id: 'shard',    label: 'Осколок',   icon: '✦' },
    { id: 'cp',       label: 'Чекпоинт',  icon: '⚑' },
    { id: 'plate',    label: 'Плита+Вор', icon: '⌸' },
    { id: 'receptor', label: 'Приём+Вор', icon: '⛨' },
    { id: 'spawn',    label: 'Старт',     icon: '▶' },
    { id: 'portal',   label: 'Портал',    icon: '◎' },
    { id: 'erase',    label: 'Ластик',    icon: '⌫' },
    { id: 'pan',      label: 'Камера',    icon: '✋' }
  ];

  // DOM Elements
  const editorUI = document.getElementById('editorUI');
  const editorPalette = document.getElementById('editorPalette');
  const editorSettingsModal = document.getElementById('editorSettingsModal');
  const editorShareModal = document.getElementById('editorShareModal');
  const editorTestWinModal = document.getElementById('editorTestWinModal');

  const edLevelName = document.getElementById('edLevelName');
  const edLevelSize = document.getElementById('edLevelSize');
  const edAbilitiesGrid = document.getElementById('edAbilitiesGrid');
  const edAbilCount = document.getElementById('edAbilCount');

  const edChkGod = document.getElementById('edChkGod');
  const edChkNoclip = document.getElementById('edChkNoclip');
  const edChkInf = document.getElementById('edChkInf');

  const edShareIdOutput = document.getElementById('edShareIdOutput');
  const edImportIdInput = document.getElementById('edImportIdInput');
  const edSavedList = document.getElementById('edSavedList');
  const edStatusToast = document.getElementById('edStatusToast');

  const loadByIdModal = document.getElementById('loadByIdModal');
  const mainImportIdInput = document.getElementById('mainImportIdInput');

  function showToast(msg) {
    if (!edStatusToast) return;
    edStatusToast.textContent = msg;
    edStatusToast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => edStatusToast.classList.add('hidden'), 2600);
  }

  function snap(v) {
    return Math.round(v / GRID) * GRID;
  }

  function renderPalette() {
    editorPalette.innerHTML = '';
    TOOLS.forEach((t) => {
      const b = document.createElement('button');
      b.className = `ed-tool-btn ${activeTool === t.id ? 'active' : ''}`;
      b.dataset.tool = t.id;
      b.innerHTML = `<span class="ed-t-ic">${t.icon}</span><span class="ed-t-lb">${t.label}</span>`;
      b.addEventListener('click', () => {
        activeTool = t.id;
        renderPalette();
      });
      editorPalette.appendChild(b);
    });
  }

  function renderSettingsModal() {
    edLevelName.value = draft.name;
    edLevelSize.value = `${draft.width}x${draft.height}`;

    const cheats = window.CHRONO_ENGINE.getCheats();
    edChkGod.checked = cheats.godMode;
    edChkNoclip.checked = cheats.noclip;
    edChkInf.checked = cheats.infCooldowns;

    edAbilitiesGrid.innerHTML = '';
    const sel = new Set(draft.customAbilities || []);
    edAbilCount.textContent = `${sel.size} / ${window.ALL_ABILITIES.length}`;

    window.ALL_ABILITIES.forEach((ab) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ed-abil-chip ${sel.has(ab.key) ? 'selected' : ''} ${ab.colorClass}`;
      btn.dataset.abilKey = ab.key;
      btn.innerHTML = `<span>${ab.icon}</span><span>${ab.label}</span>`;
      btn.addEventListener('click', () => {
        if (sel.has(ab.key)) sel.delete(ab.key);
        else sel.add(ab.key);
        draft.customAbilities = window.ALL_ABILITIES.filter((a) => sel.has(a.key)).map((a) => a.key);
        renderSettingsModal();
      });
      edAbilitiesGrid.appendChild(btn);
    });
  }

  function loadSavedLevels() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveSavedLevels(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  function renderShareModal() {
    const shareId = encodeLevelId(draft);
    draft.shareId = shareId;
    edShareIdOutput.value = shareId;

    const list = loadSavedLevels();
    edSavedList.innerHTML = '';
    if (list.length === 0) {
      edSavedList.innerHTML = '<div class="ed-empty">Сохранённых уровней пока нет. Нажми «Сохранить текущий».</div>';
      return;
    }

    list.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'ed-saved-row';
      row.innerHTML = `
        <div class="ed-saved-info">
          <strong>${item.name}</strong>
          <span>ID: ${item.id.slice(0, 14)}…</span>
        </div>
        <div class="ed-saved-actions">
          <button class="secondary-btn sm-btn" data-act="load">Открыть</button>
          <button class="primary-btn sm-btn" data-act="play">Играть</button>
          <button class="danger-btn sm-btn" data-act="del">✕</button>
        </div>
      `;
      row.querySelector('[data-act="load"]').addEventListener('click', () => {
        draft = decodeLevelId(item.id);
        editorShareModal.classList.add('hidden');
        window.CHRONO_ENGINE.enterEditorPreview(draft);
        showToast(`Загружен: ${draft.name}`);
      });
      row.querySelector('[data-act="play"]').addEventListener('click', () => {
        const lvl = decodeLevelId(item.id);
        editorShareModal.classList.add('hidden');
        activeMode = false;
        editorUI.classList.add('hidden');
        window.CHRONO_ENGINE.playCustomLevel(lvl, false);
      });
      row.querySelector('[data-act="del"]').addEventListener('click', () => {
        const next = loadSavedLevels();
        next.splice(idx, 1);
        saveSavedLevels(next);
        renderShareModal();
      });
      edSavedList.appendChild(row);
    });
  }

  function hitTestBox(wx, wy, b, pad = 10) {
    return wx >= b.x - pad && wx <= b.x + b.w + pad && wy >= b.y - pad && wy <= b.y + b.h + pad;
  }

  function eraseAt(wx, wy) {
    const removeOne = (arr, testFn) => {
      if (!arr) return false;
      for (let i = arr.length - 1; i >= 0; i--) {
        if (testFn(arr[i])) {
          arr.splice(i, 1);
          return true;
        }
      }
      return false;
    };

    if (removeOne(draft.shards, (s) => Math.hypot(s.x - wx, s.y - wy) < 22)) return true;
    if (removeOne(draft.grapplePoints, (g) => Math.hypot(g.x - wx, g.y - wy) < 22)) return true;
    if (removeOne(draft.checkpoints, (c) => hitTestBox(wx, wy, { x: c.x, y: c.y, w: 26, h: 34 }, 10))) return true;
    if (removeOne(draft.lasers, (l) => hitTestBox(wx, wy, l, 8))) return true;
    if (removeOne(draft.hazards, (h) => hitTestBox(wx, wy, h, 8))) return true;
    if (removeOne(draft.movingPlatforms, (m) => hitTestBox(wx, wy, m, 8))) return true;
    if (removeOne(draft.plates, (p) => hitTestBox(wx, wy, p, 10))) return true;
    if (removeOne(draft.receptors, (r) => hitTestBox(wx, wy, r, 10))) return true;
    if (removeOne(draft.gates, (g) => hitTestBox(wx, wy, g, 8))) return true;
    if (removeOne(draft.platforms, (p) => !p._border && hitTestBox(wx, wy, p, 4))) return true;
    return false;
  }

  function placeRectOrPoint(x1, y1, x2, y2) {
    const sx = snap(Math.min(x1, x2));
    const sy = snap(Math.min(y1, y2));
    const ex = snap(Math.max(x1, x2));
    const ey = snap(Math.max(y1, y2));
    const dragged = (ex - sx >= 40) || (ey - sy >= 40);

    const cx = snap((x1 + x2) / 2);
    const cy = snap((y1 + y2) / 2);

    switch (activeTool) {
      case 'solid':
      case 'cyan':
      case 'magenta': {
        const w = dragged ? Math.max(40, ex - sx) : 140;
        const h = dragged ? Math.max(20, ey - sy) : 24;
        draft.platforms.push({ x: dragged ? sx : snap(x2 - w / 2), y: dragged ? sy : snap(y2 - h / 2), w, h, type: activeTool });
        break;
      }
      case 'fragile': {
        const w = dragged ? Math.max(20, ex - sx) : 24;
        const h = dragged ? Math.max(40, ey - sy) : 140;
        draft.platforms.push({ x: dragged ? sx : snap(x2 - 12), y: dragged ? sy : snap(y2 - h / 2), w, h, type: 'fragile' });
        break;
      }
      case 'moving': {
        draft.movingPlatforms.push({ x: snap(x2 - 55), y: snap(y2 - 10), w: 110, h: 22, dx: 160, dy: 0, speed: 120, type: 'solid' });
        break;
      }
      case 'spike': {
        const w = dragged ? Math.max(40, ex - sx) : 100;
        draft.hazards.push({ x: dragged ? sx : snap(x2 - 50), y: dragged ? sy : snap(y2 - 9), w, h: 18, dir: 'up' });
        break;
      }
      case 'laser':
      case 'pulse': {
        const h = dragged ? Math.max(40, ey - sy) : 160;
        draft.lasers.push({
          x: snap(x2 - 9),
          y: dragged ? sy : snap(y2 - h / 2),
          w: 18,
          h,
          phase: activeTool === 'pulse' ? 'pulse' : 'all',
          period: 2.0,
          duty: 0.6
        });
        break;
      }
      case 'grapple':
        draft.grapplePoints.push({ x: cx, y: cy });
        break;
      case 'shard':
        draft.shards.push({ x: cx, y: cy });
        break;
      case 'cp':
        draft.checkpoints.push({ x: snap(x2 - 13), y: snap(y2 - 17) });
        break;
      case 'plate': {
        const gid = 'eg' + (gateCounter++);
        draft.plates.push({ id: 'ep_' + gid, x: snap(x2 - 28), y: snap(y2 - 5), w: 56, h: 10, gateId: gid });
        draft.gates.push({ id: gid, x: snap(x2 + 100), y: snap(y2 - 135), w: 24, h: 140 });
        break;
      }
      case 'receptor': {
        const gid = 'er' + (gateCounter++);
        draft.receptors.push({ id: 'erc_' + gid, x: snap(x2 - 13), y: snap(y2 - 22), w: 26, h: 44, gateId: gid });
        draft.gates.push({ id: gid, x: snap(x2 + 80), y: snap(y2 - 110), w: 24, h: 140 });
        break;
      }
      case 'spawn':
        draft.spawn = { x: snap(x2 - 13), y: snap(y2 - 17) };
        break;
      case 'portal':
        draft.portal = { x: cx, y: cy };
        break;
      case 'erase':
        eraseAt(x2, y2);
        break;
    }
    window.CHRONO_ENGINE.enterEditorPreview(draft);
  }

  // Canvas Interaction for Editor Mode
  const canvas = document.getElementById('gameCanvas');

  canvas.addEventListener('contextmenu', (e) => {
    if (activeMode) e.preventDefault();
  });

  canvas.addEventListener('mousedown', (e) => {
    if (!activeMode) return;
    if (e.button === 2) {
      const w = window.CHRONO_ENGINE.screenToWorld(e.clientX, e.clientY);
      eraseAt(w.x, w.y);
      window.CHRONO_ENGINE.enterEditorPreview(draft);
      return;
    }
    if (e.button === 1 || activeTool === 'pan') {
      isPanning = true;
      panLast = { x: e.clientX, y: e.clientY };
      return;
    }
    const w = window.CHRONO_ENGINE.screenToWorld(e.clientX, e.clientY);
    dragStart = w;
    dragCur = w;
  });

  window.addEventListener('mousemove', (e) => {
    if (!activeMode) return;
    if (isPanning && panLast) {
      window.CHRONO_ENGINE.panCamera(panLast.x - e.clientX, panLast.y - e.clientY);
      panLast = { x: e.clientX, y: e.clientY };
      return;
    }
    if (dragStart) {
      dragCur = window.CHRONO_ENGINE.screenToWorld(e.clientX, e.clientY);
    }
  });

  window.addEventListener('mouseup', () => {
    if (!activeMode) return;
    if (isPanning) {
      isPanning = false;
      panLast = null;
      return;
    }
    if (dragStart && dragCur) {
      placeRectOrPoint(dragStart.x, dragStart.y, dragCur.x, dragCur.y);
    }
    dragStart = null;
    dragCur = null;
  });

  // Touch support for placing/panning in Editor on Android
  canvas.addEventListener('touchstart', (e) => {
    if (!activeMode || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (activeTool === 'pan') {
      isPanning = true;
      panLast = { x: t.clientX, y: t.clientY };
    } else {
      const w = window.CHRONO_ENGINE.screenToWorld(t.clientX, t.clientY);
      dragStart = w;
      dragCur = w;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (!activeMode || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (isPanning && panLast) {
      window.CHRONO_ENGINE.panCamera(panLast.x - t.clientX, panLast.y - t.clientY);
      panLast = { x: t.clientX, y: t.clientY };
    } else if (dragStart) {
      dragCur = window.CHRONO_ENGINE.screenToWorld(t.clientX, t.clientY);
    }
  }, { passive: true });

  canvas.addEventListener('touchend', () => {
    if (!activeMode) return;
    if (isPanning) {
      isPanning = false;
      panLast = null;
      return;
    }
    if (dragStart && dragCur) {
      placeRectOrPoint(dragStart.x, dragStart.y, dragCur.x, dragCur.y);
    }
    dragStart = null;
    dragCur = null;
  });

  // UI Button Wiring
  function enterEditor() {
    activeMode = true;
    editorUI.classList.remove('hidden');
    editorTestWinModal.classList.add('hidden');
    renderPalette();
    window.CHRONO_ENGINE.enterEditorPreview(draft);
  }

  function exitEditorToMenu() {
    activeMode = false;
    editorUI.classList.add('hidden');
    editorSettingsModal.classList.add('hidden');
    editorShareModal.classList.add('hidden');
    editorTestWinModal.classList.add('hidden');
    window.CHRONO_ENGINE.returnToMenu();
  }

  document.getElementById('btnStartEditor').addEventListener('click', enterEditor);
  document.getElementById('btnEdExit').addEventListener('click', exitEditorToMenu);

  document.getElementById('btnEdTest').addEventListener('click', () => {
    activeMode = false;
    editorUI.classList.add('hidden');
    editorSettingsModal.classList.add('hidden');
    editorShareModal.classList.add('hidden');
    window.CHRONO_ENGINE.playCustomLevel(draft, true);
  });

  document.getElementById('btnEdSettings').addEventListener('click', () => {
    renderSettingsModal();
    editorSettingsModal.classList.remove('hidden');
  });

  document.getElementById('btnEdCloseSettings').addEventListener('click', () => {
    draft.name = edLevelName.value.trim() || 'Мой уровень';
    const [nw, nh] = edLevelSize.value.split('x').map(Number);
    if (nw && nh && (nw !== draft.width || nh !== draft.height)) {
      draft.width = nw;
      draft.height = nh;
      draft.platforms = makeBorders(nw, nh).concat(draft.platforms.filter((p) => !p._border));
      draft.portal.x = Math.min(nw - 80, draft.portal.x);
      draft.portal.y = Math.min(nh - 80, draft.portal.y);
    }
    window.CHRONO_ENGINE.setCheats({
      godMode: edChkGod.checked,
      noclip: edChkNoclip.checked,
      infCooldowns: edChkInf.checked
    });
    editorSettingsModal.classList.add('hidden');
    window.CHRONO_ENGINE.enterEditorPreview(draft);
  });

  document.getElementById('btnEdAbilNone').addEventListener('click', () => {
    draft.customAbilities = [];
    renderSettingsModal();
  });
  document.getElementById('btnEdAbilAll').addEventListener('click', () => {
    draft.customAbilities = window.ALL_ABILITIES.map((a) => a.key);
    renderSettingsModal();
  });
  document.getElementById('btnEdClearLevel').addEventListener('click', () => {
    draft = createBlankLevel();
    renderSettingsModal();
    window.CHRONO_ENGINE.enterEditorPreview(draft);
    showToast('Уровень очищен');
  });

  document.getElementById('btnEdShare').addEventListener('click', () => {
    renderShareModal();
    editorShareModal.classList.remove('hidden');
  });
  document.getElementById('btnEdCloseShare').addEventListener('click', () => {
    editorShareModal.classList.add('hidden');
  });

  document.getElementById('btnEdSaveLocal').addEventListener('click', () => {
    const shareId = encodeLevelId(draft);
    const list = loadSavedLevels();
    list.unshift({ name: draft.name, id: shareId, savedAt: Date.now() });
    saveSavedLevels(list.slice(0, 20));
    renderShareModal();
    showToast('Уровень сохранён!');
  });

  document.getElementById('btnEdCopyId').addEventListener('click', () => {
    navigator.clipboard?.writeText(edShareIdOutput.value).catch(() => {});
    showToast('ID уровня скопирован!');
  });

  document.getElementById('btnEdCopyLink').addEventListener('click', () => {
    const url = `${location.origin}${location.pathname}?lvl=${encodeURIComponent(edShareIdOutput.value)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast('Ссылка скопирована!');
  });

  document.getElementById('btnEdLoadId').addEventListener('click', () => {
    try {
      draft = decodeLevelId(edImportIdInput.value);
      editorShareModal.classList.add('hidden');
      window.CHRONO_ENGINE.enterEditorPreview(draft);
      showToast(`Загружен: ${draft.name}`);
    } catch (err) {
      showToast('Ошибка: неверный ID уровня');
    }
  });

  // Main Menu "ИГРАТЬ ПО ID"
  document.getElementById('btnStartById').addEventListener('click', () => {
    document.getElementById('startOverlay').classList.add('hidden');
    mainImportIdInput.value = '';
    loadByIdModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseLoadId').addEventListener('click', () => {
    loadByIdModal.classList.add('hidden');
    document.getElementById('startOverlay').classList.remove('hidden');
  });
  document.getElementById('btnPlayById').addEventListener('click', () => {
    try {
      const lvl = decodeLevelId(mainImportIdInput.value);
      loadByIdModal.classList.add('hidden');
      window.CHRONO_ENGINE.playCustomLevel(lvl, false);
    } catch {
      alert('Неверный ID уровня! Проверьте буквы и цифры.');
    }
  });
  document.getElementById('btnEditById').addEventListener('click', () => {
    try {
      draft = decodeLevelId(mainImportIdInput.value);
      loadByIdModal.classList.add('hidden');
      enterEditor();
    } catch {
      alert('Неверный ID уровня! Проверьте буквы и цифры.');
    }
  });

  // Editor Test Victory Modal
  document.getElementById('btnTestWinBack').addEventListener('click', enterEditor);
  document.getElementById('btnTestWinReplay').addEventListener('click', () => {
    editorTestWinModal.classList.add('hidden');
    window.CHRONO_ENGINE.playCustomLevel(draft, true);
  });

  // Public Editor API for game.js
  window.CHRONO_EDITOR = {
    enterEditor,
    onTestCleared(time, deaths) {
      document.getElementById('testWinStats').textContent = `Время: ${Math.floor(time)}с · Смертей: ${deaths}`;
      editorTestWinModal.classList.remove('hidden');
    },
    renderOverlay(ctx, camera, w, h) {
      // Snap preview while dragging
      if (dragStart && dragCur && activeTool !== 'erase' && activeTool !== 'pan') {
        const sx = snap(Math.min(dragStart.x, dragCur.x));
        const sy = snap(Math.min(dragStart.y, dragCur.y));
        const ex = snap(Math.max(dragStart.x, dragCur.x));
        const ey = snap(Math.max(dragStart.y, dragCur.y));
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        const rw = Math.max(20, ex - sx);
        const rh = Math.max(20, ey - sy);
        ctx.fillRect(sx, sy, rw, rh);
        ctx.strokeRect(sx, sy, rw, rh);
        ctx.restore();
      }
      // Subtle spawn & portal labels in editor
      ctx.save();
      ctx.font = '700 11px -apple-system, sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'center';
      ctx.fillText('СТАРТ', draft.spawn.x + 13, draft.spawn.y - 8);
      ctx.fillStyle = '#4ade80';
      ctx.fillText('ПОРТАЛ', draft.portal.x, draft.portal.y - 40);
      ctx.restore();
    },
    encodeLevelId,
    decodeLevelId
  };

  // Auto-open shared ?lvl=<ID> link if present in URL!
  const params = new URLSearchParams(location.search);
  const sharedLvl = params.get('lvl');
  if (sharedLvl) {
    try {
      const lvl = decodeLevelId(sharedLvl);
      setTimeout(() => window.CHRONO_ENGINE.playCustomLevel(lvl, false), 50);
    } catch {}
  }
})();
