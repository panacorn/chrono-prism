// CHRONO PRISM — 3 Locations x 6 Levels = 18 Levels
// Each location has its own exclusive 3 abilities and distinct visual palette.

window.LOCATIONS = [
  {
    id: 1,
    name: 'Призматический разлом',
    subtitle: 'Реальность, Время и Гравитация',
    story: 'Древний ИИ «ПРИЗМА» раскололся на три нестабильных сектора. Войди в Разлом и стабилизируй фазовые узлы, пока реальность не схлопнулась.',
    palette: { bgTop: '#091128', bgAlt: '#160b24', accent: '#22d3ee', solidFill: '#182342', solidStroke: '#3b5284' },
    abilities: [
      { key: 'phase',  label: 'ФАЗА',  icon: '◈', colorClass: 'abil-cyan',   desc: 'Переключает мир между Цианом и Маджентой' },
      { key: 'anchor', label: 'ЯКОРЬ', icon: '⚓', colorClass: 'abil-gold',   desc: 'Ставит Эхо-двойника (держит плиты) и возвращает к нему' },
      { key: 'grav',   label: 'ГРАВ',  icon: '⇅', colorClass: 'abil-violet', desc: 'Переворачивает гравитацию (перезарядка на поверхности)' }
    ]
  },
  {
    id: 2,
    name: 'Хроно-стазис',
    subtitle: 'Рывок, Заморозка и Свап-куб',
    story: 'Разлом стабилизирован, но ядро времени застряло в петле. Старые модули отключены — активируй протокол Стазиса и прорвись к центру.',
    palette: { bgTop: '#061a19', bgAlt: '#171506', accent: '#10b981', solidFill: '#112a29', solidStroke: '#2dd4bf' },
    abilities: [
      { key: 'dash',   label: 'РЫВОК',  icon: '⚡', colorClass: 'abil-emerald', desc: 'Быстрый рывок сквозь хрупкие стены и лазеры' },
      { key: 'stasis', label: 'СТАЗИС', icon: '❄', colorClass: 'abil-amber',   desc: 'Замораживает платформы и импульсные лазеры на 3.5с' },
      { key: 'swap',   label: 'СВАП',   icon: '⇄', colorClass: 'abil-teal',    desc: 'Бросает Энерго-куб и меняет тебя с ним местами' }
    ]
  },
  {
    id: 3,
    name: 'Векторная цитадель',
    subtitle: 'Аэро-ступень, Гарпун и Призменный щит',
    story: 'Последний рубеж — Цитадель Архитектора. Без гарпуна, аэро-ступеней и щита сюда не пробраться. Верни свет в Сердце Призмы.',
    palette: { bgTop: '#0d102b', bgAlt: '#240b18', accent: '#f59e0b', solidFill: '#1e1b3a', solidStroke: '#818cf8' },
    abilities: [
      { key: 'aero',   label: 'СТУПЕНЬ', icon: '▬', colorClass: 'abil-sky',   desc: 'Создаёт под ногами временную платформу в воздухе' },
      { key: 'hook',   label: 'ГАРПУН',  icon: '⌖', colorClass: 'abil-gold',  desc: 'Притягивает к ближайшему магнитному узлу' },
      { key: 'shield', label: 'ЩИТ',     icon: '⛨', colorClass: 'abil-rose',  desc: 'Блокирует лазеры/турели и питает приёмники (2.2с)' }
    ]
  }
];

