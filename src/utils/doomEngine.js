export const SCREEN_W = 320;
export const SCREEN_H = 200;
const TEX_SIZE = 64;
const FOV = Math.PI / 3;

// 1: Techbase steel, 2: Dracula purple wall, 3: Hazard panel, 4: Server terminal, 5: Exit gate
export const E1M1_MAP = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 4, 1],
  [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 3, 0, 0, 0, 0, 3, 0, 2, 0, 0, 4, 0, 1],
  [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1],
  [1, 2, 2, 0, 2, 2, 0, 0, 2, 2, 2, 1, 1, 0, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 4, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 3, 0, 3, 0, 0, 0, 0, 3, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 2, 0, 2, 2, 0, 0, 0, 0, 0, 2, 2, 0, 2, 2, 1],
  [1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1],
  [1, 0, 4, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 5],
  [1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 5],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

const PALETTE = {
  '.': null,
  '#': '#21222c',
  'g': '#44475a',
  's': '#6272a4',
  'w': '#f8f8f2',
  'r': '#ff5555',
  'o': '#ffb86c',
  'y': '#f1fa8c',
  'p': '#bd93f9',
  'k': '#ff79c6',
  'c': '#8be9fd',
  'n': '#50fa7b'
};

const SPRITES = {
  imp: [
    '....rr....rr....',
    '....rro..orr....',
    '.....rrrrrr.....',
    '....ryrrrryr....',
    '....rrrrrrrr....',
    '.....rrwwrr.....',
    '...oorrrrrroo...',
    '..ooorrrrrrooo..',
    '..oo.rrrrrr.oo..',
    '.....rrrrrr.....',
    '....rrrrrrrr....',
    '....rrr..rrr....',
    '...rrr....rrr...',
    '...oo......oo...',
    '..##........##..',
    '................'
  ],
  impDead: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '.....rrrrrr.....',
    '...oorrrrrroo...',
    '..#rrrrrrrrrr#..',
    '.##rroorrrroor#.',
    '.##############.',
    '................'
  ],
  caco: [
    '.....pp..pp.....',
    '....pppppppp....',
    '...ppkkkkkkpp...',
    '..ppkkkkkkkkpp..',
    '..pkkwwnnwwkkp..',
    '..pkkwnnnnwkpp..',
    '..pkkwwnnwwkkp..',
    '..ppkkkkkkkkpp..',
    '..ppkwwwwwwkpp..',
    '...ppkrrrrkpp...',
    '....ppkkkkpp....',
    '...p.pppppp.p...',
    '..p...pppp...p..',
    '................',
    '................',
    '................'
  ],
  medkit: [
    '................',
    '................',
    '................',
    '....########....',
    '...#wwwwwwww#...',
    '...#wwwsswww#...',
    '...#wwsnnsww#...',
    '...#wsnnnnsw#...',
    '...#wwsnnsww#...',
    '...#wwwsswww#...',
    '...#wwwwwwww#...',
    '....########....',
    '................',
    '................',
    '................',
    '................'
  ],
  ammo: [
    '................',
    '................',
    '................',
    '................',
    '....########....',
    '...#oooooooo#...',
    '...#oyyoyyoo#...',
    '...#oyyoyyoo#...',
    '...#orrorroo#...',
    '...#oooooooo#...',
    '....########....',
    '................',
    '................',
    '................',
    '................',
    '................'
  ]
};

