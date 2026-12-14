// CHRONO PRISM — Sandbox Level Editor v2: Undo/Redo, Multi-Select, 4-Way Rotation, Vertical Movers, Fun Tools, Per-Level Keybinds & Base62 ID
(() => {
  const GRID = 20;
  const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const STORAGE_KEY = 'cp_custom_levels';
  const MAX_HISTORY = 60;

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

  const PLAT_TYPES = ['solid', 'cyan', 'magenta', 'fragile', 'crumble'];
  const LASER_PHASES = ['all', 'cyan', 'magenta', 'pulse'];
  const DIRS = ['up', 'down', 'left', 'right'];

  function encodeLevelId(lvl) {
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
      hz: (lvl.hazards || []).map((h) => [
        Math.round(h.x), Math.round(h.y), Math.round(h.w), Math.round(h.h),
        Math.max(0, DIRS.indexOf(h.dir || 'up'))
      ]),
      ls: (lvl.lasers || []).map((l) => [
        Math.round(l.x), Math.round(l.y), Math.round(l.w), Math.round(l.h),
        Math.max(0, LASER_PHASES.indexOf(l.phase || 'all'))
      ]),
      gp: (lvl.grapplePoints || []).map((g) => [Math.round(g.x), Math.round(g.y)]),
      pt: (lvl.plates || []).map((t) => [Math.round(t.x), Math.round(t.y), t.gateId]),
      rc: (lvl.receptors || []).map((r) => [Math.round(r.x), Math.round(r.y), r.gateId]),
      gt: (lvl.gates || []).map((g) => [g.id, Math.round(g.x), Math.round(g.y), Math.round(g.w), Math.round(g.h)]),
      bn: (lvl.bounces || []).map((b) => [Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h), Math.max(0, DIRS.indexOf(b.dir || 'up'))]),
      bs: (lvl.boosts || []).map((b) => [Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h), b.dir === 'left' ? 1 : 0]),
      tp: (lvl.teleporters || []).map((t) => [Math.round(t.x), Math.round(t.y), t.pairId || 1])
    };
    if (lvl.customKeyMap && Object.keys(lvl.customKeyMap).length > 0) {
      compact.k = lvl.customKeyMap;
    }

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
      customKeyMap: (c.k && typeof c.k === 'object') ? c.k : {},
      spawn: { x: c.s[0], y: c.s[1] },
      portal: { x: c.p[0], y: c.p[1] },
      hints: [],
      platforms: plats,
      movingPlatforms: (c.mv || []).map((m) => ({ x: m[0], y: m[1], w: m[2], h: m[3], dx: m[4], dy: m[5], speed: m[6], type: PLAT_TYPES[m[7]] || 'solid' })),
      hazards: (c.hz || []).map((z) => ({ x: z[0], y: z[1], w: z[2], h: z[3], dir: DIRS[z[4]] || 'up' })),
      lasers: (c.ls || []).map((l) => ({ x: l[0], y: l[1], w: l[2], h: l[3], phase: LASER_PHASES[l[4]] || 'all', period: 2.0, duty: 0.6 })),
      grapplePoints: (c.gp || []).map((g) => ({ x: g[0], y: g[1] })),
      plates: (c.pt || []).map((t) => ({ id: 'pl_' + t[2], x: t[0], y: t[1], w: 56, h: 10, gateId: t[2] })),
      receptors: (c.rc || []).map((r) => ({ id: 'rc_' + r[2], x: r[0], y: r[1], w: 26, h: 44, gateId: r[2] })),
      gates: (c.gt || []).map((g) => ({ id: g[0], x: g[1], y: g[2], w: g[3], h: g[4] })),
      bounces: (c.bn || []).map((b) => ({ x: b[0], y: b[1], w: b[2], h: b[3], dir: DIRS[b[4]] || 'up' })),
      boosts: (c.bs || []).map((b) => ({ x: b[0], y: b[1], w: b[2], h: b[3], dir: b[4] ? 'left' : 'right' })),
      teleporters: (c.tp || []).map((t) => ({ x: t[0], y: t[1], pairId: t[2] || 1 })),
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
      customKeyMap: {},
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
      bounces: [],
      boosts: [],
      teleporters: [],
      shards: [ { x: 880, y: 420 } ],
      checkpoints: [],
      noAeroZones: []
    };
  }

  // Editor State
  let draft = createBlankLevel();
  let historyUndo = [];
  let historyRedo = [];
  let selected = []; // [{ kind, obj, dx0, dy0 }]
  let activeTool = 'solid';
  let toolDir = 'up'; // cycles up -> right -> down -> left
  const DIR_ARROWS = { up: '↑', right: '→', down: '↓', left: '←' };
  const ROTATE_ORDER = ['up', 'right', 'down', 'left'];

  let activeMode = false;
  let dragStart = null;
  let dragCur = null;
  let movingSelection = false;
  let moveOrigin = null;
  let isPanning = false;
  let panLast = null;
  let gateCounter = 1;
  let listeningAbilKey = null;

  const TOOLS = [
    { id: 'select',   label: 'Выбрать',   icon: '⬚' },
    { id: 'solid',    label: 'Блок',      icon: '■' },
    { id: 'cyan',     label: 'Циан',      icon: '◈' },
    { id: 'magenta',  label: 'Маджента',  icon: '◆' },
    { id: 'fragile',  label: 'Хрупкая',   icon: '▒' },
    { id: 'crumble',  label: 'Хруп.мост', icon: '▤' },
    { id: 'movingH',  label: 'Движ. ⇄',   icon: '⇄' },
    { id: 'movingV',  label: 'Движ. ⇅',   icon: '⇅' },
    { id: 'spike',    label: 'Шипы',      icon: '▲' },
    { id: 'bounce',   label: 'Батут',     icon: '⏫' },
    { id: 'boost',    label: 'Ускор.',    icon: '≫' },
    { id: 'teleport', label: 'Телепорт',  icon: '◎' },
    { id: 'laser',    label: 'Лазер',     icon: '┃' },
    { id: 'pulse',    label: 'Имп.Лазер', icon: '┆' },
    { id: 'grapple',  label: 'Гарпун',    icon: '⌖' },
    { id: 'shard',    label: 'Осколок',   icon: '✦' },
    { id: 'cp',       label: 'Чекпоинт',  icon: '⚑' },
    { id: 'plate',    label: 'Плита+Вор', icon: '⌸' },
    { id: 'receptor', label: 'Приём+Вор', icon: '⛨' },
    { id: 'spawn',    label: 'Старт',     icon: '▶' },
    { id: 'portal',   label: 'Портал',    icon: '◉' },
    { id: 'erase',    label: 'Ластик',    icon: '⌫' },
    { id: 'pan',      label: 'Камера',    icon: '✋' }
  ];

  // DOM Elements
  const editorUI = document.getElementById('editorUI');
  const editorPalette = document.getElementById('editorPalette');
  const editorSettingsModal = document.getElementById('editorSettingsModal');
  const editorShareModal = document.getElementById('editorShareModal');
  const editorTestWinModal = document.getElementById('editorTestWinModal');

  const btnEdUndo = document.getElementById('btnEdUndo');
  const btnEdRedo = document.getElementById('btnEdRedo');
  const btnEdRotate = document.getElementById('btnEdRotate');
  const btnEdDupSel = document.getElementById('btnEdDupSel');
  const btnEdDelSel = document.getElementById('btnEdDelSel');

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
    showToast._t = setTimeout(() => edStatusToast.classList.add('hidden'), 2400);
  }

  function snap(v) {
    return Math.round(v / GRID) * GRID;
  }

  function cloneDraft(d) {
    return JSON.parse(JSON.stringify(d));
  }

  function syncGateCounter() {
    let maxG = 0;
    for (const g of draft.gates || []) {
      const m = String(g.id).match(/(\d+)$/);
      if (m) maxG = Math.max(maxG, parseInt(m[1], 10));
    }
    gateCounter = Math.max(gateCounter, maxG + 1);
  }

  function pushHistory() {
    historyUndo.push(cloneDraft(draft));
    if (historyUndo.length > MAX_HISTORY) historyUndo.shift();
    historyRedo = [];
    updateToolbarButtons();
  }

  function undo() {
    if (historyUndo.length === 0) return;
    historyRedo.push(cloneDraft(draft));
    draft = historyUndo.pop();
    selected = [];
    syncGateCounter();
    updateToolbarButtons();
    window.CHRONO_ENGINE.enterEditorPreview(draft);
    showToast('Отменено');
  }

  function redo() {
    if (historyRedo.length === 0) return;
    historyUndo.push(cloneDraft(draft));
    draft = historyRedo.pop();
    selected = [];
    syncGateCounter();
    updateToolbarButtons();
    window.CHRONO_ENGINE.enterEditorPreview(draft);
    showToast('Повторено');
  }

  function updateToolbarButtons() {
    if (btnEdUndo) btnEdUndo.disabled = historyUndo.length === 0;
    if (btnEdRedo) btnEdRedo.disabled = historyRedo.length === 0;
    if (btnEdRotate) btnEdRotate.textContent = `↻ ${DIR_ARROWS[toolDir]}`;
    const hasSel = selected.length > 0;
    if (btnEdDupSel) btnEdDupSel.classList.toggle('hidden', !hasSel);
    if (btnEdDelSel) btnEdDelSel.classList.toggle('hidden', !hasSel);
  }

  function getObjectBounds(kind, obj) {
    if (kind === 'shard' || kind === 'grapple' || kind === 'teleport') {
      return { x: obj.x - 14, y: obj.y - 14, w: 28, h: 28 };
    }
    if (kind === 'cp') return { x: obj.x, y: obj.y, w: 26, h: 34 };
    return { x: obj.x, y: obj.y, w: obj.w || 26, h: obj.h || 34 };
  }

  function allSelectableEntries() {
    const out = [];
    (draft.platforms || []).forEach((o) => { if (!o._border) out.push({ kind: 'plat', arr: draft.platforms, obj: o }); });
    (draft.movingPlatforms || []).forEach((o) => out.push({ kind: 'moving', arr: draft.movingPlatforms, obj: o }));
    (draft.hazards || []).forEach((o) => out.push({ kind: 'hazard', arr: draft.hazards, obj: o }));
    (draft.lasers || []).forEach((o) => out.push({ kind: 'laser', arr: draft.lasers, obj: o }));
    (draft.grapplePoints || []).forEach((o) => out.push({ kind: 'grapple', arr: draft.grapplePoints, obj: o }));
    (draft.shards || []).forEach((o) => out.push({ kind: 'shard', arr: draft.shards, obj: o }));
    (draft.checkpoints || []).forEach((o) => out.push({ kind: 'cp', arr: draft.checkpoints, obj: o }));
    (draft.plates || []).forEach((o) => out.push({ kind: 'plate', arr: draft.plates, obj: o }));
    (draft.receptors || []).forEach((o) => out.push({ kind: 'receptor', arr: draft.receptors, obj: o }));
    (draft.gates || []).forEach((o) => out.push({ kind: 'gate', arr: draft.gates, obj: o }));
    (draft.bounces || []).forEach((o) => out.push({ kind: 'bounce', arr: draft.bounces, obj: o }));
    (draft.boosts || []).forEach((o) => out.push({ kind: 'boost', arr: draft.boosts, obj: o }));
    (draft.teleporters || []).forEach((o) => out.push({ kind: 'teleport', arr: draft.teleporters, obj: o }));
    return out;
  }

  function findEntryAt(wx, wy) {
    const entries = allSelectableEntries();
    for (let i = entries.length - 1; i >= 0; i--) {
      const e = entries[i];
      const b = getObjectBounds(e.kind, e.obj);
      if (wx >= b.x - 6 && wx <= b.x + b.w + 6 && wy >= b.y - 6 && wy <= b.y + b.h + 6) {
        return e;
      }
    }
    return null;
  }

  function selectInBox(x1, y1, x2, y2, additive) {
    const box = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(4, Math.abs(x2 - x1)), h: Math.max(4, Math.abs(y2 - y1)) };
    const hits = allSelectableEntries().filter((e) => {
      const b = getObjectBounds(e.kind, e.obj);
      return box.x < b.x + b.w && box.x + box.w > b.x && box.y < b.y + b.h && box.y + box.h > b.y;
    });
    if (!additive) selected = [];
    for (const h of hits) {
      if (!selected.some((s) => s.obj === h.obj)) selected.push(h);
    }
    updateToolbarButtons();
  }

  function deleteSelected() {
    if (selected.length === 0) return;
    pushHistory();
    for (const s of selected) {
      const idx = s.arr.indexOf(s.obj);
      if (idx >= 0) s.arr.splice(idx, 1);
    }
    selected = [];
    updateToolbarButtons();
    window.CHRONO_ENGINE.enterEditorPreview(draft);
    showToast('Выбранное удалено');
  }

  function duplicateSelected() {
    if (selected.length === 0) return;
    pushHistory();
    const newSel = [];
    for (const s of selected) {
      const copy = JSON.parse(JSON.stringify(s.obj));
      copy.x += 40;
      copy.y = Math.max(40, copy.y - 20);
      s.arr.push(copy);
      newSel.push({ kind: s.kind, arr: s.arr, obj: copy });
    }
    selected = newSel;
    updateToolbarButtons();
    window.CHRONO_ENGINE.enterEditorPreview(draft);
    showToast('Скопировано');
  }

  function rotateSelectedOrTool() {
    if (selected.length > 0) {
      let rotatedCount = 0;
      pushHistory();
      for (const s of selected) {
        if (s.kind === 'hazard') {
          const idx = ROTATE_ORDER.indexOf(s.obj.dir || 'up');
          const nextDir = ROTATE_ORDER[(idx + 1) % 4];
          const wasVert = s.obj.dir === 'left' || s.obj.dir === 'right';
          const isVert = nextDir === 'left' || nextDir === 'right';
          s.obj.dir = nextDir;
          if (wasVert !== isVert) {
            const len = Math.max(s.obj.w, s.obj.h);
            s.obj.w = isVert ? 18 : len;
            s.obj.h = isVert ? len : 18;
          }
          rotatedCount++;
        } else if (s.kind === 'bounce') {
          const idx = ROTATE_ORDER.indexOf(s.obj.dir || 'up');
          s.obj.dir = ROTATE_ORDER[(idx + 1) % 4];
          rotatedCount++;
        } else if (s.kind === 'boost') {
          s.obj.dir = s.obj.dir === 'left' ? 'right' : 'left';
          rotatedCount++;
        } else if (s.kind === 'moving') {
          const oldDx = s.obj.dx || 0;
          const oldDy = s.obj.dy || 0;
          s.obj.dx = -oldDy;
          s.obj.dy = oldDx;
          rotatedCount++;
        }
      }
      if (rotatedCount > 0) {
        window.CHRONO_ENGINE.enterEditorPreview(draft);
        showToast(`Повёрнуто: ${rotatedCount}`);
        return;
      } else {
        historyUndo.pop();
      }
    }
    const idx = ROTATE_ORDER.indexOf(toolDir);
    toolDir = ROTATE_ORDER[(idx + 1) % 4];
    updateToolbarButtons();
    showToast(`Направление: ${DIR_ARROWS[toolDir]}`);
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
        if (t.id !== 'select') {
          selected = [];
          updateToolbarButtons();
        }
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
    draft.customKeyMap = draft.customKeyMap || {};
    edAbilCount.textContent = `${sel.size} / ${window.ALL_ABILITIES.length}`;

    window.ALL_ABILITIES.forEach((ab, idx) => {
      const row = document.createElement('div');
      row.className = 'ed-abil-row';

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

      const keyBtn = document.createElement('button');
      keyBtn.type = 'button';
      keyBtn.className = `ed-key-btn ${listeningAbilKey === ab.key ? 'listening' : ''}`;
      const bound = draft.customKeyMap[ab.key];
      keyBtn.textContent = listeningAbilKey === ab.key
        ? '...'
        : (bound ? window.CHRONO_ENGINE.formatKeyCode(bound) : String(idx + 1));
      keyBtn.title = 'Назначить клавишу для этой способности в этом уровне';
      keyBtn.addEventListener('click', () => {
        listeningAbilKey = ab.key;
        renderSettingsModal();
      });

      row.appendChild(btn);
      row.appendChild(keyBtn);
      edAbilitiesGrid.appendChild(row);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (listeningAbilKey) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        delete draft.customKeyMap[listeningAbilKey];
      } else {
        draft.customKeyMap[listeningAbilKey] = e.code;
      }
      listeningAbilKey = null;
      renderSettingsModal();
      return;
    }

    if (!activeMode) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ') {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.code === 'KeyY') {
      e.preventDefault();
      redo();
      return;
    }
    if (e.code === 'KeyR' && !e.repeat) {
      e.preventDefault();
      rotateSelectedOrTool();
      return;
    }
    if ((e.code === 'Delete' || e.code === 'Backspace') && selected.length > 0) {
      e.preventDefault();
      deleteSelected();
      return;
    }
    if (e.code === 'Escape') {
      selected = [];
      activeTool = 'select';
      updateToolbarButtons();
      renderPalette();
    }
  }, true);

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
      edSavedList.innerHTML = '<div class="ed-empty">Сохранённых уровней пока нет. Нажми «Сохранить локально».</div>';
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
        pushHistory();
        draft = decodeLevelId(item.id);
        syncGateCounter();
        selected = [];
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

  function eraseAt(wx, wy) {
    const hit = findEntryAt(wx, wy);
    if (!hit) return false;
    pushHistory();
    const idx = hit.arr.indexOf(hit.obj);
    if (idx >= 0) hit.arr.splice(idx, 1);
    selected = selected.filter((s) => s.obj !== hit.obj);
    updateToolbarButtons();
    return true;
  }

  function placeRectOrPoint(x1, y1, x2, y2) {
    const sx = snap(Math.min(x1, x2));
    const sy = snap(Math.min(y1, y2));
    const ex = snap(Math.max(x1, x2));
    const ey = snap(Math.max(y1, y2));
    const dragged = (ex - sx >= 20) || (ey - sy >= 20);

    const cx = snap((x1 + x2) / 2);
    const cy = snap((y1 + y2) / 2);

    if (activeTool === 'erase') {
      eraseAt(x2, y2);
      window.CHRONO_ENGINE.enterEditorPreview(draft);
      return;
    }

    pushHistory();

    switch (activeTool) {
      case 'solid':
      case 'cyan':
      case 'magenta':
      case 'crumble': {
        const w = dragged ? Math.max(20, ex - sx) : 140;
        const h = dragged ? Math.max(20, ey - sy) : 20;
        draft.platforms.push({ x: dragged ? sx : snap(x2 - w / 2), y: dragged ? sy : snap(y2 - h / 2), w, h, type: activeTool });
        break;
      }
      case 'fragile': {
        const w = dragged ? Math.max(20, ex - sx) : 20;
        const h = dragged ? Math.max(20, ey - sy) : 140;
        draft.platforms.push({ x: dragged ? sx : snap(x2 - w / 2), y: dragged ? sy : snap(y2 - h / 2), w, h, type: 'fragile' });
        break;
      }
      case 'movingH':
      case 'movingV': {
        const dxDrag = snap(x2) - snap(x1);
        const dyDrag = snap(y2) - snap(y1);
        const hasPath = Math.hypot(dxDrag, dyDrag) >= 40;
        const dx = hasPath ? dxDrag : (activeTool === 'movingH' ? 160 : 0);
        const dy = hasPath ? dyDrag : (activeTool === 'movingV' ? -160 : 0);
        draft.movingPlatforms.push({ x: snap(x1 - 50), y: snap(y1 - 10), w: 100, h: 20, dx, dy, speed: 130, type: 'solid' });
        break;
      }
      case 'spike': {
        const isVert = toolDir === 'left' || toolDir === 'right';
        if (isVert) {
          const h = dragged ? Math.max(20, ey - sy) : 100;
          draft.hazards.push({ x: snap(x2 - 9), y: dragged ? sy : snap(y2 - h / 2), w: 18, h, dir: toolDir });
        } else {
          const w = dragged ? Math.max(20, ex - sx) : 100;
          draft.hazards.push({ x: dragged ? sx : snap(x2 - w / 2), y: snap(y2 - 9), w, h: 18, dir: toolDir });
        }
        break;
      }
      case 'bounce': {
        draft.bounces.push({ x: snap(x2 - 25), y: snap(y2 - 10), w: 50, h: 18, dir: toolDir });
        break;
      }
      case 'boost': {
        draft.boosts.push({ x: snap(x2 - 40), y: snap(y2 - 8), w: 80, h: 16, dir: toolDir === 'left' ? 'left' : 'right' });
        break;
      }
      case 'teleport': {
        const pairId = Math.floor((draft.teleporters.length) / 2) + 1;
        draft.teleporters.push({ x: snap(x2), y: snap(y2), pairId });
        if (draft.teleporters.length % 2 === 1) {
          draft.teleporters.push({ x: snap(x2 + 220), y: snap(y2), pairId });
        }
        break;
      }
      case 'laser':
      case 'pulse': {
        const h = dragged ? Math.max(20, ey - sy) : 160;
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
        syncGateCounter();
        const gid = 'eg' + (gateCounter++);
        draft.plates.push({ id: 'ep_' + gid, x: snap(x2 - 28), y: snap(y2 - 5), w: 56, h: 10, gateId: gid });
        draft.gates.push({ id: gid, x: snap(x2 + 100), y: snap(y2 - 135), w: 24, h: 140 });
        break;
      }
      case 'receptor': {
        syncGateCounter();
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
    }
    window.CHRONO_ENGINE.enterEditorPreview(draft);
  }

  // Canvas Interaction for Editor Mode
  const canvas = document.getElementById('gameCanvas');

  canvas.addEventListener('contextmenu', (e) => {
    if (activeMode) e.preventDefault();
  });

  function beginPointer(clientX, clientY, button = 0, shiftKey = false) {
    if (button === 2) {
      const w = window.CHRONO_ENGINE.screenToWorld(clientX, clientY);
      eraseAt(w.x, w.y);
      window.CHRONO_ENGINE.enterEditorPreview(draft);
      return;
    }
    if (button === 1 || activeTool === 'pan') {
      isPanning = true;
      panLast = { x: clientX, y: clientY };
      return;
    }
    const w = window.CHRONO_ENGINE.screenToWorld(clientX, clientY);
    if (activeTool === 'select') {
      const hit = findEntryAt(w.x, w.y);
      if (hit) {
        if (!selected.some((s) => s.obj === hit.obj)) {
          if (!shiftKey) selected = [];
          selected.push(hit);
          updateToolbarButtons();
        }
        pushHistory();
        movingSelection = true;
        moveOrigin = { x: snap(w.x), y: snap(w.y), items: selected.map((s) => ({ obj: s.obj, ox: s.obj.x, oy: s.obj.y })) };
        return;
      }
      if (!shiftKey) {
        selected = [];
        updateToolbarButtons();
      }
    }
    dragStart = w;
    dragCur = w;
  }

  function movePointer(clientX, clientY) {
    if (isPanning && panLast) {
      window.CHRONO_ENGINE.panCamera(panLast.x - clientX, panLast.y - clientY);
      panLast = { x: clientX, y: clientY };
      return;
    }
    const w = window.CHRONO_ENGINE.screenToWorld(clientX, clientY);
    if (movingSelection && moveOrigin) {
      const dx = snap(w.x) - moveOrigin.x;
      const dy = snap(w.y) - moveOrigin.y;
      for (const it of moveOrigin.items) {
        it.obj.x = it.ox + dx;
        it.obj.y = it.oy + dy;
      }
      window.CHRONO_ENGINE.enterEditorPreview(draft);
      return;
    }
    if (dragStart) dragCur = w;
  }

  function endPointer(shiftKey = false) {
    if (isPanning) {
      isPanning = false;
      panLast = null;
      return;
    }
    if (movingSelection) {
      movingSelection = false;
      moveOrigin = null;
      return;
    }
    if (dragStart && dragCur) {
      if (activeTool === 'select') {
        selectInBox(dragStart.x, dragStart.y, dragCur.x, dragCur.y, shiftKey);
      } else {
        placeRectOrPoint(dragStart.x, dragStart.y, dragCur.x, dragCur.y);
      }
    }
    dragStart = null;
    dragCur = null;
  }

  canvas.addEventListener('mousedown', (e) => {
    if (activeMode) beginPointer(e.clientX, e.clientY, e.button, e.shiftKey);
  });
  window.addEventListener('mousemove', (e) => {
    if (activeMode) movePointer(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', (e) => {
    if (activeMode) endPointer(e.shiftKey);
  });

  canvas.addEventListener('touchstart', (e) => {
    if (!activeMode || e.touches.length !== 1) return;
    beginPointer(e.touches[0].clientX, e.touches[0].clientY, 0, false);
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (!activeMode || e.touches.length !== 1) return;
    movePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  canvas.addEventListener('touchend', () => {
    if (activeMode) endPointer(false);
  });

  // UI Button Wiring
  function enterEditor() {
    activeMode = true;
    editorUI.classList.remove('hidden');
    editorTestWinModal.classList.add('hidden');
    updateToolbarButtons();
    renderPalette();
    window.CHRONO_ENGINE.enterEditorPreview(draft);
  }

  function exitEditorToMenu() {
    activeMode = false;
    selected = [];
    editorUI.classList.add('hidden');
    editorSettingsModal.classList.add('hidden');
    editorShareModal.classList.add('hidden');
    editorTestWinModal.classList.add('hidden');
    window.CHRONO_ENGINE.returnToMenu();
  }

  document.getElementById('btnStartEditor').addEventListener('click', enterEditor);
  document.getElementById('btnEdExit').addEventListener('click', exitEditorToMenu);
  if (btnEdUndo) btnEdUndo.addEventListener('click', undo);
  if (btnEdRedo) btnEdRedo.addEventListener('click', redo);
  if (btnEdRotate) btnEdRotate.addEventListener('click', rotateSelectedOrTool);
  if (btnEdDupSel) btnEdDupSel.addEventListener('click', duplicateSelected);
  if (btnEdDelSel) btnEdDelSel.addEventListener('click', deleteSelected);

  document.getElementById('btnEdTest').addEventListener('click', () => {
    activeMode = false;
    selected = [];
    editorUI.classList.add('hidden');
    editorSettingsModal.classList.add('hidden');
    editorShareModal.classList.add('hidden');
    window.CHRONO_ENGINE.playCustomLevel(draft, true);
  });

  document.getElementById('btnEdSettings').addEventListener('click', () => {
    listeningAbilKey = null;
    renderSettingsModal();
    editorSettingsModal.classList.remove('hidden');
  });

  document.getElementById('btnEdCloseSettings').addEventListener('click', () => {
    listeningAbilKey = null;
    pushHistory();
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
    pushHistory();
    draft = createBlankLevel();
    selected = [];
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
      pushHistory();
      draft = decodeLevelId(edImportIdInput.value);
      syncGateCounter();
      selected = [];
      editorShareModal.classList.add('hidden');
      window.CHRONO_ENGINE.enterEditorPreview(draft);
      showToast(`Загружен: ${draft.name}`);
    } catch {
      showToast('Ошибка: неверный ID уровня');
    }
  });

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
      pushHistory();
      draft = decodeLevelId(mainImportIdInput.value);
      syncGateCounter();
      selected = [];
      loadByIdModal.classList.add('hidden');
      enterEditor();
    } catch {
      alert('Неверный ID уровня! Проверьте буквы и цифры.');
    }
  });

  document.getElementById('btnTestWinBack').addEventListener('click', enterEditor);
  document.getElementById('btnTestWinReplay').addEventListener('click', () => {
    editorTestWinModal.classList.add('hidden');
    window.CHRONO_ENGINE.playCustomLevel(draft, true);
  });

  window.CHRONO_EDITOR = {
    enterEditor,
    onTestCleared(time, deaths) {
      document.getElementById('testWinStats').textContent = `Время: ${Math.floor(time)}с · Смертей: ${deaths}`;
      editorTestWinModal.classList.remove('hidden');
    },
    renderOverlay(ctx) {
      // Draw moving platform path vectors
      for (const m of draft.movingPlatforms || []) {
        ctx.save();
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(m.x + m.w / 2, m.y + m.h / 2);
        ctx.lineTo(m.x + m.w / 2 + (m.dx || 0), m.y + m.h / 2 + (m.dy || 0));
        ctx.stroke();
        ctx.restore();
      }

      // Draw selection highlights
      for (const s of selected) {
        const b = getObjectBounds(s.kind, s.obj);
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
        ctx.restore();
      }

      // Drag preview (marquee select or placement/path)
      if (dragStart && dragCur && activeTool !== 'erase' && activeTool !== 'pan') {
        ctx.save();
        if (activeTool === 'movingH' || activeTool === 'movingV') {
          ctx.strokeStyle = '#2dd4bf';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(snap(dragStart.x), snap(dragStart.y));
          ctx.lineTo(snap(dragCur.x), snap(dragCur.y));
          ctx.stroke();
        } else {
          const sx = snap(Math.min(dragStart.x, dragCur.x));
          const sy = snap(Math.min(dragStart.y, dragCur.y));
          const ex = snap(Math.max(dragStart.x, dragCur.x));
          const ey = snap(Math.max(dragStart.y, dragCur.y));
          ctx.strokeStyle = activeTool === 'select' ? '#fbbf24' : '#38bdf8';
          ctx.fillStyle = activeTool === 'select' ? 'rgba(251, 191, 36, 0.14)' : 'rgba(56, 189, 248, 0.18)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          const rw = Math.max(20, ex - sx);
          const rh = Math.max(20, ey - sy);
          ctx.fillRect(sx, sy, rw, rh);
          ctx.strokeRect(sx, sy, rw, rh);
        }
        ctx.restore();
      }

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

  const params = new URLSearchParams(location.search);
  const sharedLvl = params.get('lvl');
  if (sharedLvl) {
    try {
      const lvl = decodeLevelId(sharedLvl);
      setTimeout(() => window.CHRONO_ENGINE.playCustomLevel(lvl, false), 50);
    } catch {}
  }
})();
