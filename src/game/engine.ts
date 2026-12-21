import { soundEngine } from './audio';
import {
  ARCHITECT_ITEM_MAP,
  ARCHITECT_ITEMS,
  ARCHITECT_UPGRADE_POOL,
  ARENA_CONFIGS,
  ARENA_PADDING,
  BLOB_MADNESS_WAVES,
  CHARACTER_MAP,
  DANGER_MAP,
  GLOBAL_PLAYER_DMG_MULT,
  ITEM_MAP,
  MAX_WAVES,
  PLAYER_BINDINGS,
  PLAYER_IMAGE_SRC,
  REGULAR_ITEMS,
  STAT_UPGRADE_POOL,
  STRUCTURE_MAP,
  STRUCTURES,
  TIER_4_SCALING_ITEMS,
  TIER_COLORS,
  WEAPON_MAP,
  WEAPONS,
  computeActiveWeaponSets,
  computePlayerStats,
  createInitialArchitectTurret,
  getEffectiveWeaponStats,
  getWaveDuration,
  getWeaponPrice,
  getWeaponSellValue,
  getXpForLevel,
} from './data';
import {
  evaluateNewUnlocks,
  getActiveSaveSlot,
  getSaveSlotSummaries,
  loadSaveData,
  persistSaveData,
  resetSaveData,
  switchActiveSaveSlot,
} from './storage';
import {
  ArchitectItemId,
  ArchitectStatKey,
  ArchitectTurretState,
  ArenaObstacle,
  ArenaShape,
  CharacterId,
  DangerLevel,
  GameMode,
  GamePhase,
  HudSnapshot,
  LobbyConfig,
  OwnedWeapon,
  PlayerHudSnapshot,
  PlayerSlotIndex,
  PlayerStats,
  SaveData,
  SaveSlotIndex,
  ShopOffer,
  StatKey,
  StructureId,
  UnlockEvent,
  UpgradeChoice,
  WeaponId,
  WeaponTier,
} from './types';

type EnemyKind =
  | 'sprout'
  | 'mini_sprout'
  | 'wasp'
  | 'acorn'
  | 'spitter'
  | 'charger'
  | 'slime_melon'
  | 'shield_chestnut'
  | 'healer_mushroom'
  | 'splitter_pod'
  | 'sniper_firefly'
  // 5 Danger-exclusive enemies (D1–D5)
  | 'bramble_runner'
  | 'ember_beetle'
  | 'arc_wisp'
  | 'shadow_stalker'
  | 'void_sovereign'
  // Blob Madness exclusive Blobfish enemies (no standard enemies!)
  | 'guppy_blob'
  | 'jelly_puff'
  | 'chonk_blob'
  | 'zoomer_blob'
  | 'bubble_blob'
  | 'baby_blob'
  | 'elite'
  | 'boss';

interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  seedValue: number;
  hitFlash: number;
  wobble: number;
  facingAngle: number;
  stateTimer: number;
  attackCooldown: number;
  charging: boolean;
  chargeDirX: number;
  chargeDirY: number;
  chargeWindup: number;
  chillTimer: number;
  burnTimer: number;
  burnDps: number;
  burnOwnerSlot: PlayerSlotIndex | -1;
  aimAngle: number;
  aimingTimer: number;
  jumpPhase: number;
  phaseAlpha: number;
  // Boss state
  bossMoveIdx: number;
  bossLaserAngle: number;
  bossLaserTimer: number;
  bossAttackLabel: string;
}

interface SummonEntity {
  kind: 'turret' | 'tesla_pylon' | 'drone' | 'mega_turret';
  ownerSlot: PlayerSlotIndex;
  tier: WeaponTier;
  x: number;
  y: number;
  angle: number;
  cooldownTimer: number;
  mortarTimer: number;
  recoil: number;
  orbitAngle: number;
  damage: number;
  range: number;
  cooldown: number;
  chainCount: number;
  critMult: number;
  weaponId?: WeaponId;
}

interface DeployedStructure {
  id: StructureId;
  ownerSlot: PlayerSlotIndex;
  x: number;
  y: number;
  timer: number;
  pulseAnim: number;
}

interface Landmine {
  ownerSlot: PlayerSlotIndex;
  x: number;
  y: number;
  damage: number;
  radius: number;
  armTimer: number;
  life: number;
}

interface GroundPool {
  fromPlayer: boolean;
  ownerSlot: PlayerSlotIndex | -1;
  x: number;
  y: number;
  radius: number;
  dps: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  color: string;
  slowPct?: number;
  isSlimeTrail?: boolean;
}

interface BeamEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  accent: string;
  width: number;
  life: number;
  maxLife: number;
}

interface DelayedSlash {
  ownerSlot: PlayerSlotIndex;
  x: number;
  y: number;
  angle: number;
  arcWidth: number;
  range: number;
  damage: number;
  knockback: number;
  critMult: number;
  timer: number;
}

interface DelayedMortar {
  fromPlayer: boolean;
  ownerSlot: PlayerSlotIndex | -1;
  x: number;
  y: number;
  radius: number;
  damage: number;
  timer: number;
  duration: number;
  color: string;
}

interface SpawnTelegraph {
  x: number;
  y: number;
  kind: EnemyKind;
  timer: number;
  duration: number;
}

interface Projectile {
  fromPlayer: boolean;
  fromEngineering?: boolean;
  ownerSlot: PlayerSlotIndex | -1;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  color: string;
  accent: string;
  knockback: number;
  bounces: number;
  pierce: number;
  aoeRadius: number;
  chillDuration: number;
  burnDuration?: number;
  burnDps?: number;
  chainArcs?: number;
  homing?: boolean;
  boomerang?: boolean;
  returning?: boolean;
  spin?: number;
  crit: boolean;
  hitIds: Set<number>;
  weaponId?: WeaponId;
  targetX?: number;
  targetY?: number;
  startX?: number;
  startY?: number;
  flightTime?: number;
  elapsed?: number;
  isBossOrb?: boolean;
}

interface SlashArc {
  x: number;
  y: number;
  angle: number;
  arcWidth: number;
  range: number;
  color: string;
  accent: string;
  life: number;
  maxLife: number;
}