export function createWallTextures() {
  const textures = {};
  for (let type = 1; type <= 5; type++) {
    const pixels = new Array(TEX_SIZE * TEX_SIZE);
    for (let y = 0; y < TEX_SIZE; y++) {
      for (let x = 0; x < TEX_SIZE; x++) {
        let color = '#2f3241';
        const border = x === 0 || y === 0 || x === TEX_SIZE - 1 || y === TEX_SIZE - 1;
        const seam = x % 32 === 0 || y % 32 === 0;

        if (type === 1) {
          color = border || seam ? '#21222c' : ((x + y) % 16 === 0 ? '#44475a' : '#353849');
          if ((x === 6 || x === 57) && (y === 6 || y === 57)) color = '#6272a4';
        } else if (type === 2) {
          color = border ? '#21222c' : x % 8 < 2 ? '#44475a' : '#3b3355';
          if (y === 31 || y === 32) color = '#bd93f9';
        } else if (type === 3) {
          const stripe = ((x + y) >> 3) % 2 === 0;
          color = border ? '#21222c' : y >= 24 && y <= 38 ? (stripe ? '#ffb86c' : '#21222c') : '#383b4d';
        } else if (type === 4) {
          color = border ? '#21222c' : '#282a36';
          if (x > 10 && x < 54 && y > 12 && y < 44) {
            color = y % 6 === 0 && x % 4 !== 0 ? '#8be9fd' : '#1d2029';
          }
        } else if (type === 5) {
          color = border ? '#21222c' : '#1b3826';
          if (x > 14 && x < 50 && y > 10 && y < 54) {
            color = x % 6 === 0 || y === 12 || y === 52 ? '#50fa7b' : '#214d31';
          }
        }
        pixels[y * TEX_SIZE + x] = color;
      }
    }
    textures[type] = pixels;
  }
  return textures;
}

export function createInitialState() {
  const enemies = [
    { id: 1, kind: 'imp', x: 7.5, y: 2.5, hp: 40, maxHp: 40, alive: true, cooldown: 1.2, hitTimer: 0 },
    { id: 2, kind: 'caco', x: 13.5, y: 2.5, hp: 55, maxHp: 55, alive: true, cooldown: 1.5, hitTimer: 0 },
    { id: 3, kind: 'imp', x: 4.5, y: 7.5, hp: 40, maxHp: 40, alive: true, cooldown: 1.0, hitTimer: 0 },
    { id: 4, kind: 'caco', x: 11.5, y: 7.5, hp: 55, maxHp: 55, alive: true, cooldown: 1.4, hitTimer: 0 },
    { id: 5, kind: 'imp', x: 7.5, y: 12.5, hp: 40, maxHp: 40, alive: true, cooldown: 1.1, hitTimer: 0 },
    { id: 6, kind: 'caco', x: 13.5, y: 13.5, hp: 65, maxHp: 65, alive: true, cooldown: 1.0, hitTimer: 0 }
  ];

  const pickups = [
    { id: 'm1', kind: 'medkit', x: 1.5, y: 4.5, collected: false },
    { id: 'a1', kind: 'ammo', x: 9.5, y: 1.5, collected: false },
    { id: 'm2', kind: 'medkit', x: 2.5, y: 13.5, collected: false },
    { id: 'a2', kind: 'ammo', x: 13.5, y: 11.5, collected: false }
  ];

  return {
    player: {
      x: 1.8,
      y: 1.8,
      angle: 0,
      hp: 100,
      ammo: 24,
      kills: 0,
      totalEnemies: enemies.length,
      weaponRecoil: 0,
      muzzleFlash: 0,
      hurtFlash: 0,
      pickupFlash: 0,
      bobPhase: 0
    },
    enemies,
    pickups,
    status: 'playing',
    message: 'Find the green exit gate!',
    messageTimer: 3
  };
}