window.GAME_LEVELS = [
  // ======================== LOCATION 1 (Levels 1-6) ========================
  {
    id: 1, location: 1, name: 'Пробуждение фаз',
    width: 1550, height: 600,
    unlockedAbilities: [true, false, false],
    spawn: { x: 70, y: 460 },
    portal: { x: 1450, y: 270 },
    hints: [
      { x: 200, y: 410, text: 'A/D или ◀ ▶ — движение, Space — прыжок' },
      { x: 520, y: 380, text: 'Нажми [Способность 1 / ФАЗА], чтобы включить Циан-мост' },
      { x: 930, y: 205, text: 'Переключись на Мадженту, чтобы пройти сквозь Циан-стену' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1550, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 600, type: 'solid' },
      { x: 1520, y: 0, w: 30, h: 600, type: 'solid' },
      { x: 0, y: 540, w: 410, h: 60, type: 'solid' },
      { x: 450, y: 485, w: 135, h: 24, type: 'cyan' },
      { x: 635, y: 425, w: 135, h: 24, type: 'magenta' },
      { x: 820, y: 375, w: 230, h: 225, type: 'solid' },
      { x: 925, y: 32, w: 24, h: 343, type: 'cyan' },
      { x: 1105, y: 335, w: 120, h: 24, type: 'cyan' },
      { x: 1270, y: 295, w: 105, h: 24, type: 'magenta' },
      { x: 1400, y: 335, w: 120, h: 265, type: 'solid' }
    ],
    movingPlatforms: [],
    hazards: [
      { x: 410, y: 580, w: 410, h: 20, dir: 'up' },
      { x: 1050, y: 580, w: 350, h: 20, dir: 'up' }
    ],
    lasers: [], plates: [], gates: [],
    shards: [ { x: 515, y: 440 }, { x: 700, y: 380 }, { x: 1165, y: 290 } ]
  },

  {
    id: 2, location: 1, name: 'Эхо во времени',
    width: 1750, height: 660,
    unlockedAbilities: [true, true, false],
    spawn: { x: 70, y: 480 },
    checkpoints: [ { x: 650, y: 421 } ],
    portal: { x: 1645, y: 350 },
    hints: [
      { x: 250, y: 430, text: 'Поставь [ЯКОРЬ] на плиту, чтобы Эхо держало ворота открытыми' },
      { x: 700, y: 330, text: 'Поставь Якорь наверху, спрыгни в яму за осколком и вернись!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1750, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 660, type: 'solid' },
      { x: 1720, y: 0, w: 30, h: 660, type: 'solid' },
      { x: 0, y: 550, w: 560, h: 110, type: 'solid' },
      { x: 375, y: 475, w: 110, h: 20, type: 'cyan' },
      { x: 510, y: 32, w: 24, h: 378, type: 'solid' }, // wall above g1
      { x: 600, y: 455, w: 200, h: 205, type: 'solid' },
      // Deep recall pit (cannot jump straight out — 175px deep!)
      { x: 800, y: 615, w: 220, h: 45, type: 'solid' },
      { x: 865, y: 545, w: 90, h: 20, type: 'magenta' },
      // After pit
      { x: 1020, y: 440, w: 260, h: 220, type: 'solid' },
      { x: 1325, y: 420, w: 115, h: 22, type: 'cyan' },
      { x: 1480, y: 420, w: 240, h: 240, type: 'solid' },
      { x: 1520, y: 32, w: 24, h: 248, type: 'solid' } // wall above g2
    ],
    movingPlatforms: [],
    hazards: [
      { x: 560, y: 642, w: 40, h: 18, dir: 'up' },
      { x: 805, y: 597, w: 45, h: 18, dir: 'up' },
      { x: 970, y: 597, w: 45, h: 18, dir: 'up' },
      { x: 1280, y: 642, w: 200, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 1185, y: 32, w: 16, h: 408, phase: 'cyan' }
    ],
    plates: [
      { id: 'p1', x: 260, y: 540, w: 56, h: 10, gateId: 'g1' },
      { id: 'p2', x: 1085, y: 430, w: 56, h: 10, gateId: 'g2' }
    ],
    gates: [
      { id: 'g1', x: 510, y: 410, w: 24, h: 140 },
      { id: 'g2', x: 1520, y: 280, w: 24, h: 140 }
    ],
    shards: [ { x: 430, y: 430 }, { x: 910, y: 505 }, { x: 1380, y: 375 } ]
  },

  {
    id: 3, location: 1, name: 'Потолок — это пол',
    width: 1850, height: 680,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 500 },
    checkpoints: [ { x: 960, y: 466 } ],
    portal: { x: 1745, y: 125 },
    hints: [
      { x: 210, y: 455, text: 'Нажми [ГРАВ], чтобы перевернуть гравитацию!' },
      { x: 750, y: 180, text: 'Потолок защищён шипами — комбинируй Фазу и Гравитацию' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1850, h: 32, type: 'solid' },
      { x: 0, y: 648, w: 1850, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 680, type: 'solid' },
      { x: 1820, y: 0, w: 30, h: 680, type: 'solid' },

      { x: 30, y: 570, w: 380, h: 78, type: 'solid' },
      { x: 410, y: 220, w: 40, h: 428, type: 'solid' }, // tall wall -> forces ceiling

      // Ceiling route with obstacles
      { x: 410, y: 32, w: 500, h: 40, type: 'solid' },
      { x: 640, y: 120, w: 140, h: 24, type: 'cyan' },
      { x: 910, y: 32, w: 32, h: 330, type: 'magenta' },

      // Lower mid-room (sealed on ceiling with spikes + divider wall!)
      { x: 910, y: 500, w: 340, h: 148, type: 'solid' },
      { x: 1180, y: 32, w: 32, h: 260, type: 'solid' }, // blocks ceiling skip!
      { x: 1290, y: 420, w: 140, h: 24, type: 'cyan' },
      { x: 1470, y: 270, w: 140, h: 24, type: 'magenta' },
      { x: 1530, y: 32, w: 32, h: 170, type: 'solid' }, // blocks ceiling skip!

      // Portal alcove (must flip up from 1470 or 1640)
      { x: 1640, y: 32, w: 180, h: 40, type: 'solid' },
      { x: 1640, y: 205, w: 180, h: 40, type: 'solid' }
    ],
    movingPlatforms: [],
    hazards: [
      { x: 450, y: 630, w: 460, h: 18, dir: 'up' },
      { x: 520, y: 72, w: 90, h: 18, dir: 'down' },
      { x: 950, y: 32, w: 225, h: 18, dir: 'down' },
      { x: 1215, y: 32, w: 310, h: 18, dir: 'down' },
      { x: 1250, y: 630, w: 570, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 1080, y: 330, w: 16, h: 170, phase: 'cyan' }
    ],
    plates: [], gates: [],
    shards: [ { x: 710, y: 175 }, { x: 1080, y: 455 }, { x: 1540, y: 225 } ]
  },

  {
    id: 4, location: 1, name: 'Двойной замок',
    width: 1950, height: 700,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 520 },
    checkpoints: [ { x: 1085, y: 426 } ],
    portal: { x: 1835, y: 500 },
    hints: [
      { x: 260, y: 470, text: 'Оставь Якорь на потолочной плите, затем пройди закрытый коридор' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1950, h: 32, type: 'solid' },
      { x: 0, y: 668, w: 1950, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 700, type: 'solid' },
      { x: 1920, y: 0, w: 30, h: 700, type: 'solid' },

      // Left chamber
      { x: 30, y: 590, w: 480, h: 78, type: 'solid' },
      { x: 240, y: 130, w: 220, h: 28, type: 'solid' },
      { x: 560, y: 32, w: 24, h: 298, type: 'solid' }, // sealed above g4a!

      // Mid bridge + moving platform
      { x: 510, y: 480, w: 180, h: 188, type: 'solid' },
      { x: 1050, y: 460, w: 240, h: 208, type: 'solid' },
      { x: 1080, y: 155, w: 180, h: 24, type: 'cyan' },

      // Anti-skip corridor before portal: completely sealed from ceiling!
      { x: 1340, y: 380, w: 150, h: 24, type: 'magenta' },
      { x: 1550, y: 32, w: 24, h: 538, type: 'cyan' }, // full-height cyan barrier!
      { x: 1550, y: 570, w: 370, h: 98, type: 'solid' },
      { x: 1680, y: 32, w: 24, h: 398, type: 'solid' } // sealed above g4b!
    ],
    movingPlatforms: [
      { x: 730, y: 470, w: 120, h: 22, dx: 180, dy: 0, speed: 120, type: 'solid' }
    ],
    hazards: [
      { x: 690, y: 650, w: 360, h: 18, dir: 'up' },
      { x: 1290, y: 650, w: 260, h: 18, dir: 'up' },
      { x: 150, y: 32, w: 405, h: 18, dir: 'down' },
      { x: 590, y: 32, w: 440, h: 18, dir: 'down' },
      { x: 1290, y: 32, w: 255, h: 18, dir: 'down' }
    ],
    lasers: [
      { x: 1170, y: 290, w: 16, h: 170, phase: 'magenta' }
    ],
    plates: [
      { id: 'p4a', x: 320, y: 158, w: 60, h: 10, gateId: 'g4a' },
      { id: 'p4b', x: 1140, y: 450, w: 60, h: 10, gateId: 'g4b' }
    ],
    gates: [
      { id: 'g4a', x: 560, y: 330, w: 24, h: 150 },
      { id: 'g4b', x: 1680, y: 430, w: 24, h: 140 }
    ],
    shards: [ { x: 350, y: 205 }, { x: 860, y: 380 }, { x: 1170, y: 110 } ]
  },

  {
    id: 5, location: 1, name: 'Хроно-лабиринт',
    width: 2100, height: 740,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 560 },
    checkpoints: [ { x: 765, y: 266 } ],
    portal: { x: 1990, y: 200 },
    hints: [],
    platforms: [
      { x: 0, y: 0, w: 2100, h: 32, type: 'solid' },
      { x: 0, y: 708, w: 2100, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 740, type: 'solid' },
      { x: 2070, y: 0, w: 30, h: 740, type: 'solid' },

      { x: 30, y: 630, w: 320, h: 78, type: 'solid' },
      { x: 390, y: 560, w: 130, h: 24, type: 'cyan' },
      { x: 560, y: 490, w: 130, h: 24, type: 'magenta' },

      // Center tower + sealed top divider
      { x: 740, y: 300, w: 200, h: 408, type: 'solid' },
      { x: 740, y: 32, w: 200, h: 120, type: 'solid' },
      { x: 1050, y: 32, w: 28, h: 220, type: 'magenta' },

      { x: 990, y: 420, w: 140, h: 24, type: 'cyan' },
      { x: 1180, y: 320, w: 140, h: 24, type: 'magenta' },
      { x: 1370, y: 230, w: 180, h: 24, type: 'cyan' },

      // Lower recall vault (must drop in for p5 & shard #2!)
      { x: 1150, y: 580, w: 260, h: 128, type: 'solid' },

      { x: 1600, y: 360, w: 180, h: 24, type: 'solid' },
      // Completely sealed portal fortress around g5
      { x: 1840, y: 270, w: 230, h: 438, type: 'solid' },
      { x: 1870, y: 32, w: 24, h: 98, type: 'solid' } // sealed above g5!
    ],
    movingPlatforms: [
      { x: 1620, y: 540, w: 120, h: 22, dx: 0, dy: -210, speed: 125, type: 'magenta' }
    ],
    hazards: [
      { x: 350, y: 690, w: 390, h: 18, dir: 'up' },
      { x: 940, y: 690, w: 210, h: 18, dir: 'up' },
      { x: 1410, y: 690, w: 430, h: 18, dir: 'up' },
      { x: 200, y: 32, w: 535, h: 18, dir: 'down' },
      { x: 950, y: 32, w: 910, h: 18, dir: 'down' } // full ceiling spikes prevent ceiling skip!
    ],
    lasers: [
      { x: 830, y: 152, w: 18, h: 148, phase: 'cyan' },
      { x: 1450, y: 50, w: 18, h: 180, phase: 'magenta' }
    ],
    plates: [
      { id: 'p5', x: 1250, y: 570, w: 56, h: 10, gateId: 'g5' }
    ],
    gates: [
      { id: 'g5', x: 1870, y: 130, w: 24, h: 140 }
    ],
    shards: [ { x: 840, y: 230 }, { x: 1330, y: 530 }, { x: 1690, y: 310 } ]
  },

  {
    id: 6, location: 1, name: 'Сердце Призмы',
    width: 2250, height: 760,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 580 },
    checkpoints: [ { x: 760, y: 506 } ],
    portal: { x: 2135, y: 370 },
    hints: [
      { x: 190, y: 525, text: 'Финал Разлома! Поставь Якорь на плите и успей пройти к порталу!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 2250, h: 32, type: 'solid' },
      { x: 0, y: 728, w: 2250, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 760, type: 'solid' },
      { x: 2220, y: 0, w: 30, h: 760, type: 'solid' },

      { x: 30, y: 650, w: 280, h: 78, type: 'solid' },
      { x: 350, y: 560, w: 120, h: 22, type: 'cyan' },
      { x: 520, y: 220, w: 140, h: 22, type: 'magenta' },
      { x: 700, y: 140, w: 200, h: 28, type: 'solid' },
      { x: 720, y: 540, w: 220, h: 188, type: 'solid' },

      // Mid island with plate p6 (reachable distance to g6 within 12s!)
      { x: 1280, y: 500, w: 200, h: 228, type: 'solid' },
      { x: 1525, y: 440, w: 120, h: 22, type: 'cyan' },
      { x: 1690, y: 360, w: 120, h: 22, type: 'magenta' },
      { x: 1850, y: 300, w: 120, h: 22, type: 'cyan' },

      // Sealed portal room!
      { x: 2000, y: 440, w: 220, h: 288, type: 'solid' },
      { x: 2030, y: 32, w: 24, h: 268, type: 'solid' } // sealed above g6!
    ],
    movingPlatforms: [
      { x: 980, y: 520, w: 110, h: 22, dx: 160, dy: 0, speed: 125, type: 'cyan' },
      { x: 1140, y: 340, w: 110, h: 22, dx: 0, dy: -150, speed: 110, type: 'magenta' }
    ],
    hazards: [
      { x: 310, y: 710, w: 410, h: 18, dir: 'up' },
      { x: 940, y: 710, w: 340, h: 18, dir: 'up' },
      { x: 1480, y: 710, w: 520, h: 18, dir: 'up' },
      { x: 320, y: 32, w: 360, h: 18, dir: 'down' },
      { x: 910, y: 32, w: 1090, h: 18, dir: 'down' } // full ceiling spikes!
    ],
    lasers: [
      { x: 800, y: 168, w: 16, h: 180, phase: 'cyan' },
      { x: 1600, y: 240, w: 16, h: 200, phase: 'magenta' },
      { x: 1910, y: 50, w: 16, h: 250, phase: 'cyan' }
    ],
    plates: [
      { id: 'p6', x: 1360, y: 490, w: 56, h: 10, gateId: 'g6' }
    ],
    gates: [
      { id: 'g6', x: 2030, y: 300, w: 24, h: 140 }
    ],
    shards: [ { x: 800, y: 95 }, { x: 1195, y: 145 }, { x: 1910, y: 255 } ]
  },

  // ======================== LOCATION 2 (Levels 7-12): DASH, STASIS, SWAP ========================
  {
    id: 7, location: 2, name: 'Пробитие барьеров',
    width: 1650, height: 600,
    unlockedAbilities: [true, false, false],
    spawn: { x: 70, y: 450 },
    portal: { x: 1540, y: 340 },
    hints: [
      { x: 280, y: 410, text: 'Новые способности! [РЫВОК] пробивает зелёные хрупкие стены и перелетает ямы' },
      { x: 980, y: 330, text: 'Во время Рывка ты неуязвим к лазерам — прорвись сквозь луч!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1650, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 600, type: 'solid' },
      { x: 1620, y: 0, w: 30, h: 600, type: 'solid' },
      { x: 0, y: 520, w: 460, h: 80, type: 'solid' },
      { x: 350, y: 32, w: 24, h: 488, type: 'fragile' },
      // Wide gap requiring Dash! (250px > 220px jump)
      { x: 710, y: 480, w: 360, h: 120, type: 'solid' },
      { x: 1120, y: 440, w: 180, h: 160, type: 'solid' },
      { x: 1190, y: 32, w: 24, h: 408, type: 'fragile' },
      { x: 1420, y: 410, w: 200, h: 190, type: 'solid' }
    ],
    movingPlatforms: [],
    hazards: [
      { x: 460, y: 582, w: 250, h: 18, dir: 'up' },
      { x: 1070, y: 582, w: 50, h: 18, dir: 'up' },
      { x: 1300, y: 582, w: 120, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 930, y: 32, w: 18, h: 448, phase: 'all' }
    ],
    plates: [], gates: [],
    shards: [ { x: 580, y: 430 }, { x: 980, y: 435 }, { x: 1360, y: 370 } ]
  },

  {
    id: 8, location: 2, name: 'Замёрзший маятник',
    width: 1800, height: 640,
    unlockedAbilities: [true, true, false],
    spawn: { x: 70, y: 470 },
    checkpoints: [ { x: 800, y: 446 } ],
    portal: { x: 1690, y: 260 },
    hints: [
      { x: 310, y: 410, text: '[СТАЗИС] замораживает быстрые платформы и импульсные лазеры на 3.5с!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1800, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 640, type: 'solid' },
      { x: 1770, y: 0, w: 30, h: 640, type: 'solid' },
      { x: 0, y: 540, w: 360, h: 100, type: 'solid' },
      { x: 760, y: 480, w: 240, h: 160, type: 'solid' },
      { x: 870, y: 32, w: 24, h: 448, type: 'fragile' },
      { x: 1440, y: 330, w: 330, h: 310, type: 'solid' }
    ],
    movingPlatforms: [
      { x: 410, y: 500, w: 110, h: 22, dx: 210, dy: 0, speed: 240, type: 'solid' },
      { x: 1050, y: 480, w: 110, h: 22, dx: 230, dy: -150, speed: 250, type: 'solid' }
    ],
    hazards: [
      { x: 360, y: 622, w: 400, h: 18, dir: 'up' },
      { x: 1000, y: 622, w: 440, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 640, y: 32, w: 18, h: 480, phase: 'pulse', period: 2.2, duty: 0.6 },
      { x: 1260, y: 32, w: 18, h: 480, phase: 'pulse', period: 1.8, duty: 0.6 }
    ],
    plates: [], gates: [],
    shards: [ { x: 520, y: 445 }, { x: 930, y: 430 }, { x: 1320, y: 320 } ]
  },

  {
    id: 9, location: 2, name: 'Обмен материей',
    width: 1900, height: 680,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 510 },
    checkpoints: [ { x: 780, y: 486 } ],
    portal: { x: 1790, y: 240 },
    hints: [
      { x: 250, y: 455, text: '[СВАП] бросает Энерго-куб, а повторное нажатие меняет тебя с ним местами!' },
      { x: 1100, y: 410, text: 'Поставь куб на плиту — или закинь его на высокий уступ и свапнись!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1900, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 680, type: 'solid' },
      { x: 1870, y: 0, w: 30, h: 680, type: 'solid' },
      { x: 0, y: 580, w: 500, h: 100, type: 'solid' },
      // High ledge (170px high -> must throw Swap Cube up & Swap!)
      { x: 460, y: 410, w: 220, h: 30, type: 'solid' },
      { x: 520, y: 32, w: 24, h: 378, type: 'fragile' },
      // Mid room with plate
      { x: 740, y: 520, w: 360, h: 160, type: 'solid' },
      { x: 1040, y: 32, w: 24, h: 348, type: 'solid' }, // sealed above g9
      // Right chamber
      { x: 1140, y: 490, w: 240, h: 190, type: 'solid' },
      { x: 1450, y: 310, w: 420, h: 370, type: 'solid' } // high step (180px) -> Swap/Dash+Moving
    ],
    movingPlatforms: [
      { x: 1320, y: 410, w: 95, h: 20, dx: 0, dy: -90, speed: 160, type: 'solid' }
    ],
    hazards: [
      { x: 500, y: 662, w: 240, h: 18, dir: 'up' },
      { x: 1100, y: 662, w: 40, h: 18, dir: 'up' },
      { x: 1380, y: 662, w: 70, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 1580, y: 32, w: 18, h: 278, phase: 'pulse', period: 2.0, duty: 0.65 }
    ],
    plates: [
      { id: 'p9', x: 860, y: 510, w: 56, h: 10, gateId: 'g9' }
    ],
    gates: [
      { id: 'g9', x: 1040, y: 380, w: 24, h: 140 }
    ],
    cubeResets: [
      { x: 1160, y: 350, w: 20, h: 140 }
    ],
    shards: [ { x: 610, y: 365 }, { x: 960, y: 475 }, { x: 1670, y: 265 } ]
  },

  {
    id: 10, location: 2, name: 'Квантовый курьер',
    width: 2000, height: 700,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 520 },
    checkpoints: [ { x: 730, y: 356 } ],
    portal: { x: 1890, y: 250 },
    hints: [],
    platforms: [
      { x: 0, y: 0, w: 2000, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 700, type: 'solid' },
      { x: 1970, y: 0, w: 30, h: 700, type: 'solid' },
      { x: 0, y: 590, w: 400, h: 110, type: 'solid' },
      { x: 450, y: 490, w: 160, h: 24, type: 'solid' },
      { x: 670, y: 390, w: 260, h: 310, type: 'solid' },
      { x: 880, y: 32, w: 24, h: 358, type: 'fragile' },
      // Gap with horizontal + vertical movers
      { x: 1290, y: 460, w: 250, h: 240, type: 'solid' },
      { x: 1480, y: 32, w: 24, h: 288, type: 'solid' },
      { x: 1640, y: 320, w: 330, h: 380, type: 'solid' }
    ],
    movingPlatforms: [
      { x: 970, y: 430, w: 100, h: 20, dx: 180, dy: 0, speed: 220, type: 'solid' }
    ],
    hazards: [
      { x: 400, y: 682, w: 270, h: 18, dir: 'up' },
      { x: 930, y: 682, w: 360, h: 18, dir: 'up' },
      { x: 1540, y: 682, w: 100, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 525, y: 32, w: 18, h: 458, phase: 'pulse', period: 1.8, duty: 0.65 },
      { x: 1130, y: 32, w: 18, h: 480, phase: 'all' },
      { x: 1730, y: 32, w: 18, h: 288, phase: 'pulse', period: 1.6, duty: 0.7 }
    ],
    plates: [
      { id: 'p10', x: 1360, y: 450, w: 56, h: 10, gateId: 'g10' }
    ],
    gates: [
      { id: 'g10', x: 1480, y: 320, w: 24, h: 140 }
    ],
    cubeResets: [
      { x: 1560, y: 200, w: 20, h: 250 }
    ],
    shards: [ { x: 525, y: 445 }, { x: 1060, y: 385 }, { x: 1685, y: 275 } ]
  },

  {
    id: 11, location: 2, name: 'Сквозь импульс',
    width: 2100, height: 720,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 540 },
    checkpoints: [ { x: 1065, y: 396 } ],
    portal: { x: 1990, y: 220 },
    hints: [],
    platforms: [
      { x: 0, y: 0, w: 2100, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 720, type: 'solid' },
      { x: 2070, y: 0, w: 30, h: 720, type: 'solid' },
      { x: 0, y: 610, w: 320, h: 110, type: 'solid' },
      { x: 580, y: 550, w: 200, h: 170, type: 'solid' },
      { x: 720, y: 32, w: 24, h: 518, type: 'fragile' },
      { x: 1040, y: 430, w: 260, h: 290, type: 'solid' },
      { x: 1260, y: 32, w: 24, h: 258, type: 'solid' },
      { x: 1550, y: 340, w: 180, h: 24, type: 'solid' },
      { x: 1800, y: 290, w: 270, h: 430, type: 'solid' },
      { x: 1860, y: 32, w: 24, h: 258, type: 'fragile' }
    ],
    movingPlatforms: [
      { x: 350, y: 580, w: 100, h: 20, dx: 110, dy: 0, speed: 230, type: 'solid' },
      { x: 810, y: 510, w: 100, h: 20, dx: 100, dy: -80, speed: 220, type: 'solid' },
      { x: 1340, y: 400, w: 100, h: 20, dx: 100, dy: -50, speed: 240, type: 'solid' }
    ],
    hazards: [
      { x: 320, y: 702, w: 260, h: 18, dir: 'up' },
      { x: 780, y: 702, w: 260, h: 18, dir: 'up' },
      { x: 1300, y: 702, w: 500, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 460, y: 32, w: 18, h: 530, phase: 'pulse', period: 1.5, duty: 0.7 },
      { x: 960, y: 32, w: 18, h: 440, phase: 'all' },
      { x: 1640, y: 32, w: 18, h: 308, phase: 'pulse', period: 1.6, duty: 0.65 }
    ],
    plates: [
      { id: 'p11', x: 1120, y: 420, w: 56, h: 10, gateId: 'g11' }
    ],
    gates: [
      { id: 'g11', x: 1260, y: 290, w: 24, h: 140 }
    ],
    cubeResets: [
      { x: 1310, y: 220, w: 20, h: 200 }
    ],
    shards: [ { x: 650, y: 505 }, { x: 1190, y: 385 }, { x: 1710, y: 295 } ]
  },

  {
    id: 12, location: 2, name: 'Ядро Стазиса',
    width: 2250, height: 740,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 560 },
    checkpoints: [ { x: 1060, y: 486 } ],
    portal: { x: 2145, y: 210 },
    hints: [],
    platforms: [
      { x: 0, y: 0, w: 2250, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 740, type: 'solid' },
      { x: 2220, y: 0, w: 30, h: 740, type: 'solid' },
      { x: 0, y: 630, w: 280, h: 110, type: 'solid' },
      // Dash + Fragile chain
      { x: 520, y: 560, w: 220, h: 180, type: 'solid' },
      { x: 660, y: 32, w: 24, h: 528, type: 'fragile' },
      // Swap climb (160px high)
      { x: 790, y: 400, w: 200, h: 28, type: 'solid' },
      { x: 1040, y: 520, w: 240, h: 220, type: 'solid' },
      { x: 1240, y: 32, w: 24, h: 348, type: 'solid' },
      // Moving + laser gauntlet
      { x: 1620, y: 380, w: 200, h: 360, type: 'solid' },
      { x: 1740, y: 32, w: 24, h: 348, type: 'fragile' },
      { x: 1960, y: 280, w: 260, h: 460, type: 'solid' }
    ],
    movingPlatforms: [
      { x: 310, y: 600, w: 95, h: 20, dx: 100, dy: -40, speed: 240, type: 'solid' },
      { x: 1330, y: 490, w: 100, h: 20, dx: 180, dy: -100, speed: 250, type: 'solid' }
    ],
    hazards: [
      { x: 280, y: 722, w: 240, h: 18, dir: 'up' },
      { x: 740, y: 722, w: 300, h: 18, dir: 'up' },
      { x: 1280, y: 722, w: 340, h: 18, dir: 'up' },
      { x: 1820, y: 722, w: 140, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 430, y: 32, w: 18, h: 560, phase: 'all' },
      { x: 920, y: 32, w: 18, h: 368, phase: 'pulse', period: 1.5, duty: 0.7 },
      { x: 1470, y: 32, w: 18, h: 480, phase: 'pulse', period: 1.4, duty: 0.7 },
      { x: 1880, y: 32, w: 18, h: 340, phase: 'all' }
    ],
    plates: [
      { id: 'p12', x: 1110, y: 510, w: 56, h: 10, gateId: 'g12' }
    ],
    gates: [
      { id: 'g12', x: 1240, y: 380, w: 24, h: 140 }
    ],
    cubeResets: [
      { x: 1300, y: 220, w: 20, h: 250 }
    ],
    shards: [ { x: 890, y: 355 }, { x: 1185, y: 475 }, { x: 1690, y: 335 } ]
  },

  // ======================== LOCATION 3 (Levels 13-18): AERO, HOOK, SHIELD ========================
  {
    id: 13, location: 3, name: 'Воздушные ступени',
    width: 1700, height: 640,
    unlockedAbilities: [true, false, false],
    spawn: { x: 70, y: 490 },
    portal: { x: 1590, y: 190 },
    hints: [
      { x: 300, y: 440, text: 'Локация 3! [СТУПЕНЬ] создаёт под ногами временную платформу в воздухе' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1700, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 640, type: 'solid' },
      { x: 1670, y: 0, w: 30, h: 640, type: 'solid' },
      { x: 0, y: 560, w: 320, h: 80, type: 'solid' },
      { x: 640, y: 440, w: 240, h: 200, type: 'solid' },
      { x: 1190, y: 320, w: 160, h: 320, type: 'solid' },
      { x: 1450, y: 260, w: 220, h: 380, type: 'solid' }
    ],
    movingPlatforms: [],
    hazards: [
      { x: 320, y: 622, w: 320, h: 18, dir: 'up' },
      { x: 880, y: 622, w: 310, h: 18, dir: 'up' },
      { x: 1350, y: 622, w: 100, h: 18, dir: 'up' }
    ],
    lasers: [], plates: [], gates: [], grapplePoints: [], receptors: [],
    shards: [ { x: 480, y: 430 }, { x: 1030, y: 330 }, { x: 1270, y: 270 } ]
  },

  {
    id: 14, location: 3, name: 'Магнитный вектор',
    width: 2450, height: 680,
    unlockedAbilities: [true, true, false],
    spawn: { x: 70, y: 520 },
    checkpoints: [ { x: 825, y: 446 } ],
    portal: { x: 2330, y: 200 },
    hints: [
      { x: 310, y: 455, text: 'В красной зоне ступени заблокированы — жми [ГАРПУН]!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 2450, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 680, type: 'solid' },
      { x: 2420, y: 0, w: 30, h: 680, type: 'solid' },
      { x: 0, y: 590, w: 310, h: 90, type: 'solid' },
      { x: 780, y: 480, w: 240, h: 200, type: 'solid' },
      { x: 1480, y: 390, w: 240, h: 290, type: 'solid' },
      { x: 2050, y: 270, w: 370, h: 410, type: 'solid' }
    ],
    movingPlatforms: [],
    noAeroZones: [
      { x: 430, y: 400, w: 230, h: 262 },
      { x: 1120, y: 380, w: 260, h: 282 },
      { x: 1800, y: 340, w: 170, h: 322 }
    ],
    grapplePoints: [
      { x: 490, y: 330 },
      { x: 645, y: 295 },
      { x: 1180, y: 255 },
      { x: 1365, y: 210 },
      { x: 1885, y: 195 }
    ],
    hazards: [
      { x: 310, y: 662, w: 470, h: 18, dir: 'up' },
      { x: 1020, y: 662, w: 460, h: 18, dir: 'up' },
      { x: 1720, y: 662, w: 330, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 900, y: 32, w: 18, h: 280, phase: 'all' }
    ],
    plates: [], gates: [], receptors: [],
    shards: [ { x: 490, y: 375 }, { x: 1180, y: 300 }, { x: 1365, y: 255 }, { x: 1885, y: 240 } ]
  },

  {
    id: 15, location: 3, name: 'Отражение света',
    width: 1950, height: 680,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 520 },
    checkpoints: [ { x: 675, y: 486 } ],
    portal: { x: 1830, y: 450 },
    hints: [
      { x: 350, y: 450, text: 'Включи [ЩИТ] внутри лазера рядом с приёмником, чтобы зарядить его!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 1950, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 680, type: 'solid' },
      { x: 1920, y: 0, w: 30, h: 680, type: 'solid' },
      { x: 0, y: 590, w: 620, h: 90, type: 'solid' },
      { x: 540, y: 32, w: 24, h: 418, type: 'solid' },
      { x: 620, y: 520, w: 420, h: 160, type: 'solid' },
      { x: 1200, y: 440, w: 250, h: 240, type: 'solid' },
      { x: 1390, y: 32, w: 24, h: 268, type: 'solid' },
      { x: 1520, y: 520, w: 400, h: 160, type: 'solid' }
    ],
    movingPlatforms: [],
    grapplePoints: [
      { x: 1120, y: 240 }
    ],
    noAeroZones: [
      { x: 1085, y: 420, w: 70, h: 242 }
    ],
    hazards: [
      { x: 1040, y: 662, w: 160, h: 18, dir: 'up' },
      { x: 1450, y: 662, w: 70, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 380, y: 32, w: 18, h: 558, phase: 'all' },
      { x: 840, y: 32, w: 18, h: 488, phase: 'all' },
      { x: 1290, y: 32, w: 18, h: 408, phase: 'all' }
    ],
    receptors: [
      { id: 'r15a', x: 430, y: 510, w: 26, h: 44, gateId: 'g15a' },
      { id: 'r15b', x: 1335, y: 360, w: 26, h: 44, gateId: 'g15b' }
    ],
    plates: [],
    gates: [
      { id: 'g15a', x: 540, y: 450, w: 24, h: 140 },
      { id: 'g15b', x: 1390, y: 300, w: 24, h: 140 }
    ],
    shards: [ { x: 388, y: 460 }, { x: 848, y: 410 }, { x: 1120, y: 295 } ]
  },

  {
    id: 16, location: 3, name: 'Башня турелей',
    width: 2550, height: 720,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 560 },
    checkpoints: [ { x: 1110, y: 366 } ],
    portal: { x: 2440, y: 180 },
    hints: [],
    platforms: [
      { x: 0, y: 0, w: 2550, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 720, type: 'solid' },
      { x: 2520, y: 0, w: 30, h: 720, type: 'solid' },
      { x: 0, y: 630, w: 340, h: 90, type: 'solid' },
      { x: 580, y: 520, w: 260, h: 200, type: 'solid' },
      { x: 1080, y: 400, w: 260, h: 320, type: 'solid' },
      { x: 1270, y: 32, w: 24, h: 228, type: 'solid' },
      { x: 1680, y: 350, w: 240, h: 370, type: 'solid' },
      { x: 2220, y: 250, w: 300, h: 470, type: 'solid' }
    ],
    movingPlatforms: [
      { x: 1400, y: 380, w: 110, h: 20, dx: 130, dy: -60, speed: 125, type: 'solid' }
    ],
    noAeroZones: [
      { x: 420, y: 430, w: 80, h: 272 },
      { x: 920, y: 390, w: 80, h: 312 },
      { x: 2030, y: 340, w: 80, h: 362 }
    ],
    grapplePoints: [
      { x: 460, y: 310 },
      { x: 960, y: 210 },
      { x: 2070, y: 150 }
    ],
    hazards: [
      { x: 340, y: 702, w: 240, h: 18, dir: 'up' },
      { x: 840, y: 702, w: 240, h: 18, dir: 'up' },
      { x: 1340, y: 702, w: 340, h: 18, dir: 'up' },
      { x: 1920, y: 702, w: 300, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 710, y: 32, w: 18, h: 488, phase: 'all' },
      { x: 1180, y: 32, w: 18, h: 368, phase: 'all' },
      { x: 1810, y: 32, w: 18, h: 318, phase: 'all' }
    ],
    receptors: [
      { id: 'r16', x: 1220, y: 320, w: 26, h: 44, gateId: 'g16' }
    ],
    plates: [],
    gates: [
      { id: 'g16', x: 1270, y: 260, w: 24, h: 140 }
    ],
    shards: [ { x: 460, y: 365 }, { x: 960, y: 265 }, { x: 1810, y: 295 }, { x: 2070, y: 205 } ]
  },

  {
    id: 17, location: 3, name: 'Паутина векторов',
    width: 2150, height: 740,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 580 },
    checkpoints: [ { x: 1205, y: 426 } ],
    portal: { x: 2040, y: 200 },
    hints: [],
    platforms: [
      { x: 0, y: 0, w: 2150, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 740, type: 'solid' },
      { x: 2120, y: 0, w: 30, h: 740, type: 'solid' },
      { x: 0, y: 650, w: 260, h: 90, type: 'solid' },
      { x: 620, y: 520, w: 220, h: 220, type: 'solid' },
      { x: 1180, y: 460, w: 220, h: 280, type: 'solid' },
      { x: 1340, y: 32, w: 24, h: 288, type: 'solid' },
      { x: 1850, y: 270, w: 270, h: 470, type: 'solid' }
    ],
    movingPlatforms: [],
    grapplePoints: [
      { x: 380, y: 375 },
      { x: 540, y: 275 },
      { x: 980, y: 265 },
      { x: 1560, y: 230 },
      { x: 1740, y: 185 }
    ],
    noAeroZones: [
      { x: 390, y: 470, w: 100, h: 252 },
      { x: 960, y: 430, w: 100, h: 292 },
      { x: 1580, y: 390, w: 110, h: 332 }
    ],
    hazards: [
      { x: 260, y: 722, w: 360, h: 18, dir: 'up' },
      { x: 840, y: 722, w: 340, h: 18, dir: 'up' },
      { x: 1400, y: 722, w: 450, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 460, y: 32, w: 18, h: 660, phase: 'all' },
      { x: 740, y: 32, w: 18, h: 488, phase: 'all' },
      { x: 1270, y: 32, w: 18, h: 428, phase: 'all' },
      { x: 1650, y: 32, w: 18, h: 660, phase: 'all' }
    ],
    receptors: [
      { id: 'r17', x: 1300, y: 380, w: 26, h: 44, gateId: 'g17' }
    ],
    plates: [],
    gates: [
      { id: 'g17', x: 1340, y: 320, w: 24, h: 140 }
    ],
    shards: [ { x: 460, y: 290 }, { x: 980, y: 275 }, { x: 1650, y: 180 } ]
  },

  {
    id: 18, location: 3, name: 'Вершина Цитадели',
    width: 2850, height: 760,
    unlockedAbilities: [true, true, true],
    spawn: { x: 70, y: 600 },
    checkpoints: [ { x: 1215, y: 386 } ],
    portal: { x: 2740, y: 180 },
    hints: [
      { x: 230, y: 540, text: 'Финал Цитадели! Комбинируй Ступень, Гарпун и Щит!' }
    ],
    platforms: [
      { x: 0, y: 0, w: 2850, h: 32, type: 'solid' },
      { x: 0, y: 0, w: 30, h: 760, type: 'solid' },
      { x: 2820, y: 0, w: 30, h: 760, type: 'solid' },
      { x: 0, y: 670, w: 260, h: 90, type: 'solid' },
      { x: 580, y: 540, w: 240, h: 220, type: 'solid' },
      { x: 760, y: 32, w: 24, h: 368, type: 'solid' },
      { x: 1180, y: 420, w: 240, h: 340, type: 'solid' },
      { x: 1740, y: 330, w: 220, h: 430, type: 'solid' },
      { x: 1910, y: 32, w: 24, h: 158, type: 'solid' },
      { x: 2140, y: 360, w: 220, h: 400, type: 'solid' },
      { x: 2600, y: 250, w: 220, h: 510, type: 'solid' }
    ],
    movingPlatforms: [
      { x: 900, y: 470, w: 110, h: 20, dx: 150, dy: -50, speed: 120, type: 'solid' }
    ],
    noAeroZones: [
      { x: 380, y: 490, w: 80, h: 252 },
      { x: 1540, y: 390, w: 80, h: 352 },
      { x: 2440, y: 340, w: 80, h: 402 }
    ],
    grapplePoints: [
      { x: 400, y: 380 },
      { x: 1520, y: 210 },
      { x: 1660, y: 170 },
      { x: 2480, y: 140 }
    ],
    hazards: [
      { x: 260, y: 742, w: 320, h: 18, dir: 'up' },
      { x: 820, y: 742, w: 360, h: 18, dir: 'up' },
      { x: 1420, y: 742, w: 320, h: 18, dir: 'up' },
      { x: 1960, y: 742, w: 180, h: 18, dir: 'up' },
      { x: 2360, y: 742, w: 240, h: 18, dir: 'up' }
    ],
    lasers: [
      { x: 490, y: 32, w: 18, h: 680, phase: 'all' },
      { x: 690, y: 32, w: 18, h: 508, phase: 'all' },
      { x: 1300, y: 32, w: 18, h: 388, phase: 'all' },
      { x: 1590, y: 32, w: 18, h: 680, phase: 'all' },
      { x: 1840, y: 32, w: 18, h: 298, phase: 'all' },
      { x: 2250, y: 32, w: 18, h: 328, phase: 'all' }
    ],
    receptors: [
      { id: 'r18a', x: 720, y: 460, w: 26, h: 44, gateId: 'g18a' },
      { id: 'r18b', x: 1870, y: 250, w: 26, h: 44, gateId: 'g18b' }
    ],
    plates: [],
    gates: [
      { id: 'g18a', x: 760, y: 400, w: 24, h: 140 },
      { id: 'g18b', x: 1910, y: 190, w: 24, h: 140 }
    ],
    shards: [ { x: 400, y: 435 }, { x: 1300, y: 340 }, { x: 2250, y: 290 }, { x: 2480, y: 195 } ]
  }
];