interface Pickup {
  id: number;
  kind: 'seed' | 'berry' | 'crate';
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  magnetized: boolean;
  age: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape: 'circle' | 'seed' | 'ring';
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface GroundProp {
  rx: number;
  ry: number;
  kind: 'clover' | 'pebble' | 'tuft' | 'flower' | 'bush' | 'coral' | 'bubble' | 'shard' | 'lantern';
  size: number;
  angle: number;
  color: string;
}

interface PlayerState {
  slot: PlayerSlotIndex;
  characterId: CharacterId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  bodyScale: number;
  radius: number;
  walkAnim: number;
  hp: number;
  shieldHp: number;
  alive: boolean;
  invulnTimer: number;
  hitFlash: number;
  regenAccum: number;
  dashCooldown: number;
  dashCooldownTimer: number;
  dashActiveTimer: number;
  dashSurgeTimer: number;
  dashDirX: number;
  dashDirY: number;
  bomberPulseTimer: number;
  medicPulseTimer: number;
  kills: number;
  damageTaken: number;
  dodgesCount: number;
  vampireKillAccum: number;
  vampireHpGained: number;
  tempWaveMeleeBonus: number;
  levelUpBonus: Partial<PlayerStats>;
  itemCounts: Record<string, number>;
  structureCounts: Record<string, number>;
  architectTurret: ArchitectTurretState | null;
  stats: PlayerStats;
  weapons: OwnedWeapon[];
  pendingLevelUps: number;
  levelUpChoices: UpgradeChoice[];
  levelUpRerollCost: number;
  shopOffers: ShopOffer[];
  shopRerollCost: number;
  slimeTrailTimer?: number;
  lastSlimeX?: number;
  lastSlimeY?: number;
}

const uid = (() => {
  let n = 1;
  return () => `u_${n++}`;
})();

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

function randRange(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function distSq(ax: number, ay: number, bx: number, by: number) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function resolveCircleObstacle(cx: number, cy: number, r: number, ob: ArenaObstacle): { x: number; y: number } {
  const closestX = clamp(cx, ob.x, ob.x + ob.w);
  const closestY = clamp(cy, ob.y, ob.y + ob.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return { x: cx, y: cy };
  if (d2 > 0.0001) {
    const d = Math.sqrt(d2);
    return { x: closestX + (dx / d) * r, y: closestY + (dy / d) * r };
  }
  const left = cx - ob.x;
  const right = ob.x + ob.w - cx;
  const top = cy - ob.y;
  const bottom = ob.y + ob.h - cy;
  const m = Math.min(left, right, top, bottom);
  if (m === left) return { x: ob.x - r, y: cy };
  if (m === right) return { x: ob.x + ob.w + r, y: cy };
  if (m === top) return { x: cx, y: ob.y - r };
  return { x: cx, y: ob.y + ob.h + r };
}

export class MelonCatEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onSnapshot: (snap: HudSnapshot) => void;

  private rafId = 0;
  private lastTime = 0;
  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;

  private arenaShape: ArenaShape = 'standard';
  private arenaW = ARENA_CONFIGS.standard.width;
  private arenaH = ARENA_CONFIGS.standard.height;
  private arenaCircular = false;
  private obstacles: ArenaObstacle[] = [];

  private playerImg: HTMLImageElement | null = null;
  private playerImgLoaded = false;

  private keys = new Set<string>();
  private touchActive = false;
  private touchOriginX = 0;
  private touchOriginY = 0;
  private touchVecX = 0;
  private touchVecY = 0;

  private phase: GamePhase = 'TITLE';
  private activeSaveSlot: SaveSlotIndex = 0;
  private save: SaveData;
  private lobby: LobbyConfig;
  private danger: DangerLevel = 0;
  private wave = 1;
  private isEndless = false;
  private isBossWave = false;
  private waveDuration = 22;
  private waveTimeLeft = 22;
  private runTimeSec = 0;
  private level = 1;
  private xp = 0;
  private xpToNext = 18;
  private seeds = 22;
  private bagSeeds = 0;
  private totalKills = 0;
  private spawnTimer = 0.6;
  private bossSpawnedThisWave = false;
  private eliteSpawnedThisWave = false;
  private screenShake = 0;
  private nextEnemyId = 1;
  private nextPickupId = 1;
  private snapshotTimer = 0;
  private toastText: string | null = null;
  private toastTimer = 0;
  private recentUnlocks: UnlockEvent[] = [];
  private isNewBestWave = false;

  private players: PlayerState[] = [];
  private demoPlayer: PlayerState;
  private demoTimer = 0;

  private enemies: Enemy[] = [];
  private summons: SummonEntity[] = [];
  private deployedStructures: DeployedStructure[] = [];
  private landmines: Landmine[] = [];
  private pools: GroundPool[] = [];
  private beams: BeamEffect[] = [];
  private delayedSlashes: DelayedSlash[] = [];
  private delayedMortars: DelayedMortar[] = [];
  private telegraphs: SpawnTelegraph[] = [];
  private projectiles: Projectile[] = [];
  private slashes: SlashArc[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];
  private props: GroundProp[] = [];

  constructor(canvas: HTMLCanvasElement, onSnapshot: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context');
    this.ctx = ctx;
    this.onSnapshot = onSnapshot;

    this.activeSaveSlot = getActiveSaveSlot();
    this.save = loadSaveData(this.activeSaveSlot);
    soundEngine.setMusicMuted(this.save.musicMuted || this.save.muted);
    soundEngine.setSfxMuted(this.save.sfxMuted || this.save.muted);

    this.lobby = {
      mode: 'standard',
      playerCount: this.save.lastPlayerCount,
      danger: this.save.lastDanger,
      slots: [0, 1, 2, 3].map((i) => ({
        characterId: this.save.lastSlotCharacters[i],
        startingWeapon: this.save.lastSlotWeapons[i],
      })),
    };
    this.danger = this.lobby.danger;

    const p1Def = CHARACTER_MAP[this.lobby.slots[0].characterId];
    this.applyArenaShape(p1Def.arenaShape ?? 'standard');
    this.demoPlayer = this.createPlayerState(0, p1Def.id, this.lobby.slots[0].startingWeapon);

    this.loadPlayerImage();
    this.generateGroundProps();
    this.handleResize();

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);

    this.emitSnapshot();
  }

  private applyArenaShape(shape: ArenaShape) {
    const cfg = ARENA_CONFIGS[shape];
    this.arenaShape = shape;
    this.arenaW = cfg.width;
    this.arenaH = cfg.height;
    this.arenaCircular = Boolean(cfg.circular);
    this.obstacles = cfg.obstacles.map((o) => ({ ...o }));
  }

  private clampToArena(x: number, y: number, r: number): { x: number; y: number } {
    let nx = x;
    let ny = y;
    if (this.arenaCircular) {
      const cx = this.arenaW / 2;
      const cy = this.arenaH / 2;
      const maxRx = this.arenaW / 2 - ARENA_PADDING - r;
      const maxRy = this.arenaH / 2 - ARENA_PADDING - r;
      const dx = (nx - cx) / Math.max(1, maxRx);
      const dy = (ny - cy) / Math.max(1, maxRy);
      const d = Math.hypot(dx, dy);
      if (d > 1) {
        nx = cx + (dx / d) * maxRx;
        ny = cy + (dy / d) * maxRy;
      }
    } else {
      nx = clamp(nx, ARENA_PADDING + r, this.arenaW - ARENA_PADDING - r);
      ny = clamp(ny, ARENA_PADDING + r, this.arenaH - ARENA_PADDING - r);
    }
    for (const ob of this.obstacles) {
      const res = resolveCircleObstacle(nx, ny, r, ob);
      nx = res.x;
      ny = res.y;
    }
    return { x: nx, y: ny };
  }

  private isOutsideArena(x: number, y: number, pad: number): boolean {
    if (this.arenaCircular) {
      const cx = this.arenaW / 2;
      const cy = this.arenaH / 2;
      const rx = this.arenaW / 2 - pad;
      const ry = this.arenaH / 2 - pad;
      return Math.hypot((x - cx) / rx, (y - cy) / ry) > 1;
    }
    return x < pad || x > this.arenaW - pad || y < pad || y > this.arenaH - pad;
  }

  private loadPlayerImage() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.playerImg = img;
      this.playerImgLoaded = true;
    };
    img.src = PLAYER_IMAGE_SRC;
  }

  private getActiveMaxWaves(): number {
    return this.lobby.mode === 'blob_madness' ? BLOB_MADNESS_WAVES : MAX_WAVES;
  }

  private generateGroundProps() {
    this.props = [];
    for (let i = 0; i < 110; i++) {
      const r = Math.random();
      const kind: GroundProp['kind'] =
        r < 0.22
          ? 'bush'
          : r < 0.38
            ? 'flower'
            : r < 0.52
              ? 'pebble'
              : r < 0.66
                ? 'tuft'
                : r < 0.78
                  ? 'coral'
                  : r < 0.88
                    ? 'bubble'
                    : r < 0.94
                      ? 'shard'
                      : 'lantern';
      this.props.push({
        rx: 0.05 + Math.random() * 0.9,
        ry: 0.05 + Math.random() * 0.9,
        kind,
        size:
          kind === 'bush'
            ? randRange(18, 30)
            : kind === 'coral'
              ? randRange(14, 24)
              : kind === 'bubble'
                ? randRange(8, 18)
                : kind === 'pebble'
                  ? randRange(5, 11)
                  : randRange(9, 16),
        angle: Math.random() * Math.PI * 2,
        color:
          kind === 'flower'
            ? Math.random() < 0.5
              ? '#f4d36a'
              : '#ff96c0'
            : kind === 'pebble'
              ? '#73796d'
              : '#4a7a42',
      });
    }
  }

  private handleResize = () => {
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    this.viewW = Math.max(320, rect.width);
    this.viewH = Math.max(320, rect.height);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.canvas.style.width = `${this.viewW}px`;
    this.canvas.style.height = `${this.viewH}px`;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }
    this.keys.add(code);

    if (code === 'Escape' || code === 'KeyP') {
      if (this.phase === 'PLAYING') this.pause();
      else if (this.phase === 'PAUSED') this.resume();
    }
    if (this.phase === 'PLAYING') {
      if (code === 'ShiftLeft' || code === 'Space') this.triggerDashSlot(0);
      if (code === 'KeyR') this.triggerDashSlot(1);
      if (code === 'KeyU') this.triggerDashSlot(2);
      if (code === 'ShiftRight') this.triggerDashSlot(3);
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  setTouchStart(clientX: number, clientY: number) {
    this.touchActive = true;
    this.touchOriginX = clientX;
    this.touchOriginY = clientY;
    this.touchVecX = 0;
    this.touchVecY = 0;
  }

  setTouchMove(clientX: number, clientY: number) {
    if (!this.touchActive) return;
    const dx = clientX - this.touchOriginX;
    const dy = clientY - this.touchOriginY;
    const mag = Math.hypot(dx, dy);
    if (mag > 6) {
      const clamped = Math.min(mag, 54) / 54;
      this.touchVecX = (dx / mag) * clamped;
      this.touchVecY = (dy / mag) * clamped;
    } else {
      this.touchVecX = 0;
      this.touchVecY = 0;
    }
  }

  setTouchEnd() {
    this.touchActive = false;
    this.touchVecX = 0;
    this.touchVecY = 0;
  }

  triggerDash() {
    this.triggerDashSlot(0);
  }

  private getSlotMoveVector(slot: PlayerSlotIndex): { x: number; y: number } {
    let x = 0;
    let y = 0;
    if (slot === 0) {
      if (this.keys.has('KeyA')) x -= 1;
      if (this.keys.has('KeyD')) x += 1;
      if (this.keys.has('KeyW')) y -= 1;
      if (this.keys.has('KeyS')) y += 1;
      if (this.players.length === 1) {
        if (this.keys.has('ArrowLeft')) x -= 1;
        if (this.keys.has('ArrowRight')) x += 1;
        if (this.keys.has('ArrowUp')) y -= 1;
        if (this.keys.has('ArrowDown')) y += 1;
      }
      if (this.touchActive) {
        x += this.touchVecX;
        y += this.touchVecY;
      }
    } else if (slot === 1) {
      if (this.keys.has('KeyF')) x -= 1;
      if (this.keys.has('KeyH')) x += 1;
      if (this.keys.has('KeyT')) y -= 1;
      if (this.keys.has('KeyG')) y += 1;
    } else if (slot === 2) {
      if (this.keys.has('KeyJ')) x -= 1;
      if (this.keys.has('KeyL')) x += 1;
      if (this.keys.has('KeyI')) y -= 1;
      if (this.keys.has('KeyK')) y += 1;
    } else if (slot === 3) {
      if (this.keys.has('ArrowLeft')) x -= 1;
      if (this.keys.has('ArrowRight')) x += 1;
      if (this.keys.has('ArrowUp')) y -= 1;
      if (this.keys.has('ArrowDown')) y += 1;
    }
    const mag = Math.hypot(x, y);
    if (mag > 1) return { x: x / mag, y: y / mag };
    return { x, y };
  }

  private triggerDashSlot(slot: PlayerSlotIndex) {
    const p = this.players[slot];
    if (!p || !p.alive || this.phase !== 'PLAYING' || p.dashCooldownTimer > 0) return;
    soundEngine.unlock();
    const def = CHARACTER_MAP[p.characterId];
    const cdScale = 1 + p.stats.dashCooldownPct / 100;
    p.dashCooldown = clamp(1.75 / Math.max(0.4, cdScale), 0.45, 3.0);
    p.dashCooldownTimer = p.dashCooldown;
    p.dashActiveTimer = 0.16;
    p.invulnTimer = Math.max(p.invulnTimer, 0.25);

    const mv = this.getSlotMoveVector(slot);
    if (Math.hypot(mv.x, mv.y) > 0.1) {
      p.dashDirX = mv.x;
      p.dashDirY = mv.y;
    } else {
      p.dashDirX = p.facing;
      p.dashDirY = 0;
    }

    this.save.totalDashes += 1;
    soundEngine.playDash();
    this.spawnRing(p.x, p.y, 16 * p.bodyScale, '#ffffff');

    // Blink Cat shockwave on dash!
    if (def.dashShockwave) {
      const dmg = Math.max(6, Math.round((20 + p.stats.meleeDmg * 1.4) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
      this.spawnRing(p.x, p.y, 118, '#b37dff');
      for (const e of this.enemies) {
        if (Math.hypot(e.x - p.x, e.y - p.y) <= 118 + e.radius) {
          this.damageEnemy(e, dmg, false, Math.atan2(e.y - p.y, e.x - p.x), 260, p.slot, 0, false);
        }
      }
    }

    // Momentum Cat attack speed surge!
    if (def.dashSurge) {
      p.dashSurgeTimer = 2.2;
      this.spawnText(p.x, p.y - 26, 'SURGE +40%', '#ff9d5c', 12);
    }
  }

  startLoop() {
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    soundEngine.setMusicMode('off');
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  // ---- LOBBY ACTIONS ----
  setPlayerCount(count: 1 | 2 | 3 | 4) {
    soundEngine.unlock();
    this.lobby.playerCount = count;
    this.save.lastPlayerCount = count;
    persistSaveData(this.save);
    this.emitSnapshot();
  }

  setDanger(danger: DangerLevel) {
    if (danger > this.save.maxDangerUnlocked) return;
    soundEngine.unlock();
    this.lobby.danger = danger;
    this.danger = danger;
    this.save.lastDanger = danger;
    persistSaveData(this.save);
    this.emitSnapshot();
  }

  setSlotCharacter(slot: PlayerSlotIndex, characterId: CharacterId) {
    if (!this.save.unlockedCharacters.includes(characterId)) return;
    soundEngine.unlock();
    const def = CHARACTER_MAP[characterId];
    const startW = def.maxWeapons === 0 ? null : def.startingWeapons[0] ?? null;
    this.lobby.slots[slot] = { characterId, startingWeapon: startW };
    this.save.lastSlotCharacters[slot] = characterId;
    this.save.lastSlotWeapons[slot] = startW;
    persistSaveData(this.save);
    if (slot === 0) {
      this.applyArenaShape(def.arenaShape ?? 'standard');
      this.demoPlayer = this.createPlayerState(0, characterId, startW);
    }
    this.emitSnapshot();
  }

  setSlotWeapon(slot: PlayerSlotIndex, weaponId: WeaponId) {
    soundEngine.unlock();
    const charDef = CHARACTER_MAP[this.lobby.slots[slot].characterId];
    if (charDef.maxWeapons === 0 || !charDef.startingWeapons.includes(weaponId)) return;
    this.lobby.slots[slot].startingWeapon = weaponId;
    this.save.lastSlotWeapons[slot] = weaponId;
    persistSaveData(this.save);
    if (slot === 0) this.demoPlayer = this.createPlayerState(0, charDef.id, weaponId);
    this.emitSnapshot();
  }

  toggleMusicMute() {
    this.save.musicMuted = !this.save.musicMuted;
    soundEngine.setMusicMuted(this.save.musicMuted);
    this.save.muted = this.save.musicMuted && this.save.sfxMuted;
    persistSaveData(this.save);
    this.emitSnapshot();
  }

  toggleSfxMute() {
    this.save.sfxMuted = !this.save.sfxMuted;
    soundEngine.setSfxMuted(this.save.sfxMuted);
    this.save.muted = this.save.musicMuted && this.save.sfxMuted;
    persistSaveData(this.save);
    this.emitSnapshot();
  }

  toggleMute() {
    const next = !this.save.muted;
    this.save.muted = next;
    this.save.musicMuted = next;
    this.save.sfxMuted = next;
    soundEngine.setMuted(next);
    persistSaveData(this.save);
    this.emitSnapshot();
  }

  setMode(mode: GameMode) {
    soundEngine.unlock();
    this.lobby.mode = mode;
    if (this.phase === 'TITLE') {
      this.enemies = [];
      this.spawnTimer = 0.2;
    }
    this.emitSnapshot();
  }

  switchSaveSlot(slot: SaveSlotIndex) {
    if (this.phase !== 'TITLE') return;
    if (slot === this.activeSaveSlot) return;
    soundEngine.unlock();
    this.activeSaveSlot = slot;
    this.save = switchActiveSaveSlot(slot);
    soundEngine.setMusicMuted(this.save.musicMuted || this.save.muted);
    soundEngine.setSfxMuted(this.save.sfxMuted || this.save.muted);
    this.lobby = {
      mode: 'standard',
      playerCount: this.save.lastPlayerCount,
      danger: this.save.lastDanger,
      slots: [0, 1, 2, 3].map((i) => ({
        characterId: this.save.lastSlotCharacters[i],
        startingWeapon: this.save.lastSlotWeapons[i],
      })),
    };
    this.danger = this.lobby.danger;
    const p1Def = CHARACTER_MAP[this.lobby.slots[0].characterId];
    this.applyArenaShape(p1Def.arenaShape ?? 'standard');
    this.demoPlayer = this.createPlayerState(0, p1Def.id, this.lobby.slots[0].startingWeapon);
    this.enemies = [];
    this.showToast(`Switched to Save File ${slot + 1}`);
    this.emitSnapshot();
  }

  resetProgress() {
    this.save = resetSaveData(this.activeSaveSlot);
    soundEngine.setMusicMuted(this.save.musicMuted);
    soundEngine.setSfxMuted(this.save.sfxMuted);
    this.lobby = {
      mode: 'standard',
      playerCount: 1,
      danger: 0,
      slots: [0, 1, 2, 3].map((i) => ({
        characterId: this.save.lastSlotCharacters[i],
        startingWeapon: this.save.lastSlotWeapons[i],
      })),
    };
    this.danger = 0;
    this.applyArenaShape('standard');
    this.demoPlayer = this.createPlayerState(0, 'melon_cat', this.lobby.slots[0].startingWeapon);
    this.enemies = [];
    this.showToast(`Save File ${this.activeSaveSlot + 1} reset cleanly`);
    this.emitSnapshot();
  }

  pause() {
    if (this.phase === 'PLAYING') {
      this.phase = 'PAUSED';
      soundEngine.setMusicMode('off');
      this.emitSnapshot();
    }
  }

  resume() {
    if (this.phase === 'PAUSED') {
      this.phase = 'PLAYING';
      soundEngine.setMusicMode(this.isBossWave ? 'boss' : 'wave');
      this.emitSnapshot();
    }
  }

  returnToTitle() {
    this.phase = 'TITLE';
    soundEngine.setMusicMode('off');
    this.resetDemoScene();
    this.emitSnapshot();
  }

  private createPlayerState(slot: PlayerSlotIndex, characterId: CharacterId, startingWeapon: WeaponId | null): PlayerState {
    const def = CHARACTER_MAP[characterId];
    const bodyScale = def.bodyScale ?? 1;
    const weapons: OwnedWeapon[] = [];

    if (def.maxWeapons > 0) {
      if (def.chaosWaveShift) {
        for (let k = 0; k < 2; k++) {
          const rw = WEAPONS[Math.floor(Math.random() * WEAPONS.length)];
          weapons.push({ uid: uid(), id: rw.id, tier: 1, angle: 0, cooldownTimer: 0.25, recoil: 0, swingProgress: 0, swingDir: 1, shotCounter: 0 });
        }
      } else if (startingWeapon) {
        weapons.push({ uid: uid(), id: startingWeapon, tier: 1, angle: 0, cooldownTimer: 0.25, recoil: 0, swingProgress: 0, swingDir: 1, shotCounter: 0 });
      }
    }

    const structureCounts: Record<string, number> = {};
    if (def.freeStartStructure) {
      structureCounts[def.freeStartStructure] = 1;
    }

    const stats = computePlayerStats(characterId, {}, {}, {
      wave: 1,
      teamLevel: 1,
      weapons,
      structuresCount: Object.values(structureCounts).reduce((a, b) => a + b, 0),
      tempWaveMeleeBonus: 0,
      vampireHpGained: 0,
      hpRatio: 1,
    });

    return {
      slot,
      characterId,
      x: this.arenaW / 2,
      y: this.arenaH / 2,
      vx: 0,
      vy: 0,
      facing: 1,
      bodyScale,
      radius: Math.round(21 * bodyScale),
      walkAnim: Math.random() * 4,
      hp: stats.maxHp,
      shieldHp: 0,
      alive: true,
      invulnTimer: 0.85,
      hitFlash: 0,
      regenAccum: 0,
      dashCooldown: 1.75,
      dashCooldownTimer: 0,
      dashActiveTimer: 0,
      dashSurgeTimer: 0,
      dashDirX: 1,
      dashDirY: 0,
      bomberPulseTimer: 1.9,
      medicPulseTimer: 3.2,
      kills: 0,
      damageTaken: 0,
      dodgesCount: 0,
      vampireKillAccum: 0,
      vampireHpGained: 0,
      tempWaveMeleeBonus: 0,
      levelUpBonus: {},
      itemCounts: {},
      structureCounts,
      architectTurret: def.isArchitect ? createInitialArchitectTurret() : null,
      stats,
      weapons,
      pendingLevelUps: 0,
      levelUpChoices: [],
      levelUpRerollCost: 4,
      shopOffers: [],
      shopRerollCost: 5,
    };
  }

  private getStructuresCount(p: PlayerState): number {
    return Object.values(p.structureCounts).reduce((a, b) => a + b, 0);
  }

  private recalcPlayerStats(p: PlayerState) {
    const prevMax = p.stats.maxHp;
    const ratio = prevMax > 0 ? p.hp / prevMax : 1;
    p.stats = computePlayerStats(p.characterId, p.levelUpBonus, p.itemCounts, {
      wave: this.wave,
      teamLevel: this.level,
      weapons: p.weapons,
      structuresCount: this.getStructuresCount(p),
      tempWaveMeleeBonus: p.tempWaveMeleeBonus,
      vampireHpGained: p.vampireHpGained,
      hpRatio: ratio,
    });
    if (p.stats.maxHp > prevMax && p.alive) p.hp += p.stats.maxHp - prevMax;
    p.hp = Math.min(p.stats.maxHp, p.hp);
    if (p.stats.moveSpeedPct >= 45 && !this.save.highSpeedReached) {
      this.save.highSpeedReached = true;
      this.checkUnlocks(Math.max(0, this.wave - 1), false);
    }
    const tier2Count = p.weapons.filter((w) => w.tier >= 2).length;
    if (tier2Count > this.save.maxTier2Weapons) {
      this.save.maxTier2Weapons = tier2Count;
      this.checkUnlocks(Math.max(0, this.wave - 1), false);
    }
  }

  startGame() {
    soundEngine.unlock();
    this.danger = this.lobby.danger;
    this.applyArenaShape(CHARACTER_MAP[this.lobby.slots[0].characterId].arenaShape ?? 'standard');

    this.wave = 1;
    this.isEndless = false;
    this.runTimeSec = 0;
    this.totalKills = 0;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = getXpForLevel(1, this.lobby.playerCount);
    this.seeds = 24 + (this.lobby.playerCount - 1) * 14;
    this.bagSeeds = 0;
    this.recentUnlocks = [];
    this.isNewBestWave = false;
    this.toastText = null;
    this.toastTimer = 0;

    this.players = [];
    for (let i = 0; i < this.lobby.playerCount; i++) {
      const slotCfg = this.lobby.slots[i];
      this.players.push(this.createPlayerState(i as PlayerSlotIndex, slotCfg.characterId, slotCfg.startingWeapon));
    }

    this.startWave(1);
  }

  continueEndless() {
    soundEngine.unlock();
    this.isEndless = true;
    this.openBetweenWaves();
  }

  private resetDemoScene() {
    this.enemies = [];
    this.summons = [];
    this.deployedStructures = [];
    this.landmines = [];
    this.pools = [];
    this.beams = [];
    this.delayedSlashes = [];
    this.delayedMortars = [];
    this.telegraphs = [];
    this.projectiles = [];
    this.slashes = [];
    this.pickups = [];
    this.particles = [];
    this.texts = [];
    const slot0 = this.lobby.slots[0];
    this.applyArenaShape(CHARACTER_MAP[slot0.characterId].arenaShape ?? 'standard');
    this.demoPlayer = this.createPlayerState(0, slot0.characterId, slot0.startingWeapon);
    this.demoPlayer.x = this.arenaW / 2;
    this.demoPlayer.y = this.arenaH / 2;
    this.demoTimer = 0;
  }

  private getAverageCurse(): number {
    if (this.players.length === 0) return 0;
    return this.players.reduce((s, p) => s + p.stats.curse, 0) / this.players.length;
  }

  private deployWaveSummonsAndStructures() {
    this.summons = [];
    this.deployedStructures = [];
    this.landmines = [];
    const cx = this.arenaW / 2;
    const cy = this.arenaH / 2;

    this.players.forEach((p, idx) => {
      const def = CHARACTER_MAP[p.characterId];
      // Architect Solo Mega-Turret!
      if (def.isArchitect && p.architectTurret) {
        const t = p.architectTurret;
        const pos = this.clampToArena(cx + (idx - 0.5) * 40, cy - 60, 28);
        this.summons.push({
          kind: 'mega_turret',
          ownerSlot: p.slot,
          tier: t.tier,
          x: pos.x,
          y: pos.y,
          angle: 0,
          cooldownTimer: 0.3,
          mortarTimer: 2.2,
          recoil: 0,
          orbitAngle: 0,
          damage: t.damage,
          range: t.range,
          cooldown: Math.max(0.14, 0.68 / Math.max(0.4, 1 + t.fireRatePct / 100)),
          chainCount: t.chainArcs,
          critMult: 1.9,
        });
      }

      // Engineering weapon summons
      const turretDmgMult = def.turretDmgMult ?? 1;
      const turretRateMult = def.turretFireRateMult ?? 1;
      p.weapons.forEach((w, wIdx) => {
        const wDef = WEAPON_MAP[w.id];
        if (!wDef.summonKind) return;
        const eff = getEffectiveWeaponStats(wDef, w.tier, p.stats);
        const angle = (Math.PI * 2 * (wIdx + idx * 0.4)) / Math.max(1, p.weapons.length);
        const radius = wDef.summonKind === 'drone' ? 68 : 115 + (wIdx % 3) * 38;
        const pos = this.clampToArena(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, 22);
        const summonCount = wDef.summonKind === 'drone' && (w.tier >= 3 || def.id === 'hive_keeper') ? 2 : 1;
        for (let k = 0; k < summonCount; k++) {
          this.summons.push({
            kind: wDef.summonKind,
            ownerSlot: p.slot,
            tier: w.tier,
            x: pos.x + k * 24,
            y: pos.y + k * 14,
            angle: 0,
            cooldownTimer: randRange(0.2, 0.5),
            mortarTimer: 0,
            recoil: 0,
            orbitAngle: angle + k * Math.PI,
            damage: Math.max(1, Math.round(eff.dmg * turretDmgMult)),
            range: wDef.range,
            cooldown: Math.max(0.12, eff.cooldown / turretRateMult),
            chainCount: eff.chainCount,
            critMult: def.critMultOverride ?? wDef.critMult,
            weaponId: w.id,
          });
        }
      });

      // Deployed Structures
      let sCursor = 0;
      for (const [sid, count] of Object.entries(p.structureCounts)) {
        const sDef = STRUCTURE_MAP[sid as StructureId];
        if (!sDef || count <= 0) continue;
        for (let c = 0; c < count; c++) {
          const ang = (sCursor * 1.17 + idx * 1.7) % (Math.PI * 2);
          const dist = 165 + (sCursor % 4) * 58;
          const pos = this.clampToArena(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.72, 24);
          this.deployedStructures.push({
            id: sDef.id,
            ownerSlot: p.slot,
            x: pos.x,
            y: pos.y,
            timer: randRange(0.4, sDef.cooldown * 0.7),
            pulseAnim: 0,
          });
          sCursor += 1;
        }
      }
    });
  }

  private positionPlayersForWaveStart() {
    const count = this.players.length;
    const cx = this.arenaW / 2;
    const cy = this.arenaH / 2;
    const spread = count === 1 ? 0 : 72;
    this.players.forEach((p, idx) => {
      if (count === 1) {
        p.x = cx;
        p.y = cy;
      } else {
        const ang = -Math.PI / 2 + (Math.PI * 2 * idx) / count;
        const pos = this.clampToArena(cx + Math.cos(ang) * spread, cy + Math.sin(ang) * spread, p.radius);
        p.x = pos.x;
        p.y = pos.y;
      }
      p.vx = 0;
      p.vy = 0;
      p.alive = true;
      p.invulnTimer = 1.1;
      p.dashCooldownTimer = 0;
      p.dashActiveTimer = 0;
      p.dashSurgeTimer = 0;
      p.bomberPulseTimer = 1.5;
      p.medicPulseTimer = 2.8;
      p.tempWaveMeleeBonus = 0;
      this.recalcPlayerStats(p);
      p.hp = p.stats.maxHp;
      p.shieldHp = p.architectTurret ? p.architectTurret.hullShield : 0;
      for (const w of p.weapons) {
        w.cooldownTimer = randRange(0.12, 0.35);
        w.recoil = 0;
        w.swingProgress = 0;
      }
    });
  }

  private startWave(waveNum: number) {
    this.wave = waveNum;
    const isBlobMode = this.lobby.mode === 'blob_madness';
    this.isBossWave = isBlobMode
      ? waveNum === BLOB_MADNESS_WAVES || (this.isEndless && waveNum % 10 === 0)
      : waveNum === 10 || waveNum === 20 || (this.isEndless && waveNum % 10 === 0);
    const timeMult = CHARACTER_MAP[this.players[0]?.characterId ?? 'melon_cat'].waveDurationMult ?? 1;
    this.waveDuration = getWaveDuration(waveNum, timeMult);
    this.waveTimeLeft = this.waveDuration;
    this.phase = 'PLAYING';
    this.enemies = [];
    this.pools = [];
    this.beams = [];
    this.delayedSlashes = [];
    this.delayedMortars = [];
    this.telegraphs = [];
    this.projectiles = [];
    this.slashes = [];
    this.pickups = [];
    this.particles = [];
    this.texts = [];
    this.spawnTimer = 0.45;
    this.bossSpawnedThisWave = false;
    this.eliteSpawnedThisWave = false;

    for (const p of this.players) {
      if (CHARACTER_MAP[p.characterId].chaosWaveShift) {
        const keys: StatKey[] = ['damagePct', 'attackSpeedPct', 'critChance', 'moveSpeedPct', 'armor', 'harvest', 'curse'];
        const rk = keys[Math.floor(Math.random() * keys.length)];
        const bonus = rk === 'armor' ? 2 : 7;
        p.levelUpBonus[rk] = (p.levelUpBonus[rk] ?? 0) + bonus;
      }
    }

    this.positionPlayersForWaveStart();
    this.deployWaveSummonsAndStructures();

    if (this.isBossWave) {
      // SOLO 1v1 BOSS WAVE: Boss is the ONLY enemy on the map!
      soundEngine.setMusicMode('boss');
      this.spawnBoss();
    } else {
      soundEngine.setMusicMode('wave');
      const initialCount = Math.min(14, 3 + Math.floor(waveNum * 0.55) + (this.players.length - 1) * 2);
      for (let i = 0; i < initialCount; i++) {
        this.queueEnemySpawn(this.pickEnemyKindForWave());
      }
    }
    this.emitSnapshot();
  }

  // NON-BLOCKING CO-OP SHOP: Anyone can start next wave immediately without waiting!
  // Unpicked level-ups stay safely queued for the next shop!
  startNextWave() {
    soundEngine.unlock();
    this.startWave(this.wave + 1);
  }

  private openBetweenWaves() {
    this.phase = 'BETWEEN_WAVES';
    soundEngine.setMusicMode('off');
    for (const p of this.players) {
      p.levelUpRerollCost = this.getRerollCost(p, 3 + Math.floor(this.wave * 0.75));
      p.shopRerollCost = this.getRerollCost(p, 5 + Math.floor(this.wave * 0.9));
      if (p.pendingLevelUps > 0 && p.levelUpChoices.length === 0) {
        p.levelUpChoices = this.rollLevelUpChoices(p);
      }
      // Preserve locked offers across waves
      p.shopOffers = this.rollShopOffers(p, true);
    }
    this.emitSnapshot();
  }

  private getRerollCost(p: PlayerState, base: number) {
    const def = CHARACTER_MAP[p.characterId];
    return Math.max(2, Math.round(base * (def.cheaperReroll ? 0.75 : 1)));
  }

  chooseLevelUp(slot: PlayerSlotIndex, choiceId: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES') return;
    const choice = p.levelUpChoices.find((c) => c.id === choiceId);
    if (!choice) return;
    soundEngine.unlock();
    soundEngine.playBuy();

    if (choice.isTurretUpgrade && p.architectTurret) {
      const k = choice.stat as ArchitectStatKey;
      p.architectTurret[k] += choice.amount;
      p.architectTurret.level += 1;
      if (p.architectTurret.level >= 4 && p.architectTurret.tier < 2) p.architectTurret.tier = 2;
      if (p.architectTurret.level >= 8 && p.architectTurret.tier < 3) p.architectTurret.tier = 3;
      if (p.architectTurret.level >= 12 && p.architectTurret.tier < 4) p.architectTurret.tier = 4;
    } else {
      const k = choice.stat as StatKey;
      p.levelUpBonus[k] = (p.levelUpBonus[k] ?? 0) + choice.amount;
      this.recalcPlayerStats(p);
    }
    p.pendingLevelUps = Math.max(0, p.pendingLevelUps - 1);
    p.levelUpChoices = p.pendingLevelUps > 0 ? this.rollLevelUpChoices(p) : [];
    this.emitSnapshot();
  }

  rerollLevelUp(slot: PlayerSlotIndex) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES' || p.pendingLevelUps <= 0) return;
    if (this.seeds < p.levelUpRerollCost) return;
    soundEngine.unlock();
    soundEngine.playDash();
    this.seeds -= p.levelUpRerollCost;
    p.levelUpRerollCost += 2;
    p.levelUpChoices = this.rollLevelUpChoices(p);
    this.emitSnapshot();
  }

  buyOffer(slot: PlayerSlotIndex, offerUid: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES') return;
    const offer = p.shopOffers.find((o) => o.uid === offerUid);
    if (!offer || offer.purchased || this.seeds < offer.price) return;
    const charDef = CHARACTER_MAP[p.characterId];
    soundEngine.unlock();

    if (offer.kind === 'architect_item') {
      if (!p.architectTurret) return;
      const arch = ARCHITECT_ITEM_MAP[offer.refId as ArchitectItemId];
      if (!arch) return;
      this.seeds -= offer.price;
      const t = p.architectTurret;
      t.items[arch.id] = (t.items[arch.id] ?? 0) + 1;
      if (arch.mods.damage) t.damage += arch.mods.damage;
      if (arch.mods.fireRatePct) t.fireRatePct += arch.mods.fireRatePct;
      if (arch.mods.range) t.range += arch.mods.range;
      if (arch.mods.critChance) t.critChance = Math.min(95, t.critChance + arch.mods.critChance);
      if (arch.mods.aoeRadius) t.aoeRadius += arch.mods.aoeRadius;
      if (arch.mods.pierce) t.pierce += arch.mods.pierce;
      if (arch.mods.multiShot) t.multiShot += arch.mods.multiShot;
      if (arch.mods.repairPulse) t.repairPulse += arch.mods.repairPulse;
      if (arch.mods.chainArcs) t.chainArcs += arch.mods.chainArcs;
      if (arch.mods.frostSlow) t.frostSlow += arch.mods.frostSlow;
      if (arch.mods.vampireHeal) t.vampireHeal += arch.mods.vampireHeal;
      if (arch.mods.hullShield) t.hullShield += arch.mods.hullShield;
      if (arch.mods.unlockMortar) t.mortarCooldown = Math.max(1.4, (t.mortarCooldown || 3.4) - 0.5);
      if (arch.mods.bonusTier && t.tier < 4) t.tier = (t.tier + 1) as WeaponTier;
      offer.purchased = true;
      offer.locked = false;
      soundEngine.playMerge();
      this.showToast(`Mega-Turret upgraded: ${arch.name}`);
      this.emitSnapshot();
      return;
    }

    if (offer.kind === 'structure') {
      const sDef = STRUCTURE_MAP[offer.refId as StructureId];
      if (!sDef) return;
      const cap = 6 + (charDef.extraStructureCap ?? 0);
      if (this.getStructuresCount(p) >= cap) return;
      this.seeds -= offer.price;
      p.structureCounts[sDef.id] = (p.structureCounts[sDef.id] ?? 0) + 1;
      this.save.structuresBought += 1;
      offer.purchased = true;
      offer.locked = false;
      this.recalcPlayerStats(p);
      this.checkUnlocks(this.wave, false);
      soundEngine.playBuy();
      this.showToast(`Deployed ${sDef.name}`);
      this.emitSnapshot();
      return;
    }

    if (offer.kind === 'weapon') {
      if (charDef.maxWeapons === 0) return;
      const wId = offer.refId as WeaponId;
      const wDef = WEAPON_MAP[wId];
      if (charDef.onlyMelee && wDef.kind !== 'melee') return;

      const matchIdx = p.weapons.findIndex((w) => w.id === wId && w.tier === offer.tier && w.tier < 4);
      if (p.weapons.length >= charDef.maxWeapons) {
        if (matchIdx === -1) return;
        this.seeds -= offer.price;
        const newTier = (p.weapons[matchIdx].tier + 1) as WeaponTier;
        p.weapons[matchIdx].tier = newTier;
        offer.purchased = true;
        offer.locked = false;
        soundEngine.playMerge();
        if (newTier === 4) {
          this.save.tierFourMerges += 1;
          this.checkUnlocks(this.wave, false);
        }
        this.showToast(`P${slot + 1} merged ${wDef.name} ${TIER_COLORS[newTier].label}`);
      } else {
        this.seeds -= offer.price;
        p.weapons.push({ uid: uid(), id: wId, tier: offer.tier, angle: 0, cooldownTimer: 0.2, recoil: 0, swingProgress: 0, swingDir: 1, shotCounter: 0 });
        offer.purchased = true;
        offer.locked = false;
        soundEngine.playBuy();
      }
      this.recalcPlayerStats(p);
    } else {
      const item = ITEM_MAP[offer.refId];
      if (!item) return;
      this.seeds -= offer.price;
      p.itemCounts[item.id] = (p.itemCounts[item.id] ?? 0) + 1;
      offer.purchased = true;
      offer.locked = false;
      if (item.tier === 4) {
        this.save.tier4ItemsBought += 1;
        this.checkUnlocks(this.wave, false);
      }
      this.recalcPlayerStats(p);
      soundEngine.playBuy();
    }
    this.emitSnapshot();
  }

  toggleLockOffer(slot: PlayerSlotIndex, offerUid: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES') return;
    const offer = p.shopOffers.find((o) => o.uid === offerUid);
    if (!offer || offer.purchased) return;
    soundEngine.unlock();
    offer.locked = !offer.locked;
    p.shopOffers = p.shopOffers.map((o) => ({ ...o }));
    this.emitSnapshot();
  }

  rerollShop(slot: PlayerSlotIndex) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES' || this.seeds < p.shopRerollCost) return;
    soundEngine.unlock();
    soundEngine.playDash();
    this.seeds -= p.shopRerollCost;
    p.shopRerollCost += 2 + Math.floor(this.wave * 0.35);
    p.shopOffers = this.rollShopOffers(p, true);
    this.emitSnapshot();
  }

  combineWeapon(slot: PlayerSlotIndex, weaponUid: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES') return;
    const idxA = p.weapons.findIndex((w) => w.uid === weaponUid);
    if (idxA === -1) return;
    const a = p.weapons[idxA];
    if (a.tier >= 4) return;
    const idxB = p.weapons.findIndex((w, i) => i !== idxA && w.id === a.id && w.tier === a.tier);
    if (idxB === -1) return;

    soundEngine.unlock();
    soundEngine.playMerge();
    a.tier = (a.tier + 1) as WeaponTier;
    p.weapons.splice(idxB, 1);
    if (a.tier === 4) {
      this.save.tierFourMerges += 1;
      this.checkUnlocks(this.wave, false);
    }
    this.recalcPlayerStats(p);
    this.showToast(`P${slot + 1} forged ${WEAPON_MAP[a.id].name} ${TIER_COLORS[a.tier].label}`);
    this.emitSnapshot();
  }

  sellWeapon(slot: PlayerSlotIndex, weaponUid: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES' || p.weapons.length <= 1) return;
    const idx = p.weapons.findIndex((w) => w.uid === weaponUid);
    if (idx === -1) return;
    soundEngine.unlock();
    const removed = p.weapons.splice(idx, 1)[0];
    const value = getWeaponSellValue(WEAPON_MAP[removed.id], removed.tier);
    this.seeds += value;
    this.recalcPlayerStats(p);
    soundEngine.playPickup();
    this.emitSnapshot();
  }

  // MUCH STRICTER SHOP ODDS (no more full Tier IV shop by Wave 10!)
  private rollShopTier(luck: number): WeaponTier {
    const r = Math.random();
    const w = this.wave;
    // Luck is already reduced -60% in computePlayerStats; keep effect modest here too
    const effLuck = Math.max(0, luck) * 0.0012;
    const t4 = w < 9 ? 0 : Math.min(0.11, (w - 8) * 0.009 + effLuck * 0.25);
    const t3 = w < 5 ? 0 : Math.min(0.28, (w - 4) * 0.02 + effLuck * 0.65);
    const t2 = w < 2 ? 0.02 : Math.min(0.42, 0.06 + (w - 1) * 0.03 + effLuck * 1.1);
    if (r < t4) return 4;
    if (r < t4 + t3) return 3;
    if (r < t4 + t3 + t2) return 2;
    return 1;
  }

  private rollLevelUpChoices(p: PlayerState): UpgradeChoice[] {
    if (CHARACTER_MAP[p.characterId].isArchitect) {
      const pool = [...ARCHITECT_UPGRADE_POOL];
      const chosen: UpgradeChoice[] = [];
      for (let i = 0; i < 4 && pool.length > 0; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        const entry = pool.splice(idx, 1)[0];
        const tier = this.rollShopTier(p.stats.luck);
        const amount = entry.amounts[tier - 1];
        chosen.push({
          id: uid(),
          stat: entry.stat,
          label: entry.label,
          amount,
          tier,
          displayValue: `+${amount}${entry.suffix}`,
          accentColor: entry.accentColor,
          isTurretUpgrade: true,
        });
      }
      return chosen;
    }

    const pool = [...STAT_UPGRADE_POOL];
    const chosen: UpgradeChoice[] = [];
    for (let i = 0; i < 4 && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const entry = pool.splice(idx, 1)[0];
      const tier = this.rollShopTier(p.stats.luck);
      const amount = entry.amounts[tier - 1];
      chosen.push({
        id: uid(),
        stat: entry.stat,
        label: entry.label,
        amount,
        tier,
        displayValue: `+${amount}${entry.suffix}`,
        accentColor: entry.accentColor,
      });
    }
    return chosen;
  }

  private rollShopOffers(p: PlayerState, preserveLocked: boolean): ShopOffer[] {
    const def = CHARACTER_MAP[p.characterId];
    const offers: ShopOffer[] = [];
    if (preserveLocked) {
      for (const prev of p.shopOffers) {
        if (prev.locked && !prev.purchased) offers.push({ ...prev });
      }
    }

    // GRAND ARCHITECT EXCLUSIVE SHOP: ONLY the 10 special turret modules!
    if (def.isArchitect) {
      while (offers.length < 4) {
        const desiredTier = this.rollShopTier(p.stats.luck);
        const tierPool = ARCHITECT_ITEMS.filter((it) => it.tier === desiredTier);
        const fallback = tierPool.length > 0 ? tierPool : ARCHITECT_ITEMS.filter((it) => it.tier <= Math.max(1, desiredTier));
        const pick = fallback[Math.floor(Math.random() * fallback.length)] ?? ARCHITECT_ITEMS[0];
        const price = Math.max(8, Math.round(pick.basePrice * (1 + Math.max(0, this.wave - 1) * 0.045)));
        offers.push({
          uid: uid(),
          kind: 'architect_item',
          refId: pick.id,
          tier: pick.tier,
          price,
          locked: false,
          purchased: false,
        });
      }
      return offers.slice(0, 4);
    }

    const wavePriceScale = 1 + Math.max(0, this.wave - 1) * 0.045;
    const ownedWeaponCounts = new Map<string, number>();
    const classCounts = new Map<string, number>();
    let engWeaponCount = 0;

    for (const ow of p.weapons) {
      ownedWeaponCounts.set(ow.id, (ownedWeaponCounts.get(ow.id) ?? 0) + 1);
      const wDef = WEAPON_MAP[ow.id];
      if (!wDef) continue;
      if (wDef.kind === 'engineering' || wDef.sets.includes('engineering')) {
        engWeaponCount += 1;
      }
      for (const s of wDef.sets) {
        classCounts.set(s, (classCounts.get(s) ?? 0) + 1);
      }
    }

    const ownedStructureCount = Object.values(p.structureCounts).reduce((sum, q) => sum + q, 0);
    const hasEngSynergy = Boolean(
      def.turretDmgMult ||
        def.extraStructureCap ||
        def.structureDiscount ||
        def.freeStartStructure ||
        (p.itemCounts['blueprint_core'] ?? 0) > 0
    );

    const allowedWeapons =
      def.maxWeapons === 0
        ? []
        : WEAPONS.filter(
            (w) =>
              (!w.exclusiveTo || w.exclusiveTo === def.id) &&
              (!def.onlyMelee || w.kind === 'melee')
          );

    // Silent build-affinity odds:
    // - Weapon affinity scales up to a strict 70% cap across exact owned copies + shared classes
    // - Structure odds climb strongly with Engineering weapons, owned structures, and Engineering traits
    const weaponProb = allowedWeapons.length > 0 ? 0.44 : 0;
    const structureProb =
      this.wave < 1
        ? 0
        : allowedWeapons.length > 0
          ? Math.min(0.36, 0.18 + engWeaponCount * 0.055 + ownedStructureCount * 0.035 + (hasEngSynergy ? 0.06 : 0))
          : Math.min(0.58, 0.24 + ownedStructureCount * 0.05 + (hasEngSynergy ? 0.1 : 0));
    const affinityChance =
      p.weapons.length > 0 ? Math.min(0.7, 0.24 + p.weapons.length * 0.085) : 0;

    while (offers.length < 4) {
      const tier = this.rollShopTier(p.stats.luck);
      const roll = Math.random();
      const canWeapon = allowedWeapons.length > 0 && roll < weaponProb;
      const canStructure = !canWeapon && roll < weaponProb + structureProb && this.wave >= 1;

      if (canWeapon) {
        let chosen = allowedWeapons[Math.floor(Math.random() * allowedWeapons.length)];
        if (Math.random() < affinityChance) {
          let totalWeight = 0;
          const weighted: { w: (typeof allowedWeapons)[number]; weight: number }[] = [];
          for (const candidate of allowedWeapons) {
            const exact = ownedWeaponCounts.get(candidate.id) ?? 0;
            const sharedClasses = candidate.sets.reduce(
              (acc, s) => acc + (classCounts.get(s) ?? 0),
              0
            );
            const weight = exact * 3.0 + sharedClasses * 1.25;
            if (weight > 0) {
              totalWeight += weight;
              weighted.push({ w: candidate, weight });
            }
          }
          if (totalWeight > 0) {
            let pickRoll = Math.random() * totalWeight;
            for (const entry of weighted) {
              pickRoll -= entry.weight;
              if (pickRoll <= 0) {
                chosen = entry.w;
                break;
              }
            }
          }
        }
        const price = Math.max(
          5,
          Math.round(getWeaponPrice(chosen, tier) * wavePriceScale * (def.weaponPriceMult ?? 1))
        );
        offers.push({ uid: uid(), kind: 'weapon', refId: chosen.id, tier, price, locked: false, purchased: false });
      } else if (canStructure) {
        const st = STRUCTURES[Math.floor(Math.random() * STRUCTURES.length)];
        const discount = def.structureDiscount ? 0.7 : 1;
        const price = Math.max(
          6,
          Math.round(st.basePrice * wavePriceScale * discount * (def.itemPriceMult ?? 1))
        );
        offers.push({ uid: uid(), kind: 'structure', refId: st.id, tier: st.tier, price, locked: false, purchased: false });
      } else {
        // SINGLE-RARITY ITEMS: strictly pick an item whose fixed tier matches!
        // TIER IV is strictly the 10 exclusive scaling converter items!
        let itemPool = tier === 4 ? TIER_4_SCALING_ITEMS : REGULAR_ITEMS.filter((it) => it.tier === tier);
        if (itemPool.length === 0) itemPool = REGULAR_ITEMS.filter((it) => it.tier === 1);
        const item = itemPool[Math.floor(Math.random() * itemPool.length)];
        const price = Math.max(
          5,
          Math.round(item.basePrice * wavePriceScale * (def.itemPriceMult ?? 1))
        );
        offers.push({ uid: uid(), kind: 'item', refId: item.id, tier: item.tier, price, locked: false, purchased: false });
      }
    }
    return offers.slice(0, 4);
  }

  private showToast(text: string) {
    this.toastText = text;
    this.toastTimer = 2.6;
  }

  // ---- MAIN UPDATE LOOP ----
  private update(dt: number) {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }

    if (this.phase === 'TITLE') {
      this.updateDemoScene(dt);
      return;
    }
    if (this.phase !== 'PLAYING') return;

    this.runTimeSec += dt;
    this.waveTimeLeft -= dt;
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 26);

    const alivePlayers = this.players.filter((p) => p.alive);
    if (alivePlayers.length === 0) {
      this.triggerGameOver();
      return;
    }

    for (const p of alivePlayers) {
      this.updatePlayer(p, dt);
      this.updatePlayerWeapons(p, dt);
    }

    this.updateSummons(dt);
    this.updateStructures(dt);
    this.updateLandmines(dt);
    this.updatePools(dt);
    this.updateBeams(dt);
    this.updateDelayedSlashes(dt);
    this.updateDelayedMortars(dt);

    const dangerDef = DANGER_MAP[this.danger];
    if (!this.isBossWave) {
      this.updateSpawning(dt);
      if (
        this.lobby.mode !== 'blob_madness' &&
        !this.eliteSpawnedThisWave &&
        dangerDef.eliteWaves.includes(this.wave) &&
        this.waveTimeLeft <= this.waveDuration * 0.52
      ) {
        this.eliteSpawnedThisWave = true;
        this.spawnElite();
      }
    }

    this.updateTelegraphs(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateSlashes(dt);
    this.updatePickups(dt);
    this.updateParticles(dt);
    this.updateTexts(dt);

    // Boss wave ends immediately if the boss dies!
    const bossAlive = this.enemies.some((e) => e.kind === 'boss');
    if ((this.isBossWave && this.bossSpawnedThisWave && !bossAlive) || this.waveTimeLeft <= 0) {
      this.completeWave();
      return;
    }

    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.08) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private updateDemoScene(dt: number) {
    this.demoTimer += dt;
    const cx = this.arenaW / 2;
    const cy = this.arenaH / 2;
    const orbitX = Math.min(200, this.arenaW * 0.2);
    const orbitY = Math.min(90, this.arenaH * 0.16);
    const pos = this.clampToArena(
      cx + Math.cos(this.demoTimer * 0.55) * orbitX,
      cy + Math.sin(this.demoTimer * 0.9) * orbitY,
      this.demoPlayer.radius
    );
    this.demoPlayer.vx = Math.cos(this.demoTimer * 0.55 + Math.PI / 2) * 80;
    this.demoPlayer.facing = this.demoPlayer.vx >= 0 ? 1 : -1;
    this.demoPlayer.x = pos.x;
    this.demoPlayer.y = pos.y;
    this.demoPlayer.walkAnim += dt * 7;

    this.demoPlayer.weapons.forEach((w, i) => {
      w.angle = this.demoTimer * 0.8 + i * 1.4;
      w.recoil = Math.max(0, w.recoil - dt * 10);
    });

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 5) {
      this.spawnTimer = 1.6;
      const side = Math.floor(Math.random() * 4);
      const ex = side === 0 ? 70 : side === 1 ? this.arenaW - 70 : randRange(120, this.arenaW - 120);
      const ey = side === 2 ? 70 : side === 3 ? this.arenaH - 70 : randRange(120, this.arenaH - 120);
      const demoKinds: EnemyKind[] =
        this.lobby.mode === 'blob_madness'
          ? ['guppy_blob', 'jelly_puff', 'chonk_blob', 'zoomer_blob', 'bubble_blob']
          : ['sprout', 'bramble_runner', 'ember_beetle', 'arc_wisp'];
      this.enemies.push({
        id: this.nextEnemyId++,
        kind: demoKinds[Math.floor(Math.random() * demoKinds.length)],
        x: ex,
        y: ey,
        vx: 0,
        vy: 0,
        radius: 17,
        hp: 20,
        maxHp: 20,
        speed: 45,
        damage: 0,
        seedValue: 1,
        hitFlash: 0,
        wobble: Math.random() * 6,
        facingAngle: 0,
        stateTimer: 0,
        attackCooldown: 1,
        charging: false,
        chargeDirX: 0,
        chargeDirY: 0,
        chargeWindup: 0,
        chillTimer: 0,
        burnTimer: 0,
        burnDps: 0,
        burnOwnerSlot: -1,
        aimAngle: 0,
        aimingTimer: 0,
        jumpPhase: 0,
        phaseAlpha: 1,
        bossMoveIdx: 0,
        bossLaserAngle: 0,
        bossLaserTimer: 0,
        bossAttackLabel: '',
      });
    }
    for (const e of this.enemies) {
      const ang = Math.atan2(this.demoPlayer.y - e.y, this.demoPlayer.x - e.x);
      e.facingAngle = ang;
      e.wobble += dt * 7;
      const p = this.clampToArena(e.x + Math.cos(ang) * 32 * dt, e.y + Math.sin(ang) * 32 * dt, e.radius);
      e.x = p.x;
      e.y = p.y;
    }
  }

  private updatePlayer(p: PlayerState, dt: number) {
    const def = CHARACTER_MAP[p.characterId];
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;
    if (p.dashCooldownTimer > 0) p.dashCooldownTimer -= dt;
    if (p.dashSurgeTimer > 0) p.dashSurgeTimer -= dt;

    if (p.stats.hpRegen > 0 && p.hp < p.stats.maxHp) {
      const healMult = 1 + p.stats.healingBonusPct / 100;
      p.regenAccum += p.stats.hpRegen * healMult * dt;
      if (p.regenAccum >= 1) {
        const gain = Math.floor(p.regenAccum);
        p.regenAccum -= gain;
        this.healPlayer(p, gain, false);
      }
    }

    // Juice Bomber passive pulse
    if (def.explodeOnHit) {
      p.bomberPulseTimer -= dt;
      if (p.bomberPulseTimer <= 0) {
        p.bomberPulseTimer = 1.9;
        this.triggerJuiceExplosion(p, 0.72);
      }
    }

    // Medic Melon periodic team healing aura
    if (def.medicTeamAura) {
      p.medicPulseTimer -= dt;
      if (p.medicPulseTimer <= 0) {
        p.medicPulseTimer = 3.2;
        const healAmt = Math.max(2, Math.round(3 * (1 + p.stats.healingBonusPct / 100)));
        this.spawnRing(p.x, p.y, 130, '#7ce85b');
        for (const ally of this.players) {
          if (ally.alive && Math.hypot(ally.x - p.x, ally.y - p.y) <= 135) {
            this.healPlayer(ally, healAmt, true);
          }
        }
      }
    }

    // Ghost Melon / Blood Chalice dynamic recalc
    if (p.characterId === 'ghost_melon' || (p.itemCounts['blood_chalice'] ?? 0) > 0) {
      this.recalcPlayerStats(p);
    }

    const mv = this.getSlotMoveVector(p.slot);
    const moveSpeed = 248 * (1 + p.stats.moveSpeedPct / 100);
    if (p.dashActiveTimer > 0) {
      p.dashActiveTimer -= dt;
      p.vx = p.dashDirX * moveSpeed * 2.55;
      p.vy = p.dashDirY * moveSpeed * 2.55;
    } else {
      p.vx += (mv.x * moveSpeed - p.vx) * Math.min(1, dt * 15);
      p.vy += (mv.y * moveSpeed - p.vy) * Math.min(1, dt * 15);
    }

    if (Math.abs(mv.x) > 0.1) p.facing = mv.x > 0 ? 1 : -1;
    const mag = Math.hypot(p.vx, p.vy);
    if (mag > 12) p.walkAnim += dt * (7 + mag * 0.025);

    const clamped = this.clampToArena(p.x + p.vx * dt, p.y + p.vy * dt, p.radius);
    p.x = clamped.x;
    p.y = clamped.y;

    // Blobit's disappearing pink slime trail that slows enemies!
    if (def.slimyTrail) {
      p.slimeTrailTimer = (p.slimeTrailTimer ?? 0) - dt;
      const movedDist = Math.hypot(p.x - (p.lastSlimeX ?? -999), p.y - (p.lastSlimeY ?? -999));
      if (p.slimeTrailTimer <= 0 && movedDist >= 22) {
        p.slimeTrailTimer = 0.08;
        p.lastSlimeX = p.x;
        p.lastSlimeY = p.y;
        this.pools.push({
          fromPlayer: true,
          ownerSlot: p.slot,
          x: p.x,
          y: p.y + 8,
          radius: 30,
          dps: 0,
          life: 4.2,
          maxLife: 4.2,
          tickTimer: 99,
          color: '#ff7eb6',
          slowPct: 0.38,
          isSlimeTrail: true,
        });
        if (this.pools.length > 90) {
          const oldest = this.pools.findIndex((pl) => pl.isSlimeTrail);
          if (oldest >= 0) this.pools.splice(oldest, 1);
        }
      }
    }
  }

  private healPlayer(p: PlayerState, rawAmount: number, showNumber = true) {
    if (!p.alive || rawAmount <= 0) return;
    const missing = Math.max(0, p.stats.maxHp - p.hp);
    const healed = Math.min(missing, rawAmount);
    const overheal = rawAmount - healed;
    if (healed > 0) {
      p.hp += healed;
      this.save.totalHealed += healed;
      if (showNumber) this.spawnText(p.x, p.y - 26, `+${healed}`, '#7ce85b', 12);
    }
    if (overheal > 0 && CHARACTER_MAP[p.characterId].overhealShield) {
      const cap = Math.round(p.stats.maxHp * 0.5);
      p.shieldHp = Math.min(cap, p.shieldHp + overheal);
      if (showNumber) this.spawnText(p.x, p.y - 38, `+${overheal} SHLD`, '#ff96b8', 11);
    }
  }

  private triggerJuiceExplosion(p: PlayerState, powerMult: number) {
    const radius = Math.round(162 * (1 + p.stats.aoeBonusPct / 100));
    const dmg = Math.max(
      8,
      Math.round((p.stats.maxHp * 1.9 + p.stats.armor * 8 + p.stats.elementalDmg * 2.5) * powerMult * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT)
    );
    this.screenShake = Math.max(this.screenShake, 7);
    this.spawnRing(p.x, p.y, radius, '#ff5d73');
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = randRange(80, 260);
      this.particles.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: randRange(4, 9),
        color: i % 2 === 0 ? '#ff5d73' : '#ffe082',
        life: 0.38,
        maxLife: 0.38,
        shape: 'circle',
      });
    }
    soundEngine.playShoot(true);
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d <= radius + e.radius) {
        this.damageEnemy(e, dmg, false, Math.atan2(e.y - p.y, e.x - p.x), 240, p.slot, 0, false);
      }
    }
  }

  private updatePlayerWeapons(p: PlayerState, dt: number) {
    const charDef = CHARACTER_MAP[p.characterId];
    const wCount = p.weapons.length;
    if (wCount === 0) return;

    const surgeMult = p.dashSurgeTimer > 0 ? 1.4 : 1.0;

    for (let i = 0; i < wCount; i++) {
      const w = p.weapons[i];
      const def = WEAPON_MAP[w.id];
      // Engineering summon weapons are represented by deployed SummonEntities!
      if (def.summonKind) {
        w.angle = -Math.PI / 2 + Math.sin(this.runTimeSec * 2 + i) * 0.25;
        continue;
      }

      const eff = getEffectiveWeaponStats(def, w.tier, p.stats);
      const orbitR = (38 + Math.min(20, wCount * 2)) * p.bodyScale;
      const orbitAng = -Math.PI / 2 + (Math.PI * 2 * i) / wCount;
      const wx = p.x + Math.cos(orbitAng) * orbitR;
      const wy = p.y + Math.sin(orbitAng) * orbitR;

      if (w.recoil > 0) w.recoil = Math.max(0, w.recoil - dt * 16);
      if (w.swingProgress > 0) w.swingProgress = Math.max(0, w.swingProgress - dt * 5.2);

      let nearest: Enemy | null = null;
      let nearestD2 = (eff.aoeRadius > 0 || def.kind === 'ranged' ? def.range : def.range * p.bodyScale + 24) ** 2;
      for (const e of this.enemies) {
        const d2 = distSq(wx, wy, e.x, e.y);
        if (d2 < nearestD2) {
          nearestD2 = d2;
          nearest = e;
        }
      }

      if (nearest) w.angle = Math.atan2(nearest.y - wy, nearest.x - wx);
      else w.angle = p.facing >= 0 ? 0 : Math.PI;

      w.cooldownTimer -= dt * surgeMult;
      if (nearest && w.cooldownTimer <= 0) {
        w.cooldownTimer = eff.cooldown;
        w.shotCounter += 1;
        this.fireWeapon(p, w, def, wx, wy, nearest, eff);

        if (charDef.doubleBurstEvery && w.shotCounter % charDef.doubleBurstEvery === 0) {
          this.fireWeapon(p, w, def, wx, wy, nearest, eff);
        }
      }
    }
  }

  private fireWeapon(
    p: PlayerState,
    w: OwnedWeapon,
    def: (typeof WEAPONS)[number],
    wx: number,
    wy: number,
    target: Enemy,
    eff: ReturnType<typeof getEffectiveWeaponStats>
  ) {
    const charDef = CHARACTER_MAP[p.characterId];
    const critMult = charDef.critMultOverride ?? def.critMult;
    const isCrit = Math.random() * 100 < p.stats.critChance;
    const baseDmg = isCrit ? Math.round(eff.dmg * critMult) : eff.dmg;
    const knockback = Math.round(def.knockback * (1 + p.stats.knockbackPct / 100));
    const angle = Math.atan2(target.y - wy, target.x - wx);

    // Eclipse Dagger: shadow blink strike!
    if (def.blinkStrike) {
      w.recoil = 9;
      w.swingProgress = 1;
      const dist = Math.hypot(target.x - wx, target.y - wy);
      const ex = wx + Math.cos(angle) * Math.min(dist, def.range);
      const ey = wy + Math.sin(angle) * Math.min(dist, def.range);
      this.beams.push({ x1: wx, y1: wy, x2: ex, y2: ey, color: '#a860ff', accent: '#ffb5e8', width: 7, life: 0.16, maxLife: 0.16 });
      this.damageEnemy(target, baseDmg, isCrit, angle, knockback, p.slot, def.chillDuration ?? 0, false);
      soundEngine.playMelee();
      return;
    }

    // Soul Lantern: dark draining tether!
    if (def.lifeDrain) {
      const targetsCount = Math.min(3, w.tier >= 4 ? 3 : w.tier >= 3 ? 2 : 1);
      const sorted = [...this.enemies]
        .filter((e) => Math.hypot(e.x - wx, e.y - wy) <= def.range + e.radius)
        .sort((a, b) => distSq(wx, wy, a.x, a.y) - distSq(wx, wy, b.x, b.y))
        .slice(0, targetsCount);
      for (const t of sorted) {
        this.beams.push({ x1: wx, y1: wy, x2: t.x, y2: t.y, color: '#9c5cff', accent: '#7ef9c4', width: 5, life: 0.22, maxLife: 0.22 });
        this.damageEnemy(t, baseDmg, isCrit, Math.atan2(t.y - wy, t.x - wx), knockback, p.slot, 0, false);
        const healAmt = Math.max(0.5, (w.tier >= 2 ? 1.5 : 1) * (1 + p.stats.healingBonusPct / 100));
        if (Math.random() < Math.min(1, healAmt)) this.healPlayer(p, Math.max(1, Math.floor(healAmt)), false);
      }
      soundEngine.playZap();
      return;
    }

    // Prism Beam: instant piercing crystal beam!
    if (def.beamInstant) {
      w.recoil = 8;
      const rayCount = w.tier >= 4 ? 3 : w.tier >= 2 ? 2 : 1;
      for (let r = 0; r < rayCount; r++) {
        const off = rayCount === 1 ? 0 : (r - (rayCount - 1) / 2) * 0.14;
        const a = angle + off;
        const ex = wx + Math.cos(a) * def.range;
        const ey = wy + Math.sin(a) * def.range;
        this.beams.push({ x1: wx, y1: wy, x2: ex, y2: ey, color: '#7ef9ff', accent: '#e499ff', width: 9 + w.tier, life: 0.22, maxLife: 0.22 });
        for (const e of this.enemies) {
          const dx = e.x - wx;
          const dy = e.y - wy;
          const proj = dx * Math.cos(a) + dy * Math.sin(a);
          if (proj < 0 || proj > def.range) continue;
          const perp = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
          if (perp <= e.radius + 14) {
            this.damageEnemy(e, baseDmg, isCrit, a, knockback, p.slot, 0, false);
          }
        }
      }
      soundEngine.playZap();
      return;
    }

    if (def.kind === 'melee') {
      w.swingProgress = 1;
      w.swingDir *= -1;
      soundEngine.playMelee();
      const meleeRange = def.range * p.bodyScale;
      this.slashes.push({
        x: wx,
        y: wy,
        angle,
        arcWidth: eff.arcWidth,
        range: meleeRange,
        color: def.color,
        accent: def.accent,
        life: 0.2,
        maxLife: 0.2,
      });
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - wx, e.y - wy);
        if (d <= meleeRange + e.radius) {
          let diff = Math.atan2(e.y - wy, e.x - wx) - angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= eff.arcWidth * 0.56) {
            this.damageEnemy(e, baseDmg, isCrit, angle, knockback, p.slot, def.chillDuration ?? 0, false);
          }
        }
      }
      if (eff.shockwaveRadius > 0) {
        const ix = wx + Math.cos(angle) * meleeRange * 0.65;
        const iy = wy + Math.sin(angle) * meleeRange * 0.65;
        this.spawnRing(ix, iy, eff.shockwaveRadius, def.accent);
        this.screenShake = Math.max(this.screenShake, 4.5);
        for (const e of this.enemies) {
          if (Math.hypot(e.x - ix, e.y - iy) <= eff.shockwaveRadius + e.radius) {
            this.damageEnemy(e, Math.round(baseDmg * 0.55), false, Math.atan2(e.y - iy, e.x - ix), knockback * 1.15, p.slot, 0, false);
          }
        }
      }
      // Void Scythe delayed shadow echo slash!
      if (def.shadowEcho) {
        const echoMult = 0.55 + w.tier * 0.12;
        this.delayedSlashes.push({
          ownerSlot: p.slot,
          x: wx,
          y: wy,
          angle,
          arcWidth: eff.arcWidth * 1.05,
          range: meleeRange * 1.08,
          damage: Math.max(1, Math.round(baseDmg * echoMult)),
          knockback: Math.round(knockback * 0.6),
          critMult,
          timer: 0.28,
        });
      }
      return;
    }

    // Seed Mortar / Magma Ring lobbed projectile
    if (def.id === 'seed_mortar' || def.id === 'magma_ring') {
      w.recoil = 8;
      soundEngine.playShoot(true);
      this.projectiles.push({
        fromPlayer: true,
        ownerSlot: p.slot,
        x: wx,
        y: wy,
        vx: 0,
        vy: 0,
        radius: 10,
        damage: baseDmg,
        life: 1.0,
        color: def.color,
        accent: def.accent,
        knockback,
        bounces: 0,
        pierce: 0,
        aoeRadius: eff.aoeRadius,
        chillDuration: 0,
        burnDuration: def.burnDuration,
        burnDps: def.burnDps ? Math.round(def.burnDps * (1 + (w.tier - 1) * 0.45) * GLOBAL_PLAYER_DMG_MULT) : undefined,
        crit: isCrit,
        hitIds: new Set(),
        weaponId: def.id,
        startX: wx,
        startY: wy,
        targetX: target.x,
        targetY: target.y,
        flightTime: 0.65,
        elapsed: 0,
      });
      return;
    }

    // Standard / Homing / Boomerang / Bounce / Fire Cone Ranged Projectiles
    w.recoil = 6;
    const count = def.id === 'sawblade_yoyo' && w.tier >= 3 ? 2 : eff.pelletCount;
    const spread = def.spread ?? 0;
    const speed = def.projectileSpeed ?? 650;
    soundEngine.playShoot(def.id === 'pulp_shotgun' || def.id === 'water_balloon');

    for (let k = 0; k < count; k++) {
      const offset = count === 1 ? (Math.random() - 0.5) * spread : ((k / (count - 1)) - 0.5) * spread;
      const a = angle + offset;
      this.projectiles.push({
        fromPlayer: true,
        ownerSlot: p.slot,
        x: wx + Math.cos(a) * 16,
        y: wy + Math.sin(a) * 16,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        radius:
          def.id === 'volleyball'
            ? 13
            : def.id === 'water_balloon'
              ? 11
              : def.id === 'sawblade_yoyo'
                ? 12 + w.tier
                : def.id === 'dragon_pepper'
                  ? 8
                  : 6,
        damage: baseDmg,
        life: def.range / speed + (def.bounces ? 0.8 : def.boomerang ? 0.9 : 0.25),
        color: def.color,
        accent: def.accent,
        knockback,
        bounces: eff.bounces,
        pierce: eff.pierce,
        aoeRadius: eff.aoeRadius,
        chillDuration: def.chillDuration ?? 0,
        burnDuration: def.burnDuration,
        burnDps: def.burnDps ? Math.round(def.burnDps * (1 + (w.tier - 1) * 0.45) * GLOBAL_PLAYER_DMG_MULT) : undefined,
        homing: def.homing,
        boomerang: def.boomerang,
        spin: 0,
        crit: isCrit,
        hitIds: new Set(),
        weaponId: def.id,
      });
    }
  }

  // ---- ENGINEERING SUMMONS (EVOLVING TURRETS, TESLA PYLONS, DRONES, MEGA-TURRET) ----
  private updateSummons(dt: number) {
    for (const s of this.summons) {
      const owner = this.players[s.ownerSlot];
      if (!owner || !owner.alive) continue;
      if (s.recoil > 0) s.recoil = Math.max(0, s.recoil - dt * 12);

      // Orbiting drone chases around owner
      if (s.kind === 'drone') {
        s.orbitAngle += dt * 1.65;
        const tx = owner.x + Math.cos(s.orbitAngle) * 76;
        const ty = owner.y + Math.sin(s.orbitAngle) * 58;
        s.x += (tx - s.x) * Math.min(1, dt * 6);
        s.y += (ty - s.y) * Math.min(1, dt * 6);
      }

      // Mega-Turret Repair Bots aura
      if (s.kind === 'mega_turret' && owner.architectTurret && owner.architectTurret.repairPulse > 0) {
        s.mortarTimer -= dt;
        const healAmt = owner.architectTurret.repairPulse * (1 + owner.stats.healingBonusPct / 100) * dt;
        owner.regenAccum += healAmt;
        if (owner.regenAccum >= 1) {
          const g = Math.floor(owner.regenAccum);
          owner.regenAccum -= g;
          this.healPlayer(owner, g, false);
        }
        // Auto-Mortar Attachment
        if (owner.architectTurret.mortarCooldown > 0 && s.mortarTimer <= 0 && this.enemies.length > 0) {
          s.mortarTimer = owner.architectTurret.mortarCooldown;
          const target = this.enemies[Math.floor(Math.random() * this.enemies.length)];
          this.delayedMortars.push({
            fromPlayer: true,
            ownerSlot: owner.slot,
            x: target.x,
            y: target.y,
            radius: 90 + owner.architectTurret.aoeRadius,
            damage: Math.max(10, Math.round(owner.architectTurret.damage * 1.8 * GLOBAL_PLAYER_DMG_MULT)),
            timer: 0.72,
            duration: 0.72,
            color: '#ff8243',
          });
        }
      }

      let nearest: Enemy | null = null;
      let bestD2 = s.range * s.range;
      for (const e of this.enemies) {
        const d2 = distSq(s.x, s.y, e.x, e.y);
        if (d2 < bestD2) {
          bestD2 = d2;
          nearest = e;
        }
      }
      if (!nearest) continue;

      s.angle = Math.atan2(nearest.y - s.y, nearest.x - s.x);
      s.cooldownTimer -= dt;
      if (s.cooldownTimer > 0) continue;

      if (s.kind === 'mega_turret' && owner.architectTurret) {
        const t = owner.architectTurret;
        s.cooldownTimer = Math.max(0.12, 0.65 / Math.max(0.4, 1 + t.fireRatePct / 100));
        s.recoil = 8;
        const shots = Math.max(1, t.multiShot);
        const isCrit = Math.random() * 100 < t.critChance;
        const dmg = Math.max(2, Math.round(t.damage * (isCrit ? 1.9 : 1) * GLOBAL_PLAYER_DMG_MULT));
        soundEngine.playTurretShot();
        for (let k = 0; k < shots; k++) {
          const off = shots === 1 ? 0 : (k - (shots - 1) / 2) * 0.14;
          const a = s.angle + off;
          this.projectiles.push({
            fromPlayer: true,
            fromEngineering: true,
            ownerSlot: owner.slot,
            x: s.x + Math.cos(a) * 26,
            y: s.y + Math.sin(a) * 26,
            vx: Math.cos(a) * 740,
            vy: Math.sin(a) * 740,
            radius: 7 + t.tier,
            damage: dmg,
            life: 0.9,
            color: TIER_COLORS[t.tier].border,
            accent: '#fff2a8',
            knockback: 110,
            bounces: 0,
            pierce: t.pierce,
            aoeRadius: t.aoeRadius,
            chillDuration: t.frostSlow,
            chainArcs: t.chainArcs,
            crit: isCrit,
            hitIds: new Set(),
          });
        }
      } else if (s.kind === 'tesla_pylon') {
        s.cooldownTimer = s.cooldown;
        s.recoil = 5;
        soundEngine.playZap();
        this.fireChainLightning(s.x, s.y, nearest, s.damage, Math.max(2, s.chainCount), s.ownerSlot, '#73e2ff', '#c385ff');
      } else {
        s.cooldownTimer = s.cooldown;
        s.recoil = 6;
        soundEngine.playTurretShot();
        const isCrit = Math.random() * 100 < owner.stats.critChance;
        const dmg = isCrit ? Math.round(s.damage * s.critMult) : s.damage;
        const count = s.kind === 'turret' && s.tier >= 2 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const off = count === 1 ? 0 : (k === 0 ? -0.09 : 0.09);
          const a = s.angle + off;
          this.projectiles.push({
            fromPlayer: true,
            fromEngineering: true,
            ownerSlot: s.ownerSlot,
            x: s.x + Math.cos(a) * 18,
            y: s.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 660,
            vy: Math.sin(a) * 660,
            radius: 5 + s.tier,
            damage: dmg,
            life: 0.85,
            color: TIER_COLORS[s.tier].border,
            accent: '#ffe082',
            knockback: 70,
            bounces: 0,
            pierce: s.tier >= 4 ? 2 : s.tier >= 3 ? 1 : 0,
            aoeRadius: 0,
            chillDuration: 0,
            homing: s.kind === 'drone',
            crit: isCrit,
            hitIds: new Set(),
          });
        }
      }
    }
  }

  private fireChainLightning(
    startX: number,
    startY: number,
    first: Enemy,
    damage: number,
    maxChains: number,
    ownerSlot: PlayerSlotIndex,
    color: string,
    accent: string
  ) {
    let curX = startX;
    let curY = startY;
    let current: Enemy | null = first;
    const hit = new Set<number>();

    for (let i = 0; i < maxChains && current; i++) {
      hit.add(current.id);
      this.beams.push({ x1: curX, y1: curY, x2: current.x, y2: current.y, color, accent, width: 4, life: 0.16, maxLife: 0.16 });
      this.damageEnemy(current, damage, false, Math.atan2(current.y - curY, current.x - curX), 40, ownerSlot, 0, true);
      curX = current.x;
      curY = current.y;
      let next: Enemy | null = null;
      let best = 155 * 155;
      for (const e of this.enemies) {
        if (hit.has(e.id) || e.hp <= 0) continue;
        const d2 = distSq(curX, curY, e.x, e.y);
        if (d2 < best) {
          best = d2;
          next = e;
        }
      }
      current = next;
    }
  }

  // ---- 5 DEPLOYED STRUCTURES ----
  private updateStructures(dt: number) {
    for (const st of this.deployedStructures) {
      const def = STRUCTURE_MAP[st.id];
      const owner = this.players[st.ownerSlot];
      if (!owner) continue;
      if (st.pulseAnim > 0) st.pulseAnim = Math.max(0, st.pulseAnim - dt * 2.2);
      st.timer -= dt;
      if (st.timer > 0) continue;

      st.timer = def.cooldown;
      st.pulseAnim = 1;

      if (st.id === 'mine_layer') {
        if (this.landmines.length < 18) {
          this.landmines.push({
            ownerSlot: st.ownerSlot,
            x: st.x + randRange(-42, 42),
            y: st.y + randRange(-42, 42),
            damage: Math.max(12, Math.round((24 + this.wave * 3 + owner.stats.elementalDmg * 2) * GLOBAL_PLAYER_DMG_MULT)),
            radius: 64,
            armTimer: 0.4,
            life: 16,
          });
        }
      } else if (st.id === 'healing_fountain') {
        const healAmt = Math.max(2, Math.round(3 * (1 + owner.stats.healingBonusPct / 100)));
        this.spawnRing(st.x, st.y, def.radius, '#7ce85b');
        for (const p of this.players) {
          if (p.alive && Math.hypot(p.x - st.x, p.y - st.y) <= def.radius) {
            this.healPlayer(p, healAmt, true);
          }
        }
      } else if (st.id === 'frost_totem') {
        this.spawnRing(st.x, st.y, def.radius, '#73e2ff');
        for (const e of this.enemies) {
          if (Math.hypot(e.x - st.x, e.y - st.y) <= def.radius + e.radius) {
            e.chillTimer = Math.max(e.chillTimer, 2.2);
          }
        }
      } else if (st.id === 'bumper_pad') {
        let hitAny = false;
        const dmg = Math.max(4, Math.round((12 + owner.stats.thorns * 0.6) * GLOBAL_PLAYER_DMG_MULT));
        for (const e of this.enemies) {
          if (Math.hypot(e.x - st.x, e.y - st.y) <= def.radius + e.radius + 14) {
            hitAny = true;
            this.damageEnemy(e, dmg, false, Math.atan2(e.y - st.y, e.x - st.x), 420, st.ownerSlot, 0, true);
          }
        }
        if (hitAny) this.spawnRing(st.x, st.y, def.radius + 18, '#f5be41');
      } else if (st.id === 'magnet_spire') {
        this.spawnRing(st.x, st.y, 140, '#c385ff');
        for (const pk of this.pickups) {
          if (Math.hypot(pk.x - st.x, pk.y - st.y) <= def.radius) {
            pk.magnetized = true;
          }
        }
      }
    }
  }

  private updateLandmines(dt: number) {
    for (let i = this.landmines.length - 1; i >= 0; i--) {
      const m = this.landmines[i];
      m.armTimer -= dt;
      m.life -= dt;
      if (m.life <= 0) {
        this.landmines.splice(i, 1);
        continue;
      }
      if (m.armTimer > 0) continue;
      let triggered = false;
      for (const e of this.enemies) {
        if (Math.hypot(e.x - m.x, e.y - m.y) <= e.radius + 22) {
          triggered = true;
          break;
        }
      }
      if (triggered) {
        this.spawnRing(m.x, m.y, m.radius, '#ff7847');
        soundEngine.playShoot(true);
        for (const e of this.enemies) {
          if (Math.hypot(e.x - m.x, e.y - m.y) <= m.radius + e.radius) {
            this.damageEnemy(e, m.damage, false, Math.atan2(e.y - m.y, e.x - m.x), 210, m.ownerSlot, 0, true);
          }
        }
        this.landmines.splice(i, 1);
      }
    }
  }

  private updatePools(dt: number) {
    for (let i = this.pools.length - 1; i >= 0; i--) {
      const pool = this.pools[i];
      pool.life -= dt;
      pool.tickTimer -= dt;
      if (pool.life <= 0) {
        this.pools.splice(i, 1);
        continue;
      }
      if (pool.tickTimer <= 0 && pool.dps > 0) {
        pool.tickTimer = 0.35;
        if (pool.fromPlayer) {
          for (const e of this.enemies) {
            if (Math.hypot(e.x - pool.x, e.y - pool.y) <= pool.radius + e.radius) {
              this.damageEnemy(e, Math.max(1, Math.round(pool.dps * 0.35)), false, 0, 10, pool.ownerSlot === -1 ? 0 : pool.ownerSlot, 0, false);
            }
          }
        } else {
          for (const p of this.players) {
            if (p.alive && Math.hypot(p.x - pool.x, p.y - pool.y) <= pool.radius + p.radius * 0.7) {
              this.damagePlayer(p, pool.dps, pool.x, pool.y);
            }
          }
        }
      }
    }
  }

  private updateBeams(dt: number) {
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
  }

  private updateDelayedSlashes(dt: number) {
    for (let i = this.delayedSlashes.length - 1; i >= 0; i--) {
      const ds = this.delayedSlashes[i];
      ds.timer -= dt;
      if (ds.timer <= 0) {
        this.slashes.push({
          x: ds.x,
          y: ds.y,
          angle: ds.angle,
          arcWidth: ds.arcWidth,
          range: ds.range,
          color: '#b366ff',
          accent: '#ffb5e8',
          life: 0.22,
          maxLife: 0.22,
        });
        for (const e of this.enemies) {
          if (Math.hypot(e.x - ds.x, e.y - ds.y) <= ds.range + e.radius) {
            let diff = Math.atan2(e.y - ds.y, e.x - ds.x) - ds.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) <= ds.arcWidth * 0.56) {
              this.damageEnemy(e, ds.damage, false, ds.angle, ds.knockback, ds.ownerSlot, 0, false);
            }
          }
        }
        this.delayedSlashes.splice(i, 1);
      }
    }
  }

  private updateDelayedMortars(dt: number) {
    for (let i = this.delayedMortars.length - 1; i >= 0; i--) {
      const m = this.delayedMortars[i];
      m.timer -= dt;
      if (m.timer <= 0) {
        this.spawnRing(m.x, m.y, m.radius, m.color);
        this.screenShake = Math.max(this.screenShake, m.fromPlayer ? 5 : 6.5);
        soundEngine.playShoot(true);
        if (m.fromPlayer) {
          for (const e of this.enemies) {
            if (Math.hypot(e.x - m.x, e.y - m.y) <= m.radius + e.radius) {
              this.damageEnemy(e, m.damage, false, Math.atan2(e.y - m.y, e.x - m.x), 180, m.ownerSlot === -1 ? 0 : m.ownerSlot, 0, true);
            }
          }
        } else {
          for (const p of this.players) {
            if (p.alive && Math.hypot(p.x - m.x, p.y - m.y) <= m.radius + p.radius * 0.65) {
              this.damagePlayer(p, m.damage, m.x, m.y);
            }
          }
        }
        this.delayedMortars.splice(i, 1);
      }
    }
  }

  // ---- SPAWNING (INCLUDING D1–D5 EXCLUSIVE ENEMIES!) ----
  private pickEnemyKindForWave(): EnemyKind {
    const r = Math.random();
    const w = this.wave;
    // BLOB MADNESS: 100% original Blobfish enemies ONLY!
    if (this.lobby.mode === 'blob_madness') {
      if (w === 1) return r < 0.78 ? 'guppy_blob' : 'bubble_blob';
      if (w <= 3) {
        if (r < 0.42) return 'guppy_blob';
        if (r < 0.72) return 'jelly_puff';
        return 'bubble_blob';
      }
      if (w <= 6) {
        if (r < 0.28) return 'guppy_blob';
        if (r < 0.5) return 'jelly_puff';
        if (r < 0.7) return 'chonk_blob';
        if (r < 0.86) return 'bubble_blob';
        return 'zoomer_blob';
      }
      if (r < 0.2) return 'guppy_blob';
      if (r < 0.38) return 'jelly_puff';
      if (r < 0.58) return 'chonk_blob';
      if (r < 0.78) return 'zoomer_blob';
      return 'bubble_blob';
    }
    // Danger-exclusive enemies appear right from Wave 2+ at that Danger tier!
    if (this.danger >= 5 && w >= 4 && r < 0.14) return 'void_sovereign';
    if (this.danger >= 4 && w >= 3 && r < 0.16) return 'shadow_stalker';
    if (this.danger >= 3 && w >= 3 && r < 0.18) return 'arc_wisp';
    if (this.danger >= 2 && w >= 2 && r < 0.2) return 'ember_beetle';
    if (this.danger >= 1 && w >= 2 && r < 0.22) return 'bramble_runner';

    if (w === 1) return r < 0.72 ? 'sprout' : 'slime_melon';
    if (w <= 3) {
      if (r < 0.34) return 'sprout';
      if (r < 0.56) return 'wasp';
      if (r < 0.74) return 'slime_melon';
      return 'acorn';
    }
    if (w <= 7) {
      if (r < 0.18) return 'sprout';
      if (r < 0.34) return 'wasp';
      if (r < 0.48) return 'acorn';
      if (r < 0.62) return 'slime_melon';
      if (r < 0.74) return 'spitter';
      if (r < 0.86) return 'shield_chestnut';
      return 'splitter_pod';
    }
    if (r < 0.12) return 'wasp';
    if (r < 0.24) return 'acorn';
    if (r < 0.36) return 'slime_melon';
    if (r < 0.48) return 'shield_chestnut';
    if (r < 0.59) return 'spitter';
    if (r < 0.7) return 'charger';
    if (r < 0.8) return 'splitter_pod';
    if (r < 0.9) return 'healer_mushroom';
    return 'sniper_firefly';
  }

  private updateSpawning(dt: number) {
    const dangerDef = DANGER_MAP[this.danger];
    const curseMult = 1 + this.getAverageCurse() * 0.015;
    const cap = Math.min(48, 12 + this.wave * 2 + (this.players.length - 1) * 6);
    if (this.enemies.length + this.telegraphs.length >= cap) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const interval = Math.max(0.28, (1.55 - this.wave * 0.055) / (dangerDef.spawnRateMult * (1 + (this.players.length - 1) * 0.2) * curseMult));
      this.spawnTimer = interval;
      const batch = Math.min(4, 1 + Math.floor(this.wave / 5) + (this.players.length >= 3 ? 1 : 0));
      for (let i = 0; i < batch; i++) this.queueEnemySpawn(this.pickEnemyKindForWave());
    }
  }

  private queueEnemySpawn(kind: EnemyKind) {
    let x = this.arenaW / 2;
    let y = this.arenaH / 2;
    for (let t = 0; t < 12; t++) {
      const p = this.clampToArena(randRange(65, this.arenaW - 65), randRange(65, this.arenaH - 65), 24);
      const tooClose = this.players.some((pl) => pl.alive && distSq(p.x, p.y, pl.x, pl.y) < 165 * 165);
      x = p.x;
      y = p.y;
      if (!tooClose) break;
    }
    this.telegraphs.push({ x, y, kind, timer: 0.72, duration: 0.72 });
  }

  private updateTelegraphs(dt: number) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      t.timer -= dt;
      if (t.timer <= 0) {
        this.spawnEnemy(t.kind, t.x, t.y);
        this.telegraphs.splice(i, 1);
      }
    }
  }

  private getRegularEnemyBaseHp(): number {
    const dangerDef = DANGER_MAP[this.danger];
    const curseHp = 1 + this.getAverageCurse() * 0.012;
    const coopHp = 1 + (this.players.length - 1) * 0.42;
    // Steeper HP scaling every single round!
    return (16 + this.wave * 8 + Math.pow(this.wave, 1.55) * 3.1) * dangerDef.enemyHpMult * coopHp * curseHp;
  }

  private spawnEnemy(kind: EnemyKind, x: number, y: number) {
    const dangerDef = DANGER_MAP[this.danger];
    const waveDmgScale = (1 + (this.wave - 1) * 0.14) * dangerDef.enemyDmgMult;
    const baseHp = this.getRegularEnemyBaseHp();
    const spdScale = (1 + Math.min(0.45, (this.wave - 1) * 0.02)) * dangerDef.enemySpeedMult;

    let radius = 16;
    let hp = baseHp;
    let speed = 84 * spdScale;
    let damage = Math.max(2, Math.round(3 * waveDmgScale));
    let seedValue = 1 + Math.floor(this.wave / 4);

    if (kind === 'mini_sprout') { radius = 11; hp = baseHp * 0.42; speed = 112 * spdScale; damage = Math.max(1, Math.round(2 * waveDmgScale)); seedValue = 1; }
    else if (kind === 'wasp') { radius = 14; hp = baseHp * 0.72; speed = 136 * spdScale; damage = Math.max(2, Math.round(3 * waveDmgScale)); }
    else if (kind === 'acorn') { radius = 21; hp = baseHp * 1.95; speed = 64 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 1; }
    else if (kind === 'spitter') { radius = 17; hp = baseHp * 1.05; speed = 72 * spdScale; damage = Math.max(2, Math.round(4 * waveDmgScale)); seedValue += 1; }
    else if (kind === 'charger') { radius = 19; hp = baseHp * 1.45; speed = 84 * spdScale; damage = Math.max(3, Math.round(6 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'slime_melon') { radius = 19; hp = baseHp * 1.15; speed = 96 * spdScale; damage = Math.max(2, Math.round(3 * waveDmgScale)); }
    else if (kind === 'shield_chestnut') { radius = 21; hp = baseHp * 1.75; speed = 70 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'healer_mushroom') { radius = 18; hp = baseHp * 1.25; speed = 60 * spdScale; damage = Math.max(2, Math.round(3 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'splitter_pod') { radius = 22; hp = baseHp * 1.5; speed = 66 * spdScale; damage = Math.max(2, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'sniper_firefly') { radius = 15; hp = baseHp * 0.9; speed = 92 * spdScale; damage = Math.max(3, Math.round(6 * waveDmgScale)); seedValue += 2; }
    // 5 Danger-exclusive enemies
    else if (kind === 'bramble_runner') { radius = 16; hp = baseHp * 1.1; speed = 132 * spdScale; damage = Math.max(3, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'ember_beetle') { radius = 20; hp = baseHp * 1.6; speed = 92 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'arc_wisp') { radius = 16; hp = baseHp * 1.2; speed = 104 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 3; }
    else if (kind === 'shadow_stalker') { radius = 18; hp = baseHp * 1.45; speed = 128 * spdScale; damage = Math.max(4, Math.round(7 * waveDmgScale)); seedValue += 3; }
    else if (kind === 'void_sovereign') { radius = 24; hp = baseHp * 2.5; speed = 78 * spdScale; damage = Math.max(4, Math.round(7 * waveDmgScale)); seedValue += 5; }
    // 6 Blob Madness Blobfish enemy types
    else if (kind === 'guppy_blob') { radius = 19; hp = baseHp * 0.92; speed = 88 * spdScale; damage = Math.max(2, Math.round(3 * waveDmgScale)); seedValue += 1; }
    else if (kind === 'jelly_puff') { radius = 21; hp = baseHp * 1.1; speed = 72 * spdScale; damage = Math.max(2, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'chonk_blob') { radius = 28; hp = baseHp * 2.15; speed = 64 * spdScale; damage = Math.max(3, Math.round(6 * waveDmgScale)); seedValue += 3; }
    else if (kind === 'zoomer_blob') { radius = 18; hp = baseHp * 1.0; speed = 132 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'bubble_blob') { radius = 23; hp = baseHp * 1.4; speed = 68 * spdScale; damage = Math.max(2, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'baby_blob') { radius = 12; hp = baseHp * 0.45; speed = 108 * spdScale; damage = Math.max(1, Math.round(2 * waveDmgScale)); seedValue = 1; }

    this.enemies.push({
      id: this.nextEnemyId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      radius,
      hp: Math.round(hp),
      maxHp: Math.round(hp),
      speed,
      damage,
      seedValue,
      hitFlash: 0,
      wobble: Math.random() * 6,
      facingAngle: 0,
      stateTimer: randRange(1.4, 2.8),
      attackCooldown: randRange(1.4, 2.4),
      charging: false,
      chargeDirX: 0,
      chargeDirY: 0,
      chargeWindup: 0,
      chillTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      burnOwnerSlot: -1,
      aimAngle: 0,
      aimingTimer: 0,
      jumpPhase: Math.random() * 6,
      phaseAlpha: 1,
      bossMoveIdx: 0,
      bossLaserAngle: 0,
      bossLaserTimer: 0,
      bossAttackLabel: '',
    });
  }

  private spawnElite() {
    const dangerDef = DANGER_MAP[this.danger];
    const hp = Math.round(this.getRegularEnemyBaseHp() * 10);
    const dmg = Math.max(4, Math.round((6 + this.wave * 0.5) * dangerDef.enemyDmgMult));
    const p = this.clampToArena(randRange(120, this.arenaW - 120), 90, 32);
    soundEngine.playBossSpawn();
    this.showToast('Elite Brawler incoming!');
    this.enemies.push({
      id: this.nextEnemyId++,
      kind: 'elite',
      x: p.x,
      y: p.y,
      vx: 0,
      vy: 0,
      radius: 32,
      hp,
      maxHp: hp,
      speed: 98 * dangerDef.enemySpeedMult,
      damage: dmg,
      seedValue: 18,
      hitFlash: 0,
      wobble: 0,
      facingAngle: 0,
      stateTimer: 1.5,
      attackCooldown: 1.8,
      charging: false,
      chargeDirX: 0,
      chargeDirY: 0,
      chargeWindup: 0,
      chillTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      burnOwnerSlot: -1,
      aimAngle: 0,
      aimingTimer: 0,
      jumpPhase: 0,
      phaseAlpha: 1,
      bossMoveIdx: 0,
      bossLaserAngle: 0,
      bossLaserTimer: 0,
      bossAttackLabel: '',
    });
  }

  // SOLO 1v1 BOSS WITH +2500% HEALTH (26× regular wave enemy HP!)
  private spawnBoss() {
    this.bossSpawnedThisWave = true;
    const dangerDef = DANGER_MAP[this.danger];
    const isBlobBoss = this.lobby.mode === 'blob_madness';
    const bossName = isBlobBoss ? 'King Blobfish' : dangerDef.bossName;
    const bossHp = Math.round(this.getRegularEnemyBaseHp() * (isBlobBoss ? 22 : 26));
    const bossDmg = Math.max(5, Math.round((6 + this.wave * 0.55) * dangerDef.enemyDmgMult));

    soundEngine.playBossSpawn();
    this.screenShake = 11;
    this.showToast(`BOSS: ${bossName}`);
    this.enemies.push({
      id: this.nextEnemyId++,
      kind: 'boss',
      x: this.arenaW / 2,
      y: Math.max(140, this.arenaH * 0.24),
      vx: 0,
      vy: 0,
      radius: isBlobBoss ? 72 : 48,
      hp: bossHp,
      maxHp: bossHp,
      speed: (isBlobBoss ? 82 : 88) * dangerDef.enemySpeedMult,
      damage: bossDmg,
      seedValue: 55,
      hitFlash: 0,
      wobble: 0,
      facingAngle: Math.PI / 2,
      stateTimer: 1.6,
      attackCooldown: 1.9,
      charging: false,
      chargeDirX: 0,
      chargeDirY: 0,
      chargeWindup: 0,
      chillTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      burnOwnerSlot: -1,
      aimAngle: 0,
      aimingTimer: 0,
      jumpPhase: 0,
      phaseAlpha: 1,
      bossMoveIdx: 0,
      bossLaserAngle: 0,
      bossLaserTimer: 0,
      bossAttackLabel: 'Preparing',
    });
  }

  private getNearestAlivePlayer(x: number, y: number): PlayerState | null {
    let best: PlayerState | null = null;
    let bestD2 = Infinity;
    for (const p of this.players) {
      if (!p.alive) continue;
      const d2 = distSq(x, y, p.x, p.y);
      if (d2 < bestD2) {
        bestD2 = d2;
        best = p;
      }
    }
    return best;
  }

  private updateEnemies(dt: number) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.chillTimer > 0) e.chillTimer -= dt;
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.hp -= e.burnDps * dt;
        if (e.hp <= 0) {
          this.killEnemy(e, e.burnOwnerSlot === -1 ? 0 : e.burnOwnerSlot, false);
          this.enemies.splice(i, 1);
          continue;
        }
      }

      let slimeSlow = 1;
      for (const pl of this.pools) {
        if (pl.isSlimeTrail && pl.slowPct && Math.hypot(e.x - pl.x, e.y - pl.y) <= pl.radius + e.radius * 0.7) {
          slimeSlow = Math.min(slimeSlow, 1 - pl.slowPct);
        }
      }
      const slowMult = (e.chillTimer > 0 ? 0.56 : 1) * slimeSlow;
      e.wobble += dt * (e.kind === 'wasp' ? 14 : 7.5) * slowMult;
      e.jumpPhase += dt * 5.2 * slowMult;

      const target = this.getNearestAlivePlayer(e.x, e.y);
      if (!target) continue;

      const dx = target.x - e.x;
      const dy = target.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const toPlayerAngle = Math.atan2(dy, dx);
      e.facingAngle = toPlayerAngle;

      if (e.kind === 'boss') {
        this.updateBossBehavior(e, target, toPlayerAngle, dt * slowMult);
      } else if (e.kind === 'charger' || e.kind === 'elite' || e.kind === 'zoomer_blob') {
        this.updateChargerBehavior(e, dx, dy, dist, dt * slowMult);
      } else if (e.kind === 'spitter' || e.kind === 'jelly_puff') {
        const desired = dist < 230 ? -0.55 : dist > 340 ? 0.8 : 0.05;
        e.vx += ((dx / dist) * e.speed * desired - e.vx) * Math.min(1, dt * 5);
        e.vy += ((dy / dist) * e.speed * desired - e.vy) * Math.min(1, dt * 5);
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0) {
          e.attackCooldown = e.kind === 'jelly_puff' ? 2.4 : 2.6;
          this.spawnEnemyProjectile(
            e.x,
            e.y,
            toPlayerAngle,
            e.kind === 'jelly_puff' ? 245 : 260,
            e.damage,
            e.kind === 'jelly_puff' ? '#ff7eb6' : '#b26ef5',
            e.kind === 'jelly_puff' ? 9 : 7
          );
        }
      } else if (e.kind === 'sniper_firefly') {
        if (e.aimingTimer > 0) {
          e.aimingTimer -= dt;
          e.vx *= 0.82;
          e.vy *= 0.82;
          if (e.aimingTimer <= 0) {
            this.spawnEnemyProjectile(e.x, e.y, e.aimAngle, 520, e.damage + 2, '#ff5c72', 8);
            e.attackCooldown = 3.2;
          }
        } else {
          const desired = dist < 280 ? -0.7 : dist > 390 ? 0.75 : 0.1;
          e.vx += ((dx / dist) * e.speed * desired - e.vx) * Math.min(1, dt * 5);
          e.vy += ((dy / dist) * e.speed * desired - e.vy) * Math.min(1, dt * 5);
          e.attackCooldown -= dt;
          if (e.attackCooldown <= 0) {
            e.aimAngle = toPlayerAngle;
            e.aimingTimer = 0.78;
          }
        }
      } else if (e.kind === 'healer_mushroom') {
        e.vx += ((dx / dist) * e.speed * 0.5 - e.vx) * Math.min(1, dt * 4);
        e.vy += ((dy / dist) * e.speed * 0.5 - e.vy) * Math.min(1, dt * 4);
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0) {
          e.attackCooldown = 3.8;
          this.spawnRing(e.x, e.y, 128, '#7ce85b');
          for (const other of this.enemies) {
            if (other.id !== e.id && Math.hypot(other.x - e.x, other.y - e.y) <= 130) {
              other.hp = Math.min(other.maxHp, other.hp + Math.round(other.maxHp * 0.15));
            }
          }
        }
      } else if (e.kind === 'ember_beetle') {
        // D2 exclusive: leaves burning trail pools!
        e.vx += ((dx / dist) * e.speed - e.vx) * Math.min(1, dt * 5);
        e.vy += ((dy / dist) * e.speed - e.vy) * Math.min(1, dt * 5);
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0) {
          e.attackCooldown = 1.9;
          this.pools.push({
            fromPlayer: false,
            ownerSlot: -1,
            x: e.x,
            y: e.y,
            radius: 26,
            dps: Math.max(2, Math.round(e.damage * 0.6)),
            life: 2.6,
            maxLife: 2.6,
            tickTimer: 0.3,
            color: '#ff6e3a',
          });
        }
      } else if (e.kind === 'arc_wisp') {
        // D3 exclusive: blinks closer periodically!
        e.vx += ((dx / dist) * e.speed - e.vx) * Math.min(1, dt * 5);
        e.vy += ((dy / dist) * e.speed - e.vy) * Math.min(1, dt * 5);
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0 && dist > 120) {
          e.attackCooldown = 2.8;
          this.spawnRing(e.x, e.y, 26, '#73e2ff');
          const blink = this.clampToArena(e.x + (dx / dist) * 115, e.y + (dy / dist) * 115, e.radius);
          e.x = blink.x;
          e.y = blink.y;
          this.spawnRing(e.x, e.y, 32, '#c385ff');
        }
      } else if (e.kind === 'shadow_stalker') {
        // D4 exclusive: phases translucent then lunges fast!
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0) {
          e.attackCooldown = 2.9;
          e.stateTimer = 0.7;
        }
        if (e.stateTimer > 0) {
          e.stateTimer -= dt;
          e.phaseAlpha = 0.38;
          e.vx = (dx / dist) * e.speed * 1.65;
          e.vy = (dy / dist) * e.speed * 1.65;
        } else {
          e.phaseAlpha = 1;
          e.vx += ((dx / dist) * e.speed - e.vx) * Math.min(1, dt * 6);
          e.vy += ((dy / dist) * e.speed - e.vy) * Math.min(1, dt * 6);
        }
      } else if (e.kind === 'void_sovereign') {
        // D5 exclusive: casts spread void orbs!
        e.vx += ((dx / dist) * e.speed * 0.65 - e.vx) * Math.min(1, dt * 4);
        e.vy += ((dy / dist) * e.speed * 0.65 - e.vy) * Math.min(1, dt * 4);
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0) {
          e.attackCooldown = 2.4;
          for (let k = -1; k <= 1; k++) {
            this.spawnEnemyProjectile(e.x, e.y, toPlayerAngle + k * 0.32, 270, e.damage, '#c385ff', 8);
          }
        }
      } else {
        const speedBoost = e.kind === 'slime_melon' ? 0.55 + Math.abs(Math.sin(e.jumpPhase)) * 0.85 : 1;
        e.vx += ((dx / dist) * e.speed * speedBoost - e.vx) * Math.min(1, dt * 6);
        e.vy += ((dy / dist) * e.speed * speedBoost - e.vy) * Math.min(1, dt * 6);
      }

      // Soft separation
      for (let j = i - 1; j >= 0 && j >= i - 6; j--) {
        const o = this.enemies[j];
        const sdx = e.x - o.x;
        const sdy = e.y - o.y;
        const minD = e.radius + o.radius;
        const sd2 = sdx * sdx + sdy * sdy;
        if (sd2 > 0.01 && sd2 < minD * minD) {
          const sd = Math.sqrt(sd2);
          const push = ((minD - sd) / minD) * 140 * dt;
          e.x += (sdx / sd) * push;
          e.y += (sdy / sd) * push;
          o.x -= (sdx / sd) * push;
          o.y -= (sdy / sd) * push;
        }
      }

      const clamped = this.clampToArena(e.x + e.vx * dt, e.y + e.vy * dt, e.radius);
      e.x = clamped.x;
      e.y = clamped.y;

      for (const p of this.players) {
        if (!p.alive) continue;
        if (distSq(e.x, e.y, p.x, p.y) < (e.radius + p.radius * 0.8) ** 2) {
          this.damagePlayer(p, e.damage, e.x, e.y, e);
        }
      }
    }
  }

  private updateChargerBehavior(e: Enemy, dx: number, dy: number, dist: number, dt: number) {
    if (e.chargeWindup > 0) {
      e.chargeWindup -= dt;
      e.vx *= 0.8;
      e.vy *= 0.8;
      if (e.chargeWindup <= 0) {
        e.charging = true;
        e.stateTimer = 0.48;
      }
    } else if (e.charging) {
      e.vx = e.chargeDirX * e.speed * 3.1;
      e.vy = e.chargeDirY * e.speed * 3.1;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.charging = false;
        e.attackCooldown = e.kind === 'elite' ? 2.2 : 2.8;
      }
    } else {
      e.vx += ((dx / dist) * e.speed - e.vx) * Math.min(1, dt * 5);
      e.vy += ((dy / dist) * e.speed - e.vy) * Math.min(1, dt * 5);
      e.attackCooldown -= dt;
      if (e.attackCooldown <= 0 && dist < 340) {
        e.chargeDirX = dx / dist;
        e.chargeDirY = dy / dist;
        e.chargeWindup = 0.56;
      }
    }
  }

  // DISTINCT MULTI-ATTACK BOSS MOVESETS PER DANGER LEVEL (D0–D5)
  private updateBossBehavior(e: Enemy, target: PlayerState, toPlayerAngle: number, dt: number) {
    if (e.bossLaserTimer > 0) {
      e.bossLaserTimer -= dt;
      e.bossLaserAngle += dt * (0.95 + this.danger * 0.12);
      const ex = e.x + Math.cos(e.bossLaserAngle) * 760;
      const ey = e.y + Math.sin(e.bossLaserAngle) * 760;
      this.beams.push({ x1: e.x, y1: e.y, x2: ex, y2: ey, color: '#ff4d6d', accent: '#ffe082', width: 12, life: 0.06, maxLife: 0.06 });
      for (const p of this.players) {
        if (!p.alive) continue;
        const pdx = p.x - e.x;
        const pdy = p.y - e.y;
        const proj = pdx * Math.cos(e.bossLaserAngle) + pdy * Math.sin(e.bossLaserAngle);
        if (proj > 0 && proj < 760) {
          const perp = Math.abs(-pdx * Math.sin(e.bossLaserAngle) + pdy * Math.cos(e.bossLaserAngle));
          if (perp <= p.radius + 9) this.damagePlayer(p, e.damage, e.x, e.y, e);
        }
      }
    }

    if (e.chargeWindup > 0) {
      e.chargeWindup -= dt;
      e.vx *= 0.85;
      e.vy *= 0.85;
      e.bossAttackLabel = 'Telegraphed Dash!';
      if (e.chargeWindup <= 0) {
        e.charging = true;
        e.stateTimer = 0.56;
        soundEngine.playDash();
      }
      return;
    }

    if (e.charging) {
      e.vx = e.chargeDirX * 420;
      e.vy = e.chargeDirY * 420;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.charging = false;
        e.attackCooldown = 1.6;
        this.spawnRing(e.x, e.y, 120, '#ff5c72');
      }
      return;
    }

    e.vx += (Math.cos(toPlayerAngle) * e.speed * 0.72 - e.vx) * Math.min(1, dt * 4);
    e.vy += (Math.sin(toPlayerAngle) * e.speed * 0.72 - e.vy) * Math.min(1, dt * 4);

    e.attackCooldown -= dt;
    if (e.attackCooldown > 0) return;

    const isBlobBoss = this.lobby.mode === 'blob_madness';
    const moves: string[] = isBlobBoss
      ? ['dash', 'fan', 'mortar', 'pools']
      : this.danger === 0
        ? ['dash', 'fan', 'mortar']
        : this.danger === 1
          ? ['dash', 'nova', 'mortar']
          : this.danger === 2
            ? ['spiral', 'pools', 'mortar']
            : this.danger === 3
              ? ['blink_dash', 'laser', 'ring']
              : this.danger === 4
                ? ['blink_dash', 'bounce_orbs', 'laser']
                : ['dash', 'spiral', 'mortar', 'laser', 'bounce_orbs', 'pools'];

    const move = moves[e.bossMoveIdx % moves.length];
    e.bossMoveIdx += 1;
    e.attackCooldown = isBlobBoss ? 2.1 : Math.max(1.5, 2.5 - this.danger * 0.14);

    if (move === 'dash' || move === 'blink_dash') {
      if (move === 'blink_dash') {
        const ang = Math.random() * Math.PI * 2;
        const pos = this.clampToArena(target.x + Math.cos(ang) * 210, target.y + Math.sin(ang) * 210, e.radius);
        this.spawnRing(e.x, e.y, 48, '#c385ff');
        e.x = pos.x;
        e.y = pos.y;
        this.spawnRing(e.x, e.y, 58, '#ff5c72');
      }
      const na = Math.atan2(target.y - e.y, target.x - e.x);
      e.chargeDirX = Math.cos(na);
      e.chargeDirY = Math.sin(na);
      e.chargeWindup = 0.65;
      e.bossAttackLabel = isBlobBoss
        ? 'Slime Tidal Dash!'
        : move === 'blink_dash'
          ? 'Blink Charge!'
          : 'Charge Dash!';
    } else if (move === 'fan') {
      e.bossAttackLabel = isBlobBoss ? 'Bubble Barrage!' : 'Seed Fan Volley';
      for (let k = -3; k <= 3; k++) {
        this.spawnEnemyProjectile(
          e.x,
          e.y,
          toPlayerAngle + k * 0.2,
          isBlobBoss ? 275 : 290,
          e.damage,
          isBlobBoss ? '#ff7eb6' : '#ff5c72',
          isBlobBoss ? 11 : 8
        );
      }
    } else if (move === 'nova' || move === 'spiral') {
      e.bossAttackLabel = move === 'nova' ? 'Spike Nova' : 'Ember Spiral';
      const count = 12 + this.danger * 2;
      for (let k = 0; k < count; k++) {
        const a = (Math.PI * 2 * k) / count + e.bossMoveIdx * 0.35;
        this.spawnEnemyProjectile(e.x, e.y, a, 240, e.damage, move === 'spiral' ? '#ff8243' : '#ff5c72', 9);
      }
    } else if (move === 'mortar') {
      e.bossAttackLabel = 'Mortar Barrage!';
      const shots = 3 + this.danger;
      for (let k = 0; k < shots; k++) {
        const px = k === 0 ? target.x : clamp(target.x + randRange(-180, 180), 80, this.arenaW - 80);
        const py = k === 0 ? target.y : clamp(target.y + randRange(-140, 140), 80, this.arenaH - 80);
        this.delayedMortars.push({
          fromPlayer: false,
          ownerSlot: -1,
          x: px,
          y: py,
          radius: 78,
          damage: e.damage + 2,
          timer: 1.05 + k * 0.14,
          duration: 1.05 + k * 0.14,
          color: '#ff5c72',
        });
      }
    } else if (move === 'pools') {
      e.bossAttackLabel = 'Cinder Pools!';
      for (let k = 0; k < 3; k++) {
        this.pools.push({
          fromPlayer: false,
          ownerSlot: -1,
          x: clamp(target.x + randRange(-140, 140), 90, this.arenaW - 90),
          y: clamp(target.y + randRange(-120, 120), 90, this.arenaH - 90),
          radius: 56,
          dps: Math.max(2, Math.round(e.damage * 0.65)),
          life: 4.5,
          maxLife: 4.5,
          tickTimer: 0.4,
          color: '#ff6e3a',
        });
      }
    } else if (move === 'laser') {
      e.bossAttackLabel = 'Sweeping Laser!';
      e.bossLaserAngle = toPlayerAngle - 0.55;
      e.bossLaserTimer = 1.65;
      soundEngine.playZap();
    } else if (move === 'ring') {
      e.bossAttackLabel = 'Shockwave Ring';
      this.spawnRing(e.x, e.y, 175, '#73e2ff');
      for (const p of this.players) {
        if (p.alive && Math.hypot(p.x - e.x, p.y - e.y) <= 175) {
          this.damagePlayer(p, e.damage, e.x, e.y, e);
        }
      }
    } else if (move === 'bounce_orbs') {
      e.bossAttackLabel = 'Bouncing Void Orbs';
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI * 2 * k) / 6 + Math.random() * 0.3;
        this.projectiles.push({
          fromPlayer: false,
          ownerSlot: -1,
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * 280,
          vy: Math.sin(a) * 280,
          radius: 10,
          damage: e.damage,
          life: 4.2,
          color: '#b366ff',
          accent: '#ffb5e8',
          knockback: 0,
          bounces: 3,
          pierce: 0,
          aoeRadius: 0,
          chillDuration: 0,
          crit: false,
          hitIds: new Set(),
          isBossOrb: true,
        });
      }
    }
  }

  private spawnEnemyProjectile(x: number, y: number, angle: number, speed: number, damage: number, color: string, radius = 7) {
    this.projectiles.push({
      fromPlayer: false,
      ownerSlot: -1,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      damage,
      life: 2.8,
      color,
      accent: '#ffffff',
      knockback: 0,
      bounces: 0,
      pierce: 0,
      aoeRadius: 0,
      chillDuration: 0,
      crit: false,
      hitIds: new Set(),
    });
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];

      // Lobbed mortar / magma ring
      if (pr.flightTime !== undefined && pr.elapsed !== undefined && pr.startX !== undefined && pr.startY !== undefined && pr.targetX !== undefined && pr.targetY !== undefined) {
        pr.elapsed += dt;
        const t = Math.min(1, pr.elapsed / pr.flightTime);
        pr.x = pr.startX + (pr.targetX - pr.startX) * t;
        pr.y = pr.startY + (pr.targetY - pr.startY) * t;
        if (t >= 1) {
          this.spawnRing(pr.targetX, pr.targetY, pr.aoeRadius, pr.accent);
          soundEngine.playShoot(true);
          for (const e of this.enemies) {
            if (Math.hypot(e.x - pr.targetX, e.y - pr.targetY) <= pr.aoeRadius + e.radius) {
              this.damageEnemy(e, pr.damage, pr.crit, Math.atan2(e.y - pr.targetY, e.x - pr.targetX), pr.knockback, pr.ownerSlot === -1 ? 0 : pr.ownerSlot, 0, false);
              if (pr.burnDuration && pr.burnDps) {
                e.burnTimer = Math.max(e.burnTimer, pr.burnDuration);
                e.burnDps = Math.max(e.burnDps, pr.burnDps);
                e.burnOwnerSlot = pr.ownerSlot;
              }
            }
          }
          if (pr.weaponId === 'magma_ring') {
            this.pools.push({
              fromPlayer: true,
              ownerSlot: pr.ownerSlot,
              x: pr.targetX,
              y: pr.targetY,
              radius: pr.aoeRadius * 0.9,
              dps: Math.max(4, Math.round((pr.burnDps ?? 10) * 1.4)),
              life: 3.6,
              maxLife: 3.6,
              tickTimer: 0.25,
              color: '#ff5229',
            });
          }
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      pr.life -= dt;
      if (pr.spin !== undefined) pr.spin += dt * 18;

      // Homing steering
      if (pr.homing && pr.fromPlayer && this.enemies.length > 0) {
        let best: Enemy | null = null;
        let bd2 = 340 * 340;
        for (const e of this.enemies) {
          const d2 = distSq(pr.x, pr.y, e.x, e.y);
          if (d2 < bd2) {
            bd2 = d2;
            best = e;
          }
        }
        if (best) {
          const desired = Math.atan2(best.y - pr.y, best.x - pr.x);
          const spd = Math.hypot(pr.vx, pr.vy);
          const cur = Math.atan2(pr.vy, pr.vx);
          let diff = desired - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const next = cur + clamp(diff, -5.5 * dt, 5.5 * dt);
          pr.vx = Math.cos(next) * spd;
          pr.vy = Math.sin(next) * spd;
        }
      }

      // Boomerang return!
      if (pr.boomerang && pr.ownerSlot !== -1) {
        const owner = this.players[pr.ownerSlot];
        if (pr.life < 0.72) pr.returning = true;
        if (pr.returning && owner) {
          const a = Math.atan2(owner.y - pr.y, owner.x - pr.x);
          const spd = Math.hypot(pr.vx, pr.vy);
          pr.vx = Math.cos(a) * spd;
          pr.vy = Math.sin(a) * spd;
          if (Math.hypot(owner.x - pr.x, owner.y - pr.y) < 28) {
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Solid obstacles bounce or stop projectiles
      let hitObs = false;
      for (const ob of this.obstacles) {
        if (pr.x >= ob.x && pr.x <= ob.x + ob.w && pr.y >= ob.y && pr.y <= ob.y + ob.h) {
          if (pr.bounces > 0) {
            pr.bounces -= 1;
            const dl = Math.abs(pr.x - ob.x);
            const dr = Math.abs(ob.x + ob.w - pr.x);
            const dt2 = Math.abs(pr.y - ob.y);
            const db = Math.abs(ob.y + ob.h - pr.y);
            const mn = Math.min(dl, dr, dt2, db);
            if (mn === dl || mn === dr) pr.vx *= -1;
            else pr.vy *= -1;
            pr.x += pr.vx * dt * 2;
            pr.y += pr.vy * dt * 2;
          } else {
            hitObs = true;
          }
          break;
        }
      }
      if (hitObs) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Arena wall bounce
      if (this.isOutsideArena(pr.x, pr.y, ARENA_PADDING)) {
        if (pr.bounces > 0) {
          pr.bounces -= 1;
          if (this.arenaCircular) {
            const nx = (pr.x - this.arenaW / 2) / (this.arenaW / 2);
            const ny = (pr.y - this.arenaH / 2) / (this.arenaH / 2);
            const len = Math.hypot(nx, ny) || 1;
            const dot = pr.vx * (nx / len) + pr.vy * (ny / len);
            pr.vx -= 2 * dot * (nx / len);
            pr.vy -= 2 * dot * (ny / len);
          } else {
            if (pr.x < ARENA_PADDING || pr.x > this.arenaW - ARENA_PADDING) pr.vx *= -1;
            if (pr.y < ARENA_PADDING || pr.y > this.arenaH - ARENA_PADDING) pr.vy *= -1;
          }
          const clamped = this.clampToArena(pr.x, pr.y, pr.radius);
          pr.x = clamped.x;
          pr.y = clamped.y;
          pr.hitIds.clear();
        } else if (!pr.boomerang) {
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      if (pr.fromPlayer) {
        let destroyed = false;
        for (const e of this.enemies) {
          if (pr.hitIds.has(e.id) || e.hp <= 0) continue;
          if (distSq(pr.x, pr.y, e.x, e.y) <= (pr.radius + e.radius) ** 2) {
            pr.hitIds.add(e.id);
            const hitAngle = Math.atan2(pr.vy, pr.vx);
            this.damageEnemy(e, pr.damage, pr.crit, hitAngle, pr.knockback, pr.ownerSlot === -1 ? 0 : pr.ownerSlot, pr.chillDuration, Boolean(pr.fromEngineering));
            if (pr.burnDuration && pr.burnDps) {
              e.burnTimer = Math.max(e.burnTimer, pr.burnDuration);
              e.burnDps = Math.max(e.burnDps, pr.burnDps);
              e.burnOwnerSlot = pr.ownerSlot;
            }
            if (pr.chainArcs && pr.chainArcs > 0 && pr.ownerSlot !== -1) {
              this.fireChainLightning(e.x, e.y, e, Math.round(pr.damage * 0.55), pr.chainArcs, pr.ownerSlot, '#c385ff', '#73e2ff');
            }
            if (pr.aoeRadius > 0) {
              this.spawnRing(pr.x, pr.y, pr.aoeRadius, pr.accent);
              for (const other of this.enemies) {
                if (other.id !== e.id && Math.hypot(other.x - pr.x, other.y - pr.y) <= pr.aoeRadius + other.radius) {
                  this.damageEnemy(other, Math.round(pr.damage * 0.55), false, Math.atan2(other.y - pr.y, other.x - pr.x), pr.knockback * 0.5, pr.ownerSlot === -1 ? 0 : pr.ownerSlot, pr.chillDuration, Boolean(pr.fromEngineering));
                }
              }
            }

            if (pr.bounces > 0) {
              pr.bounces -= 1;
              let next: Enemy | null = null;
              let best = 240 * 240;
              for (const other of this.enemies) {
                if (pr.hitIds.has(other.id) || other.hp <= 0) continue;
                const d2 = distSq(pr.x, pr.y, other.x, other.y);
                if (d2 < best) {
                  best = d2;
                  next = other;
                }
              }
              if (next) {
                const spd = Math.hypot(pr.vx, pr.vy);
                const na = Math.atan2(next.y - pr.y, next.x - pr.x);
                pr.vx = Math.cos(na) * spd;
                pr.vy = Math.sin(na) * spd;
              } else {
                pr.vx = -pr.vx;
                pr.vy = -pr.vy;
              }
            } else if (pr.pierce > 0) {
              pr.pierce -= 1;
            } else if (!pr.boomerang) {
              destroyed = true;
              break;
            }
          }
        }
        if (destroyed) this.projectiles.splice(i, 1);
      } else {
        for (const p of this.players) {
          if (!p.alive) continue;
          if (distSq(pr.x, pr.y, p.x, p.y) <= (pr.radius + p.radius * 0.72) ** 2) {
            this.damagePlayer(p, pr.damage, pr.x, pr.y);
            this.projectiles.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  private damageEnemy(
    e: Enemy,
    rawDmg: number,
    crit: boolean,
    hitAngle: number,
    knockback: number,
    ownerSlot: PlayerSlotIndex,
    chillDuration: number,
    fromEngineering: boolean
  ) {
    if (e.hp <= 0) return;
    const owner = this.players[ownerSlot];
    const ownerDef = owner ? CHARACTER_MAP[owner.characterId] : null;
    let dmg = rawDmg;

    if (e.kind === 'shield_chestnut') {
      const incomingFrom = hitAngle + Math.PI;
      let diff = incomingFrom - e.facingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 1.1) dmg = Math.max(1, Math.round(dmg * 0.45));
    }

    if ((e.kind === 'boss' || e.kind === 'elite') && owner) {
      dmg = Math.round(dmg * (1 + owner.stats.bossDmgPct / 100));
    }
    if (e.chillTimer > 0 && owner && owner.stats.chillBonusPct > 0) {
      dmg = Math.round(dmg * (1 + owner.stats.chillBonusPct / 100));
    }
    if (chillDuration > 0 || ownerDef?.chillOnHit) {
      e.chillTimer = Math.max(e.chillTimer, chillDuration || 2.0);
    }

    e.hp -= dmg;
    e.hitFlash = 0.12;
    const kbResist = e.kind === 'boss' ? 0.08 : e.kind === 'elite' ? 0.25 : 1;
    e.vx += Math.cos(hitAngle) * knockback * kbResist;
    e.vy += Math.sin(hitAngle) * knockback * kbResist;

    if (ownerDef?.allHitSplash && !fromEngineering && Math.random() < 0.7) {
      this.spawnRing(e.x, e.y, 44, '#5cc4ff');
      for (const other of this.enemies) {
        if (other.id !== e.id && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= 46 + other.radius) {
          other.hp -= Math.max(1, Math.round(dmg * 0.3));
        }
      }
    }

    soundEngine.playHit(crit);
    this.spawnText(
      e.x + randRange(-8, 8),
      e.y - e.radius,
      `${dmg}`,
      crit ? '#ffd166' : e.chillTimer > 0 ? '#9cf2ff' : fromEngineering ? '#45d9c6' : '#f4f2eb',
      crit ? 17 : 12
    );

    if (owner && owner.alive && owner.stats.lifeSteal > 0 && !fromEngineering && Math.random() * 100 < owner.stats.lifeSteal) {
      const amt = Math.max(1, Math.round(1 * (1 + owner.stats.healingBonusPct / 100)));
      this.healPlayer(owner, amt, false);
    }

    if (e.hp <= 0) {
      this.killEnemy(e, ownerSlot, fromEngineering);
    }
  }

  private killEnemy(e: Enemy, ownerSlot: PlayerSlotIndex, fromEngineering: boolean) {
    soundEngine.playKill();
    const owner = this.players[ownerSlot];
    const ownerDef = owner ? CHARACTER_MAP[owner.characterId] : null;
    if (owner) owner.kills += 1;
    this.totalKills += 1;
    this.save.totalKills += 1;
    if (e.chillTimer > 0) this.save.frostKills += 1;
    if (fromEngineering) this.save.engineeringKills += 1;

    // Grand Architect Vampire Syphon turret heal-on-kill!
    if (fromEngineering && owner?.architectTurret && owner.architectTurret.vampireHeal > 0) {
      this.healPlayer(owner, Math.round(owner.architectTurret.vampireHeal * (1 + owner.stats.healingBonusPct / 100)), false);
    }

    if (owner?.characterId === 'vampire_melon') {
      owner.vampireKillAccum += 1;
      if (owner.vampireKillAccum >= 18) {
        owner.vampireKillAccum = 0;
        owner.vampireHpGained += 1;
        this.recalcPlayerStats(owner);
      }
    }
    if (owner?.characterId === 'vine_brawler') {
      owner.tempWaveMeleeBonus = Math.floor(owner.kills / 8);
      this.recalcPlayerStats(owner);
    }

    // Splitter Pod bursts into 3 mini sprouts
    if (e.kind === 'splitter_pod') {
      for (let k = 0; k < 3; k++) {
        const a = (Math.PI * 2 * k) / 3 + Math.random() * 0.4;
        const p = this.clampToArena(e.x + Math.cos(a) * 20, e.y + Math.sin(a) * 20, 11);
        this.spawnEnemy('mini_sprout', p.x, p.y);
      }
    }

    // Bubble Blob splits into 2 tiny Baby Blobs!
    if (e.kind === 'bubble_blob') {
      for (let k = 0; k < 2; k++) {
        const a = Math.random() * Math.PI * 2;
        const p = this.clampToArena(e.x + Math.cos(a) * 24, e.y + Math.sin(a) * 24, 12);
        this.spawnEnemy('baby_blob', p.x, p.y);
      }
    }

    // D1 Exclusive Bramble Runner bursts 6 needles on death!
    if (e.kind === 'bramble_runner') {
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI * 2 * k) / 6;
        this.spawnEnemyProjectile(e.x, e.y, a, 210, Math.max(2, Math.round(e.damage * 0.7)), '#58c96b', 6);
      }
    }

    // Omen Melon spawns seeking shadow bolt on kill!
    if (ownerDef?.omenDeathBurst && this.enemies.length > 1) {
      const boltDmg = Math.max(4, Math.round((8 + owner.stats.curse * 0.8) * GLOBAL_PLAYER_DMG_MULT));
      const a = Math.random() * Math.PI * 2;
      this.projectiles.push({
        fromPlayer: true,
        ownerSlot,
        x: e.x,
        y: e.y,
        vx: Math.cos(a) * 420,
        vy: Math.sin(a) * 420,
        radius: 7,
        damage: boltDmg,
        life: 1.5,
        color: '#b366ff',
        accent: '#ff5c72',
        knockback: 40,
        bounces: 0,
        pierce: 0,
        aoeRadius: 0,
        chillDuration: 0,
        homing: true,
        crit: false,
        hitIds: new Set([e.id]),
      });
    }

    if (e.kind === 'boss' || e.kind === 'elite') {
      this.save.totalBossesDefeated += 1;
      this.screenShake = Math.max(this.screenShake, e.kind === 'boss' ? 14 : 9);
      this.pickups.push({
        id: this.nextPickupId++,
        kind: 'crate',
        x: e.x,
        y: e.y,
        vx: 0,
        vy: 0,
        value: e.kind === 'boss' ? 40 : 18,
        magnetized: false,
        age: 0,
      });
    }

    // Curse amplifies seed drop value!
    const curseSeedMult = 1 + this.getAverageCurse() * 0.025;
    const dropCount = e.kind === 'boss' ? 12 : e.kind === 'elite' ? 6 : 1;
    for (let k = 0; k < dropCount; k++) {
      this.pickups.push({
        id: this.nextPickupId++,
        kind: 'seed',
        x: e.x + randRange(-14, 14),
        y: e.y + randRange(-14, 14),
        vx: randRange(-60, 60),
        vy: randRange(-60, 60),
        value: Math.max(1, Math.round(e.seedValue * curseSeedMult)),
        magnetized: false,
        age: 0,
      });
    }

    const luck = Math.max(0, this.players.reduce((s, p) => s + p.stats.luck, 0) / Math.max(1, this.players.length));
    const berryChance = (0.045 + luck * 0.001 + (ownerDef?.extraCrateChance ? 0.04 : 0));
    if (Math.random() < berryChance) {
      this.pickups.push({ id: this.nextPickupId++, kind: 'berry', x: e.x, y: e.y, vx: 0, vy: 0, value: 4, magnetized: false, age: 0 });
    }
    if (Math.random() < (0.006 + luck * 0.0003 + (ownerDef?.extraCrateChance ? 0.015 : 0))) {
      this.pickups.push({ id: this.nextPickupId++, kind: 'crate', x: e.x, y: e.y, vx: 0, vy: 0, value: 12, magnetized: false, age: 0 });
    }

    for (let p = 0; p < (e.kind === 'boss' ? 28 : 7); p++) {
      const a = Math.random() * Math.PI * 2;
      const spd = randRange(40, e.kind === 'boss' ? 290 : 150);
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: randRange(3, e.kind === 'boss' ? 9 : 6),
        color: e.kind === 'boss' ? '#ff5c72' : e.kind === 'ember_beetle' ? '#ff8243' : e.kind === 'void_sovereign' ? '#c385ff' : '#7ce85b',
        life: 0.38,
        maxLife: 0.38,
        shape: 'circle',
      });
    }
  }

  private damagePlayer(p: PlayerState, rawDmg: number, fromX: number, fromY: number, attacker?: Enemy) {
    if (!p.alive || p.invulnTimer > 0) return;
    p.invulnTimer = 0.62;

    // DODGE STAT CHECK!
    if (p.stats.dodge > 0 && Math.random() * 100 < p.stats.dodge) {
      p.dodgesCount += 1;
      this.save.dodgesTriggered += 1;
      soundEngine.playDodge();
      this.spawnText(p.x, p.y - 26, 'DODGE!', '#a8e6ff', 14);
      this.spawnRing(p.x, p.y, 34, '#a8e6ff');
      // Mirage Cat retaliatory spark on Dodge!
      if (CHARACTER_MAP[p.characterId].dodgeCounterSpark && this.enemies.length > 0) {
        const nearest = this.enemies.reduce((a, b) => (distSq(p.x, p.y, a.x, a.y) < distSq(p.x, p.y, b.x, b.y) ? a : b));
        const d = Math.max(8, Math.round((20 + p.stats.elementalDmg * 2) * GLOBAL_PLAYER_DMG_MULT));
        this.beams.push({ x1: p.x, y1: p.y, x2: nearest.x, y2: nearest.y, color: '#9cf0ff', accent: '#ffffff', width: 5, life: 0.16, maxLife: 0.16 });
        this.damageEnemy(nearest, d, false, Math.atan2(nearest.y - p.y, nearest.x - p.x), 120, p.slot, 0, false);
      }
      return;
    }

    const def = CHARACTER_MAP[p.characterId];
    const reduction = p.stats.armor >= 0 ? 15 / (15 + p.stats.armor) : 1 + Math.abs(p.stats.armor) * 0.08;
    let finalDmg = Math.max(1, Math.round(rawDmg * reduction));

    // Shield HP absorbs first (Bloom Cat / Architect Titanium Hull)
    if (p.shieldHp > 0) {
      const absorbed = Math.min(p.shieldHp, finalDmg);
      p.shieldHp -= absorbed;
      finalDmg -= absorbed;
      this.spawnText(p.x, p.y - 36, `-${absorbed} SHLD`, '#9cf0ff', 11);
    }

    p.hp = Math.max(0, p.hp - finalDmg);
    p.hitFlash = 0.2;
    p.damageTaken += finalDmg;
    this.save.totalDamageTaken += finalDmg;
    this.screenShake = Math.max(this.screenShake, 8);
    soundEngine.playHurt();
    this.spawnText(p.x, p.y - 24, finalDmg > 0 ? `-${finalDmg}` : 'BLOCKED', '#ff6478', 16);

    const pushA = Math.atan2(p.y - fromY, p.x - fromX);
    p.vx += Math.cos(pushA) * 190;
    p.vy += Math.sin(pushA) * 190;

    // Juice Bomber explosion on taking damage
    if (def.explodeOnHit) this.triggerJuiceExplosion(p, 1.0);

    // THORNS REFLECTION!
    if (attacker && (p.stats.thorns > 0 || def.thornsReflectPct)) {
      const reflectDmg = Math.max(
        1,
        Math.round(p.stats.thorns + (def.thornsReflectPct ? (rawDmg * def.thornsReflectPct) / 100 : 0))
      );
      this.save.thornsDamageDealt += reflectDmg;
      soundEngine.playThorns();
      this.damageEnemy(attacker, reflectDmg, false, pushA + Math.PI, 150, p.slot, 0, false);
    }

    if (p.hp <= 0) {
      p.alive = false;
      this.showToast(`P${p.slot + 1} ${def.name} knocked out!`);
    }
  }

  private updateSlashes(dt: number) {
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
  }

  private updatePickups(dt: number) {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.age += dt;
      pk.vx *= Math.pow(0.05, dt);
      pk.vy *= Math.pow(0.05, dt);

      let nearest: PlayerState | null = null;
      let nearestD = Infinity;
      for (const p of this.players) {
        if (!p.alive) continue;
        const d = Math.hypot(p.x - pk.x, p.y - pk.y);
        if (d < nearestD) {
          nearestD = d;
          nearest = p;
        }
        const pullRange = CHARACTER_MAP[p.characterId].globalMagnet ? 9999 : p.stats.pickupRange;
        if (d < pullRange) pk.magnetized = true;
      }

      if (pk.magnetized && nearest) {
        const ang = Math.atan2(nearest.y - pk.y, nearest.x - pk.x);
        const spd = 460 + Math.min(340, pk.age * 90);
        pk.vx = Math.cos(ang) * spd;
        pk.vy = Math.sin(ang) * spd;
      }

      pk.x += pk.vx * dt;
      pk.y += pk.vy * dt;

      if (nearest && nearestD < nearest.radius + 14) {
        soundEngine.playPickup();
        if (pk.kind === 'seed') {
          let val = pk.value;
          if (this.bagSeeds > 0) {
            this.bagSeeds -= 1;
            val += 1;
          }
          this.seeds += val;
          this.save.totalSeeds += val;
          this.gainSharedXp(Math.max(1, Math.round(pk.value * 0.95)));
        } else if (pk.kind === 'berry') {
          soundEngine.playHeal();
          const heal = Math.max(2, Math.round(pk.value * (1 + nearest.stats.healingBonusPct / 100)));
          this.healPlayer(nearest, heal, true);
        } else if (pk.kind === 'crate') {
          soundEngine.playHeal();
          this.seeds += pk.value;
          this.save.totalSeeds += pk.value;
          this.spawnText(nearest.x, nearest.y - 28, `+${pk.value} CRATE`, '#f5be41', 14);
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  private gainSharedXp(amount: number) {
    this.xp += amount;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      if (this.level > this.save.bestLevel) this.save.bestLevel = this.level;
      this.xpToNext = getXpForLevel(this.level, this.players.length);
      for (const p of this.players) {
        p.pendingLevelUps += 1;
      }
      soundEngine.playLevelUp();
      this.showToast(`Team Level ${this.level}!`);
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (pt.shape !== 'ring') {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.pow(0.15, dt);
        pt.vy *= Math.pow(0.15, dt);
      }
    }
  }

  private updateTexts(dt: number) {
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.texts.splice(i, 1);
        continue;
      }
      t.y += t.vy * dt;
      t.vy *= Math.pow(0.25, dt);
    }
  }

  private spawnRing(x: number, y: number, radius: number, color: string) {
    this.particles.push({ x, y, vx: 0, vy: 0, size: radius, color, life: 0.28, maxLife: 0.28, shape: 'ring' });
  }

  private spawnText(x: number, y: number, text: string, color: string, size: number) {
    this.texts.push({ x, y, vy: -52, text, color, size, life: 0.72, maxLife: 0.72 });
  }

  private completeWave() {
    soundEngine.setMusicMode('off');
    soundEngine.playWaveClear();

    for (const pk of this.pickups) {
      if (pk.kind === 'seed') this.bagSeeds += pk.value;
    }

    let harvestSeeds = 0;
    let totalVaultStacks = 0;
    for (const p of this.players) {
      const def = CHARACTER_MAP[p.characterId];
      if (p.alive && p.hp / Math.max(1, p.stats.maxHp) <= 0.15) this.save.survivedLowHpWave = true;
      const hBonus = Math.max(0, Math.round(p.stats.harvest * 0.45));
      harvestSeeds += hBonus;
      const growth = def.doubleHarvestGrowth ? 2 : 1;
      p.levelUpBonus.harvest = (p.levelUpBonus.harvest ?? 0) + growth;
      totalVaultStacks += p.itemCounts['seed_vault'] ?? 0;

      // Magnet Spire bonus seed generation each wave
      const spires = p.structureCounts['magnet_spire'] ?? 0;
      if (spires > 0) harvestSeeds += spires * 8;

      // Track cursed wave & architect wave milestones
      if (p.stats.curse >= 15 && this.wave > this.save.cursedWaveReached) {
        this.save.cursedWaveReached = this.wave;
      }
      if (def.isArchitect && this.wave > this.save.architectBestWave) {
        this.save.architectBestWave = this.wave;
      }

      const prevBest = this.save.bestWaves[p.characterId] ?? 0;
      if (this.wave > prevBest) {
        this.save.bestWaves[p.characterId] = this.wave;
        this.isNewBestWave = true;
      }
      const meleeOnly = p.weapons.length > 0 && p.weapons.every((w) => WEAPON_MAP[w.id].kind === 'melee');
      if (meleeOnly && this.wave > this.save.meleeOnlyBestWave) this.save.meleeOnlyBestWave = this.wave;
      this.recalcPlayerStats(p);
    }

    if (totalVaultStacks > 0) {
      const interest = Math.min(150 * totalVaultStacks, Math.round(this.seeds * 0.15 * totalVaultStacks));
      if (interest > 0) {
        this.seeds += interest;
        this.save.totalSeeds += interest;
        this.showToast(`Seed Vault Interest: +${interest} seeds!`);
      }
    }

    if (harvestSeeds > 0) {
      this.seeds += harvestSeeds;
      this.save.totalSeeds += harvestSeeds;
      this.gainSharedXp(Math.round(harvestSeeds * 0.6));
    }

    const activeMaxWaves = this.getActiveMaxWaves();
    const wonRun = !this.isEndless && this.wave >= activeMaxWaves;
    if (wonRun) {
      if (this.lobby.mode === 'blob_madness') {
        this.save.blobMadnessCleared = true;
      }
      this.save.totalWins += 1;
    }
    this.checkUnlocks(this.wave, wonRun);

    if (wonRun) {
      this.phase = 'VICTORY';
      soundEngine.playUnlock();
      this.emitSnapshot();
    } else {
      this.openBetweenWaves();
    }
  }

  private triggerGameOver() {
    this.phase = 'GAME_OVER';
    soundEngine.setMusicMode('off');
    soundEngine.playGameOver();
    this.checkUnlocks(Math.max(0, this.wave - 1), false);
    this.emitSnapshot();
  }

  private checkUnlocks(clearedWave: number, wonRun: boolean) {
    const events = evaluateNewUnlocks(this.save, { clearedWave, danger: this.danger, wonRun });
    if (events.length > 0) {
      this.recentUnlocks.push(...events);
      soundEngine.playUnlock();
      this.showToast(`Unlocked: ${events[0].name}`);
    }
    persistSaveData(this.save);
  }

  // ---- RENDERING ----
  private render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = '#111512';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const scale = Math.min((this.viewW - 20) / this.arenaW, (this.viewH - 20) / this.arenaH);
    const offsetX = (this.viewW - this.arenaW * scale) / 2;
    const offsetY = (this.viewH - this.arenaH * scale) / 2;
    const sx = this.screenShake > 0 ? randRange(-this.screenShake, this.screenShake) : 0;
    const sy = this.screenShake > 0 ? randRange(-this.screenShake, this.screenShake) : 0;

    ctx.translate(offsetX + sx, offsetY + sy);
    ctx.scale(scale, scale);

    this.drawArena(ctx);

    if (this.phase === 'TITLE') {
      for (const e of this.enemies) this.drawEnemy(ctx, e);
      this.drawPlayer(ctx, this.demoPlayer);
      ctx.restore();
      return;
    }

    for (const pool of this.pools) this.drawPool(ctx, pool);
    for (const m of this.delayedMortars) this.drawDelayedMortar(ctx, m);
    for (const st of this.deployedStructures) this.drawStructure(ctx, st);
    for (const lm of this.landmines) this.drawLandmine(ctx, lm);
    for (const t of this.telegraphs) this.drawTelegraph(ctx, t);
    for (const pk of this.pickups) this.drawPickup(ctx, pk);
    for (const s of this.summons) this.drawSummon(ctx, s);
    for (const e of this.enemies) this.drawEnemy(ctx, e);
    for (const p of this.players) {
      if (p.alive) this.drawPlayer(ctx, p);
    }
    for (const bm of this.beams) this.drawBeam(ctx, bm);
    for (const sl of this.slashes) this.drawSlash(ctx, sl);
    for (const pr of this.projectiles) this.drawProjectile(ctx, pr);
    for (const pt of this.particles) this.drawParticle(ctx, pt);
    for (const tx of this.texts) this.drawFloatingText(ctx, tx);

    ctx.restore();
  }

  private drawArena(ctx: CanvasRenderingContext2D) {
    ctx.save();
    const isBlob = this.lobby.mode === 'blob_madness';

    // Theme palettes matched to Blob Madness (pink!), Danger 0–5, and Map Names
    const theme = isBlob
      ? {
          outer: '#7d2952',
          floor: this.isBossWave ? '#ad3d71' : '#e895bc',
          floorAlt: '#dd82ae',
          border: '#ffd0e6',
          grid: 'rgba(255,255,255,0.09)',
          propMain: '#ff5ea6',
          propDark: '#b8326d',
          accent: '#ffe3f1',
        }
      : this.danger === 1
        ? { outer: '#32291c', floor: this.isBossWave ? '#3d282c' : '#354025', floorAlt: '#2a331d', border: '#665232', grid: 'rgba(255,255,255,0.035)', propMain: '#476e36', propDark: '#263d1c', accent: '#d98a4a' }
        : this.danger === 2
          ? { outer: '#361f18', floor: this.isBossWave ? '#47211d' : '#4a3126', floorAlt: '#3b251c', border: '#874428', grid: 'rgba(255,140,80,0.05)', propMain: '#ff7038', propDark: '#592316', accent: '#ffb366' }
          : this.danger === 3
            ? { outer: '#1b2233', floor: this.isBossWave ? '#2d1e38' : '#253147', floorAlt: '#1e283b', border: '#4b7aa3', grid: 'rgba(115,226,255,0.06)', propMain: '#63d8ff', propDark: '#244761', accent: '#c7f5ff' }
            : this.danger === 4
              ? { outer: '#1f1729', floor: this.isBossWave ? '#381a30' : '#2c2038', floorAlt: '#23182e', border: '#6b4291', grid: 'rgba(195,133,255,0.05)', propMain: '#9c5cff', propDark: '#3c2161', accent: '#e0c2ff' }
              : this.danger === 5
                ? { outer: '#14101f', floor: this.isBossWave ? '#30142a' : '#211833', floorAlt: '#181026', border: '#c4983f', grid: 'rgba(245,190,65,0.05)', propMain: '#b366ff', propDark: '#301a47', accent: '#f5be41' }
                : { outer: '#38291a', floor: this.isBossWave ? '#42282d' : '#364d2b', floorAlt: '#2b3e22', border: '#6e4e31', grid: 'rgba(255,255,255,0.04)', propMain: '#4f823f', propDark: '#284a21', accent: '#f7de7a' };

    if (this.arenaShape === 'cage' && !isBlob) {
      theme.outer = '#2c3138';
      theme.floor = this.isBossWave ? '#40292d' : '#3d424a';
      theme.border = '#8c96a6';
    } else if (this.arenaShape === 'corridor' && !isBlob) {
      theme.floor = this.isBossWave ? '#422a2e' : '#40454d';
    } else if (this.arenaShape === 'circle' && !isBlob) {
      theme.floor = this.isBossWave ? '#54352f' : '#856c47';
      theme.border = '#b58d58';
    }

    if (this.arenaCircular) {
      const cx = this.arenaW / 2;
      const cy = this.arenaH / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, this.arenaW / 2 - 14, this.arenaH / 2 - 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = theme.floor;
      ctx.fill();
      ctx.lineWidth = 28;
      ctx.strokeStyle = theme.outer;
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = this.isBossWave ? '#ff5c72' : theme.border;
      ctx.stroke();
      ctx.clip();

      // Round Colosseum rings & radial stone spokes
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, this.arenaW * 0.3, this.arenaH * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 12; k++) {
        const a = (Math.PI * 2 * k) / 12;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140);
        ctx.lineTo(cx + Math.cos(a) * (this.arenaW / 2), cy + Math.sin(a) * (this.arenaH / 2));
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = theme.outer;
      ctx.beginPath();
      ctx.roundRect(0, 0, this.arenaW, this.arenaH, 20);
      ctx.fill();

      ctx.fillStyle = theme.floor;
      ctx.beginPath();
      ctx.roundRect(ARENA_PADDING, ARENA_PADDING, this.arenaW - ARENA_PADDING * 2, this.arenaH - ARENA_PADDING * 2, 12);
      ctx.fill();
      ctx.strokeStyle = this.isBossWave ? '#ff6478' : theme.border;
      ctx.lineWidth = 5;
      ctx.stroke();

      // Long Corridor painted lane stripes
      if (this.arenaShape === 'corridor') {
        ctx.strokeStyle = isBlob ? 'rgba(255,235,245,0.35)' : 'rgba(245,190,65,0.28)';
        ctx.lineWidth = 8;
        ctx.setLineDash([42, 30]);
        ctx.beginPath();
        ctx.moveTo(ARENA_PADDING + 30, this.arenaH / 2);
        ctx.lineTo(this.arenaW - ARENA_PADDING - 30, this.arenaH / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = theme.grid;
        ctx.lineWidth = 1.6;
        const step = 88;
        for (let x = ARENA_PADDING + step; x < this.arenaW - ARENA_PADDING; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, ARENA_PADDING);
          ctx.lineTo(x, this.arenaH - ARENA_PADDING);
          ctx.stroke();
        }
        for (let y = ARENA_PADDING + step; y < this.arenaH - ARENA_PADDING; y += step) {
          ctx.beginPath();
          ctx.moveTo(ARENA_PADDING, y);
          ctx.lineTo(this.arenaW - ARENA_PADDING, y);
          ctx.stroke();
        }
      }

      // Tiny Cage iron wall rivets
      if (this.arenaShape === 'cage') {
        ctx.fillStyle = '#adb8c7';
        for (let x = ARENA_PADDING + 24; x < this.arenaW - ARENA_PADDING; x += 72) {
          ctx.beginPath();
          ctx.arc(x, 19, 5, 0, Math.PI * 2);
          ctx.arc(x, this.arenaH - 19, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Lush themed scenery props matching map name, Danger tier, and pink Blob Madness!
    for (const prop of this.props) {
      const px = prop.rx * this.arenaW;
      const py = prop.ry * this.arenaH;
      ctx.save();
      ctx.translate(px, py);

      if (isBlob) {
        if (prop.kind === 'bush' || prop.kind === 'coral') {
          // Pink coral bush clusters
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = '#ff5c9e';
          ctx.beginPath();
          ctx.arc(-prop.size * 0.4, 0, prop.size * 0.5, 0, Math.PI * 2);
          ctx.arc(prop.size * 0.4, 2, prop.size * 0.45, 0, Math.PI * 2);
          ctx.arc(0, -prop.size * 0.35, prop.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffd1e6';
          ctx.beginPath();
          ctx.arc(-prop.size * 0.15, -prop.size * 0.5, prop.size * 0.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (prop.kind === 'bubble') {
          ctx.globalAlpha = 0.38;
          ctx.fillStyle = '#ffc7e2';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, prop.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-prop.size * 0.3, -prop.size * 0.3, prop.size * 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.34;
          ctx.fillStyle = '#c94c87';
          ctx.beginPath();
          ctx.ellipse(0, 0, prop.size * 0.9, prop.size * 0.6, prop.angle, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (prop.kind === 'bush' && (this.arenaShape === 'standard' || this.arenaShape === 'meadow' || this.arenaShape === 'pillars' || this.danger <= 1)) {
        // Multi-puff leafy garden bushes!
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = theme.propDark;
        ctx.beginPath();
        ctx.arc(-prop.size * 0.45, 4, prop.size * 0.48, 0, Math.PI * 2);
        ctx.arc(prop.size * 0.42, 4, prop.size * 0.44, 0, Math.PI * 2);
        ctx.arc(0, -prop.size * 0.22, prop.size * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.propMain;
        ctx.beginPath();
        ctx.arc(-prop.size * 0.35, 0, prop.size * 0.38, 0, Math.PI * 2);
        ctx.arc(prop.size * 0.3, 0, prop.size * 0.36, 0, Math.PI * 2);
        ctx.arc(0, -prop.size * 0.32, prop.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.accent;
        ctx.beginPath();
        ctx.arc(-4, -prop.size * 0.35, 3.2, 0, Math.PI * 2);
        ctx.arc(8, -2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (prop.kind === 'shard' && this.danger >= 2) {
        ctx.rotate(prop.angle);
        ctx.globalAlpha = 0.46;
        ctx.fillStyle = theme.propMain;
        ctx.beginPath();
        ctx.moveTo(0, -prop.size);
        ctx.lineTo(prop.size * 0.55, 0);
        ctx.lineTo(0, prop.size);
        ctx.lineTo(-prop.size * 0.55, 0);
        ctx.closePath();
        ctx.fill();
      } else if (prop.kind === 'lantern' && this.danger >= 3) {
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = theme.accent;
        ctx.beginPath();
        ctx.arc(0, 0, prop.size * 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (prop.kind === 'flower') {
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = prop.color;
        for (let k = 0; k < 5; k++) {
          const a = (Math.PI * 2 * k) / 5 + prop.angle;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (prop.kind === 'pebble') {
        ctx.rotate(prop.angle);
        ctx.fillStyle = theme.propDark;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.ellipse(0, 0, prop.size, prop.size * 0.66, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(prop.angle);
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = theme.propMain;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-5, -prop.size);
        ctx.moveTo(0, 0);
        ctx.lineTo(5, -prop.size * 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Detailed Cedar Twin Planters with lush overhanging ferns & berries!
    for (const ob of this.obstacles) {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.roundRect(ob.x + 6, ob.y + 10, ob.w, ob.h, 14);
      ctx.fill();
      ctx.fillStyle = isBlob ? '#9c3667' : '#634326';
      ctx.strokeStyle = isBlob ? '#ffb3d6' : '#946b42';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isBlob ? '#cf5f94' : '#3a2717';
      ctx.beginPath();
      ctx.roundRect(ob.x + 14, ob.y + 14, ob.w - 28, ob.h - 28, 8);
      ctx.fill();
      // Greenery tufts inside each planter
      for (let py = ob.y + 44; py < ob.y + ob.h - 30; py += 58) {
        ctx.fillStyle = isBlob ? '#ff85bb' : '#4a853c';
        ctx.beginPath();
        ctx.arc(ob.x + ob.w * 0.36, py, 24, 0, Math.PI * 2);
        ctx.arc(ob.x + ob.w * 0.64, py + 12, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isBlob ? '#ffe0ef' : '#ff6b6b';
        ctx.beginPath();
        ctx.arc(ob.x + ob.w * 0.5, py + 4, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // EVOLVING SUMMONS (TURRET VISUAL CHANGES TIER I → IV!)
  private drawSummon(ctx: CanvasRenderingContext2D, s: SummonEntity) {
    const tc = TIER_COLORS[s.tier];
    ctx.save();
    ctx.translate(s.x, s.y);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 14, s.kind === 'mega_turret' ? 28 : 16, s.kind === 'mega_turret' ? 12 : 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (s.kind === 'tesla_pylon') {
      ctx.fillStyle = '#263442';
      ctx.strokeStyle = tc.border;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + s.tier * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#73e2ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7 + s.tier, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#d9f8ff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.kind === 'drone') {
      ctx.rotate(s.angle);
      ctx.fillStyle = tc.cardBg;
      ctx.strokeStyle = tc.border;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-10, -10);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(2, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Turret OR Grand Architect Mega-Turret (Visually evolves T1 → T4!)
      const isMega = s.kind === 'mega_turret';
      const baseR = isMega ? 24 + s.tier * 3 : 13 + s.tier * 2;

      // Tripod / Armored Base
      ctx.fillStyle = s.tier === 4 ? '#4a1b24' : s.tier === 3 ? '#2c1d45' : s.tier === 2 ? '#1a354d' : '#353a42';
      ctx.strokeStyle = tc.border;
      ctx.lineWidth = isMega ? 3.5 : 2.4;
      ctx.beginPath();
      for (let i = 0; i < (s.tier >= 3 ? 8 : 6); i++) {
        const a = (Math.PI * 2 * i) / (s.tier >= 3 ? 8 : 6);
        const px = Math.cos(a) * baseR;
        const py = Math.sin(a) * baseR;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rotating head & tier-distinct barrels
      ctx.rotate(s.angle);
      const kick = -s.recoil;
      ctx.fillStyle = '#cfd6de';
      ctx.strokeStyle = '#181a1f';
      ctx.lineWidth = 2;

      if (s.tier === 1) {
        ctx.fillRect(4 + kick, -4, isMega ? 28 : 18, 8);
        ctx.strokeRect(4 + kick, -4, isMega ? 28 : 18, 8);
      } else if (s.tier === 2) {
        // Twin barrels
        ctx.fillRect(4 + kick, -8, isMega ? 30 : 20, 6);
        ctx.fillRect(4 + kick, 2, isMega ? 30 : 20, 6);
        ctx.strokeRect(4 + kick, -8, isMega ? 30 : 20, 6);
        ctx.strokeRect(4 + kick, 2, isMega ? 30 : 20, 6);
      } else if (s.tier === 3) {
        // Shielded plasma rail turret
        ctx.fillStyle = '#d8b4ff';
        ctx.fillRect(4 + kick, -9, isMega ? 34 : 22, 6);
        ctx.fillRect(4 + kick, 3, isMega ? 34 : 22, 6);
        ctx.fillStyle = '#73e2ff';
        ctx.fillRect(6 + kick, -3, isMega ? 28 : 18, 6);
      } else {
        // Tier IV Golden-Core Bastion!
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(4 + kick, -11, isMega ? 38 : 24, 5.5);
        ctx.fillRect(4 + kick, -2.5, isMega ? 42 : 27, 5);
        ctx.fillRect(4 + kick, 5.5, isMega ? 38 : 24, 5.5);
      }

      // Core dome
      ctx.fillStyle = tc.border;
      ctx.beginPath();
      ctx.arc(0, 0, isMega ? 13 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = s.tier === 4 ? '#fff4b8' : '#ffffff';
      ctx.beginPath();
      ctx.arc(2, -2, isMega ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawStructure(ctx: CanvasRenderingContext2D, st: DeployedStructure) {
    const def = STRUCTURE_MAP[st.id];
    ctx.save();
    ctx.translate(st.x, st.y);

    if (st.pulseAnim > 0) {
      ctx.strokeStyle = def.color;
      ctx.globalAlpha = st.pulseAnim * 0.45;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, def.radius * (1 - st.pulseAnim * 0.2), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#252a30';
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 28, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawLandmine(ctx: CanvasRenderingContext2D, m: Landmine) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.fillStyle = '#40261e';
    ctx.strokeStyle = '#ff7847';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = m.armTimer > 0 ? '#ffd166' : '#ff4d6d';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPool(ctx: CanvasRenderingContext2D, pool: GroundPool) {
    const ratio = clamp(pool.life / pool.maxLife, 0, 1);
    ctx.save();
    if (pool.isSlimeTrail) {
      const r = pool.radius * (0.45 + 0.55 * ratio);
      ctx.globalAlpha = ratio * 0.56;
      ctx.fillStyle = '#ff7eb6';
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, r * 1.1, r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd1e8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = ratio * 0.52;
      ctx.beginPath();
      ctx.ellipse(pool.x - r * 0.28, pool.y - r * 0.22, r * 0.26, r * 0.14, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalAlpha = clamp(ratio, 0.15, 1) * 0.42;
      ctx.fillStyle = pool.color;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, pool.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDelayedMortar(ctx: CanvasRenderingContext2D, m: DelayedMortar) {
    const p = 1 - Math.max(0, m.timer / m.duration);
    ctx.save();
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = m.color;
    ctx.globalAlpha = 0.25 + p * 0.25;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.radius * p, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawBeam(ctx: CanvasRenderingContext2D, b: BeamEffect) {
    const alpha = Math.max(0, b.life / b.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = b.color;
    ctx.lineWidth = b.width;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.stroke();
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = Math.max(2, b.width * 0.45);
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.stroke();
    ctx.restore();
  }

  private drawTelegraph(ctx: CanvasRenderingContext2D, t: SpawnTelegraph) {
    const p = 1 - t.timer / t.duration;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.strokeStyle = '#ff6478';
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.45 + p * 0.4;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + (1 - p) * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, p: PlayerState) {
    const def = CHARACTER_MAP[p.characterId];
    const binding = PLAYER_BINDINGS[p.slot];
    const acc = def.accessory;
    const bs = p.bodyScale;
    const bob = Math.abs(Math.sin(p.walkAnim)) * 3.8 * bs;

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18 * bs, 21 * bs, 9 * bs, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.players.length > 1 && this.phase !== 'TITLE') {
      ctx.strokeStyle = binding.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 18 * bs, 25 * bs, 11 * bs, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (p.shieldHp > 0) {
      ctx.strokeStyle = '#9cf0ff';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.save();
    ctx.translate(p.x, p.y - bob);
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0 && this.phase === 'PLAYING') {
      ctx.globalAlpha = 0.65;
    }
    if (p.facing < 0) ctx.scale(-1, 1);

    const drawW = 54 * bs;
    const drawH = 60 * bs;
    if (this.playerImgLoaded && this.playerImg) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, drawW * 0.41, drawH * 0.44, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.filter = `hue-rotate(${acc.hueRotate}deg) saturate(${acc.saturate}) brightness(${acc.brightness})`;
      ctx.drawImage(this.playerImg, -drawW * 0.56, -drawH * 0.52, drawW * 1.12, drawH * 1.06);
      ctx.restore();
      ctx.strokeStyle = p.hitFlash > 0 ? '#ffffff' : acc.rimColor;
      ctx.lineWidth = Math.max(2, 2.5 * Math.sqrt(bs));
      ctx.beginPath();
      ctx.ellipse(0, 0, drawW * 0.41, drawH * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4f9e3a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 20 * bs, 23 * bs, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (this.players.length > 1 && this.phase !== 'TITLE') {
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = binding.color;
      ctx.fillText(binding.label, p.x, p.y - 32 * bs);
    }

    const wCount = p.weapons.length;
    for (let i = 0; i < wCount; i++) {
      const w = p.weapons[i];
      const wDef = WEAPON_MAP[w.id];
      const orbitR = (38 + Math.min(20, wCount * 2)) * bs;
      const orbitAng = -Math.PI / 2 + (Math.PI * 2 * i) / wCount;
      this.drawEquippedWeapon(ctx, p.x + Math.cos(orbitAng) * orbitR, p.y + Math.sin(orbitAng) * orbitR, w, wDef);
    }
    ctx.restore();
  }

  private drawEquippedWeapon(ctx: CanvasRenderingContext2D, x: number, y: number, w: OwnedWeapon, def: (typeof WEAPONS)[number]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(w.angle + (w.swingProgress > 0 ? (1 - w.swingProgress) * 1.3 * w.swingDir : 0));
    const kick = -w.recoil;
    ctx.fillStyle = TIER_COLORS[w.tier].border;
    ctx.strokeStyle = '#181a1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8 + kick, -4.5, def.kind === 'melee' ? 24 : 20, 9, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(8 + kick, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy) {
    const isFlash = e.hitFlash > 0;
    const isChill = e.chillTimer > 0;
    ctx.save();
    ctx.globalAlpha = e.phaseAlpha;

    if ((e.kind === 'charger' || e.kind === 'elite' || e.kind === 'boss') && e.chargeWindup > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,92,114,0.75)';
      ctx.lineWidth = e.kind === 'boss' ? 26 : 12;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + e.chargeDirX * 290, e.y + e.chargeDirY * 290);
      ctx.stroke();
      ctx.restore();
    }

    if (e.kind === 'sniper_firefly' && e.aimingTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,92,114,0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(e.aimAngle) * 560, e.y + Math.sin(e.aimAngle) * 560);
      ctx.stroke();
      ctx.restore();
    }

    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, e.radius * 0.78, e.radius * 0.9, e.radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    const isBlobfish =
      e.kind === 'guppy_blob' ||
      e.kind === 'jelly_puff' ||
      e.kind === 'chonk_blob' ||
      e.kind === 'zoomer_blob' ||
      e.kind === 'bubble_blob' ||
      e.kind === 'baby_blob' ||
      (e.kind === 'boss' && this.lobby.mode === 'blob_madness');

    if (isBlobfish) {
      this.drawDetailedBlobfish(ctx, e, isFlash, isChill);
      ctx.restore();
      return;
    }

    const bodyColorMap: Record<EnemyKind, string> = {
      sprout: '#6fa848',
      mini_sprout: '#8ed663',
      wasp: '#f0b841',
      acorn: '#8f5e36',
      spitter: '#9d68e0',
      charger: '#d9534f',
      slime_melon: '#4cd98c',
      shield_chestnut: '#754e2c',
      healer_mushroom: '#66d98a',
      splitter_pod: '#c48747',
      sniper_firefly: '#ffe066',
      bramble_runner: '#4aa35a',
      ember_beetle: '#e85d2e',
      arc_wisp: '#63d8ff',
      shadow_stalker: '#5b398f',
      void_sovereign: '#7f2db8',
      guppy_blob: '#ff96c0',
      jelly_puff: '#ff75b5',
      chonk_blob: '#f26d9b',
      zoomer_blob: '#ff8da1',
      bubble_blob: '#f29de0',
      baby_blob: '#ffb8d6',
      elite: '#d94862',
      boss: this.danger >= 4 ? '#6e1940' : this.danger >= 2 ? '#a63329' : '#c93c54',
    };

    ctx.fillStyle = isFlash ? '#ffffff' : isChill ? '#7ce2ff' : bodyColorMap[e.kind];
    ctx.strokeStyle = '#1b1d18';
    ctx.lineWidth = e.kind === 'boss' ? 4 : 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Boss crown + aura
    if (e.kind === 'boss') {
      ctx.fillStyle = '#f5be41';
      ctx.strokeStyle = '#1b1d18';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-24, -e.radius + 8);
      ctx.lineTo(-16, -e.radius - 20);
      ctx.lineTo(0, -e.radius - 6);
      ctx.lineTo(16, -e.radius - 20);
      ctx.lineTo(24, -e.radius + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Highlight + Eyes
    if (!isFlash) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.ellipse(-e.radius * 0.28, -e.radius * 0.3, e.radius * 0.28, e.radius * 0.16, -0.4, 0, Math.PI * 2);
      ctx.fill();

      const lookX = Math.cos(e.facingAngle) * (e.radius * 0.22);
      const lookY = Math.sin(e.facingAngle) * (e.radius * 0.14);
      ctx.fillStyle = e.kind === 'boss' ? '#ffe082' : '#181a1c';
      ctx.beginPath();
      ctx.arc(lookX - e.radius * 0.24, lookY - 2, Math.max(2.3, e.radius * 0.14), 0, Math.PI * 2);
      ctx.arc(lookX + e.radius * 0.24, lookY - 2, Math.max(2.3, e.radius * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }

    // Burning indicator
    if (e.burnTimer > 0) {
      ctx.fillStyle = '#ff8243';
      ctx.beginPath();
      ctx.arc(e.radius * 0.55, -e.radius * 0.55, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shield Chestnut frontal armor plate
    if (e.kind === 'shield_chestnut') {
      ctx.save();
      ctx.rotate(e.facingAngle);
      ctx.strokeStyle = '#c4cfd9';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 3, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // HIGHLY DETAILED LAYERED BLOBFISH MODELS (5 regulars + Giant King Blobfish Boss!)
  private drawDetailedBlobfish(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    isFlash: boolean,
    isChill: boolean
  ) {
    const r = e.radius;
    const isBoss = e.kind === 'boss';
    const wobbleX = 1 + Math.sin(e.wobble) * (isBoss ? 0.05 : 0.07);
    const wobbleY = 1 - Math.sin(e.wobble) * (isBoss ? 0.04 : 0.06);
    const flip = Math.cos(e.facingAngle) < -0.1 ? -1 : 1;

    ctx.scale(flip * wobbleX, wobbleY);

    const palettes: Record<string, [string, string, string]> = {
      guppy_blob: ['#ffd1e6', '#ff8dbe', '#d94c87'],
      jelly_puff: ['#ffe0f5', '#ff6eb8', '#b82d74'],
      chonk_blob: ['#ffc9d6', '#f2668e', '#a82a54'],
      zoomer_blob: ['#ffd4cc', '#ff7b8a', '#cc3554'],
      bubble_blob: ['#f8d4ff', '#e882e0', '#9c3fa3'],
      baby_blob: ['#ffe6f0', '#ffa8ce', '#d9669a'],
      boss: ['#ffd6eb', '#ff4f9a', '#8c144b'],
    };
    const [topCol, midCol, botCol] = palettes[e.kind] ?? palettes.guppy_blob;

    // Ruffled side fins + tail fin
    const finFlutter = Math.sin(e.wobble * 1.6) * 0.25;
    ctx.fillStyle = isFlash ? '#ffffff' : isChill ? '#7ce2ff' : botCol;
    ctx.strokeStyle = '#361022';
    ctx.lineWidth = isBoss ? 3.8 : 2.1;

    // Rear tail fin
    ctx.save();
    ctx.translate(-r * 0.92, r * 0.05);
    ctx.rotate(finFlutter);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-r * 0.45, -r * 0.42, -r * 0.56, -r * 0.1);
    ctx.quadraticCurveTo(-r * 0.32, r * 0.05, -r * 0.54, r * 0.32);
    ctx.quadraticCurveTo(-r * 0.3, r * 0.42, 0, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Side pectoral fin
    ctx.save();
    ctx.translate(-r * 0.15, r * 0.34);
    ctx.rotate(-finFlutter * 0.8);
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, 0, r * 0.34, r * 0.17, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Gelatinous teardrop main body with multi-stop radial gradient!
    const grad = ctx.createRadialGradient(-r * 0.22, -r * 0.32, r * 0.12, 0, r * 0.1, r * 1.2);
    if (isFlash) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#ffe6f2');
    } else if (isChill) {
      grad.addColorStop(0, '#d9f8ff');
      grad.addColorStop(1, '#3db8e8');
    } else {
      grad.addColorStop(0, topCol);
      grad.addColorStop(0.55, midCol);
      grad.addColorStop(1, botCol);
    }

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#361022';
    ctx.lineWidth = isBoss ? 4.5 : 2.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, r * 0.08);
    ctx.bezierCurveTo(-r * 0.95, -r * 0.88, r * 0.45, -r * 1.05, r * 0.92, -r * 0.25);
    ctx.bezierCurveTo(r * 1.12, r * 0.18, r * 0.96, r * 0.78, r * 0.28, r * 0.84);
    ctx.bezierCurveTo(-r * 0.38, r * 0.92, -r * 0.95, r * 0.65, -r * 0.92, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // King Blobfish Golden Crown + Dorsal Crest!
    if (isBoss) {
      ctx.fillStyle = '#f5be41';
      ctx.strokeStyle = '#361022';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.44, -r * 0.66);
      ctx.lineTo(-r * 0.34, -r * 1.12);
      ctx.lineTo(-r * 0.08, -r * 0.84);
      ctx.lineTo(r * 0.12, -r * 1.18);
      ctx.lineTo(r * 0.32, -r * 0.84);
      ctx.lineTo(r * 0.48, -r * 1.05);
      ctx.lineTo(r * 0.46, -r * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gem in crown
      ctx.fillStyle = '#63d8ff';
      ctx.beginPath();
      ctx.arc(r * 0.06, -r * 0.74, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
      // Golden gill arcs
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.arc(-r * 0.28 - g * r * 0.14, r * 0.08, r * 0.18, 0.8, 2.3);
        ctx.stroke();
      }
    }

    // Bubble Blob extra translucent jelly sacs
    if (e.kind === 'bubble_blob' && !isFlash) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.strokeStyle = '#9c3fa3';
      ctx.lineWidth = 1.6;
      const sacs = [[-0.35, -0.58, 0.24], [0.1, -0.66, 0.2], [-0.55, -0.22, 0.18]];
      for (const [sx, sy, sr] of sacs) {
        ctx.beginPath();
        ctx.arc(r * sx, r * sy, r * sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Glossy wet jelly highlights
    if (!isFlash) {
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -r * 0.42, r * 0.34, r * 0.15, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Downturned grumpy blobfish frown mouth!
      ctx.strokeStyle = '#361022';
      ctx.lineWidth = isBoss ? 4.2 : 2.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 0.05, r * 0.44);
      ctx.quadraticCurveTo(r * 0.45, r * 0.2, r * 0.84, r * 0.48);
      ctx.stroke();

      // Classic drooping bulbous Blobfish nose!
      ctx.fillStyle = isChill ? '#a8eeff' : topCol;
      ctx.strokeStyle = '#361022';
      ctx.lineWidth = isBoss ? 3.2 : 2;
      ctx.beginPath();
      ctx.ellipse(r * 0.52, r * 0.14, r * 0.26, r * 0.22, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute shiny teary eyes!
      const eyeR = Math.max(2.6, r * 0.13);
      ctx.fillStyle = '#1d0b14';
      ctx.beginPath();
      ctx.arc(r * 0.16, -r * 0.18, eyeR, 0, Math.PI * 2);
      ctx.arc(r * 0.64, -r * 0.14, eyeR * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r * 0.13, -r * 0.22, eyeR * 0.38, 0, Math.PI * 2);
      ctx.arc(r * 0.61, -r * 0.18, eyeR * 0.36, 0, Math.PI * 2);
      ctx.fill();

      // Chonk Blob grumpy brow ridge
      if (e.kind === 'chonk_blob' || isBoss) {
        ctx.strokeStyle = '#5e1435';
        ctx.lineWidth = isBoss ? 4.5 : 2.8;
        ctx.beginPath();
        ctx.moveTo(r * 0.02, -r * 0.34);
        ctx.lineTo(r * 0.32, -r * 0.26);
        ctx.moveTo(r * 0.52, -r * 0.24);
        ctx.lineTo(r * 0.78, -r * 0.3);
        ctx.stroke();
      }
    }
  }

  private drawSlash(ctx: CanvasRenderingContext2D, sl: SlashArc) {
    const a = Math.max(0, sl.life / sl.maxLife);
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.globalAlpha = a;
    ctx.strokeStyle = sl.color;
    ctx.lineWidth = 14 * a;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, sl.range * 0.78, -sl.arcWidth / 2, sl.arcWidth / 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawProjectile(ctx: CanvasRenderingContext2D, pr: Projectile) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    if (pr.weaponId === 'volleyball') {
      // Crisp rotating stitched white & pink Volleyball!
      ctx.rotate((pr.spin ?? 0) * 1.4);
      ctx.fillStyle = '#fff5f9';
      ctx.strokeStyle = '#47152e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ff6eab';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-pr.radius * 0.45, 0, pr.radius * 0.8, -0.95, 0.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pr.radius * 0.45, 0, pr.radius * 0.8, Math.PI - 0.95, Math.PI + 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#63bfff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-pr.radius * 0.8, -pr.radius * 0.45);
      ctx.quadraticCurveTo(0, 0, pr.radius * 0.8, pr.radius * 0.45);
      ctx.stroke();
    } else if (pr.boomerang) {
      ctx.rotate(pr.spin ?? 0);
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = pr.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8;
        const r = i % 2 === 0 ? pr.radius + 4 : pr.radius - 2;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#181a1c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pr.accent;
      ctx.beginPath();
      ctx.arc(-pr.radius * 0.25, -pr.radius * 0.25, pr.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawPickup(ctx: CanvasRenderingContext2D, pk: Pickup) {
    ctx.save();
    ctx.translate(pk.x, pk.y);
    if (pk.kind === 'seed') {
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#2a1d0b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 6.8, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pk.kind === 'berry') {
      ctx.fillStyle = '#ff5c72';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#d9913b';
      ctx.strokeStyle = '#1e1610';
      ctx.lineWidth = 2;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeRect(-9, -9, 18, 18);
    }
    ctx.restore();
  }

  private drawParticle(ctx: CanvasRenderingContext2D, pt: Particle) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    if (pt.shape === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 4 * a;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.28 + (1 - a) * 0.72), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawFloatingText(ctx: CanvasRenderingContext2D, t: FloatingText) {
    const a = Math.max(0, t.life / t.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `700 ${t.size}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#14171a';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  }

  private emitSnapshot() {
    const boss = this.enemies.find((e) => e.kind === 'boss') ?? this.enemies.find((e) => e.kind === 'elite');
    let highestTierHeld = 1;
    const playerSnaps: PlayerHudSnapshot[] = this.players.map((p) => {
      for (const w of p.weapons) if (w.tier > highestTierHeld) highestTierHeld = w.tier;
      const binding = PLAYER_BINDINGS[p.slot];
      return {
        slot: p.slot,
        label: binding.label,
        color: binding.color,
        moveKeys: binding.moveKeys,
        dashKey: binding.dashKey,
        characterId: p.characterId,
        hp: Math.ceil(p.hp),
        maxHp: p.stats.maxHp,
        shieldHp: Math.ceil(p.shieldHp),
        alive: p.alive,
        kills: p.kills,
        damageTaken: p.damageTaken,
        dashReadyPct: p.dashCooldownTimer <= 0 ? 1 : 1 - p.dashCooldownTimer / p.dashCooldown,
        stats: { ...p.stats },
        maxWeapons: CHARACTER_MAP[p.characterId].maxWeapons,
        weapons: p.weapons.map((w) => ({ uid: w.uid, id: w.id, tier: w.tier })),
        activeSets: computeActiveWeaponSets(p.weapons),
        items: { ...p.itemCounts },
        structures: { ...p.structureCounts },
        architectTurret: p.architectTurret ? { ...p.architectTurret, items: { ...p.architectTurret.items } } : null,
        pendingLevelUps: p.pendingLevelUps,
        levelUpChoices: p.levelUpChoices.map((c) => ({ ...c })),
        levelUpRerollCost: p.levelUpRerollCost,
        shopOffers: p.shopOffers.map((o) => ({ ...o })),
        shopRerollCost: p.shopRerollCost,
        tempWaveMeleeBonus: p.tempWaveMeleeBonus,
        vampireHpGained: p.vampireHpGained,
        bodyScale: p.bodyScale,
        dodgesCount: p.dodgesCount,
      };
    });

    this.onSnapshot({
      phase: this.phase,
      mode: this.lobby.mode,
      playerCount: this.lobby.playerCount,
      danger: this.danger,
      arenaShape: this.arenaShape,
      wave: this.wave,
      maxWaves: this.getActiveMaxWaves(),
      isEndless: this.isEndless,
      isBossWave: this.isBossWave,
      waveTimeLeft: Math.max(0, this.waveTimeLeft),
      waveDuration: this.waveDuration,
      level: this.level,
      xp: this.xp,
      xpToNext: this.xpToNext,
      seeds: this.seeds,
      bagSeeds: this.bagSeeds,
      totalKills: this.totalKills,
      bossHp: boss ? Math.max(0, Math.ceil(boss.hp)) : 0,
      bossMaxHp: boss ? Math.ceil(boss.maxHp) : 0,
      bossName: boss
        ? boss.kind === 'boss'
          ? this.lobby.mode === 'blob_madness'
            ? 'King Blobfish'
            : DANGER_MAP[this.danger].bossName
          : 'Elite Brawler'
        : '',
      bossAttackLabel: boss && boss.kind === 'boss' ? boss.bossAttackLabel : '',
      players: playerSnaps,
      lobby: {
        mode: this.lobby.mode,
        playerCount: this.lobby.playerCount,
        danger: this.lobby.danger,
        slots: this.lobby.slots.map((s) => ({ ...s })),
      },
      recentUnlocks: [...this.recentUnlocks],
      runTimeSec: this.runTimeSec,
      highestTierHeld,
      isNewBestWave: this.isNewBestWave,
      save: {
        ...this.save,
        unlockedCharacters: [...this.save.unlockedCharacters],
        bestWaves: { ...this.save.bestWaves },
      },
      activeSaveSlot: this.activeSaveSlot,
      saveSlotSummaries: getSaveSlotSummaries(),
      toastText: this.toastText,
    });
  }
}