export function createSoundEngine() {
  let ctx = null;
  let muted = false;

  const getCtx = () => {
    if (muted || typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        try {
          ctx = new AudioCtor();
        } catch {
          return null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playTone = (freq, endFreq, duration, type = 'square', gainVal = 0.08) => {
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio failures
    }
  };

  return {
    isMuted: () => muted,
    setMuted: (val) => {
      muted = Boolean(val);
    },
    shoot: () => playTone(170, 45, 0.14, 'sawtooth', 0.11),
    hit: () => playTone(120, 40, 0.1, 'square', 0.07),
    hurt: () => playTone(95, 55, 0.16, 'sawtooth', 0.09),
    pickup: () => {
      playTone(520, 780, 0.08, 'square', 0.05);
    },
    win: () => {
      playTone(440, 880, 0.25, 'triangle', 0.09);
    },
    close: () => {
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    }
  };
}

function isBlocked(x, y) {
  const mx = Math.floor(x);
  const my = Math.floor(y);
  if (my < 0 || my >= E1M1_MAP.length || mx < 0 || mx >= E1M1_MAP[0].length) return true;
  return E1M1_MAP[my][mx] !== 0;
}

function moveWithCollision(entity, dx, dy, radius = 0.24) {
  const nextX = entity.x + dx;
  if (
    !isBlocked(nextX - radius, entity.y - radius) &&
    !isBlocked(nextX + radius, entity.y - radius) &&
    !isBlocked(nextX - radius, entity.y + radius) &&
    !isBlocked(nextX + radius, entity.y + radius)
  ) {
    entity.x = nextX;
  }

  const nextY = entity.y + dy;
  if (
    !isBlocked(entity.x - radius, nextY - radius) &&
    !isBlocked(entity.x + radius, nextY - radius) &&
    !isBlocked(entity.x - radius, nextY + radius) &&
    !isBlocked(entity.x + radius, nextY + radius)
  ) {
    entity.y = nextY;
  }
}

function hasLineOfSight(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const steps = Math.ceil(dist / 0.15);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (isBlocked(x1 + dx * t, y1 + dy * t)) return false;
  }
  return true;
}

function normalizeAngle(a) {
  let angle = a;
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function stepGame(state, input, dt, sound) {
  if (state.status !== 'playing') return;

  const p = state.player;
  p.weaponRecoil = Math.max(0, p.weaponRecoil - dt * 4.5);
  p.muzzleFlash = Math.max(0, p.muzzleFlash - dt * 10);
  p.hurtFlash = Math.max(0, p.hurtFlash - dt * 3.5);
  p.pickupFlash = Math.max(0, p.pickupFlash - dt * 3.5);
  if (state.messageTimer > 0) {
    state.messageTimer = Math.max(0, state.messageTimer - dt);
  }

  const rotSpeed = 2.4;
  if (input.turnLeft) p.angle -= rotSpeed * dt;
  if (input.turnRight) p.angle += rotSpeed * dt;

  const moveSpeed = input.sprint ? 4.4 : 3.0;
  let vx = 0;
  let vy = 0;
  if (input.forward) {
    vx += Math.cos(p.angle);
    vy += Math.sin(p.angle);
  }
  if (input.backward) {
    vx -= Math.cos(p.angle);
    vy -= Math.sin(p.angle);
  }
  if (input.strafeLeft) {
    vx += Math.sin(p.angle);
    vy -= Math.cos(p.angle);
  }
  if (input.strafeRight) {
    vx -= Math.sin(p.angle);
    vy += Math.cos(p.angle);
  }

  const len = Math.hypot(vx, vy);
  if (len > 0) {
    vx = (vx / len) * moveSpeed * dt;
    vy = (vy / len) * moveSpeed * dt;
    moveWithCollision(p, vx, vy, 0.24);
    p.bobPhase += dt * 10;
  }

  // Exit check (adjacent to tile 5)
  if (
    E1M1_MAP[Math.floor(p.y)]?.[Math.floor(p.x + 0.45)] === 5 ||
    E1M1_MAP[Math.floor(p.y)]?.[Math.floor(p.x - 0.45)] === 5 ||
    E1M1_MAP[Math.floor(p.y + 0.45)]?.[Math.floor(p.x)] === 5
  ) {
    state.status = 'won';
    state.message = 'E1M1 CLEARED!';
    state.messageTimer = 99;
    sound?.win();
    return;
  }

  // Shooting
  if (input.shoot && p.weaponRecoil <= 0.1) {
    if (p.ammo > 0) {
      p.ammo -= 1;
      p.weaponRecoil = 1;
      p.muzzleFlash = 1;
      sound?.shoot();

      const targets = state.enemies
        .filter((e) => e.alive)
        .map((e) => {
          const dist = Math.hypot(e.x - p.x, e.y - p.y);
          const angleTo = Math.atan2(e.y - p.y, e.x - p.x);
          const diff = Math.abs(normalizeAngle(angleTo - p.angle));
          return { enemy: e, dist, diff };
        })
        .filter((t) => t.diff < 0.22 && t.dist < 9.5 && hasLineOfSight(p.x, p.y, t.enemy.x, t.enemy.y))
        .sort((a, b) => a.dist - b.dist);

      if (targets.length > 0) {
        const hit = targets[0].enemy;
        hit.hp -= 25;
        hit.hitTimer = 0.16;
        sound?.hit();
        if (hit.hp <= 0) {
          hit.alive = false;
          p.kills += 1;
        }
      }
    } else {
      state.message = 'OUT OF AMMO!';
      state.messageTimer = 1.5;
    }
  }
  input.shoot = false;

  // Pickups
  for (const item of state.pickups) {
    if (item.collected) continue;
    if (Math.hypot(item.x - p.x, item.y - p.y) < 0.65) {
      if (item.kind === 'medkit' && p.hp < 100) {
        item.collected = true;
        p.hp = Math.min(100, p.hp + 25);
        p.pickupFlash = 1;
        state.message = '+25 HEALTH';
        state.messageTimer = 1.6;
        sound?.pickup();
      } else if (item.kind === 'ammo') {
        item.collected = true;
        p.ammo += 12;
        p.pickupFlash = 1;
        state.message = '+12 SHELLS';
        state.messageTimer = 1.6;
        sound?.pickup();
      }
    }
  }

  // Enemy AI
  for (const enemy of state.enemies) {
    if (!enemy.alive) continue;
    enemy.hitTimer = Math.max(0, enemy.hitTimer - dt);
    enemy.cooldown = Math.max(0, enemy.cooldown - dt);

    const dx = p.x - enemy.x;
    const dy = p.y - enemy.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 7.5 && hasLineOfSight(enemy.x, enemy.y, p.x, p.y)) {
      if (dist > 1.1) {
        const speed = enemy.kind === 'caco' ? 1.15 : 1.0;
        moveWithCollision(enemy, (dx / dist) * speed * dt, (dy / dist) * speed * dt, 0.25);
      }

      if (dist < 5.0 && enemy.cooldown <= 0) {
        enemy.cooldown = enemy.kind === 'caco' ? 1.6 : 1.3;
        const dmg = enemy.kind === 'caco' ? 10 : 7;
        p.hp = Math.max(0, p.hp - dmg);
        p.hurtFlash = 1;
        sound?.hurt();
        if (p.hp <= 0) {
          state.status = 'dead';
          state.message = 'YOU DIED';
          state.messageTimer = 99;
          return;
        }
      }
    }
  }
}

function drawSprite(ctx, spriteRows, xStart, yStart, size, zBuffer, dist, flashWhite = false) {
  const rows = spriteRows.length;
  const cols = spriteRows[0].length;
  const scale = size / rows;

  for (let sx = 0; sx < cols; sx++) {
    const screenX = Math.floor(xStart + sx * scale);
    const nextX = Math.floor(xStart + (sx + 1) * scale);
    const colW = Math.max(1, nextX - screenX);

    for (let cx = screenX; cx < screenX + colW; cx++) {
      if (cx < 0 || cx >= SCREEN_W || dist >= zBuffer[cx]) continue;

      for (let sy = 0; sy < rows; sy++) {
        const ch = spriteRows[sy][sx];
        const color = PALETTE[ch];
        if (!color) continue;
        const screenY = Math.floor(yStart + sy * scale);
        const colH = Math.max(1, Math.floor(yStart + (sy + 1) * scale) - screenY);
        ctx.fillStyle = flashWhite ? '#f8f8f2' : color;
        ctx.fillRect(cx, screenY, 1, colH);
      }
    }
  }
}

function drawWeapon(ctx, p) {
  const bobX = Math.sin(p.bobPhase) * 4;
  const bobY = Math.abs(Math.cos(p.bobPhase)) * 3 + p.weaponRecoil * 14;
  const cx = Math.floor(SCREEN_W / 2 + bobX);
  const by = Math.floor(SCREEN_H + bobY);

  if (p.muzzleFlash > 0.25) {
    ctx.fillStyle = '#f1fa8c';
    ctx.fillRect(cx - 14, by - 68, 28, 16);
    ctx.fillStyle = '#ffb86c';
    ctx.fillRect(cx - 22, by - 62, 44, 10);
    ctx.fillStyle = '#f8f8f2';
    ctx.fillRect(cx - 6, by - 64, 12, 10);
  }

  // Double barrel shotgun
  ctx.fillStyle = '#21222c';
  ctx.fillRect(cx - 12, by - 48, 24, 48);
  ctx.fillStyle = '#44475a';
  ctx.fillRect(cx - 9, by - 46, 7, 36);
  ctx.fillRect(cx + 2, by - 46, 7, 36);
  ctx.fillStyle = '#6272a4';
  ctx.fillRect(cx - 7, by - 46, 2, 34);
  ctx.fillRect(cx + 4, by - 46, 2, 34);
  ctx.fillStyle = '#ffb86c';
  ctx.fillRect(cx - 10, by - 14, 20, 14);
}

function drawMinimap(ctx, state) {
  const scale = 4;
  const ox = SCREEN_W - E1M1_MAP[0].length * scale - 6;
  const oy = 6;
  ctx.fillStyle = 'rgba(33, 34, 44, 0.85)';
  ctx.fillRect(ox - 2, oy - 2, E1M1_MAP[0].length * scale + 4, E1M1_MAP.length * scale + 4);

  for (let y = 0; y < E1M1_MAP.length; y++) {
    for (let x = 0; x < E1M1_MAP[0].length; x++) {
      const tile = E1M1_MAP[y][x];
      if (tile === 0) continue;
      ctx.fillStyle = tile === 5 ? '#50fa7b' : tile === 2 ? '#bd93f9' : '#6272a4';
      ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
    }
  }

  for (const e of state.enemies) {
    if (!e.alive) continue;
    ctx.fillStyle = '#ff5555';
    ctx.fillRect(ox + e.x * scale - 1, oy + e.y * scale - 1, 3, 3);
  }

  ctx.fillStyle = '#f1fa8c';
  ctx.fillRect(ox + state.player.x * scale - 1.5, oy + state.player.y * scale - 1.5, 3, 3);
}

export function renderFrame(ctx, state, textures, showMinimap = false) {
  const p = state.player;

  // Ceiling & Floor
  ctx.fillStyle = '#191a22';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H / 2);
  ctx.fillStyle = '#242632';
  ctx.fillRect(0, SCREEN_H / 2, SCREEN_W, SCREEN_H / 2);

  const zBuffer = new Float32Array(SCREEN_W);

  // Raycast walls
  for (let col = 0; col < SCREEN_W; col++) {
    const rayAngle = p.angle - FOV / 2 + (col / SCREEN_W) * FOV;
    const rayDirX = Math.cos(rayAngle);
    const rayDirY = Math.sin(rayAngle);

    let mapX = Math.floor(p.x);
    let mapY = Math.floor(p.y);

    const deltaDistX = Math.abs(1 / (rayDirX || 1e-6));
    const deltaDistY = Math.abs(1 / (rayDirY || 1e-6));

    let stepX;
    let sideDistX;
    if (rayDirX < 0) {
      stepX = -1;
      sideDistX = (p.x - mapX) * deltaDistX;
    } else {
      stepX = 1;
      sideDistX = (mapX + 1.0 - p.x) * deltaDistX;
    }

    let stepY;
    let sideDistY;
    if (rayDirY < 0) {
      stepY = -1;
      sideDistY = (p.y - mapY) * deltaDistY;
    } else {
      stepY = 1;
      sideDistY = (mapY + 1.0 - p.y) * deltaDistY;
    }

    let hit = 0;
    let side = 0;
    for (let i = 0; i < 32; i++) {
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      if (mapY < 0 || mapY >= E1M1_MAP.length || mapX < 0 || mapX >= E1M1_MAP[0].length) {
        hit = 1;
        break;
      }
      if (E1M1_MAP[mapY][mapX] > 0) {
        hit = E1M1_MAP[mapY][mapX];
        break;
      }
    }

    const rawDist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
    const perpDist = Math.max(0.1, rawDist * Math.cos(rayAngle - p.angle));
    zBuffer[col] = perpDist;

    const lineH = Math.min(SCREEN_H * 3, Math.floor(SCREEN_H / perpDist));
    const drawStart = Math.floor(-lineH / 2 + SCREEN_H / 2);

    const wallX = side === 0 ? p.y + rawDist * rayDirY : p.x + rawDist * rayDirX;
    const texX = Math.floor((wallX - Math.floor(wallX)) * TEX_SIZE) & (TEX_SIZE - 1);
    const tex = textures[hit] || textures[1];

    // Draw 4px vertical bands for crisp fast retro sampling
    const step = 4;
    for (let y = Math.max(0, drawStart); y < Math.min(SCREEN_H, drawStart + lineH); y += step) {
      const texY = Math.floor(((y - drawStart) / lineH) * TEX_SIZE) & (TEX_SIZE - 1);
      ctx.fillStyle = tex[texY * TEX_SIZE + texX];
      ctx.fillRect(col, y, 1, Math.min(step, SCREEN_H - y));
    }

    if (side === 1 || perpDist > 3.5) {
      const shade = Math.min(0.7, (side === 1 ? 0.22 : 0) + Math.max(0, (perpDist - 3.5) * 0.08));
      ctx.fillStyle = `rgba(18, 19, 26, ${shade.toFixed(2)})`;
      ctx.fillRect(col, Math.max(0, drawStart), 1, Math.min(SCREEN_H, lineH));
    }
  }

  // Collect and sort sprites back-to-front
  const entities = [
    ...state.pickups
      .filter((pk) => !pk.collected)
      .map((pk) => ({
        x: pk.x,
        y: pk.y,
        rows: SPRITES[pk.kind],
        scale: 0.55,
        flash: false
      })),
    ...state.enemies.map((e) => ({
      x: e.x,
      y: e.y,
      rows: e.alive ? SPRITES[e.kind] : SPRITES.impDead,
      scale: e.alive ? 0.85 : 0.6,
      flash: e.alive && e.hitTimer > 0
    }))
  ]
    .map((ent) => ({ ...ent, dist: Math.hypot(ent.x - p.x, ent.y - p.y) }))
    .sort((a, b) => b.dist - a.dist);

  for (const ent of entities) {
    if (ent.dist < 0.25) continue;
    const angleTo = normalizeAngle(Math.atan2(ent.y - p.y, ent.x - p.x) - p.angle);
    if (Math.abs(angleTo) > FOV * 0.75) continue;

    const screenX = (0.5 + angleTo / FOV) * SCREEN_W;
    const spriteSize = (SCREEN_H / ent.dist) * ent.scale;
    const xStart = screenX - spriteSize / 2;
    const yStart = SCREEN_H / 2 - spriteSize / 2 + (1 - ent.scale) * (SCREEN_H / ent.dist) * 0.4;
    drawSprite(ctx, ent.rows, xStart, yStart, spriteSize, zBuffer, ent.dist, ent.flash);
  }

  drawWeapon(ctx, p);

  // Crosshair
  ctx.fillStyle = 'rgba(248, 248, 242, 0.7)';
  ctx.fillRect(SCREEN_W / 2 - 3, SCREEN_H / 2, 7, 1);
  ctx.fillRect(SCREEN_W / 2, SCREEN_H / 2 - 3, 1, 7);

  if (showMinimap) drawMinimap(ctx, state);

  // Flashes
  if (p.hurtFlash > 0.05) {
    ctx.fillStyle = `rgba(255, 85, 85, ${(p.hurtFlash * 0.35).toFixed(2)})`;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  }
  if (p.pickupFlash > 0.05) {
    ctx.fillStyle = `rgba(80, 250, 123, ${(p.pickupFlash * 0.2).toFixed(2)})`;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  }

  // Banner / End State
  if (state.status !== 'playing') {
    ctx.fillStyle = 'rgba(33, 34, 44, 0.8)';
    ctx.fillRect(0, 68, SCREEN_W, 64);
    ctx.fillStyle = state.status === 'won' ? '#50fa7b' : '#ff5555';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, SCREEN_W / 2, 95);
    ctx.fillStyle = '#f8f8f2';
    ctx.font = '10px monospace';
    ctx.fillText(`KILLS: ${p.kills}/${p.totalEnemies}  ·  PRESS R TO RESTART`, SCREEN_W / 2, 116);
  } else if (state.messageTimer > 0 && state.message) {
    ctx.fillStyle = '#f1fa8c';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(state.message, 8, 14);
  }
}
